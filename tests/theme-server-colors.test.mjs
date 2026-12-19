// Colored text from the game server: original colors on Light, lightened on Dark.
import test from "node:test";
import assert from "node:assert/strict";
import { applyTheme } from "../client/theme.js";
import { watchServerTextColors } from "../client/win-helpers.js";

const DARK_TEXT = "rgb(241, 245, 249)";

function fakeElement(color = "") {
  const attributes = new Map();
  const style = { value: color, priority: "" };
  return {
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
    color: () => style.value,
  };
}

/** A Window's shadow root, with the browser globals the color adjustment reads. */
function fakeWindow(...elements) {
  const observers = [];
  globalThis.document = { documentElement: { style: { setProperty() {} } } };
  globalThis.getComputedStyle = (el) => ({ color: el.color() || DARK_TEXT });
  globalThis.MutationObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      observers.push(this);
    }
    disconnect() {
      observers.splice(observers.indexOf(this), 1);
    }
  };
  return {
    root: { querySelectorAll: () => elements },
    mutate: () => observers.forEach((observer) => observer.callback()),
  };
}

test.afterEach(() => {
  delete globalThis.document;
  delete globalThis.getComputedStyle;
  delete globalThis.MutationObserver;
});

test("on Light, server text keeps its original colors", () => {
  const red = fakeElement("rgb(160, 0, 0)");
  const black = fakeElement("rgb(0, 0, 0)");
  const { root, mutate } = fakeWindow(red, black);
  applyTheme("light");

  const stop = watchServerTextColors(root);
  mutate();

  assert.equal(red.color(), "rgb(160, 0, 0)");
  assert.equal(black.color(), "rgb(0, 0, 0)");
  stop();
});

test("on Dark, dark server text is lightened", () => {
  const red = fakeElement("rgb(160, 0, 0)");
  const black = fakeElement("rgb(0, 0, 0)");
  const { root } = fakeWindow(red, black);
  applyTheme("dark");

  const stop = watchServerTextColors(root);

  assert.equal(red.color(), "rgb(215, 148, 148)");
  assert.equal(black.color(), "var(--moba-c-text)");
  stop();
});

test("switching Theme repaints an open Window both ways", () => {
  const red = fakeElement("rgb(160, 0, 0)");
  const { root } = fakeWindow(red);
  applyTheme("dark");
  const stop = watchServerTextColors(root);

  applyTheme("light");
  assert.equal(red.color(), "rgb(160, 0, 0)");

  applyTheme("dark");
  assert.equal(red.color(), "rgb(215, 148, 148)");
  stop();
});

test("new text in an open Window follows the Theme and survives a switch", () => {
  const elements = [];
  const { root, mutate } = fakeWindow();
  root.querySelectorAll = () => elements;
  applyTheme("dark");
  const stop = watchServerTextColors(root);

  elements.push(fakeElement("rgb(0, 0, 160)"));
  mutate();
  mutate();
  assert.equal(elements[0].color(), "rgb(148, 148, 215)", "lightened once, not once per mutation");

  applyTheme("light");
  assert.equal(elements[0].color(), "rgb(0, 0, 160)");
  stop();
});

test("a color the game changes after the adjustment is the new original", () => {
  const line = fakeElement("rgb(160, 0, 0)");
  const { root, mutate } = fakeWindow(line);
  applyTheme("dark");
  const stop = watchServerTextColors(root);

  line.style.setProperty("color", "rgb(0, 100, 0)");
  mutate();
  applyTheme("light");

  assert.equal(line.color(), "rgb(0, 100, 0)");
  stop();
});

test("a closed Window is no longer repainted", () => {
  const red = fakeElement("rgb(160, 0, 0)");
  const { root } = fakeWindow(red);
  applyTheme("light");
  watchServerTextColors(root)();

  applyTheme("dark");
  assert.equal(red.color(), "rgb(160, 0, 0)");
});
