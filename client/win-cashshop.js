function parsePoints(text) {
  const m = String(text || "").replace(/,/g, "").match(/-?\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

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
      color: #e0f2fe !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .titlebar .close {
      width: 28px !important;
      height: 28px !important;
      border-radius: 8px !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 14px 14px !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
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
      background: rgba(15, 23, 42, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.3) !important;
      color: #f1f5f9 !important;
      font-size: 13px !important;
      outline: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-search-clear {
      height: 36px;
      padding: 0 12px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(148, 197, 255, 0.25);
      color: #cbd5e1;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu.panel-menu {
      order: 0 !important;
      flex-shrink: 0 !important;
      display: flex !important;
      flex-wrap: nowrap !important;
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
      background: rgba(255, 255, 255, 0.08) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      color: #cbd5e1 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      cursor: pointer !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-menu .tab.active {
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.34), rgba(14, 116, 144, 0.28)) !important;
      border-color: rgba(125, 211, 252, 0.78) !important;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(224, 242, 254, 0.35) !important;
      color: #ffffff !important;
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
      background: rgba(15, 23, 42, 0.68) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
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
      border-color: rgba(125, 211, 252, 0.65) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .top-con {
      width: 100% !important;
      height: auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-name {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: #f1f5f9 !important;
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
      background-color: rgba(30, 41, 59, 0.75) !important;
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
      color: #7dd3fc !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .item-desc-price span::after {
      content: " C";
      font-size: 11px;
      color: #94a3b8;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #panel-items .item .add-to-cart {
      min-height: 28px !important;
      padding: 3px 10px !important;
      border-radius: 8px !important;
      background: rgba(56, 189, 248, 0.22) !important;
      background-image: none !important;
      border: 1px solid rgba(125, 211, 252, 0.45) !important;
      color: #e0f2fe !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-empty-search {
      grid-column: 1 / -1;
      text-align: center;
      padding: 24px 12px;
      color: #94a3b8;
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
      color: #cbd5e1 !important;
      font-size: 12px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-pagination .pagi-handler {
      min-width: 32px !important;
      min-height: 30px !important;
      border-radius: 8px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      color: #e2e8f0 !important;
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
      background: rgba(10, 16, 30, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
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
      border-bottom: 1px solid rgba(148, 197, 255, 0.16) !important;
      background: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-header-title {
      font-size: 13.5px !important;
      font-weight: 700 !important;
      color: #e0f2fe !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-charging-view {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashpoint.view-cash-point span {
      font-size: 13px !important;
      font-weight: 700 !important;
      color: #7dd3fc !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cashpoint.view-cash-point span::after {
      content: " C";
      font-size: 11px;
      color: #94a3b8;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-charge-btn {
      padding: 3px 8px !important;
      border-radius: 6px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      color: #cbd5e1 !important;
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
      background: rgba(15, 23, 42, 0.72) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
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
      background-color: rgba(30, 41, 59, 0.75) !important;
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
      color: #f1f5f9 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-counter {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-down {
      order: 0 !important;
      width: 32px !important;
      height: 30px !important;
      border-radius: 8px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      color: #f1f5f9 !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      padding: 0 !important;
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
      color: #ffffff !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-up {
      order: 2 !important;
      width: 32px !important;
      height: 30px !important;
      border-radius: 8px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      color: #f1f5f9 !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      padding: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-cnt-up::after {
      content: "+";
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .item-desc-price {
      font-size: 11.5px !important;
      color: #7dd3fc !important;
      font-weight: 600 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #cart-list .items .delete-item {
      order: 3 !important;
      width: 30px !important;
      height: 30px !important;
      flex-shrink: 0 !important;
      border-radius: 8px !important;
      background: rgba(239, 68, 68, 0.18) !important;
      background-image: none !important;
      border: 1px solid rgba(248, 113, 113, 0.35) !important;
      color: #fca5a5 !important;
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
      border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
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
      color: #94a3b8 !important;
      padding: 2px 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .panel-cart-footer td.value {
      text-align: right !important;
      color: #f1f5f9 !important;
      font-weight: 600 !important;
      padding: 2px 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #use-free-points {
      width: 66px !important;
      height: 28px !important;
      padding: 0 6px !important;
      border-radius: 6px !important;
      background: rgba(15, 23, 42, 0.85) !important;
      border: 1px solid rgba(148, 197, 255, 0.35) !important;
      color: #f1f5f9 !important;
      font-size: 12px !important;
      text-align: right !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-max-fp-btn {
      margin-left: 4px;
      height: 28px;
      padding: 0 8px;
      border-radius: 6px;
      background: rgba(56, 189, 248, 0.22);
      border: 1px solid rgba(125, 211, 252, 0.5);
      color: #e0f2fe;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-max-fp-btn[aria-pressed="true"] {
      background: rgba(56, 189, 248, 0.45);
      border-color: #7dd3fc;
      color: #ffffff;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-cart-warning {
      font-size: 11.5px;
      font-weight: 600;
      color: #fca5a5;
      background: rgba(239, 68, 68, 0.14);
      border: 1px solid rgba(248, 113, 113, 0.35);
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
      color: #7dd3fc !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #purchase-btn {
      flex: 1 1 auto !important;
      min-height: 40px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.45), rgba(14, 116, 144, 0.45)) !important;
      background-image: none !important;
      border: 1px solid rgba(125, 211, 252, 0.8) !important;
      color: #ffffff !important;
      font-size: 13.5px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop #purchase-btn:disabled {
      opacity: 0.45 !important;
      cursor: not-allowed !important;
      filter: grayscale(0.6) !important;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-shop-toast {
      position: absolute;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%);
      z-index: 40;
      padding: 8px 14px;
      border-radius: 10px;
      background: rgba(127, 29, 29, 0.94);
      border: 1px solid rgba(248, 113, 113, 0.65);
      color: #fee2e2;
      font-size: 12.5px;
      font-weight: 600;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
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
      background: rgba(4, 8, 18, 0.72);
      backdrop-filter: blur(4px);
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
      background: linear-gradient(170deg, rgba(20, 29, 48, 0.98), rgba(10, 14, 24, 0.98));
      border: 1px solid rgba(148, 197, 255, 0.4);
      box-shadow: 0 18px 42px rgba(0, 0, 0, 0.65);
      display: flex;
      flex-direction: column;
      gap: 10px;
      color: #f1f5f9;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-title {
      font-size: 15px;
      font-weight: 700;
      color: #e0f2fe;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-rows {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      color: #cbd5e1;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(148, 197, 255, 0.16);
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
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(148, 197, 255, 0.25);
      color: #e2e8f0;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-confirm-ok {
      flex: 1.3;
      min-height: 38px;
      border-radius: 10px;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.5), rgba(14, 116, 144, 0.5));
      border: 1px solid rgba(125, 211, 252, 0.85);
      color: #ffffff;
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
        color: #e0f2fe;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-total {
        font-size: 13.5px;
        font-weight: 800;
        color: #7dd3fc;
      }

      :host([data-moba-win="1"][data-moba-split="cashshop"]) #CashShop .moba-summary-toggle {
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(56, 189, 248, 0.2);
        border: 1px solid rgba(125, 211, 252, 0.45);
        color: #e0f2fe;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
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
  `;
}

export function attachCashShopEnhancer(root, api, listen, comp) {
  const shopEl = root.querySelector("#CashShop");
  if (!shopEl || shopEl.dataset.mobaCashShopInit === "1") return;
  shopEl.dataset.mobaCashShopInit = "1";

  const menuEl = root.querySelector("#panel-menu");
  const itemsEl = root.querySelector("#panel-items");
  const searchInput = root.querySelector("#cashshop-search");
  const panelFooter = root.querySelector(".panel-footer");
  const cartEl = root.querySelector(".panel-cart");
  const cartListItems = root.querySelector("#cart-list .items");
  const cartTitleEl = root.querySelector(".panel-cart-header-title");
  const freePointsInput = root.querySelector("#use-free-points");
  const purchaseBtn = root.querySelector("#purchase-btn");
  const cartFooter = root.querySelector(".panel-cart-footer");

  // 1. Inject search clear button
  let searchClearBtn = null;
  if (panelFooter && !panelFooter.querySelector(".moba-search-clear")) {
    searchClearBtn = document.createElement("button");
    searchClearBtn.type = "button";
    searchClearBtn.className = "moba-search-clear";
    searchClearBtn.textContent = "Clear";
    searchClearBtn.style.display = "none";
    panelFooter.appendChild(searchClearBtn);
  }

  // 2. Inject portrait collapsible Cart Summary Bar
  let summaryBar = cartEl?.querySelector(".moba-cart-summary-bar");
  if (cartEl && !summaryBar) {
    summaryBar = document.createElement("div");
    summaryBar.className = "moba-cart-summary-bar";
    summaryBar.innerHTML = `
      <div class="moba-summary-left">
        <span class="moba-summary-count">Cart (0/8)</span>
      </div>
      <div class="moba-summary-right">
        <span class="moba-summary-total">0 C</span>
        <button type="button" class="moba-summary-toggle">Expand ▲</button>
      </div>
    `;
    cartEl.prepend(summaryBar);
  }

  // 3. Inject 1-tap Max Free Points button
  let maxFpBtn = root.querySelector(".moba-max-fp-btn");
  if (freePointsInput?.parentElement && !maxFpBtn) {
    maxFpBtn = document.createElement("button");
    maxFpBtn.type = "button";
    maxFpBtn.className = "moba-max-fp-btn";
    maxFpBtn.textContent = "Max";
    maxFpBtn.setAttribute("aria-pressed", "false");
    freePointsInput.insertAdjacentElement("afterend", maxFpBtn);
  }

  // 4. Inject insufficient-balance warning
  let warningEl = cartFooter?.querySelector(".moba-cart-warning");
  if (cartFooter && !warningEl) {
    warningEl = document.createElement("div");
    warningEl.className = "moba-cart-warning";
    const actionRow = cartFooter.querySelector(".cart-footer-action");
    cartFooter.insertBefore(warningEl, actionRow || null);
  }

  // 5. Inject inline toast for 8/8 cart-full feedback
  let toastEl = shopEl.querySelector(".moba-shop-toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "moba-shop-toast";
    shopEl.appendChild(toastEl);
  }
  let toastTimer = null;
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2200);
  };

  // 6. Inject lightweight Buy confirmation overlay
  let confirmOverlay = shopEl.querySelector(".moba-confirm-overlay");
  if (!confirmOverlay) {
    confirmOverlay = document.createElement("div");
    confirmOverlay.className = "moba-confirm-overlay";
    confirmOverlay.innerHTML = `
      <div class="moba-confirm-card">
        <div class="moba-confirm-title">Confirm Purchase</div>
        <div class="moba-confirm-rows">
          <div class="moba-confirm-row"><span>Items</span><strong class="moba-cf-items">0</strong></div>
          <div class="moba-confirm-row"><span>Total</span><strong class="moba-cf-total">0 C</strong></div>
          <div class="moba-confirm-row"><span>Free Points</span><strong class="moba-cf-free">0 C</strong></div>
          <div class="moba-confirm-row"><span>Cash Points</span><strong class="moba-cf-cash">0 C</strong></div>
        </div>
        <div class="moba-confirm-actions">
          <button type="button" class="moba-confirm-cancel">Cancel</button>
          <button type="button" class="moba-confirm-ok">Confirm Buy</button>
        </div>
      </div>
    `;
    shopEl.appendChild(confirmOverlay);
  }

  // Populate category tab labels from data-title and hide known-empty tabs
  const syncCategoryTabs = () => {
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
    // If active tab is empty, switch to first non-empty tab
    const activeTab = menuEl.querySelector(".tab.active");
    if (activeTab?.getAttribute("data-moba-empty") === "1") {
      const firstVisible = tabs.find((t) => t.getAttribute("data-moba-empty") !== "1");
      if (firstVisible) firstVisible.click();
    }
  };

  // Client-side search filter
  const applySearchFilter = () => {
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
  };

  const getPointsState = () => {
    const cashPoints = parsePoints(root.querySelector("#cashpoint span")?.textContent);
    const freePoints = parsePoints(root.querySelector(".free-point")?.textContent);
    const cartTotal = parsePoints(root.querySelector(".cart-footer-action .total-price span")?.textContent);
    const rawUseFp = parsePoints(freePointsInput?.value);
    const useFp = Math.max(0, rawUseFp);
    const cartCount = cartListItems ? cartListItems.querySelectorAll(".item[data-index]").length : 0;
    return { cashPoints, freePoints, cartTotal, useFp, cartCount };
  };

  let maxFpLocked = false;
  const syncCartAndValidation = () => {
    const { cashPoints, freePoints, cartTotal, useFp, cartCount } = getPointsState();

    if (maxFpLocked && freePointsInput) {
      const targetFp = Math.min(freePoints, cartTotal);
      if (parsePoints(freePointsInput.value) !== targetFp) {
        freePointsInput.value = String(targetFp);
      }
    }
    const effectiveFp = Math.max(0, parsePoints(freePointsInput?.value));
    const maxPossibleFp = Math.min(freePoints, cartTotal);
    if (maxFpBtn) {
      maxFpBtn.setAttribute("aria-pressed", String(maxFpLocked && effectiveFp === maxPossibleFp && maxPossibleFp > 0));
    }

    const label = `Cart (${cartCount}/8)`;
    if (cartTitleEl) cartTitleEl.textContent = label;
    const sumCount = summaryBar?.querySelector(".moba-summary-count");
    const sumTotal = summaryBar?.querySelector(".moba-summary-total");
    if (sumCount) sumCount.textContent = label;
    if (sumTotal) sumTotal.textContent = `${cartTotal} C`;

    const fpExceeded = effectiveFp > freePoints;
    const cashDue = Math.max(0, cartTotal - effectiveFp);
    const insufficient = cartCount > 0 && (cashPoints + freePoints < cartTotal || cashDue > cashPoints || fpExceeded);

    if (warningEl) {
      if (fpExceeded) {
        warningEl.textContent = `Free Points cannot exceed ${freePoints} C`;
        warningEl.classList.add("visible");
      } else if (insufficient) {
        const deficit = Math.max(0, cashDue - cashPoints);
        warningEl.textContent = `Insufficient Points (need ${deficit} more C)`;
        warningEl.classList.add("visible");
      } else {
        warningEl.textContent = "";
        warningEl.classList.remove("visible");
      }
    }

    if (purchaseBtn) {
      const disabled = cartCount === 0 || insufficient;
      purchaseBtn.disabled = disabled;
      purchaseBtn.setAttribute("aria-disabled", String(disabled));
    }
  };

  // Portrait summary bar expand/collapse
  if (summaryBar) {
    listen(summaryBar, "click", () => {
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

  // Search input & clear
  if (searchInput) {
    listen(searchInput, "input", applySearchFilter);
    listen(searchInput, "keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        applySearchFilter();
      }
    });
  }
  if (searchClearBtn) {
    listen(searchClearBtn, "click", () => {
      if (searchInput) searchInput.value = "";
      applySearchFilter();
    });
  }

  // Tap item card -> add to cart (and 8/8 feedback)
  if (itemsEl) {
    listen(itemsEl, "click", (e) => {
      const card = e.target?.closest?.(".item");
      if (!card) return;
      const itemId = card.dataset.index;
      const { cartCount } = getPointsState();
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

  // Max Free Points toggle
  if (maxFpBtn && freePointsInput) {
    listen(maxFpBtn, "click", () => {
      const { freePoints, cartTotal } = getPointsState();
      const targetFp = Math.min(freePoints, cartTotal);
      if (maxFpLocked && parsePoints(freePointsInput.value) === targetFp) {
        maxFpLocked = false;
        freePointsInput.value = "0";
      } else {
        maxFpLocked = true;
        freePointsInput.value = String(targetFp);
      }
      freePointsInput.dispatchEvent(new Event("input", { bubbles: true }));
      freePointsInput.dispatchEvent(new Event("change", { bubbles: true }));
      syncCartAndValidation();
    });
    listen(freePointsInput, "input", () => {
      maxFpLocked = false;
      syncCartAndValidation();
    });
  }

  // Lightweight Buy confirmation prompt
  let bypassConfirm = false;
  if (purchaseBtn) {
    listen(purchaseBtn, "click", (e) => {
      if (bypassConfirm) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const { freePoints, cartTotal, useFp, cartCount } = getPointsState();
      if (cartCount === 0 || purchaseBtn.disabled) return;
      const appliedFp = Math.min(freePoints, useFp);
      const cashDue = Math.max(0, cartTotal - appliedFp);
      confirmOverlay.querySelector(".moba-cf-items").textContent = `${cartCount}/8`;
      confirmOverlay.querySelector(".moba-cf-total").textContent = `${cartTotal} C`;
      confirmOverlay.querySelector(".moba-cf-free").textContent = `${appliedFp} C`;
      confirmOverlay.querySelector(".moba-cf-cash").textContent = `${cashDue} C`;
      confirmOverlay.classList.add("visible");
    }, true);
  }

  listen(confirmOverlay.querySelector(".moba-confirm-cancel"), "click", () => {
    confirmOverlay.classList.remove("visible");
  });
  listen(confirmOverlay.querySelector(".moba-confirm-ok"), "click", () => {
    confirmOverlay.classList.remove("visible");
    if (!purchaseBtn) return;
    bypassConfirm = true;
    purchaseBtn.click();
    bypassConfirm = false;
  });

  // Observe dynamic updates to items, cart, and points
  const obs = new MutationObserver(() => {
    // Check if active tab rendered 0 items without search query -> mark empty
    if (menuEl && itemsEl && !(searchInput?.value || "").trim()) {
      const activeTab = menuEl.querySelector(".tab.active");
      const hasEmptyMsg = itemsEl.querySelector(".moba-empty-search");
      if (activeTab && !hasEmptyMsg && itemsEl.children.length === 0) {
        activeTab.setAttribute("data-moba-empty", "1");
        const nextTab = [...menuEl.querySelectorAll(".tab")].find((t) => t.getAttribute("data-moba-empty") !== "1");
        if (nextTab && nextTab !== activeTab) nextTab.click();
      }
    }
    applySearchFilter();
    syncCartAndValidation();
  });
  if (itemsEl) obs.observe(itemsEl, { childList: true });
  if (cartListItems) obs.observe(cartListItems, { childList: true, subtree: true, characterData: true });
  const totalSpan = root.querySelector(".cart-footer-action .total-price");
  if (totalSpan) obs.observe(totalSpan, { childList: true, subtree: true, characterData: true });
  const cashPtEl = root.querySelector("#cashpoint");
  if (cashPtEl) obs.observe(cashPtEl, { childList: true, subtree: true, characterData: true });
  const freePtEl = root.querySelector(".free-point");
  if (freePtEl) obs.observe(freePtEl, { childList: true, subtree: true, characterData: true });
  api.cleanup(() => obs.disconnect());

  syncCategoryTabs();
  applySearchFilter();
  syncCartAndValidation();
}
