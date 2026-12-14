import { SYSTEM_ID } from "./config.mjs";

/** Ready-made macros, created once in a "Tag & Tally" folder on first load. */
const MACROS = [
  { key: "RollTask", icon: "icons/svg/d20-highlight.svg", command: "game.tagandtally.macros.rollTask();" },
  { key: "Oracle", icon: "icons/svg/eye.svg", command: 'game.tagandtally.macros.oracle(5, "");' },
  { key: "Sparks", icon: "icons/svg/book.svg", command: "game.tagandtally.macros.openSparks();" },
  { key: "CombatFlow", icon: "icons/svg/combat.svg", command: "game.tagandtally.macros.openCombatFlow();" },
  { key: "RollInjury", icon: "icons/svg/blood.svg", command: "game.tagandtally.macros.rollInjury();" },
  { key: "Party", icon: "icons/svg/village.svg", command: "game.tagandtally.macros.openParty();" },
  { key: "Barter", icon: "icons/svg/coins.svg", command: "game.tagandtally.macros.openBarter();" },
  { key: "Travel", icon: "icons/svg/wing.svg", command: "game.tagandtally.macros.openTravel();" },
  { key: "GameLoop", icon: "icons/svg/clockwork.svg", command: "game.tagandtally.macros.openGameLoop();" },
  { key: "Tarot", icon: "icons/svg/card-joker.svg", command: "game.tagandtally.macros.openTarot();" },
  { key: "Campaign", icon: "icons/svg/book.svg", command: "game.tagandtally.macros.startCampaign();" },
  { key: "Downtime", icon: "icons/svg/sleep.svg", command: "game.tagandtally.macros.openDowntime();" },
  { key: "Workshop", icon: "icons/svg/item-bag.svg", command: "game.tagandtally.macros.openWorkshop();" },
  { key: "Factions", icon: "icons/svg/tower.svg", command: "game.tagandtally.macros.openFactions();" },
  { key: "GenerateNPC", icon: "icons/svg/mystery-man.svg", command: "game.tagandtally.macros.generateNPC();" },
  { key: "GenerateCreature", icon: "icons/svg/pawprint.svg", command: "game.tagandtally.macros.generateCreature();" },
  { key: "RandomCharacter", icon: "icons/svg/upgrade.svg", command: "game.tagandtally.macros.randomCharacter();" },
  { key: "ImportAugur", icon: "icons/svg/direction.svg", command: "game.tagandtally.macros.importAugur();" }
];

/**
 * Tools players use too. They are shared at Limited, the level Foundry needs to run a macro, so a
 * player can run them from the hotbar (also Swipe's phone drawer); the GM-only tools stay private.
 */
export const PLAYER_MACROS = new Set(["RollTask", "Oracle", "Sparks", "CombatFlow", "RollInjury", "Party", "Barter", "Travel", "GameLoop", "Tarot", "Downtime", "Workshop"]);

export async function createDefaultMacros({ force = false } = {}) {
  if (!game.user.isGM) return 0;
  // Existing worlds still receive macros added in later releases: the per-key check below skips the ones they already have.
  const folderName = "Tag & Tally";
  let folder = game.folders.find((f) => f.type === "Macro" && f.name === folderName);
  folder ??= await Folder.create({ name: folderName, type: "Macro" });
  const data = MACROS.filter((m) => !game.macros.find((x) => x.folder?.id === folder.id && x.getFlag(SYSTEM_ID, "key") === m.key)).map((m) => ({
    name: game.i18n.localize(`TAGANDTALLY.Macros.${m.key}`),
    type: "script", img: m.icon, command: m.command, folder: folder.id,
    flags: { [SYSTEM_ID]: { key: m.key } },
    ...(PLAYER_MACROS.has(m.key) ? { ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED } } : {})
  }));
  if (data.length) await Macro.createDocuments(data);
  // Macros made before they were shared: open the player tools at Limited (never lowers a level the GM set).
  const LIMITED = CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED;
  const share = game.macros.filter((m) => m.folder?.id === folder.id && PLAYER_MACROS.has(m.getFlag(SYSTEM_ID, "key")) && (m.ownership.default ?? 0) < LIMITED)
    .map((m) => ({ _id: m.id, "ownership.default": LIMITED }));
  if (share.length) await Macro.updateDocuments(share);
  await game.settings.set(SYSTEM_ID, "macrosCreated", true);
  return data.length;
}
