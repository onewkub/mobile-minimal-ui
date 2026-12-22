import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_HUD_SCALE, PHONE_MEDIA, phoneOnly } from "../client/phone-layout.js";
import { QUEST_TRACKER_CSS, STATUS_ICONS_CSS } from "../client/hud-css.js";

const TABLET_HEIGHT = 777;
const PHONE_HEIGHTS = [370, 320];

test("the phone media condition is a short landscape screen that never matches the tablet", () => {
  const maxHeight = Number(/max-height:\s*(\d+)px/.exec(PHONE_MEDIA)?.[1]);
  assert.ok(maxHeight < TABLET_HEIGHT, "must not match the 777px-high tablet");
  for (const height of PHONE_HEIGHTS) assert.ok(height <= maxHeight, `must match ${height}px high`);
  assert.match(PHONE_MEDIA, /orientation:\s*landscape/);
  // A short but wide window (a tablet in split screen) stays on the tablet layout.
  const maxWidth = Number(/max-width:\s*(\d+)px/.exec(PHONE_MEDIA)?.[1]);
  assert.ok(maxWidth >= 822 && maxWidth < 1164, "must match 822 wide but not the 1164-wide tablet");
});

test("phone rules sit only under the phone media condition", () => {
  assert.equal(phoneOnly("a{b:c}"), `@media ${PHONE_MEDIA} {a{b:c}}`);
  // The phone offsets of the buff icons and the quest tracker are never in the plain rules.
  for (const css of [STATUS_ICONS_CSS, QUEST_TRACKER_CSS]) {
    const [plain, phone] = css.split(`@media ${PHONE_MEDIA}`);
    assert.ok(phone, "has a phone block");
    assert.doesNotMatch(plain, /106px|152px|255px|scale\(/);
  }
});

test("the phone HUD is drawn smaller than the tablet's, never larger", () => {
  assert.ok(PHONE_HUD_SCALE > 0.5 && PHONE_HUD_SCALE < 1);
});
