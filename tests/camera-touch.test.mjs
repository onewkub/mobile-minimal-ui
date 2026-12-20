import { test } from "node:test";
import assert from "node:assert/strict";

import { ZOOM, mountCameraTouch, pinchLevel } from "../client/camera-touch.js";

const ZOOM_STEP = 15;
const CLOSEST = 65;
const FARTHEST = 325;

/** A canvas that zooms as the client's wheel handler does. */
function setup({ stored = {}, targeting = false, quickSpell = null } = {}) {
  const camera = { distance: 125, turned: 0 };
  const canvas = {
    tagName: "CANVAS",
    dispatchEvent(e) {
      const step = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      camera.distance = Math.max(CLOSEST, Math.min(FARTHEST, camera.distance + step));
    },
  };
  globalThis.window = {};
  globalThis.document = { querySelector: () => canvas };
  globalThis.localStorage = { getItem: () => quickSpell };
  globalThis.WheelEvent = class {
    constructor(type, init) {
      Object.assign(this, { type }, init);
    }
  };
  const handlers = new Map();
  const listen = (target, type, fn) => {
    const key = `${target === window ? "window" : "document"}:${type}`;
    handlers.set(key, [...(handlers.get(key) || []), fn]);
  };
  const clicks = [];
  const api = {
    preferences: { get: (k, d) => stored[k] ?? d, set: (k, v) => { stored[k] = v; } },
    actions: { rotateCamera: (deg) => { camera.turned += deg; } },
  };
  const touch = mountCameraTouch({
    api,
    listen,
    isActive: () => true,
    clickCanvas: (x, y) => clicks.push([x, y]),
    isSelectingTarget: () => targeting,
  });
  const emit = (key, e) => (handlers.get(key) || []).forEach((fn) => fn(e));
  const pointer = (type, pointerId, clientX, clientY, isPrimary = false) =>
    emit(`window:${type}`, { pointerType: "touch", pointerId, clientX, clientY, isPrimary, target: canvas });
  return { camera, canvas, clicks, stored, touch, emit, pointer };
}

test("pinching stays inside the zoom limits however far the fingers travel", () => {
  const { camera, pointer } = setup();
  pointer("pointerdown", 1, 300, 400, true);
  pointer("pointerdown", 2, 500, 400);

  pointer("pointermove", 2, 2000, 400);
  assert.equal(camera.distance, CLOSEST + ZOOM.min * ZOOM_STEP);

  pointer("pointermove", 2, 301, 400);
  assert.equal(camera.distance, CLOSEST + ZOOM.max * ZOOM_STEP);
});

test("zoom follows the finger distance instead of adding up with every move", () => {
  const { camera, pointer, stored } = setup();
  pointer("pointerdown", 1, 300, 400, true);
  pointer("pointerdown", 2, 500, 400);
  for (let i = 0; i < 50; i++) pointer("pointermove", 2, 536, 400);

  assert.equal(stored.zoom, ZOOM.fallback - 1);
  assert.equal(camera.distance, CLOSEST + (ZOOM.fallback - 1) * ZOOM_STEP);
});

test("a finger held on the joystick is not part of a pinch: the other one turns the camera", () => {
  // The joystick stops its own pointer events, so only the second finger arrives here.
  const { camera, pointer, clicks } = setup();
  pointer("pointerdown", 2, 800, 400);
  pointer("pointermove", 2, 820, 400);
  pointer("pointermove", 2, 920, 400);
  pointer("pointerup", 2, 920, 400);

  assert.equal(camera.distance, 125);
  assert.ok(camera.turned > 0 && camera.turned <= 20, String(camera.turned));
  assert.deepEqual(clicks, []);
});

test("a tap clicks, and fingers from a pinch do not", () => {
  const { pointer, clicks } = setup();
  pointer("pointerdown", 1, 10, 20, true);
  pointer("pointerup", 1, 10, 20);
  pointer("pointerdown", 2, 300, 400, true);
  pointer("pointerdown", 3, 500, 400);
  pointer("pointerup", 3, 500, 400);
  pointer("pointerup", 2, 300, 400);

  assert.deepEqual(clicks, [[10, 20]]);
});

test("canvas touches never reach the client's own gesture handler", () => {
  const { canvas, emit } = setup();
  for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
    const calls = [];
    emit(`window:${type}`, {
      target: canvas,
      preventDefault: () => calls.push("prevent"),
      stopImmediatePropagation: () => calls.push("stop"),
    });
    assert.deepEqual(calls, ["prevent", "stop"], type);
  }
});

test("a new map gets the saved zoom, pulled inside the limits", () => {
  const { camera, touch } = setup({ stored: { zoom: 40 } });
  camera.distance = 2;
  touch.restoreZoom();
  assert.equal(camera.distance, CLOSEST + ZOOM.max * ZOOM_STEP);
});

test("zoom leaves the wheel alone while it means something else", () => {
  for (const options of [{ targeting: true }, { quickSpell: '{"wheel":true}' }]) {
    const { camera, touch } = setup(options);
    camera.distance = 200;
    assert.equal(touch.restoreZoom(), false);
    assert.equal(camera.distance, 200);
  }
});

test("pinchLevel: apart zooms in, together zooms out", () => {
  assert.equal(pinchLevel(4, 200, 272), 2);
  assert.equal(pinchLevel(4, 200, 128), 6);
  assert.equal(pinchLevel(4, 200, 210), 4);
});
