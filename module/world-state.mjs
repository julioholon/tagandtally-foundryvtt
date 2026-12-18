import { SYSTEM_ID } from "./config.mjs";

/**
 * A world setting that every client sees and the GM owns. Players' writes
 * are relayed to the active GM over the system socket (Combat Flow uses the
 * same pattern with its own op). `onChange` re-renders the owning app.
 *
 * Two ways to write:
 * - `set(state)` stores a whole state. Fine for the GM, but a player's copy can
 *   be a moment behind, so a whole state from a player can undo someone else's
 *   change that was saved in the meantime.
 * - `apply(name, payload)` runs a named change (`ops`) on the GM's current state.
 *   Players' changes go this way so nothing is lost when people act together.
 *   Until the GM's save comes back, the player sees the change applied to their
 *   own copy; `_acks` in the stored state tells them which of theirs were saved.
 */
export class WorldState {
  static #handlers = new Map();

  #queue = Promise.resolve();
  #pending = [];
  #seq = 0;

  constructor(key, defaults, { onChange, ops } = {}) {
    this.key = key;
    this.defaults = defaults;
    this.onChange = onChange;
    this.ops = ops ?? {};
  }

  register() {
    game.settings.register(SYSTEM_ID, this.key, { scope: "world", config: false, type: Object, default: foundry.utils.deepClone(this.defaults), onChange: () => this.onChange?.() });
    WorldState.#handlers.set(this.key, this);
  }

  get() {
    const stored = game.settings.get(SYSTEM_ID, this.key);
    const state = foundry.utils.mergeObject(foundry.utils.deepClone(this.defaults), stored ?? {}, { inplace: false });
    if (this.#pending.length) {
      const ack = state._acks?.[game.user.id] ?? 0;
      this.#pending = this.#pending.filter((p) => p.seq > ack);
      for (const p of this.#pending) this.ops[p.name]?.(state, foundry.utils.deepClone(p.payload));
    }
    return state;
  }

  /** Store the state; players ask the GM to do it (and re-render optimistically). */
  async set(state, extra = {}) {
    if (game.user.isGM) return this.#enqueue(async () => {
      await game.settings.set(SYSTEM_ID, this.key, state);
      await this.afterSet?.(extra);
    });
    if (!WorldState.#gmOnline()) return;
    game.socket.emit(`system.${SYSTEM_ID}`, { op: "worldState", key: this.key, state, extra });
    this.onChange?.();
  }

  /** Run the named change on the GM's current state (players relay it to the GM). */
  async apply(name, payload = {}) {
    if (!this.ops[name]) throw new Error(`${SYSTEM_ID} | unknown ${this.key} op "${name}"`);
    if (game.user.isGM) return this.#applyOp(game.user.id, name, payload, 0);
    if (!WorldState.#gmOnline()) return;
    // Increasing across reloads, so a fresh client never reuses an acknowledged number.
    this.#seq = Math.max(Date.now(), this.#seq + 1);
    this.#pending.push({ seq: this.#seq, name, payload: foundry.utils.deepClone(payload) });
    game.socket.emit(`system.${SYSTEM_ID}`, { op: "worldStateOp", key: this.key, name, payload, seq: this.#seq, userId: game.user.id });
    this.onChange?.();
  }

  /** GM side: apply a change on the freshest state and store it, one change at a time. */
  #applyOp(userId, name, payload, seq) {
    return this.#enqueue(async () => {
      const state = this.get();
      try { this.ops[name]?.(state, payload, { userId }); }
      catch (err) { console.error(`${SYSTEM_ID} | ${this.key} op "${name}" failed`, err); }
      if (seq) state._acks = { ...(state._acks ?? {}), [userId]: Math.max(seq, state._acks?.[userId] ?? 0) };
      await game.settings.set(SYSTEM_ID, this.key, state);
    });
  }

  /** Run GM writes in order: an op always reads the state the previous write stored. */
  #enqueue(fn) {
    const run = this.#queue.then(fn);
    this.#queue = run.catch((err) => console.error(`${SYSTEM_ID} | ${this.key} write failed`, err));
    return run;
  }

  /** Players' writes need a GM to store them. */
  static #gmOnline() {
    if (game.users.activeGM) return true;
    ui.notifications.warn(game.i18n.localize("TAGANDTALLY.NoActiveGM"));
    return false;
  }

  /** Register the socket relay once (on ready). */
  static registerSocket() {
    game.socket.on(`system.${SYSTEM_ID}`, async (data) => {
      if (!["worldState", "worldStateOp"].includes(data?.op) || game.user !== game.users.activeGM) return;
      const ws = WorldState.#handlers.get(data.key);
      if (!ws) return;
      if (data.op === "worldStateOp") return ws.#applyOp(data.userId, data.name, data.payload ?? {}, data.seq ?? 0);
      // A whole state from a player: keep the acknowledgements the GM already stored.
      const acks = ws.get()._acks ?? {};
      const state = data.state ?? {};
      state._acks = { ...acks };
      for (const [id, s] of Object.entries(data.state?._acks ?? {})) state._acks[id] = Math.max(s, acks[id] ?? 0);
      await ws.set(state, data.extra ?? {});
    });
  }
}
