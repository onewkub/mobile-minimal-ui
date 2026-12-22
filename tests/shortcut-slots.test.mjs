// Reading and writing Shortcut Slots through the client's hidden shortcut bar (ADR 0005).
import test from "node:test";
import assert from "node:assert/strict";
import {
  clearSlot, levelControl, nextFilledRow, placeItem, placeSkill, readBag, readSlotContent, readSkills, readSlots, setSlotLevel,
} from "../client/shortcut-slots.js";

/** The shortcut bar as the running client draws it: a filled slot holds `.img` and `.amount`,
 * an empty one is bare but may keep the tooltip of what it held before. */
function fakeShortcutBar(contents = {}) {
  const drops = [];
  const containers = Array.from({ length: 36 }, (_, index) => {
    const held = contents[index] || {};
    return {
      getAttribute: () => held.tooltip ?? `F${(index % 9) + 1}`,
      querySelector: (selector) => {
        // Dragging a filled slot hands over what the client keeps for it.
        if (selector === ".icon" && held.held) {
          return { dispatchEvent: (event) => {
            if (event.type === "dragstart") {
              event.dataTransfer.setDragImage({}, 0, 0);
              event.dataTransfer.setData("Text", JSON.stringify({ from: "ShortCut", data: held.held }));
            }
            return true;
          } };
        }
        if (selector === ".img" && held.image) return { style: { backgroundImage: held.image } };
        if (selector === ".amount" && held.amount) return { textContent: held.amount };
        return null;
      },
      dispatchEvent: (event) => drops.push({ index, type: event.type, payload: JSON.parse(event.dataTransfer.getData("Text")) }),
    };
  });
  const root = {
    querySelector: (selector) => containers[Number(/data-index="(\d+)"/.exec(selector)?.[1])] || null,
  };
  return { components: new Map([["ShortCut", { root }]]), drops };
}

test("reads all 36 Shortcut Slots with icon, name and count or level, in every Shortcut Row", () => {
  const { components } = fakeShortcutBar({
    0: { image: 'url("potion.png")', tooltip: "[ F1 ] Red Potion", amount: "28" },
    13: { image: 'url("hide.png")', tooltip: "[ 5 ] Hiding", amount: "1" },
    35: { image: 'url("knife.png")', tooltip: "[ ] ] +7 Knife [3]", amount: "1" },
  });
  const slots = readSlots(components);
  assert.equal(slots.length, 36);
  assert.deepEqual(slots[0], { index: 0, image: 'url("potion.png")', name: "Red Potion", amount: "28" });
  assert.deepEqual(slots[13], { index: 13, image: 'url("hide.png")', name: "Hiding", amount: "1" });
  assert.deepEqual(slots[35], { index: 35, image: 'url("knife.png")', name: "+7 Knife [3]", amount: "1" });
});

test("a slot with no icon reads as empty, whatever its tooltip says", () => {
  const { components } = fakeShortcutBar({ 4: { tooltip: "[ F5 ] Red Potion" } });
  assert.deepEqual(readSlots(components)[4], { index: 4, image: "", name: "", amount: "" });
});

test("reads every slot as empty before the client has a shortcut bar", () => {
  const slots = readSlots(new Map());
  assert.equal(slots.length, 36);
  assert.ok(slots.every((slot) => !slot.image));
});

test("clearing drops an empty-id payload from the shortcut bar on that slot only, even when it looks empty", () => {
  const { components, drops } = fakeShortcutBar({ 13: { image: 'url("hide.png")', amount: "1" } });
  const emptyPayload = { type: "item", from: "ShortCut", data: { isSkill: false, ID: 0, count: 0 } };
  assert.equal(clearSlot(components, 13), true);
  assert.equal(clearSlot(components, 4), true);
  assert.deepEqual(drops, [
    { index: 13, type: "drop", payload: emptyPayload },
    { index: 4, type: "drop", payload: emptyPayload },
  ]);
});

test("clearing without a shortcut bar does nothing and says so", () => {
  assert.equal(clearSlot(new Map(), 0), false);
});

/** One row of the client's skill list. Only skills with a selectable level get the steppers. */
function skillRow({ id, name, state = "active", current, max }) {
  return {
    getAttribute: () => String(id),
    classList: { contains: (value) => value === state },
    querySelector: (selector) => {
      if (selector === ".name") return { childNodes: [{ textContent: name }] };
      if (selector === ".icon img") return { getAttribute: () => `${id}.png` };
      if (selector === ".currentUp") return max ? {} : null;
      if (selector === ".level .current") return { textContent: String(current) };
      if (selector === ".level .max") return max ? { textContent: String(max) } : null;
      return null;
    },
  };
}

