import { isElVisible, dragItemOnto } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

export const MAX_STORE_QTY = 9999;

const INTERACTIVE_DIALOGUE_SELECTOR =
  ".item-link, .navi-link, .btn, button, a, input, select, textarea, .ro-custom-scrollbar";

export function clampStoreQuantity(value, maxQty = MAX_STORE_QTY) {
  const effectiveMax = Number.isFinite(maxQty) && maxQty >= 0
    ? Math.floor(maxQty)
    : MAX_STORE_QTY;
  const parsed = typeof value === "number" ? value : Number.parseInt(String(value ?? "").trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(effectiveMax, Math.floor(parsed));
}

export function stepStoreQuantity(current, action, maxQty = MAX_STORE_QTY) {
  const effectiveMax = Number.isFinite(maxQty) && maxQty >= 0
    ? Math.floor(maxQty)
    : MAX_STORE_QTY;
  const base = clampStoreQuantity(current, effectiveMax);
  if (action === "-") return clampStoreQuantity(base - 1, effectiveMax);
  if (action === "+") return clampStoreQuantity(base + 1, effectiveMax);
  if (action === "max") return effectiveMax;
  if (action === "clear") return 0;
  if (typeof action === "number" && Number.isFinite(action)) {
    return clampStoreQuantity(base + Math.trunc(action), effectiveMax);
  }
  return base;
}

export function computeStoreCartSummary(items = [], options = {}) {
  const mode = options?.mode || "buy";
  const zeny = typeof options?.zeny === "number" && Number.isFinite(options.zeny) ? options.zeny : null;
  const activeItems = [];
  let totalUnits = 0;
  let totalPrice = 0;

  for (const item of Array.isArray(items) ? items : []) {
    const qty = clampStoreQuantity(item?.qty ?? 0, item?.maxQty ?? MAX_STORE_QTY);
    if (qty <= 0) continue;
    const unitPrice = Number.isFinite(item?.discountprice)
      ? item.discountprice
      : Number.isFinite(item?.overchargeprice)
        ? item.overchargeprice
        : Number.isFinite(item?.price)
          ? item.price
          : 0;
    activeItems.push({ ...item, qty, unitPrice, lineTotal: qty * unitPrice });
    totalUnits += qty;
    totalPrice += qty * unitPrice;
  }

  const isSpending = mode === "buy" || mode === "vending" || mode === "cash";
  const canAfford = !isSpending || zeny === null || totalPrice <= zeny;
  return {
    activeItems,
    itemCount: activeItems.length,
    totalUnits,
    totalPrice,
    canAfford,
    canSubmit: activeItems.length > 0 && canAfford,
  };
}

export function normalizeNpcStoreMode(classListOrMode = []) {
  const tokens = Array.isArray(classListOrMode)
    ? classListOrMode
    : typeof classListOrMode === "string"
      ? classListOrMode.split(/\s+/)
      : Array.from(classListOrMode || []);
  const has = (name) => tokens.includes(name);
  if (has("WinBuyingStore")) {
    return { mode: "buyingstore", label: "Buying Store", actionLabel: "Sell", currency: "Zeny", showTabs: false };
  }
  if (has("WinVendingStore")) {
    return { mode: "vending", label: "Merchant Shop", actionLabel: "Buy", currency: "Zeny", showTabs: false };
  }
  if (has("WinCash")) {
    return { mode: "cash", label: "Cash Shop", actionLabel: "Buy", currency: "Points", showTabs: false };
  }
  if (has("WinSell")) {
    return { mode: "sell", label: "Sell Inventory", actionLabel: "Sell", currency: "Zeny", showTabs: true };
  }
  return { mode: "buy", label: "Buy Items", actionLabel: "Buy", currency: "Zeny", showTabs: true };
}

export function isInteractiveDialogueTarget(target) {
  return Boolean(target?.closest?.(INTERACTIVE_DIALOGUE_SELECTOR));
}

export function resolveNpcDialogueTapAction({ targetIsInteractive, hasNext, hasClose }) {
  if (targetIsInteractive) return "ignore";
  if (hasNext) return "next";
  if (hasClose) return "close";
  return "ignore";
}

const NPC_BOX = `:host([data-moba-win="1"][data-moba-split="npcbox"])`;
const NPC_MENU = `:host([data-moba-win="1"][data-moba-split="npcmenu"])`;
const NPC_STORE = `:host([data-moba-win="1"][data-moba-split="npcstore"])`;

// A phone has no height to stack the question over its choices, so the two Windows stand side by
// side along the bottom edge: the question on the left, the choices on the right, each as tall as
// its content up to the screen. The text scrolls inside the question; the buttons never leave it.
const NPC_BOX_PHONE_CSS = phoneOnly(`
  ${NPC_BOX} {
    left: 8px !important;
    bottom: calc(env(safe-area-inset-bottom) + 8px) !important;
    transform: none !important;
    width: calc(var(--ro-view-width, 100vw) * 0.56 - 12px) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${NPC_BOX} .moba-npc-header {
    padding: 6px 12px 6px 38px;
    font-size: 13px;
  }
  ${NPC_BOX} #NpcBox .content {
    min-height: 0 !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 108px) !important;
    padding: 10px 14px !important;
    font-size: 14px !important;
    line-height: 1.5 !important;
  }
  ${NPC_BOX} #NpcBox .btns {
    padding: 6px 12px 8px !important;
  }
  ${NPC_BOX} .moba-npc-hint {
    font-size: 11px;
  }
  ${NPC_BOX} #NpcBox .btn {
    min-width: 96px !important;
    min-height: 38px !important;
    height: 38px !important;
  }
`);

const NPC_MENU_PHONE_CSS = phoneOnly(`
  ${NPC_MENU} {
    left: auto !important;
    right: 8px !important;
    bottom: calc(env(safe-area-inset-bottom) + 8px) !important;
    transform: none !important;
    width: calc(var(--ro-view-width, 100vw) * 0.44 - 12px) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${NPC_MENU} .moba-npc-header {
    padding: 6px 12px 6px 38px;
    font-size: 13px;
  }
  ${NPC_MENU} #NpcMenu .middle {
    max-height: calc(var(--ro-view-height, 100dvh) - 106px) !important;
    padding: 8px 12px 6px !important;
  }
  ${NPC_MENU} #NpcMenu .title {
    padding: 0 2px 6px !important;
    font-size: 13px !important;
  }
  ${NPC_MENU} #NpcMenu .content {
    gap: 6px !important;
  }
  ${NPC_MENU} #NpcMenu .content div[data-index] {
    min-height: 38px !important;
    padding: 6px 14px !important;
    font-size: 13.5px !important;
  }
  ${NPC_MENU} .moba-npc-actions {
    padding: 6px 12px 8px;
  }
  ${NPC_MENU} #NpcMenu .btn {
    min-width: 90px !important;
    min-height: 38px !important;
    height: 38px !important;
  }
`);

const NPC_STORE_PHONE_CSS = phoneOnly(`
  ${NPC_STORE} {
    width: calc(var(--ro-view-width, 100vw) - 16px) !important;
    height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${NPC_STORE} .moba-store-header {
    height: 36px;
    min-height: 36px;
  }
  ${NPC_STORE} .moba-store-close {
    width: 28px;
    height: 28px;
  }
  ${NPC_STORE} .moba-store-tabs {
    padding: 4px 12px;
  }
  ${NPC_STORE} .moba-store-tab {
    min-height: 30px;
  }
  ${NPC_STORE} #NpcStore > .moba-store-body {
    min-height: 0 !important;
    grid-template-columns: minmax(0, 1fr) 250px !important;
  }
  ${NPC_STORE} #NpcStore .content {
    padding: 6px 10px !important;
    gap: 6px !important;
  }
  ${NPC_STORE} #NpcStore .InputWindow .item {
    min-height: 44px !important;
    padding: 4px 8px !important;
  }
  ${NPC_STORE} .moba-step-btn,
  ${NPC_STORE} .moba-step-input {
    height: 30px;
  }
  ${NPC_STORE} .moba-cart-header {
    padding: 6px 10px 4px;
  }
  ${NPC_STORE} .moba-cart-summary {
    padding: 6px 10px;
    gap: 4px;
  }
  ${NPC_STORE} #NpcStore .OutputWindow .footer {
    padding: 6px 10px !important;
  }
  ${NPC_STORE} #NpcStore .OutputWindow .footer .btn {
    min-height: 34px !important;
  }
`);

export function buildNpcBoxCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="npcbox"]) {
      position: fixed !important;
      left: 50% !important;
      top: auto !important;
      /* Above the choice menu while it is open, at the menu's own place otherwise. */
      bottom: calc(env(safe-area-inset-bottom) + clamp(142px, 20dvh, 178px) + var(--moba-npc-menu-h, -8px) + 8px) !important;
      transform: translateX(-50%) !important;
      width: min(640px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 210px) !important;
      z-index: 4260 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      box-sizing: border-box !important;
      border-radius: 16px !important;
      background-image: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .border {
      width: 100% !important;
      height: auto !important;
      padding: 0 !important;
      border: none !important;
      background: transparent !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) .moba-npc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 16px 10px 40px;
      background-color: var(--moba-c-titlebar-base-85);
      background-image: ${icons?.talk ? `url("${icons.talk}"), ` : ""}var(--moba-t-header-fill-78);
      background-repeat: no-repeat, no-repeat;
      background-size: 18px 18px, 100% 100%;
      background-position: 14px center, 0 0;
      border-bottom: 1px solid var(--moba-c-line-18);
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) .moba-npc-badge {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      color: var(--moba-c-accent-icon);
      background: var(--moba-c-header-badge-fill);
      border: 1px solid var(--moba-c-accent-32);
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .content {
      width: 100% !important;
      height: auto !important;
      min-height: 92px !important;
      max-height: clamp(160px, 32dvh, 260px) !important;
      padding: 16px 18px !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      background: var(--moba-c-dialogue-bg) !important;
      color: var(--moba-c-text) !important;
      font-size: 15px !important;
      line-height: 1.6 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      cursor: pointer !important;
      border-radius: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btns {
      position: static !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      width: 100% !important;
      padding: 10px 16px 14px !important;
      background: var(--moba-c-dialogue-bg) !important;
      border-top: 1px solid var(--moba-c-line-12) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) .moba-npc-hint {
      font-size: 12px;
      color: var(--moba-c-text-muted);
      margin-right: auto;
      user-select: none;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn {
      position: static !important;
      min-width: 110px !important;
      min-height: 44px !important;
      height: 44px !important;
      padding: 0 18px !important;
      border-radius: 11px !important;
      background-image: none !important;
      font-size: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn[style*="display:none"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn.next::after {
      content: "Next ▸";
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-on-primary);
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn.close::after {
      content: "Close";
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-text-soft);
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn.close {
      background: var(--moba-c-fill-10) !important;
      border: 1px solid var(--moba-c-line-32) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .btn.next {
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      border: 1px solid var(--moba-c-accent-line-85) !important;
      box-shadow: 0 4px 14px var(--moba-c-primary-glow-36) !important;
    }

    /* A short screen has no room for both above the HUD: the menu drops to the bottom edge
       and the question takes what is left over it. */
    @media (max-height: 700px) {
      :host([data-moba-win="1"][data-moba-split="npcbox"]) {
        bottom: calc(env(safe-area-inset-bottom) + var(--moba-npc-menu-h, 88px) + 16px) !important;
        max-height: calc(var(--ro-view-height, 100dvh) - var(--moba-npc-menu-h, 88px) - 24px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="npcbox"]) #NpcBox .content {
        min-height: 40px !important;
        max-height: max(40px, calc(var(--ro-view-height, 100dvh) - var(--moba-npc-menu-h, 88px) - 150px)) !important;
      }
    }
    ${NPC_BOX_PHONE_CSS}
  `;
}

export function buildNpcMenuCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="npcmenu"]) {
      position: fixed !important;
      left: 50% !important;
      top: auto !important;
      bottom: calc(env(safe-area-inset-bottom) + clamp(142px, 20dvh, 178px)) !important;
      transform: translateX(-50%) !important;
      width: min(640px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 210px) !important;
      z-index: 4270 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      box-sizing: border-box !important;
      border-radius: 16px !important;
      background-image: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .container {
      width: 100% !important;
      height: auto !important;
      padding: 0 !important;
      border: none !important;
      background: transparent !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) .moba-npc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 16px 10px 40px;
      background-color: var(--moba-c-titlebar-base-85);
      background-image: ${icons?.talk ? `url("${icons.talk}"), ` : ""}var(--moba-t-header-fill-78);
      background-repeat: no-repeat, no-repeat;
      background-size: 18px 18px, 100% 100%;
      background-position: 14px center, 0 0;
      border-bottom: 1px solid var(--moba-c-line-18);
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) .moba-npc-badge {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      color: var(--moba-c-accent-icon);
      background: var(--moba-c-header-badge-fill);
      border: 1px solid var(--moba-c-accent-32);
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .middle {
      width: 100% !important;
      max-height: clamp(150px, 30dvh, 260px) !important;
      padding: 14px 16px 8px !important;
      box-sizing: border-box !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: var(--moba-c-dialogue-bg) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .title {
      width: 100% !important;
      padding: 0 2px 10px !important;
      font-size: 13.5px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-info) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .title:empty {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .content {
      width: 100% !important;
      height: auto !important;
      max-height: none !important;
      padding: 0 !important;
      margin: 0 !important;
      background: transparent !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .content div[data-index] {
      width: 100% !important;
      min-height: 44px !important;
      height: auto !important;
      padding: 10px 16px !important;
      box-sizing: border-box !important;
      border-radius: 999px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      background: var(--moba-c-cell-bg-72) !important;
      color: var(--moba-c-text) !important;
      font-size: 14px !important;
      font-weight: 600 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      cursor: pointer !important;
      transition: border-color 0.14s ease, background 0.14s ease !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .content div[data-index]::after {
      content: "▸";
      color: var(--moba-c-text-muted);
      font-size: 13px;
      margin-left: 10px;
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .content div[data-index].selected {
      border-color: var(--moba-c-accent) !important;
      background: var(--moba-c-accent-24) !important;
      color: var(--moba-c-text-selected) !important;
      box-shadow: 0 0 14px var(--moba-c-accent-22) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .content div[data-index].selected::after {
      color: var(--moba-c-control-text);
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) .moba-npc-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 10px;
      padding: 10px 16px 14px;
      background: var(--moba-c-dialogue-bg);
      border-top: 1px solid var(--moba-c-line-12);
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .btn {
      position: static !important;
      min-width: 108px !important;
      min-height: 44px !important;
      height: 44px !important;
      padding: 0 18px !important;
      border-radius: 11px !important;
      background-image: none !important;
      font-size: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .btn.cancel {
      background: var(--moba-c-fill-09) !important;
      border: 1px solid var(--moba-c-line-30) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .btn.cancel::after {
      content: "Cancel";
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-text-soft);
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .btn.ok {
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      border: 1px solid var(--moba-c-accent-line-85) !important;
      box-shadow: 0 4px 14px var(--moba-c-primary-glow-36) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .btn.ok::after {
      content: "Confirm";
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-on-primary);
    }

    @media (max-height: 700px) {
      :host([data-moba-win="1"][data-moba-split="npcmenu"]) {
        bottom: calc(env(safe-area-inset-bottom) + 8px) !important;
        max-height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="npcmenu"]) #NpcMenu .middle {
        max-height: clamp(96px, calc(var(--ro-view-height, 100dvh) - 420px), 240px) !important;
      }
    }
    ${NPC_MENU_PHONE_CSS}
  `;
}

export function buildNpcStoreCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="npcstore"]) {
      position: fixed !important;
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(880px, calc(var(--ro-view-width, 100vw) - 28px)) !important;
      height: min(580px, calc(var(--ro-view-height, 100dvh) - 96px)) !important;
      max-height: none !important;
      z-index: 4250 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .ui-component-root {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      min-height: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      border-radius: 16px !important;
      background:
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-95), var(--moba-c-surface-bottom-97)) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      height: 44px;
      min-height: 44px;
      padding: 0 12px 0 40px;
      background-color: var(--moba-c-titlebar-base-85);
      background-image: ${icons?.shop ? `url("${icons.shop}"), ` : ""}var(--moba-t-header-fill-78);
      background-repeat: no-repeat, no-repeat;
      background-size: 18px 18px, 100% 100%;
      background-position: 14px center, 0 0;
      border-bottom: 1px solid var(--moba-c-line-18);
      flex-shrink: 0;
    }

    /* The shared surface rule paints every direct child of #NpcStore, this header included. On
       Light it is a title bar again; on Dark the fallback is that same surface. */
    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore > .moba-store-header {
      background-image: var(--moba-t-store-header-image,
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96))) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-mode-badge {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      color: var(--moba-c-text-zeny);
      background: var(--moba-c-zeny-badge-fill);
      border: 1px solid var(--moba-c-zeny-badge-line);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-close {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background-color: var(--moba-c-close-btn-bg-08);
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"};
      background-position: center;
      background-repeat: no-repeat;
      background-size: 14px 14px;
      border: 1px solid var(--moba-c-line-25);
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-tabs {
      display: flex;
      gap: 8px;
      padding: 8px 14px;
      background: var(--moba-c-rail-bg-42);
      border-bottom: 1px solid var(--moba-c-line-12);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-tab {
      flex: 1;
      min-height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-22);
      background: var(--moba-c-cell-bg-55);
      color: var(--moba-c-text-muted);
      font-size: 13px;
      font-weight: 700;
      pointer-events: none;
      user-select: none;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-tab.active {
      background: var(--moba-c-accent-22);
      border-color: var(--moba-c-accent);
      color: var(--moba-c-text-selected);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore > .moba-store-body {
      flex: 1 1 0% !important;
      min-height: 280px !important;
      width: 100% !important;
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) 290px !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow,
    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow {
      position: relative !important;
      inset: auto !important;
      top: auto !important;
      left: auto !important;
      right: auto !important;
      bottom: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      max-height: 100% !important;
      margin: 0 !important;
      border: none !important;
      border-radius: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow {
      display: flex !important;
      flex-direction: column !important;
      border-right: 1px solid var(--moba-c-line-14) !important;
      min-height: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow {
      display: flex !important;
      flex-direction: column !important;
      background: var(--moba-c-rail-bg-45) !important;
      min-height: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .titlebar,
    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow .titlebar,
    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .resize {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .container {
      flex: 1 !important;
      min-height: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      padding: 0 !important;
      background: transparent !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .container > ui-image {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .content {
      flex: 1 !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      padding: 10px 12px !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: transparent !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      min-height: 54px !important;
      padding: 8px 10px !important;
      box-sizing: border-box !important;
      border-radius: 12px !important;
      border: 1px solid var(--moba-c-line-20) !important;
      background: var(--moba-c-cell-bg-72) !important;
      display: grid !important;
      grid-template-columns: 32px minmax(0, 1fr) auto !important;
      align-items: center !important;
      gap: 8px 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item .icon {
      position: static !important;
      width: 28px !important;
      height: 28px !important;
      grid-column: 1;
      grid-row: 1 / span 2;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item .name {
      position: static !important;
      width: auto !important;
      height: auto !important;
      grid-column: 2;
      grid-row: 1;
      font-size: 13.5px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-strong) !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item .price {
      position: static !important;
      width: auto !important;
      height: auto !important;
      grid-column: 2;
      grid-row: 2;
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text-zeny) !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item .amount,
    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow .item .unity {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-stepper {
      grid-column: 3;
      grid-row: 1 / span 2;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-step-btn {
      min-width: 34px;
      height: 34px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid var(--moba-c-line-28);
      background: var(--moba-c-button-bg-72);
      color: var(--moba-c-text-strong);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-step-btn.max {
      font-size: 11px;
      color: var(--moba-c-accent-icon);
      border-color: var(--moba-c-accent-38);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-step-input {
      width: 46px;
      height: 34px;
      text-align: center;
      border-radius: 8px;
      border: 1px solid var(--moba-c-line-26);
      background: var(--moba-c-input-bg-90);
      color: var(--moba-c-text-bright);
      font-size: 13px;
      font-weight: 700;
      padding: 0 4px;
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-cart-header {
      padding: 10px 12px 6px;
      font-size: 12px;
      font-weight: 700;
      color: var(--moba-c-text-info);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 1px solid var(--moba-c-line-12);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-cart-summary {
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-top: 1px solid var(--moba-c-line-14);
      background: var(--moba-c-well-65);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-cart-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5px;
      color: var(--moba-c-text-dim);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-cart-total-val {
      font-size: 14px;
      font-weight: 800;
      color: var(--moba-c-text-zeny);
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow .footer {
      padding: 10px 12px !important;
      gap: 8px !important;
      background: var(--moba-c-footer-bg-75) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow .footer .total {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .OutputWindow .footer .btn {
      min-height: 40px !important;
      flex: 1 1 auto !important;
      border-radius: 10px !important;
    }

    @media (max-width: 720px) {
      :host([data-moba-win="1"][data-moba-split="npcstore"]) .moba-store-body {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(0, 1fr) auto;
      }
      :host([data-moba-win="1"][data-moba-split="npcstore"]) #NpcStore .InputWindow {
        border-right: none !important;
        border-bottom: 1px solid var(--moba-c-line-14) !important;
      }
    }
    ${NPC_STORE_PHONE_CSS}
  `;
}

export function attachNpcBoxEnhancer(root, api, listen) {
  const npcBox = root?.querySelector("#NpcBox");
  const border = npcBox?.querySelector(".border");
  const content = npcBox?.querySelector(".content");
  const btns = npcBox?.querySelector(".btns");
  if (!npcBox || !border || !content || !btns) return;

  if (!border.querySelector(".moba-npc-header")) {
    const header = document.createElement("div");
    header.className = "moba-npc-header";
    header.innerHTML = `<span>NPC Dialogue</span><span class="moba-npc-badge">Dialogue</span>`;
    border.insertBefore(header, content);
  }

  let hint = btns.querySelector(".moba-npc-hint");
  if (!hint) {
    hint = document.createElement("span");
    hint.className = "moba-npc-hint";
    btns.insertBefore(hint, btns.firstChild);
  }

  const syncHint = () => {
    const nextBtn = btns.querySelector(".btn.next");
    const closeBtn = btns.querySelector(".btn.close");
    const hasNext = isElVisible(nextBtn);
    const hasClose = isElVisible(closeBtn);
    hint.textContent = hasNext
      ? "Tap card body or Next to advance"
      : hasClose
        ? "Tap card body or Close to finish"
        : "";
  };

  syncHint();

  let syncing = false;
  const obs = new MutationObserver(() => {
    if (syncing) return;
    syncing = true;
    try {
      syncHint();
      obs.takeRecords();
    } finally {
      syncing = false;
    }
  });
  obs.observe(btns, { attributes: true, subtree: true, attributeFilter: ["style", "class"] });
  api.cleanup(() => obs.disconnect());

  listen(content, "click", (e) => {
    const nextBtn = btns.querySelector(".btn.next");
    const closeBtn = btns.querySelector(".btn.close");
    const action = resolveNpcDialogueTapAction({
      targetIsInteractive: isInteractiveDialogueTarget(e.target),
      hasNext: isElVisible(nextBtn),
      hasClose: isElVisible(closeBtn),
    });
    if (action === "next") nextBtn?.click();
    else if (action === "close") closeBtn?.click();
  });
}

export function attachNpcMenuEnhancer(root, api, listen) {
  const npcMenu = root?.querySelector("#NpcMenu");
  const container = npcMenu?.querySelector(".container");
  const middle = npcMenu?.querySelector(".middle");
  const content = npcMenu?.querySelector(".content");
  if (!npcMenu || !container || !middle || !content) return;

  if (!container.querySelector(".moba-npc-header")) {
    const header = document.createElement("div");
    header.className = "moba-npc-header";
    header.innerHTML = `<span>NPC Choice</span><span class="moba-npc-badge">Menu</span>`;
    container.insertBefore(header, middle);
  }

  let actions = container.querySelector(".moba-npc-actions");
  if (!actions) {
    actions = document.createElement("div");
    actions.className = "moba-npc-actions";
    const cancelBtn = container.querySelector(":scope > .btn.cancel");
    const okBtn = container.querySelector(":scope > .btn.ok");
    if (cancelBtn) actions.appendChild(cancelBtn);
    if (okBtn) actions.appendChild(okBtn);
    container.appendChild(actions);
  }

  // The dialogue box holds the question, so it stands above the menu. The size is
  // zero once the menu is hidden or removed.
  const rootStyle = document.documentElement.style;
  const observer = new ResizeObserver(() => {
    const height = root.host.getBoundingClientRect().height;
    if (height > 0) rootStyle.setProperty("--moba-npc-menu-h", `${height}px`);
    else rootStyle.removeProperty("--moba-npc-menu-h");
  });
  observer.observe(root.host);
  api.cleanup(() => {
    observer.disconnect();
    rootStyle.removeProperty("--moba-npc-menu-h");
  });

  // Allow tapping an option row on touch devices to select it cleanly
  listen(content, "click", (e) => {
    const item = e.target?.closest?.("div[data-index]");
    if (!item || !content.contains(item)) return;
    content.querySelectorAll("div[data-index]").forEach((el) => el.classList.remove("selected"));
    item.classList.add("selected");
  });
}

export function findStoreItemByName(container, name) {
  const items = [...(container?.querySelectorAll(".item[data-index]") || [])];
  return items.find((el) => el.querySelector(".nameOverlay, .name")?.textContent === name) || null;
}

export function attachNpcStoreEnhancer(root, api, listen, components) {
  const npcStore = root?.querySelector("#NpcStore");
  const inputWin = npcStore?.querySelector(".InputWindow");
  const outputWin = npcStore?.querySelector(".OutputWindow");
  const inputContent = inputWin?.querySelector(".content");
  const outputContent = outputWin?.querySelector(".content");
  if (!npcStore || !inputWin || !outputWin || !inputContent || !outputContent) return;

  const detectModeTokens = () => {
    const tokens = [];
    for (const cls of ["WinBuyingStore", "WinVendingStore", "WinCash", "WinSell", "WinBuy"]) {
      const el = inputWin.querySelector(`.titlebar .text .${cls}`);
      if (el && isElVisible(el)) tokens.push(cls);
    }
    return tokens.length ? tokens : ["WinBuy"];
  };

  let header = npcStore.querySelector(".moba-store-header");
  if (!header) {
    header = document.createElement("div");
    header.className = "moba-store-header";
    header.innerHTML = `
      <div class="moba-store-title">
        <span class="moba-store-title-text">NPC Store</span>
        <span class="moba-store-mode-badge">Buy</span>
      </div>
      <button type="button" class="moba-store-close" aria-label="Close Store"></button>
    `;
    npcStore.insertBefore(header, npcStore.firstChild);
    listen(header.querySelector(".moba-store-close"), "click", () => {
      outputWin.querySelector(".btn.cancel")?.click();
    });
  }

  let tabsEl = npcStore.querySelector(".moba-store-tabs");
  if (!tabsEl) {
    tabsEl = document.createElement("div");
    tabsEl.className = "moba-store-tabs";
    tabsEl.innerHTML = `
      <span class="moba-store-tab active" data-tab="buy">Buy Mode</span>
      <span class="moba-store-tab" data-tab="sell">Sell Mode</span>
    `;
    npcStore.insertBefore(tabsEl, header.nextSibling);
  }

  let bodyEl = npcStore.querySelector(".moba-store-body");
  if (!bodyEl) {
    bodyEl = document.createElement("div");
    bodyEl.className = "moba-store-body";
    bodyEl.appendChild(inputWin);
    bodyEl.appendChild(outputWin);
    npcStore.insertBefore(bodyEl, tabsEl.nextSibling);
  }

  if (!outputWin.querySelector(".moba-cart-header")) {
    const cartHdr = document.createElement("div");
    cartHdr.className = "moba-cart-header";
    cartHdr.textContent = "Cart Summary";
    outputWin.insertBefore(cartHdr, outputWin.firstChild);
  }

  let summaryEl = outputWin.querySelector(".moba-cart-summary");
  if (!summaryEl) {
    summaryEl = document.createElement("div");
    summaryEl.className = "moba-cart-summary";
    summaryEl.innerHTML = `
      <div class="moba-cart-row"><span>Selected</span><span class="moba-cart-count">0 items (0 units)</span></div>
      <div class="moba-cart-row"><span>Total</span><span class="moba-cart-total-val">0 Zeny</span></div>
    `;
    const footer = outputWin.querySelector(".footer");
    if (footer) outputWin.insertBefore(summaryEl, footer);
    else outputWin.appendChild(summaryEl);
  }

  const qtyState = new Map();
  let pendingInputBox = null;

  const parsePrice = (itemEl) => {
    const raw = itemEl?.querySelector(".price")?.textContent || "0";
    const num = Number.parseInt(raw.replace(/[^\d]/g, ""), 10);
    return Number.isFinite(num) ? num : 0;
  };

  const parseMaxQty = (itemEl) => {
    const raw = itemEl?.querySelector(".amount")?.textContent?.trim() || "";
    if (!raw) return MAX_STORE_QTY;
    const num = Number.parseInt(raw.replace(/[^\d]/g, ""), 10);
    return Number.isFinite(num) && num > 0 ? num : MAX_STORE_QTY;
  };

  // A Buying Store lists what the buyer wants. What the player can move sits in the
  // "Available items" row under its own inventory index, and only drops back there.
  const availableWin = npcStore.querySelector(".AvailableItemsWindow");
  const resolveRow = (rowEl) => {
    if (!detectModeTokens().includes("WinBuyingStore")) {
      return { idx: rowEl.getAttribute("data-index"), source: rowEl, returnTo: inputWin };
    }
    const name = rowEl.querySelector(".name")?.textContent;
    const source = findStoreItemByName(availableWin, name);
    const held = source || findStoreItemByName(outputContent, name);
    return { idx: held?.getAttribute("data-index") ?? null, source, returnTo: availableWin };
  };

  const rowMaxQty = (rowEl) => {
    const listed = parseMaxQty(rowEl);
    if (!detectModeTokens().includes("WinBuyingStore")) return listed;
    const { idx, source } = resolveRow(rowEl);
    return Math.min(listed, (source ? parseMaxQty(source) : 0) + (qtyState.get(idx) || 0));
  };

  const syncCartSummary = () => {
    const modeInfo = normalizeNpcStoreMode(detectModeTokens());
    header.querySelector(".moba-store-title-text").textContent = modeInfo.label;
    header.querySelector(".moba-store-mode-badge").textContent = modeInfo.actionLabel;
    tabsEl.style.display = modeInfo.showTabs ? "flex" : "none";
    tabsEl.querySelectorAll(".moba-store-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === modeInfo.mode);
    });

    const items = [];
    inputContent.querySelectorAll(".item[data-index]").forEach((el) => {
      const { idx } = resolveRow(el);
      items.push({
        index: idx,
        name: el.querySelector(".name")?.textContent || "Item",
        price: parsePrice(el),
        maxQty: rowMaxQty(el),
        qty: qtyState.get(idx) || 0,
      });
    });

    const summary = computeStoreCartSummary(items, { mode: modeInfo.mode });
    const countEl = summaryEl.querySelector(".moba-cart-count");
    const totalEl = summaryEl.querySelector(".moba-cart-total-val");
    if (countEl) countEl.textContent = `${summary.itemCount} items (${summary.totalUnits} units)`;
    if (totalEl) totalEl.textContent = `${summary.totalPrice.toLocaleString()} ${modeInfo.currency}`;
  };

  const applyQtyChange = (itemEl, nextQty) => {
    const { idx, source, returnTo } = resolveRow(itemEl);
    if (idx === null) return;
    const maxQty = rowMaxQty(itemEl);
    const prevQty = qtyState.get(idx) || 0;
    const clamped = clampStoreQuantity(nextQty, maxQty);
    qtyState.set(idx, clamped);

    const inputEl = itemEl.querySelector(".moba-step-input");
    if (inputEl && inputEl.value !== String(clamped)) {
      inputEl.value = String(clamped);
    }

    const delta = clamped - prevQty;
    if (delta !== 0) {
      const targetEl = delta > 0
        ? source
        : outputContent.querySelector(`.item[data-index="${idx}"]`);
      if (targetEl) {
        pendingInputBox = { amount: Math.abs(delta), expires: Date.now() + 800 };
        dragItemOnto(targetEl, delta > 0 ? outputWin : returnTo);
      }
    }
    syncCartSummary();
  };

  const decorateItems = () => {
    inputContent.querySelectorAll(".item[data-index]").forEach((itemEl) => {
      if (itemEl.querySelector(".moba-store-stepper")) return;
      const { idx } = resolveRow(itemEl);
      if (idx === null) return; // the player holds none of what this buyer wants
      // A freshly rendered item with nothing in the cart starts from zero, whatever
      // the last store left behind.
      if (!outputContent.querySelector(`.item[data-index="${idx}"]`)) qtyState.delete(idx);
      const currentQty = qtyState.get(idx) || 0;
      const stepper = document.createElement("div");
      stepper.className = "moba-store-stepper";
      stepper.innerHTML = `
        <button type="button" class="moba-step-btn" data-step="-" aria-label="Decrease quantity">-</button>
        <input type="text" class="moba-step-input" inputmode="numeric" value="${currentQty}" aria-label="Quantity" />
        <button type="button" class="moba-step-btn" data-step="+" aria-label="Increase quantity">+</button>
        <button type="button" class="moba-step-btn max" data-step="max" aria-label="Max quantity">Max</button>
      `;
      itemEl.appendChild(stepper);

      const inputEl = stepper.querySelector(".moba-step-input");
      listen(stepper, "click", (e) => {
        e.stopPropagation();
        const btn = e.target?.closest?.("[data-step]");
        if (!btn) return;
        const held = qtyState.get(resolveRow(itemEl).idx) || 0;
        const next = stepStoreQuantity(held, btn.dataset.step, rowMaxQty(itemEl));
        applyQtyChange(itemEl, next);
      });
      listen(inputEl, "change", () => {
        applyQtyChange(itemEl, inputEl.value);
      });
    });
    syncCartSummary();
  };

  decorateItems();

  let syncing = false;
  const obs = new MutationObserver(() => {
    if (syncing) return;
    syncing = true;
    try {
      decorateItems();
      obs.takeRecords();
    } finally {
      syncing = false;
    }
  });
  obs.observe(inputContent, { childList: true });
  obs.observe(outputContent, { childList: true });
  api.cleanup(() => obs.disconnect());

  // Auto-submit InputBox if a stepper triggered a quantity move
  if (components) {
    const offInputBox = api.on("ui:append", (comp) => {
      if (comp?.name !== "InputBox" || !pendingInputBox) return;
      if (Date.now() > pendingInputBox.expires) {
        pendingInputBox = null;
        return;
      }
      const { amount } = pendingInputBox;
      pendingInputBox = null;
      // The client sets the box up (value, submit handler, backdrop) after
      // appending it, so answering here would leave the backdrop over the store.
      setTimeout(() => {
        const inp = comp.root?.querySelector("input");
        const okBtn = comp.root?.querySelector("ui-button, .btn.ok");
        if (inp) {
          inp.value = String(amount);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
        okBtn?.click();
      }, 0);
    });
    api.cleanup(offInputBox);
  }
}
