import { buildOffStateCss } from "./theme.js";
import { phoneOnly } from "./phone-layout.js";

function parsePoints(text) {
  const m = String(text || "").replace(/,/g, "").match(/-?\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const CASH_SHOP_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="cashshop"]) {
    top: calc(var(--ro-view-top, 0px) + 6px) !important;
    width: min(920px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar {
    height: 30px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .close {
    width: 24px !important;
    height: 24px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel {
    gap: 6px !important;
    padding: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-content {
    gap: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashshop-search,
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-search-clear {
    height: 30px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu.panel-menu {
    padding: 0 0 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu .tab {
    height: 28px !important;
    padding: 0 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items.panel-items {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)) !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item {
    min-height: 56px !important;
    padding: 6px 8px !important;
    gap: 3px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-name {
    -webkit-line-clamp: 1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-desc-price span {
    white-space: nowrap !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-left-img {
    width: 30px !important;
    height: 30px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-right-desc {
    flex-direction: row !important;
    align-items: center !important;
    justify-content: flex-end !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .add-to-cart {
    min-height: 24px !important;
    padding: 2px 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination {
    padding: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .pagi-handler {
    min-height: 26px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart {
    min-width: 220px !important;
    max-width: 280px !important;
    gap: 5px !important;
    padding: 6px 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-header {
    padding-bottom: 3px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer {
    gap: 3px !important;
    padding-top: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer td.txt,
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer td.value {
    padding: 1px 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #use-free-points,
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-max-free-points-btn {
    height: 24px;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #purchase-btn {
    min-height: 34px !important;
  }
  /* Live check at 822x370: the card was 64px high but its content 86px, so the next row covered
     the price and the Purchase button. One row per card instead: image, name, price, Purchase. */
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items.panel-items {
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)) !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item {
    flex-direction: row !important;
    align-items: center !important;
    gap: 8px !important;
    min-height: 44px !important;
    height: auto !important;
    padding: 5px 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .lower-con,
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-right-desc,
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .purchase-btn-container {
    display: contents !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-left-img {
    order: 0;
    flex: 0 0 30px;
    margin: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .top-con {
    order: 1;
    flex: 1 1 auto;
    min-width: 0;
    height: auto !important;
    min-height: 0 !important;
    text-align: left;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-name {
    -webkit-line-clamp: 2 !important;
    text-align: left;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-desc-price {
    order: 2;
    flex: 0 0 auto;
    width: auto !important;
    min-width: 40px;
    margin: 0 !important;
    text-align: right;
  }
  :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .add-to-cart {
    order: 3;
    flex: 0 0 auto;
    width: 70px !important;
    padding: 2px 4px !important;
  }
`);

export function buildCashShopCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="cashshop"]) {
      left: 50% !important;
      top: calc(var(--ro-view-top, 0px) + var(--moba-top-safe, 64px)) !important;
      transform: translateX(-50%) !important;
      width: min(920px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
      height: calc(var(--ro-view-height, 100dvh) - var(--moba-top-safe, 64px) - 12px) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4300 !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      position: relative !important;
      box-sizing: border-box !important;
      background-image: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar {
      flex-shrink: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      height: 36px !important;
      padding: 0 10px 0 36px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .left {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .left .base,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .clear {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .text {
      font-size: 14px !important;
      font-weight: 700 !important;
      color: var(--moba-c-titlebar-text) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .close {
      width: 28px !important;
      height: 28px !important;
      border-radius: 8px !important;
      background-color: var(--moba-c-close-btn-bg-08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 14px 14px !important;
      border: 1px solid var(--moba-c-line-25) !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-banner,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .overlay,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashshop-search-btn {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: row !important;
      gap: 10px !important;
      padding: 10px !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-content {
      flex: 1.4 1 0 !important;
      min-width: 0 !important;
      min-height: 0 !important;
      width: auto !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-footer {
      order: -1 !important;
      flex-shrink: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      width: 100% !important;
      height: auto !important;
      padding: 0 !important;
      margin: 0 !important;
      background: none !important;
      border: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashshop-search {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      height: 36px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      background: var(--moba-c-input-bg-72) !important;
      border: 1px solid var(--moba-c-line-30) !important;
      color: var(--moba-c-text) !important;
      font-size: 13px !important;
      outline: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-search-clear {
      height: 36px;
      padding: 0 12px;
      border-radius: 10px;
      background: var(--moba-c-fill-08);
      border: 1px solid var(--moba-c-line-25);
      color: var(--moba-c-text-dim);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu.panel-menu {
      order: 0 !important;
      flex-shrink: 0 !important;
      display: flex !important;
      flex-wrap: nowrap !important;
      /* The client centers this row, which puts overflowing left tabs out of scroll reach. */
      justify-content: flex-start !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      gap: 6px !important;
      padding: 2px 0 4px !important;
      width: 100% !important;
      height: auto !important;
      background: none !important;
      scrollbar-width: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu.panel-menu::-webkit-scrollbar {
      display: none;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu .tab {
      flex: 0 0 auto !important;
      width: auto !important;
      min-width: 0 !important;
      height: 34px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      background: var(--moba-c-fill-08) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-25) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      cursor: pointer !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu .tab.active {
      background: linear-gradient(180deg, var(--moba-c-accent-34), var(--moba-c-accent-deep-28)) !important;
      border-color: var(--moba-c-accent-line-78) !important;
      box-shadow: 0 0 12px var(--moba-c-accent-22), inset 0 1px 0 var(--moba-c-glint-35) !important;
      color: var(--moba-c-text-selected) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu .tab[data-moba-empty="1"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items.panel-items {
      order: 1 !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)) !important;
      align-content: start !important;
      gap: 8px !important;
      padding: 2px 4px 4px 0 !important;
      background: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      min-height: 92px !important;
      padding: 8px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg-68) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-22) !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: space-between !important;
      gap: 6px !important;
      cursor: pointer !important;
      user-select: none !important;
      -webkit-user-select: none !important;
      touch-action: pan-y !important;
      margin: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item[data-moba-filtered="1"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item:active {
      transform: scale(0.98);
      border-color: var(--moba-c-accent-line-65) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .top-con {
      width: 100% !important;
      height: auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-name {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text) !important;
      line-height: 1.25 !important;
      display: -webkit-box !important;
      -webkit-line-clamp: 2 !important;
      -webkit-box-orient: vertical !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .lower-con {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      width: 100% !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-left-img {
      width: 36px !important;
      height: 36px !important;
      flex-shrink: 0 !important;
      border-radius: 8px !important;
      background-color: var(--moba-c-icon-bg-75) !important;
      background-size: contain !important;
      background-repeat: no-repeat !important;
      background-position: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-right-desc {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: flex-end !important;
      gap: 4px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-desc-price span {
      font-size: 12.5px !important;
      font-weight: 700 !important;
      color: var(--moba-c-accent-icon) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-desc-price span::after {
      content: " C";
      font-size: 11px;
      color: var(--moba-c-text-muted);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .add-to-cart {
      min-height: 28px !important;
      padding: 3px 10px !important;
      border-radius: 8px !important;
      background: var(--moba-c-accent-22) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-accent-line-45) !important;
      color: var(--moba-c-control-text) !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-empty-search {
      grid-column: 1 / -1;
      text-align: center;
      padding: 24px 12px;
      color: var(--moba-c-text-muted);
      font-size: 13px;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination {
      order: 2 !important;
      flex-shrink: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      padding: 2px 0 !important;
      width: 100% !important;
      height: auto !important;
      background: none !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 12px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .pagi-handler {
      min-width: 32px !important;
      min-height: 30px !important;
      border-radius: 8px !important;
      background: var(--moba-c-fill-08) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-25) !important;
      color: var(--moba-c-text-soft) !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .go-first::after { content: "«"; }
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .go-prev::after { content: "‹"; }
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .go-next::after { content: "›"; }
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .go-last::after { content: "»"; }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart {
      flex: 0.95 1 0 !important;
      min-width: 268px !important;
      max-width: 360px !important;
      height: 100% !important;
      min-height: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      padding: 10px !important;
      border-radius: 12px !important;
      background: var(--moba-c-cart-bg) !important;
      border: 1px solid var(--moba-c-line-20) !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-cart-summary-bar {
      display: none;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-header {
      flex-shrink: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      width: 100% !important;
      height: auto !important;
      padding-bottom: 6px !important;
      border-bottom: 1px solid var(--moba-c-line-16) !important;
      background: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-header-title {
      font-size: 13.5px !important;
      font-weight: 700 !important;
      color: var(--moba-c-titlebar-text) !important;
      /* The game shadows this title in black for its own dark header. */
      text-shadow: var(--moba-t-cart-title-shadow) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-charging-view {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashpoint.view-cash-point span {
      font-size: 13px !important;
      font-weight: 700 !important;
      color: var(--moba-c-accent-icon) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashpoint.view-cash-point span::after {
      content: " C";
      font-size: 11px;
      color: var(--moba-c-text-muted);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-charge-btn {
      padding: 3px 8px !important;
      border-radius: 6px !important;
      background: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-line-25) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 11px !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-body {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      background: none !important;
      background-image: none !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      list-style: none !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item {
      width: 100% !important;
      height: auto !important;
      padding: 8px !important;
      border-radius: 10px !important;
      background: var(--moba-c-card-bg-72) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-20) !important;
      box-sizing: border-box !important;
      margin: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .inner-item-dt {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      width: 100% !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-dt-img {
      order: 0 !important;
      width: 32px !important;
      height: 32px !important;
      flex-shrink: 0 !important;
      border-radius: 6px !important;
      background-color: var(--moba-c-icon-bg-75) !important;
      background-size: contain !important;
      background-repeat: no-repeat !important;
      background-position: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-dt-desc {
      order: 1 !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-desc-top {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text) !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-counter {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      float: none !important;
      width: auto !important;
      height: auto !important;
      margin: 0 !important;
    }

    /* The client pins these three inside a 17px box, stacking + over -. */
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-counter > * {
      position: static !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-down,
    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-up {
      width: 32px !important;
      height: 30px !important;
      border-radius: 8px !important;
      background: var(--moba-c-fill-08) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-25) !important;
      color: var(--moba-c-text) !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      padding: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-down {
      order: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-down::after {
      content: "−";
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt {
      order: 1 !important;
      min-width: 24px !important;
      text-align: center !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-bright) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-up {
      order: 2 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-up::after {
      content: "+";
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-desc-price {
      font-size: 11.5px !important;
      color: var(--moba-c-accent-icon) !important;
      font-weight: 600 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .delete-item {
      order: 3 !important;
      width: 30px !important;
      height: 30px !important;
      flex-shrink: 0 !important;
      border-radius: 8px !important;
      background: var(--moba-c-danger-tint-18) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-danger-line-35) !important;
      color: var(--moba-c-danger-text-soft) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .delete-item::after {
      content: "×";
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer {
      flex-shrink: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 6px !important;
      padding-top: 8px !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      background: none !important;
      width: 100% !important;
      height: auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer table {
      width: 100% !important;
      border-collapse: collapse !important;
      font-size: 12px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer td.txt {
      color: var(--moba-c-text-muted) !important;
      padding: 2px 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer td.value {
      text-align: right !important;
      color: var(--moba-c-text) !important;
      font-weight: 600 !important;
      padding: 2px 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #use-free-points {
      width: 66px !important;
      height: 28px !important;
      padding: 0 6px !important;
      border-radius: 6px !important;
      background: var(--moba-c-input-bg-85) !important;
      border: 1px solid var(--moba-c-line-35) !important;
      color: var(--moba-c-text) !important;
      font-size: 12px !important;
      text-align: right !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-max-free-points-btn {
      margin-left: 4px;
      height: 28px;
      padding: 0 8px;
      border-radius: 6px;
      background: var(--moba-c-accent-22);
      border: 1px solid var(--moba-c-accent-line-50);
      color: var(--moba-c-control-text);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-max-free-points-btn[aria-pressed="true"] {
      background: var(--moba-c-accent-45);
      border-color: var(--moba-c-accent-icon);
      color: var(--moba-c-text-selected);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-cart-warning {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--moba-c-danger-text-soft);
      background: var(--moba-c-danger-tint-14);
      border: 1px solid var(--moba-c-danger-line-35);
      border-radius: 8px;
      padding: 5px 8px;
      display: none;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-cart-warning.visible {
      display: block;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .cart-footer-action {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      margin-top: 2px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .total-price span {
      font-size: 15px !important;
      font-weight: 800 !important;
      color: var(--moba-c-accent-icon) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #purchase-btn {
      flex: 1 1 auto !important;
      min-height: 40px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      background: var(--moba-t-action-image, none) !important;
      border: 1px solid var(--moba-c-accent-line-80) !important;
      color: var(--moba-c-on-primary) !important;
      font-size: 13.5px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #purchase-btn:disabled {
      ${buildOffStateCss({ opacity: 0.45, fill: "none", text: "var(--moba-c-on-primary)", important: " !important" })}
      cursor: not-allowed !important;
      filter: var(--moba-t-off-filter, grayscale(0.6)) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-shop-toast {
      position: absolute;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%);
      z-index: 40;
      padding: 8px 14px;
      border-radius: 10px;
      background: var(--moba-c-toast-danger-bg);
      border: 1px solid var(--moba-c-danger-line-65);
      color: var(--moba-c-on-danger);
      font-size: 12.5px;
      font-weight: 600;
      box-shadow: 0 8px 24px var(--moba-c-shade-55);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.18s ease;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-shop-toast.visible {
      opacity: 1;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-overlay {
      position: absolute;
      inset: 0;
      z-index: 50;
      background: var(--moba-c-scrim);
      backdrop-filter: var(--moba-t-win-blur-sm, none);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-overlay.visible {
      display: flex;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-card {
      width: min(320px, 100%);
      padding: 16px;
      border-radius: 14px;
      background: linear-gradient(170deg, var(--moba-c-surface-top-98), var(--moba-c-surface-bottom-98));
      border: 1px solid var(--moba-c-line-40);
      box-shadow: 0 18px 42px var(--moba-c-shade-65);
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: var(--moba-c-text);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-rows {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      color: var(--moba-c-text-dim);
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--moba-c-well-75);
      border: 1px solid var(--moba-c-line-16);
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-row {
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-actions {
      display: flex;
      gap: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-cancel {
      flex: 1;
      min-height: 38px;
      border-radius: 10px;
      background: var(--moba-c-fill-08);
      border: 1px solid var(--moba-c-line-25);
      color: var(--moba-c-text-soft);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-ok {
      flex: 1.3;
      min-height: 38px;
      border-radius: 10px;
      background: linear-gradient(180deg, var(--moba-c-action-from-50), var(--moba-c-action-to-50));
      border: 1px solid var(--moba-c-accent-line-85);
      color: var(--moba-c-on-primary);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }

    @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel {
        flex-direction: column !important;
        gap: 6px !important;
        padding: 8px !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-content {
        flex: 1 1 auto !important;
        min-height: 0 !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart {
        flex: 0 0 auto !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        height: auto !important;
        padding: 8px !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-cart-summary-bar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        min-height: 38px !important;
        cursor: pointer !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-left {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 700;
        color: var(--moba-c-control-text);
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-total {
        font-size: 13.5px;
        font-weight: 800;
        color: var(--moba-c-accent-icon);
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-toggle {
        padding: 4px 10px;
        border-radius: 8px;
        background: var(--moba-c-accent-20);
        border: 1px solid var(--moba-c-accent-line-45);
        color: var(--moba-c-control-text);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-buy {
        padding: 4px 12px;
        min-height: 28px;
        border-radius: 8px;
        --moba-summary-buy-bg: linear-gradient(180deg, var(--moba-c-action-from-48), var(--moba-c-action-to-48));
        background: var(--moba-summary-buy-bg);
        border: 1px solid var(--moba-c-accent-line-80);
        color: var(--moba-c-on-primary);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-buy:disabled {
        ${buildOffStateCss({ opacity: 0.45, fill: "var(--moba-summary-buy-bg)", text: "var(--moba-c-on-primary)" })}
        cursor: not-allowed;
        filter: var(--moba-t-off-filter, grayscale(0.6));
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop:not([data-moba-cart-open="1"]) .panel-cart-header,
      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop:not([data-moba-cart-open="1"]) .panel-cart-body,
      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop:not([data-moba-cart-open="1"]) .panel-cart-footer {
        display: none !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop[data-moba-cart-open="1"] .panel-cart {
        max-height: 62dvh !important;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop[data-moba-cart-open="1"] .panel-cart-body {
        max-height: 28dvh !important;
      }
    }
  ` + CASH_SHOP_PHONE_CSS;
}

function formatPoints(value) {
  return `${value} C`;
}

function computePointsBreakdown({ cashPoints, freePoints, cartTotal, useFreePoints }) {
  const freePointsExceeded = useFreePoints > freePoints;
  const appliedFreePoints = Math.min(freePoints, useFreePoints);
  const cashDue = Math.max(0, cartTotal - appliedFreePoints);
  const deficit = Math.max(0, cashDue - cashPoints);
  return {
    freePointsExceeded,
    appliedFreePoints,
    cashDue,
    deficit,
  };
}

function getPointsState(root, freePointsInput, cartListItems) {
  const cashPoints = parsePoints(root.querySelector("#cashpoint span")?.textContent);
  const freePoints = parsePoints(root.querySelector(".free-point")?.textContent);
  const cartTotal = parsePoints(root.querySelector(".cart-footer-action .total-price span")?.textContent);
  const useFreePoints = Math.max(0, parsePoints(freePointsInput?.value));
  const cartCount = cartListItems ? cartListItems.querySelectorAll(".item[data-index]").length : 0;
  return { cashPoints, freePoints, cartTotal, useFreePoints, cartCount };
}

function selectFirstNonEmptyTab(menuEl, tabs = [...menuEl.querySelectorAll(".tab")]) {
  const activeTab = menuEl.querySelector(".tab.active");
  const nextTab = tabs.find((t) => t.getAttribute("data-moba-empty") !== "1");
  if (nextTab && nextTab !== activeTab) nextTab.click();
}

// Plugins only get {name, root, host}, not the client's item lists, so a category
// is known to be empty only once it has been rendered.
export function showFirstNonEmptyTab(menuEl, itemsEl) {
  const activeTab = menuEl?.querySelector(".tab.active");
  if (!activeTab || !itemsEl) return;
  if (itemsEl.querySelector(".item")) {
    activeTab.removeAttribute("data-moba-empty");
    return;
  }
  activeTab.setAttribute("data-moba-empty", "1");
  for (const tab of menuEl.querySelectorAll(".tab")) {
    if (tab.getAttribute("data-moba-empty") === "1") continue;
    tab.click();
    if (itemsEl.querySelector(".item")) return;
    tab.setAttribute("data-moba-empty", "1");
  }
}

function syncCategoryTabs(menuEl, comp) {
  if (!menuEl) return;
  const tabs = [...menuEl.querySelectorAll(".tab")];
  const catalogList = Array.isArray(comp?.cashShopListItem) ? comp.cashShopListItem : null;
  for (const tab of tabs) {
    if (!tab.textContent.trim() && tab.dataset.title) {
      tab.textContent = tab.dataset.title;
    }
    if (catalogList) {
      const idx = parseInt(tab.dataset.index, 10);
      const entry = catalogList.find((x) => x && x.tabNum === idx);
      if (!entry || !Array.isArray(entry.items) || entry.items.length === 0) {
        tab.setAttribute("data-moba-empty", "1");
      } else {
        tab.removeAttribute("data-moba-empty");
      }
    }
  }
  const activeTab = menuEl.querySelector(".tab.active");
  if (activeTab?.getAttribute("data-moba-empty") === "1") {
    selectFirstNonEmptyTab(menuEl, tabs);
  }
}

function applySearchFilter(itemsEl, searchInput, searchClearBtn) {
  if (!itemsEl) return;
  const q = (searchInput?.value || "").trim().toLowerCase();
  if (searchClearBtn) searchClearBtn.style.display = q ? "" : "none";
  const cards = [...itemsEl.querySelectorAll(".item")];
  let visibleCount = 0;
  for (const card of cards) {
    const name = (card.getAttribute("title") || card.querySelector(".item-name")?.textContent || "").toLowerCase();
    const match = !q || name.includes(q);
    if (match) {
      card.removeAttribute("data-moba-filtered");
      visibleCount += 1;
    } else {
      card.setAttribute("data-moba-filtered", "1");
    }
  }
  let emptyEl = itemsEl.querySelector(".moba-empty-search");
  if (q && cards.length > 0 && visibleCount === 0) {
    if (!emptyEl) {
      emptyEl = document.createElement("div");
      emptyEl.className = "moba-empty-search";
      emptyEl.textContent = "No matching items in this category.";
      itemsEl.appendChild(emptyEl);
    }
  } else if (emptyEl) {
    emptyEl.remove();
  }
}

function createEnhancerDom(root, shopEl, refs) {
  const { panelFooter, cartEl, freePointsInput, cartFooter } = refs;

  let searchClearBtn = panelFooter?.querySelector(".moba-search-clear") || null;
  if (panelFooter && !searchClearBtn) {
    searchClearBtn = document.createElement("button");
    searchClearBtn.type = "button";
    searchClearBtn.className = "moba-search-clear";
    searchClearBtn.textContent = "Clear";
    searchClearBtn.style.display = "none";
    panelFooter.appendChild(searchClearBtn);
  }

  let summaryBar = cartEl?.querySelector(".moba-cart-summary-bar") || null;
  if (cartEl && !summaryBar) {
    summaryBar = document.createElement("div");
    summaryBar.className = "moba-cart-summary-bar";
    summaryBar.innerHTML = `
      <div class="moba-summary-left">
        <span class="moba-summary-count">Cart (0/8)</span>
      </div>
      <div class="moba-summary-right">
        <span class="moba-summary-total">0 C</span>
        <button type="button" class="moba-summary-buy">Purchase</button>
        <button type="button" class="moba-summary-toggle">Expand ▲</button>
      </div>
    `;
    cartEl.prepend(summaryBar);
  }
  const summaryBuyBtn = summaryBar?.querySelector(".moba-summary-buy") || null;

  let maxFreePointsBtn = root.querySelector(".moba-max-free-points-btn");
  if (freePointsInput?.parentElement && !maxFreePointsBtn) {
    maxFreePointsBtn = document.createElement("button");
    maxFreePointsBtn.type = "button";
    maxFreePointsBtn.className = "moba-max-free-points-btn";
    maxFreePointsBtn.textContent = "Max";
    maxFreePointsBtn.setAttribute("aria-pressed", "false");
    freePointsInput.insertAdjacentElement("afterend", maxFreePointsBtn);
  }

  let warningEl = cartFooter?.querySelector(".moba-cart-warning") || null;
  if (cartFooter && !warningEl) {
    warningEl = document.createElement("div");
    warningEl.className = "moba-cart-warning";
    const actionRow = cartFooter.querySelector(".cart-footer-action");
    cartFooter.insertBefore(warningEl, actionRow || null);
  }

  let toastEl = shopEl.querySelector(".moba-shop-toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "moba-shop-toast";
    shopEl.appendChild(toastEl);
  }

  let confirmOverlay = shopEl.querySelector(".moba-confirm-overlay");
  if (!confirmOverlay) {
    confirmOverlay = document.createElement("div");
    confirmOverlay.className = "moba-confirm-overlay";
    confirmOverlay.innerHTML = `
      <div class="moba-confirm-card">
        <div class="moba-confirm-title">Confirm Purchase</div>
        <div class="moba-confirm-rows">
          <div class="moba-confirm-row"><span>Items</span><strong class="moba-confirm-items">0</strong></div>
          <div class="moba-confirm-row"><span>Total</span><strong class="moba-confirm-total">0 C</strong></div>
          <div class="moba-confirm-row"><span>Free Points</span><strong class="moba-confirm-free">0 C</strong></div>
          <div class="moba-confirm-row"><span>Cash Points</span><strong class="moba-confirm-cash">0 C</strong></div>
        </div>
        <div class="moba-confirm-actions">
          <button type="button" class="moba-confirm-cancel">Cancel</button>
          <button type="button" class="moba-confirm-ok">Confirm Buy</button>
        </div>
      </div>
    `;
    shopEl.appendChild(confirmOverlay);
  }

  return {
    searchClearBtn,
    summaryBar,
    summaryBuyBtn,
    maxFreePointsBtn,
    warningEl,
    toastEl,
    confirmOverlay,
  };
}

function syncCartAndValidation(ctx) {
  const {
    root,
    freePointsInput,
    cartListItems,
    cartTitleEl,
    summaryBar,
    summaryBuyBtn,
    maxFreePointsBtn,
    warningEl,
    purchaseBtn,
    state,
  } = ctx;

  const { cashPoints, freePoints, cartTotal, cartCount } = getPointsState(root, freePointsInput, cartListItems);

  if (state.maxFreePointsLocked && freePointsInput) {
    const targetFreePoints = Math.min(freePoints, cartTotal);
    if (parsePoints(freePointsInput.value) !== targetFreePoints) {
      freePointsInput.value = String(targetFreePoints);
    }
  }
  const effectiveFreePoints = Math.max(0, parsePoints(freePointsInput?.value));
  const maxPossibleFreePoints = Math.min(freePoints, cartTotal);
  if (maxFreePointsBtn) {
    maxFreePointsBtn.setAttribute(
      "aria-pressed",
      String(state.maxFreePointsLocked && effectiveFreePoints === maxPossibleFreePoints && maxPossibleFreePoints > 0)
    );
  }

  const label = `Cart (${cartCount}/8)`;
  if (cartTitleEl) cartTitleEl.textContent = label;
  const summaryCount = summaryBar?.querySelector(".moba-summary-count");
  const summaryTotal = summaryBar?.querySelector(".moba-summary-total");
  if (summaryCount) summaryCount.textContent = label;
  if (summaryTotal) summaryTotal.textContent = formatPoints(cartTotal);

  const { freePointsExceeded, cashDue, deficit } = computePointsBreakdown({
    cashPoints,
    freePoints,
    cartTotal,
    useFreePoints: effectiveFreePoints,
  });
  const insufficientPoints = cartCount > 0 && (cashPoints + freePoints < cartTotal || cashDue > cashPoints);

  if (warningEl) {
    if (freePointsExceeded) {
      warningEl.textContent = `Free Points cannot exceed ${formatPoints(freePoints)}`;
      warningEl.classList.add("visible");
    } else if (insufficientPoints) {
      warningEl.textContent = `Insufficient Points (need ${deficit} more C)`;
      warningEl.classList.add("visible");
    } else {
      warningEl.textContent = "";
      warningEl.classList.remove("visible");
    }
  }

  const disabled = cartCount === 0 || insufficientPoints || freePointsExceeded;
  for (const btn of [purchaseBtn, summaryBuyBtn]) {
    if (!btn) continue;
    btn.disabled = disabled;
    btn.setAttribute("aria-disabled", String(disabled));
  }
}

function bindEnhancerEvents(ctx) {
  const {
    root,
    shopEl,
    listen,
    itemsEl,
    searchInput,
    searchClearBtn,
    summaryBar,
    summaryBuyBtn,
    cartListItems,
    freePointsInput,
    maxFreePointsBtn,
    purchaseBtn,
    confirmOverlay,
    showToast,
    state,
  } = ctx;

  if (summaryBar) {
    listen(summaryBar, "click", (e) => {
      if (e.target?.closest?.(".moba-summary-buy")) return;
      const isOpen = shopEl.getAttribute("data-moba-cart-open") === "1";
      if (isOpen) {
        shopEl.removeAttribute("data-moba-cart-open");
      } else {
        shopEl.setAttribute("data-moba-cart-open", "1");
      }
      const toggleBtn = summaryBar.querySelector(".moba-summary-toggle");
      if (toggleBtn) toggleBtn.textContent = isOpen ? "Expand ▲" : "Collapse ▼";
    });
  }

  if (summaryBuyBtn && purchaseBtn) {
    listen(summaryBuyBtn, "click", (e) => {
      e.stopPropagation();
      if (summaryBuyBtn.disabled) return;
      purchaseBtn.click();
    });
  }

  if (searchInput) {
    listen(searchInput, "input", () => applySearchFilter(itemsEl, searchInput, searchClearBtn));
    listen(searchInput, "keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        applySearchFilter(itemsEl, searchInput, searchClearBtn);
      }
    });
  }

  if (searchClearBtn) {
    listen(searchClearBtn, "click", () => {
      if (searchInput) searchInput.value = "";
      applySearchFilter(itemsEl, searchInput, searchClearBtn);
    });
  }

  if (itemsEl) {
    listen(itemsEl, "click", (e) => {
      const card = e.target?.closest?.(".item");
      if (!card) return;
      const itemId = card.dataset.index;
      const { cartCount } = getPointsState(root, freePointsInput, cartListItems);
      const alreadyInCart = Boolean(cartListItems?.querySelector(`.item[data-index="${itemId}"]`));
      if (cartCount >= 8 && !alreadyInCart) {
        e.preventDefault();
        e.stopImmediatePropagation();
        showToast("Cart is full (8/8 items max)");
        return;
      }
      if (!e.target?.closest?.(".add-to-cart")) {
        card.querySelector(".add-to-cart")?.click();
      }
    }, true);
  }

  if (maxFreePointsBtn && freePointsInput) {
    listen(maxFreePointsBtn, "click", () => {
      const { freePoints, cartTotal } = getPointsState(root, freePointsInput, cartListItems);
      const targetFreePoints = Math.min(freePoints, cartTotal);
      if (state.maxFreePointsLocked && parsePoints(freePointsInput.value) === targetFreePoints) {
        state.maxFreePointsLocked = false;
        freePointsInput.value = "0";
      } else {
        state.maxFreePointsLocked = true;
        freePointsInput.value = String(targetFreePoints);
      }
      freePointsInput.dispatchEvent(new Event("input", { bubbles: true }));
      freePointsInput.dispatchEvent(new Event("change", { bubbles: true }));
      syncCartAndValidation(ctx);
    });
    listen(freePointsInput, "input", () => {
      state.maxFreePointsLocked = false;
      syncCartAndValidation(ctx);
    });
  }

  if (purchaseBtn) {
    listen(purchaseBtn, "click", (e) => {
      if (state.bypassConfirm) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const { cashPoints, freePoints, cartTotal, useFreePoints, cartCount } = getPointsState(
        root,
        freePointsInput,
        cartListItems
      );
      if (cartCount === 0 || purchaseBtn.disabled) return;
      const { appliedFreePoints, cashDue } = computePointsBreakdown({
        cashPoints,
        freePoints,
        cartTotal,
        useFreePoints,
      });
      confirmOverlay.querySelector(".moba-confirm-items").textContent = `${cartCount}/8`;
      confirmOverlay.querySelector(".moba-confirm-total").textContent = formatPoints(cartTotal);
      confirmOverlay.querySelector(".moba-confirm-free").textContent = formatPoints(appliedFreePoints);
      confirmOverlay.querySelector(".moba-confirm-cash").textContent = formatPoints(cashDue);
      confirmOverlay.classList.add("visible");
    }, true);
  }

  listen(confirmOverlay.querySelector(".moba-confirm-cancel"), "click", () => {
    confirmOverlay.classList.remove("visible");
  });
  listen(confirmOverlay.querySelector(".moba-confirm-ok"), "click", () => {
    confirmOverlay.classList.remove("visible");
    if (!purchaseBtn) return;
    state.bypassConfirm = true;
    purchaseBtn.click();
    state.bypassConfirm = false;
  });
}

export function attachCashShopEnhancer(root, api, listen, comp) {
  const shopEl = root.querySelector("#CashShop");
  if (!shopEl || shopEl.dataset.mobaCashShopInit === "1") return;
  shopEl.dataset.mobaCashShopInit = "1";

  const refs = {
    menuEl: root.querySelector("#panel-menu"),
    itemsEl: root.querySelector("#panel-items"),
    searchInput: root.querySelector("#cashshop-search"),
    panelFooter: root.querySelector(".panel-footer"),
    cartEl: root.querySelector(".panel-cart"),
    cartListItems: root.querySelector("#cart-list .items"),
    cartTitleEl: root.querySelector(".panel-cart-header-title"),
    freePointsInput: root.querySelector("#use-free-points"),
    purchaseBtn: root.querySelector("#purchase-btn"),
    cartFooter: root.querySelector(".panel-cart-footer"),
  };

  const dom = createEnhancerDom(root, shopEl, refs);
  let toastTimer = null;
  const showToast = (msg) => {
    dom.toastEl.textContent = msg;
    dom.toastEl.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toastEl.classList.remove("visible"), 2200);
  };

  const ctx = {
    root,
    shopEl,
    listen,
    comp,
    ...refs,
    ...dom,
    showToast,
    state: {
      maxFreePointsLocked: false,
      bypassConfirm: false,
    },
  };

  bindEnhancerEvents(ctx);

  const skipEmptyCategory = () => {
    // Closing the shop clears the item list; that says nothing about the category.
    if (!shopEl.isConnected || (refs.searchInput?.value || "").trim()) return;
    showFirstNonEmptyTab(refs.menuEl, refs.itemsEl);
  };

  const obs = new MutationObserver(() => {
    syncCategoryTabs(refs.menuEl, comp);
    skipEmptyCategory();
    applySearchFilter(refs.itemsEl, refs.searchInput, dom.searchClearBtn);
    syncCartAndValidation(ctx);
  });

  for (const el of [refs.menuEl, refs.itemsEl]) {
    if (el) obs.observe(el, { childList: true });
  }
  const subtreeTargets = [
    refs.cartListItems,
    root.querySelector(".cart-footer-action .total-price"),
    root.querySelector("#cashpoint"),
    root.querySelector(".free-point"),
  ];
  for (const el of subtreeTargets) {
    if (el) obs.observe(el, { childList: true, subtree: true, characterData: true });
  }
  api.cleanup(() => obs.disconnect());

  syncCategoryTabs(refs.menuEl, comp);
  // The client renders its default category before the plugin attaches.
  skipEmptyCategory();
  applySearchFilter(refs.itemsEl, refs.searchInput, dom.searchClearBtn);
  syncCartAndValidation(ctx);
}
