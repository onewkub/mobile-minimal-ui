import { test } from "node:test";
import assert from "node:assert/strict";

import { ensureAppHook } from "../client/app-hook.js";
import { groundRing, mountWalkMarker } from "../client/walk-marker.js";

class Move { dest = [0, 0]; }
class Chat {}

function node() {
  const attributes = {};
  const classes = new Set();
  return {
    attributes,
    style: {},
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c) },
    setAttribute: (k, v) => { attributes[k] = v; },
    removeAttribute: (k) => { delete attributes[k]; },
  };
}

function setup() {
  const page = { now: 0, frames: [], sent: [], cleanups: [] };
  globalThis.performance = { now: () => page.now };
  globalThis.requestAnimationFrame = (fn) => page.frames.push(fn);
  globalThis.cancelAnimationFrame = () => { page.frames.length = 0; };
  const player = { position: [10, 10], action: 0, ACTION: { IDLE: 0, WALK: 1 } };
  const modules = {
    Session: { Entity: player, moveAction: null },
    MapRenderer: { currentMap: "prontera" },
    Network: { sendPacket: (p) => page.sent.push(p) },
    PACKET: { CZ: { REQUEST_MOVE: Move } },
  };
  const send = modules.Network.sendPacket;
  globalThis.window = { roAgent: { modules, project: (x, y) => ({ x, y }) } };
  const parts = { ".walk-ring": node() };
  const svg = { ...node(), querySelector: (s) => parts[s] };
  svg.setAttribute("hidden", "");
  const marker = mountWalkMarker({ api: { cleanup: (fn) => page.cleanups.push(fn) }, svg });
  const move = (x, y) => {
    const packet = new Move();
    packet.dest = [x, y];
    modules.Network.sendPacket(packet);
  };
  /** The next animation frame, `ms` later. */
  const tick = (ms) => {
    page.now += ms;
    page.frames.splice(0).forEach((fn) => fn());
  };
  const shown = () => !("hidden" in svg.attributes);
  return { page, modules, player, send, svg, parts, marker, move, tick, shown };
}

test("a tap that walks marks the requested cell until the character gets there", () => {
  const { page, player, svg, parts, marker, move, tick, shown } = setup();
  marker.press(() => move(14, 12));
  assert.equal(page.sent.length, 1);
  assert.equal(shown(), true);
  // Starts wide around the cell and closes in.
  assert.match(parts[".walk-ring"].attributes.d, /^M15 12L/);
  player.action = player.ACTION.WALK;
  tick(1000);
  assert.match(parts[".walk-ring"].attributes.d, /^M14\.5 12L/);
  assert.equal(svg.classList.contains("done"), false);

  player.position = [14, 12];
  tick(100);
  assert.equal(svg.classList.contains("done"), true);
  tick(300);
  assert.equal(shown(), false);
  assert.equal(page.frames.length, 0);
});

test("no marker for a tap that sends no walk, or only approaches a target", () => {
  const { modules, marker, move, shown } = setup();
  marker.press(() => modules.Network.sendPacket(new Chat()));
  assert.equal(shown(), false);
  marker.press(() => {
    modules.Session.moveAction = {};
    move(14, 12);
  });
  assert.equal(shown(), false);
});

test("the marker goes when the walk is refused, replaced or left behind on another map", () => {
  const stuck = setup();
  stuck.marker.press(() => stuck.move(14, 12));
  stuck.tick(800);
  stuck.tick(300);
  assert.equal(stuck.shown(), false);

  const replaced = setup();
  replaced.marker.press(() => replaced.move(14, 12));
  replaced.move(5, 5); // the joystick
  assert.equal(replaced.shown(), false);

  const warped = setup();
  warped.marker.press(() => warped.move(14, 12));
  warped.modules.MapRenderer.currentMap = "izlude";
  warped.tick(16);
  assert.equal(warped.shown(), false);
});

test("disposing hands sendPacket back", () => {
  const { page, modules, send, marker, move, shown } = setup();
  marker.press(() => move(14, 12));
  page.cleanups.forEach((fn) => fn());
  assert.equal(modules.Network.sendPacket, send);
  assert.equal(shown(), false);
});

test("a tap still goes through without the app's hook", () => {
  const { marker, shown } = setup();
  delete window.roAgent;
  let pressed = 0;
  marker.press(() => pressed++);
  assert.equal(pressed, 1);
  assert.equal(shown(), false);
});

test("a ring with a point off the projection draws nothing", () => {
  assert.equal(groundRing(() => null, [1, 1], 1), "");
});

test("the app's hook is asked for once, with one reload", () => {
  const storage = {};
  let reloads = 0;
  globalThis.window = {};
  globalThis.localStorage = { getItem: (k) => storage[k] ?? null, setItem: (k, v) => { storage[k] = String(v); } };
  globalThis.location = { reload: () => reloads++ };
  ensureAppHook();
  ensureAppHook(); // an app without the hook must not reload forever
  assert.equal(storage.roAgent, "1");
  assert.equal(reloads, 1);
});