const skillList = (name, rows) => [name, { root: { querySelectorAll: () => rows.map(skillRow) } }];
const fireBolt = { id: 19, name: "Fire Bolt", current: 4, max: 10 };
const fireWall = { id: 18, name: "Fire Wall", current: 10 };

test("lists the character's learned active skills only, saying which level can be chosen", () => {
  const components = new Map([
    skillList("SkillListV2", [
      { id: 1, name: "Basic Skill", state: "passive", current: 9 },
      { id: 12, name: "Safety Wall", state: "disabled", current: 0, max: 10 },
      fireWall,
      fireBolt,
      fireBolt,
    ]),
    skillList("SkillListMH", [{ id: 8001, name: "Healing Touch", current: 5 }]),
    skillList("Guild", [{ id: 10010, name: "Battle Orders", current: 1 }]),
  ]);
  assert.deepEqual(readSkills(components), [
    { id: 18, name: "Fire Wall", icon: "18.png", level: 10, selectable: false },
    { id: 19, name: "Fire Bolt", icon: "19.png", level: 10, selectable: true },
  ]);
});

test("reads the classic skill list too, and no skills before the client has one", () => {
  assert.equal(readSkills(new Map([skillList("SkillList", [fireWall])])).length, 1);
  assert.deepEqual(readSkills(new Map()), []);
});

test("a level control is offered only for a slot holding a skill whose level can be chosen", () => {
  const skills = readSkills(new Map([skillList("SkillListV2", [fireWall, fireBolt])]));
  const slots = (amount, image = 'url("x.png")') => [{ index: 0, image, name: "Fire Bolt", amount }];
  const skill = (id) => ({ isSkill: true, id });
  assert.deepEqual(levelControl(slots("3"), 0, skills, skill(19)), { id: 19, level: 3, max: 10, down: 2, up: 4 });
  assert.equal(levelControl(slots("10"), 0, skills, skill(18)), null);
  assert.equal(levelControl(slots("", ""), 0, skills, skill(19)), null);
  assert.equal(levelControl([], 0, skills, null), null);
  // An item that shares the skill's name, and even its id, is not the skill.
  assert.equal(levelControl(slots("28"), 0, skills, { isSkill: false, id: 19 }), null);
});

test("a level step passes over the levels the rest of the Shortcut Row holds for that skill", () => {
  const skills = readSkills(new Map([skillList("SkillListV2", [fireBolt])]));
  /** Fire Bolt in the given slots at the given levels; the selected one is slot 9. */
  const control = (levels, other = {}) => {
    const { components } = fakeShortcutBar(Object.fromEntries(Object.entries(levels).map(([index, level]) =>
      [index, { image: 'url("bolt.png")', tooltip: "[ 1 ] Fire Bolt", amount: String(level), ...other[index] }])));
    const { down, up } = levelControl(readSlots(components), 9, skills, { isSkill: true, id: 19 });
    return { down, up };
  };
  // Stepping down from Lv10 past another slot's Lv9 and Lv8 lands on Lv7, so neither is cleared.
  assert.deepEqual(control({ 9: 10, 10: 9, 17: 8 }), { down: 7, up: null });
  assert.deepEqual(control({ 9: 4, 10: 5, 11: 3 }), { down: 2, up: 6 });
  // No free level that way.
  assert.deepEqual(control({ 9: 2, 10: 1 }), { down: null, up: 3 });
  // Another Shortcut Row, or another skill at that level, takes nothing.
  assert.deepEqual(control({ 9: 4, 0: 3, 18: 5, 10: 3 },
    { 10: { image: 'url("wall.png")', tooltip: "[ 2 ] Fire Wall" } }), { down: 3, up: 5 });
});

test("asks the shortcut bar whether a filled slot holds a skill or an item, and which", () => {
  const { components } = fakeShortcutBar({
    0: { image: 'url("bolt.png")', held: { isSkill: true, ID: 19, count: 3 } },
    1: { image: 'url("potion.png")', held: { isSkill: false, ID: 501, count: 28 } },
  });
  assert.deepEqual(readSlotContent(components, 0), { isSkill: true, id: 19 });
  assert.deepEqual(readSlotContent(components, 1), { isSkill: false, id: 501 });
  assert.equal(readSlotContent(components, 2), null);
  assert.equal(readSlotContent(new Map(), 0), null);
});

