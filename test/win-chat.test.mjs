import test from "node:test";
import assert from "node:assert/strict";

import {
  CHAT_FILTER_TABS,
  CHAT_SEND_CHANNELS,
  classifyChatMessage,
  matchesChatFilter,
  pickChatLog,
  matchChannelOptionText,
  isContextMenuSuppressed,
} from "../client/win-chat.js";

test("CHAT_FILTER_TABS and CHAT_SEND_CHANNELS match Ticket #18 spec", () => {
  assert.deepEqual(CHAT_FILTER_TABS, ["All", "Party", "Guild", "Battle", "Whisper"]);
  assert.deepEqual(CHAT_SEND_CHANNELS, ["All", "Party", "Guild", "Clan"]);
});

test("classifyChatMessage classifies party, guild, battle, whisper, system, and public messages", () => {
  assert.equal(classifyChatMessage({ text: "[Party] Aria_HP: Ready for Glast Heim?" }), "party");
  assert.equal(classifyChatMessage({ className: "chat-msg party", text: "Buffs up!" }), "party");
  assert.equal(classifyChatMessage({ text: "[Guild] GuildMaster: WoE prep starts at 20:00" }), "guild");
  assert.equal(classifyChatMessage({ className: "guild", text: "Hello guild" }), "guild");
  assert.equal(classifyChatMessage({ text: "From Alice: meet at Prontera" }), "whisper");
  assert.equal(classifyChatMessage({ text: "To Bob: omw" }), "whisper");
  assert.equal(classifyChatMessage({ text: "[Whisper] Alice: hi" }), "whisper");
  assert.equal(classifyChatMessage({ text: "[Battle] You dealt 1,240 damage to Poring." }), "battle");
  assert.equal(classifyChatMessage({ text: "You gained 450 Base Exp and 210 Job Exp." }), "battle");
  assert.equal(classifyChatMessage({ text: "[System] Online 5 minutes reward" }), "system");
  assert.equal(classifyChatMessage({ text: "[Public] Leonard: Testing tablet chat!" }), "public");
});

test("matchesChatFilter filters messages according to active tab", () => {
  for (const ch of ["party", "guild", "battle", "whisper", "system", "public"]) {
    assert.equal(matchesChatFilter(ch, "All"), true);
  }
  assert.equal(matchesChatFilter("party", "Party"), true);
  assert.equal(matchesChatFilter("guild", "Party"), false);
  assert.equal(matchesChatFilter("guild", "Guild"), true);
  assert.equal(matchesChatFilter("battle", "Battle"), true);
  assert.equal(matchesChatFilter("public", "Battle"), false);
  assert.equal(matchesChatFilter("whisper", "Whisper"), true);
  assert.equal(matchesChatFilter("party", "Whisper"), false);
});

test("pickChatLog reads the Battle log for the Battle filter and the active log otherwise", () => {
  const log = (content, active) => ({ dataset: { content }, classList: { contains: () => active } });
  const logs = [log("0", true), log("1", false)];
  assert.equal(pickChatLog(logs, "All"), logs[0]);
  assert.equal(pickChatLog(logs, "Party"), logs[0]);
  assert.equal(pickChatLog(logs, "Battle"), logs[1]);
  assert.equal(pickChatLog([logs[0]], "Battle"), logs[0]);
  assert.equal(pickChatLog([], "All"), null);
});

test("matchChannelOptionText maps native ContextMenu labels to canonical channels", () => {
  assert.equal(matchChannelOptionText("Send to All"), "All");
  assert.equal(matchChannelOptionText("Public"), "All");
  assert.equal(matchChannelOptionText("To: Party"), "Party");
  assert.equal(matchChannelOptionText("Send to Guild"), "Guild");
  assert.equal(matchChannelOptionText("Clan"), "Clan");
  assert.equal(matchChannelOptionText("Unknown option"), null);
});

test("isContextMenuSuppressed defaults to false", () => {
  assert.equal(isContextMenuSuppressed(), false);
});
