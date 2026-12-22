import { phoneOnly } from "./phone-layout.js";

const CHECK_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E")`;

const COMPACT_PAIR_VARS = `
  :host([data-moba-win="1"][data-moba-split^="quest"]) {
    --q-pair-w: min(740px, calc(var(--ro-view-width, 100vw) - 24px));
    --q-pair-h: min(420px, calc(var(--ro-view-height, 100dvh) - 48px));
    --q-pair-left: calc((var(--ro-view-width, 100vw) - var(--q-pair-w)) / 2);
    --q-gap: 10px;
  }
`;

const QUEST = `:host([data-moba-win="1"][data-moba-split="quest"])`;
const QUEST_INFO = `:host([data-moba-win="1"][data-moba-split="questinfo"])`;

// A phone has half the height: the pair is as tall as the screen allows and the chrome is slimmer.
const PHONE_PAIR_HEIGHT = `
  :host([data-moba-win="1"][data-moba-split^="quest"]) {
    --q-pair-h: calc(var(--ro-view-height, 100dvh) - 16px);
  }
`;

const QUEST_PHONE_CSS = phoneOnly(`
  ${PHONE_PAIR_HEIGHT}
  ${QUEST} {
    height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${QUEST} #Quest .quest-top-panel {
    min-height: 34px !important;
    padding: 3px 8px 3px 36px !important;
  }
  ${QUEST} #Quest .quest-top-panel .moba-quest-close {
    width: 28px !important;
    min-width: 28px !important;
    height: 28px !important;
    min-height: 28px !important;
  }
  ${QUEST} #Quest .quest-left-panel {
    padding: 5px 10px !important;
  }
  ${QUEST} #Quest .quest-menu-item {
    height: 28px !important;
    min-height: 28px !important;
    max-height: 28px !important;
  }
  ${QUEST} #Quest .quest-right-panel {
    width: calc(100% - 12px) !important;
    margin: 6px !important;
    padding: 6px !important;
  }
  ${QUEST} #Quest .quest-right-panel .quest-list > li {
    min-height: 44px !important;
    padding-top: 6px !important;
    padding-bottom: 6px !important;
  }
  ${QUEST} #Quest .quest-bottom-panel {
    min-height: 38px !important;
    padding: 4px 12px !important;
  }
`);

