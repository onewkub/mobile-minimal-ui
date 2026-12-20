import test from "node:test";
import assert from "node:assert/strict";
import {
  WIN_RE,
  HOLD_INFO_RE,
  classifyWindow,
  buildWindowSurfaceCss,
  buildWinLoginBackgroundCss,
  buildSecondaryDialogsCss,
} from "../client/theme.js";

test("WIN_RE matches WinLogin variants and Tier 2 secondary dialogs without matching ShortCut hotbar", () => {
  for (const name of [
    "WinLogin",
    "WinLoginV2",
    "WinLoginV3",
    "ShortCuts",
    "VendingShop",
    "Vending",
    "NpcStore",
    "CartItems",
  ]) {
    assert.match(name, WIN_RE, `${name} should match WIN_RE`);
  }

  for (const excluded of ["ShortCut", "QuestWindow", "ChatBox", "MiniMap"]) {
    assert.doesNotMatch(excluded, WIN_RE, `${excluded} should not match WIN_RE`);
  }
});

test("HOLD_INFO_RE enables long-press item info on Vending and CartItems as well as VendingShop/NpcStore", () => {
  for (const name of ["VendingShop", "Vending", "CartItems", "NpcStore"]) {
    assert.match(name, HOLD_INFO_RE, `${name} should match HOLD_INFO_RE`);
  }
});

test("classifyWindow classifies WinLogin and secondary dialogs with expected flags and split keys", () => {
  const login = classifyWindow("WinLoginV2");
  assert.equal(login.isThemed, true);
  assert.equal(login.isLogin, true);
  assert.equal(login.isModalPopup, false);

  const shortcuts = classifyWindow("ShortCuts");
  assert.equal(shortcuts.isThemed, true);
  assert.equal(shortcuts.splitKey, "shortcuts");
  assert.equal(shortcuts.isCenteredCard, true);

  const vendingShop = classifyWindow("VendingShop");
  assert.equal(vendingShop.isThemed, true);
  assert.equal(vendingShop.splitKey, "vendingshop");
  assert.equal(vendingShop.isCenteredCard, true);

  const vending = classifyWindow("Vending");
  assert.equal(vending.isThemed, true);
  assert.equal(vending.splitKey, "vending");
  assert.equal(vending.isCenteredCard, true);

  const cart = classifyWindow("CartItems");
  assert.equal(cart.isThemed, true);
  assert.equal(cart.splitKey, "cartitems");
  assert.equal(cart.isCenteredCard, true);

  const popup = classifyWindow("CustomDialog", { hasWinPopup: true });
  assert.equal(popup.isThemed, true);
  assert.equal(popup.isModalPopup, true);

  const tier2Splits = [
    ["Guild", "guild"],
    ["GuildCompanion", "guild"],
    ["Achievement", "achievement"],
    ["ChatRoomCreate", "chatroom-create"],
    ["ChatRoom", "chatroom"],
    ["Trade", "trade"],
    ["Bank", "bank"],
    ["NpcBox", "npcbox"],
    ["NpcMenu", "npcmenu"],
    ["NpcStore", "npcstore"],
  ];
  for (const [winName, expectedKey] of tier2Splits) {
    assert.equal(classifyWindow(winName).splitKey, expectedKey, `Expected splitKey=${expectedKey} for ${winName}`);
  }
});

test("buildWinLoginBackgroundCss enforces full-bleed 100vw x 100dvh cover fill without black band", () => {
  const css = buildWinLoginBackgroundCss();
  assert.match(css, /\.ro-background/);
  assert.match(css, /100vw/);
  assert.match(css, /100dvh/);
  assert.match(css, /background-size:\s*cover/i);
  assert.match(css, /background-position:\s*center/i);
});

test("buildWindowSurfaceCss and buildSecondaryDialogsCss theme ShortCuts, VendingShop, Vending, BuyingStore, and CartItems", () => {
  const surfaceCss = buildWindowSurfaceCss({ close: "close.svg" });
  for (const sel of ["#ShortCuts", "#vendingshop", "#vending > div", "#cartitems"]) {
    assert.ok(surfaceCss.includes(sel), `buildWindowSurfaceCss should include ${sel}`);
  }

  const secondaryCss = buildSecondaryDialogsCss();
  for (const sel of ["#ShortCuts", "#vendingshop", "#vending", "#cartitems", ".WinBuyingStore", ".WinBuy"]) {
    assert.ok(secondaryCss.includes(sel), `buildSecondaryDialogsCss should include ${sel}`);
  }
});
