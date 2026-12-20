// The Shortcut Slots window. Holding a skill or item: the Skill Tree and the Bag open it with one,
// and one tap places it. Also what the window reads from the client while it is open.
import test from "node:test";
import assert from "node:assert/strict";
import { holdItem, holdSkill } from "../client/shortcut-slots.js";
import { enhanceQuickSlotToolbar } from "../client/win-helpers.js";
import { attachInvToolbarEnhancer } from "../client/win-inv.js";
import { createShortcutSlotsWindow } from "../client/win-shortcut-slots.js";

/** Just enough of an element for the window: what it shows, and the taps it hears. */
function fakeElement() {
  const listeners = [];
  return {
    hidden: false, textContent: "", disabled: false, dataset: {}, style: {},
    classList: { toggle: () => {} },
    setAttribute: () => {}, getAttribute: () => null,
    children: [], querySelectorAll: () => [],
    appendChild: () => {},
    append(...nodes) { this.children = [...this.children, ...nodes]; },
    replaceChildren(...nodes) { this.children = nodes; },
    addEventListener: (type, fn) => listeners.push([type, fn]),
    tap() {
      for (const [type, fn] of listeners) if (type === "click") fn({ target: this, stopPropagation: () => {} });
    },
  };
}

/** The window over a fake page, with a bridge that records what is written. */
function mountWindow(components = new Map()) {
  const parts = new Map();
  const part = (selector) => {
    if (!parts.has(selector)) parts.set(selector, fakeElement());
    return parts.get(selector);
  };
  const slots = Array.from({ length: 36 }, (_, index) => {
    const slot = fakeElement();
    slot.dataset.index = String(index);
    slot.firstElementChild = fakeElement();
    slot.lastElementChild = fakeElement();
    return slot;
  });
  const tabs = ["skill", "use", "equip"].map((tab) => Object.assign(fakeElement(), { dataset: { tab } }));
  const root = Object.assign(fakeElement(), {
    querySelector: part,
    querySelectorAll: (selector) => ({ ".ss-slot": slots, ".ss-tab": tabs })[selector] || [],
  });
  globalThis.document = {
    createElement: () => Object.assign(fakeElement(), { attachShadow: () => root }),
    body: fakeElement(),
  };
  const writes = [];
  const api = {
    actions: { perform: (action, args) => { writes.push([action, args]); return true; } },
    items: { get: () => ({ name: "Red Potion" }), icon: async () => null },
  };
  const window = createShortcutSlotsWindow({
    api,
    components,
    listen: (node, type, fn) => node.addEventListener(type, fn),
    getActiveRow: () => 0,
  });
  return {
    window,
    writes,
    tapSlot: (index) => slots[index].tap(),
    tapClose: () => part(".ss-close").tap(),
    tapTab: (name) => tabs.find((tab) => tab.dataset.tab === name).tap(),
    // Each listed entry as its name and count or level.
    listed: () => part(".ss-entries").children
      .filter((entry) => entry.children.length)
      .map((entry) => `${entry.children[1].textContent} ${entry.children[2].textContent}`),
    isOpen: () => !part(".ss-window").hidden,
    footer: () => part(".ss-selected").textContent,
  };
}

test("holding a skill, one tap on a slot places it and closes the window", () => {
  const { window, writes, tapSlot, isOpen } = mountWindow();
  window.open(null, { kind: "skill", id: 19 });
  assert.equal(isOpen(), true);
  tapSlot(13);
  assert.deepEqual(writes, [["shortcut:assign", { slot: 13, kind: "skill", id: 19 }]]);
  assert.equal(isOpen(), false);
});

test("holding an item, one tap on a slot places that Bag item and closes the window", () => {
  const { window, writes, tapSlot, isOpen, footer } = mountWindow(bagOf(item(0, { index: 2, ITID: 501 })));
  window.open(null, { kind: "item", id: 501, bagIndex: 2, unidentified: false });
  assert.equal(footer(), "Tap a slot to place Red Potion");
  tapSlot(35);
  assert.deepEqual(writes, [["shortcut:assign", { slot: 35, kind: "item", id: 2 }]]);
  assert.equal(isOpen(), false);
});

test("a held item that has moved in the Bag is placed from where it is now", () => {
  const { window, writes, tapSlot } = mountWindow(
    bagOf(item(0, { index: 2, ITID: 502 }), item(0, { index: 9, ITID: 501 })));
  window.open(null, { kind: "item", id: 501, bagIndex: 2, unidentified: false });
  tapSlot(0);
  assert.deepEqual(writes, [["shortcut:assign", { slot: 0, kind: "item", id: 9 }]]);
});

