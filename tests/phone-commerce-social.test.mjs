import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { buildTradeCss, buildBankCss } from "../client/win-trade-bank.js";
import { buildCashShopCss } from "../client/win-cashshop.js";
import { buildPartyFriendsCss } from "../client/win-party-friends.js";
import { buildGuildCss } from "../client/win-guild.js";
import { buildChatRoomCss } from "../client/win-chatroom.js";
import { buildEmoticonsCss } from "../client/win-emoticons.js";

const icons = { close: "data:close" };
const MARK = `@media ${PHONE_MEDIA} {`;

// The tablet rules, and the Window's own last block of rules under the phone media condition.
// A shared helper it inlines (the pair variables) may carry an earlier phone block of its own.
function split(css) {
  const at = css.lastIndexOf(MARK);
  assert.ok(at >= 0, "has a phone block");
  const phone = css.slice(at + MARK.length, css.trimEnd().lastIndexOf("}"));
  return { plain: css.slice(0, at), phone };
}

// The declarations of the last phone rule with a selector that ends in `part` (the last one wins).
function phoneRule(css, part) {
  const rules = [...split(css).phone.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(",").some((sel) => sel.trim().endsWith(part)));
  assert.ok(rules.length, `a phone rule for ${part}`);
  return rules.at(-1)[2];
}
const decl = (rule, prop) => new RegExp(`(?:^|[\\s;])${prop}:\\s*([^;!]+)`).exec(rule)?.[1].trim();
const px = (value) => Number.parseFloat(value);

const BUILDERS = {
  Trade: () => buildTradeCss(icons),
  Bank: () => buildBankCss(),
  "Cash Shop": () => buildCashShopCss(icons),
  "Party/Friends": () => buildPartyFriendsCss(icons),
  Guild: () => buildGuildCss(icons),
  "Chat Room": () => buildChatRoomCss(icons),
  Emoticons: () => buildEmoticonsCss(),
};

for (const [name, build] of Object.entries(BUILDERS)) {
  test(`${name}: the phone rules are a balanced block at the very end`, () => {
    const css = build();
    const { phone } = split(css);
    assert.equal(css.trimEnd().endsWith("}"), true);
    assert.equal(phone.split("{").length, phone.split("}").length, "balanced braces");
    assert.ok(phone.includes(":host("), "has rules");
  });
}

test("Bank: Deposit and Withdraw stay reachable, by fitting or by scrolling", () => {
  const css = buildBankCss();
  const host = phoneRule(css, ':host([data-moba-win="1"][data-moba-split="bank"])');
  assert.match(decl(host, "max-height"), /--ro-view-height/);
  assert.ok(px(/- (\d+)px/.exec(decl(host, "max-height"))[1]) <= 16, "uses nearly all the height");
  const body = phoneRule(css, "#Bank .container");
  assert.equal(decl(body, "overflow-y"), "auto");
  assert.equal(decl(body, "min-height"), "0");
  assert.ok(px(decl(phoneRule(css, "button.deposit"), "height")) <= 40, "a compact action row");
});

test("Trade: Lock Offer and Trade stay reachable, by fitting or by scrolling", () => {
  const css = buildTradeCss(icons);
  const host = phoneRule(css, ':host([data-moba-win="1"][data-moba-split="trade"])');
  assert.match(decl(host, "height"), /--ro-view-height/);
  const content = phoneRule(css, "#Trade .content");
  assert.equal(decl(content, "overflow-y"), "auto");
  assert.ok(px(decl(phoneRule(css, ".moba-trade-btn"), "min-height")) <= 38, "a compact action row");
  // Beside Inventory the column is narrow: the quick amounts scroll in one row, not wrap into two.
  assert.equal(decl(phoneRule(css, "#Trade .moba-zeny-chips"), "flex-wrap"), "nowrap");
  assert.equal(decl(phoneRule(css, "#Trade .moba-zeny-chips"), "overflow-x"), "auto");
  assert.ok(px(decl(phoneRule(css, "#Trade .titlebar"), "height")) <= 36, "a compact title bar");
});

