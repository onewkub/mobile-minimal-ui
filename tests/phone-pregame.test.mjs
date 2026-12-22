// The Pregame Screens (login, character selection, character creation) on a phone: the rules sit
// only under the phone media condition, after the tablet's, so the tablet keeps its layout.
import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { LOGIN_CSS } from "../client/win-login.js";
import { CHAR_SELECT_CSS } from "../client/char-select.js";
import { CHAR_CREATE_CSS } from "../client/char-create.js";

const SCREENS = { login: LOGIN_CSS, charSelect: CHAR_SELECT_CSS, charCreate: CHAR_CREATE_CSS };

/** The tablet rules and the phone block of one sheet. */
function split(css) {
  const at = css.indexOf(`@media ${PHONE_MEDIA}`);
  assert.ok(at > 0, "has a phone block");
  return { plain: css.slice(0, at), phone: css.slice(at) };
}

/** The declarations of the first rule in `css` whose selector contains `selector`. */
function rule(css, selector) {
  const match = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^{}]*\\{([^}]*)\\}`).exec(css);
  assert.ok(match, `no rule for ${selector}`);
  return match[1];
}

for (const [name, css] of Object.entries(SCREENS)) {
  test(`${name}: the phone rules come last and are one balanced block`, () => {
    const { phone } = split(css);
    assert.equal(phone.split("{").length, phone.split("}").length, "braces balance");
    // Nothing follows the block: it closes the sheet.
    assert.match(phone.trimEnd(), /\}$/);
  });
}

test("login: the card is capped to the visible height and lays the fields out in two columns", () => {
  const { plain, phone } = split(LOGIN_CSS);
  assert.doesNotMatch(plain, /grid-template-columns/, "the tablet stays a single column");
  assert.match(rule(phone, "#WinLogin .win_login"), /grid-template-columns:\s*1fr 1fr/);
  assert.match(phone, /max-height:\s*calc\(var\(--ro-view-height/);
});

test("character select: the stat pills sit two to a row so the column fits a short screen", () => {
  const { plain, phone } = split(CHAR_SELECT_CSS);
  assert.doesNotMatch(plain.slice(plain.indexOf(".cs-stats {")), /\.cs-stats \{[^}]*grid-template-columns/);
  assert.match(rule(phone, ".cs-stats"), /grid-template-columns:\s*repeat\(2/);
  assert.match(rule(phone, ".cs-root"), /--ro-view-height/);
});

test("character create: the screen is as tall as the visible area, so the keyboard never covers the name field", () => {
  const { plain, phone } = split(CHAR_CREATE_CSS);
  assert.doesNotMatch(plain, /--ro-view-height/, "the tablet keeps its full-window root");
  const root = rule(phone, ".cc-root");
  assert.match(root, /--ro-view-height/);
  assert.match(root, /--ro-view-top/);
});
