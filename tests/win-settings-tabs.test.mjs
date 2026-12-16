import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_GRAPHICS_STATE,
  DEFAULT_AUDIO_STATE,
  SHORTCUT_SUBTABS,
  readGraphicsState,
  applyGraphicsControl,
  readAudioState,
  applyAudioControl,
  extractShortcutGroups,
} from "../client/win-settings-tabs.js";

function makeInput(props = {}) {
  const listeners = new Map();
  return {
    type: "checkbox",
    value: "",
    checked: false,
    dispatched: [],
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    dispatchEvent(ev) {
      this.dispatched.push(ev.type);
      for (const fn of listeners.get(ev.type) || []) fn.call(this, ev);
      return true;
    },
    ...props,
  };
}

function makeFakeRoot(map) {
  return {
    querySelector(sel) {
      return map[sel] ?? null;
    },
  };
}

test("readGraphicsState returns defaults when native GraphicsOption root is absent", () => {
  const state = readGraphicsState(null);
  assert.deepEqual(state, DEFAULT_GRAPHICS_STATE);
});

test("readGraphicsState and applyGraphicsControl bridge native GraphicsOption controls", () => {
  const inputs = {
    ".details": makeInput({ type: "range", value: "85" }),
    ".fpslimit": makeInput({ type: "select-one", value: "60" }),
    ".fps": makeInput({ type: "checkbox", checked: true }),
    ".cursor-option": makeInput({ type: "checkbox", checked: false }),
    ".footprintmine": makeInput({ type: "checkbox", checked: true }),
    ".pixel-perfect": makeInput({ type: "checkbox", checked: true }),
    ".bloom": makeInput({ type: "checkbox", checked: true }),
    ".bloom-intensity": makeInput({ type: "range", value: "0.75" }),
    ".smoothlight": makeInput({ type: "select-one", value: "2" }),
    ".blur": makeInput({ type: "checkbox", checked: false }),
    ".casEnabled": makeInput({ type: "checkbox", checked: true }),
    ".fxaaEnabled": makeInput({ type: "checkbox", checked: false }),
    ".vibranceEnabled": makeInput({ type: "checkbox", checked: true }),
    ".cartoonEnabled": makeInput({ type: "checkbox", checked: false }),
    ".performanceMode": makeInput({ type: "checkbox", checked: false }),
    ".view-area": makeInput({ type: "range", value: "16" }),
    ".occluderFade": makeInput({ type: "select-one", value: "alpha" }),
    ".occluderFadeOpacity": makeInput({ type: "range", value: "0.35" }),
  };
  const root = makeFakeRoot(inputs);

  const state = readGraphicsState(root);
  assert.equal(state.details, 85);
  assert.equal(state.fpslimit, "60");
  assert.equal(state.fps, true);
  assert.equal(state.pixelPerfect, true);
  assert.equal(state.bloom, true);
  assert.equal(state.bloomIntensity, 0.75);
  assert.equal(state.smoothlight, "2");
  assert.equal(state.occluderFade, "alpha");
  assert.equal(state.occluderFadeOpacity, 0.35);

  const ok = applyGraphicsControl(root, "performanceMode", true);
  assert.equal(ok, true);
  assert.equal(inputs[".performanceMode"].checked, true);
  assert.deepEqual(inputs[".performanceMode"].dispatched, ["change"]);

  const okRange = applyGraphicsControl(root, "details", 70);
  assert.equal(okRange, true);
  assert.equal(inputs[".details"].value, "70");
  assert.deepEqual(inputs[".details"].dispatched, ["change"]);
});

test("readAudioState and applyAudioControl bridge native SoundOption controls", () => {
  assert.deepEqual(readAudioState(null), DEFAULT_AUDIO_STATE);

  const inputs = {
    ".bgm": makeInput({ type: "range", value: "65" }),
    ".bgm_state": makeInput({ type: "checkbox", checked: true }),
    ".sound": makeInput({ type: "range", value: "80" }),
    ".sound_state": makeInput({ type: "checkbox", checked: false }),
  };
  const root = makeFakeRoot(inputs);

  const state = readAudioState(root);
  assert.deepEqual(state, {
    bgm: 65,
    bgmEnabled: true,
    sfx: 80,
    sfxEnabled: false,
  });

  applyAudioControl(root, "bgm", 40);
  assert.equal(inputs[".bgm"].value, "40");
  assert.deepEqual(inputs[".bgm"].dispatched, ["change"]);

  applyAudioControl(root, "sfxEnabled", true);
  assert.equal(inputs[".sound_state"].checked, true);
  assert.deepEqual(inputs[".sound_state"].dispatched, ["change"]);
});