test("Emoticons: the picker leaves room for whole rows and still pages", () => {
  const css = buildEmoticonsCss();
  const host = phoneRule(css, ':host([data-moba-emoticons="1"])');
  assert.match(decl(host, "max-height"), /--ro-view-height/);
  assert.doesNotMatch(decl(host, "max-height"), /270px/);
  const content = phoneRule(css, "#Emoticons .content");
  // 48px tiles plus their gap: a row is 56px, so a phone-height grid holds several.
  assert.ok(px(/(\d+)px\)/.exec(decl(content, "max-height"))[1]) <= 100, "only the title bar and pager are taken off the height");
  assert.equal(decl(content, "overflow-y"), "auto");
  assert.match(decl(content, "grid-template-columns"), /auto-fill|repeat\(\d+/);
  assert.ok(px(decl(phoneRule(css, "#Emoticons .navigation button"), "min-height")) <= 34, "a compact pager");
});

test("Guild: the Info tab keeps two columns and the title bar, tabs and footer shrink", () => {
  const css = buildGuildCss(icons);
  const info = phoneRule(css, '#Guild .content.info:not([style*="display: none"]):not([style*="display:none"])');
  assert.match(decl(info, "grid-template-columns"), /repeat\(2/);
  assert.ok(px(decl(phoneRule(css, "#Guild .footer"), "min-height")) <= 40);
  assert.ok(px(decl(phoneRule(css, "#GuildCompanion) .titlebar"), "height")) <= 36);
  assert.ok(px(decl(phoneRule(css, "#Guild .panel tbody td"), "padding")) <= 6, "tighter table rows");
});

test("Party/Friends: rows are compact enough for two or more on screen", () => {
  const css = buildPartyFriendsCss(icons);
  assert.ok(px(decl(phoneRule(css, "#PartyFriends .content .node"), "min-height")) <= 40);
  assert.ok(px(decl(phoneRule(css, "#PartyFriends .titlebar"), "height")) <= 36);
  assert.ok(px(decl(phoneRule(css, ".moba-pf-tab"), "min-height")) <= 34);
  assert.ok(px(decl(phoneRule(css, ".moba-pf-btn"), "min-height")) <= 34);
});

test("Cash Shop: item cards are short and the window starts near the top", () => {
  const css = buildCashShopCss(icons);
  const host = phoneRule(css, ':host([data-moba-win="1"][data-moba-split="cashshop"])');
  assert.match(decl(host, "top"), /^calc\(var\(--ro-view-top, 0px\) \+ \d{1,2}px\)$/);
  assert.ok(px(decl(phoneRule(css, "#CashShop #panel-items .item"), "min-height")) <= 64);
  assert.ok(px(decl(phoneRule(css, "#CashShop .titlebar"), "height")) <= 32);
  assert.ok(px(decl(phoneRule(css, "#CashShop .panel-cart"), "min-width")) <= 240, "a narrower cart column");
});

test("Chat Room: messages and members sit side by side again and the Create form fits", () => {
  const css = buildChatRoomCss(icons);
  const content = phoneRule(css, "#ChatRoom .panel .content");
  assert.match(decl(content, "grid-template-columns"), /minmax\(0, 1fr\) \d+px/);
  assert.equal(decl(content, "grid-template-rows"), "none");
  assert.ok(px(decl(phoneRule(css, "#ChatRoomCreate .footer .btn"), "min-height")) <= 36);
  assert.ok(px(decl(phoneRule(css, "#ChatRoom .send input.sendmsg"), "min-height")) <= 36);
});

test("phone Cash Shop card is one row, so the price and Purchase button are not covered", () => {
  const css = buildCashShopCss(icons);
  const phone = css.slice(css.lastIndexOf(MARK));
  assert.match(phone, /#panel-items \.item \{[^}]*flex-direction: row/);
  assert.match(phone, /\.lower-con,[^{]*\{[^}]*display: contents/);
  assert.match(phone, /\.add-to-cart \{[^}]*order: 3/);
});
