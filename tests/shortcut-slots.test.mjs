// Reading and writing Shortcut Slots through the client's hidden shortcut bar (ADR 0005).
import test from "node:test";
import assert from "node:assert/strict";
import { clearSlot, levelControl, placeSkill, readSkills, readSlots, setSlotLevel } from "../client/shortcut-slots.js";

/** The shortcut bar as the running client draws it: a filled slot holds `.img` and `.amount`,
 * an empty one is bare but may keep the tooltip of what it held before. */
function fakeShortcutBar(contents = {}) {
  const drops = [];
  const containers = Array.from({ length: 36 }, (_, index) => {
    const held = contents[index] || {};
    return {
      getAttribute: () => held.tooltip ?? `F${(index % 9) + 1}`,
      querySelector: (selector) => {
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
  const slot = (name, amount, image = 'url("x.png")') => ({ index: 13, image, name, amount });
  assert.deepEqual(levelControl(slot("Fire Bolt", "3"), skills), { id: 19, level: 3, max: 10 });
  assert.equal(levelControl(slot("Fire Wall", "10"), skills), null);
  assert.equal(levelControl(slot("Red Potion", "28"), skills), null);
  assert.equal(levelControl(slot("", "", ""), skills), null);
  assert.equal(levelControl(undefined, skills), null);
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
