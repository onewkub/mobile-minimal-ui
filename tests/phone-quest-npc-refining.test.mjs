import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_MEDIA } from "../client/phone-layout.js";
import { QUEST_CSS, QUEST_INFO_CSS } from "../client/win-quest.js";
import { buildAchievementCss } from "../client/win-achievement.js";
import { WORLD_MAP_CSS } from "../client/win-worldmap.js";
import { buildNpcBoxCss, buildNpcMenuCss, buildNpcStoreCss } from "../client/win-npc.js";
import { buildRodexCss } from "../client/win-rodex.js";
import { REFINE_CSS } from "../client/win-refine.js";
import { GRADE_CSS } from "../client/win-grade.js";
import { ENCHANT_CSS } from "../client/win-enchant.js";

const icons = { close: "x", talk: "t", shop: "s" };
const WINDOWS = [
  ["Quest", "quest", QUEST_CSS],
  ["Quest Info", "questinfo", QUEST_INFO_CSS],
  ["Achievement", "achievement", buildAchievementCss(icons)],
  ["World Map", "worldmap", WORLD_MAP_CSS],
  ["NPC Dialogue", "npcbox", buildNpcBoxCss(icons)],
  ["NPC Dialogue choices", "npcmenu", buildNpcMenuCss(icons)],
  ["NPC Store", "npcstore", buildNpcStoreCss(icons)],
  ["Rodex", "rodex", buildRodexCss(icons)],
  ["Refine", "refine", REFINE_CSS],
  ["Grade Enhancement", "grade", GRADE_CSS],
  ["Enchant", "enchant", ENCHANT_CSS],
];

const MEDIA = `@media ${PHONE_MEDIA} {`;
// A shared helper the Window inlines (the pair variables) may carry an earlier phone block of its
// own, so the Window's own is the last one.
const phoneBlock = (css) => css.slice(css.lastIndexOf(MEDIA));
const balanced = (css) => {
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    if (ch === "}" && --depth < 0) return false;
  }
  return depth === 0;
};

for (const [name, key, css] of WINDOWS) {
  test(`${name} ends with a phone block that is well formed and scoped to its own Window`, () => {
    assert.ok(css.includes(MEDIA), "has a phone block");
    const phone = phoneBlock(css);
    assert.ok(css.endsWith(phone), "the phone block is the last thing in the sheet");
    assert.ok(balanced(phone), "braces balance, or every rule after it is swallowed");
    assert.ok(phone.includes(`[data-moba-split="${key}"]`) || phone.includes(`[data-moba-split^="quest"]`));
  });
}

const rule = (css, selector) => css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{[^}]*\\}`))?.[0] ?? "";

test("on a phone the NPC Store body is no longer held at the tablet's 280px, so its buttons fit", () => {
  const css = buildNpcStoreCss(icons);
  const phone = phoneBlock(css);
  assert.match(css.slice(0, css.lastIndexOf(MEDIA)), /min-height: 280px/);
  assert.match(rule(phone, "#NpcStore > .moba-store-body"), /min-height: 0 !important/);
});

test("on a phone the NPC Dialogue and its choices stand side by side, never one over the other", () => {
  const box = phoneBlock(buildNpcBoxCss(icons));
  const menu = phoneBlock(buildNpcMenuCss(icons));
  assert.match(box, /left: 8px !important/);
  assert.match(menu, /right: 8px !important/);
  assert.match(box, /bottom: calc\(env\(safe-area-inset-bottom\) \+ 8px\)/);
  assert.match(menu, /bottom: calc\(env\(safe-area-inset-bottom\) \+ 8px\)/);
  // Neither is centred any more, and neither waits on the other's measured height.
  assert.doesNotMatch(box + menu, /moba-npc-menu-h/);
  assert.doesNotMatch(box + menu, /translateX\(-50%\)/);
});

test("on a phone the Achievement categories stay in a column beside the list", () => {
  const css = buildAchievementCss(icons);
  const phone = phoneBlock(css);
  assert.match(css.slice(0, css.lastIndexOf(MEDIA)), /@media \(max-width: 720px\), \(max-height: 540px\)/, "tablet part keeps its own short-screen rule");
  assert.match(phone, /grid-template-columns: 112px minmax\(0, 1fr\) !important/);
  assert.match(phone, /flex-direction: column !important/);
});