export const QUEST_CSS = `
  ${COMPACT_PAIR_VARS}
  :host([data-moba-win="1"][data-moba-split="quest"]) {
    left: 50% !important;
    top: 50% !important;
    transform: translate(-50%, -50%) !important;
    width: min(440px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    height: min(400px, calc(var(--ro-view-height, 100dvh) - 48px)) !important;
    max-width: none !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 32px) !important;
    border-radius: 16px !important;
    overflow: hidden !important;
    z-index: 4200 !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"][data-moba-paired="pair"]) {
    left: var(--q-pair-left) !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    width: calc(var(--q-pair-w) * 0.48 - var(--q-gap) / 2) !important;
    height: var(--q-pair-h) !important;
    max-height: none !important;
  }
  @media (max-width: 720px) {
    :host([data-moba-win="1"][data-moba-split="quest"][data-moba-paired="pair"]) {
      left: 50% !important;
      top: calc(var(--ro-view-top, 0px) + 12px) !important;
      transform: translateX(-50%) !important;
      width: min(440px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: calc((var(--ro-view-height, 100dvh) - 34px) * 0.47) !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) .ui-component-root {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    background: transparent !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest {
    position: relative !important;
    inset: auto !important;
    flex: 1 1 auto !important;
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
  }

  /* Note: In roBrowser, #Quest > .titlebar wraps the entire window */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest > .titlebar {
    position: relative !important;
    flex: 1 1 auto !important;
    width: 100% !important;
    height: 100% !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    background: transparent !important;
    background-image: none !important;
    border: none !important;
    overflow: hidden !important;
    box-sizing: border-box !important;
  }

  /* Header bar (.quest-top-panel) */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-top-panel {
    position: relative !important;
    float: none !important;
    inset: auto !important;
    flex-shrink: 0 !important;
    width: 100% !important;
    height: auto !important;
    min-height: 38px !important;
    margin: 0 !important;
    padding: 6px 10px 6px 36px !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 8px !important;
    background-color: var(--moba-c-titlebar-dense-base) !important;
    background-image: url("ICON_QUEST_PLACEHOLDER"), var(--moba-t-titlebar-dense-fill) !important;
    background-repeat: no-repeat, no-repeat !important;
    background-size: 18px 18px, 100% 100% !important;
    background-position: 12px center, 0 0 !important;
    border-top: none !important;
    border-bottom: 1px solid var(--moba-c-line-22) !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-top-panel .quest-top-panel-text {
    margin: 0 !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--moba-c-titlebar-text) !important;
    line-height: 1.2 !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-top-panel .moba-quest-close {
    width: 28px !important;
    min-width: 28px !important;
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 !important;
    margin-left: auto !important;
    border-radius: 999px !important;
    background: var(--moba-c-close-btn-bg) !important;
    border: 1px solid var(--moba-c-line-36) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-top-panel .moba-quest-close::after {
    content: "";
    width: 14px;
    height: 14px;
    background-image: url("ICON_CLOSE_PLACEHOLDER");
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
  }

  /* Compact horizontal segmented tabs (.quest-left-panel -> ul.quest-menu) */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-left-panel {
    position: relative !important;
    float: none !important;
    inset: auto !important;
    flex-shrink: 0 !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 7px 10px !important;
    background: var(--moba-c-tabbar-bg-65) !important;
    background-image: none !important;
    border-bottom: 1px solid var(--moba-c-line-18) !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-menu {
    list-style: none !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 5px !important;
    width: 100% !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-menu-item {
    position: relative !important;
    inset: auto !important;
    float: none !important;
    flex: 1 1 0 !important;
    min-width: 0 !important;
    width: auto !important;
    height: 30px !important;
    min-height: 30px !important;
    max-height: 30px !important;
    margin: 0 !important;
    padding: 0 6px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 8px !important;
    background: var(--moba-c-fill-06) !important;
    background-color: var(--moba-c-fill-06) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-20) !important;
    color: var(--moba-c-text-dim) !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    text-align: center !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    cursor: pointer !important;
    box-shadow: none !important;
    box-sizing: border-box !important;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-menu-item:is(.active, .selected, [data-moba-active="1"]) {
    background: linear-gradient(180deg, var(--moba-c-accent-34), var(--moba-c-accent-deep-28)) !important;
    background-color: var(--moba-c-accent-deep-32) !important;
    border-color: var(--moba-c-accent-line-78) !important;
    color: var(--moba-c-text-selected) !important;
    box-shadow: 0 0 10px var(--moba-c-accent-22), inset 0 1px 0 var(--moba-c-glint-35) !important;
  }

  /* Quest list content panel (.quest-right-panel) */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-right-panel {
    position: relative !important;
    float: none !important;
    inset: auto !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
    height: auto !important;
    max-height: none !important;
    width: calc(100% - 16px) !important;
    margin: 8px !important;
    padding: 8px !important;
    display: flex !important;
    flex-direction: column !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    background: var(--moba-c-recess-bg) !important;
    background-color: var(--moba-c-recess-bg) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-16) !important;
    border-radius: 10px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list {
    list-style: none !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list[style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list[style*="display:none"] {
    display: none !important;
  }

  /* Compact quest row cards (bulletproof block + pinned left/right controls) */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-right-panel .quest-list > li {
    position: relative !important;
    float: none !important;
    inset: auto !important;
    display: block !important;
    width: 100% !important;
    height: auto !important;
    min-height: 48px !important;
    margin: 0 !important;
    padding: 8px 68px 8px 44px !important;
    background: var(--moba-c-fill-05) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-16) !important;
    border-radius: 9px !important;
    color: var(--moba-c-text) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: background 0.15s ease, border-color 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-right-panel .quest-list > li:hover,
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-right-panel .quest-list > li.moba-selected {
    background: var(--moba-c-accent-14) !important;
    border-color: var(--moba-c-accent-line-55) !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-icon {
    position: absolute !important;
    left: 8px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    float: none !important;
    width: 28px !important;
    height: 28px !important;
    margin: 0 !important;
    border-radius: 7px !important;
    background: var(--moba-c-accent-12) !important;
    border: 1px solid var(--moba-c-line-22) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-icon-image {
    width: 18px !important;
    height: 18px !important;
    margin: 0 !important;
    background-size: contain !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-title {
    position: static !important;
    float: none !important;
    width: 100% !important;
    max-width: none !important;
    height: auto !important;
    min-width: 0 !important;
    margin: 0 0 2px 0 !important;
    padding: 0 !important;
    display: block !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-title-text {
    margin: 0 !important;
    display: block !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-gold) !important;
    line-height: 1.25 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-summary {
    position: static !important;
    float: none !important;
    width: 100% !important;
    max-width: none !important;
    height: auto !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-summary-text {
    margin: 0 !important;
    display: block !important;
    font-size: 11px !important;
    color: var(--moba-c-text-muted) !important;
    line-height: 1.25 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }

  /* Modern Eye & Active/Track Toggle Controls */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-display {
    position: absolute !important;
    right: 34px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    float: none !important;
    width: 26px !important;
    height: 26px !important;
    margin: 0 !important;
    padding: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-toggle {
    position: absolute !important;
    right: 8px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    float: none !important;
    width: 20px !important;
    height: 20px !important;
    margin: 0 !important;
    padding: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-display-image {
    width: 26px !important;
    height: 26px !important;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 7px !important;
    background-color: var(--moba-c-accent-14) !important;
    background-image: var(--moba-t-quest-eye-image) !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    background-size: 15px 15px !important;
    border: 1px solid var(--moba-c-accent-line-35) !important;
    cursor: pointer !important;
    transition: opacity 0.15s ease, background-color 0.15s ease, border-color 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-display-image[data-moba-off="1"] {
    opacity: 0.4 !important;
    background-color: var(--moba-c-well-55) !important;
    border-color: var(--moba-c-off-line) !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-toggle-image {
    width: 18px !important;
    height: 18px !important;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 5px !important;
    background-color: var(--moba-c-well-65) !important;
    background-image: none !important;
    border: 1.5px solid var(--moba-c-line-45) !important;
    cursor: pointer !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-list > li .quest-item-toggle-image[data-moba-checked="1"] {
    background-color: var(--moba-c-primary-from) !important;
    background-image: ${CHECK_SVG} !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    background-size: 12px 12px !important;
    border-color: var(--moba-c-accent-line-100) !important;
  }

  /* Empty state */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .moba-quest-empty {
    margin: auto !important;
    padding: 20px 14px !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 6px !important;
    text-align: center !important;
    color: var(--moba-c-text-muted) !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .moba-quest-empty-ico {
    width: 32px !important;
    height: 32px !important;
    opacity: 0.42 !important;
    background: url("ICON_QUEST_PLACEHOLDER") center / contain no-repeat !important;
    margin-bottom: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .moba-quest-empty-title {
    font-size: 13px !important;
    font-weight: 600 !important;
    color: var(--moba-c-text-dim) !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .moba-quest-empty-sub {
    font-size: 11px !important;
    color: var(--moba-c-text-faint) !important;
  }

  /* Bottom footer bar (Show Quest + Close) */
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel {
    position: relative !important;
    float: none !important;
    inset: auto !important;
    flex-shrink: 0 !important;
    width: 100% !important;
    height: auto !important;
    min-height: 44px !important;
    margin: 0 !important;
    padding: 7px 12px !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 8px !important;
    background-color: var(--moba-c-footerbar-clear) !important;
    background-image: var(--moba-t-footerbar-image, none) !important;
    border-top: 1px solid var(--moba-c-line-18) !important;
    border-bottom: none !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .toggle-quest-list {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 20px !important;
    height: 20px !important;
    margin: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .toggle-quest-image {
    width: 18px !important;
    height: 18px !important;
    min-width: 18px !important;
    min-height: 18px !important;
    padding: 0 !important;
    margin: 0 !important;
    border-radius: 5px !important;
    border: 1.5px solid var(--moba-c-line-45) !important;
    background-color: var(--moba-c-well-70) !important;
    background-image: none !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .toggle-quest-image[data-moba-checked="1"] {
    background-color: var(--moba-c-primary-from) !important;
    background-image: ${CHECK_SVG} !important;
    background-position: center !important;
    background-repeat: no-repeat !important;
    background-size: 12px 12px !important;
    border-color: var(--moba-c-accent-line-100) !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .toggle-quest-text {
    font-size: 12.5px !important;
    font-weight: 500 !important;
    color: var(--moba-c-text-soft) !important;
    margin: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .close-quest-container {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="quest"]) #Quest .quest-bottom-panel .close-quest-container-btn {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    min-height: 30px !important;
    height: 30px !important;
    padding: 0 16px !important;
    border-radius: 8px !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    background: var(--moba-c-fill-08) !important;
    background-color: var(--moba-c-fill-08) !important;
    border: 1px solid var(--moba-c-line-28) !important;
    color: var(--moba-c-text-soft) !important;
    cursor: pointer !important;
  }
  ${QUEST_PHONE_CSS}
`;

