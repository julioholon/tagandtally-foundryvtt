# Changelog

## 0.14.7 (2026-12-19)

- **Game loop works with no GM online:** players' changes were saved by the GM's client, so in a game
  played with no GM connected, players' rolls never spent their actions. The Game loop now lives in a
  hidden journal entry that every player owns ("Tag & Tally: Game loop (data)", kept out of the
  Journal sidebar), so players save their own changes. Each change sends only the fields it changed
  and the action log and stakes are stored by id, so several people (players or GMs) acting at once
  don't overwrite each other. The first GM to open the world with this version copies the current loop
  into the entry. Advancing to the next scene still needs a GM online (it moves factions, days and the
  Chronicle). Downtime and Travel still save players' changes through a GM.
- **Inventory columns line up again:** on character and NPC sheets the Level / Qty / Cost headings sat
  one column to the right of their values (Level showed over the quantity), because the row's buttons
  had no matching space in the heading row. The buttons now take the same width in the heading and in
  every row, also in the Tags and Spells lists. Phones unchanged.
- **Set actions by hand:** in the Game loop, the owner of a character (or a GM) can click one of its
  action boxes to set how many actions are left; clicking the last full box empties it.

## 0.14.6 (2026-12-18)

Game loop, players' actions (checked live with two sessions, one acting as a player):
- **Players' rolls spend their actions again:** a player's change to the loop used to be sent to the GM
  as the whole loop state, read from the player's copy. When people acted at the same time, or a player
  rolled twice before the GM's update came back, the later state overwrote the earlier one and actions
  were lost (in the test, 6 rolls at once counted as 1). Players now send only the change (spend an
  action, refund, vote, ready, a log line, a stake or scene field), and the GM's client applies it to the
  current state, one change at a time. The GM's own rolls go through the same queue.
- **The counter drops at once on the player's screen:** the player sees their change right away, before
  the GM's update arrives.
- **No GM connected:** a player's change to the Game loop, Downtime or Travel can't be saved without a
  GM, so the player now gets a warning instead of the change silently disappearing.

## 0.14.5 (2026-12-14)

Phones, with the [Swipe VTT](https://github.com/crlngn/swipe-vtt) module (checked live with Swipe 2.14.2
on an emulated iPhone):
- **Tools on the phone:** Swipe hides Foundry's scene controls, where the Tag & Tally buttons live, but
  keeps the macro hotbar (its </> drawer). On a phone, the Game loop and Sparks macros are put once on
  the user's hotbar, in empty slots (client setting "Phone: put the tools on my hotbar", on by default;
  `game.tagandtally.macros.placePhoneMacros()` puts them back).
- **Players can run the tool macros:** the macros players use (Game loop, Sparks, Roll task, Oracle,
  Combat flow, Roll injury, Party, Barter, Travel, Tarot, Downtime, Workshop) are now shared at
  Limited, the level Foundry needs to run a macro. They were private to the GM; the GM's client updates
  existing worlds on its next start. GM tools (Campaign start, Factions, generators, Augur import) stay
  private.
- **Windows laid out for the phone instead of shrunk:** Swipe scales any window wider than the screen
  (ours came out at half size). Tag & Tally windows are now marked phone-ready on a phone and take the
  whole screen width: the Game loop, Sparks and the character sheet (header scrolls away with the page,
  tabs scroll sideways, one column, item lists on two lines: name and sentence, then values and buttons).
  Desktop is unchanged.

## 0.14.4 (2026-12-06)

- Life stages: besides Background, Skill, Flaw and Occupation, each stage can roll a random **Trait**,
  **Experience** and **Reputation** (an inspiration adjective + noun). Adult and elder backgrounds roll
  from the young-adult table.
- Every tag whose type has a table can be rerolled, including tags added by hand with "+": the dice
  use the table the tag came from, else its type's table (Background, Skill, Flaw, Trait, Occupation,
  Experience, Reputation; Condition, Scene and Other have none). Shown on the Life stages and Tags
  tabs and, new, beside the type on the tag's own sheet.
- Portuguese tag types: "Perícia" (was "Perícia / Habilidade") and "Fraqueza" (was "Defeito / Fraqueza").

## 0.14.3 (2026-12-03)

- Tarot in Portuguese, noun before adjective: the Prophecy's opposition ("Um(a) [Guerreiro]
  [independente] que ...") and finale ("[Defender] o(a) [Mercador] [Sussurrante] ...") verses, the
  prophecy's name ("Profecia do Guerreiro independente"), its first grand quest ("Desmascarar o(a)
  Guerreiro independente"), and the tarot character sentence, which also says "que" instead of "who".
- Release workflow: each release is also registered on foundryvtt.com (Package Release API, needs the
  FOUNDRY_RELEASE_TOKEN repository secret); the workflow file no longer reads a secret in a step's `if:`,
  which GitHub rejected.

## 0.14.2 (2026-11-30)

- Character sheet header: with a Portuguese interface the editable sentence reads noun first, like the
  "Frase" below it: "é um(a) [Espião/Informante] [Povo-Fera] [obstinado(a)] que [...]" (type,
  species, descriptor). The fields are reordered in the page, so Tab follows the same order.

