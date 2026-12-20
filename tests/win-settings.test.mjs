import test from "node:test";
import assert from "node:assert/strict";
import {
  SETTINGS_TABS,
  normalizeLayoutPref,
  normalizeScalePref,
  normalizeControlsPref,
  formatKeyCode,
} from "../client/win-settings.js";

test("SETTINGS_TABS exposes all 7 unified tabs in ADR-0003 order", () => {
  assert.deepEqual(
    SETTINGS_TABS.map((t) => t.id),
    ["system", "graphics", "audio", "game", "display", "controls", "shortcuts"],
  );
});

test("normalizeLayoutPref clamps scale to 0.85..1.25 in 0.05 steps and validates mode", () => {
  assert.deepEqual(normalizeLayoutPref(null), { mode: "auto", scale: 1 });
  assert.deepEqual(normalizeLayoutPref({ mode: "on", scale: 1.4 }), { mode: "on", scale: 1.25 });
  assert.deepEqual(normalizeLayoutPref({ mode: "off", scale: 0.5 }), { mode: "off", scale: 0.85 });
  assert.deepEqual(normalizeLayoutPref({ mode: "invalid", scale: 1.13 }), { mode: "auto", scale: 1.15 });
});

test("normalizeScalePref clamps all/window factors to 0.5..3 and omits 1.0 window overrides", () => {
  assert.deepEqual(normalizeScalePref(null), { all: 1, windows: {} });
  assert.deepEqual(
    normalizeScalePref({
      all: 1.12,
      windows: { BasicInfo: 1.2, ChatBox: 1, ShortCut: 0.2, Bad: "nope" },
    }),
    { all: 1.1, windows: { BasicInfo: 1.2, ShortCut: 0.5 } },
  );
});

test("normalizeControlsPref validates flags, policy, and unique 4-direction bindings", () => {
  assert.deepEqual(normalizeControlsPref(null), {
    enabled: true,
    arrows: true,
    rotate: true,
    attack: true,
    policy: "movement",
    bindings: { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD" },
  });

  // Duplicate bindings fall back to default WASD
  const dup = normalizeControlsPref({
    enabled: false,
    policy: "shortcuts",
    bindings: { up: "KeyI", left: "KeyI", down: "KeyK", right: "KeyL" },
  });
  assert.equal(dup.enabled, false);
  assert.equal(dup.policy, "shortcuts");
  assert.deepEqual(dup.bindings, { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD" });
});

test("formatKeyCode formats common key codes into concise labels", () => {
  assert.equal(formatKeyCode("KeyW"), "W");
  assert.equal(formatKeyCode("Digit1"), "1");
  assert.equal(formatKeyCode("ArrowUp"), "↑");
  assert.equal(formatKeyCode("Space"), "Space");
});
