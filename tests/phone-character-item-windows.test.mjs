import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { buildWindowSurfaceCss } from "../client/theme.js";
import { PAIR_VARS_CSS } from "../client/win-helpers.js";
import { buildEquipCss } from "../client/win-equip.js";
import { buildInvCss } from "../client/win-inv.js";
import { STORAGE_CSS } from "../client/win-storage.js";
import { WIN_STATS_CSS } from "../client/win-stats.js";
import { ITEM_INFO_CSS } from "../client/win-item-info.js";

const icons = new Proxy({}, { get: (_, name) => `${String(name)}.svg` });
const WINDOWS = {
  "shared surface": buildWindowSurfaceCss(icons),
  "pair variables": PAIR_VARS_CSS,
  Equipment: buildEquipCss(icons),
  Bag: buildInvCss(icons),
  Storage: STORAGE_CSS,
  Status: WIN_STATS_CSS,
  "Item Info and Item Compare": ITEM_INFO_CSS,
};

// A Window that inlines the pair variables carries their phone block too, ahead of its own.
const INLINES_PAIR_VARS = ["Equipment", "Bag", "Storage", "Status"];
const marker = `@media ${PHONE_MEDIA}`;
const phoneBlock = (css) => css.slice(css.indexOf(marker) + marker.length);
const balanced = (css) => css.split("{").length === css.split("}").length;

for (const [name, css] of Object.entries(WINDOWS)) {
  test(`${name}: phone rules are closed blocks, the last at the end`, () => {
    const blocks = INLINES_PAIR_VARS.includes(name) ? 2 : 1;
    assert.equal(css.split(marker).length - 1, blocks, "the phone blocks it should have");
    assert.ok(balanced(css), "braces balance");
    assert.ok(css.trimEnd().endsWith("}"), "nothing follows the phone block");
    assert.ok(balanced(css.slice(0, css.indexOf(marker))), "the tablet rules close before the phone block");
    assert.ok(balanced(css.slice(0, css.lastIndexOf(marker))), "and before the last one");
  });
}

const px = (css, property) => Number(new RegExp(`${property}:\\s*(\\d+)px`).exec(css)?.[1]);

test("a phone pair starts near the top and keeps less margin than the tablet's", () => {
  const [tablet, phone] = PAIR_VARS_CSS.split(marker);
  assert.ok(px(phone, "--moba-top-safe") < px(tablet, "--moba-top-safe"));
  assert.ok(px(phone, "--moba-bot-safe") <= px(tablet, "--moba-bot-safe"));
  assert.ok(px(phone, "--moba-gap") < px(tablet, "--moba-gap"));
});

test("a phone header and close button are smaller than the tablet's", () => {
  const phone = phoneBlock(WINDOWS["shared surface"]);
  assert.ok(px(phone, "min-height") <= 30);
  assert.ok(px(phone, "width") <= 28);
});

test("the tablet rules do not carry the phone values", () => {
  const surface = WINDOWS["shared surface"].split(marker)[0];
  assert.doesNotMatch(surface, /top: calc\(var\(--ro-view-top, 0px\) \+ 6px\)/);
});

test("phone Storage puts count, search and Close storage on one footer row", () => {
  const phone = STORAGE_CSS.slice(STORAGE_CSS.indexOf(`@media ${PHONE_MEDIA}`));
  assert.match(phone, /tr:has\(\.search-container\)[^}]*flex-direction: row/);
  assert.match(phone, /\.tabs button \{[^}]*height: 34px/);
  assert.match(phone, /data-moba-paired="solo"\][^{]*\{[^}]*top: calc\(var\(--moba-vtop, 0px\) \+ 6px\)/);
});
