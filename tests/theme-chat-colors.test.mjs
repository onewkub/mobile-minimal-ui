// Chat message colors are chosen for a dark background: darkened on Light, untouched on Dark.
import test from "node:test";
import assert from "node:assert/strict";
import { applyTheme } from "../client/theme.js";
import { watchChatColors } from "../client/win-helpers.js";
import { attachChatRoomEnhancer } from "../client/win-chatroom.js";

function fakeElement(color) {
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

/** A chat log's shadow root, with the browser globals the color adjustment reads. */
function fakeChat(lines) {
  const observers = [];
  globalThis.document = { documentElement: { style: { setProperty() {} } } };
  globalThis.getComputedStyle = (el) => ({ color: el.color() });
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
    root: { querySelectorAll: () => lines },
    mutate: () => observers.forEach((observer) => observer.callback()),
  };
}

test.afterEach(() => {
  delete globalThis.document;
  delete globalThis.getComputedStyle;
  delete globalThis.MutationObserver;
});

const rgb = (color) => color.match(/\d+/g).map(Number);

// The body text token stands in for near-white lines; the theme tests hold it to 4.5:1.
const BODY_TEXT = "var(--moba-c-text)";

/** WCAG contrast against white, the Light chat log. */
function contrastOnWhite(color) {
  if (color === BODY_TEXT) return Infinity;
  const [r, g, b] = rgb(color).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

// The game client's channel colors.
const CHANNELS = {
  public: "rgb(255, 255, 255)",
  self: "rgb(0, 255, 0)",
  party: "rgb(200, 200, 255)",
  guild: "rgb(180, 255, 180)",
  whisper: "rgb(255, 255, 0)",
  system: "rgb(255, 255, 99)",
  info: "rgb(0, 255, 255)",
  error: "rgb(255, 0, 0)",
};

test("on Light every chat channel color is readable", () => {
  const lines = Object.values(CHANNELS).map(fakeElement);
  const { root } = fakeChat(lines);
  applyTheme("light");

  const stop = watchChatColors(root);

  for (const [i, channel] of Object.keys(CHANNELS).entries()) {
    assert.ok(contrastOnWhite(lines[i].color()) >= 4.5, `${channel}: ${lines[i].color()}`);
  }
  stop();
});

test("on Light the white and gray lines read like other body text", () => {
  const lines = ["rgb(255, 255, 255)", "rgb(248, 250, 252)", "rgb(203, 213, 225)"].map(fakeElement);
  const { root } = fakeChat(lines);
  applyTheme("light");

  const stop = watchChatColors(root);

  assert.deepEqual(lines.map((line) => line.color()), [BODY_TEXT, BODY_TEXT, BODY_TEXT]);
  stop();
});

test("on Light a darkened channel color keeps its hue", () => {
  const guild = fakeElement(CHANNELS.guild);
  const party = fakeElement(CHANNELS.party);
  const { root } = fakeChat([guild, party]);
  applyTheme("light");

  const stop = watchChatColors(root);

  const [r, g, b] = rgb(guild.color());
  // The pale originals are 75 and 55 apart; darkening must not wash that out.
  assert.ok(g - r >= 75 && g - b >= 75, `guild stays green: ${guild.color()}`);
  const [pr, pg, pb] = rgb(party.color());
  assert.ok(pb - pr >= 55 && pb - pg >= 55, `party stays blue: ${party.color()}`);
  stop();
});

test("on Light a line that is already readable is left alone", () => {
  const line = fakeElement("rgb(160, 0, 0)");
  const { root } = fakeChat([line]);
  applyTheme("light");

  const stop = watchChatColors(root);

  assert.equal(line.color(), "rgb(160, 0, 0)");
  stop();
});

test("Dark shows chat in the game's colors, and switching Theme repaints open chat", () => {
  const line = fakeElement(CHANNELS.whisper);
  const { root } = fakeChat([line]);
  applyTheme("dark");
  const stop = watchChatColors(root);
  assert.equal(line.color(), CHANNELS.whisper);

  applyTheme("light");
  assert.ok(contrastOnWhite(line.color()) >= 4.5, line.color());

  applyTheme("dark");
  assert.equal(line.color(), CHANNELS.whisper);
  stop();
});

test("a new chat line is adjusted once, as it arrives", () => {
  const lines = [];
  const { root, mutate } = fakeChat(lines);
  applyTheme("light");
  const stop = watchChatColors(root);

  lines.push(fakeElement(CHANNELS.public));
  mutate();
  const darkened = lines[0].color();
  mutate();

  assert.ok(contrastOnWhite(darkened) >= 4.5, darkened);
  assert.equal(lines[0].color(), darkened);
  stop();
});

test("an open Chat Room shows its messages in readable colors, until it is closed", () => {
  const line = fakeElement(CHANNELS.system);
  const { root } = fakeChat([line]);
  root.querySelector = () => null;
  applyTheme("light");
  const cleanups = [];

  attachChatRoomEnhancer(root, { cleanup: (fn) => cleanups.push(fn) }, () => {});
  assert.ok(contrastOnWhite(line.color()) >= 4.5, line.color());

  cleanups.forEach((fn) => fn());
  applyTheme("dark");
  assert.notEqual(line.color(), CHANNELS.system, "a closed Window is not repainted");
});

test("on Light a line with no color of its own keeps following the Theme text", () => {
  const line = fakeElement("");
  const { root } = fakeChat([line]);
  // Before the Window's stylesheet is in, the line still inherits a pale page default.
  globalThis.getComputedStyle = () => ({ color: "rgb(248, 250, 252)" });
  applyTheme("light");

  const stop = watchChatColors(root);

  assert.equal(line.color(), "");
  stop();
});
