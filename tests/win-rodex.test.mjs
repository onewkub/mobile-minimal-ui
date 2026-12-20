import test from "node:test";
import assert from "node:assert/strict";

import {
  RODEX_FILTER_TABS,
  RODEX_QUICK_ZENY,
  filterRodexMails,
  summarizeRodexAttachments,
  clampRodexZeny,
  validateRodexCompose,
  mailSubject,
} from "../client/win-rodex.js";

test("RODEX_FILTER_TABS exposes All, Unread, and Attachments filters", () => {
  assert.deepEqual(
    RODEX_FILTER_TABS.map((t) => t.id),
    ["all", "unread", "attach"],
  );
  assert.deepEqual(RODEX_QUICK_ZENY, [10_000, 100_000, 1_000_000]);
});

test("filterRodexMails filters by unread, unclaimed attachments, and search query", () => {
  const mails = [
    { id: 1, title: "Glast Heim Loot", sender: "Aria_HP", unread: true, hasItems: true, hasZeny: true, zeny: 250000, claimed: false },
    { id: 2, title: "Daily Bonus", sender: "System", unread: false, hasItems: true, hasZeny: false, zeny: 0, claimed: true },
    { id: 3, title: "Party Invite", sender: "Kafra", unread: true, hasItems: false, hasZeny: false, zeny: 0, claimed: false },
    { id: 4, title: "Zeny Refund", sender: "Merchant", unread: false, hasItems: false, hasZeny: true, zeny: 50000, claimed: false },
  ];

  assert.deepEqual(filterRodexMails(mails, "all").map((m) => m.id), [1, 2, 3, 4]);
  assert.deepEqual(filterRodexMails(mails, "unread").map((m) => m.id), [1, 3]);
  assert.deepEqual(filterRodexMails(mails, "attach").map((m) => m.id), [1, 4]);
  assert.deepEqual(filterRodexMails(mails, "all", "aria").map((m) => m.id), [1]);
  assert.deepEqual(filterRodexMails(mails, "attach", "refund").map((m) => m.id), [4]);
});

test("summarizeRodexAttachments computes claimable state and summary", () => {
  const unclaimed = summarizeRodexAttachments({
    items: [{ name: "Elunium", count: 4 }],
    zeny: 250000,
    claimed: false,
  });
  assert.equal(unclaimed.hasItems, true);
  assert.equal(unclaimed.hasZeny, true);
  assert.equal(unclaimed.itemCount, 1);
  assert.equal(unclaimed.zenyAmount, 250000);
  assert.equal(unclaimed.canClaim, true);

  const claimed = summarizeRodexAttachments({
    items: [{ name: "Elunium", count: 4 }],
    zeny: 250000,
    claimed: true,
  });
  assert.equal(claimed.canClaim, false);

  const empty = summarizeRodexAttachments({ items: [], zeny: 0, claimed: false });
  assert.equal(empty.hasItems, false);
  assert.equal(empty.hasZeny, false);
  assert.equal(empty.canClaim, false);
});

test("clampRodexZeny normalizes string/negative/overflow values", () => {
  assert.equal(clampRodexZeny("250,000", 1_000_000), 250_000);
  assert.equal(clampRodexZeny(-500, 1_000_000), 0);
  assert.equal(clampRodexZeny(2_000_000, 500_000), 500_000);
  assert.equal(clampRodexZeny("abc", 500_000), 0);
});

test("validateRodexCompose requires recipient, subject, and affordable Zeny", () => {
  assert.deepEqual(
    validateRodexCompose({ recipient: "", subject: "", body: "Hi", zeny: 0, maxZeny: 1000 }),
    { valid: false, errors: ["Recipient is required", "Subject is required"] },
  );
  assert.deepEqual(
    validateRodexCompose({ recipient: "Aria_HP", subject: "Loot", body: "Enjoy", zeny: 5000, maxZeny: 1000 }),
    { valid: false, errors: ["Insufficient Zeny"] },
  );
  assert.deepEqual(
    validateRodexCompose({ recipient: "Aria_HP", subject: "Loot", body: "Enjoy", zeny: 500, maxZeny: 1000 }),
    { valid: true, errors: [] },
  );
});

test("mailSubject drops the client's screen-reader label", () => {
  const titleEl = {
    childNodes: [
      { nodeType: 1, textContent: "Read mail" },
      { nodeType: 3, textContent: "Test mail" },
    ],
  };
  assert.equal(mailSubject(titleEl), "Test mail");
  assert.equal(mailSubject(null), "");
});
