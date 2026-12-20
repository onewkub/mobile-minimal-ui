// A token written twice in one Theme is legal JavaScript: the later value silently wins.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const sets = (file, start, count) => {
  const source = fs.readFileSync(new URL(`../client/${file}`, import.meta.url), "utf8");
  const themes = source.split(start).slice(1);
  assert.equal(themes.length, count, file);
  return themes;
};

test("each Theme writes every token once", () => {
  const themes = [
    ...sets("theme-tokens.js", /^const (?=DARK|LIGHT)/m, 2),
    ...sets("hud-tokens.js", /^const (?=HUD_)/m, 3),
  ];
  for (const theme of themes) {
    const names = [...theme.matchAll(/^\s*"(--moba-[\w-]+)":/gm)].map((match) => match[1]);
    assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), [], theme.slice(0, 5));
  }
});
