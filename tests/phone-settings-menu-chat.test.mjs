import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { MENU_DRAWER_CSS } from "../client/win-menu.js";
import { HUB_CSS } from "../client/win-settings.js";
import { buildChatCss } from "../client/win-chat.js";

// Splits a stylesheet into the tablet rules and the one phone block at its end.
function split(css) {
  const parts = css.split(`@media ${PHONE_MEDIA}`);
  assert.equal(parts.length, 2, "has exactly one phone block");
  const [plain, phone] = parts;
  const open = (phone.match(/{/g) || []).length;
  const close = (phone.match(/}/g) || []).length;
  assert.equal(open, close, "the phone block has balanced braces");
  assert.equal(phone.trim().endsWith("}"), true, "the phone block is the last thing in the sheet");
  return { plain, phone };
}

// The declarations of the first rule for `selector` in `css`.
function rule(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?:^|[\\s}])${escaped}\\s*{([^}]*)}`).exec(css);
  assert.ok(match, `has a rule for ${selector}`);
  return match[1];
}

const px = (declarations, property) => {
  const match = new RegExp(`${property}:\\s*(\\d+)px`).exec(declarations);
  assert.ok(match, `${property} is set in px`);
  return Number(match[1]);
};

test("the Menu Drawer scrolls on a phone, so every tile is reachable", () => {
  const { plain, phone } = split(MENU_DRAWER_CSS);
  const drawer = rule(phone, ".menu-drawer");
  assert.match(drawer, /max-height:[^;]*--ro-view-height/);
  assert.match(drawer, /display:\s*flex/);
  assert.match(rule(phone, ".menu-grid"), /overflow-y:\s*auto/);
  // The tablet drawer keeps its three columns and tall tiles.
  assert.match(rule(plain, ".menu-grid"), /repeat\(3, 1fr\)/);
  assert.doesNotMatch(plain, /overflow-y/);
});

test("the Menu Drawer tiles are shorter and in more columns on a phone", () => {
  const { plain, phone } = split(MENU_DRAWER_CSS);
  assert.match(rule(phone, ".menu-grid"), /repeat\(5, 1fr\)/);
  assert.ok(px(rule(phone, ".menu-tile"), "min-height") < px(rule(plain, ".menu-tile"), "min-height"));
  assert.ok(px(rule(phone, ".menu-tile.highlight"), "min-height") <= px(rule(plain, ".menu-tile.highlight"), "min-height"));
});

test("the Settings Hub header takes less height on a phone", () => {
  const { plain, phone } = split(HUB_CSS);
  assert.ok(px(rule(phone, ".hub-header"), "padding") < 14, "tighter header padding");
  assert.match(rule(phone, ".hub-subtitle"), /display:\s*none/);
  assert.doesNotMatch(plain, /\.hub-subtitle\s*{[^}]*display:\s*none/);
  assert.ok(px(rule(phone, ".hub-close"), "width") < px(rule(plain, ".hub-close"), "width"));
});

test("the Settings Hub panel fills the short screen and keeps its tab rail scrolling", () => {
  const { phone } = split(HUB_CSS);
  assert.match(rule(phone, ".hub-panel"), /height:\s*calc\(var\(--ro-view-height, 100dvh\) - \d+px\)/);
  assert.match(rule(phone, ".settings-rail"), /overflow-y:\s*auto/);
  assert.match(rule(phone, ".settings-content"), /overflow-y:\s*auto/);
});

test("the chat box sits on the on-screen keyboard without counting it twice", () => {
  const { plain, phone } = split(buildChatCss({}));
  const open = rule(phone, ':host([data-moba-chat="1"][data-ro-chat-open])');
  // --ro-view-height is the visual viewport, which the keyboard has already shortened.
  assert.match(open, /bottom:\s*calc\(var\(--ro-keyboard-height, 0px\)/);
  assert.doesNotMatch(open.replace(/bottom:[^;]*;/, ""), /--ro-keyboard-height/);
  assert.match(open, /height:[^;]*--ro-view-height/);
  // The tablet rule is the one that subtracts the keyboard.
  assert.match(plain, /max-height: calc\(var\(--ro-view-height, 100dvh\) - var\(--ro-keyboard-height, 0px\) - 24px\)/);
});

test("the chat input row and Send stay in the box and the header and tabs are compact on a phone", () => {
  const { plain, phone } = split(buildChatCss({}));
  const sel = (s) => `:host([data-moba-chat="1"]) #chatbox ${s}`;
  assert.ok(px(rule(phone, sel(".moba-chat-header")), "padding") < px(rule(plain, sel(".moba-chat-header")), "padding"));
  assert.ok(px(rule(phone, sel(".moba-chat-tab")), "min-height") < px(rule(plain, sel(".moba-chat-tab")), "min-height"));
  assert.ok(px(rule(phone, sel(".input")), "min-height") < px(rule(plain, sel(".input")), "min-height"));
  // The input field must not collapse: it keeps at least a finger's height.
  assert.ok(px(rule(phone, sel(".input .message.input-chatbox")), "height") >= 36);
  assert.ok(px(rule(phone, ':host([data-moba-chat="1"]) [data-moba-send="1"]'), "height") >= 36);
});

test("the chat filter tabs give their row to the log while typing on a phone", () => {
  const { plain, phone } = split(buildChatCss({}));
  assert.match(rule(phone, ':host([data-moba-chat="1"]) #chatbox:focus-within .moba-chat-tabs'), /display:\s*none/);
  assert.doesNotMatch(plain, /focus-within/);
});
