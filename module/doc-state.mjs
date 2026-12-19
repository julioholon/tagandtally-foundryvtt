import { SYSTEM_ID } from "./config.mjs";

/**
 * Shared state kept in a hidden journal entry that every player owns, so players can
 * change it with no GM online. Same interface as WorldState (get / set / apply / onChange).
 *
 * Writes only send the fields that changed (a diff against the current state), and the
 * server merges updates field by field, so people acting at the same time don't overwrite
 * each other. Lists that several people add to (listed in `keyed`, e.g. "scene.log") are
 * stored as objects keyed by id with an order number, so additions merge too; `get()`
 * turns them back into arrays. Writes from one client run one at a time.
 *
 * Objects listed in `dotted` have keys with dots (actor UUIDs); a dot in an update key means
 * nesting, so those keys are stored with "~" instead.
 *
 * The old world setting (`key`) is still registered: it is read until the entry exists,
 * and copied into it when the entry is created.
 */
export class DocState {
  static #handlers = new Map();
  #queue = Promise.resolve();
  #creating = null;

  constructor(key, defaults, { onChange, ops, keyed = [], dotted = [], name } = {}) {
    this.key = key;
    this.defaults = defaults;
    this.onChange = onChange;
    this.ops = ops ?? {};
    this.keyed = keyed;
    this.dotted = dotted;
    this.name = name ?? key;
  }

  register() {
    game.settings.register(SYSTEM_ID, this.key, { scope: "world", config: false, type: Object, default: foundry.utils.deepClone(this.defaults), onChange: () => this.onChange?.() });
    DocState.#handlers.set(this.key, this);
    const isOurs = (doc) => doc?.getFlag?.(SYSTEM_ID, "docState") === this.key;
    Hooks.on("updateJournalEntry", (doc) => { if (isOurs(doc)) this.onChange?.(); });
    Hooks.on("createJournalEntry", (doc) => { if (isOurs(doc)) this.onChange?.(); });
    // The entry is storage, not a journal to read: keep it out of the sidebar.
    Hooks.on("renderJournalDirectory", (app, html) => {
      const id = this.document?.id;
      const root = html instanceof HTMLElement ? html : html?.[0];
      if (id) root?.querySelectorAll(`[data-entry-id="${id}"], [data-document-id="${id}"]`).forEach((el) => el.remove());
    });
  }

  /** The journal entry holding the state (null until it is created). */
  get document() {
    return game.journal?.find((j) => j.getFlag(SYSTEM_ID, "docState") === this.key) ?? null;
  }

