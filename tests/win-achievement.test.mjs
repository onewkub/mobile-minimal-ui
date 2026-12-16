import test from "node:test";
import assert from "node:assert/strict";
import {
  ACHIEVEMENT_FILTERS,
  normalizeAchievementFilter,
  calcAchievementProgressPct,
  formatAchievementRank,
} from "../client/win-achievement.js";

test("ACHIEVEMENT_FILTERS exposes all, complete, and incomplete", () => {
  assert.deepEqual(ACHIEVEMENT_FILTERS, ["all", "complete", "incomplete"]);
});

test("normalizeAchievementFilter normalizes valid filters and defaults to all", () => {
  assert.equal(normalizeAchievementFilter("complete"), "complete");
  assert.equal(normalizeAchievementFilter("INCOMPLETE"), "incomplete");
  assert.equal(normalizeAchievementFilter("other"), "all");
  assert.equal(normalizeAchievementFilter(null), "all");
});

test("calcAchievementProgressPct clamps progress safely between 0 and 100", () => {
  assert.equal(calcAchievementProgressPct(7, 10), 70);
  assert.equal(calcAchievementProgressPct(25, 25), 100);
  assert.equal(calcAchievementProgressPct(15, 10), 100);
  assert.equal(calcAchievementProgressPct(-5, 10), 0);
  assert.equal(calcAchievementProgressPct(5, 0), 0);
  assert.equal(calcAchievementProgressPct("bad", 10), 0);
});

test("formatAchievementRank formats rank level and total points", () => {
  assert.equal(formatAchievementRank(8, 1420), "Rank Lv.8 · 1,420 pts");
  assert.equal(formatAchievementRank(0, 0), "Rank Lv.0 · 0 pts");
  assert.equal(formatAchievementRank("3", "500"), "Rank Lv.3 · 500 pts");
});
