import { SYSTEM_ID } from "./config.mjs";

/**
 * Phones through Swipe VTT (https://github.com/crlngn/swipe-vtt). Swipe replaces Foundry's scene
 * controls on a phone, where our tool buttons live, but it keeps the macro hotbar (its </> drawer).
 * So on a phone we put the main tools' macros on the user's hotbar, once, in empty slots; the
 * styles for phone-sized windows key on the body class Swipe sets (swipe-vtt-phone).
 *
 * Swipe shrinks any window wider than the screen with a CSS scale (our 760-880 px windows came out
 * at half size). It leaves alone windows it considers phone-ready: those matching its responsive
 * selector, which includes any class containing "mobile-". Our windows get such a class on a phone,
 * and the phone styles make them fit the screen, so they are laid out for it instead of scaled.
 */

/** The tools placed on a phone's hotbar, in order. */
export const PHONE_MACROS = ["GameLoop", "Sparks"];

/** True when Swipe runs this client in phone mode. */
export function isPhone() {
  return document.body.classList.contains("swipe-vtt-phone");
}

/** Put the phone tools on the user's hotbar once: empty slots only, nothing the user placed is moved. */
export async function placePhoneMacros() {
  if (!isPhone() || !game.settings.get(SYSTEM_ID, "phoneHotbar")) return [];
  if (game.user.getFlag(SYSTEM_ID, "phoneHotbarPlaced")) return [];
  const macros = PHONE_MACROS.map((key) => game.macros.find((m) => m.getFlag(SYSTEM_ID, "key") === key && m.canExecute)).filter(Boolean);
  // The GM's client shares the macros on its next start; until then there is nothing to place.
  if (!macros.length) return [];
  const hotbar = game.user.hotbar ?? {};
  const taken = new Set(Object.keys(hotbar).filter((k) => hotbar[k]).map(Number));
  const placed = [];
  for (const macro of macros) {
    if (Object.values(hotbar).includes(macro.id)) continue;
    let slot = 1;
    while (taken.has(slot) && slot <= 50) slot += 1;
    if (slot > 50) break;
    await game.user.assignHotbarMacro(macro, slot);
    taken.add(slot);
    placed.push({ key: macro.getFlag(SYSTEM_ID, "key"), slot });
  }
  await game.user.setFlag(SYSTEM_ID, "phoneHotbarPlaced", true);
  return placed;
}

export function registerMobile() {
  game.settings.register(SYSTEM_ID, "phoneHotbar", {
    name: "TAGANDTALLY.Settings.PhoneHotbar.Name",
    hint: "TAGANDTALLY.Settings.PhoneHotbar.Hint",
    scope: "client", config: true, type: Boolean, default: true
  });
  // Before Swipe measures a new window (next animation frame), mark ours as phone-ready.
  Hooks.on("renderApplicationV2", (app, element) => {
    if (isPhone() && element?.classList?.contains("tagandtally")) element.classList.add("tagandtally-mobile-window");
  });
  // Swipe switches phone mode on after Foundry is ready: try on its own hook and once a little later.
  const place = () => placePhoneMacros().catch((err) => console.warn(`${SYSTEM_ID} | phone hotbar`, err));
  Hooks.on("swipeVtt.enabled", () => setTimeout(place, 500));
  Hooks.once("ready", () => setTimeout(place, 3000));
}
