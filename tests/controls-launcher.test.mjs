import test from "node:test";
import assert from "node:assert/strict";
import { patchMobileUiHost } from "../client/windows.js";

// Just enough of a shadow root: it remembers the styles appended to it.
function fakeShadowRoot() {
  const styles = [];
  return {
    styles,
    appendChild: (node) => styles.push(node),
    querySelector: (selector) => (selector === "style[data-moba-minimal]" ? styles[0] || null : null),
  };
}

test("hides the wasd-movement Controls button when that mod mounts after the HUD", () => {
  const hosts = { "ragnarok-mobile": { shadowRoot: fakeShadowRoot() } };
  globalThis.document = {
    getElementById: (id) => hosts[id] || null,
    createElement: () => ({ dataset: {}, remove() {} }),
  };
  const api = { cleanup() {} };

  // Not done while the button does not exist yet, so the HUD tick asks again.
  assert.equal(patchMobileUiHost(api, {}, null), false);

  const controls = fakeShadowRoot();
  hosts["ragnarok-controls"] = { shadowRoot: controls };
  assert.equal(patchMobileUiHost(api, {}, null), true);

  assert.equal(controls.styles.length, 1);
  assert.match(controls.styles[0].textContent, /#open \{ display: none !important; \}/);
  assert.equal(hosts["ragnarok-mobile"].shadowRoot.styles.length, 1);
  delete globalThis.document;
});
