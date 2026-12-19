import test from "node:test";
import assert from "node:assert/strict";
import {
  CHATROOM_LIMIT_OPTIONS,
  normalizeChatRoomLimit,
  validateChatRoomCreate,
  formatChatRoomCount,
  attachChatRoomEnhancer,
} from "../client/win-chatroom.js";

test("CHATROOM_LIMIT_OPTIONS matches roBrowser limit choices in ascending order", () => {
  assert.deepEqual(CHATROOM_LIMIT_OPTIONS, [2, 4, 8, 12, 20]);
});

test("normalizeChatRoomLimit snaps to valid limit options or defaults to 20", () => {
  assert.equal(normalizeChatRoomLimit(8), 8);
  assert.equal(normalizeChatRoomLimit("12"), 12);
  assert.equal(normalizeChatRoomLimit(10), 12);
  assert.equal(normalizeChatRoomLimit(1), 2);
  assert.equal(normalizeChatRoomLimit(99), 20);
  assert.equal(normalizeChatRoomLimit("bad"), 20);
});

test("validateChatRoomCreate validates title and optional password", () => {
  assert.deepEqual(validateChatRoomCreate({ title: "  MVP Party  ", isPublic: true, password: "" }), {
    valid: true,
    title: "MVP Party",
    isPublic: true,
    password: "",
    error: "",
  });

  const emptyTitle = validateChatRoomCreate({ title: "   ", isPublic: true, password: "" });
  assert.equal(emptyTitle.valid, false);
  assert.match(emptyTitle.error, /title/i);

  const missingPw = validateChatRoomCreate({ title: "Private", isPublic: false, password: "" });
  assert.equal(missingPw.valid, false);
  assert.match(missingPw.error, /password/i);

  const validPw = validateChatRoomCreate({ title: "Private", isPublic: false, password: "secret" });
  assert.equal(validPw.valid, true);
  assert.equal(validPw.password, "secret");
});

test("formatChatRoomCount formats current and max member count", () => {
  assert.equal(formatChatRoomCount(3, 12), "3 / 12");
  assert.equal(formatChatRoomCount("", 20), "0 / 20");
  assert.equal(formatChatRoomCount(2, ""), "2 / 20");
});

test("the Send button's Enter leaves the shadow root, where the client listens for it", (t) => {
  const sent = [];
  const input = { value: "hello", dispatchEvent: (event) => sent.push(event), focus() {} };
  const row = { querySelector: () => null, appendChild() {} };
  const find = (s) => (s === ".send" ? row : s === "input.sendmsg" ? input : null);
  const root = { dataset: {}, querySelector: find, querySelectorAll: () => [] };
  globalThis.document = { createElement: () => ({}) };
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.KeyboardEvent = class extends Event {
    constructor(type, init) {
      super(type, init);
      this.key = init.key;
    }
  };
  t.after(() => {
    delete globalThis.document;
    delete globalThis.KeyboardEvent;
    delete globalThis.MutationObserver;
  });
  let click;
  attachChatRoomEnhancer(root, {}, (_target, type, fn) => {
    if (type === "click") click = fn;
  });

  click();

  assert.equal(sent[0].key, "Enter");
  assert.equal(sent[0].composed, true);
});