const QUEST_INFO_PHONE_CSS = phoneOnly(`
  ${PHONE_PAIR_HEIGHT}
  ${QUEST_INFO} {
    max-height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${QUEST_INFO} #QuestInfo .quest-info-top-panel {
    min-height: 34px !important;
    padding: 3px 8px 3px 36px !important;
  }
  ${QUEST_INFO} #QuestInfo .quest-info-top-panel .moba-quest-close {
    width: 28px !important;
    min-width: 28px !important;
    height: 28px !important;
    min-height: 28px !important;
  }
  ${QUEST_INFO} #QuestInfo .quest-info-mid-panel {
    padding: 8px 10px !important;
    gap: 6px !important;
  }
`);

export const QUEST_INFO_CSS = `
  ${COMPACT_PAIR_VARS}
  :host([data-moba-win="1"][data-moba-split="questinfo"]) {
    left: 50% !important;
    top: 50% !important;
    transform: translate(-50%, -50%) !important;
    width: min(390px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    height: auto !important;
    max-height: min(420px, calc(var(--ro-view-height, 100dvh) - 48px)) !important;
    border-radius: 16px !important;
    overflow: hidden !important;
    z-index: 4250 !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]:has(#QuestInfo[style*="display: none"])),
  :host([data-moba-win="1"][data-moba-split="questinfo"]:has(#QuestInfo[style*="display:none"])),
  :host([data-moba-win="1"][data-moba-split="questinfo"]:has(.ui-component-root[style*="display: none"])),
  :host([data-moba-win="1"][data-moba-split="questinfo"]:has(.ui-component-root[style*="display:none"])) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"][data-moba-paired="pair"]) {
    left: calc(var(--q-pair-left) + var(--q-pair-w) * 0.48 + var(--q-gap) / 2) !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    width: calc(var(--q-pair-w) * 0.52 - var(--q-gap) / 2) !important;
    height: var(--q-pair-h) !important;
    max-height: none !important;
  }
  @media (max-width: 720px) {
    :host([data-moba-win="1"][data-moba-split="questinfo"][data-moba-paired="pair"]) {
      left: 50% !important;
      top: calc(var(--ro-view-top, 0px) + 18px + (var(--ro-view-height, 100dvh) - 34px) * 0.47) !important;
      transform: translateX(-50%) !important;
      width: min(440px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: calc((var(--ro-view-height, 100dvh) - 34px) * 0.50) !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo,
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo > .titlebar {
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
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo > .titlebar {
    background: transparent !important;
    background-image: none !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-top-panel {
    flex-shrink: 0 !important;
    width: 100% !important;
    min-height: 38px !important;
    padding: 6px 10px 6px 36px !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    background-color: var(--moba-c-titlebar-dense-base) !important;
    background-image: url("ICON_QUEST_PLACEHOLDER"), var(--moba-t-titlebar-dense-fill) !important;
    background-repeat: no-repeat, no-repeat !important;
    background-size: 18px 18px, 100% 100% !important;
    background-position: 12px center, 0 0 !important;
    border-bottom: 1px solid var(--moba-c-line-22) !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-top-panel .moba-quest-close {
    width: 28px !important;
    min-width: 28px !important;
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 !important;
    margin-left: auto !important;
    border-radius: 999px !important;
    background: var(--moba-c-close-btn-bg) !important;
    border: 1px solid var(--moba-c-line-36) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-top-panel .moba-quest-close::after {
    content: "";
    width: 14px;
    height: 14px;
    background-image: url("ICON_CLOSE_PLACEHOLDER");
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-top-panel-title {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--moba-c-titlebar-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-mid-panel {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    width: 100% !important;
    padding: 10px 12px !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-title-panel-text {
    font-size: 14px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-gold) !important;
    text-align: left !important;
    padding-bottom: 5px !important;
    border-bottom: 1px solid var(--moba-c-line-16) !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo :is(.quest-info-description-panel, .quest-info-monster-panel, .quest-info-reward-panel) {
    width: 100% !important;
    height: auto !important;
    padding: 8px 10px !important;
    border-radius: 9px !important;
    background: var(--moba-c-recess-bg) !important;
    border: 1px solid var(--moba-c-line-16) !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-ui-title-span {
    font-size: 12px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-label) !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-ui-text-span {
    font-size: 12px !important;
    color: var(--moba-c-text-soft) !important;
    line-height: 1.4 !important;
    word-break: break-word !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo :is(.quest-info-bottom-panel, .quest-info-close-panel) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo .quest-info-bottom-text {
    width: auto !important;
    height: auto !important;
    float: none !important;
    margin: 0 !important;
    padding: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo :is(.quest-info-bottom-btn, .quest-info-close-btn) {
    position: static !important;
    inset: auto !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: auto !important;
    min-height: 30px !important;
    height: 30px !important;
    margin: 0 !important;
    padding: 0 16px !important;
    border-radius: 8px !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    background: var(--moba-c-fill-08) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-28) !important;
    color: var(--moba-c-text-soft) !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="questinfo"]) #QuestInfo :is(.quest-info-bottom-btn, .quest-info-close-btn):empty::after {
    content: "Close";
  }
  ${QUEST_INFO_PHONE_CSS}
`;

