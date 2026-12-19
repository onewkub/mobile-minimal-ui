// The four Skill Node states, seen through the theme module, in both Themes.
import test from "node:test";
import assert from "node:assert/strict";
import { applyTheme } from "../client/theme.js";

const STATES = ["locked", "unlockable", "learned", "maxed"];

function applied(theme) {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  applyTheme(theme);
  delete globalThis.document;
  return vars;
}

const distinct = (vars, property) => new Set(STATES.map((state) => vars.get(property(state)))).size;

for (const theme of ["light", "dark"]) {
  test(`every Skill Node state has its own border on ${theme}`, () => {
    const vars = applied(theme);
    assert.equal(distinct(vars, (state) => `--moba-c-node-${state}-line`), STATES.length);
  });
}

test("on Light every Skill Node state also has its own fill", () => {
  const vars = applied("light");
  assert.equal(distinct(vars, (state) => `--moba-t-node-${state}-fill`), STATES.length);
});
