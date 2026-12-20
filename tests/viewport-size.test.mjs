import { test } from "node:test";
import assert from "node:assert/strict";

import { cacheViewportSize } from "../client/viewport-size.js";

function fakeWindow() {
  const page = { width: 800, height: 600, reads: 0 };
  const win = {};
  for (const [key, side] of [["innerWidth", "width"], ["innerHeight", "height"]]) {
    Object.defineProperty(win, key, {
      configurable: true,
      enumerable: true,
      get: () => (page.reads++, page[side]),
    });
  }
  return { page, win };
}

test("the window is read once per task, and again in the next one", async () => {
  const { page, win } = fakeWindow();
  cacheViewportSize(win);

  assert.deepEqual([win.innerWidth, win.innerWidth, win.innerHeight, win.innerHeight], [800, 800, 600, 600]);
  assert.equal(page.reads, 2);

  page.width = 1200;
  await null;
  assert.equal(win.innerWidth, 1200);
  assert.equal(page.reads, 3);
});

test("restoring puts the window's own properties back", () => {
  const { page, win } = fakeWindow();
  const own = Object.getOwnPropertyDescriptor(win, "innerWidth").get;

  cacheViewportSize(win)();

  assert.equal(Object.getOwnPropertyDescriptor(win, "innerWidth").get, own);
  win.innerWidth;
  win.innerWidth;
  assert.equal(page.reads, 2);
});

test("a window without these properties is left alone", () => {
  const win = {};
  cacheViewportSize(win)();
  assert.deepEqual(Object.keys(win), []);
});