## 0.14.1 (2026-11-30)

Portuguese fixes on item sheets (checked live with a pt-BR interface):
- **Spells:** the sentence reads "é um(a) magia [delicada] de [Ordem] que [...]", and the spell elements
  are translated on the sheet and in the sentence (Ordem, Espírito, Vazio, Caos; Terra, Ar, Água,
  Morte, Ilusão, Fogo, Mente, Luz, Som, Sombra, Tempo, Vida, Espaço; Dano, Controle, Invocação,
  Proteção, Contramagia).
- **Gear:** noun first, "é um(a) [Armadura Leve] [Desgastado(a)] de [Partes de Criatura] que [...]";
  weapons "... que causa dano [X] e [...]".
- **Wounds:** "Este(a) [Lesão Debilitante] [Tóxico(a)] é um(a) [talho] [descolorido(a)] nas [costelas]
  que [...]": track before damage, mark before descriptor, the damage takes "(a)", "em + o/a" contracts.
- New gear, wounds and crafted items are named noun first ("Armadura Leve Rígido(a)", "talho
  descolorido(a)"). Items created before keep their name: rename them by hand if you want.

## 0.14.0 (2026-11-29)

- **Sparks in Portuguese.** New world setting **Sparks language** (English / Português (Brasil)), also
  offered in the Campaign start wizard. It sets the language the random tables and the generated
  sentences are written in, for everyone in the world.
- Phase 1 translation (draft, under review): NPC and creature sentences, factions, quests and their
  goal / reward / consequence, quest tasks, scenes and their time / weather / season, insights, and
  the resolution texts and roll-type labels shown in chat (143 tables, 1,800 entries). Other tables
  stay in English until their phase.
- Translations live in `data/sparks/i18n/<lang>/` as "English entry -> translation" per table; the dice
  still roll the English tables, so tables that depend on each other (a creature's attack on its
  type, a quest's objective on its type) keep working. Missing entries fall back to English.
  `scripts/sparks-i18n.mjs` lists a phase's tables, creates the files and checks them.
- World RollTables imported from Sparks are translated too when the rolled row is unchanged; rows a
  GM wrote stay as written.
- Portuguese word order and joins: quest tasks and reputation tags put the adjective after the noun,
  and pieces joined across tables are contracted (de + o = do, em + a = na, por + o = pelo).
- What was already rolled keeps its language: reroll a field (dice icon) to get it in Portuguese.
- Phase 2 translation (draft): gear (weapons, armour, items, traps, consumables), wounds, spells,
  places (location, lair, room, dungeon) and hex / urban / dungeon exploration (another 1,818 entries).
  Spell keys, armour weight, travel events and districts are still read from the English rows.
- Phase 3 translation (draft): character appearance, species builder, life stages, names built from
  words (factions, dungeons, lairs, spells, creatures, noun first), creature attacks, NPC interaction
  tables, the Workshop resource catalogue (harvested items get Portuguese names), the tarot deck
  (traditional Brazilian card names), the keyword list, and the modern and monster-hunter themes.
  Every Sparks table now has a pt-BR translation (7,902 entries); personal names stay as they are.
- Heights are in metres in Portuguese (1,70 m), and a Portuguese appearance roll fills the sheet's
  Height field (it looked for "Height:" only).
- Portuguese titles keep joining words lowercase ("Lança do Abismo"); a word repeated where two
  tables meet is collapsed ("em em" -> "em").
- Portuguese order: the noun comes before the adjective in the NPC, creature and type sentences
  ("Contrabandista Anão engenhoso", "Morto-vivo Devoto Mutável") and, with a Portuguese interface,
  in the NPC, character and faction sheet headlines. Adjectives that change with gender read "(a)".
- Portuguese terminology: "NPC" stays "NPC" (no more "PdM" / "PNJ"), and Insight is "Intuição",
  in the interface and the tables.

## 0.13.6 (2026-11-26)

- Quick rerolls fixed on the Faction sheet: its dice did nothing (the faction sheet did not have the
  action). A reroll now tries again when it lands on the value already there (short tables such as
  species repeat often), so every click changes the field.
- The dice sit on the right of their field instead of under it (NPC / creature, faction, appearance).
- New quick rerolls on item sheets, from the same Sparks tables that fill them: a quest's type,
  objective (for its current type), goal, reward and consequence; a gear's descriptor, material,
  subtype, special and damage type; a wound's descriptor, mark, body part, damage type and hindrance;
  a spell's descriptor. The quest's "regenerate" wand moves beside the objective.

## 0.13.5 (2026-11-26)

- Game loop: the verdict is no longer chosen twice. The footer only shows it (the result of the players'
  Ready votes, e.g. "Good (by vote)"); the GM verdict buttons are gone from the loop. The GM can still
  change the verdict in the Scene Aftermath window when the scene closes. A GM verdict stored on a scene
  by 0.13.4 is ignored.

## 0.13.4 (2026-11-26)

Game loop tidied (checked live on Foundry 14):
- **Ready is the vote.** Each character's Ready is three buttons, 👍 Good / ⚖ Mixed / 👎 Bad: done with the
  scene, you mark Ready with the outcome you would take (Good keeps the boons, Bad the consequences,
  Mixed both). Clicking it again takes it back.
- **Verdict next to Advance time**, in the footer with the ready count and the vote tally; it shows the
  result by vote, and the GM can pick one instead.
- Scene block: time scope is a narrow select beside the quest picker, which gets an "open quest" button
  and a "+" (the tally rows under it are gone); intent takes the full width; the Stakes text box is
  replaced by a Stakes section with **+ Boon** / **+ Consequence** buttons and aligned rows (sign, kind,
  Random, name, delete).
- More compact: the toolbar is one line with icon buttons (tooltips), level / time / weather / season are
  chips on one line, the instructions are shorter, the window is 760 px wide so a character's action
  buttons fit on one line.

## 0.13.3 (2026-11-26)

- Game loop: the 0.13.2 redesign is reverted (its tabs did not respond: Foundry reserves the `tab`
  action name). The window is back to the 0.13.1 layout, instructions and Stakes text included, with
  one change: it no longer grows past the screen. It opens at most 780 px tall (less on small screens),
  its content scrolls inside it, and the scroll position is kept when it re-renders after a roll.
- The Good / Mixed / Bad verdict buttons sit on one line.

## 0.13.2 (2026-11-26)

- Game loop redesigned to be lighter. The window has a fixed size and only its content scrolls, with a
  fixed footer (ready count and Advance time). A one-line header with icon buttons (add party, add
  selected tokens, Chronicle, help) and a banner with the scene sentence and level / time / weather /
  season chips replace the long instruction paragraph, which now opens from the `?` icon.
- Four tabs: **Scene** (scope, quest, intent, boons and consequences, verdict), **Party** (one compact row
  per character with action pips, vote icons and Ready, and an icon-only action bar with tooltips),
  **Between scenes** (Workshop and Downtime per character; it opens by default when no scene is in
  play) and **Log** (scene log and previous scenes).
- The Stakes text box is gone: boons and consequences are two columns. A line is a kind and, for kinds
  that can be named, a field that is random while empty and specific once you type a name (no checkbox).
- Intent, boons, consequences and the verdict are edited by GMs only.
- Votes are thumbs up / balance / thumbs down icons; the verdict is a Good | Mixed | Bad control.

## 0.13.1 (2026-11-26)

- Quick rerolls: a dice icon beside each field rerolls just that value from the Sparks generator it
  came from. On the NPC / creature Main tab (sentence fields and the hidden ones), on the Faction
  sentence (descriptor, organization type, core function, goal, secret) and on each Appearance field
  of a character. A creature's attack, special ability, strength and weakness are rolled for its
  current type and damage type. Fields you cannot see yet have no button: reveal them first.

## 0.13.0 (2026-11-26)

- Game loop stakes: under the Stakes text, **+ Boon** and **+ Consequence** add lines. Each line is a
  random kind or a chosen one (item, coins, skill, trait, flaw, reputation, place, NPC, lead, combat,
  gear lost, hazard...), and for the kinds that can be named a **Random** checkbox lets you type the
  exact thing instead (the Scorched Wand, an NPC's name, a skill, a place, an amount of coins).
- Verdict: each character votes Good / Mixed / Bad on how the scene went, and the GM can set the
  verdict, which wins over the votes (a tie is Mixed). Closing the scene writes the stakes and the
  verdict into the Chronicle.
- Scene Aftermath: Advance time opens the Aftermath window on the GM's screen with the scene's lines
  rolled (or named), the verdict applied (Good crosses out the consequences, Bad the boons, Mixed
  leaves the choice) and an extra outcome on each side the verdict favours (Good: a boon, Bad: a
  consequence, Mixed: one of each). Any line can be put back or crossed out by hand, rerolled, changed
  or given to another character, then applied.
- The Aftermath window also lets you type a name for item, coins, skill, trait, flaw, reputation,
  place, NPC, lead and combat outcomes, in quest results and spoils too.
- Manual check list (not testable offline): add boons and consequences with both random and named
  lines, vote as two players, set the verdict as GM, Advance time and use the Scene Aftermath, the
  Chronicle page, and the dice buttons on an NPC, a creature, a faction and a character.

## 0.12.1 (2026-11-25)

- Aftermath can grant new tags. Good: a new skill, a new trait, a good reputation. Bad: a new flaw
  (hindering) or a bad reputation (hindering). Skills, traits and flaws come from the Sparks life
  tables, reputations from the inspiration tables. A skill the character already has gains a tally
  instead. They appear in quest results and in spoils (a flaw as trouble, a skill or trait with a rich
  haul), and each line can be rerolled or switched like any other.

## 0.12.0 (2026-11-25)

- Spoils: once a fight is resolved, each character's row in the Combat flow gets a **Spoils** button
  (a Task Roll at the opponent's level) and a **Harvest** button (opens the Workshop's Harvest tab).
- Loot / Search: a new Game loop action (it spends a scene action like any roll) for an explored
  place or the fallen: a Task Roll at the scene level.
- Both open the Aftermath by band: Fail, and = trouble (hazard, a fight when searching, gear lost);
  Fail, but = a little coin; Success, but = a find plus trouble; Success = two finds (items or coins);
  Success, and = two finds plus a lead, information, a contact or a place to explore.
- New Aftermath outcomes, also in quest results: a **new place to explore** (journal + known places)
  and a **new contact** (NPC created, added to the character's people at Indifferent; GM only).
- Release from GitHub: the Release workflow can be started from the Actions tab (Run workflow, type the
  version). It creates the tag on the chosen branch, stamps the manifest and publishes the zip, so no
  local git is needed. Pushing a `v*` tag still works.
- Manual check list (not testable offline): Spoils and Harvest after a resolved combat, Loot / Search
  from the Game loop with both sources, each band, a place and a contact outcome, Run workflow release.

## 0.11.0 (2026-11-25)

- Aftermath tool: what a result sets in motion, as a list of outcomes, each rolled from a weighted pool,
  rerollable, changeable (kind selector), given to one character (recipient selector) and applied one
  by one or all at once. Each applied outcome posts a chat card.
- Good outcomes: an item (gear generator at the scene level), coins (or a Wealth tally mark without coins
  mode), a better relationship, a new lead (quest), an insight on a faction or an NPC secret.
  Bad outcomes: coins or Wealth lost, a worse relationship, a lead with a catch (the quest starts with
  3 Countdown marks), misleading information, combat (a creature of the scene level is created and
  the Combat flow opens against it), gear lost, a hazard (a wound and its sentence).
- Quest resolution now has a result: the roll sets the quest to completed (any success) or failed (Fail,
  and), the chat card states the Reward or Consequence, and the Aftermath opens by band: Success, and =
  two good, Success = one good, Success, but = one good and one bad, Fail, but = one bad, Fail, and =
  two bad.
- A task closed with Success, and offers one good outcome from a chat button.
- Players can apply outcomes only to characters they own; creating the combat creature needs a GM.
- Manual check list (not testable offline): resolve a quest at each band, split two outcomes between two
  characters, reroll and change kinds, apply a combat outcome, task Success, and button.

## 0.10.0 (2026-11-25)

- Quest tasks: the + on a quest's steps rolls a Verb Adjective Noun from the inspiration tables; edit the
  line or reroll it before adding, and reroll any open task later (dice icon).
- Investigating a quest's Plan no longer marks the tally: a success adds open tasks (1, 2 or 3 by band,
  capped by the Plan boxes still free). Location investigations still mark the Location tally.
- Closing a task takes a Task Roll (d20 on the task, in the quest sheet or the Quests tab). Success closes
  it, which marks the Plan and clears a Countdown mark (SRD); Success, but adds a complication from the
  inspiration table; Success, and clears one more Countdown mark; Fail, and presses the Countdown (once,
  also when the Game loop scene already serves the quest). Players can no longer tick tasks by hand.
- Hidden Location: every new quest rolls a Location (Sparks) kept out of sight. When the Location tally
  fills it is revealed: a chat card, a place journal and a row in the character's known places. The GM can
  reroll or reveal it earlier from the quest sheet.
- Manual check list (not testable offline): + on a quest, Investigate > Plan, rolling a task from the
  Quests tab, filling the Location tally, reveal as player and GM.

## 0.9.5 (2026-11-25)

- Campaign start rewinds the day to 1 and clears the scene history, so the Game loop starts at scene 1, day 1.

## 0.9.4 (2026-11-24)

- Campaign start also writes the Prophecy as the first page of the Campaign Chronicle (the separate
  prophecy journal in the campaign folder stays).
- Task roll dialog: toggling a tag or gear no longer scrolls the list back to the top.

## 0.9.3 (2026-11-24)

- Species & type builders on a character sheet now grant as you edit: abilities become trait tags, the
  weakness and extra-ability flaws become hindering flaw tags, renaming the tag renames the sentence
  slot, base MAI follows. A refresh button on the builder grants the current sheet at once (for species
  or types filled in before this release).
- Randomize character keeps the quests the character was given (grand quests, first quest, Augur
  quests); only the previous generated character arc is replaced.

## 0.9.2 (2026-11-24)

- Campaign start dialog laid out as a proper form (one row per field, the steps in a box). Starts by
  setting the Simple Calendar date and time when the module is active. If a campaign is ongoing it asks
  before deleting that campaign's journals (Chronicle, prophecy) and resetting the Game loop; actors stay.
  The four Oracle opening questions are gone.
- The Celtic Cross is replaced by the **Prophecy**: four verses rolled from the Sparks tables (an
  opposition, an escalation, a trigger, a finale), every bit rerollable, journaled as the prophecy, and
  turned into four grand quests (unmask the opposition, prevent the escalation, stop the trigger,
  achieve the finale) on a chosen character.
- Tarot "Apply to a character" now asks which character or NPC and confirms before replacing the
  sentence (it used to pick the character on its own). Every card also shows its SRD flaw.
- Species & type builders: the ability description field is gone; the flaw paying for a third or later
  ability is drawn from the SRD tarot flaws (dice beside it draws another).

## 0.9.1 (2026-11-24)

- 

## 0.9.0 (2026-11-24)

- **Species & type builders** (SRD guides): species and type umbrella tags carry the creation sheet: the
  sentence (aged / descriptor / cultural trait / feature, or descriptor / type / specializes in), languages
  or parent type, magic access with aspects and base MAI, one weakness and the abilities (two free, each
  one beyond two needs a flaw; the sheet flags the missing ones). Every field rerolls from Sparks; the wand
  regenerates the whole sheet. The Sparks Species and Type generators now create these items in a
  "Species & Types" Items folder (the library). Drop one on a character, or use the sheet's Apply button:
  the sentence slot and its old umbrella tag are replaced, the abilities become trait tags, the weakness
  and the extra flaws become hindering flaw tags, and the base MAI is the higher of species and type.
- **Campaign start** wizard (token controls, macro, `game.tagandtally.campaign.start()`): name and theme,
  N random characters added to the party, a journal folder and the Campaign Chronicle, a Celtic Cross
  prophecy journal plus a grand quest on each character, a first quest with its giver NPC already in
  everyone's relations, the opening scene in the game loop and four Oracle opening questions, then a
  chat card with the Augur Nexus checklist (region or star system, factions, starting location).
- **Tarot** app (token controls, macro, `game.tagandtally.tarot.open()`): the SRD's three decks (major
  arcana are descriptors, court cards are types, numbered cards are what the character does). Draw a
  character sentence from three cards, or a ten-card Celtic Cross with the position meanings; flip or
  redraw a card, send the reading to chat, journal it as a prophecy (optionally with a grand quest),
  or apply the sentence to a character. Card text from the SRD tarot generator (CC BY-SA).

## 0.8.3 (unreleased)

- Quest sheet is wider and lists the three tallies one per row, so the Countdown's ten boxes fit.
- Game loop shows the selected quest's tallies under the picker (click the name to open it).
- Countdown pressure: a Fail-and roll in the scene fills the scene's quest Countdown by 1; Advance time
  fills it by the scope's marks (day / week 1, month 2, year 3), like the factions. Both in config.
- Dropping an Augur Nexus person on an NPC sheet links the actor and imports the dossier.

## 0.8.2 (2026-11-24)

- Quests generated by Sparks (sheet wand, Sparks app, Game loop +) fill goal, reward and consequence from
  the SRD inspiration tables (motivation, benefit, complication) and add a verb / adjective / noun line
  with the giver's emotion to the description.
- SRD quest rules on the item: a completed step marks the Plan and clears one Countdown mark; completing
  the Plan or the Location clears one Countdown mark.
- Game loop Socialize lists only NPC actors (known people first); journals, item piles and other actors
  are no longer offered.
- Augur person import follows the dossier: role -> type, descriptor, ancestry -> species, traits ->
  specialty, current thread approach -> motivation, wants -> wants to; drive becomes a "pursues" tag.
  The import and link buttons replace the sentence fields (tags are still only added).
- With Simple Calendar, every closed scene also becomes a calendar note on its day, linking the
  Chronicle page.

## 0.8.1 (2026-11-24)

- Game loop: a scene action is spent when a roll resolves, wherever it was rolled (sheet, Workshop,
  Interact, Combat flow's Resolution…); opening a tool costs nothing; combat phases before the
  Resolution and yes / no rolls are free. A refund arrow gives back the last action.
- Investigate asks what is investigated: a quest's Plan or Location, an NPC's strength / weakness /
  secret, or a faction. The insights roll is level 5 (SRD); the band's tallies land on the target, a
  Subject / Modifier insight is rolled onto the card, and a Fail-and marks the current quest's Countdown.
- A + beside the quest picker creates a quest on a participant (Sparks-filled) and selects it.
- Simple Calendar (Reborn): the loop shows the calendar date and Advance time moves it by the scope
  (days, 4 hours for "a few hours", 10 minutes for "a fight").
- Quest sheet: tallies are clickable boxes (5 / 5 / 10) with the max beside them.
- The system now fires a `tagandtally.rollResolved` hook with every resolved roll.

## 0.8.0 (2026-11-24)

- **Game loop** (solo and play-by-post): a shared scene with level (SRD formula from the last scene),
  Sparks sentence, time of day / weather / season, a time scope (fight, hours, day, week, month, year),
  intent, stakes and the quest it serves. Each party member has 10 actions per scene (Investigate,
  Task, Socialize, Oracle, Travel, Combat, Workshop, Downtime) and a Ready flag; Advance time writes
  the scene to the Campaign Chronicle journal, moves the days, marks every faction's tally by the scope
  and rolls the next scene. Setting "Game loop writes a Chronicle"; macro and token-control button.

## 0.7.3 (2026-11-23)

- What the players know about an NPC or creature (revealed fields and insights) is kept on the world
  actor and shared by all of its unlinked tokens: revealing on a token sheet updates the actor and every
  other token of it; token copies still keep their own sentence fields. Fixes reveals that showed on
  one copy and not the other.

## 0.7.2 (2026-11-23)

- Fix: traits revealed on an unlinked token (the usual case for a placed creature) were missing from its
  roll dialog, which read the world actor's copy. The dialog now uses the rolling actor's own sentence
  and treats a field as visible when either copy has it revealed.

## 0.7.1 (2026-11-23)

- NPC and creature details follow the SRD sentences: players (and a veiled solo GM) see only the core
  sentence. Motivation, wants, attack and damage type on NPCs, plus special ability on creatures, are
  hidden until revealed by the eye beside each field; strength and weakness belong to creatures and
  the secret to NPCs, each with five insight boxes. The header sentence shows hidden parts as [?].
- The "Hide creature strengths and weaknesses" setting is now "Hide NPC and creature details from
  players" and covers all of the above.

## 0.7.0 (2026-11-23)

- **Solo veil** (world setting, off by default): NPC strengths, weaknesses and secrets and faction
  goals, secrets and headquarters are hidden from everyone, the GM included, until revealed by the
  eye toggle or by insights. Hidden strengths and weaknesses stay out of the creature's roll dialog.
- Generated NPCs no longer copy the whole sentence (secret included) into the biography.
- Augur imports (people and factions) fill only blank sentence fields; values that find no room
  become tags, and every faction tenet becomes a "believes in" tag. Goal and secret on a faction are
  never overwritten.

## 0.6.6 (2026-11-23)

- Character, NPC and Faction sheets get an Augur button: linked actors open their Nexus dossier (the
  import button stays beside it); unlinked characters and NPCs pick the Augur person they are, which
  links and imports them.

## 0.6.5 (unreleased)

- Relation rows (and the faction headquarters link) open the Augur Nexus dossier of NPCs, factions
  and locations instead of the journal page, falling back to the journal when Augur cannot.
- Faction sheet accepts drops: a place (Augur location, scene, site page or journal) becomes the
  headquarters (with open / unlink icons), another faction becomes a rival, an Augur faction
  journal is imported.
- Augur faction import follows the dossier: Type -> organization type, Disposition -> descriptor,
  Purpose tenet -> core function, The World tenet -> goal, Authority tenet -> secret; Drive, Action,
  Theme and Focus become tags on the faction (tags are listed on the sheet and can be added or
  removed by hand).
- Rival picker also offers Augur factions not yet imported (imports on pick) and explains what
  rivals are when there is nothing to pick.

## 0.6.4 (2026-11-23)

- Relation rows and the Interact dialog show the linked actor's current portrait, falling back to
  its token art when the actor image is the default.
- Travel: the terrain box is gone; the terrain is read off the map.

## 0.6.3 (2026-11-23)

- Fix: NPC and creature sentence words (descriptor, type, motivation, attack, strength, weakness…)
  are offered as tags in the Task Roll dialog, so a creature in the Combat flow can roll with them.
- Fix: the Interact dialog's portrait was unstyled (huge) and showed the relation's stored image
  instead of the NPC's current one.
- Fix: missing "Mode" label in the Workshop's Augment tab.
- Travel reworked around the map: movement points, pace and transport are gone. Explore hex rolls
  level, feature, landmark and event for the hex the party stands on (terrain comes from the map),
  each rerollable on its own by anyone, with Post to chat and Set as scene level. Rest checks
  unchanged. Travel points no longer wear down [Hangover] / [Sore Muscles]. Inline dice in table rows
  are rolled ("7 Room Dungeon") and a "Biome/District Event" expands into a verb-adjective-noun event
  for the terrain or district typed in the Travel window.

## 0.6.2 (2026-11-22)

- Manifest: Foundry v14 is now the minimum (v13 was never tested); cover and icon media for the
  package listing.
- GM manual (both languages) covers Relations and interactions, Downtime, Travel, the Workshop
  and Factions; macro list and session checklist updated.

## 0.6.1 (2026-11-22)

- Fix: the Workshop failed to open (it assigned a property ApplicationV2 reserves) and its tabs did
  not switch (the action name `tab` is handled by core).
- Augur Nexus faction import now reads the real record: profile type, drive, action and focus and
  the ideology tenets fill organization type, descriptor, goal and secret.
- Crafting a weapon or armor names the material after the base material; salvaging two properties
  prefills the second one from the item's augmentations.

## 0.6.0 (2026-11-22)

- **Crafting** (SRD optional module): a per-character Workshop opened from the Inventory tab, the
  token controls, a macro or the Downtime crafting / repair hours. Harvest rolls against a source
  level with a resource type (d8) and rarity (d4) and creates resource items; Craft turns a base
  material and an optional magical component into Level 1 gear (Cost 3) with a Sparks-prefilled
  sentence; Augment adds a tag and a level (two with rare / legendary material), Repair clears the
  new "broken" flag, and a salvaged property is applied with a Level 5 task; Salvage destroys an
  item to keep one (or two) of its properties. Every task goes through the Task Roll dialog with
  the SRD retry hindrance (+2 per failed attempt) and appends its outcome to the roll card.
- Gear gains rarity, augmentations (appended to the sentence), broken (eases nothing) and salvaged
  fields, all editable on the item sheet.
- **Factions** (SRD optional module): a new Faction actor type with the faction sentence, goal /
  secret / headquarters hidden from players until revealed, the six-phase goal timer (tally of 5,
  countdown of 10 once the goal is known, thwart on a full countdown), rival factions (the thwart
  mechanism), a log and chat cards (whispered until the goal is known). A GM overview lists every
  faction with Insight / Countdown buttons and a "Time passes" tick, and imports Augur Nexus faction
  journals. Dropping a faction actor on a character sheet adds it to the Factions relations.
- New macros: Workshop, Factions.

## 0.5.1 (2026-11-22)

- Travel and new-day chat cards now speak as "Travel" / "Downtime" instead of the GM's selected token.
- The Travel window refreshes when the scene level changes, so "Set as scene level" hides right after use.

## 0.5.0 (2026-11-22)

- **Downtime** (SRD optional module): shared tracker opened from the token controls, a macro or the
  Wounds tab. Every character gets 4 points a night; each activity button spends one hour and applies
  its effect at once (next-day condition tags, tiered [Hangover] / [Sore Muscles], tallies on tags,
  quest Plan / Location tallies, relationship tallies, SRD gambling against a new wealth tally with
  pips in the sheet header). The GM toggles safe zone / camp and starts a new day, which fades the
  next-day tags and refills downtime and travel points.
- **Travel** (SRD optional module): shared tracker with travel type, pace and transport setting the
  day's points; spend by hex difficulty or room; *Enter hex* rolls the new hex's level, terrain or
  district, feature (with its movement cost), landmark and event from the Sparks tables and can set
  the scene level; *Rest* rolls the SRD encounter checks (one fewer per watcher) with event and
  discovery follow-ups. Fast pace exhausts the party for the next day; every 2 points spent lower
  hangovers and sore muscles by a tier.
- Condition tags granted by downtime hinder by their tier (Hangover T3 hinders 3 steps).
- Macros added in later releases are now created on existing worlds too (Travel and Downtime appear in the Tag & Tally macro folder on first load).

## 0.4.1 (2026-11-22)

- Fix: the Interact dialog failed to open (property name clashed with ApplicationV2).

## 0.4.0 (2026-11-22)

- NPC interactions (SRD optional module): Interact button on Relations rows and on NPC sheets opens a dialog with the permanent disposition, the 2d6 Drift attitude for the scene, the approach pathways (1d10 when you approach, 1d6 when they do) with their prompts, a free-text question and the task level. The roll goes through the task dialog with the disposition modifier fixed; the outcome band's SRD consequence is appended to the roll card and applied (disposition ±1, attitude -1, insight buttons for the GM).
- Character sheet opens wider (880px) so the tab bar fits on one line.

## 0.3.2 (2026-11-22)

- Relations tab and quests accept drags from Augur Nexus itself (NPC, faction, location rows, place tree sites, quest cards), not only from the Journal sidebar.
- Log to journal: the current scene's Augur location(s) are listed first and preselected; portraits in logged cards are shrunk to 40px and use token art.
- Fix: Party Overview portrait no longer squashed.

## 0.3.1 (2026-11-22)

- Fix: Party Overview failed to open for the GM (template rendered two root elements after the add-member toolbar was added).

## 0.3.0 (2026-11-22)

- **Relations tab** replaces the "Known world" fields: Factions, People and Places lists.
  Drop Augur Nexus journals (factions, people, locations, ships), NPC actors or any journal
  entry on the character sheet to add a row; rows carry the SRD disposition ladder (Loathing
  to Unbreakable bond, with the social ease/hinder), a relationship tally for people, and
  visited/safe-zone toggles for places. Old text fields are migrated into rows and the
  character arc becomes a quest item.
- **Log to journal** button on every chat message: appends the message to an Augur entity's
  Journal page, any journal, or a per-character Chronicle journal (created on demand), with a
  Simple Calendar or real-time stamp, so the GM can write what happened next.
- **Augur quests**: drop an Augur quest journal on a character to create a linked quest item;
  the Quests tab shows its objectives read-only, with a button to copy them into the steps.
- **Party overview**: GM can add any character to the party or remove one; player-owned
  characters are still listed automatically.

## 0.2.2 (unreleased)

- Fix: a connective translated as empty (pt-BR "damage") no longer falls back to English.
- API: `game.tagandtally.augur` also exposes `findAugurPerson` and `mapAugurPerson`.
- Fix: Item Piles kept the old "Wealth" currency (picking up a pile gave +3 Wealth) because
  it only re-reads the system integration on a version bump. Now bumped; piles trade in coins.
  Unlinked pile tokens still holding Wealth 3 are migrated to 0. The "Default Item Pile" actor
  that Item Piles recreates was still born with Wealth 3 (dotted flag key); fixed and migrated again.
- Coins mode barter reworked: buying cashes out Wealth levels when the purse is short; selling
  keeps the SRD check and pays the full coin price on success, half on failure; the merchant
  cashes out their own Wealth to pay and goes broke when it runs out. The Wealth-only buttons
  are hidden in coins mode.
- The coins field in the character header widens with the amount and the climb cost is
  formatted with thousands separators.

## 0.2.1 (unreleased)

- Generated sentences follow the interface language: connectives in sheets and chat and the Sparks generator templates have pt-BR variants (table content stays English).
- English GM manual (docs/gm-manual.md).

- Fix: Item Piles piles and merchants no longer start with Wealth 3 (existing piles are
  migrated to 0). Item Piles now trades in coins, priced at 10^cost per item.
- Optional **coins mode** (world setting): coins are tallies toward the next Wealth level
  (10, 100, 1000…), climbing automatically; cash out one level for its coins from the
  sheet header. Barter gets pay-in-coins buttons beside the SRD Wealth checks.
- Ready-made macros ("Tag & Tally" Macro folder) created on first load;
  `game.tagandtally.macros.createDefaultMacros()` recreates them.
- Import an **Augur Nexus person** into a character or NPC: sentence from descriptor,
  ancestry, role and drive; traits and beliefs as tags; portrait and pronoun.

## 0.2.0 (2026-11-21)

- **Random character builder.** The wand button in the character header generates a complete
  character: sentence (descriptor, species, type, specialty), life-stage tags from childhood
  up to the chosen stage, four gear items, a personal quest arc, appearance, name. Every
  generated tag, item and quest has a reroll die; sentence slots reroll individually.
- **Life stages tab** showing what each stage granted, with random-tag buttons per stage.
- **Barter** window on NPC sheets: buy and sell with Wealth checks per the SRD, no Item
  Piles required. `game.tagandtally.macros.openBarter()`.
- **Combat flow**: phases can be rolled in any order or skipped; modifiers flow along the
  SRD chain (Opening to Maneuver, Maneuver to Attack and Counter, both to Resolution).
- **Fix**: gear sentence now follows the structured fields; the free-text sentence is only
  used when the fields are empty.
- **Fix**: rolls for unlinked NPC tokens whose copy has no tags fall back to the world actor's
  tags (tallies go to the world actor).
- **pt-BR translation.**
- Fix: rerolling a tag always picks a different value when the table has alternatives.
- New extra tables: life-stage backgrounds, occupations, flaws, skills, traits, experiences.

## 0.1.3

- Fix: combat flow level dropdown showed level 1 regardless of the stored level; phases now numbered 1-5.
- `system.json` version is now bumped in git so migrations also run on git-clone installs. New `scripts/release.sh`.

## 0.1.2

- Fix: sentence fields created duplicate umbrella tags when the same user had two windows open.
- Fix: generators reading extra columns (spell scope, height, resource rarity) failed when the table had been imported as a world RollTable.
- Migration: tags created before 0.1.1 get their broken icon replaced on world load.

## 0.1.1

- Fix: every roll (task, injury, spell, quest, combat phase) failed because the roll
  dialog overwrote ApplicationV2's reserved `state` property.
- Fix: tag items used a non-existent core icon.
- Fix: dragging tags, gear, spells and quests from a sheet to the hotbar now works.
- Sentence fields on the character header create or rename the matching umbrella tag
  items, so a "Mage" type can be marked Magical for MAI without re-typing it.
- Sparks: new random Spell generator that creates ready-to-use spell items.
- Sparks: importing tables creates one RollTable subfolder per table group.
- Scene level field inserts more robustly into Scene Config.

## 0.1.0 (unreleased)

First playable version.

- Character and NPC/creature actors with the Tag & Tally sentence, life stage, wealth,
  MAI, appearance and known-world fields.
- Tag items with tiers, tallies, mastery, temporary and reverse (hindering) tags.
- Task roll dialog: level from the scene, tag/gear selection with Task Threshold and
  two-asset cap, manual steps, 20+ roll types from the Sparks resolution tables,
  outcome bands, automatic tallies on natural 1 or 20.
- Wound tracks (Strain, Lingering Trauma, Debilitating Injury, Lasting Scar) with overflow,
  severity, token bar attribute, wound sentences generated from Sparks, rest actions.
- Five-phase combat flow tracker, plus a one-click injury roll.
- Spells: builder with base, aspects, types, scope, artifact, trigger, mastery and blood
  magic; MAI checks and overpowered hindrances applied when casting; mishap roll.
- Quests with Plan/Location/Countdown tallies and resolution roll modifiers.
- Gear with levels, kinds, cost, armor class, consumables; loadout counter.
- Sparks: 530+ random tables, 22 sentence generators, oracle, table browser, world
  RollTable overrides and import, create actors/items/journals from results.
- Party overview app. Scene level field in Scene Config.
- Integrations: Bar Brawl default bars, Item Piles (gear + Wealth currency), token
  bar for Health Estimate, hotbar item macros, `game.tagandtally` API.
