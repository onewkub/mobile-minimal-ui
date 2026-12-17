import test from "node:test";
import assert from "node:assert/strict";
import { showFirstNonEmptyTab } from "../client/win-cashshop.js";

// Mirrors the live client: clicking a tab renders that tab's items at once.
function fakeShop(itemCounts, activeIndex = 0) {
  let active = activeIndex;
  const tabs = itemCounts.map((_, index) => {
    const attrs = new Map();
    return {
      index,
      getAttribute: (name) => attrs.get(name) ?? null,
      setAttribute: (name, value) => attrs.set(name, value),
      removeAttribute: (name) => attrs.delete(name),
      click: () => {
        active = index;
      },
    };
  });
  return {
    tabs,
    activeIndex: () => active,
    menuEl: {
      querySelector: () => tabs[active],
      querySelectorAll: () => tabs,
    },
    itemsEl: {
      querySelector: () => (itemCounts[active] > 0 ? {} : null),
    },
  };
}

test("showFirstNonEmptyTab skips empty categories to the first one with items", () => {
  const shop = fakeShop([0, 0, 3, 5]);
  showFirstNonEmptyTab(shop.menuEl, shop.itemsEl);
  assert.equal(shop.activeIndex(), 2);
  assert.deepEqual(
    shop.tabs.map((t) => t.getAttribute("data-moba-empty")),
    ["1", "1", null, null],
  );
});

test("showFirstNonEmptyTab stays put and clears a stale empty mark when items show", () => {
  const shop = fakeShop([2, 4], 1);
  shop.tabs[1].setAttribute("data-moba-empty", "1");
  showFirstNonEmptyTab(shop.menuEl, shop.itemsEl);
  assert.equal(shop.activeIndex(), 1);
  assert.equal(shop.tabs[1].getAttribute("data-moba-empty"), null);
});
