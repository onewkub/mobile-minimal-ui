// Touch-friendly Trade (Deal) & Bank (Zeny Vault) tablet modals
import { buildOffStateCss } from "./theme.js";
import { isElVisible, besideInventoryCss } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const MAX_RO_ZENY = 2_147_483_647;

export const ZENY_QUICK_CHIPS = Object.freeze([
  Object.freeze({ id: "add-10k", label: "+10k", kind: "add", delta: 10_000 }),
  Object.freeze({ id: "add-100k", label: "+100k", kind: "add", delta: 100_000 }),
  Object.freeze({ id: "add-1m", label: "+1M", kind: "add", delta: 1_000_000 }),
  Object.freeze({ id: "max", label: "Max", kind: "max" }),
  Object.freeze({ id: "clear", label: "Clear", kind: "clear" }),
]);

export function parseZenyAmount(raw) {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.floor(raw);
  }
  if (typeof raw !== "string") return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("-")) return 0;
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return parsed;
}

export function clampZenyAmount(amount, maxZeny = MAX_RO_ZENY) {
  const cap = Number.isFinite(maxZeny) ? Math.max(0, Math.floor(maxZeny)) : MAX_RO_ZENY;
  const n = typeof amount === "number" ? amount : parseZenyAmount(amount);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.floor(n), cap);
}

function resolveChip(chip) {
  if (chip && typeof chip === "object" && chip.kind) return chip;
  const key = String(chip || "").trim().toLowerCase();
  return (
    ZENY_QUICK_CHIPS.find(
      (c) => c.id === key || c.label.toLowerCase() === key || c.kind === key,
    ) || null
  );
}

export function applyZenyQuickChip(currentAmount, chip, maxZeny = MAX_RO_ZENY) {
  const resolved = resolveChip(chip);
  if (!resolved) return clampZenyAmount(currentAmount, maxZeny);
  if (resolved.kind === "clear") return 0;
  if (resolved.kind === "max") return clampZenyAmount(maxZeny, maxZeny);
  const base = parseZenyAmount(currentAmount);
  return clampZenyAmount(base + (resolved.delta || 0), maxZeny);
}

export function formatZeny(amount, { suffix = " z" } = {}) {
  const safe = clampZenyAmount(amount, Number.MAX_SAFE_INTEGER);
  return `${safe.toLocaleString("en-US")}${suffix}`;
}

export function parseBankBalanceText(text) {
  return parseZenyAmount(String(text || ""));
}

function getCharacterZeny(api, inputEl) {
  const fromAttr = Number.parseInt(inputEl?.dataset?.maxZeny || "", 10);
  if (Number.isFinite(fromAttr) && fromAttr >= 0) return fromAttr;
  const snapZeny = api?.snapshot?.()?.zeny;
  if (Number.isFinite(snapZeny) && snapZeny >= 0) return Math.floor(snapZeny);
  return MAX_RO_ZENY;
}

