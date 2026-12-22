// The one place that decides which windows are open and how they are arranged.
// The Character Window is the client's Equipment and Status windows side by side.
// The item windows (Refine, Grade Enhancement, Enchant, Trade) sit beside Inventory
// and take the item tapped there. Mail does the same while a message is being written.

import { PHONE_MEDIA } from "./phone-layout.js";

const CHARACTER_WINDOWS = ["Equipment", "WinStats"];
const ITEM_WINDOWS = ["refine", "grade", "enchant", "trade"];
// Mail never opens Inventory by itself: most visits only read messages.
const TAP_WINDOWS = [...ITEM_WINDOWS, "mail"];

// Windows that dock beside Inventory on the tablet but are too wide to share a phone: on a phone
// each is placed alone, over Inventory, and the player switches between the two. One kind per
// line ("storage" or one of the item windows and "mail" above), so tickets add lines, not edits.
export const PHONE_SOLO_KINDS = [
];

const onPhone = () => globalThis.matchMedia?.(PHONE_MEDIA)?.matches === true;

export function isWindowVisible(comp) {
  const host = comp?.host;
  if (!host?.isConnected) return false;
  if (host.style?.display === "none" || host.hidden) return false;
  const name = comp?.name || "";
  if (/^WinStats/.test(name) && comp.root?.querySelector("#WinStats")?.style?.display === "none") {
    return false;
  }
  if (
    /^QuestHelper/.test(name) &&
    (comp.root?.querySelector("#QuestInfo")?.style?.display === "none" ||
      comp.root?.querySelector(".ui-component-root")?.style?.display === "none")
  ) {
    return false;
  }
  const st = getComputedStyle(host);
  if (st.display === "none" || st.visibility === "hidden") return false;
  return host.getClientRects().length > 0;
}

function setAttrIfChanged(el, attr, val) {
  if (el && el.getAttribute(attr) !== val) {
    el.setAttribute(attr, val);
  }
}

const KINDS = [
  ["equip", /^Equipment/],
  ["inv", /^Inventory/],
  ["storage", /^Storage/],
  ["refine", /^Refine/],
  ["grade", /^EnchantGrade/],
  ["enchant", /^Enchant$/],
  ["trade", /^Trade$/],
  ["mail", /^Rodex$/],
  ["stats", /^WinStats/],
  ["itemInfo", /^ItemInfo/],
  ["itemCompare", /^ItemCompare/],
  ["quest", /^Quest(?!Window|Helper)/],
  ["questHelper", /^QuestHelper/],
];

// The first visible window of each kind.
function findVisible(components, isVisible) {
  const found = {};
  for (const comp of components.values()) {
    const name = comp?.name || "";
    const kind = KINDS.find(([, re]) => re.test(name))?.[0];
    if (!kind || found[kind] || !isVisible(comp)) continue;
    if (kind === "mail" && !comp.root?.querySelector(".moba-rodex-compose.open")) continue;
    found[kind] = comp;
  }
  return found;
}

/**
 * Marks every visible window with its place. Returns the arrangement in front.
 * `phone` defaults to the screen; `soloKinds` are the kinds a phone shows alone.
 */
export function arrangeWindows(
  components,
  isVisible = isWindowVisible,
  { phone = onPhone(), soloKinds = PHONE_SOLO_KINDS } = {},
) {
  const found = findVisible(components, isVisible);
  const { equip, inv, storage, stats, itemInfo, itemCompare, quest, questHelper } = found;
  const place = (comp, where) => setAttrIfChanged(comp?.host, "data-moba-paired", where);

  // A mail back on its inbox is no longer one of the windows below, so put it back.
  if (!found.mail) {
    for (const comp of components.values()) {
      if (/^Rodex$/.test(comp?.name || "")) place(comp, "solo");
    }
  }

  place(itemInfo, itemCompare ? "pair" : "solo");
  place(quest, questHelper ? "pair" : "solo");
  place(questHelper, quest ? "pair" : "solo");

  const itemKind = TAP_WINDOWS.find((kind) => found[kind]);
  const dock = inv ? found[itemKind] || storage : null;
  const character = Boolean(equip && stats);

  if (dock) {
    const dockKind = itemKind || "storage";
    const where = phone && soloKinds.includes(dockKind) ? "solo" : "pair";
    for (const kind of [...TAP_WINDOWS, "storage"]) place(found[kind], found[kind] === dock ? where : "solo");
    place(inv, where);
    place(equip, character ? "character" : "solo");
    place(stats, character ? "character" : "solo");
    return dockKind;
  }

  for (const kind of [...TAP_WINDOWS, "storage"]) place(found[kind], "solo");

  if (equip && inv) {
    place(equip, "pair");
    place(inv, "pair");
    // Status stays open underneath Inventory.
    place(stats, "behind");
    return "equip-inventory";
  }

  place(inv, "solo");
  place(equip, character ? "character" : "solo");
  place(stats, character ? "character" : "solo");
  return character ? "character" : null;
}

