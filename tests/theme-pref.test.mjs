import test from "node:test";
import assert from "node:assert/strict";
import { THEME_STORAGE_KEY, readThemePref, saveThemePref } from "../client/theme.js";

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test.afterEach(() => {
  delete globalThis.localStorage;
});

test("with no stored choice the Theme is Light", () => {
  globalThis.localStorage = fakeStorage();
  assert.equal(readThemePref(), "light");
});

test("a stored Dark choice stays Dark", () => {
  globalThis.localStorage = fakeStorage({ [THEME_STORAGE_KEY]: "dark" });
  assert.equal(readThemePref(), "dark");
});

test("a saved choice is what the next read returns", () => {
  globalThis.localStorage = fakeStorage();
  saveThemePref("light");
  assert.equal(readThemePref(), "light");
  saveThemePref("dark");
  assert.equal(readThemePref(), "dark");
});

test("an unknown value is neither saved nor returned", () => {
  globalThis.localStorage = fakeStorage({ [THEME_STORAGE_KEY]: "solarized" });
  assert.equal(readThemePref(), "light");

  globalThis.localStorage = fakeStorage({ [THEME_STORAGE_KEY]: "dark" });
  saveThemePref("solarized");
  assert.equal(readThemePref(), "dark");
});

test("reading and saving survive blocked storage", () => {
  globalThis.localStorage = {
    getItem() { throw new Error("SecurityError"); },
    setItem() { throw new Error("SecurityError"); },
  };
  assert.equal(readThemePref(), "light");
  assert.doesNotThrow(() => saveThemePref("dark"));
});

test("a choice saved under the mod's old name still counts, until a new one is made", () => {
  globalThis.localStorage = fakeStorage({ "ragnarok:plugin:moba-minimal-ui:theme": "dark" });
  assert.equal(readThemePref(), "dark");
  saveThemePref("light");
  assert.equal(readThemePref(), "light");
});
