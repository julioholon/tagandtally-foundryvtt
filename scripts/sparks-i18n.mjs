// Sparks table translations: data/sparks/i18n/<lang>/<file>.json maps { tableName: { "English row": "translation" } }.
// Usage:
//   node scripts/sparks-i18n.mjs tables <phase>          list the tables of a phase (see PHASES)
//   node scripts/sparks-i18n.mjs extract <lang> <phase>  create/merge the skeleton files for a phase (blank = to translate)
//   node scripts/sparks-i18n.mjs check <lang>            report blanks and translations that lost a {token} or [bracket]
import fs from "node:fs"; import path from "node:path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SPARKS = path.join(ROOT, "data/sparks");
const index = JSON.parse(fs.readFileSync(path.join(SPARKS, "index.json"), "utf8"));
const generators = JSON.parse(fs.readFileSync(path.join(SPARKS, "generators.json"), "utf8"));

/** Every bundled table: name -> { file, rows: [english values] }. */
const tables = new Map();
for (const file of index) {
  const data = JSON.parse(fs.readFileSync(path.join(SPARKS, file), "utf8"));
  const add = (name, rows) => tables.set(name, { file, rows: [...new Set(rows.map((r) => String(r ?? "")).filter(Boolean))] });
  if (Array.isArray(data)) for (const t of data) {
    if (!t?.name) continue;
    if (t.name === "resolution-types") add(t.name, (t.types ?? []).map((x) => x.label));
    else if (t.name === "resolution-details") add(t.name, Object.values(t.details ?? {}).flatMap((d) => Object.values(d ?? {})));
    else add(t.name, (t.table ?? []).map((r) => r.value ?? r.label));
  }
  else if (data?.list) add(data.name, data.list);
  else if (file.endsWith("resources.json")) {
    // The Workshop resource catalogue: names and their columns (shown as "resource" and "resource.<column>").
    const entries = Object.values(data).flatMap((cat) => Object.values(cat));
    add("resource", entries.map((e) => e.name));
    for (const col of ["descriptor", "special", "rarity", "resourceType"]) add(`resource.${col === "resourceType" ? "resource-type" : col}`, entries.map((e) => e[col]));
  }
}
// The tarot deck (data/tarot.json): card names, words, meanings and flaws, as one "tarot" table.
{
  const cards = JSON.parse(fs.readFileSync(path.join(ROOT, "data/tarot.json"), "utf8")).cards;
  tables.set("tarot", { file: "tarot.json", rows: [...new Set(cards.flatMap((c) => [c.name, c.suit, ...["upright", "reversed"].flatMap((k) => [c[k]?.word, c[k]?.text, c[k]?.flaw])]).filter(Boolean).map(String))] });
}

const findGen = (id) => generators.groups.flatMap((g) => g.generators).find((g) => g.id === id);
const tokens = (text) => [...String(text).matchAll(/\{([^}]+)\}/g)].flatMap((m) => m[1].split("??").map((a) => a.trim().split("|")[0].trim().replace(/^=/, "").split(".")[0]));
/** Tables a generator can reach, for the given theme prefixes; names are left alone (they are names). */
function reach(genIds, themes = ["fantasy"]) {
  const out = new Set(); const queue = genIds.flatMap((id) => tokens(findGen(id)?.template ?? ""));
  const resolve = (ref) => {
    if (ref.includes("[")) { const prefix = ref.slice(0, ref.indexOf("[")).replace(/-$/, ""); return [...tables.keys()].filter((n) => [prefix, ...themes.map((t) => `${t}-${prefix}`)].some((p) => n.startsWith(`${p}-`))); }
    return [`${ref}`, ...themes.map((t) => `${t}-${ref}`)].filter((n) => tables.has(n));
  };
  while (queue.length) {
    const ref = queue.shift();
    for (const name of resolve(ref)) {
      if (out.has(name)) continue;
      out.add(name);
      for (const row of tables.get(name).rows) queue.push(...tokens(row));
    }
  }
  return [...out].filter((n) => !/name/.test(n));
}