test("placing a skill goes through the bridge's assign action, which takes no level", () => {
  const calls = [];
  const api = { actions: { perform: (name, value) => calls.push([name, value]) > 0 } };
  assert.equal(placeSkill(api, 13, 19), true);
  assert.deepEqual(calls, [["shortcut:assign", { slot: 13, kind: "skill", id: 19 }]]);
  assert.equal(placeSkill({}, 13, 19), false);
});

test("choosing a level drops what a drag from the skill list carries, on that slot only", () => {
  const { components, drops } = fakeShortcutBar();
  assert.equal(setSlotLevel(components, 13, { id: 19, level: 10, max: 10 }, 3), true);
  assert.deepEqual(drops, [
    { index: 13, type: "drop", payload: { type: "skill", from: "SkillList", data: { SKID: 19, selectedLevel: 3 } } },
  ]);
});

test("a level outside 1 to the learned level writes nothing", () => {
  const { components, drops } = fakeShortcutBar();
  const control = { id: 19, level: 10, max: 10 };
  assert.equal(setSlotLevel(components, 13, control, 0), false);
  assert.equal(setSlotLevel(components, 13, control, 11), false);
  assert.deepEqual(drops, []);
});

/** The client's item type numbers. */
const HEALING = 0, USABLE = 2, ETC = 3, ARMOR = 4, WEAPON = 5, CARD = 6, CASH = 18;

/** The Bag as the running client draws it: only the current tab's items are in the page, a
 * tab answers `mousedown`, and dragging an item hands over the client's own item data. No
 * tab is highlighted until one has been tapped. */
function fakeBag(tabs, { current = 0, highlighted = false, scrollTop = 0 } = {}) {
  const state = { current, highlighted, scrollTop };
  const itemEl = (item) => ({
    getAttribute: () => String(item.index),
    dispatchEvent: (event) => {
      if (event.type === "dragstart") {
        event.dataTransfer.setDragImage({}, 0, 0);
        event.dataTransfer.setData("Text", JSON.stringify({ type: "item", from: "Inventory", data: item }));
      }
      return true;
    },
  });
  // Like the client, opening a tab draws new elements in place of the ones shown.
  const draw = () => (tabs[state.current] || []).map(itemEl);
  let shown = draw();
  const buttons = [0, 1, 2, 3].map((index) => ({
    classList: { contains: (name) => name === "selected" && state.highlighted && state.current === index },
    dispatchEvent: (event) => {
      if (event.type === "mousedown") {
        Object.assign(state, { current: index, highlighted: true, scrollTop: 0 });
        shown = draw();
      }
      return true;
    },
  }));
  const content = {
    querySelectorAll: () => shown,
    get childNodes() { return shown; },
    replaceChildren: (...nodes) => { shown = nodes; },
  };
  const scroll = {
    get scrollTop() { return state.scrollTop; },
    set scrollTop(value) { state.scrollTop = value; },
  };
  const root = {
    querySelectorAll: (selector) => (selector === ".tabs button" ? buttons : []),
    querySelector: (selector) => {
      if (selector === ".container .content") return content;
      if (selector === ".scroll-host") return scroll;
      return null;
    },
  };
  return { components: new Map([["InventoryV3", { root }]]), state, content };
}

const item = (index, ITID, type, extra = {}) => ({ index, ITID, type, count: 1, IsIdentified: 1, WearState: 0, ...extra });
const redPotion = item(2, 501, HEALING, { count: 28 });
const flyWing = item(3, 601, USABLE, { count: 5 });
const knife = item(4, 1201, WEAPON);
const refinedKnife = item(5, 1201, WEAPON, { RefiningLevel: 7 });
const favouriteShirt = item(6, 2301, ARMOR, { PlaceETCTab: 4 });
const favouriteTicket = item(7, 12210, CASH, { count: 2, PlaceETCTab: 2 });
const jellopy = item(8, 909, ETC, { count: 90 });
const favouriteCard = item(9, 4001, CARD, { PlaceETCTab: 2 });
const bag = [[redPotion, flyWing], [knife, refinedKnife], [jellopy], [favouriteShirt, favouriteTicket, favouriteCard]];

const useList = [
  { id: 501, bagIndex: 2, count: 28, unidentified: false },
  { id: 601, bagIndex: 3, count: 5, unidentified: false },
  { id: 12210, bagIndex: 7, count: 2, unidentified: false },
];
const equipList = [
  { id: 1201, bagIndex: 4, count: 2, unidentified: false },
  { id: 2301, bagIndex: 6, count: 1, unidentified: false },
];

