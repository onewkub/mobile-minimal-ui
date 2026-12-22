import { test } from "node:test";
import assert from "node:assert/strict";

import { mountShopSigns } from "../client/shop-signs.js";

class Room {
  constructor(host) {
    this.node = { ui: [host] };
    this.widths = [];
  }
  render() {
    this.widths.push(this.node.ui[0].clientWidth);
  }
}

function fakeHost(width) {
  const host = { width, reads: 0 };
  Object.defineProperty(host, "clientWidth", { configurable: true, get: () => (host.reads++, host.width) });
  return host;
}

function mount(t, entities) {
  const original = Room.prototype.render;
  globalThis.window = {
    roAgent: { modules: { EntityManager: { forEach: (fn) => entities.every((e) => fn(e) !== false) } } },
  };
  const cleanups = [];
  const signs = mountShopSigns({ api: { cleanup: (fn) => cleanups.push(fn) } });
  const unmount = () => cleanups.forEach((fn) => fn());
  t.after(() => {
    unmount();
    Room.prototype.render = original;
    delete globalThis.window;
  });
  return { signs, unmount, original };
}

test("a sign's width is read from the page once, however often it is placed", (t) => {
  const host = fakeHost(140);
  const room = new Room(host);
  mount(t, [{ room }]).signs.find();

  room.render();
  room.render();
  room.render();

  assert.equal(host.reads, 1);
  assert.deepEqual(room.widths, [140, 140, 140]);
});

test("a hidden sign is asked again until it has a width", (t) => {
  const host = fakeHost(0);
  const room = new Room(host);
  mount(t, [{ room }]).signs.find();

  room.render();
  host.width = 140;
  room.render();
  room.render();

  assert.deepEqual(room.widths, [0, 140, 140]);
});

test("waits for an actor, and puts the client's render back on cleanup", (t) => {
  const entities = [];
  const { signs, unmount, original } = mount(t, entities);

  signs.find();
  assert.equal(Room.prototype.render, original);

  entities.push({ room: new Room(fakeHost(140)) });
  signs.find();
  assert.notEqual(Room.prototype.render, original);

  unmount();
  assert.equal(Room.prototype.render, original);
});

test("each sign is given the Theme's style once, and loses it when the mod is unloaded", (t) => {
  const added = [];
  const root = {
    appendChild(style) {
      added.push(style);
      style.remove = () => added.splice(added.indexOf(style), 1);
    },
  };
  globalThis.document = { createElement: () => ({}) };
  const handlers = {};
  const cleanups = [];
  t.after(() => {
    cleanups.forEach((fn) => fn());
    delete globalThis.document;
  });
  mountShopSigns({
    api: {
      cleanup: (fn) => cleanups.push(fn),
      on: (event, fn) => ((handlers[event] = fn), () => delete handlers[event]),
    },
  });

  handlers["ui:append"]({ name: "Inventory", root: {} });
  handlers["ui:append"]({ name: "EntityRoom", root });
  handlers["ui:append"]({ name: "EntityRoom", root });
  assert.equal(added.length, 1);
  assert.match(added[0].textContent, /var\(--moba-c-window-base\)/);
  assert.match(added[0].textContent, /\.overlay \{ display: none !important; \}/);

  cleanups.forEach((fn) => fn());
  assert.equal(added.length, 0);
});