export function attachQuestEnhancer(root, api, listen, components) {
  const questEl = root.querySelector("#Quest");
  if (!questEl || questEl.dataset.mobaQuestInit === "1") return;
  questEl.dataset.mobaQuestInit = "1";

  // 1. Add X close button to header (.quest-top-panel)
  const headerBar = questEl.querySelector(".quest-top-panel");
  if (headerBar && !headerBar.querySelector(".moba-quest-close")) {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "moba-quest-close";
    closeBtn.setAttribute("aria-label", "Close");
    headerBar.appendChild(closeBtn);
    listen(closeBtn, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const bottomClose = questEl.querySelector(".quest-bottom-panel .close-quest-container-btn, .quest-bottom-panel button");
      if (bottomClose) {
        bottomClose.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        bottomClose.click();
      }
      api?.actions?.perform?.("window", { name: "Quest", open: false });
      if (components) {
        requestAnimationFrame(() => api?.emit?.("moba:sync-pairing"));
      }
    });
  }

  // 2. Sync active tab indicator, modern checkboxes/eye icons & empty state
  const menuPanel = questEl.querySelector(".quest-left-panel");
  const rightPanel = questEl.querySelector(".quest-right-panel");
  const bottomShowWrap = questEl.querySelector(".quest-bottom-panel .toggle-quest-list");
  const bottomShowText = questEl.querySelector(".quest-bottom-panel .toggle-quest-text");
  const bottomShowBtn = questEl.querySelector(".quest-bottom-panel .toggle-quest-image");
  if (bottomShowText) bottomShowText.style.cursor = "pointer";

  const isQuestHudVisible = () => {
    const qw = components?.get?.("QuestWindow");
    if (!qw?.host) return null;
    const uiRoot = qw.root?.querySelector?.("#QuestWindow, .ui-component-root");
    return getComputedStyle(qw.host).display !== "none" && (!uiRoot || uiRoot.style.display !== "none");
  };

  const syncControlStates = () => {
    if (bottomShowBtn) {
      const bg = bottomShowBtn.style.backgroundImage || "";
      let isOn = bottomShowBtn.getAttribute("data-moba-checked") === "1";
      if (/check_on|checkbox_on/i.test(bg)) isOn = true;
      else if (/check_off|checkbox_off/i.test(bg)) isOn = false;
      else {
        const hudVis = isQuestHudVisible();
        if (hudVis !== null) isOn = hudVis;
      }
      bottomShowBtn.setAttribute("data-moba-checked", isOn ? "1" : "0");
    }
    if (!rightPanel) return;
    for (const li of rightPanel.querySelectorAll("ul.quest-list > li")) {
      const eyeBtn = li.querySelector(".quest-item-display-image");
      if (eyeBtn) {
        const bg = eyeBtn.style.backgroundImage || "";
        const isOff = /off|hide|disable/i.test(bg);
        eyeBtn.setAttribute("data-moba-off", isOff ? "1" : "0");
      }
      const chk = li.querySelector(".quest-item-toggle-image");
      if (chk) {
        const bg = chk.style.backgroundImage || "";
        const isChecked = /check_on|checkbox_on|_on\b/i.test(bg);
        chk.setAttribute("data-moba-checked", isChecked ? "1" : "0");
      }
    }
  };

  const syncTabs = (clickedItem) => {
    if (!menuPanel) return;
    const items = Array.from(menuPanel.querySelectorAll(".quest-menu-item"));
    if (!items.length) return;

    if (clickedItem) {
      for (const item of items) {
        item.setAttribute("data-moba-active", item === clickedItem ? "1" : "0");
      }
      return;
    }

    const alreadyActive = items.find((item) =>
      item.classList.contains("active") ||
      item.classList.contains("selected") ||
      item.getAttribute("data-moba-active") === "1"
    );
    const target = alreadyActive || items[0];
    for (const item of items) {
      item.setAttribute("data-moba-active", item === target ? "1" : "0");
    }
  };

  const syncEmptyState = () => {
    if (!rightPanel) return;
    syncControlStates();
    const lists = Array.from(rightPanel.querySelectorAll("ul.quest-list"));
    const visibleList = lists.find((ul) => ul.style.display !== "none" && getComputedStyle(ul).display !== "none");
    const hasQuests = visibleList
      ? visibleList.querySelectorAll("li").length > 0
      : rightPanel.querySelectorAll("ul.quest-list > li").length > 0;

    let emptyEl = rightPanel.querySelector(".moba-quest-empty");
    if (hasQuests) {
      emptyEl?.remove();
      return;
    }

    if (!emptyEl) {
      emptyEl = document.createElement("div");
      emptyEl.className = "moba-quest-empty";
      emptyEl.innerHTML = `
        <div class="moba-quest-empty-ico"></div>
        <div class="moba-quest-empty-title">No quests in this category</div>
        <div class="moba-quest-empty-sub">Accepted or tracked quests will appear here.</div>
      `;
      rightPanel.appendChild(emptyEl);
    }
  };

  syncTabs(null);
  syncEmptyState();

  if (bottomShowWrap && bottomShowBtn) {
    listen(bottomShowWrap, "click", () => {
      const next = bottomShowBtn.getAttribute("data-moba-checked") === "1" ? "0" : "1";
      bottomShowBtn.setAttribute("data-moba-checked", next);
      requestAnimationFrame(syncControlStates);
      setTimeout(syncControlStates, 60);
    });
  }
  if (bottomShowText && bottomShowWrap) {
    listen(bottomShowText, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      bottomShowWrap.click();
    });
  }

  if (menuPanel) {
    listen(menuPanel, "click", (e) => {
      const item = e.target?.closest?.(".quest-menu-item");
      if (item) {
        syncTabs(item);
        requestAnimationFrame(syncEmptyState);
      }
    });
  }

  if (rightPanel) {
    listen(rightPanel, "click", (e) => {
      const li = e.target?.closest?.("ul.quest-list > li");
      if (li && !e.target?.closest?.(".quest-item-display, .quest-item-toggle")) {
        for (const other of rightPanel.querySelectorAll("ul.quest-list > li.moba-selected")) {
          other.classList.remove("moba-selected");
        }
        li.classList.add("moba-selected");
      }
      requestAnimationFrame(syncControlStates);
      setTimeout(syncControlStates, 40);
    });

    const obs = new MutationObserver(() => syncEmptyState());
    obs.observe(rightPanel, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    api?.cleanup?.(() => obs.disconnect());
  }
}

export function attachQuestInfoEnhancer(root, api, listen, onClose) {
  const qiEl = root.querySelector("#QuestInfo");
  if (!qiEl || qiEl.dataset.mobaQuestInfoInit === "1") return;
  qiEl.dataset.mobaQuestInfoInit = "1";

  const topBar = qiEl.querySelector(".quest-info-top-panel");
  if (topBar && !topBar.querySelector(".moba-quest-close")) {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "moba-quest-close";
    closeBtn.setAttribute("aria-label", "Close");
    topBar.appendChild(closeBtn);
    listen(closeBtn, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nativeClose = qiEl.querySelector(".quest-info-bottom-btn, .quest-info-close-btn");
      if (nativeClose) {
        nativeClose.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        nativeClose.click();
      } else {
        qiEl.style.display = "none";
      }
      onClose?.();
    });
  }
}