test("a held item that has left the Bag is not placed, and the window says so", () => {
  // Another item now sits where the held one was.
  const { window, writes, tapSlot, isOpen, footer } = mountWindow(bagOf(item(0, { index: 2, ITID: 502 })));
  window.open(null, { kind: "item", id: 501, bagIndex: 2, unidentified: false });
  tapSlot(0);
  window.sync();
  assert.deepEqual(writes, []);
  assert.equal(isOpen(), true);
  assert.equal(footer(), "Red Potion is no longer in the Bag");
});

test("closing while holding writes nothing, and the entry is not held the next time", () => {
  const { window, writes, tapSlot, tapClose, isOpen } = mountWindow();
  window.open(null, { kind: "skill", id: 19 });
  tapClose();
  assert.equal(isOpen(), false);
  window.open();
  tapSlot(4);
  assert.deepEqual(writes, []);
  assert.equal(isOpen(), true);
});

test("a selected slot is dragged to be read only when it changes, not on every sync", () => {
  const shown = { amount: "3" };
  let drags = 0;
  const icon = { dispatchEvent: (event) => {
    if (event.type !== "dragstart") return true;
    drags += 1;
    event.dataTransfer.setData("Text", JSON.stringify({ data: { isSkill: true, ID: 19 } }));
    return true;
  } };
  const slot = {
    getAttribute: () => "[ F5 ] Fire Bolt",
    querySelector: (selector) => ({
      ".img": { style: { backgroundImage: 'url("bolt.png")' } },
      ".amount": { textContent: shown.amount },
      ".icon": icon,
    })[selector] || null,
  };
  const root = { querySelector: (selector) => (selector.includes('data-index="4"') ? slot : null) };
  const { window } = mountWindow(new Map([["ShortCut", { root }]]));
  window.open(4);
  window.sync();
  window.sync();
  assert.equal(drags, 1);
  shown.amount = "4";
  window.sync();
  window.sync();
  assert.equal(drags, 2);
});

/** A Bag item element: dragging it hands over the client's own item data. */
const bagItemEl = (data) => ({
  getAttribute: () => String(data.index),
  querySelector: (selector) => (selector === ".count" ? { textContent: String(data.count) } : null),
  dispatchEvent: (event) => {
    if (event.type === "dragstart") event.dataTransfer.setData("Text", JSON.stringify({ type: "item", data }));
    return true;
  },
});
const item = (type, extra = {}) => ({ index: 7, ITID: 1201, type, count: 1, IsIdentified: 1, WearState: 0, ...extra });

/** A Bag with these tabs, the first one open. Like the client, only the open tab is drawn.
 * `state.opened` counts the tabs opened, which only reading the whole Bag does. */
function bagTabs(...tabs) {
  const state = { current: 0, opened: 0 };
  let shown = tabs[0].map(bagItemEl);
  const buttons = tabs.map((items, index) => ({
    classList: { contains: () => state.current === index },
    dispatchEvent: () => {
      state.current = index;
      state.opened += 1;
      shown = items.map(bagItemEl);
      return true;
    },
  }));
  const content = {
    querySelectorAll: () => shown,
    get childNodes() { return shown; },
    replaceChildren: (...nodes) => { shown = nodes; },
  };
  const root = {
    querySelectorAll: (selector) => (selector === ".tabs button" ? buttons : []),
    querySelector: (selector) => (selector === ".container .content" ? content : null),
  };
  return Object.assign(new Map([["InventoryV3", { root }]]), { state });
}
const bagOf = (...items) => bagTabs(items);

test("the Use list counts a stack that changed on a Bag tab that is not open", (t) => {
  t.mock.timers.enable({ apis: ["Date"] });
  const potion = item(0, { index: 2, ITID: 501, count: 28 });
  // The Bag is open on Etc.
  const components = bagTabs([item(3, { index: 8, ITID: 909 })], [potion]);
  const { window, tapTab, listed } = mountWindow(components);
  window.open();
  tapTab("use");
  assert.deepEqual(listed(), ["Red Potion ×28"]);

  potion.count = 20;
  const opened = components.state.opened;
  window.sync();
  assert.equal(components.state.opened, opened, "the Bag is not reopened on every sync");

  globalThis._OBJ_DRAG_ = { type: "item" };
  t.mock.timers.tick(2000);
  window.sync();
  assert.equal(components.state.opened, opened, "reading would end the player's drag");
  delete globalThis._OBJ_DRAG_;

  window.sync();
  assert.deepEqual(listed(), ["Red Potion ×20"]);
});

