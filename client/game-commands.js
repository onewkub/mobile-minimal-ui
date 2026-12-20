// The client's own slash commands that have no other control in the Settings Hub.
// The client keeps their state in private objects and writes it to localStorage on
// every change, so the state is read from there and changed by typing the command.

export const AURA_OPTIONS = Object.freeze([
  { value: 1, label: "Full" },
  { value: 2, label: "Small" },
  { value: 0, label: "Off" },
]);

const item = (command, store, key, fallback, label, desc) =>
  Object.freeze({ command, store, key, fallback, label, desc });

export const GAME_TOGGLE_SECTIONS = Object.freeze([
  {
    title: "Effects",
    items: [
      item("effect", "Map", "effect", true, "Skill Effects", "Spell and skill animations"),
      item("mineffect", "Map", "mineffect", false, "Reduced Effects", "Lighter versions of heavy effects"),
      item("miss", "Map", "miss", true, "Miss Text", "The \"miss\" pop-up over targets"),
      item("fog", "Map", "fog", true, "Fog", "Distance fog on maps"),
      item("lightmap", "Map", "lightmap", true, "Map Shading", "Shadows and most map lighting"),
    ],
  },
  {
    title: "Display",
    items: [
      item("showname", "Map", "showname", true, "Titles on Name Tags", "Titles, guild rank and bold names"),
      item("camera", "Camera", "smooth", true, "Camera Smoothing", "Ease camera movement"),
      item("li", "UI", "li", true, "Login Notices", "Chat line when a friend or guild member connects"),
    ],
  },
  {
    title: "Targeting",
    items: [
      item("noctrl", "Controls", "noctrl", true, "Auto Attack", "One tap on a monster keeps attacking"),
      item("noshift", "Controls", "noshift", false, "Support Skills on Any Target", "Heal or buff monsters and PvP players without Shift"),
    ],
  },
]);

function readStore(store, storage) {
  try {
    return JSON.parse(storage?.getItem(store) || "null") || {};
  } catch {
    return {};
  }
}

export function readToggle(spec, storage = globalThis.localStorage) {
  return Boolean(readStore(spec.store, storage)[spec.key] ?? spec.fallback);
}

export function readAura(storage = globalThis.localStorage) {
  const aura = Number(readStore("Map", storage).aura ?? 1);
  return AURA_OPTIONS.some((o) => o.value === aura) ? aura : 1;
}

/** The command that moves the aura from one state to another: `/aura` swaps full and small, `/aura2` off and full. */
export function auraCommand(current, wanted) {
  if (current === wanted) return null;
  if (wanted === 0) return "aura2";
  if (wanted === 2) return "aura";
  return current === 0 ? "aura2" : "aura";
}

/**
 * Types `/command` into the chat box and presses Enter, keeping whatever the player
 * had half written. Returns false when the client did not take the line.
 */
export function runSlashCommand(chat, command) {
  const input = chat?.root?.querySelector(".input-chatbox");
  if (!input) return false;
  // A closed Expanded Chat is not displayed, and then its box cannot take the focus.
  // This marker is the one the HUD's own chat line uses to lay it out unseen.
  const lent = !chat.host.dataset.roChatOpen && !chat.host.dataset.mobaChatSending;
  if (lent) chat.host.dataset.mobaChatSending = "1";
  const draft = [...input.childNodes];
  const inputMode = input.getAttribute("inputmode");
  // Keeps the on-screen keyboard down while the box has the focus.
  input.setAttribute("inputmode", "none");
  input.focus();
  input.textContent = `/${command}`;
  const enter = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, composed: true, cancelable: true };
  input.dispatchEvent(new KeyboardEvent("keydown", enter));
  // The client empties the box just before it runs a command.
  const taken = input.textContent === "";
  input.replaceChildren(...draft);
  input.blur();
  if (inputMode === null) input.removeAttribute("inputmode");
  else input.setAttribute("inputmode", inputMode);
  if (lent) delete chat.host.dataset.mobaChatSending;
  return taken;
}
