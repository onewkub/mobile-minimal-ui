import test from "node:test";
import assert from "node:assert/strict";
import { hasPushcart, buildCartCss } from "../client/win-cart.js";
import { arrangeWindows, placeTappedItem } from "../client/window-arrangement.js";

const comp = (name) => {
  const attrs = new Map();
  return {
    name,
    host: { getAttribute: (k) => attrs.get(k) ?? null, setAttribute: (k, v) => attrs.set(k, v) },
  };
};
const windows = (...names) => new Map(names.map((name) => [name, comp(name)]));
const paired = (map, name) => map.get(name).host.getAttribute("data-moba-paired");

test("hasPushcart reads the weight limit the client writes only for a cart", () => {
  const root = (text) => ({ querySelector: () => ({ textContent: text }) });
  assert.equal(hasPushcart(root("8000")), true);
  assert.equal(hasPushcart(root("")), false);
  assert.equal(hasPushcart(undefined), false);
});

test("the pushcart stands beside Inventory and takes the tapped item", () => {
  const open = windows("InventoryV3", "CartItems");
  assert.equal(arrangeWindows(open, () => true), "cart");
  assert.equal(paired(open, "CartItems"), "pair");
  assert.equal(paired(open, "InventoryV3"), "pair");

  let taken = null;
  placeTappedItem(open, 7, { cart: (_, index) => (taken = index) }, () => true);
  assert.equal(taken, 7);
});

test("Storage keeps its place beside Inventory when the pushcart is open too", () => {
  const open = windows("InventoryV3", "CartItems", "Storage");
  assert.equal(arrangeWindows(open, () => true), "storage");
  assert.equal(paired(open, "CartItems"), "solo");
  assert.equal(placeTappedItem(open, 7, {}, () => true), null);
});

test("buildCartCss places the paired pushcart in the left half", () => {
  assert.match(buildCartCss(), /\[data-moba-split="cartitems"\]\[data-moba-paired="pair"\]\) \{\s*left: var\(--moba-pair-left\)/);
});
