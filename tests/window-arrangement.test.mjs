import test from "node:test";
import assert from "node:assert/strict";
import {
  arrangeWindows,
  findItemWindow,
  createCharacterWindowFollower,
  createItemWindowFollower,
  isCharacterWindowOpen,
  openCharacterWindow,
  placeTappedItem,
  toggleCharacterWindow,
} from "../client/window-arrangement.js";

// Stand-ins for the client's windows. `perform` mirrors the client bridge:
// open:true only opens a hidden window, but open:false sends a TOGGLE.
function fakeClient(...openNames) {
  const components = new Map();
  for (const name of ["Equipment", "WinStats", "Inventory", "Storage", "Refine", "EnchantGrade", "Enchant"]) {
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
    placeOf: (name) => win(name).host.getAttribute("data-moba-paired"),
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

test("Bag while the Character Window is open shows Equipment beside Inventory", () => {
  const client = fakeClient();
  tapCard(client);
  client.setShown("Inventory", true);
  assert.equal(arrangement(client), "equip-inventory");
  assert.equal(client.placeOf("WinStats"), "behind");
});

test("closing Inventory returns to the Character Window", () => {
  const client = fakeClient();
  tapCard(client);
  client.setShown("Inventory", true);
  arrangement(client);
  client.setShown("Inventory", false);
  assert.equal(arrangement(client), "character");
  assert.equal(client.placeOf("WinStats"), "character");
});

// The client opens and closes its own windows for shortcuts, close buttons and
// remembered state. The follower is called after each such change.
const follower = (client) => createCharacterWindowFollower(client.components, client.perform, client.isVisible);

for (const side of ["Equipment", "WinStats"]) {
  test(`a shortcut that opens only ${side} brings up the whole Character Window`, () => {
    const client = fakeClient();
    const follow = follower(client);
    follow();
    client.setShown(side, true);
    follow();
    assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
  });

  test(`${side} restored alone from remembered state is completed`, () => {
    const client = fakeClient(side);
    follower(client)();
    assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
  });

  test(`a shortcut that closes ${side} closes the whole Character Window`, () => {
    const client = fakeClient();
    const follow = follower(client);
    tapCard(client);
    follow();
    client.setShown(side, false);
    follow();
    assert.deepEqual(client.open(), []);
  });
}

test("Status hidden behind Inventory is not treated as closed by the player", () => {
  const client = fakeClient();
  const follow = follower(client);
  tapCard(client);
  follow();
  client.setShown("Inventory", true);
  follow();
  assert.equal(arrangement(client), "equip-inventory");
  client.setShown("Inventory", false);
  follow();
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
});

test("closing Equipment while Inventory is beside it leaves only Inventory", () => {
  const client = fakeClient();
  const follow = follower(client);
  tapCard(client);
  client.setShown("Inventory", true);
  follow();
  client.setShown("Equipment", false);
  follow();
  assert.deepEqual(client.open(), ["Inventory"]);
});

test("a restored window waits until the client has appended both", () => {
  const client = fakeClient("Equipment");
  const stats = client.components.get("WinStats");
  client.components.delete("WinStats");
  const follow = follower(client);
  follow();
  client.components.set("WinStats", stats);
  follow();
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
});

test("a window the client removes is not a close by the player", () => {
  const client = fakeClient();
  const follow = follower(client);
  tapCard(client);
  follow();
  client.components.delete("Equipment");
  follow();
  assert.equal(client.components.get("WinStats").shown, true);
});

test("a refused command is reported and tried again on the next change", () => {
  const client = fakeClient("Equipment");
  let accepts = false;
  const perform = (...args) => (accepts ? client.perform(...args) : false);
  const follow = createCharacterWindowFollower(client.components, perform, client.isVisible);
  assert.equal(follow(), false);
  accepts = true;
  assert.equal(follow(), true);
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
});

for (const [from, windows] of [
  ["nothing open", []],
  ["the Character Window already open", ["Equipment", "WinStats"]],
  ["Status hidden behind Inventory", ["Equipment", "WinStats", "Inventory"]],
]) {
  test(`the Menu Drawer Status entry shows the Character Window with ${from}`, () => {
    const client = fakeClient(...windows);
    openCharacterWindow(client.components, client.perform, client.isVisible);
    assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
    assert.equal(arrangement(client), "character");
  });
}

test("the Status shortcut while Status is behind Inventory shows the Character Window", () => {
  const client = fakeClient();
  const follow = follower(client);
  tapCard(client);
  follow();
  client.setShown("Inventory", true);
  follow();
  // The client's toggle closes the Status the player cannot see.
  client.setShown("WinStats", false);
  follow();
  assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
  assert.equal(arrangement(client), "character");
});

for (const side of ["Equipment", "WinStats"]) {
  test(`a shortcut that opens ${side} while Inventory is open shows the Character Window`, () => {
    const client = fakeClient("Inventory");
    const follow = follower(client);
    follow();
    client.setShown(side, true);
    follow();
    assert.deepEqual(client.open(), ["Equipment", "WinStats"]);
    assert.equal(arrangement(client), "character");
  });
}

const ITEM_WINDOWS = { Refine: "refine", EnchantGrade: "grade", Enchant: "enchant" };

// Stand-ins for the functions that put an item into each window.
function tap(client, index) {
  const received = [];
  const receivers = Object.fromEntries(
    Object.values(ITEM_WINDOWS).map((kind) => [kind, (comp, item) => received.push([comp.name, item])]),
  );
  const kind = placeTappedItem(client.components, index, receivers, client.isVisible);
  return { kind, received };
}

for (const [name, kind] of Object.entries(ITEM_WINDOWS)) {
  test(`${name} opens Inventory and the two are paired`, () => {
    const client = fakeClient();
    const follow = createItemWindowFollower(client.components, client.perform, client.isVisible);
    follow();
    client.setShown(name, true);
    follow();
    assert.deepEqual(client.open(), ["Inventory", name]);
    assert.equal(arrangement(client), kind);
    assert.equal(client.placeOf(name), "pair");
    assert.equal(client.placeOf("Inventory"), "pair");
  });

  test(`${name} stays alone when the player closes Inventory`, () => {
    const client = fakeClient(name, "Inventory");
    const follow = createItemWindowFollower(client.components, client.perform, client.isVisible);
    follow();
    client.setShown("Inventory", false);
    follow();
    assert.deepEqual(client.open(), [name]);
    assert.equal(arrangement(client), null);
    assert.equal(client.placeOf(name), "solo");
  });

  test(`closing ${name} leaves Inventory open on its own`, () => {
    const client = fakeClient(name, "Inventory");
    arrangement(client);
    client.setShown(name, false);
    assert.equal(arrangement(client), null);
    assert.deepEqual(client.open(), ["Inventory"]);
    assert.equal(client.placeOf("Inventory"), "solo");
  });

  test(`an item tapped while ${name} is open goes to ${name} only`, () => {
    const client = fakeClient(name, "Inventory");
    assert.deepEqual(tap(client, 7), { kind, received: [[name, 7]] });
  });
}

test("a tapped item goes nowhere when no item window is open", () => {
  for (const windows of [["Inventory"], ["Storage", "Inventory"], ["Equipment", "Inventory"]]) {
    assert.deepEqual(tap(fakeClient(...windows), 7), { kind: null, received: [] });
  }
});

test("a refused Inventory command is tried again for an item window", () => {
  const client = fakeClient("Enchant");
  let accepts = false;
  const perform = (...args) => (accepts ? client.perform(...args) : false);
  const follow = createItemWindowFollower(client.components, perform, client.isVisible);
  assert.equal(follow(), false);
  accepts = true;
  assert.equal(follow(), true);
  assert.deepEqual(client.open(), ["Inventory", "Enchant"]);
});

for (const name of Object.keys(ITEM_WINDOWS)) {
  test(`a card tap leaves the Inventory that belongs to ${name} open`, () => {
    const client = fakeClient(name, "Inventory");
    tapCard(client);
    assert.equal(client.components.get("Inventory").shown, true);
    assert.equal(arrangement(client), ITEM_WINDOWS[name]);
  });
}

test("Trade and a mail being written stand beside Inventory and take the tapped item", () => {
  const win = (name, composing) => {
    const attrs = {};
    return {
      name,
      attrs,
      host: { getAttribute: (k) => attrs[k], setAttribute: (k, v) => (attrs[k] = v) },
      root: { querySelector: () => (composing ? {} : null) },
    };
  };
  const visible = () => true;
  const open = (...comps) => new Map(comps.map((c) => [c.name, c]));

  const trade = win("Trade");
  assert.equal(arrangeWindows(open(trade, win("InventoryV3")), visible), "trade");
  assert.equal(trade.attrs["data-moba-paired"], "pair");

  const mail = win("Rodex", true);
  const writing = open(mail, win("InventoryV3"));
  assert.equal(arrangeWindows(writing, visible), "mail");
  assert.equal(findItemWindow(writing, visible).kind, "mail");

  mail.root.querySelector = () => null;
  assert.equal(arrangeWindows(writing, visible), null);
  assert.equal(mail.attrs["data-moba-paired"], "solo");
  assert.equal(findItemWindow(writing, visible), null);
});
