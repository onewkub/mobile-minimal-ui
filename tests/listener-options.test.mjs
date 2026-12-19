import test from "node:test";
import assert from "node:assert/strict";
import { listenerOptions } from "../client/win-helpers.js";

const signal = new AbortController().signal;

test("a boolean third argument still means capture", () => {
  assert.deepEqual(listenerOptions(true, signal), { capture: true, signal });
  assert.deepEqual(listenerOptions(false, signal), { capture: false, signal });
});

test("option objects and no options keep the abort signal", () => {
  assert.deepEqual(listenerOptions({ passive: true }, signal), { passive: true, signal });
  assert.deepEqual(listenerOptions(undefined, signal), { signal });
});
