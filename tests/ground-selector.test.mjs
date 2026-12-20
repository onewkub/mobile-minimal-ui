import { test } from "node:test";
import assert from "node:assert/strict";

import { mountGroundSelector } from "../client/ground-selector.js";

function setup({ touch = true } = {}) {
  const page = { touch, targeting: false, cleanups: [], listeners: {}, over: "poring" };
  const Mouse = { intersect: true };
  const Session = { FreezeUI: false };
  globalThis.window = { roAgent: { modules: { Mouse, Session, EntityManager: { setOverEntity: (e) => { page.over = e; } } } } };
  const selector = mountGroundSelector({
    api: { cleanup: (fn) => page.cleanups.push(fn) },
    listen: (_node, type, fn) => { page.listeners[type] = fn; },
    isTouch: () => page.touch,
    isSelectingTarget: () => page.targeting,
  });
  return { page, Mouse, Session, selector };
}

test("a tap has the selector for the press only", () => {
  const { page, Mouse, selector } = setup();
  selector.hide();
  assert.equal(Mouse.intersect, false);
  assert.equal(page.over, null);

  const release = selector.hold();
  assert.equal(Mouse.intersect, true);
  selector.hide(); // the HUD's sync, mid-press
  assert.equal(Mouse.intersect, true);
  release();
  assert.equal(Mouse.intersect, false);
});

test("it stays while a skill waits for its target, and for a mouse", () => {
  const aiming = setup();
  aiming.page.targeting = true;
  aiming.selector.hide();
  assert.equal(aiming.Mouse.intersect, true);

  const mouse = setup({ touch: false });
  mouse.selector.hide();
  assert.equal(mouse.Mouse.intersect, true);
});

test("a mouse brings it back, and so does disposing", () => {
  const { page, Mouse, selector } = setup();
  selector.hide();
  page.listeners.pointermove({ pointerType: "touch" });
  assert.equal(Mouse.intersect, false);
  page.listeners.pointermove({ pointerType: "mouse" });
  assert.equal(Mouse.intersect, true);

  selector.hide();
  page.cleanups.forEach((fn) => fn());
  assert.equal(Mouse.intersect, true);
});

test("a dialog that froze the game keeps it off", () => {
  const { Mouse, Session, selector } = setup();
  selector.hide();
  Session.FreezeUI = true;
  selector.hold();
  assert.equal(Mouse.intersect, false);
});

test("nothing happens without the app's hook", () => {
  const { selector } = setup();
  delete window.roAgent;
  selector.hide();
  selector.hold()();
});
