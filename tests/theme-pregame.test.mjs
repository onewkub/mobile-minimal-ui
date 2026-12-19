// The Pregame Screens (login, character selection and creation), seen through the theme module:
// what a fresh load puts on the document root, and whether Light is readable there.
import test from "node:test";
import assert from "node:assert/strict";
import { THEME_STORAGE_KEY, applyTheme } from "../client/theme.js";

/** Applies the stored (or given) Theme to a fake document root and returns what it set. */
function applied(theme, stored = null) {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  globalThis.localStorage = { getItem: (key) => (key === THEME_STORAGE_KEY ? stored : null) };
  applyTheme(theme);
  delete globalThis.document;
  delete globalThis.localStorage;
  return vars;
}

function parseColor(value) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  assert.ok(rgb, `not a plain color: ${value}`);
  const [r, g, b, a = 1] = rgb[1].split(",").map(Number);
  return [r, g, b, a];
}

const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];

function luminance([r, g, b]) {
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const stops = (value) => value.match(/#[0-9a-f]{6}|rgba?\([^)]+\)/gi);
const color = (name) => `--moba-c-${name}`;
const fill = (name) => `--moba-t-${name}`;

/** Backings of the chips, pills, cards and columns that sit over the background art. */
const BACKINGS = [
  "16", "20", "28", "34", "38", "42", "44", "48", "50", "52", "56", "62", "64", "68", "76", "86",
].map((step) => color(`pregame-backing-${step}`));
const HOVERS = ["58", "62", "68"].map((step) => color(`pregame-hover-${step}`));
const COLUMN = color("pregame-column");

const INKS = ["pregame-ink", "text", "text-strong", "text-soft", "text-dim", "text-label"].map(color);

/** [text token, backgrounds it appears on, lowest ratio]. Icons and borders need 3:1. */
const PAIRS = [
  ...INKS.map((ink) => [ink, [...BACKINGS, ...HOVERS, COLUMN], 4.5]),
  [color("text-strong"), ["pregame-slot-empty", "pregame-slot-empty-hover", "pregame-choice-hover", "pregame-choice-active"].map(fill), 4.5],
  [color("text-dim"), ["pregame-choice-hover", "pregame-choice-active"].map(fill), 4.5],
  [color("pregame-ink"), ["pregame-hp-fill", "pregame-sp-fill"].map(fill), 4.5],
  [color("pregame-ink"), [color("pregame-bar-track")], 4.5],
  [color("pregame-ink-tint"), [color("pregame-backing-44"), fill("pregame-badge"), fill("pregame-badge-race")], 4.5],
  [color("pregame-ink-blue"), [color("pregame-backing-44"), color("pregame-tag-32")], 4.5],
  [color("pregame-ink-sub"), [COLUMN, color("pregame-backing-64")], 4.5],
  [color("pregame-placeholder"), [color("pregame-backing-64"), color("pregame-backing-44")], 4.5],
  [color("on-primary"), [fill("pregame-cta"), fill("pregame-male"), fill("pregame-female"), color("pregame-num-bg"), color("pregame-danger-solid")], 4.5],
  [color("danger-text"), [color("pregame-danger-fill")], 4.5],
  [color("pregame-cta-disabled-text"), [fill("pregame-cta-disabled")], 4.5],
  [color("pregame-step-disabled-ink"), [color("pregame-step-disabled-bg")], 4.5],
  [color("pregame-step-ink"), [color("pregame-step-bg")], 4.5],
  [color("pregame-locked-ink"), [color("pregame-locked-bg")], 3],
  [color("pregame-fs-active-ink"), [fill("pregame-fs-active")], 4.5],
  [color("pregame-online"), [color("pregame-backing-44")], 3],
  [color("pregame-invalid-line"), [color("pregame-backing-64")], 3],
  [color("pregame-selected-line"), [color("window-base")], 3],
];

test("a fresh load with Light stored puts Light on the root before any Pregame Screen draws", () => {
  const vars = applied(undefined, "light");
  assert.equal(vars.get("--moba-c-pregame-column"), "#ffffff");
  assert.equal(vars.get("--moba-c-pregame-ink"), "#101d40");
});

test("a fresh load with Dark stored keeps white text over the art and no column panel", () => {
  const vars = applied(undefined, "dark");
  assert.equal(vars.get("--moba-c-pregame-column"), "transparent");
  assert.equal(vars.get("--moba-c-pregame-ink"), "#ffffff");
});

test("Light chips, cards and columns over the art are opaque", () => {
  const vars = applied("light");
  for (const name of [...BACKINGS, ...HOVERS, COLUMN]) {
    assert.equal(parseColor(vars.get(name))[3], 1, name);
  }
});

test("on Light a disabled Game Start or Create button does not look enabled", () => {
  const vars = applied("light");
  assert.notEqual(vars.get("--moba-t-pregame-cta-disabled"), vars.get("--moba-t-pregame-cta"));
  assert.notEqual(vars.get("--moba-c-pregame-cta-disabled-text"), vars.get("--moba-c-on-primary"));
  assert.notEqual(vars.get("--moba-c-pregame-cta-disabled-line"), vars.get("--moba-c-pregame-cta-line"));
});

test("on Light an available stat step stands out from a disabled one", () => {
  const vars = applied("light");
  const on = parseColor(vars.get("--moba-c-pregame-step-bg"));
  const off = parseColor(vars.get("--moba-c-pregame-step-disabled-bg"));
  assert.ok(contrast(on, off) >= 3, contrast(on, off).toFixed(2));
});

test("Light Pregame Screen text, icons and state colors are readable", () => {
  const vars = applied("light");
  const white = parseColor(vars.get("--moba-c-window-base"));
  const failures = [];
  for (const [text, backgrounds, lowest] of PAIRS) {
    assert.ok(vars.get(text), `${text} is not set`);
    const ink = parseColor(vars.get(text));
    for (const background of backgrounds) {
      assert.ok(vars.get(background), `${background} is not set`);
      for (const stop of stops(vars.get(background))) {
        const bg = over(parseColor(stop), white);
        const ratio = contrast(over(ink, bg), bg);
        if (ratio < lowest) failures.push(`${text} on ${background}: ${ratio.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});