test("lists everything usable and equippable in the Bag, favourites included, once per item type", () => {
  for (const current of [0, 1, 2, 3]) {
    const { components } = fakeBag(bag, { current, highlighted: true });
    assert.deepEqual(readBag(components), { use: useList, equip: equipList });
  }
});

test("leaves the highlighted Bag tab and its scroll position as they were", () => {
  for (const current of [0, 1, 2, 3]) {
    const { components, state } = fakeBag(bag, { current, highlighted: true, scrollTop: 40 });
    readBag(components);
    assert.deepEqual(state, { current, highlighted: true, scrollTop: 40 });
  }
});

test("shows the same Bag item elements afterwards, so the player's selection stays", () => {
  for (const current of [0, 1, 2, 3]) {
    const { components, content } = fakeBag(bag, { current, highlighted: true });
    const before = [...content.childNodes];
    readBag(components);
    assert.equal(content.childNodes.length, before.length);
    before.forEach((el, index) => assert.ok(content.childNodes[index] === el));
  }
});

test("finds the open tab by what it shows while no tab is highlighted yet", () => {
  for (const current of [0, 1, 2, 3]) {
    const { components, state } = fakeBag(bag, { current });
    readBag(components);
    assert.equal(state.current, current);
  }
});

test("among empty tabs, returns to the one the client remembers", () => {
  const { components, state } = fakeBag([[redPotion], [], [], []], { current: 2 });
  readBag(components, 2);
  assert.equal(state.current, 2);
});

test("leaves worn equipment out, and marks a type the character has not identified", () => {
  const worn = item(4, 1201, WEAPON, { WearState: 2 });
  const unknown = item(6, 2301, ARMOR, { IsIdentified: 0 });
  const { components } = fakeBag([[], [worn, unknown], [], []]);
  assert.deepEqual(readBag(components).equip, [{ id: 2301, bagIndex: 6, count: 1, unidentified: true }]);
});

test("lists nothing before the client has a Bag", () => {
  assert.deepEqual(readBag(new Map()), { use: [], equip: [] });
});

test("placing an item goes through the bridge's assign action with its place in the Bag", () => {
  const calls = [];
  const api = { actions: { perform: (name, value) => calls.push([name, value]) > 0 } };
  assert.equal(placeItem(api, 13, 2), true);
  assert.deepEqual(calls, [["shortcut:assign", { slot: 13, kind: "item", id: 2 }]]);
  assert.equal(placeItem({}, 13, 2), false);
});

test("reading a slot leaves the drag the player is making as it was", (t) => {
  t.after(() => delete globalThis._OBJ_DRAG_);
  // As the client: a drag records what is dragged, which decides where it may drop.
  const icon = { dispatchEvent: (event) => {
    if (event.type === "dragend") delete globalThis._OBJ_DRAG_;
    else {
      globalThis._OBJ_DRAG_ = { from: "ShortCut", data: { isSkill: true, ID: 19 } };
      event.dataTransfer.setData("Text", JSON.stringify(globalThis._OBJ_DRAG_));
    }
    return true;
  } };
  const root = { querySelector: () => ({ querySelector: () => icon }) };
  const components = new Map([["ShortCut", { root }]]);
  const dragged = { from: "Inventory", data: { ITID: 1201 } };
  globalThis._OBJ_DRAG_ = dragged;
  assert.deepEqual(readSlotContent(components, 0), { isSkill: true, id: 19 });
  assert.equal(globalThis._OBJ_DRAG_, dragged);
  delete globalThis._OBJ_DRAG_;
  readSlotContent(components, 0);
  assert.equal(globalThis._OBJ_DRAG_, undefined);
});

test("the Row Switcher passes over empty Shortcut Rows, and stays put when no other has anything", () => {
  const filled = (...indexes) =>
    fakeShortcutBar(Object.fromEntries(indexes.map((index) => [index, { image: 'url("x.png")' }]))).components;
  assert.equal(nextFilledRow(filled(0, 26), 0), 2);
  assert.equal(nextFilledRow(filled(0, 26), 2), 0);
  // A saved row that is now empty still moves on to a filled one.
  assert.equal(nextFilledRow(filled(0), 3), 0);
  assert.equal(nextFilledRow(filled(0, 8), 0), 0);
  assert.equal(nextFilledRow(filled(), 1), 1);
  assert.equal(nextFilledRow(new Map(), 1), 1);
});
