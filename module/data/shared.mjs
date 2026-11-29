import { TAGANDTALLY } from "../config.mjs";

const fields = foundry.data.fields;

/** A wound track: filled boxes out of a fixed maximum. */
export function woundTrackField(max) {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, min: 0, max, initial: 0 })
  });
}

export function woundsSchema() {
  const schema = {};
  for (const [key, def] of Object.entries(TAGANDTALLY.woundTracks)) {
    schema[key] = woundTrackField(def.max);
  }
  return new fields.SchemaField(schema);
}

/**
 * Derived wound data shared by characters and creatures.
 * Adds max/filled per track, total, severity, vitality (for token bars) and
 * the text of the worst applying wound item.
 */
export function prepareWounds(system, actor) {
  const wounds = system.wounds;
  let total = 0;
  let max = 0;
  let severity = 0;
  for (const key of TAGANDTALLY.woundTrackOrder) {
    const def = TAGANDTALLY.woundTracks[key];
    const track = wounds[key];
    track.max = def.max;
    track.value = Math.clamp(track.value, 0, def.max);
    track.boxes = Array.from({ length: def.max }, (_, i) => i < track.value);
    track.label = def.label;
    total += track.value;
    max += def.max;
    if (track.value > 0) severity = Math.max(severity, def.severity);
  }
  if (wounds.lastingScar.value >= TAGANDTALLY.woundTracks.lastingScar.max) severity = 5;
  wounds.total = { value: total, max };
  wounds.vitality = { value: max - total, max };
  wounds.severity = severity;
  wounds.severityLabel = TAGANDTALLY.severityLabels[severity];
  // Worst wound item (highest track, most recent first).
  const woundItems = actor?.items?.filter((i) => i.type === "wound" && !i.system.healed) ?? [];
  const rank = (i) => TAGANDTALLY.woundTracks[i.system.injuryType]?.severity ?? 0;
  woundItems.sort((a, b) => rank(b) - rank(a) || (b.sort ?? 0) - (a.sort ?? 0));
  const worst = woundItems[0];
  wounds.worst = worst ? { id: worst.id, name: worst.name, hinders: worst.system.hinders, track: worst.system.injuryType } : null;
}

export function wealthSchema() {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, min: 0, max: 6, initial: 3 }),
    qualityOfLife: new fields.NumberField({ required: true, integer: true, min: -1, max: 1, initial: 0 }),
    inDebt: new fields.BooleanField({ initial: false }),
    /** SRD gambling tally toward the next Wealth level (5 climbs, below 0 drops). */
    tally: new fields.NumberField({ required: true, integer: true, min: 0, max: 5, initial: 0 }),
    coins: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 })
  });
}

/** Localize a sentence connective, falling back to the English default before i18n is ready. */
/** Portuguese (and other Romance languages) put the adjective after the noun: "Contrabandista Anão engenhoso". */
export function nounFirst() {
  return /^(pt|es|fr|it)/.test(globalThis.game?.i18n?.lang ?? "en");
}

const PT_JOIN = { de: { o: "do", a: "da", os: "dos", as: "das" }, em: { o: "no", a: "na", os: "nos", as: "nas" }, por: { o: "pelo", a: "pela", os: "pelos", as: "pelas" }, a: { o: "ao", os: "aos" } };

/** Portuguese joins between pieces: "em [o rosto]" -> "no [rosto]", "de o passado" -> "do passado", "em em" -> "em". */
export function contractPt(text) {
  if (typeof text !== "string") return text;
  const cap = (prep, out) => (prep[0] === prep[0].toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out);
  text = text.replace(/\b(em|de|do|da|a|o|com|por|que|para)(\s*\]?\s*\[?\s*)\1\b/gi, (m, w, gap) => (/[\[\]]/.test(gap) ? m : w));
  text = text.replace(/\b(de|em|por|a)\s+\[(o|a|os|as)\s+/gi, (m, prep, art) => { const out = PT_JOIN[prep.toLowerCase()]?.[art.toLowerCase()]; return out ? `${cap(prep, out)} [` : m; });
  return text.replace(/\b(de|em|por|a)(\s+)(o|a|os|as)\b(?=\s)/gi, (m, prep, gap, art) => { const out = PT_JOIN[prep.toLowerCase()]?.[art.toLowerCase()]; return out ? cap(prep, out) : m; });
}

/** A gendered adjective whose noun is unknown, in Portuguese: "Tóxico" -> "Tóxico(a)". */
export function eitherGender(text) {
  return typeof text === "string" && /o$/.test(text) && !/\(a\)$/.test(text) ? `${text}(a)` : text;
}

export function word(key, fallback) {
  const k = `TAGANDTALLY.Words.${key}`;
  const v = globalThis.game?.i18n?.localize?.(k);
  // An empty string is a valid translation (the word is dropped in that language).
  return typeof v === "string" && v !== k ? v : fallback;
}

/** Collapse double spaces and spaces before punctuation left by empty connectives. */
export function tidy(text) {
  return String(text ?? "").replace(/\s+([.,;:])/g, "$1").replace(/\s{2,}/g, " ").trim();
}

export function htmlField() {
  return new fields.HTMLField({ required: true, blank: true, initial: "" });
}

export function levelField(initial = 1) {
  return new fields.NumberField({ required: true, integer: true, min: 1, max: 10, initial });
}
