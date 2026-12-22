import test from "node:test";
import assert from "node:assert/strict";
import { parseStallPrice, parseStallItemName, computeStallTotal, buildVendingCss } from "../client/win-vending.js";
import { PHONE_MEDIA } from "../client/phone-layout.js";

test("parseStallPrice reads the digits of a client price label", () => {
  assert.equal(parseStallPrice("Price: 1,250,000"), 1250000);
  assert.equal(parseStallPrice(""), 0);
});

test("parseStallItemName drops the count from the client's hover label", () => {
  assert.equal(parseStallItemName("Red Potion 56 ea"), "Red Potion");
  assert.equal(parseStallItemName("+7 Main Gauche [4] 1 ea"), "+7 Main Gauche [4]");
});

test("computeStallTotal counts an item with no amount once", () => {
  assert.equal(computeStallTotal([{ price: 100, amount: 3 }, { price: 5000, amount: 0 }]), 5300);
});

test("the stall Windows share the Merchant Shop header and keep a phone layout", () => {
  const css = buildVendingCss({ shop: "shop.svg", close: "close.svg" });
  assert.match(css, /url\("shop\.svg"\), var\(--moba-t-header-fill-78\)/);
  assert.match(css, /ui-button\.sell::after \{\s*content: "Open Stall"/);
  assert.ok(css.includes(`@media ${PHONE_MEDIA}`));
});
