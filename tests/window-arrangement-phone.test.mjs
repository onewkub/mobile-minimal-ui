import test from "node:test";
import assert from "node:assert/strict";
import { PHONE_SOLO_KINDS, arrangeWindows } from "../client/window-arrangement.js";

// Stand-ins for the client's windows, as in window-arrangement.test.mjs.
function fakeClient(...openNames) {
  const components = new Map();
  for (const name of ["Equipment", "WinStats", "Inventory", "Storage", "Refine", "EnchantGrade", "Enchant", "Trade"]) {
    const attrs = new Map();
    components.set(name, {
      name,
      shown: openNames.includes(name),
      host: {
        getAttribute: (key) => attrs.get(key) ?? null,
        setAttribute: (key, value) => attrs.set(key, value),
      },
    });
  }
  return {
    components,
    isVisible: (comp) => comp.shown,
    placeOf: (name) => components.get(name).host.getAttribute("data-moba-paired"),
  };
}

const arrange = (client, options) => arrangeWindows(client.components, client.isVisible, options);

test("Storage and Bag stay side by side on a phone unless Storage is listed as shown alone", () => {
  const client = fakeClient("Storage", "Inventory");
  assert.equal(arrange(client, { phone: true, soloKinds: [] }), "storage");
  assert.equal(client.placeOf("Storage"), "pair");
  assert.equal(client.placeOf("Inventory"), "pair");
});

test("a kind listed as shown alone is not paired with Bag on a phone", () => {
  const client = fakeClient("Storage", "Inventory");
  assert.equal(arrange(client, { phone: true, soloKinds: ["storage"] }), "storage");
  assert.equal(client.placeOf("Storage"), "solo");
  assert.equal(client.placeOf("Inventory"), "solo");
});

test("an item window listed as shown alone is not paired with Bag on a phone", () => {
  const client = fakeClient("Trade", "Inventory");
  assert.equal(arrange(client, { phone: true, soloKinds: ["trade"] }), "trade");
  assert.equal(client.placeOf("Trade"), "solo");
  assert.equal(client.placeOf("Inventory"), "solo");
});

test("the same listed kind is still paired with Bag when the screen is not a phone", () => {
  const client = fakeClient("Storage", "Inventory");
  arrange(client, { phone: false, soloKinds: ["storage"] });
  assert.equal(client.placeOf("Storage"), "pair");
  assert.equal(client.placeOf("Inventory"), "pair");
});

test("without a phone screen (no matchMedia) windows are paired as before", () => {
  const client = fakeClient("Refine", "Inventory");
  assert.equal(arrangeWindows(client.components, client.isVisible), "refine");
  assert.equal(client.placeOf("Refine"), "pair");
});

test("a phone keeps Equipment and Status together and Equipment beside Bag", () => {
  const character = fakeClient("Equipment", "WinStats");
  assert.equal(arrange(character, { phone: true }), "character");
  assert.equal(character.placeOf("Equipment"), "character");
  assert.equal(character.placeOf("WinStats"), "character");

  const bag = fakeClient("Equipment", "WinStats", "Inventory");
  assert.equal(arrange(bag, { phone: true }), "equip-inventory");
  assert.equal(bag.placeOf("Equipment"), "pair");
  assert.equal(bag.placeOf("Inventory"), "pair");
});

test("the phone's list of windows shown alone names only windows that dock beside Bag", () => {
  const docks = ["storage", "refine", "grade", "enchant", "trade", "mail"];
  for (const kind of PHONE_SOLO_KINDS) assert.ok(docks.includes(kind), `${kind} never docks beside Bag`);
  assert.equal(new Set(PHONE_SOLO_KINDS).size, PHONE_SOLO_KINDS.length);
});