function createChipRow(onChipClick, listen) {
  const row = document.createElement("div");
  row.className = "moba-zeny-chips";
  for (const chip of ZENY_QUICK_CHIPS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = chip.kind === "clear" ? "moba-zeny-chip clear" : "moba-zeny-chip";
    btn.dataset.chip = chip.id;
    btn.textContent = chip.label;
    listen(btn, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onChipClick(chip);
    });
    row.appendChild(btn);
  }
  return row;
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const TRADE_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="trade"]) {
    width: min(600px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .titlebar {
    height: 34px !important;
    min-height: 34px !important;
    padding: 0 10px 0 14px !important;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-close {
    width: 28px;
    height: 28px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .content {
    overflow-y: auto !important;
    grid-template-rows: auto minmax(56px, 1fr) auto auto auto auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-col-head {
    padding: 6px 10px 3px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box {
    min-height: 56px !important;
    padding: 4px 10px !important;
    grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
    grid-auto-rows: minmax(40px, auto) !important;
    gap: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-zeny-label {
    padding: 2px 10px 1px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade input.zeny.send {
    width: calc(100% - 20px) !important;
    height: 32px !important;
    margin: 0 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-zeny-chips {
    padding: 4px 10px 2px;
    gap: 4px;
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-zeny-chip {
    flex: 0 0 auto;
    min-height: 28px;
    padding: 0 9px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-actions {
    padding: 4px 10px 8px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) .moba-trade-btn {
    min-height: 34px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-recv-card {
    margin: 4px 10px;
    padding: 6px 10px;
  }
  :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-hint {
    padding: 4px 10px 8px;
    font-size: 11px;
    line-height: 1.3;
  }
`);

export function buildTradeCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="trade"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(600px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: min(440px, calc(var(--ro-view-height, 100dvh) - 88px)) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4300 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade {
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

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .titlebar {
      position: relative !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 12px 0 16px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      background: var(--moba-t-header-fill-85) !important;
      border-bottom: 1px solid var(--moba-c-line-22) !important;
      text-shadow: none !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      color: var(--moba-c-control-text-strong) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .titlebar ui-image,
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .content > ui-image {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-title-wrap {
      display: flex;
      align-items: baseline;
      gap: 8px;
      min-width: 0;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-subtitle {
      font-size: 12px;
      font-weight: 500;
      color: var(--moba-c-titlebar-subtitle);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      background: var(--moba-c-close-btn-bg) url("${icons.close}") center / 14px 14px no-repeat;
      border: 1px solid var(--moba-c-line-36);
      cursor: pointer;
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .content {
      position: relative !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      grid-template-rows: auto minmax(96px, 1fr) auto auto auto auto !important;
      column-gap: 0 !important;
      background: transparent !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px 6px;
      font-size: 13px;
      font-weight: 700;
      color: var(--moba-c-text);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-col-head.send {
      grid-column: 1;
      grid-row: 1;
      border-right: 1px solid var(--moba-c-line-14);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-col-head.recv {
      grid-column: 2;
      grid-row: 1;
      background: var(--moba-c-rail-bg-38);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-badge {
      flex-shrink: 0;
      white-space: nowrap;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--moba-c-neutral-badge-fill);
      border: 1px solid var(--moba-c-neutral-badge-line);
      color: var(--moba-c-text-dim);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-badge.locked {
      background: var(--moba-c-success-fill-18);
      border-color: var(--moba-c-success-line-55);
      color: var(--moba-c-success-text-soft);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box {
      position: relative !important;
      inset: auto !important;
      width: auto !important;
      height: auto !important;
      min-height: 92px !important;
      padding: 6px 14px !important;
      display: grid !important;
      grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
      grid-auto-rows: minmax(48px, auto) !important;
      gap: 6px !important;
      align-content: start !important;
      background: transparent !important;
      background-image: none !important;
      overflow-y: auto !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box.send {
      grid-column: 1;
      grid-row: 2;
      border-right: 1px solid var(--moba-c-line-14);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box.recv {
      grid-column: 2;
      grid-row: 2;
      background: var(--moba-c-rail-bg-38) !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box.disabled {
      opacity: 0.85 !important;
      background: var(--moba-c-locked-bg) !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box .item {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      aspect-ratio: 1 / 1 !important;
      margin: 0 !important;
      border-radius: 10px !important;
      background: var(--moba-c-fill-06) !important;
      border: 1px solid var(--moba-c-line-24) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box .item .icon {
      width: 28px !important;
      height: 28px !important;
      background-position: center !important;
      background-size: contain !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box .item .amount {
      position: absolute !important;
      right: 4px !important;
      bottom: 2px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-info) !important;
      text-shadow: 0 1px 2px var(--moba-c-text-shadow-90) !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box .item .name {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-zeny-label {
      grid-column: 1;
      grid-row: 3;
      padding: 6px 14px 4px;
      font-size: 11px;
      color: var(--moba-c-text-muted);
      border-right: 1px solid var(--moba-c-line-14);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade input.zeny.send {
      grid-column: 1;
      grid-row: 4;
      position: relative !important;
      inset: auto !important;
      width: calc(100% - 28px) !important;
      height: 40px !important;
      margin: 0 14px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      background: var(--moba-c-input-bg-88) !important;
      border: 1px solid var(--moba-c-line-30) !important;
      color: var(--moba-c-warning) !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade input.zeny.send:disabled {
      opacity: var(--moba-t-off-opacity, 0.6) !important;
      background: var(--moba-t-off-fill, var(--moba-c-input-bg-88)) !important;
      color: var(--moba-t-off-text, var(--moba-c-warning)) !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-zeny-chips {
      grid-column: 1;
      grid-row: 5;
      padding: 8px 14px 4px;
      border-right: 1px solid var(--moba-c-line-14);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-actions {
      grid-column: 1;
      grid-row: 6;
      display: flex;
      gap: 8px;
      padding: 8px 14px 14px;
      border-right: 1px solid var(--moba-c-line-14);
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-recv-card {
      grid-column: 2;
      grid-row: 3 / span 2;
      margin: 6px 14px;
      padding: 10px 12px;
      border-radius: 10px;
      background: var(--moba-c-fill-05);
      border: 1px solid var(--moba-c-line-20);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-recv-lbl {
      font-size: 11px;
      color: var(--moba-c-text-muted);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .zeny.recv {
      position: relative !important;
      inset: auto !important;
      width: auto !important;
      height: auto !important;
      padding: 0 !important;
      background: transparent !important;
      color: var(--moba-c-warning) !important;
      font-size: 17px !important;
      font-weight: 800 !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-hint {
      grid-column: 2;
      grid-row: 5 / span 2;
      padding: 8px 14px 14px;
      font-size: 12px;
      line-height: 1.45;
      color: var(--moba-c-text-muted);
      background: var(--moba-c-rail-bg-38);
      display: flex;
      align-items: flex-end;
    }

    /* Keep native ui-buttons in DOM for click forwarding, visually hidden */
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .btn.ok,
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .btn.trade,
    :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .btn.cancel {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="trade"]) .moba-trade-btn {
      flex: 1;
      min-height: 44px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-34);
      --moba-btn-bg: var(--moba-c-fill-08);
      background: var(--moba-btn-bg);
      --moba-btn-text: var(--moba-c-text);
      color: var(--moba-btn-text);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) .moba-trade-btn.primary {
      --moba-btn-bg: linear-gradient(180deg, var(--moba-c-action-from-42), var(--moba-c-action-to-38));
      background: var(--moba-btn-bg);
      border-color: var(--moba-c-accent-line-72);
      --moba-btn-text: var(--moba-c-on-primary);
      color: var(--moba-btn-text);
    }
    :host([data-moba-win="1"][data-moba-split="trade"]) .moba-trade-btn:disabled {
      ${buildOffStateCss({ opacity: 0.42, fill: "var(--moba-btn-bg)", text: "var(--moba-btn-text)" })}
      cursor: default;
    }

    @media (max-width: 640px) {
      :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .content {
        grid-template-columns: 1fr !important;
        grid-template-rows: auto !important;
        overflow-y: auto !important;
      }
      :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-col-head.recv,
      :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .box.recv,
      :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-recv-card,
      :host([data-moba-win="1"][data-moba-split="trade"]) #Trade .moba-trade-hint {
        grid-column: 1 !important;
        grid-row: auto !important;
      }
    }
    ${besideInventoryCss("trade")}
  ` + ZENY_CHIP_CSS + TRADE_PHONE_CSS;
}

const ZENY_CHIP_CSS = `
  .moba-zeny-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .moba-zeny-chip {
    min-height: 36px;
    padding: 0 11px;
    border-radius: 999px;
    --moba-btn-bg: var(--moba-c-accent-14);
    background: var(--moba-btn-bg);
    border: 1px solid var(--moba-c-accent-line-34);
    --moba-btn-text: var(--moba-c-control-text);
    color: var(--moba-btn-text);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .moba-zeny-chip.clear {
    --moba-btn-bg: var(--moba-c-danger-chip-bg);
    background: var(--moba-btn-bg);
    border-color: var(--moba-c-danger-line-36);
    --moba-btn-text: var(--moba-c-danger-text);
    color: var(--moba-btn-text);
  }
  .moba-zeny-chip:disabled {
    ${buildOffStateCss({ opacity: 0.45, fill: "var(--moba-btn-bg)", text: "var(--moba-btn-text)" })}
    cursor: default;
  }
`;

export function attachTradeEnhancer(root, api, listen) {
  if (!root || root.dataset?.mobaTradeEnhanced === "1") return;
  const tradeEl = root.querySelector("#Trade");
  const contentEl = tradeEl?.querySelector(".content");
  const titlebarEl = tradeEl?.querySelector(".titlebar");
  if (!tradeEl || !contentEl || !titlebarEl) return;
  if (root.dataset) root.dataset.mobaTradeEnhanced = "1";

  // Titlebar makeover
  const nativeTitleSpan = titlebarEl.querySelector(".title");
  const titleWrap = document.createElement("div");
  titleWrap.className = "moba-trade-title-wrap";
  const mainTitle = document.createElement("span");
  mainTitle.textContent = "Trade (Deal)";
  const subTitle = document.createElement("span");
  subTitle.className = "moba-trade-subtitle";
  titleWrap.append(mainTitle, subTitle);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "moba-trade-close";
  closeBtn.setAttribute("aria-label", "Cancel Trade");
  listen(closeBtn, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    tradeEl.querySelector(".btn.cancel")?.click();
  });

  if (nativeTitleSpan) nativeTitleSpan.style.display = "none";
  for (const node of [...titlebarEl.childNodes]) {
    if (node.nodeType === 3) node.textContent = "";
  }
  titlebarEl.append(titleWrap, closeBtn);

  // Column headers
  const myHead = document.createElement("div");
  myHead.className = "moba-trade-col-head send";
  const myLabel = document.createElement("span");
  myLabel.textContent = "Your Offer";
  const myBadge = document.createElement("span");
  myBadge.className = "moba-trade-badge";
  myBadge.textContent = "Editing";
  myHead.append(myLabel, myBadge);

  const recvHead = document.createElement("div");
  recvHead.className = "moba-trade-col-head recv";
  const recvLabel = document.createElement("span");
  recvLabel.textContent = "Partner Offer";
  const recvBadge = document.createElement("span");
  recvBadge.className = "moba-trade-badge";
  recvBadge.textContent = "Editing";
  recvHead.append(recvLabel, recvBadge);

  const zenyInput = contentEl.querySelector("input.zeny.send");
  if (zenyInput) {
    zenyInput.setAttribute("inputmode", "numeric");
    zenyInput.setAttribute("pattern", "[0-9]*");
  }

  const zenyLabel = document.createElement("div");
  zenyLabel.className = "moba-trade-zeny-label send";
  zenyLabel.textContent = "Zeny Offer";

  const chipRow = createChipRow((chip) => {
    if (!zenyInput || zenyInput.disabled) return;
    const maxZeny = getCharacterZeny(api, zenyInput);
    const next = applyZenyQuickChip(zenyInput.value, chip, maxZeny);
    zenyInput.value = String(next);
    zenyInput.dispatchEvent(new Event("input", { bubbles: true }));
    zenyInput.dispatchEvent(new Event("change", { bubbles: true }));
  }, listen);

  const actionRow = document.createElement("div");
  actionRow.className = "moba-trade-actions";
  const lockBtn = document.createElement("button");
  lockBtn.type = "button";
  lockBtn.className = "moba-trade-btn";
  lockBtn.textContent = "Lock Offer";
  const confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className = "moba-trade-btn primary";
  confirmBtn.textContent = "Trade";
  actionRow.append(lockBtn, confirmBtn);

  listen(lockBtn, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const okBtn = contentEl.querySelector(".btn.ok.enabled");
    if (okBtn && isElVisible(okBtn)) okBtn.click();
  });
  listen(confirmBtn, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const trBtn = contentEl.querySelector(".btn.trade.enabled");
    if (trBtn && isElVisible(trBtn)) trBtn.click();
  });

  const recvZenyEl = contentEl.querySelector(".zeny.recv");
  const recvCard = document.createElement("div");
  recvCard.className = "moba-trade-recv-card";
  const recvZenyLbl = document.createElement("div");
  recvZenyLbl.className = "moba-trade-recv-lbl";
  recvZenyLbl.textContent = "Partner Zeny Offer";
  recvCard.append(recvZenyLbl);
  if (recvZenyEl) recvCard.append(recvZenyEl);

  const hintEl = document.createElement("div");
  hintEl.className = "moba-trade-hint";
  hintEl.textContent = "Both players must lock their offers before Trade can be finalized.";

  contentEl.append(myHead, recvHead, zenyLabel, chipRow, actionRow, recvCard, hintEl);

  let syncing = false;
  const syncState = () => {
    if (syncing) return;
    syncing = true;
    try {
      const partner = (nativeTitleSpan?.textContent || "").trim();
      subTitle.textContent = partner ? `with ${partner}` : "";
      recvLabel.textContent = partner ? `Partner Offer (${partner})` : "Partner Offer";

      const boxSend = contentEl.querySelector(".box.send");
      const boxRecv = contentEl.querySelector(".box.recv");
      const okEnabled = contentEl.querySelector(".btn.ok.enabled");
      const tradeEnabled = contentEl.querySelector(".btn.trade.enabled");

      const myLocked = Boolean(
        boxSend?.classList.contains("disabled") ||
          zenyInput?.disabled ||
          (okEnabled && !isElVisible(okEnabled)),
      );
      const recvLocked = Boolean(boxRecv?.classList.contains("disabled"));
      const canTrade = Boolean(tradeEnabled && isElVisible(tradeEnabled));

      myBadge.textContent = myLocked ? "Locked ✓" : "Editing";
      myBadge.classList.toggle("locked", myLocked);
      recvBadge.textContent = recvLocked ? "Locked ✓" : "Editing";
      recvBadge.classList.toggle("locked", recvLocked);

      lockBtn.disabled = myLocked;
      lockBtn.textContent = myLocked ? "Locked" : "Lock Offer";
      confirmBtn.disabled = !canTrade;
      for (const chipBtn of chipRow.querySelectorAll("button")) {
        chipBtn.disabled = myLocked;
      }

      const maxZeny = getCharacterZeny(api, zenyInput);
      zenyLabel.textContent =
        maxZeny < MAX_RO_ZENY ? `Zeny Offer (Max: ${formatZeny(maxZeny)})` : "Zeny Offer";
    } finally {
      obs.takeRecords();
      syncing = false;
    }
  };

  const obs = new MutationObserver(syncState);
  for (const target of [
    contentEl.querySelector(".box.send"),
    contentEl.querySelector(".box.recv"),
    contentEl.querySelector(".btn.ok.enabled"),
    contentEl.querySelector(".btn.trade.enabled"),
    nativeTitleSpan,
  ]) {
    if (target) {
      obs.observe(target, {
        attributes: true,
        attributeFilter: ["style", "class", "disabled"],
        childList: true,
        characterData: true,
      });
    }
  }
  api.cleanup(() => obs.disconnect());
  syncState();
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const BANK_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="bank"]) {
    width: min(490px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank {
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .titlebar {
    height: 34px !important;
    min-height: 34px !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .container {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    padding: 8px 12px !important;
    gap: 6px !important;
    overflow-y: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .uppercontainer {
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-bal-card {
    padding: 6px 10px;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .currency {
    font-size: 15px !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .midcontainer {
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank input.depo {
    height: 36px !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-actions {
    gap: 8px;
    margin-top: 0;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.deposit,
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.withdraw {
    height: 38px !important;
    min-height: 38px !important;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-zeny-chip {
    min-height: 30px;
  }
  :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .errorupdate {
    min-height: 0 !important;
  }
`);

export function buildBankCss() {
  return `
    :host([data-moba-win="1"][data-moba-split="bank"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(490px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 96px) !important;
      z-index: 4300 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      border-radius: 16px !important;
      background-image: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .titlebar {
      position: relative !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 12px 0 16px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      background: var(--moba-t-header-fill-85) !important;
      border-bottom: 1px solid var(--moba-c-line-22) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .titlebar .left,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .titlebar .clear {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .titlebar .right {
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-control-text-strong);
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-subtitle {
      font-size: 12px;
      font-weight: 500;
      color: var(--moba-c-titlebar-subtitle);
      margin-left: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .container {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      padding: 16px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 12px !important;
      background: transparent !important;
      background-image: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .uppercontainer {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      gap: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-bal-card {
      padding: 12px;
      border-radius: 12px;
      background: var(--moba-c-fill-05);
      border: 1px solid var(--moba-c-line-22);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-bal-lbl {
      font-size: 11px;
      color: var(--moba-c-text-muted);
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .currency {
      position: relative !important;
      inset: auto !important;
      width: auto !important;
      height: auto !important;
      text-align: left !important;
      font-size: 17px !important;
      font-weight: 800 !important;
      color: var(--moba-c-text-info) !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .onhand.currency {
      color: var(--moba-c-warning) !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .inbanktitle,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .onhandtitle,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .plus,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .minus,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .lowercontainer {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .midcontainer {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-amt-lbl {
      font-size: 12px;
      font-weight: 700;
      color: var(--moba-c-text-info);
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank input.depo {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 44px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      background: var(--moba-c-input-bg-88) !important;
      border: 1px solid var(--moba-c-line-30) !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      text-align: left !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .moba-bank-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 2px;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.deposit,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.withdraw {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      border-radius: 10px !important;
      background-image: none !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.deposit {
      background: linear-gradient(180deg, var(--moba-c-action-from-42), var(--moba-c-action-to-38)) !important;
      border: 1px solid var(--moba-c-accent-line-72) !important;
      color: var(--moba-c-on-primary) !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.withdraw {
      background: linear-gradient(180deg, var(--moba-c-withdraw-from), var(--moba-c-withdraw-to)) !important;
      border: 1px solid var(--moba-c-withdraw-line) !important;
      color: var(--moba-c-warning-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.deposit .name,
    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank button.withdraw .name {
      position: static !important;
      color: inherit !important;
      font-size: inherit !important;
      /* The game draws these names as hidden hover tips; here they are the button labels. */
      visibility: visible !important;
      opacity: 1 !important;
      padding: 0 !important;
      background: none !important;
      text-shadow: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="bank"]) #Bank .errorupdate {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      min-height: 16px !important;
      font-size: 12px !important;
      color: var(--moba-c-danger-text-soft) !important;
      text-align: center !important;
    }
  ` + ZENY_CHIP_CSS + BANK_PHONE_CSS;
}

export function attachBankEnhancer(root, _api, listen) {
  if (!root || root.dataset?.mobaBankEnhanced === "1") return;
  const bankEl = root.querySelector("#Bank");
  const titlebarEl = bankEl?.querySelector(".titlebar");
  const upperEl = bankEl?.querySelector(".uppercontainer");
  const midEl = bankEl?.querySelector(".midcontainer");
  if (!bankEl || !titlebarEl || !upperEl || !midEl) return;
  if (root.dataset) root.dataset.mobaBankEnhanced = "1";

  const titleSpan = document.createElement("div");
  titleSpan.innerHTML = `<span class="moba-bank-title">Bank</span><span class="moba-bank-subtitle">Zeny Vault</span>`;
  titlebarEl.insertBefore(titleSpan, titlebarEl.firstChild);

  const onHandCurrency = upperEl.querySelector(".onhand.currency");
  const inBankCurrency = upperEl.querySelector(".inbank.currency");

  const charCard = document.createElement("div");
  charCard.className = "moba-bank-bal-card";
  const charLbl = document.createElement("div");
  charLbl.className = "moba-bank-bal-lbl";
  charLbl.textContent = "Character Zeny";
  charCard.append(charLbl);
  if (onHandCurrency) charCard.append(onHandCurrency);

  const bankCard = document.createElement("div");
  bankCard.className = "moba-bank-bal-card";
  const bankLbl = document.createElement("div");
  bankLbl.className = "moba-bank-bal-lbl";
  bankLbl.textContent = "Bank Balance";
  bankCard.append(bankLbl);
  if (inBankCurrency) bankCard.append(inBankCurrency);

  upperEl.append(charCard, bankCard);

  const depoInput = midEl.querySelector("input.depo");
  if (depoInput) {
    depoInput.setAttribute("inputmode", "numeric");
    depoInput.setAttribute("pattern", "[0-9]*");
    if (!depoInput.value) depoInput.value = "0";
  }

  const amtLbl = document.createElement("div");
  amtLbl.className = "moba-bank-amt-lbl";
  amtLbl.textContent = "Amount";

  const chipRow = createChipRow((chip) => {
    if (!depoInput) return;
    if (chip.kind === "max") {
      const nativeMax = bankEl.querySelector(".lowercontainer .max");
      if (nativeMax) {
        nativeMax.click();
      } else {
        const maxBal = Math.max(
          parseBankBalanceText(onHandCurrency?.textContent),
          parseBankBalanceText(inBankCurrency?.textContent),
        );
        depoInput.value = String(applyZenyQuickChip(depoInput.value, chip, maxBal || MAX_RO_ZENY));
      }
      return;
    }
    const next = applyZenyQuickChip(depoInput.value, chip, MAX_RO_ZENY);
    depoInput.value = String(next);
    depoInput.dispatchEvent(new Event("input", { bubbles: true }));
    depoInput.dispatchEvent(new Event("change", { bubbles: true }));
  }, listen);

  const depositBtn = midEl.querySelector("button.deposit");
  const withdrawBtn = midEl.querySelector("button.withdraw");
  if (depositBtn && !depositBtn.textContent.trim()) {
    depositBtn.textContent = "Deposit";
  }
  if (withdrawBtn && !withdrawBtn.textContent.trim()) {
    withdrawBtn.textContent = "Withdraw";
  }

  const actionsRow = document.createElement("div");
  actionsRow.className = "moba-bank-actions";
  if (depositBtn) actionsRow.append(depositBtn);
  if (withdrawBtn) actionsRow.append(withdrawBtn);

  const errorEl = midEl.querySelector(".errorupdate");
  midEl.insertBefore(amtLbl, depoInput || midEl.firstChild);
  if (depoInput) {
    depoInput.insertAdjacentElement("afterend", chipRow);
    chipRow.insertAdjacentElement("afterend", actionsRow);
  } else {
    midEl.append(chipRow, actionsRow);
  }
  if (errorEl) midEl.append(errorEl);
}
