import { PAIR_VARS_CSS } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

export const STORAGE_CSS = `
  ${PAIR_VARS_CSS}
  :host([data-moba-win="1"][data-moba-split="storage"]) {
    left: var(--moba-pair-left) !important;
    top: var(--moba-pair-top) !important;
    width: calc(var(--moba-pair-w) * var(--moba-left-ratio) - var(--moba-gap) / 2) !important;
    height: var(--moba-pair-h) !important;
    transform: none !important;
    max-width: none !important;
    max-height: none !important;
    z-index: 4200 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"][data-moba-paired="solo"]) {
    left: 50% !important;
    transform: translateX(-50%) !important;
    width: min(680px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="storage"]:not([data-moba-paired="solo"])) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 8px) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      transform: none !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage {
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel table,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel tbody,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel tr,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .container {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel td:has(.container) {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .content {
    flex: 1 1 auto !important;
    height: auto !important;
    max-height: none !important;
    min-height: 0 !important;
    overflow-y: auto !important;
  }
` + phoneOnly(`
  /* The list gets the height: the frame around it shrinks. */
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel {
    padding-top: 4px !important;
    padding-bottom: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer {
    min-height: 28px !important;
    padding: 3px 8px !important;
  }
  /* Live check at 822x370: the category tabs were 86px tall (66px buttons) and the search input
     44px, which left the item list about 22px high. Keep every control at the 34px touch minimum. */
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .tabs {
    min-height: 0 !important;
    padding: 4px 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .tabs button {
    min-height: 34px !important;
    height: 34px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .search-input {
    min-height: 0 !important;
    height: 34px !important;
  }
  /* The footer's row was stacked (count, then search, then Close storage). Put them on one row:
     count, search field, Search, Close storage. */
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer tr:has(.search-container) {
    flex: 0 0 auto !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer tr:has(.search-container) > td:first-child {
    flex: 0 0 auto !important;
    width: auto !important;
    min-width: 64px !important;
    display: block !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer tr:has(.search-container) > td:last-child {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer .search-container {
    flex: 1 1 auto !important;
    min-width: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer .search-input {
    width: 100% !important;
    min-width: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .footer .close {
    flex: 0 0 auto !important;
    width: auto !important;
    min-width: 96px !important;
  }
  /* Alone, Storage has its own Close storage button, so it can use the whole height (the pair
     layout keeps y=58 so the top HUD buttons stay reachable). */
  :host([data-moba-win="1"][data-moba-split="storage"][data-moba-paired="solo"]) {
    top: calc(var(--moba-vtop, 0px) + 6px) !important;
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
`);
