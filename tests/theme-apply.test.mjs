import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { THEME_STORAGE_KEY, THEMES, applyTheme } from "../client/theme.js";

const clientDir = new URL("../client/", import.meta.url);

function fakeRoot() {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  return vars;
}

/** Every Theme token any client stylesheet or script reads. */
function referencedTokens() {
  const names = new Set();
  for (const file of fs.readdirSync(clientDir).filter((f) => f.endsWith(".js"))) {
    const source = fs.readFileSync(new URL(file, clientDir), "utf8");
    for (const [, name] of source.matchAll(/var\(\s*(--moba-[ct]-[\w-]*)/g)) names.add(name);
  }
  return names;
}

test.afterEach(() => {
  delete globalThis.document;
  delete globalThis.localStorage;
});

test("applying the Dark Theme sets its colors on the document root", () => {
  const vars = fakeRoot();
  applyTheme("dark");
  assert.equal(vars.get("--moba-c-text"), "#f1f5f9");
  assert.equal(vars.get("--moba-c-titlebar-from"), "rgba(30, 48, 82, 0.72)");
  assert.equal(vars.get("--moba-c-window-base"), "rgba(12, 18, 32, 0.95)");
});

test("applying any Theme leaves no referenced token unset", () => {
  const referenced = referencedTokens();
  assert.ok(referenced.size > 0, "client styles should read Theme tokens");
  for (const theme of THEMES) {
    const vars = fakeRoot();
    applyTheme(theme);
    const missing = [...referenced].filter((name) => !vars.get(name));
    assert.deepEqual(missing, [], `${theme} leaves tokens unset`);
  }
});

test("applying with no argument uses the stored choice", () => {
  globalThis.localStorage = { getItem: (key) => (key === THEME_STORAGE_KEY ? "dark" : null) };
  const vars = fakeRoot();
  applyTheme();
  assert.equal(vars.get("--moba-c-text"), "#f1f5f9");
});

test("applying with no stored choice puts Light on the root", () => {
  globalThis.localStorage = { getItem: () => null };
  const vars = fakeRoot();
  applyTheme();
  assert.equal(vars.get("--moba-c-window-base"), "#ffffff");
});

test("applying a Theme without a document does nothing", () => {
  assert.doesNotThrow(() => {
    globalThis.document = {};
    applyTheme("dark");
  });
});