  /** The stored data, from the entry, or from the old world setting until the entry exists. */
  #stored() {
    const doc = this.document;
    if (doc) return foundry.utils.deepClone(doc.getFlag(SYSTEM_ID, "state") ?? {});
    return this.#toStored(foundry.utils.deepClone(game.settings.get(SYSTEM_ID, this.key) ?? {}));
  }

  get() {
    const state = foundry.utils.mergeObject(foundry.utils.deepClone(this.defaults), this.#fromStored(this.#stored()), { inplace: false });
    delete state._acks;
    return state;
  }

  /** Store a whole state (only what differs from the current one is sent). */
  set(state, extra = {}) {
    return this.#enqueue(async () => {
      await this.#write(this.#stored(), this.#toStored(foundry.utils.deepClone(state)));
      await this.#after(extra);
    });
  }

  /** Run a named change on the current state and store what it changed. */
  apply(name, payload = {}) {
    if (!this.ops[name]) throw new Error(`${SYSTEM_ID} | unknown ${this.key} op "${name}"`);
    return this.#enqueue(async () => {
      const before = this.#stored();
      const state = this.get();
      this.ops[name](state, foundry.utils.deepClone(payload), { userId: game.user.id });
      await this.#write(before, this.#toStored(state));
    });
  }

  /** Create the entry now (GM on start), copying the old setting into it. */
  async ensure() {
    if (this.document) return this.document;
    if (!game.user.can("JOURNAL_CREATE")) return null;
    this.#creating ??= (async () => {
      const state = this.#toStored(foundry.utils.deepClone(game.settings.get(SYSTEM_ID, this.key) ?? this.defaults));
      delete state._acks;
      return JournalEntry.create({
        name: this.name,
        ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER },
        flags: { [SYSTEM_ID]: { docState: this.key, state } }
      });
    })().finally(() => { this.#creating = null; });
    return this.#creating;
  }

  async #write(before, after) {
    let doc = this.document;
    if (!doc) {
      doc = await this.ensure();
      if (!doc) return void ui.notifications.warn(game.i18n.localize("TAGANDTALLY.DocStateMissing"));
      before = foundry.utils.deepClone(doc.getFlag(SYSTEM_ID, "state") ?? {});
    }
    const changes = {};
    diff(before, after, `flags.${SYSTEM_ID}.state`, changes);
    if (Object.keys(changes).length) await doc.update(changes);
  }

  /** World effects of a write (`afterSet`) run on the GM's client; players send them to the active GM. */
  async #after(extra) {
    if (!this.afterSet || !Object.keys(extra ?? {}).length) return;
    if (game.user.isGM) return this.afterSet(extra);
    game.socket.emit(`system.${SYSTEM_ID}`, { op: "docStateAfter", key: this.key, extra });
  }

  #enqueue(fn) {
    const run = this.#queue.then(fn);
    this.#queue = run.catch((err) => console.error(`${SYSTEM_ID} | ${this.key} write failed`, err));
    return run;
  }

  /** Arrays listed in `keyed` become { id: { ...entry, id, o } } (o keeps the order). */
  #toStored(state) {
    for (const path of this.dotted) {
      const obj = foundry.utils.getProperty(state, path);
      if (isPlain(obj)) foundry.utils.setProperty(state, path, Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.replaceAll(".", "~"), v])));
    }
    for (const path of this.keyed) {
      const list = foundry.utils.getProperty(state, path);
      if (!Array.isArray(list)) continue;
      const out = {};
      let last = 0;
      for (const entry of list) {
        const id = entry.id ?? foundry.utils.randomID();
        // Kept entries keep their order number; new ones go after everything seen so far.
        const o = Number.isFinite(entry.o) && entry.o > last ? entry.o : Math.max(last + 1, Date.now());
        last = o;
        out[id] = { ...entry, id, o };
      }
      foundry.utils.setProperty(state, path, out);
    }
    return state;
  }

  #fromStored(state) {
    for (const path of this.dotted) {
      const obj = foundry.utils.getProperty(state, path);
      if (isPlain(obj)) foundry.utils.setProperty(state, path, Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.replaceAll("~", "."), v])));
    }
    for (const path of this.keyed) {
      const value = foundry.utils.getProperty(state, path);
      if (value && !Array.isArray(value) && typeof value === "object") foundry.utils.setProperty(state, path, Object.values(value).filter((e) => e && typeof e === "object").sort((a, b) => (a.o ?? 0) - (b.o ?? 0)));
    }
    return state;
  }

  /** GM side of `docStateAfter`. */
  static registerSocket() {
    game.socket.on(`system.${SYSTEM_ID}`, async (data) => {
      if (data?.op !== "docStateAfter" || game.user !== game.users.activeGM) return;
      await DocState.#handlers.get(data.key)?.afterSet?.(data.extra ?? {});
    });
  }
}

const isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** The update keys turning `before` into `after` under `prefix`: changed values, removed keys deleted. */
function diff(before, after, prefix, out) {
  for (const [k, a] of Object.entries(after ?? {})) {
    const b = before?.[k];
    const path = `${prefix}.${k}`;
    if (isPlain(a) && isPlain(b)) diff(b, a, path, out);
    else if (!foundry.utils.objectsEqual({ v: a }, { v: b })) out[path] = a;
  }
  for (const k of Object.keys(before ?? {})) {
    if (k in (after ?? {})) continue;
    const del = foundry.data?.operators?.ForcedDeletion?.create?.();
    if (del) out[`${prefix}.${k}`] = del;
    else out[`${prefix}.-=${k}`] = null;
  }
}
