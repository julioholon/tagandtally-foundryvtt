import { TAGANDTALLY } from "../config.mjs";
import { htmlField, levelField, word, tidy, nounFirst, contractPt } from "./shared.mjs";

const fields = foundry.data.fields;

export default class GearData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const str = () => new fields.StringField({ required: true, blank: true, initial: "" });
    return {
      gearType: new fields.StringField({ required: true, initial: "item", choices: Object.keys(TAGANDTALLY.gearTypes) }),
      kind: new fields.StringField({ required: true, initial: "extraordinary", choices: Object.keys(TAGANDTALLY.gearKinds) }),
      level: levelField(3),
      /** "Name is a [descriptor] [material] [type] that [special]." */
      sentence: str(),
      descriptor: str(),
      material: str(),
      subtype: str(),
      special: str(),
      damageType: str(),
      armorClass: new fields.StringField({ required: true, initial: "none", choices: Object.keys(TAGANDTALLY.armorClasses) }),
      consumableMode: new fields.StringField({ required: true, initial: "singleUse", choices: Object.keys(TAGANDTALLY.consumableModes) }),
      quantity: new fields.NumberField({ required: true, integer: true, min: 0, initial: 1 }),
      equipped: new fields.BooleanField({ initial: true }),
      /** Cost level 0-6 for Wealth checks and Item Piles pricing. */
      cost: new fields.NumberField({ required: true, integer: true, min: 0, max: 6, initial: 2 }),
      /** Container capacity (items) when gearType is container. */
      capacity: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      /** Spark table this item was generated from (enables reroll). */
      source: new fields.StringField({ required: true, blank: true, initial: "" }),
      /** Crafting (SRD): rarity 0 none / 1-4 common..legendary (resources and magical components). */
      rarity: new fields.NumberField({ required: true, integer: true, min: 0, max: 4, initial: 0 }),
      /** Augmentations added by the Workshop, each a tag appended to the sentence. */
      augmentations: new fields.ArrayField(new fields.StringField({ required: true, blank: true, initial: "" })),
      /** Broken gear eases nothing until repaired (Workshop > Augment > Repair). */
      broken: new fields.BooleanField({ initial: false }),
      /** A property salvaged from a destroyed item; applied with a Level 5 augment. */
      salvaged: new fields.BooleanField({ initial: false }),
      description: htmlField()
    };
  }

  prepareDerivedData() {
    this.levelLabel = TAGANDTALLY.gearLevels[this.level];
    this.costLabel = TAGANDTALLY.costLevels[this.cost];
    /** Price in coins for the optional coins mode and Item Piles. */
    this.coinPrice = TAGANDTALLY.coins.priceForCost(this.cost);
    this.armor = TAGANDTALLY.armorClasses[this.armorClass];
    this.isWeapon = this.gearType === "weapon";
    this.isArmor = this.gearType === "armor";
    this.isConsumable = this.gearType === "consumable";
    this.isContainer = this.gearType === "container";
    this.isResource = this.gearType === "resource";
    this.rarityLabel = TAGANDTALLY.crafting.rarities[this.rarity]?.label;
    this.rarityModifier = TAGANDTALLY.crafting.rarities[this.rarity]?.modifier ?? 0;
    /** Gear eases a task by 1 as an asset; armor eases defense by its class. Broken gear eases nothing. */
    this.steps = this.broken ? 0 : this.isArmor ? (this.armor?.defense ?? 1) : 1;
    const hasFields = Boolean(this.descriptor || this.material || this.subtype || this.special || this.damageType);
    this.sentenceText = hasFields || !this.sentence ? this.buildSentence() : this.sentence;
  }

  buildSentence() {
    const name = this.parent?.name ?? "This item";
    const t = (v) => (v ? `[${v}]` : "");
    // Portuguese: "[Armadura Leve] [Desgastado(a)] de [Partes de Criatura]"; English: "[Worn] [Leather] [Light Armor]".
    const head = nounFirst()
      ? [t(this.subtype), t(this.descriptor), this.material ? `${word("Of", "of")} ${t(this.material)}` : ""].filter(Boolean).join(" ")
      : [this.descriptor, this.material, this.subtype].map(t).filter(Boolean).join(" ");
    const base = this.#sentence(name, t, head).replace(/\.\s*$/, "");
    const extra = (this.augmentations ?? []).filter(Boolean).map((a) => `${word("And", "and")} ${t(a)}`).join(" ");
    const text = tidy(`${base}${extra ? ` ${extra}` : ""}.`);
    return nounFirst() ? contractPt(text) : text;
  }

  #sentence(name, t, head) {
    switch (this.gearType) {
      case "weapon":
        return `${name} ${word("IsA", "is a")} ${head} ${word("ThatDoes", "that does")} ${t(this.damageType)} ${word("Damage", "damage")}${this.special ? ` ${word("And", "and")} ${t(this.special)}` : ""}.`;
      default:
        return `${name} ${word("IsA", "is a")} ${head || `[${game?.i18n?.localize?.(TAGANDTALLY.gearTypes[this.gearType]) ?? this.gearType}]`}${this.special ? ` ${word("That", "that")} ${t(this.special)}` : ""}.`;
    }
  }
}
