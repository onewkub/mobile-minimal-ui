import test from "node:test";
import assert from "node:assert/strict";
import { MENU_TILES, triggerMenuTile } from "../client/win-menu.js";

test("MENU_TILES includes the 10 expected secondary/system tiles and excludes top-bar HUD windows", () => {
  const labels = MENU_TILES.map((t) => t.label);
  assert.equal(MENU_TILES.length, 10);
  for (const forbidden of ["Inventory", "Equipment", "Skills", "Quests", "Bag"]) {
    assert.ok(!labels.includes(forbidden), `Should not duplicate top-bar HUD button: ${forbidden}`);
  }
  assert.ok(labels.includes("Stats"));
  assert.ok(labels.includes("World Map"));
  assert.ok(labels.includes("Party & Friends"));
  assert.ok(labels.includes("Guild"));
  assert.ok(labels.includes("Chat"));
  assert.ok(labels.includes("Emoticons"));
  assert.ok(labels.includes("Achievements"));
  assert.ok(labels.includes("Chat Room"));
  assert.ok(labels.includes("Target"));
  const settingsTile = MENU_TILES.find((t) => t.id === "settings");
  assert.ok(settingsTile?.highlight, "Settings Hub tile should be highlighted full-width");
});

test("triggerMenuTile opens Party & Friends via api.actions.perform and falls back if unavailable", () => {
  const calls = [];
  const tile = MENU_TILES.find((t) => t.id === "social");
  const okApi = {
    actions: {
      perform(name, value) {
        calls.push([name, value]);
        return true;
      },
    },
  };
  triggerMenuTile(tile, { api: okApi, components: new Map() });
  assert.deepEqual(calls, [["window", { name: "PartyFriends", open: true }]]);

  const altCalls = [];
  const failApi = { actions: { perform: () => false } };
  triggerMenuTile(tile, {
    api: failApi,
    components: new Map(),
    dispatchAltKey: (k) => altCalls.push(k.key),
  });
  assert.deepEqual(altCalls, ["h"]);
});

test("triggerMenuTile routes Stats, World Map, Chat, Target, Settings Hub, and secondary windows", () => {
  const calls = [];
  const altCalls = [];
  let chatOpened = false;
  let focused = false;
  const chatHost = { dataset: {} };
  const components = new Map([
    [
      "ChatBox",
      {
        name: "ChatBox",
        host: chatHost,
        root: { querySelector: () => ({ focus: () => { focused = true; } }) },
      },
    ],
  ]);
  const api = {
    actions: {
      perform(name, value) {
        calls.push([name, value]);
        return value?.name === "WinStats" || value?.name === "WorldMap" || name === "target" || name === "menu";
      },
    },
  };

  triggerMenuTile(MENU_TILES.find((t) => t.id === "stats"), { api, components });
  triggerMenuTile(MENU_TILES.find((t) => t.id === "worldmap"), { api, components });
  triggerMenuTile(MENU_TILES.find((t) => t.id === "target"), { api, components });
  triggerMenuTile(MENU_TILES.find((t) => t.id === "settings"), { api, components });
  triggerMenuTile(MENU_TILES.find((t) => t.id === "chat"), {
    api,
    components,
    onChatOpen: () => { chatOpened = true; },
  });
  triggerMenuTile(MENU_TILES.find((t) => t.id === "guild"), {
    api,
    components,
    dispatchAltKey: (k) => altCalls.push(k.key),
  });

  assert.deepEqual(calls.slice(0, 5), [
    ["window", { name: "Equipment", open: true }],
    ["window", { name: "WinStats", open: true }],
    ["window", { name: "WorldMap", open: true }],
    ["target", undefined],
    ["menu", undefined],
  ]);
  assert.equal(chatHost.dataset.roChatOpen, "true");
  assert.equal(focused, true);
  assert.equal(chatOpened, true);
  assert.deepEqual(altCalls, ["g"]);
});