function findWindow(components, prefix) {
  for (const comp of components.values()) {
    if (comp?.name?.startsWith(prefix)) return comp;
  }
  return null;
}

// `open: false` is a toggle on the client's side, so only send it to a visible window.
// Returns false when the client refused.
function setOpen(components, perform, isVisible, name, open) {
  const comp = findWindow(components, name);
  if (Boolean(comp && isVisible(comp)) === open) return true;
  return perform("window", { name, open }) !== false;
}

export function isCharacterWindowOpen(components, isVisible = isWindowVisible) {
  const { equip, stats } = findVisible(components, isVisible);
  return Boolean(equip && stats);
}

function closeCharacterWindow(components, perform, isVisible) {
  for (const name of CHARACTER_WINDOWS) setOpen(components, perform, isVisible, name, false);
  arrangeWindows(components, isVisible);
}

// Inventory belonging to Storage or an item window is left alone.
function isInventoryBeside(components, isVisible) {
  const found = findVisible(components, isVisible);
  return Boolean(found.inv && !found.storage && !TAP_WINDOWS.some((kind) => found[kind]));
}

/** The item window that takes a tap in Inventory, or null. */
export function findItemWindow(components, isVisible = isWindowVisible) {
  const found = findVisible(components, isVisible);
  const kind = TAP_WINDOWS.find((k) => found[k]);
  return kind ? { kind, comp: found[kind] } : null;
}

/**
 * Hands the tapped Inventory item to the open item window. `receivers` maps
 * each item window to the function that puts the item in it. Returns the kind
 * of window that received it, or null when none is open.
 */
export function placeTappedItem(components, index, receivers, isVisible = isWindowVisible) {
  const target = findItemWindow(components, isVisible);
  if (!target) return null;
  receivers[target.kind](target.comp, index);
  return target.kind;
}

/**
 * Opens Inventory when an item window appears. Call after every window change;
 * false means the client refused and the call is worth repeating.
 */
export function createItemWindowFollower(components, perform, isVisible = isWindowVisible) {
  let shown = [];
  return function follow() {
    const found = findVisible(components, isVisible);
    const open = ITEM_WINDOWS.filter((kind) => found[kind]);
    const appeared = open.some((kind) => !shown.includes(kind));
    if (appeared && !setOpen(components, perform, isVisible, "Inventory", true)) return false;
    shown = open;
    return true;
  };
}

/** Shows Equipment and Status together, closing an Inventory that hides Status. */
export function openCharacterWindow(components, perform, isVisible = isWindowVisible) {
  let accepted = true;
  if (isInventoryBeside(components, isVisible)) {
    accepted = setOpen(components, perform, isVisible, "Inventory", false);
  }
  for (const name of CHARACTER_WINDOWS) {
    accepted = setOpen(components, perform, isVisible, name, true) && accepted;
  }
  arrangeWindows(components, isVisible);
  return accepted;
}

export function toggleCharacterWindow(components, perform, isVisible = isWindowVisible) {
  if (isCharacterWindowOpen(components, isVisible) && !isInventoryBeside(components, isVisible)) {
    closeCharacterWindow(components, perform, isVisible);
  } else {
    openCharacterWindow(components, perform, isVisible);
  }
}

/**
 * Keeps Equipment and Status together when the client opens or closes one of
 * them itself (shortcuts, close buttons, remembered state). Call after every
 * window change; false means the client refused and the call is worth repeating.
 */
export function createCharacterWindowFollower(components, perform, isVisible = isWindowVisible) {
  let wasShown = [false, false];
  return function follow() {
    // Components appearing or being removed (login, logout) are not player actions.
    if (!CHARACTER_WINDOWS.every((name) => findWindow(components, name))) {
      wasShown = [false, false];
      return true;
    }
    const shown = () => CHARACTER_WINDOWS.map((name) => isVisible(findWindow(components, name)));
    const [equip, stats] = shown();
    if (equip !== stats) {
      const openIndex = equip ? 0 : 1;
      const closedIndex = 1 - openIndex;
      const opened = !wasShown[openIndex];
      // Status behind Inventory cannot be seen, so toggling it off asks to see it.
      const askedForStatus = equip && wasShown[1] && isInventoryBeside(components, isVisible);
      let accepted = true;
      if (opened || askedForStatus) {
        accepted = openCharacterWindow(components, perform, isVisible);
      } else if (wasShown[closedIndex]) {
        accepted = setOpen(components, perform, isVisible, CHARACTER_WINDOWS[openIndex], false);
      }
      if (!accepted) return false;
    }
    wasShown = shown();
    return true;
  };
}
