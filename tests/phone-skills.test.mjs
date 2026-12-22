import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { SKILL_TREE_CSS } from "../client/win-skills.js";
import { SHORTCUT_SLOTS_CSS } from "../client/win-shortcut-slots.js";

const split = (css) => {
  const [plain, phone] = css.split(`@media ${PHONE_MEDIA}`);
  return { plain, phone };
};
const balanced = (css) => css.split("{").length === css.split("}").length;
const rule = (css, selector) => css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{[^}]*\\}`))?.[0] ?? "";

test("the Skill Tree has a phone block that only the phone sees", () => {
  const { plain, phone } = split(SKILL_TREE_CSS);
  assert.ok(phone, "has a phone block");
  assert.ok(balanced(phone), "phone block braces balance");
  assert.doesNotMatch(plain, /sticky|--moba-st-phone/);
});

test("on a phone the Skill Detail Bar keeps its actions right under the skill, before the prerequisites", () => {
  const { phone } = split(SKILL_TREE_CSS);
  const head = rule(phone, ".moba-st-detail-head");
  const actions = rule(phone, ".moba-st-detail-actions");
  const order = (text) => Number(/order:\s*(-?\d+)/.exec(text)?.[1]);
  assert.ok(order(actions) < 0, "actions are ordered ahead of the prerequisites and description");
  assert.ok(order(head) < order(actions), "the skill's name stays above its actions");
});

test("on a phone the Skill Tree gives the node canvas the height the tablet spends on chrome", () => {
  const { plain, phone } = split(SKILL_TREE_CSS);
  const tabs = rule(phone, ".moba-st-tab");
  assert.match(tabs, /height:\s*\d+px/);
  assert.ok(Number(/height:\s*(\d+)px/.exec(tabs)[1]) < Number(/height:\s*(\d+)px/.exec(rule(plain, ".moba-st-tab"))[1]));
  assert.match(phone, /\.moba-st-detail\s*\{[^}]*width:\s*\d+px/);
});

test("Shortcut Slots has a phone block that only the phone sees", () => {
  const { plain, phone } = split(SHORTCUT_SLOTS_CSS);
  assert.ok(phone, "has a phone block");
  assert.ok(balanced(phone), "phone block braces balance");
  assert.match(rule(plain, ".ss-slot"), /aspect-ratio:\s*1/, "the tablet keeps square slots");
});

test("on a phone all four Shortcut Rows fit by giving a slot a fixed height instead of a square", () => {
  const { phone } = split(SHORTCUT_SLOTS_CSS);
  const slot = rule(phone, ".ss-slot");
  assert.match(slot, /aspect-ratio:\s*auto/);
  assert.match(slot, /height:\s*\d+px/);
  assert.match(rule(phone, ".ss-entry"), /min-height:\s*\d+px/);
});

test("on a phone Shortcut Slots keeps its footer, with Clear, in reach", () => {
  const { phone } = split(SHORTCUT_SLOTS_CSS);
  assert.match(rule(phone, ".ss-window"), /max-height:/);
  assert.match(rule(phone, ".ss-clear"), /min-height:\s*\d+px/);
});

test("on a phone the Skill Tree Window is held to the screen's height so its node canvas scrolls", () => {
  const { plain, phone } = split(SKILL_TREE_CSS);
  // Without a height, the list grows to its content and the Window clips the lower Skill Nodes.
  assert.match(phone, /#SkillListV2,[^{]*#SkillList\s*\{[^}]*height:\s*100%/);
  assert.doesNotMatch(plain, /#SkillList\s*\{[^}]*height:\s*100%/);
  // The list view's tall minimums are what the tablet has room for and a phone does not.
  assert.match(phone, /\[data-moba-skill-view="list"\] \.content[^{]*\{[^}]*min-height:\s*0/);
});

test("on a phone the Skill List's job tabs and rows are shorter than the tablet's", () => {
  const { plain, phone } = split(SKILL_TREE_CSS);
  const px = (css, selector, prop) => Number(new RegExp(`${prop}:\\s*(\\d+)px`).exec(rule(css, selector))?.[1]);
  const tabsTop = (css) => px(css, "#SkillListV2 .tab-content-mini", "top");
  assert.ok(px(phone, "#SkillListV2 .tab-label-mini", "height") < px(plain, "#SkillListV2 .tab-label-mini", "height"));
  assert.ok(px(phone, "#SkillList .content .skill", "min-height") < px(plain, "#SkillList .content .skill", "min-height"));
  // The panel under the tabs must start below the shorter tabs, not where the tablet's start.
  assert.ok(tabsTop(phone) < tabsTop(plain));
});
