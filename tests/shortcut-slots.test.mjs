// Reading and writing Shortcut Slots through the client's hidden shortcut bar (ADR 0005).
import test from "node:test";
import assert from "node:assert/strict";
import { clearSlot, readSlots } from "../client/shortcut-slots.js";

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
