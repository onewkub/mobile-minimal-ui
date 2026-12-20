// The HUD chat preview. Its lines are typed by other players, so they are shown as text
// and never parsed as HTML.
import test from "node:test";
import assert from "node:assert/strict";
import { renderChatPreview } from "../client/hud.js";

/** The preview element over a fake page, recording what is parsed as HTML and what is rewritten. */
function mountPreview() {
  globalThis.document = {
    createElement: (tag) => ({ tagName: tag.toUpperCase(), className: "", textContent: "" }),
  };
  const log = {
    dataset: {},
    children: [],
    parsed: [],
    writes: 0,
    set innerHTML(html) { this.parsed.push(html); this.writes += 1; },
    replaceChildren(...nodes) { this.children = nodes; this.writes += 1; },
  };
  return log;
}

/** The client's chat box holding these lines. */
const chatContent = (...texts) => ({
  querySelectorAll: () => texts.map((textContent) => ({ textContent })),
});

const shown = (log) => log.children.map((line) => [line.tagName, line.className, line.textContent]);

test("markup in a chat line is shown as text, never parsed", () => {
  const log = mountPreview();
  const attack = 'Mallory : <img src=x onerror="alert(1)">';

  renderChatPreview(log, chatContent(attack));

  assert.deepEqual(log.parsed, []);
  assert.deepEqual(shown(log), [["DIV", "chat-line", attack]]);
});

test("the preview shows the last three lines and is rewritten only when they change", () => {
  const log = mountPreview();

  renderChatPreview(log, chatContent("one", "two", "three", "four"));
  renderChatPreview(log, chatContent("zero", "two", "three", "four"));
  assert.deepEqual(shown(log).map(([, , text]) => text), ["two", "three", "four"]);
  assert.equal(log.writes, 1);

  renderChatPreview(log, chatContent("two", "three", "four", "five"));
  assert.deepEqual(shown(log).map(([, , text]) => text), ["three", "four", "five"]);
  assert.equal(log.writes, 2);
});

test("an empty chat box leaves the preview as it is", () => {
  const log = mountPreview();

  renderChatPreview(log, chatContent());

  assert.equal(log.writes, 0);
});
