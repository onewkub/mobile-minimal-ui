import { buildOffStateCss } from "./theme.js";
import { escapeHtml, besideInventoryCss } from "./win-helpers.js";
import { arrangeWindows } from "./window-arrangement.js";
import { phoneOnly } from "./phone-layout.js";

const MAIL_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237dd3fc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2' y='4' width='20' height='16' rx='2'/%3E%3Cpath d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/%3E%3C/svg%3E")`;
const SEARCH_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E")`;

export const RODEX_FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "attach", label: "Attachments" },
];

export const RODEX_QUICK_ZENY = [10_000, 100_000, 1_000_000];

export function filterRodexMails(mails, filterId = "all", query = "") {
  if (!Array.isArray(mails)) return [];
  const q = String(query || "").trim().toLowerCase();
  return mails.filter((mail) => {
    if (!mail) return false;
    if (filterId === "unread" && !mail.unread) return false;
    if (filterId === "attach") {
      const att = summarizeRodexAttachments(mail);
      if (!att.canClaim) return false;
    }
    if (q) {
      const hay = `${mail.title || ""} ${mail.sender || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function summarizeRodexAttachments(mail) {
  if (!mail) {
    return { hasItems: false, hasZeny: false, zenyAmount: 0, itemCount: 0, canClaim: false, label: "No attachments" };
  }
  const items = Array.isArray(mail.items) ? mail.items : [];
  const itemCount = items.length;
  const hasItems = Boolean(mail.hasItems || itemCount > 0);
  const zenyAmount = Math.max(0, Math.floor(Number(mail.zeny) || 0));
  const hasZeny = Boolean(mail.hasZeny || zenyAmount > 0);
  const claimed = Boolean(mail.claimed);
  const canClaim = !claimed && (hasItems || hasZeny);
  const parts = [];
  if (hasItems) parts.push(itemCount > 0 ? `${itemCount} item${itemCount > 1 ? "s" : ""}` : "Items");
  if (hasZeny) parts.push(zenyAmount > 0 ? `${zenyAmount.toLocaleString()} z` : "Zeny");
  return {
    hasItems,
    hasZeny,
    zenyAmount,
    itemCount,
    canClaim,
    label: parts.length ? parts.join(" · ") : "No attachments",
  };
}

export function clampRodexZeny(value, maxZeny = Number.MAX_SAFE_INTEGER) {
  const cleaned = typeof value === "string" ? value.replace(/[^0-9.-]/g, "") : value;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const floored = Math.floor(num);
  if (Number.isFinite(maxZeny) && maxZeny >= 0) {
    return Math.min(floored, Math.floor(maxZeny));
  }
  return floored;
}

export function validateRodexCompose({ recipient, subject, zeny = 0, maxZeny = Number.MAX_SAFE_INTEGER } = {}) {
  const errors = [];
  if (!String(recipient || "").trim()) errors.push("Recipient is required");
  if (!String(subject || "").trim()) errors.push("Subject is required");
  const parsedZeny = Number(zeny) || 0;
  if (parsedZeny < 0) errors.push("Zeny cannot be negative");
  else if (Number.isFinite(maxZeny) && parsedZeny > maxZeny) errors.push("Insufficient Zeny");
  return { valid: errors.length === 0, errors };
}

function formatQuickZenyLabel(amount) {
  if (amount >= 1_000_000) return `+${amount / 1_000_000}M`;
  if (amount >= 1_000) return `+${amount / 1_000}k`;
  return `+${amount}`;
}

const RODEX = `:host([data-moba-win="1"][data-moba-split="rodex"])`;

// The inbox keeps rows to scroll through: the tablet's 46px header, 36px buttons and chips take
// a quarter of a phone's height. The height of the side-by-side pair with Inventory is not set here.
const RODEX_PHONE_CSS = phoneOnly(`
  ${RODEX} {
    height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${RODEX} .moba-rodex-header {
    height: 36px;
    padding-right: 8px;
  }
  ${RODEX} .moba-rodex-btn {
    min-height: 28px;
  }
  ${RODEX} .moba-rodex-close {
    width: 28px;
    height: 28px;
    min-width: 28px;
  }
  ${RODEX} .moba-rodex-split {
    grid-template-columns: 240px minmax(0, 1fr);
  }
  ${RODEX} .moba-rodex-left {
    padding: 6px;
    gap: 6px;
  }
  ${RODEX} .moba-rodex-chip {
    min-height: 28px;
    padding: 2px 6px;
  }
  ${RODEX} .moba-rodex-search {
    min-height: 30px;
  }
  ${RODEX} .moba-rodex-left-footer .moba-rodex-btn {
    min-height: 28px;
  }
  ${RODEX} .moba-rodex-right {
    padding: 8px 12px;
    gap: 8px;
  }
  ${RODEX} .moba-rodex-reader-head {
    padding-bottom: 6px;
  }
  ${RODEX} .moba-rodex-reader-body {
    min-height: 40px;
  }
  ${RODEX} .moba-rodex-attach-card {
    padding: 6px 10px;
  }
  ${RODEX} .moba-rodex-compose {
    padding: 8px 12px;
    gap: 8px;
  }
  ${RODEX} .moba-rodex-input,
  ${RODEX} .moba-rodex-textarea {
    padding: 6px 10px;
  }
  ${RODEX} .moba-rodex-textarea {
    min-height: 56px;
  }
`);

export function buildRodexCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="rodex"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(760px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
      height: min(520px, calc(var(--ro-view-height, 100dvh) - 108px)) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4250 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
      padding: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="rodex"]) #Rodex {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      border-radius: 16px !important;
      background-image: none !important;
    }

    /* Keep native #Rodex .body hidden off-flow once enhanced, while keeping DOM nodes clickable */
    :host([data-moba-win="1"][data-moba-split="rodex"]) #Rodex.moba-rodex-enhanced > .body {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      overflow: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-shell {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
      color: var(--moba-c-text);
      font-family: system-ui, -apple-system, sans-serif;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-header {
      flex-shrink: 0;
      height: 46px;
      padding: 0 14px 0 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background-color: var(--moba-c-titlebar-base-88);
      background-image: var(--moba-t-mail-icon, ${MAIL_SVG}), var(--moba-t-header-fill-80);
      background-repeat: no-repeat, no-repeat;
      background-size: 18px 18px, 100% 100%;
      background-position: 14px center, 0 0;
      border-bottom: 1px solid var(--moba-c-line-20);
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
      letter-spacing: 0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-btn {
      min-height: 36px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-28);
      --moba-btn-bg: var(--moba-c-mail-button-bg);
      --moba-btn-text: var(--moba-c-text-soft);
      background: var(--moba-btn-bg);
      color: var(--moba-btn-text);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-btn.primary {
      --moba-btn-bg: linear-gradient(180deg, var(--moba-c-action-from-34), var(--moba-c-action-to-32));
      --moba-btn-text: var(--moba-c-on-primary);
      background: var(--moba-btn-bg);
      border-color: var(--moba-c-accent-line-72);
      color: var(--moba-btn-text);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-btn.danger {
      --moba-btn-bg: var(--moba-c-danger-fill-55);
      --moba-btn-text: var(--moba-c-danger-text);
      background: var(--moba-btn-bg);
      border-color: var(--moba-c-danger-line-48);
      color: var(--moba-btn-text);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-btn:disabled {
      ${buildOffStateCss({ opacity: 0.45, fill: "var(--moba-btn-bg)", text: "var(--moba-btn-text)" })}
      cursor: default;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-close {
      width: 34px;
      height: 34px;
      min-width: 34px;
      padding: 0;
      border-radius: 999px;
      border: 1px solid var(--moba-c-line-32);
      background-color: var(--moba-c-close-btn-bg-10);
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"};
      background-position: center;
      background-repeat: no-repeat;
      background-size: 14px 14px;
      cursor: pointer;
      color: var(--moba-c-text-soft);
      font-size: ${icons?.close ? "0" : "14px"};
    }

    /* Two-pane Inbox + Reader */
    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-split {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 265px minmax(0, 1fr);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-left {
      display: flex;
      flex-direction: column;
      min-height: 0;
      padding: 10px;
      gap: 8px;
      border-right: 1px solid var(--moba-c-line-16);
      background: var(--moba-c-rail-bg-42);
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-filters {
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-chip {
      flex: 1;
      min-height: 32px;
      padding: 4px 8px;
      border-radius: 8px;
      border: 1px solid var(--moba-c-line-22);
      background: var(--moba-c-cell-bg-65);
      color: var(--moba-c-text-muted);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-chip.active {
      background: var(--moba-c-accent-24);
      border-color: var(--moba-c-accent);
      color: var(--moba-c-text-selected);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-search {
      width: 100%;
      min-height: 34px;
      padding: 0 10px 0 32px;
      border-radius: 9px;
      border: 1px solid var(--moba-c-line-22);
      background-color: var(--moba-c-input-bg-85);
      background-image: ${SEARCH_SVG};
      background-repeat: no-repeat;
      background-size: 14px 14px;
      background-position: 10px center;
      color: var(--moba-c-text);
      font-size: 12px;
      outline: none;
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-list {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-right: 2px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-14);
      background: var(--moba-c-card-bg-62);
      cursor: pointer;
      text-align: left;
      width: 100%;
      box-sizing: border-box;
      color: var(--moba-c-text);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-row.selected {
      background: var(--moba-c-accent-20);
      border-color: var(--moba-c-accent-line-68);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-row-main {
      min-width: 0;
      flex: 1;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-row-subj {
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-unread-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: var(--moba-c-accent);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-row-meta {
      font-size: 11px;
      color: var(--moba-c-text-muted);
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-badge {
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: var(--moba-c-attach-badge-fill);
      border: 1px solid var(--moba-c-attach-badge-line);
      color: var(--moba-c-attach-badge-text);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-left-footer {
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-left-footer .moba-rodex-btn {
      flex: 1;
      min-height: 32px;
      padding: 0 8px;
      font-size: 11px;
    }

    /* Right Reader Pane */
    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-right {
      display: flex;
      flex-direction: column;
      min-height: 0;
      padding: 14px 16px;
      gap: 12px;
      overflow-y: auto;
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-reader-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      border-bottom: 1px solid var(--moba-c-line-14);
      padding-bottom: 10px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-reader-subj {
      font-size: 16px;
      font-weight: 700;
      color: var(--moba-c-text-strong);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-reader-from {
      font-size: 12px;
      color: var(--moba-c-text-muted);
      white-space: nowrap;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-reader-body {
      flex: 1;
      min-height: 80px;
      font-size: 13px;
      line-height: 1.55;
      color: var(--moba-c-text-soft);
      white-space: pre-wrap;
      overflow-y: auto;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-attach-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--moba-c-line-22);
      background: var(--moba-c-card-bg-72);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-slots {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-slot {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-28);
      background: var(--moba-c-icon-bg-85);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      font-size: 12px;
      font-weight: 700;
      color: var(--moba-c-control-text);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-slot-amt {
      position: absolute;
      bottom: 2px;
      right: 4px;
      font-size: 10px;
      font-weight: 700;
      color: var(--moba-c-attach-badge-text);
      text-shadow: 0 1px 2px var(--moba-c-text-shadow-100);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-slot-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-22);
      background: var(--moba-c-card-bg-65);
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-slot-remove {
      min-height: 28px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid var(--moba-c-danger-line-55);
      background: var(--moba-c-danger-fill-72);
      color: var(--moba-c-danger-text);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-reader-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: auto;
    }

    /* Compose View */
    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-compose {
      flex: 1;
      min-height: 0;
      display: none;
      flex-direction: column;
      padding: 14px 16px;
      gap: 10px;
      overflow-y: auto;
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-compose.open {
      display: flex;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-split.hidden {
      display: none;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-compose-row {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 8px;
      align-items: center;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-input,
    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-textarea {
      width: 100%;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-24);
      background: var(--moba-c-input-bg-86);
      color: var(--moba-c-text-strong);
      font-size: 13px;
      outline: none;
      box-sizing: border-box;
      font-family: inherit;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-textarea {
      flex: 1;
      min-height: 110px;
      resize: none;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-zeny-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-error {
      font-size: 12px;
      font-weight: 600;
      color: var(--moba-c-danger-text-soft);
      min-height: 16px;
    }

    :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-empty {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--moba-c-text-muted);
      font-size: 13px;
      text-align: center;
      padding: 20px;
    }

    /* Responsive fallback for smaller / portrait screens */
    @media (max-width: 720px) {
      :host([data-moba-win="1"][data-moba-split="rodex"]) {
        width: calc(var(--ro-view-width, 100vw) - 16px) !important;
        height: calc(var(--ro-view-height, 100dvh) - 64px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-split {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(170px, 42%) 1fr;
      }
      :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-left {
        border-right: none;
        border-bottom: 1px solid var(--moba-c-line-16);
      }
      :host([data-moba-win="1"][data-moba-split="rodex"]) .moba-rodex-compose-row {
        grid-template-columns: 1fr;
      }
    }

    /* Embedded ReadRodex / WriteRodex hosts hidden when unified Rodex modal is open */
    :host([data-moba-win="1"][data-moba-split="rodex-sub"][data-moba-rodex-embedded="1"]) {
      position: fixed !important;
      left: -9999px !important;
      top: -9999px !important;
      width: 1px !important;
      height: 1px !important;
      opacity: 0 !important;
      pointer-events: none !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="rodex-icon"]) {
      /* Under the top bar's Menu button, so it covers none of the bar. */
      top: calc(var(--ro-view-top, 0px) + 74px) !important;
      right: calc(env(safe-area-inset-right) + clamp(142px, 14.5vw, 170px) + 6px) !important;
      z-index: 4100 !important;
    }
    ${besideInventoryCss("rodex")}
    ${RODEX_PHONE_CSS}
  `;
}

// The client puts a screen-reader label ("Read mail") in a span beside the subject.
export function mailSubject(titleEl) {
  return [...(titleEl?.childNodes || [])]
    .filter((node) => node.nodeType === 3)
    .map((node) => node.textContent)
    .join("")
    .trim();
}

function readNativeMails(root) {
  const rows = [...root.querySelectorAll("#Rodex .mail-list .mail-item")];
  return rows.map((li) => {
    const titleEl = li.querySelector(".mail-text .title .text[id^='mail_']");
    const senderEl = li.querySelector(".mail-text .sender .text[id^='sender_']");
    const id = (titleEl?.id || "").replace(/^mail_/, "");
    const rawTitle = mailSubject(titleEl) || "(No Subject)";
    const rawSender = senderEl?.getAttribute("sender") || senderEl?.textContent?.trim() || "Unknown";
    const imgBg = li.querySelector(".mail-image")?.getAttribute("data-background") || "";
    const contentBg = li.querySelector(".mail-content")?.getAttribute("data-background") || "";
    const expire = li.querySelector(".expire-days")?.textContent?.trim() || "";
    const unread = imgBg.includes("received") && !imgBg.includes("read");
    const hasItems = contentBg.includes("icon_item") || contentBg.includes("zeny_n_item");
    const hasZeny = contentBg.includes("icon_zeny") || contentBg.includes("zeny_n_item");
    return {
      id,
      title: rawTitle,
      sender: rawSender,
      unread,
      hasItems,
      hasZeny,
      claimed: !hasItems && !hasZeny,
      expire,
      titleEl,
      senderEl,
    };
  });
}

function readNativeReaderState(readComp) {
  const rr = readComp?.root;
  if (!rr) return null;
  const host = readComp.host;
  if (!host || host.style.display === "none") return null;
  const sender = rr.querySelector("#ReadRodex .sender .name")?.textContent?.trim() || "";
  const subject = rr.querySelector("#ReadRodex .title .title-text")?.textContent?.trim() || "";
  const body = rr.querySelector("#ReadRodex .content .content-text")?.textContent || "";
  const zenyRaw = rr.querySelector("#ReadRodex .zeny .value")?.textContent || "0";
  const zeny = clampRodexZeny(zenyRaw);
  const items = [...rr.querySelectorAll("#ReadRodex .items .item-list .item")].map((el) => ({
    amount: el.querySelector(".amount")?.textContent?.trim() || "1",
    bg: el.querySelector(".icon")?.style?.backgroundImage || "",
  }));
  return {
    sender,
    subject,
    body,
    zeny,
    items,
    claimed: items.length === 0 && zeny === 0,
    getContentBtn: rr.querySelector("#ReadRodex .items .get-content"),
    getZenyBtn: rr.querySelector("#ReadRodex .zeny .get-zeny"),
    replyBtn: rr.querySelector("#ReadRodex .footer .reply"),
    deleteBtn: rr.querySelector("#ReadRodex .footer .delete"),
  };
}

export function attachRodexEnhancer(root, api, listen, components) {
  const rodexEl = root.querySelector("#Rodex");
  if (!rodexEl || root.querySelector(".moba-rodex-shell")) return;

  rodexEl.classList.add("moba-rodex-enhanced");

  const shell = document.createElement("div");
  shell.className = "moba-rodex-shell";
  shell.innerHTML = `
    <div class="moba-rodex-header">
      <div class="moba-rodex-title">Mail (RODEX)</div>
      <div class="moba-rodex-header-actions">
        <button type="button" class="moba-rodex-btn" data-action="refresh">Refresh</button>
        <button type="button" class="moba-rodex-btn primary" data-action="compose">Compose</button>
        <button type="button" class="moba-rodex-close" data-action="close" aria-label="Close">✕</button>
      </div>
    </div>
    <div class="moba-rodex-split">
      <div class="moba-rodex-left">
        <div class="moba-rodex-filters">
          ${RODEX_FILTER_TABS.map((t, i) => `<button type="button" class="moba-rodex-chip${i === 0 ? " active" : ""}" data-filter="${t.id}">${t.label}</button>`).join("")}
        </div>
        <input type="text" class="moba-rodex-search" placeholder="Search sender or subject..." />
        <div class="moba-rodex-list"></div>
        <div class="moba-rodex-left-footer">
          <button type="button" class="moba-rodex-btn" data-action="prev">Prev</button>
          <button type="button" class="moba-rodex-btn" data-action="next">Next</button>
          <button type="button" class="moba-rodex-btn" data-action="claim-all">Claim All</button>
        </div>
      </div>
      <div class="moba-rodex-right">
        <div class="moba-rodex-empty">Select a mail to read its message and attachments.</div>
      </div>
    </div>
    <div class="moba-rodex-compose">
      <div class="moba-rodex-compose-row">
        <input type="text" class="moba-rodex-input" data-field="recipient" placeholder="Recipient (e.g. Aria_HP)" />
        <button type="button" class="moba-rodex-btn" data-action="verify">Verify</button>
        <input type="text" class="moba-rodex-input" data-field="subject" placeholder="Subject" />
      </div>
      <textarea class="moba-rodex-textarea" data-field="body" placeholder="Write your message..."></textarea>
      <div class="moba-rodex-attach-card">
        <div style="display:flex;flex-direction:column;gap:6px;flex:1;">
          <div style="font-size:12px;font-weight:700;color:var(--moba-c-control-text);">Attach Zeny</div>
          <div class="moba-rodex-zeny-bar">
            <input type="text" inputmode="numeric" class="moba-rodex-input" data-field="zeny" value="0" style="width:130px;" />
            ${RODEX_QUICK_ZENY.map((amt) => `<button type="button" class="moba-rodex-chip" data-add-zeny="${amt}" style="flex:0 0 auto;">${formatQuickZenyLabel(amt)}</button>`).join("")}
            <button type="button" class="moba-rodex-chip" data-clear-zeny="1" style="flex:0 0 auto;">Clear</button>
          </div>
        </div>
        <div class="moba-rodex-slots" data-compose-items></div>
      </div>
      <div class="moba-rodex-error" data-compose-error></div>
      <div class="moba-rodex-reader-actions">
        <button type="button" class="moba-rodex-btn" data-action="back">Back to Inbox</button>
        <button type="button" class="moba-rodex-btn primary" data-action="send">Send Mail</button>
      </div>
    </div>
  `;
  rodexEl.appendChild(shell);

  let activeFilter = "all";
  let searchQuery = "";
  let selectedMailId = "";
  let composeOpen = false;
  let isSyncing = false;

  const splitEl = shell.querySelector(".moba-rodex-split");
  const composeEl = shell.querySelector(".moba-rodex-compose");
  const listEl = shell.querySelector(".moba-rodex-list");
  const rightEl = shell.querySelector(".moba-rodex-right");
  const searchInput = shell.querySelector(".moba-rodex-search");
  const recipientInput = shell.querySelector('[data-field="recipient"]');
  const subjectInput = shell.querySelector('[data-field="subject"]');
  const bodyInput = shell.querySelector('[data-field="body"]');
  const zenyInput = shell.querySelector('[data-field="zeny"]');
  const errorEl = shell.querySelector("[data-compose-error]");
  const composeItemsEl = shell.querySelector("[data-compose-items]");

  const setMode = (isCompose) => {
    composeOpen = Boolean(isCompose);
    splitEl.classList.toggle("hidden", composeOpen);
    composeEl.classList.toggle("open", composeOpen);
    errorEl.textContent = "";
    if (components) requestAnimationFrame(() => arrangeWindows(components));
  };

  const syncEmbeddedHosts = () => {
    const rodexComp = components?.get("Rodex");
    const rodexVisible = Boolean(rodexComp?.host?.isConnected && rodexComp.host.style.display !== "none");
    for (const subName of ["ReadRodex", "WriteRodex"]) {
      const subComp = components?.get(subName);
      if (!subComp?.host) continue;
      if (rodexVisible) subComp.host.setAttribute("data-moba-rodex-embedded", "1");
      else subComp.host.removeAttribute("data-moba-rodex-embedded");
    }
  };

  let rrObs = null;
  let wrObs = null;

  const renderReader = () => {
    try {
      const readComp = components?.get("ReadRodex");
      const state = readNativeReaderState(readComp);
      if (!state) {
        rightEl.innerHTML = `<div class="moba-rodex-empty">Select a mail to read its message and attachments.</div>`;
        return;
      }
      const att = summarizeRodexAttachments(state);
      const itemSlotsHtml = state.items.length
        ? state.items.map((it) => `<div class="moba-rodex-slot" style="${it.bg ? `background-image:${escapeHtml(it.bg)};background-size:28px 28px;background-repeat:no-repeat;background-position:center;` : ""}">${it.bg ? "" : "Item"}<span class="moba-rodex-slot-amt">×${escapeHtml(it.amount)}</span></div>`).join("")
        : "";
      const zenyBadge = state.zeny > 0 ? `<div class="moba-rodex-slot" style="width:auto;padding:0 10px;color:var(--moba-c-attach-badge-text);">${state.zeny.toLocaleString()} z</div>` : "";
      rightEl.innerHTML = `
        <div class="moba-rodex-reader-head">
          <div class="moba-rodex-reader-subj">${escapeHtml(state.subject || "(No Subject)")}</div>
          <div class="moba-rodex-reader-from">From: ${escapeHtml(state.sender || "Unknown")}</div>
        </div>
        <div class="moba-rodex-reader-body">${escapeHtml(state.body)}</div>
        <div class="moba-rodex-attach-card">
          <div>
            <div style="font-size:11px;color:var(--moba-c-text-muted);">Attachments</div>
            <div style="font-size:12px;font-weight:700;color:var(--moba-c-control-text);">${escapeHtml(att.label)}</div>
          </div>
          <div class="moba-rodex-slots">${itemSlotsHtml}${zenyBadge}</div>
          <button type="button" class="moba-rodex-btn ${att.canClaim ? "primary" : ""}" data-reader-action="claim" ${att.canClaim ? "" : "disabled"}>${att.canClaim ? "Claim" : "Claimed"}</button>
        </div>
        <div class="moba-rodex-reader-actions">
          <button type="button" class="moba-rodex-btn" data-reader-action="reply">Reply</button>
          <button type="button" class="moba-rodex-btn danger" data-reader-action="delete">Delete</button>
        </div>
      `;
    } finally {
      rrObs?.takeRecords();
    }
  };

  const renderList = () => {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const mails = readNativeMails(root);
      const filtered = filterRodexMails(mails, activeFilter, searchQuery);
      if (!filtered.length) {
        listEl.innerHTML = `<div class="moba-rodex-empty">No mail matches this filter.</div>`;
      } else {
        listEl.innerHTML = filtered.map((m) => `
          <button type="button" class="moba-rodex-row${m.id === selectedMailId ? " selected" : ""}" data-mail-id="${escapeHtml(m.id)}">
            <div class="moba-rodex-row-main">
              <div class="moba-rodex-row-subj">
                ${m.unread ? `<span class="moba-rodex-unread-dot"></span>` : ""}
                <span>${escapeHtml(m.title)}</span>
              </div>
              <div class="moba-rodex-row-meta">From: ${escapeHtml(m.sender)}${m.expire ? ` · ${escapeHtml(m.expire)}` : ""}</div>
            </div>
            ${!m.claimed ? `<span class="moba-rodex-badge">${m.hasItems && m.hasZeny ? "Item+Z" : m.hasItems ? "Item" : "Zeny"}</span>` : ""}
          </button>
        `).join("");
      }
      syncEmbeddedHosts();
      renderReader();
    } finally {
      isSyncing = false;
    }
  };

  const syncComposeFromNative = () => {
    try {
      const wr = components?.get("WriteRodex")?.root;
      if (!wr) return;
      const nativeName = wr.querySelector("#WriteRodex input.name");
      const nativeTitle = wr.querySelector("#WriteRodex input.title-text");
      const nativeBody = wr.querySelector("#WriteRodex textarea.content-text");
      const nativeZeny = wr.querySelector("#WriteRodex input.value");
      if (nativeName && nativeName.value && !recipientInput.value) recipientInput.value = nativeName.value;
      if (nativeTitle && nativeTitle.value && !subjectInput.value) subjectInput.value = nativeTitle.value;
      if (nativeBody && nativeBody.value && !bodyInput.value) bodyInput.value = nativeBody.value;
      if (nativeZeny && nativeZeny.value && zenyInput.value === "0") zenyInput.value = nativeZeny.value;
      const items = [...wr.querySelectorAll("#WriteRodex .items .item-list .item")];
      const slotsHtml = items
        .map((el, idx) => {
          const bg = el.querySelector(".icon")?.style.backgroundImage || el.style.backgroundImage || "";
          const amt = el.querySelector(".amount")?.textContent?.trim() || "1";
          const label = el.querySelector(".name")?.textContent?.trim() || el.getAttribute("title") || "Item";
          return `
            <div class="moba-rodex-slot-wrap" data-compose-slot="${idx}">
              <div class="moba-rodex-slot" style="${bg ? `background-image:${escapeHtml(bg)};background-size:28px 28px;background-repeat:no-repeat;background-position:center;` : ""}">
                ${bg ? "" : escapeHtml(label)}
                <span class="moba-rodex-slot-amt">×${escapeHtml(amt)}</span>
              </div>
              <button type="button" class="moba-rodex-slot-remove" data-remove-compose-item="${idx}" aria-label="Remove item">Remove</button>
            </div>
          `;
        })
        .join("");
      composeItemsEl.innerHTML = `${slotsHtml}<button type="button" class="moba-rodex-btn" data-action="attach-item">+ Attach Item (Inventory)</button>`;
    } finally {
      wrObs?.takeRecords();
    }
  };

  const pushComposeToNative = () => {
    const wr = components?.get("WriteRodex")?.root;
    if (!wr) return;
    const nativeName = wr.querySelector("#WriteRodex input.name");
    const nativeTitle = wr.querySelector("#WriteRodex input.title-text");
    const nativeBody = wr.querySelector("#WriteRodex textarea.content-text");
    const nativeZeny = wr.querySelector("#WriteRodex input.value");
    if (nativeName) nativeName.value = recipientInput.value;
    if (nativeTitle) nativeTitle.value = subjectInput.value;
    if (nativeBody) nativeBody.value = bodyInput.value;
    if (nativeZeny) nativeZeny.value = String(clampRodexZeny(zenyInput.value));
  };

  // Event bindings
  listen(shell, "click", (e) => {
    const filterBtn = e.target.closest("[data-filter]");
    if (filterBtn) {
      activeFilter = filterBtn.dataset.filter || "all";
      shell.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === filterBtn));
      renderList();
      return;
    }

    const rowBtn = e.target.closest("[data-mail-id]");
    if (rowBtn) {
      selectedMailId = rowBtn.dataset.mailId || "";
      const nativeTitleEl = root.querySelector(`#Rodex #mail_${CSS.escape(selectedMailId)}`);
      nativeTitleEl?.click();
      renderList();
      return;
    }

    const addZenyBtn = e.target.closest("[data-add-zeny]");
    if (addZenyBtn) {
      const add = Number(addZenyBtn.dataset.addZeny) || 0;
      zenyInput.value = String(clampRodexZeny(zenyInput.value) + add);
      pushComposeToNative();
      return;
    }

    if (e.target.closest("[data-clear-zeny]")) {
      zenyInput.value = "0";
      pushComposeToNative();
      return;
    }

    const removeItemBtn = e.target.closest("[data-remove-compose-item]");
    if (removeItemBtn) {
      const idx = Number(removeItemBtn.dataset.removeComposeItem);
      const wr = components?.get("WriteRodex")?.root;
      const nativeItems = [...(wr?.querySelectorAll("#WriteRodex .items .item-list .item") || [])];
      const target = Number.isInteger(idx) ? nativeItems[idx] : null;
      if (target) {
        target.click();
        target.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
        syncComposeFromNative();
      }
      return;
    }

    const readerAct = e.target.closest("[data-reader-action]")?.dataset?.readerAction;
    if (readerAct) {
      const state = readNativeReaderState(components?.get("ReadRodex"));
      if (!state) return;
      if (readerAct === "claim") {
        state.getContentBtn?.click();
        state.getZenyBtn?.click();
      } else if (readerAct === "reply") {
        state.replyBtn?.click();
        recipientInput.value = state.sender;
        subjectInput.value = state.subject.startsWith("Re:") ? state.subject : `Re: ${state.subject}`;
        setMode(true);
        syncComposeFromNative();
      } else if (readerAct === "delete") {
        state.deleteBtn?.click();
      }
      return;
    }

    const action = e.target.closest("[data-action]")?.dataset?.action;
    if (!action) return;
    if (action === "close") {
      root.querySelector("#Rodex .titlebar .close")?.click();
    } else if (action === "refresh") {
      root.querySelector("#Rodex .iconbar .refresh")?.click();
    } else if (action === "compose") {
      root.querySelector("#Rodex .iconbar .write")?.click();
      recipientInput.value = "";
      subjectInput.value = "";
      bodyInput.value = "";
      zenyInput.value = "0";
      setMode(true);
      syncComposeFromNative();
    } else if (action === "prev") {
      root.querySelector("#Rodex .footer .previous-page")?.click();
    } else if (action === "next") {
      root.querySelector("#Rodex .footer .next-page")?.click();
    } else if (action === "claim-all") {
      root.querySelector("#Rodex .footer .retrieve-all")?.click();
    } else if (action === "attach-item") {
      api?.actions?.perform?.("window", { name: "Inventory", open: true });
    } else if (action === "verify") {
      pushComposeToNative();
      components?.get("WriteRodex")?.root?.querySelector("#WriteRodex .validate-name")?.click();
    } else if (action === "back") {
      components?.get("WriteRodex")?.root?.querySelector("#WriteRodex .titlebar .close")?.click();
      setMode(false);
    } else if (action === "send") {
      const wr = components?.get("WriteRodex")?.root;
      const charZenyRaw = wr?.querySelector("#WriteRodex .zeny .character-zeny")?.textContent;
      const maxZeny = charZenyRaw ? clampRodexZeny(charZenyRaw) : Number.MAX_SAFE_INTEGER;
      const check = validateRodexCompose({
        recipient: recipientInput.value,
        subject: subjectInput.value,
        zeny: clampRodexZeny(zenyInput.value),
        maxZeny,
      });
      if (!check.valid) {
        errorEl.textContent = check.errors[0];
        return;
      }
      errorEl.textContent = "";
      pushComposeToNative();
      wr?.querySelector("#WriteRodex .footer .send")?.click();
      setMode(false);
    }
  });

  listen(searchInput, "input", () => {
    searchQuery = searchInput.value || "";
    renderList();
  });

  const nativeMailList = root.querySelector("#Rodex .mail-list");
  if (nativeMailList) {
    const mailObs = new MutationObserver(() => {
      mailObs.takeRecords();
      renderList();
    });
    mailObs.observe(nativeMailList, { childList: true, subtree: true });
    api?.cleanup?.(() => mailObs.disconnect());
  }

  const offSubAppend = api?.on?.("ui:append", (comp) => {
    if (comp?.name === "ReadRodex" && comp.root) {
      syncEmbeddedHosts();
      renderReader();
      const rrEl = comp.root.querySelector("#ReadRodex");
      if (rrEl) {
        rrObs?.disconnect();
        rrObs = new MutationObserver(() => {
          renderReader();
        });
        rrObs.observe(rrEl, { childList: true, subtree: true, characterData: true });
      }
    } else if (comp?.name === "WriteRodex" && comp.root) {
      syncEmbeddedHosts();
      syncComposeFromNative();
      const wrItemsEl = comp.root.querySelector("#WriteRodex .items .item-list") || comp.root.querySelector("#WriteRodex .items");
      if (wrItemsEl) {
        wrObs?.disconnect();
        wrObs = new MutationObserver(() => {
          syncComposeFromNative();
        });
        wrObs.observe(wrItemsEl, { childList: true, subtree: true, characterData: true });
      }
    }
  });
  api?.cleanup?.(() => {
    rrObs?.disconnect();
    rrObs = null;
    wrObs?.disconnect();
    wrObs = null;
  });
  if (typeof offSubAppend === "function") api?.cleanup?.(offSubAppend);

  renderList();
}
