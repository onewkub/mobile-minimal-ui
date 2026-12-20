// A token written twice in one Theme is legal JavaScript: the later value silently wins.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../client/theme-tokens.js", import.meta.url), "utf8");

test("each Theme writes every token once", () => {
  const themes = source.split(/^const (?=DARK|LIGHT)/m).slice(1);
  assert.equal(themes.length, 2);
  for (const theme of themes) {
    const names = [...theme.matchAll(/^\s*"(--moba-[\w-]+)":/gm)].map((match) => match[1]);
    assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), [], theme.slice(0, 5));
  }
});
