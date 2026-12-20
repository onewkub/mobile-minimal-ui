// A Window taken off the page keeps its text. A Theme switch meanwhile cannot read its colors,
// so they are read again when the client puts the Window back.
import test from "node:test";
import assert from "node:assert/strict";
import { applyTheme } from "../client/theme.js";
import { createWindowStyler } from "../client/windows.js";

/** A Window whose element reads no computed color while it is off the page, as in a browser. */
function fakeWindow(color) {
  const attributes = new Map();
  const style = { value: color, priority: "" };
  const line = {
    children: [],
    style: {
      getPropertyValue: () => style.value,
      getPropertyPriority: () => style.priority,
      setProperty: (_name, value, priority = "") => Object.assign(style, { value, priority }),
      removeProperty: () => Object.assign(style, { value: "", priority: "" }),
    },
    getAttribute: (name) => (name === "style" ? style.value || null : attributes.get(name) ?? null),
    setAttribute: (name, value) => attributes.set(name, String(value)),
    removeAttribute: (name) => attributes.delete(name),
  };
  const page = { attached: true };
  globalThis.document = {
    documentElement: { style: { setProperty() {} } },
    createElement: () => ({ dataset: {}, remove() {} }),
  };
  globalThis.getComputedStyle = () => ({ color: page.attached ? style.value : "" });
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  };
  const root = {
    querySelector: () => null,
    querySelectorAll: (selector) => (selector.startsWith("span") ? [line] : []),
    appendChild() {},
  };
  return { comp: { name: "SkillDescription", root }, page, color: () => style.value };
}

test.afterEach(() => {
  delete globalThis.document;
  delete globalThis.getComputedStyle;
  delete globalThis.MutationObserver;
});

test("server text in a Window that was away during a switch to Dark is lightened when it returns", () => {
  const { comp, page, color } = fakeWindow("rgb(160, 0, 0)");
  const styleComponent = createWindowStyler({ api: { cleanup() {} }, listen() {}, icons: {}, components: new Map() });
  applyTheme("light");
  styleComponent(comp);

  page.attached = false;
  applyTheme("dark");
  page.attached = true;
  styleComponent(comp); // the client appends the same Window again

  assert.equal(color(), "rgb(215, 148, 148)");
});