test("holds a usable or equippable Bag item by its type and place in the Bag", () => {
  assert.deepEqual(holdItem(bagItemEl(item(0, { index: 2, ITID: 501, count: 28 }))),
    { kind: "item", id: 501, bagIndex: 2, count: 28, unidentified: false });
  assert.deepEqual(holdItem(bagItemEl(item(5, { IsIdentified: 0 }))),
    { kind: "item", id: 1201, bagIndex: 7, count: 1, unidentified: true });
});

test("holds nothing for an Etc item, worn equipment or no selection", () => {
  assert.equal(holdItem(bagItemEl(item(3))), null);
  assert.equal(holdItem(bagItemEl(item(5, { WearState: 2 }))), null);
  assert.equal(holdItem(null), null);
});

test("holds a learned active skill only", () => {
  const row = {
    getAttribute: () => "19",
    classList: { contains: (name) => name === "active" },
    querySelector: (selector) => ({
      ".level .current": { textContent: "4" },
      ".name": { childNodes: [{ textContent: "Fire Bolt" }] },
    })[selector] || null,
  };
  const components = new Map([["SkillListV2", { root: { querySelectorAll: () => [row] } }]]);
  assert.deepEqual(holdSkill(components, 19), { kind: "skill", id: 19 });
  assert.equal(holdSkill(components, 20), null);
  assert.equal(holdSkill(components, NaN), null);
});

/** The toolbar the app adds under the Bag and the skill list, with its `Set F1`..`Set F4`. */
function fakeToolbar() {
  const button = (textContent) => Object.assign(fakeElement(), { textContent });
  const buttons = ["Info", "Set F1", "Set F2", "Set F3", "Set F4"].map(button);
  const toolbar = {
    buttons,
    querySelectorAll: () => buttons,
    querySelector: (selector) => {
      if (selector === "[data-moba-qs-item]") return buttons.find((entry) => entry.dataset.mobaQsItem) || null;
      if (selector === ".moba-quick-slot") return buttons.find((entry) => entry.className === "moba-quick-slot") || null;
      return null;
    },
    appendChild: (added) => buttons.push(added),
  };
  return toolbar;
}

test("one Quick Slot button replaces the app's F1-F4 buttons and hands over the selected entry", () => {
  const toolbar = fakeToolbar();
  const root = { querySelector: () => toolbar };
  globalThis.document = { createElement: fakeElement };
  let selected = null;
  const handed = [];
  const listen = (node, type, fn) => node.addEventListener(type, fn);
  const options = { pick: () => selected, onPick: (entry) => handed.push(entry) };
  enhanceQuickSlotToolbar(root, listen, options);
  enhanceQuickSlotToolbar(root, listen, options);

  const [info, ...rest] = toolbar.buttons;
  assert.equal(info.dataset.mobaQsItem, undefined);
  assert.deepEqual(rest.map((entry) => entry.dataset.mobaQsItem || entry.textContent),
    ["1", "1", "1", "1", "Quick Slot"]);

  rest.at(-1).tap();
  assert.deepEqual(handed, []);
  selected = { kind: "skill", id: 19 };
  rest.at(-1).tap();
  assert.deepEqual(handed, [{ kind: "skill", id: 19 }]);
});

/** Whether the Bag's Quick Slot button is hidden when the Bag appears: `saved` is the tab the
 * client remembers, `highlighted` the tab the player has tapped, if any. */
function quickSlotHidden({ saved, highlighted = -1 }) {
  const toolbar = fakeToolbar();
  const attributes = new Set();
  toolbar.toggleAttribute = (name, on) => (on ? attributes.add(name) : attributes.delete(name));
  const tabs = [0, 1, 2, 3].map((index) => ({ classList: { contains: () => index === highlighted } }));
  const root = Object.assign(fakeElement(), {
    querySelector: (selector) => (selector === ".ro-mobile-toolbar" ? toolbar : null),
    querySelectorAll: (selector) => (selector === "#InventoryV3 .tabs button" ? tabs : []),
  });
  globalThis.document = { createElement: fakeElement };
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => (key === "InventoryV3" ? JSON.stringify({ tab: saved }) : null) },
  });
  const listen = (node, type, fn) => node.addEventListener(type, fn);
  attachInvToolbarEnhancer(root, { cleanup: () => {} }, listen, new Map());
  return attributes.has("data-moba-qs-hide");
}

test("no Quick Slot button on the Etc tab, also when the Bag opens straight on it", () => {
  assert.equal(quickSlotHidden({ saved: 2 }), true);
  assert.equal(quickSlotHidden({ saved: 0 }), false);
  // A tapped tab is highlighted, and says more than what was saved.
  assert.equal(quickSlotHidden({ saved: 2, highlighted: 0 }), false);
  assert.equal(quickSlotHidden({ saved: 0, highlighted: 2 }), true);
});
