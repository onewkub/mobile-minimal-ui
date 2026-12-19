import test from "node:test";
import assert from "node:assert/strict";

import {
  ZENY_QUICK_CHIPS,
  parseZenyAmount,
  clampZenyAmount,
  applyZenyQuickChip,
  formatZeny,
  parseBankBalanceText,
  buildBankCss,
} from "../client/win-trade-bank.js";

test("ZENY_QUICK_CHIPS defines +10k, +100k, +1M, Max, and Clear in order", () => {
  assert.deepEqual(
    ZENY_QUICK_CHIPS.map((c) => c.label),
    ["+10k", "+100k", "+1M", "Max", "Clear"],
  );
  assert.deepEqual(
    ZENY_QUICK_CHIPS.map((c) => c.kind),
    ["add", "add", "add", "max", "clear"],
  );
});

test("parseZenyAmount normalizes numeric strings, formatted zeny, and invalid values", () => {
  assert.equal(parseZenyAmount("100000"), 100000);
  assert.equal(parseZenyAmount("2,450,000 z"), 2450000);
  assert.equal(parseZenyAmount("  0 "), 0);
  assert.equal(parseZenyAmount(""), 0);
  assert.equal(parseZenyAmount("-500"), 0);
  assert.equal(parseZenyAmount("abc"), 0);
  assert.equal(parseZenyAmount(null), 0);
});

test("clampZenyAmount clamps values to 0..maxZeny", () => {
  assert.equal(clampZenyAmount(50000, 2450000), 50000);
  assert.equal(clampZenyAmount(-100, 2450000), 0);
  assert.equal(clampZenyAmount(9999999, 2450000), 2450000);
  assert.equal(clampZenyAmount(500, 0), 0);
  assert.equal(clampZenyAmount(Number.NaN, 1000), 0);
});

test("applyZenyQuickChip adds deltas, sets Max, clears to 0, and clamps to maxZeny", () => {
  const maxZeny = 2_450_000;
  assert.equal(applyZenyQuickChip(0, "+10k", maxZeny), 10_000);
  assert.equal(applyZenyQuickChip(10_000, "+100k", maxZeny), 110_000);
  assert.equal(applyZenyQuickChip(1_800_000, "+1M", maxZeny), 2_450_000);
  assert.equal(applyZenyQuickChip(123_456, "Max", maxZeny), 2_450_000);
  assert.equal(applyZenyQuickChip(123_456, "Clear", maxZeny), 0);
  assert.equal(applyZenyQuickChip("500,000", { kind: "add", delta: 100_000 }, maxZeny), 600_000);
  assert.equal(applyZenyQuickChip(50_000, "+10k", 0), 0);
});

test("formatZeny formats amounts with thousands separators and optional suffix", () => {
  assert.equal(formatZeny(0), "0 z");
  assert.equal(formatZeny(2450000), "2,450,000 z");
  assert.equal(formatZeny(-50), "0 z");
  assert.equal(formatZeny(150000, { suffix: "" }), "150,000");
});

test("parseBankBalanceText extracts integer zeny from native balance labels", () => {
  assert.equal(parseBankBalanceText("15,000,000z"), 15_000_000);
  assert.equal(parseBankBalanceText("2,450,000 z"), 2_450_000);
  assert.equal(parseBankBalanceText("0z"), 0);
  assert.equal(parseBankBalanceText(""), 0);
});

test("the Deposit and Withdraw names are shown, not left as the game's hidden hover tips", () => {
  const rule = buildBankCss().match(/button\.withdraw \.name \{[^}]*\}/)[0];

  assert.match(rule, /visibility: visible !important/);
  assert.match(rule, /opacity: 1 !important/);
});
