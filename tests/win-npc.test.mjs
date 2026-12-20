import test from "node:test";
import assert from "node:assert/strict";
import {
  clampStoreQuantity,
  stepStoreQuantity,
  computeStoreCartSummary,
  normalizeNpcStoreMode,
  resolveNpcDialogueTapAction,
  isInteractiveDialogueTarget,
  findStoreItemByName,
} from "../client/win-npc.js";
import { dragItemOnto } from "../client/win-helpers.js";

test("clampStoreQuantity clamps numeric and string inputs to 0..maxQty", () => {
  assert.equal(clampStoreQuantity(0, 10), 0);
  assert.equal(clampStoreQuantity(-5, 10), 0);
  assert.equal(clampStoreQuantity(15, 10), 10);
  assert.equal(clampStoreQuantity("7", 10), 7);
  assert.equal(clampStoreQuantity("99", 25), 25);
  assert.equal(clampStoreQuantity("abc", 10), 0);
  assert.equal(clampStoreQuantity("", 10), 0);
  assert.equal(clampStoreQuantity(3.8, 10), 3);
  assert.equal(clampStoreQuantity(50, Infinity), 50);
  assert.equal(clampStoreQuantity(20000, Infinity), 9999);
});

test("stepStoreQuantity handles -, +, max, clear, and numeric deltas", () => {
  assert.equal(stepStoreQuantity(0, "-", 10), 0);
  assert.equal(stepStoreQuantity(3, "-", 10), 2);
  assert.equal(stepStoreQuantity(3, "+", 10), 4);
  assert.equal(stepStoreQuantity(10, "+", 10), 10);
  assert.equal(stepStoreQuantity(2, "max", 25), 25);
  assert.equal(stepStoreQuantity(2, "max", Infinity), 9999);
  assert.equal(stepStoreQuantity(8, "clear", 25), 0);
  assert.equal(stepStoreQuantity(4, 10, 12), 12);
  assert.equal(stepStoreQuantity(4, -10, 12), 0);
});

test("computeStoreCartSummary totals active items, units, price, and affordability", () => {
  const empty = computeStoreCartSummary([]);
  assert.deepEqual(empty, {
    activeItems: [],
    itemCount: 0,
    totalUnits: 0,
    totalPrice: 0,
    canAfford: true,
    canSubmit: false,
  });

  const items = [
    { index: 0, name: "Red Potion", price: 50, qty: 10 },
    { index: 1, name: "Orange Potion", price: 200, qty: 0 },
    { index: 2, name: "Fly Wing", price: 60, discountprice: 45, qty: 4 },
  ];
  const summary = computeStoreCartSummary(items, { mode: "buy", zeny: 1000 });
  assert.equal(summary.itemCount, 2);
  assert.equal(summary.totalUnits, 14);
  assert.equal(summary.totalPrice, 50 * 10 + 45 * 4);
  assert.equal(summary.canAfford, true);
  assert.equal(summary.canSubmit, true);

  const overBudget = computeStoreCartSummary(items, { mode: "buy", zeny: 500 });
  assert.equal(overBudget.canAfford, false);
  assert.equal(overBudget.canSubmit, false);

  const sellSummary = computeStoreCartSummary(
    [{ index: 0, name: "Jellopy", price: 3, overchargeprice: 4, qty: 5 }],
    { mode: "sell", zeny: 0 },
  );
  assert.equal(sellSummary.totalPrice, 20);
  assert.equal(sellSummary.canAfford, true);
  assert.equal(sellSummary.canSubmit, true);
});

test("normalizeNpcStoreMode maps NpcStore mode classes including WinBuyingStore", () => {
  assert.equal(normalizeNpcStoreMode(["WinBuy"]).mode, "buy");
  assert.equal(normalizeNpcStoreMode(["WinBuy"]).showTabs, true);
  assert.equal(normalizeNpcStoreMode(["WinSell"]).mode, "sell");
  assert.equal(normalizeNpcStoreMode(["WinSell"]).actionLabel, "Sell");
  assert.equal(normalizeNpcStoreMode(["WinVendingStore"]).mode, "vending");
  assert.equal(normalizeNpcStoreMode(["WinVendingStore"]).showTabs, false);
  assert.equal(normalizeNpcStoreMode(["WinBuyingStore"]).mode, "buyingstore");
  assert.equal(normalizeNpcStoreMode(["WinBuyingStore"]).actionLabel, "Sell");
  assert.equal(normalizeNpcStoreMode(["WinCash"]).currency, "Points");
});

test("resolveNpcDialogueTapAction advances Next on card tap, closes when only Close is active, and ignores interactive targets", () => {
  assert.equal(
    resolveNpcDialogueTapAction({ targetIsInteractive: false, hasNext: true, hasClose: false }),
    "next",
  );
  assert.equal(
    resolveNpcDialogueTapAction({ targetIsInteractive: false, hasNext: true, hasClose: true }),
    "next",
  );
  assert.equal(
    resolveNpcDialogueTapAction({ targetIsInteractive: false, hasNext: false, hasClose: true }),
    "close",
  );
  assert.equal(
    resolveNpcDialogueTapAction({ targetIsInteractive: false, hasNext: false, hasClose: false }),
    "ignore",
  );
  assert.equal(
    resolveNpcDialogueTapAction({ targetIsInteractive: true, hasNext: true, hasClose: true }),
    "ignore",
  );
});

test("isInteractiveDialogueTarget detects item-link, navi-link, buttons, and inputs", () => {
  const mkTarget = (matches) => ({
    closest(sel) {
      return matches.some((m) => sel.includes(m)) ? {} : null;
    },
  });
  assert.equal(isInteractiveDialogueTarget(mkTarget([".item-link"])), true);
  assert.equal(isInteractiveDialogueTarget(mkTarget([".navi-link"])), true);
  assert.equal(isInteractiveDialogueTarget(mkTarget(["button"])), true);
  assert.equal(isInteractiveDialogueTarget(mkTarget([])), false);
  assert.equal(isInteractiveDialogueTarget(null), false);
});

// The client counts its own double click from `click` events, so a synthetic
// `dblclick` never moved an item and Buy sent nothing.
test("dragItemOnto drags an item onto the other store window", () => {
  const log = [];
  const node = (name) => ({ dispatchEvent: (e) => log.push([name, e.type, e.dataTransfer]) });
  const saved = { DataTransfer: globalThis.DataTransfer, DragEvent: globalThis.DragEvent };
  globalThis.DataTransfer = class {};
  globalThis.DragEvent = class { constructor(type, init) { this.type = type; this.dataTransfer = init.dataTransfer; } };
  try {
    dragItemOnto(node("item"), node("window"));
  } finally {
    Object.assign(globalThis, saved);
  }
  assert.deepEqual(log.map(([name, type]) => `${name}:${type}`), ["item:dragstart", "window:drop", "item:dragend"]);
  assert.equal(new Set(log.map(([, , data]) => data)).size, 1);
});

test("findStoreItemByName matches the item a Buying Store row asks for", () => {
  const item = (name) => ({ querySelector: () => ({ textContent: name }) });
  const items = [item("Apple"), item("Jellopy")];
  const container = { querySelectorAll: () => items };
  assert.equal(findStoreItemByName(container, "Jellopy"), items[1]);
  assert.equal(findStoreItemByName(container, "Empty Bottle"), null);
  assert.equal(findStoreItemByName(null, "Jellopy"), null);
});
