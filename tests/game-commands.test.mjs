import test from "node:test";
import assert from "node:assert/strict";

import { GAME_TOGGLE_SECTIONS, auraCommand, readAura, readToggle } from "../client/game-commands.js";
import { createPingProbe, readFps } from "../client/perf-readout.js";

const storageOf = (values) => ({ getItem: (key) => (key in values ? JSON.stringify(values[key]) : null) });

test("auraCommand reaches the wanted state with the client's two swaps", () => {
  // What the client does with each command.
  const run = { aura: (s) => (s > 1 ? 1 : 2), aura2: (s) => (s ? 0 : 1) };
  for (const from of [0, 1, 2]) {
    for (const to of [0, 1, 2]) {
      const command = auraCommand(from, to);
      assert.equal(command ? run[command](from) : from, to, `${from} to ${to}`);
    }
  }
});

test("game settings read the client's saved preferences and fall back to its defaults", () => {
  const [effect] = GAME_TOGGLE_SECTIONS[0].items;
  assert.equal(readToggle(effect, storageOf({})), true);
  assert.equal(readToggle(effect, storageOf({ Map: { effect: false } })), false);
  assert.equal(readAura(storageOf({})), 1);
  assert.equal(readAura(storageOf({ Map: { aura: 0 } })), 0);
  assert.equal(readAura({ getItem: () => "not json" }), 1);
});

test("readFps rounds the client's counter and reports nothing before it has one", () => {
  const counter = (textContent) => new Map([["FPS", { root: { querySelector: () => ({ textContent }) } }]]);
  assert.equal(readFps(counter("59.6")), 60);
  assert.equal(readFps(counter("")), null);
  assert.equal(readFps(new Map()), null);
});

test("the ping probe times one request at a time and waits between them", async () => {
  let time = 0;
  let calls = 0;
  const probe = createPingProbe({
    now: () => time,
    fetch: async () => {
      calls += 1;
      time += 42;
    },
  });
  assert.equal(probe.poll(), null);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(probe.poll(), 42);
  assert.equal(calls, 1);
  time += 3000;
  probe.poll();
  assert.equal(calls, 2);
});
