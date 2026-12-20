// The HUD Theme is a choice of its own: it starts Dark and never follows the Window Theme.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  HUD_THEME_STORAGE_KEY,
  THEMES,
  applyHudTheme,
  applyTheme,
  chooseHudTheme,
  readHudThemePref,
} from "../client/theme.js";
import { HUD_TOKENS } from "../client/hud-tokens.js";

const clientDir = new URL("../client/", import.meta.url);

function fakeRoot() {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  return vars;
}

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  globalThis.localStorage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test.afterEach(() => {
  delete globalThis.document;
  delete globalThis.localStorage;
});

test("with no stored choice the HUD is Dark, though Windows are Light", () => {
  fakeStorage();
  const vars = fakeRoot();
  applyTheme();
  applyHudTheme();
  assert.equal(readHudThemePref(), "dark");
  assert.equal(vars.get("--moba-hud-text"), "#f8fafc");
  assert.equal(vars.get("--moba-c-window-base"), "#ffffff");
});

test("choosing the Light HUD is remembered and leaves Windows alone", () => {
  fakeStorage();
  const vars = fakeRoot();
  applyTheme("dark");
  const windowText = vars.get("--moba-c-text");
  chooseHudTheme("light");
  assert.equal(readHudThemePref(), "light");
  assert.equal(vars.get("--moba-hud-text"), HUD_TOKENS.light["--moba-hud-text"]);
  assert.equal(vars.get("--moba-c-text"), windowText);
});

test("switching the Window Theme leaves the HUD alone", () => {
  fakeStorage({ [HUD_THEME_STORAGE_KEY]: "light" });
  const vars = fakeRoot();
  applyHudTheme();
  applyTheme("dark");
  assert.equal(vars.get("--moba-hud-text"), HUD_TOKENS.light["--moba-hud-text"]);
});

test("every HUD token the client reads is set in either HUD Theme", () => {
  const referenced = new Set();
  for (const file of fs.readdirSync(clientDir).filter((f) => f.endsWith(".js"))) {
    const source = fs.readFileSync(new URL(file, clientDir), "utf8");
    for (const [, name] of source.matchAll(/var\(\s*(--moba-hud-[\w-]+)/g)) referenced.add(name);
  }
  assert.ok(referenced.size > 0, "HUD styles should read HUD tokens");
  for (const theme of THEMES) {
    assert.deepEqual([...referenced].filter((name) => !HUD_TOKENS[theme][name]), [], theme);
    assert.deepEqual(Object.keys(HUD_TOKENS[theme]).filter((name) => !referenced.has(name)), [], `${theme} unused`);
  }
});
