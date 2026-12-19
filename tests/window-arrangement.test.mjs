import test from "node:test";
import assert from "node:assert/strict";
import {
  arrangeWindows,
  closeCharacterWindow,
  isCharacterWindowOpen,
  toggleCharacterWindow,
} from "../client/window-arrangement.js";

// Stand-ins for the client's windows. `perform` mirrors the client bridge:
// open:true only opens a hidden window, but open:false sends a TOGGLE.
function fakeClient(...openNames) {
  const components = new Map();
  for (const name of ["Equipment", "WinStats", "Inventory", "Storage", "Refine"]) {
    const attrs = new Map();
    components.set(name, {
      name,
      shown: openNames.includes(name),
      host: {
        getAttribute: (key) => attrs.get(key) ?? null,
        setAttribute: (key, value) => attrs.set(key, value),
        hasAttribute: (key) => attrs.has(key),
        removeAttribute: (key) => attrs.delete(key),
      },
    });
  }
  const win = (name) => components.get(name);
  return {
    components,
    perform: (_action, { name, open }) => {
      if (open) win(name).shown = true;
      else win(name).shown = !win(name).shown;
    },
    isVisible: (comp) => comp.shown,
    // What the player does with the client's own close button or shortcut.
    setShown: (name, shown) => {
      win(name).shown = shown;
    },
    open: () => [...components.values()].filter((c) => c.shown).map((c) => c.name),
  };
}

const tapCard = (client) => toggleCharacterWindow(client.components, client.perform, client.isVisible);
const arrangement = (client) => arrangeWindows(client.components, client.isVisible);

test("tapping the player card opens Equipment and Status without Inventory", () => {
  const client = fakeClient();
  tapCard(client);
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
  assert.equal(arrangement(client), "character");
  assert.equal(isCharacterWindowOpen(client.components, client.isVisible), true);
});

test("tapping the player card again closes both", () => {
  const client = fakeClient();
  tapCard(client);
  tapCard(client);
  assert.deepEqual(client.open(), []);
  assert.equal(isCharacterWindowOpen(client.components, client.isVisible), false);
});

for (const side of ["Equipment", "WinStats"]) {
  test(`closing the ${side} side closes the whole Character Window`, () => {
    const client = fakeClient();
    tapCard(client);
    client.setShown(side, false);
    closeCharacterWindow(client.components, client.perform, client.isVisible);
    assert.deepEqual(client.open(), []);
  });
}

test("tapping the player card with half the pair open completes it", () => {
  const client = fakeClient("Equipment");
  tapCard(client);
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
});

test("tapping the player card while Inventory is open closes Inventory and shows the Character Window", () => {
  const client = fakeClient("Equipment", "WinStats", "Inventory");
  tapCard(client);
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
  assert.equal(arrangement(client), "character");
});

test("Inventory beside the Character Window never stacks Equipment over Status", () => {
  const client = fakeClient("Equipment", "WinStats", "Inventory");
  assert.equal(arrangement(client), "equip-inventory");
});

for (const name of ["Storage", "Refine"]) {
  test(`${name} still pairs with Inventory, and a card tap leaves that Inventory open`, () => {
    const client = fakeClient(name, "Inventory");
    assert.equal(arrangement(client), name.toLowerCase());
    tapCard(client);
    assert.deepEqual(client.open(), ["Equipment", "WinStats", "Inventory", name]);
    assert.equal(arrangement(client), name.toLowerCase());
  });
}
