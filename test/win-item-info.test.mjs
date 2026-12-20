import test from "node:test";
import assert from "node:assert/strict";

import { isGradedTitle } from "../client/win-item-info.js";

test("isGradedTitle reads the grade tag the client puts before an item name", () => {
  assert.equal(isGradedTitle("[D] Rabbit Pattern Shirt"), true);
  assert.equal(isGradedTitle("+11 [A] Solid Claymore"), true);
  assert.equal(isGradedTitle("+11 Rabbit Pattern Shirt"), false);
  assert.equal(isGradedTitle("Knife [3]"), false);
  assert.equal(isGradedTitle(undefined), false);
});