test("SHORTCUT_SUBTABS exposes Skill, UI, and Game categories", () => {
  assert.deepEqual(
    SHORTCUT_SUBTABS.map((t) => t.id),
    ["skill", "ui", "game"],
  );
});

test("extractShortcutGroups parses ShortCutOption tables into Skill, UI, and Game entries", () => {
  const makeCell = (text, button = null, changed = false) => ({
    textContent: text,
    dataset: button ? { button } : {},
    classList: { contains: (cls) => cls === "customize" ? Boolean(button) : cls === "changed" ? changed : false },
  });
  const makeTable = (rows) => ({
    querySelectorAll(sel) {
      if (sel === "tr") {
        return rows.map((cells) => ({
          querySelectorAll(csel) {
            return csel === "td" ? cells : [];
          },
        }));
      }
      return [];
    },
  });

  const root = makeFakeRoot({
    ".content.t_skillbar": makeTable([
      [makeCell("Skill bar 1-1"), makeCell("F1", "F1_1"), makeCell("Skill bar 2-1"), makeCell("1", "F2_1", true)],
    ]),
    ".content.t_ui": makeTable([
      [makeCell("Basic Info"), makeCell("ALT + V", "BasicInfo"), makeCell("Item Window"), makeCell("ALT + E", "Inventory")],
    ]),
    ".content.t_macro": makeTable([
      [makeCell("Macro 1"), makeCell("ALT + 1", "Macro1"), makeCell("Flag 1"), makeCell("N/A", "Flag1")],
    ]),
  });

  const groups = extractShortcutGroups(root);
  assert.deepEqual(groups.skill, [
    { label: "Skill bar 1-1", button: "F1_1", keyText: "F1", changed: false },
    { label: "Skill bar 2-1", button: "F2_1", keyText: "1", changed: true },
  ]);
  assert.deepEqual(groups.ui, [
    { label: "Basic Info", button: "BasicInfo", keyText: "ALT + V", changed: false },
    { label: "Item Window", button: "Inventory", keyText: "ALT + E", changed: false },
  ]);
  assert.deepEqual(groups.game, [
    { label: "Macro 1", button: "Macro1", keyText: "ALT + 1", changed: false },
    { label: "Flag 1", button: "Flag1", keyText: "N/A", changed: false },
  ]);
});

test("registerSettingsTabs triggers api.actions.perform('menu') when Escape is not yet mounted", async () => {
  const { registerSettingsTabs } = await import("../client/win-settings-tabs.js");
  const { escapeHtml } = await import("../client/win-helpers.js");
  assert.equal(escapeHtml('<a "test"> &'), "&lt;a &quot;test&quot;&gt; &amp;");

  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  globalThis.window = {};
  globalThis.document = {
    createElement: () => ({
      setAttribute() {},
      textContent: "",
    }),
  };

  try {
    const components = new Map();
    const actionsPerformed = [];
    let gfxClicked = false;
    const api = {
      actions: {
        perform(action) {
          actionsPerformed.push(action);
          if (action === "menu") {
            components.set("Escape", {
              root: {
                querySelector(sel) {
                  if (sel === ".graphics") {
                    return { click() { gfxClicked = true; } };
                  }
                  return null;
                },
              },
            });
          }
        },
      },
    };
    const tabs = new Map();
    const paneStub = { innerHTML: "", querySelector: () => null };
    const settingsHub = {
      shadowRoot: {
        querySelector: () => null,
        appendChild() {},
      },
      registerTab(id, hooks) {
        tabs.set(id, hooks);
        hooks.render?.(paneStub);
      },
      isOpen: () => true,
      getActiveTab: () => "graphics",
    };

    const controller = registerSettingsTabs({
      api,
      settingsHub,
      listen: () => {},
      components,
    });

    tabs.get("graphics").onSync();
    assert.deepEqual(actionsPerformed, ["menu"]);
    assert.equal(controller.isInternalTrigger(), true);

    await new Promise((r) => setTimeout(r, 60));
    assert.equal(gfxClicked, true);
    assert.equal(controller.isInternalTrigger(), false);
  } finally {
    globalThis.document = originalDocument;
    globalThis.window = originalWindow;
  }
});
