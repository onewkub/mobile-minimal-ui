import test from "node:test";
import assert from "node:assert/strict";
import {
  GUILD_TABS,
  normalizeGuildTab,
  formatGuildTitle,
  formatGuildMemberSummary,
  buildGuildCss,
} from "../client/win-guild.js";

test("GUILD_TABS exposes all 6 roBrowser guild tabs in order", () => {
  assert.deepEqual(
    GUILD_TABS.map((t) => ({ flag: t.flag, key: t.key })),
    [
      { flag: "0", key: "info" },
      { flag: "1", key: "members" },
      { flag: "2", key: "positions" },
      { flag: "3", key: "skills" },
      { flag: "4", key: "history" },
      { flag: "6", key: "notice" },
    ],
  );
});

test("normalizeGuildTab resolves flags, keys, and falls back to Info tab", () => {
  assert.equal(normalizeGuildTab("1").key, "members");
  assert.equal(normalizeGuildTab(3).flag, "3");
  assert.equal(normalizeGuildTab("notice").flag, "6");
  assert.equal(normalizeGuildTab("unknown").flag, "0");
  assert.equal(normalizeGuildTab(null).key, "info");
});

test("formatGuildTitle formats guild name and level cleanly", () => {
  assert.equal(formatGuildTitle("Valhalla", 24), "Valhalla · Lv.24");
  assert.equal(formatGuildTitle("Valhalla", ""), "Valhalla");
  assert.equal(formatGuildTitle("", 0), "Guild");
});

test("formatGuildMemberSummary formats online, total, and max member counts", () => {
  assert.equal(formatGuildMemberSummary(7, 18, 36), "18 / 36 (7 online)");
  assert.equal(formatGuildMemberSummary(0, 12, 24), "12 / 24");
  assert.equal(formatGuildMemberSummary("", "", ""), "0 / 0");
});

test("footer buttons the client hides stay hidden, and the shown ones are named", () => {
  const css = buildGuildCss({});

  assert.doesNotMatch(css, /#Guild \.footer (> )?ui-button,/);
  assert.match(css, /\.footer > ui-button:not\(\[style\*="display: none"\]\)/);
  for (const [button, label] of [["btn_disband", "Disband"], ["btn_ok", "OK"], ["btn_use", "Use"]]) {
    assert.match(css, new RegExp(`ui-button\\.${button}::after \\{\\s*content: "${label}"`));
  }
});

test("an online member's row is painted by the Theme, not the game's pale green", () => {
  assert.match(buildGuildCss({}), /tr\.online td \{\s*background-color: var\(--moba-c-guild-online-bg\) !important/);
});