const PHASES = {
  1: () => [...new Set([
    ...reach(["npc", "creature", "faction", "quest", "scene", "insight"]),
    ...[...tables.keys()].filter((n) => /^(inspiration-|resolution-)/.test(n)),
    "time-of-day", "weather", "season"
  ])].filter((n) => tables.has(n)).sort()
};

PHASES[2] = () => {
  const p1 = new Set(PHASES[1]());
  const files = ["tables/gear.json", "tables/wounds.json", "tables/spells.json", "tables/hex.json", "tables/dungeons.json", "tables/settings/fantasy/hex.json", "tables/settings/fantasy/dungeon.json"];
  const byFile = [...tables.keys()].filter((n) => files.includes(tables.get(n).file));
  const gens = reach(["armor", "item", "weapon", "trap", "consumable", "location", "dungeon", "lair", "room", "spell", "wound", "blood-magic-trauma"]);
  return [...new Set([...byFile, ...gens])].filter((n) => !/name/.test(n) && !p1.has(n)).sort();
};

/** Everything left, every theme; personal names (syllables, first names, surnames) stay as they are. */
PHASES[3] = () => {
  const earlier = new Set([...PHASES[1](), ...PHASES[2]()]);
  return [...tables.keys()].filter((n) => !earlier.has(n) && !/name-part|firstname|middlename|surname|lastname/.test(n)).sort();
};

const [cmd, a, b] = process.argv.slice(2);
const langDir = (lang) => path.join(SPARKS, "i18n", lang);
if (cmd === "tables") {
  const list = PHASES[a]();
  for (const n of list) console.log(`${n}\t${tables.get(n).file}\t${tables.get(n).rows.length}`);
  console.log(`${list.length} tables, ${list.reduce((s, n) => s + tables.get(n).rows.length, 0)} rows, ${list.reduce((s, n) => s + tables.get(n).rows.join(" ").split(/\s+/).length, 0)} words`);
} else if (cmd === "extract") {
  const byFile = {};
  for (const n of PHASES[b]()) { const t = tables.get(n); (byFile[t.file.replace(/^tables\//, "")] ??= {})[n] = t.rows; }
  fs.mkdirSync(langDir(a), { recursive: true });
  for (const [file, ts] of Object.entries(byFile)) {
    const out = path.join(langDir(a), file);
    const cur = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
    for (const [n, rows] of Object.entries(ts)) { cur[n] ??= {}; for (const r of rows) cur[n][r] ??= ""; }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(cur, null, 2) + "\n");
  }
  const files = fs.readdirSync(langDir(a), { recursive: true }).filter((f) => f.endsWith(".json") && f !== "index.json").sort();
  const idxPath = path.join(SPARKS, "i18n", "index.json");
  const idx = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : {};
  idx[a] = files; fs.writeFileSync(idxPath, JSON.stringify(idx, null, 2) + "\n");
  console.log(`wrote ${Object.keys(byFile).length} files under data/sparks/i18n/${a}`);
} else if (cmd === "check") {
  let blank = 0, total = 0; const bad = [];
  for (const f of fs.readdirSync(langDir(a), { recursive: true }).filter((f) => f.endsWith(".json"))) {
    const data = JSON.parse(fs.readFileSync(path.join(langDir(a), f), "utf8"));
    for (const [n, rows] of Object.entries(data)) for (const [en, tr] of Object.entries(rows)) {
      total++; if (!tr) { blank++; continue; }
      const t1 = (en.match(/\{[^}]+\}/g) ?? []).sort().join(), t2 = (tr.match(/\{[^}]+\}/g) ?? []).sort().join();
      if (t1 !== t2) bad.push(`${f} ${n}: tokens differ: "${en}" -> "${tr}"`);
      if ((en.match(/\[/g) ?? []).length !== (tr.match(/\[/g) ?? []).length) bad.push(`${f} ${n}: brackets differ: "${en}" -> "${tr}"`);
    }
  }
  console.log(`${total - blank}/${total} translated, ${blank} blank, ${bad.length} problems`); for (const l of bad.slice(0, 40)) console.log("  " + l);
  if (bad.length) process.exitCode = 1;
} else console.log("usage: tables <phase> | extract <lang> <phase> | check <lang>");
