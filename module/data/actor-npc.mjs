import { TAGANDTALLY } from "../config.mjs";
import { woundsSchema, prepareWounds, wealthSchema, htmlField, levelField, word, tidy, nounFirst } from "./shared.mjs";

const fields = foundry.data.fields;

/**
 * NPCs and creatures share one actor type. `creature` toggles the creature
 * sentence (disposition/descriptor/type, motivation, attack, strength, weakness)
 * versus the NPC sentence (descriptor/species/type, does something, motivation, quest, secret).
 */
export default class NpcData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const str = () => new fields.StringField({ required: true, blank: true, initial: "" });
    return {
      creature: new fields.BooleanField({ initial: false }),
      level: levelField(3),
      sentence: new fields.SchemaField({
        disposition: str(),
        descriptor: str(),
        species: str(),
        type: str(),
        doesSomething: str(),
        motivation: str(),
        quest: str(),
        secret: str(),
        attack: str(),
        damageType: str(),
        specialAbility: str(),
        strength: str(),
        weakness: str()
      }),
      /** Hidden information revealed to players once true (or once insights fill a tally). */
      revealed: new fields.SchemaField(Object.fromEntries(["motivation", "quest", "attack", "damageType", "specialAbility", "strength", "weakness", "secret"].map((k) => [k, new fields.BooleanField({ initial: false })]))),
      insights: new fields.SchemaField(Object.fromEntries(["strength", "weakness", "secret"].map((k) => [k, new fields.NumberField({ required: true, integer: true, min: 0, max: 5, initial: 0 })]))),
      attitude: new fields.StringField({ required: true, initial: "indifferent", choices: Object.keys(TAGANDTALLY.dispositions) }),
      wounds: woundsSchema(),
      wealth: wealthSchema(),
      /** Item Piles merchant flag helper; shops sell at cost level. */
      merchant: new fields.BooleanField({ initial: false }),
      biography: htmlField(),
      notes: htmlField()
    };
  }

  prepareDerivedData() {
    const actor = this.parent;
    prepareWounds(this, actor);
    this.dc = TAGANDTALLY.dcForLevel(this.level);
    this.levelLabel = TAGANDTALLY.levels[this.level];
    this.wealth.label = TAGANDTALLY.wealthLevels[this.wealth.value];
    this.wealth.climbCost = TAGANDTALLY.coins.climbCost(this.wealth.value);
    this.wealth.cashOut = TAGANDTALLY.coins.cashOut(this.wealth.value);
    this.wealth.canClimb = this.wealth.value < 6 && this.wealth.coins >= this.wealth.climbCost;
    const knowledge = actor?.knowledgeActor;
    const insights = knowledge && knowledge !== actor ? knowledge.system.insights : this.insights;
    for (const key of this.hiddenDef.insight) {
      if (insights[key] >= TAGANDTALLY.insightsPerTally) this.revealed[key] = true;
    }
    this.sentenceText = this.buildSentence(actor?.name, { hide: this.hiddenKeys().filter((k) => !this.canSee(k)) });
  }

  /** Hidden-field definition for this kind (creature or NPC). */
  get hiddenDef() { return TAGANDTALLY.npcHidden[this.creature ? "creature" : "npc"]; }
  hiddenKeys() { return this.hiddenDef.keys; }

  /**
   * Whether the current user sees a sentence field. Core fields always; hidden ones when revealed,
   * when the world does not hide NPC details at all, or (no solo veil) for GMs and owners.
   */
  canSee(key) {
    if (!this.hiddenKeys().includes(key)) return true;
    const actor = this.parent;
    let hide = true;
    try { hide = game.settings.get("tagandtally", "hideCreatureSecrets") || actor?.constructor.veiled; } catch { hide = true; }
    return !hide || Boolean(actor?.canSeeHidden?.(key));
  }

  buildSentence(name = "", { hide = [] } = {}) {
    const s = this.sentence;
    const hidden = new Set(hide);
    const tag = (v, key) => (hidden.has(key) ? (v ? "[?]" : null) : v ? `[${v}]` : null);
    if (this.creature) {
      const order = nounFirst() ? ["type", "disposition", "descriptor"] : ["disposition", "descriptor", "type"];
      const head = order.map((k) => tag(s[k], k)).filter(Boolean).join(" ");
      let text = `${name || "?"}${head ? ` (${head})` : ""}:`;
      if (s.motivation) text += ` ${word("ThisCreature", "This creature")} ${tag(s.motivation, "motivation")}`;
      if (s.attack) text += ` ${word("AndAttacksWith", "and attacks with")} ${tag(s.attack, "attack")}${s.damageType ? ` ${word("For", "for")} ${tag(s.damageType, "damageType")} ${word("Damage", "damage")}` : ""}`;
      text += ".";
      if (s.specialAbility) text += ` ${word("ItFeatures", "It features a unique ability to")} ${tag(s.specialAbility, "specialAbility")}.`;
      return tidy(text);
    }
    const head = (nounFirst() ? ["type", "species", "descriptor"] : ["descriptor", "species", "type"]).map((k) => tag(s[k], k)).filter(Boolean).join(" ");
    let text = `${name || "?"} ${word("IsA", "is a")} ${head || "..."}`;
    if (s.doesSomething) text += ` ${word("Who", "who")} ${tag(s.doesSomething, "doesSomething")}`;
    text += ".";
    if (s.motivation) text += ` ${word("MotivatedBy", "They are motivated by")} ${tag(s.motivation, "motivation")}`;
    if (s.quest) text += `${s.motivation ? ` ${word("And", "and")}` : ` ${word("They", "They")}`} ${word("WantTo", "want to")} ${tag(s.quest, "quest")}`;
    if (s.motivation || s.quest) text += ".";
    return tidy(text);
  }
}
