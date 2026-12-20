import test from "node:test";
import assert from "node:assert/strict";
import { attachEmoticonsEnhancer, createEmoticonPickerState, openEmoticonPicker } from "../client/win-emoticons.js";
import { triggerChatEmoticons } from "../client/win-chat.js";

test("createEmoticonPickerState defaults to auto-close and stays open when pinned", () => {
  const state = createEmoticonPickerState();
  assert.equal(state.isPinned(), false);
  assert.equal(state.getPinLabel(), "📌 Auto-Close");
  assert.deepEqual(state.onEmoticonSelected(), { shouldClose: true });

  assert.equal(state.togglePin(), true);
  assert.equal(state.isPinned(), true);
  assert.equal(state.getPinLabel(), "📌 Pinned");
  assert.deepEqual(state.onEmoticonSelected(), { shouldClose: false });

  assert.equal(state.togglePin(), false);
  assert.equal(state.isPinned(), false);
  assert.deepEqual(state.onEmoticonSelected(), { shouldClose: true });
});

test("openEmoticonPicker routes via api.actions.perform, BasicInfo button, or Alt+L fallback", () => {
  const perfCalls = [];
  const okApi = {
    actions: {
      perform(name, value) {
        perfCalls.push([name, value]);
        return true;
      },
    },
  };
  assert.equal(openEmoticonPicker({ api: okApi, components: new Map() }), true);
  assert.deepEqual(perfCalls, [["window", { name: "Emoticons", open: true }]]);

  let basicClicked = false;
  const failApi = { actions: { perform: () => false } };
  const componentsWithBasic = new Map([
    [
      "BasicInfo",
      {
        name: "BasicInfo",
        root: {
          querySelector(sel) {
            return sel.includes(".emotion") ? { click: () => { basicClicked = true; } } : null;
          },
        },
      },
    ],
  ]);
  assert.equal(openEmoticonPicker({ api: failApi, components: componentsWithBasic }), true);
  assert.equal(basicClicked, true);

  const altCalls = [];
  assert.equal(
    openEmoticonPicker({
      api: failApi,
      components: new Map(),
      dispatchAltKey: (k) => altCalls.push(k),
    }),
    true,
  );
  assert.deepEqual(altCalls, [{ key: "l", code: "KeyL", keyCode: 76 }]);
});

test("triggerChatEmoticons routes Expanded Chat quick-emoticon trigger to openEmoticonPicker", () => {
  const altCalls = [];
  const ok = triggerChatEmoticons({
    api: { actions: { perform: () => false } },
    components: new Map(),
    dispatchAltKey: (k) => altCalls.push(k.key),
  });
  assert.equal(ok, true);
  assert.deepEqual(altCalls, ["l"]);
});

test("the close button shows a cross in place of the client's word, which spills out of it", () => {
  const closeBtn = { textContent: "Close" };
  const emoticonsEl = { dataset: {}, querySelector: (selector) => (selector === ".titlebar .close" ? closeBtn : null) };
  const root = { querySelector: () => emoticonsEl };

  attachEmoticonsEnhancer({ root, listen() {} });

  assert.equal(closeBtn.textContent, "✕");
});
