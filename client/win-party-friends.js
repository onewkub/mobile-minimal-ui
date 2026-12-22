import { phoneOnly } from "./phone-layout.js";
const SEARCH_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E")`;

function dispatchNativeMouseDown(el) {
  if (!el) return false;
  const ev = new MouseEvent("mousedown", {
    bubbles: true,
    cancelable: true,
    view: window,
    button: 0,
    buttons: 1,
  });
  el.dispatchEvent(ev);
  return true;
}

function isElementVisible(el) {
  if (!el) return false;
  return el.style.display !== "none" && getComputedStyle(el).display !== "none";
}

// Party Setup, Create Party, Party Invitation and Friend Setup: the small dialog the
// client opens beside the Party window, where the Window would cover it.
export function buildPartyHelperCss() {
  return `
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) {
      position: fixed !important;
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(320px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 32px) !important;
      z-index: 4350 !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden auto !important;
      border-radius: 16px !important;
      box-sizing: border-box !important;
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper ui-image,
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar .base:not(.close),
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .clear {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      min-height: 48px !important;
      box-sizing: border-box !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      padding: 4px 8px 4px 16px !important;
      font-size: 14px !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar .left,
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar .right {
      position: static !important;
      float: none !important;
      margin: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar .close {
      position: relative !important;
      width: 36px !important;
      min-width: 36px !important;
      height: 36px !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .titlebar .close::after {
      content: "✕" !important;
      position: absolute !important;
      inset: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: auto !important;
      height: auto !important;
      background: none !important;
      mask: none !important;
      transform: none !important;
      font-size: 16px !important;
      line-height: 1 !important;
      color: var(--moba-c-on-primary) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .content {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      padding: 8px 16px 12px !important;
      margin: 0 !important;
      background: transparent !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .content.disabled {
      opacity: 0.55;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .content p {
      margin: 10px 0 6px !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-muted) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .content input.name {
      width: 100% !important;
      height: 40px !important;
      box-sizing: border-box !important;
      padding: 0 12px !important;
      border: 1px solid var(--moba-c-line-24) !important;
      border-radius: 10px !important;
      background: var(--moba-c-field-bg-85) !important;
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .party-content button {
      position: static !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: calc(50% - 8px) !important;
      height: auto !important;
      min-height: 40px !important;
      margin: 0 6px 0 0 !important;
      padding: 0 8px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      border-radius: 10px !important;
      background-image: none !important;
      background-color: var(--moba-c-button-bg-72) !important;
      color: var(--moba-c-control-text) !important;
      font-size: 13px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .party-content button:last-child {
      margin-right: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .party-content button.on {
      background-color: var(--moba-c-accent-22) !important;
      border-color: var(--moba-c-accent) !important;
      color: var(--moba-c-text-selected) !important;
      font-weight: 700 !important;
    }
    /* The client keeps the current value on whichever of the two buttons is "on". */
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .setting-row {
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      min-height: 40px !important;
      font-size: 13px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .setting-row button.off {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .setting-row button.on {
      flex: 0 0 22px !important;
      width: 22px !important;
      height: 22px !important;
      padding: 0 !important;
      border: 1px solid var(--moba-c-line-32) !important;
      border-radius: 6px !important;
      background-image: none !important;
      background-color: var(--moba-c-field-bg-85) !important;
      color: var(--moba-c-on-primary) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .setting-row button.on[data-value="1"] {
      background-color: var(--moba-c-accent) !important;
      border-color: var(--moba-c-accent) !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .setting-row button.on[data-value="1"]::after {
      content: "✓";
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .footer {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      display: flex !important;
      justify-content: flex-end !important;
      gap: 8px !important;
      padding: 8px 12px !important;
      background-image: none !important;
      background-color: transparent !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .footer .btn {
      position: static !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      min-width: 96px !important;
      min-height: 40px !important;
      margin: 0 !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-28) !important;
      border-radius: 10px !important;
      background-color: var(--moba-c-button-bg-72) !important;
      color: var(--moba-c-control-text) !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .footer .btn[style*="display: none"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .footer .btn.ok::after {
      content: "OK";
    }
    :host([data-moba-win="1"][data-moba-split="partyhelper"]) #PartyHelper .footer .btn.cancel::after {
      content: "Cancel";
    }
  `;
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const PARTY_FRIENDS_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) {
    width: min(580px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar {
    height: 34px !important;
    min-height: 34px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar .close {
    width: 28px !important;
    height: 28px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-tabs {
    padding: 5px 10px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-tab {
    min-height: 30px;
    padding: 4px 10px;
    font-size: 12px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-wrap {
    padding: 4px 10px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-input,
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-clear {
    min-height: 30px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content {
    padding: 6px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content > :is(.friend, .party):not([style*="display: none"]):not([style*="display:none"]) {
    gap: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node {
    min-height: 38px !important;
    padding: 4px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .info-container {
    gap: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-actions {
    padding: 6px 10px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-footer {
    padding: 6px 10px;
  }
  :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn {
    min-height: 32px;
    padding: 0 12px;
  }
`);

export function buildPartyFriendsCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(580px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: min(520px, calc(var(--ro-view-height, 100dvh) - 64px)) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4250 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends {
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

    /* Titlebar */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar {
      position: relative !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      height: 44px !important;
      min-height: 44px !important;
      padding: 0 12px 0 38px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      background-color: var(--moba-c-titlebar-dense-base) !important;
      background-image: var(--moba-t-social-title-image), var(--moba-t-titlebar-dense-fill) !important;
      background-repeat: no-repeat, no-repeat !important;
      background-size: 18px 18px, 100% 100% !important;
      background-position: 12px center, 0 0 !important;
      border-bottom: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar .left,
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar .clear {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .moba-pf-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-titlebar-text);
      letter-spacing: 0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar .right {
      float: none !important;
      display: flex !important;
      align-items: center !important;
      margin: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .titlebar .close {
      width: 32px !important;
      height: 32px !important;
      border-radius: 9px !important;
      background-color: var(--moba-c-close-btn-bg-08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 14px 14px !important;
      border: 1px solid var(--moba-c-line-25) !important;
      cursor: pointer !important;
      margin: 0 !important;
    }

    /* Segmented Tabs */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-tabs {
      display: flex;
      gap: 6px;
      padding: 10px 16px;
      background: var(--moba-c-rail-bg-42);
      border-bottom: 1px solid var(--moba-c-line-12);
      flex-shrink: 0;
      box-sizing: border-box;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-tab {
      flex: 1;
      min-height: 40px;
      padding: 6px 12px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: var(--moba-c-tab-idle-bg);
      color: var(--moba-c-text-muted);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-tab.active {
      background: var(--moba-c-accent-22);
      border-color: var(--moba-c-accent);
      color: var(--moba-c-text-selected);
    }

    /* Optional Search Bar */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-wrap {
      display: none;
      padding: 8px 16px;
      background: var(--moba-c-rail-bg-35);
      border-bottom: 1px solid var(--moba-c-line-12);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-wrap.show {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-input {
      flex: 1;
      min-height: 36px;
      padding: 0 12px 0 34px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-24);
      background-color: var(--moba-c-field-bg-85);
      background-image: ${SEARCH_SVG};
      background-repeat: no-repeat;
      background-size: 15px 15px;
      background-position: 10px center;
      color: var(--moba-c-text);
      font-size: 13px;
      outline: none;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-input:focus {
      border-color: var(--moba-c-accent);
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-add-input {
      padding: 0 12px;
      background-image: none;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-search-clear {
      min-height: 36px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-22);
      background: var(--moba-c-button-bg-60);
      color: var(--moba-c-text-dim);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    /* Member List Content */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content {
      position: relative !important;
      flex: 1 1 auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 12px 16px !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: transparent !important;
      border: none !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content > :is(.friend, .party):not([style*="display: none"]):not([style*="display:none"]) {
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      background: transparent !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node {
      position: relative !important;
      min-height: 54px !important;
      height: auto !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 10px 14px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg) !important;
      background-color: var(--moba-c-card-bg) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-16) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 12px !important;
      cursor: pointer !important;
      box-sizing: border-box !important;
      transition: border-color 0.14s ease, background 0.14s ease !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node[data-moba-hidden="1"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node.selection,
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node:has(.name.selection) {
      border-color: var(--moba-c-accent) !important;
      background: var(--moba-c-cell-selected) !important;
      background-color: var(--moba-c-cell-selected) !important;
      box-shadow: 0 0 0 1px var(--moba-c-accent-35) !important;
    }

    /* Status Dot */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node::before {
      content: "" !important;
      width: 9px !important;
      height: 9px !important;
      border-radius: 50% !important;
      background: var(--moba-c-offline-dot) !important;
      flex-shrink: 0 !important;
      order: -2 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .node.online::before {
      background: var(--moba-c-online-dot) !important;
      box-shadow: 0 0 8px var(--moba-c-online-glow) !important;
    }

    /* Friend Row */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .friend .node .name {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text) !important;
      background: none !important;
      padding: 0 !important;
      margin: 0 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .friend .node:not(.online) .name {
      color: var(--moba-c-text-muted) !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .friend .node::after {
      content: "Offline";
      font-size: 12px;
      font-weight: 600;
      color: var(--moba-c-text-muted);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .friend .node.online::after {
      content: "Online";
      color: var(--moba-c-online-text);
    }

    /* Party Row (Renewal & Classic) */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .job-icon-container {
      position: relative !important;
      width: 28px !important;
      height: 28px !important;
      flex-shrink: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      order: -1 !important;
      margin: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .job-icon {
      width: 24px !important;
      height: 24px !important;
      background-size: contain !important;
      background-repeat: no-repeat !important;
      background-position: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .crown {
      position: absolute !important;
      top: -4px !important;
      right: -4px !important;
      width: 14px !important;
      height: 14px !important;
      background-size: contain !important;
      background-repeat: no-repeat !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .info-container {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .row1 {
      display: flex !important;
      align-items: baseline !important;
      gap: 6px !important;
      flex-wrap: wrap !important;
      line-height: 1.25 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .level {
      font-size: 12px !important;
      font-weight: 700 !important;
      color: var(--moba-c-accent-icon) !important;
      background: var(--moba-c-accent-14) !important;
      padding: 1px 6px !important;
      border-radius: 999px !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .name {
      font-size: 14px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text) !important;
      background: none !important;
      padding: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node:not(.online) .name {
      color: var(--moba-c-text-muted) !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .map {
      font-size: 12px !important;
      color: var(--moba-c-text-muted) !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .row2 {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .hp-bar-container {
      width: 96px !important;
      height: 7px !important;
      border-radius: 999px !important;
      background: var(--moba-c-fill-12) !important;
      border: none !important;
      padding: 0 !important;
      overflow: hidden !important;
      flex-shrink: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node canvas.life {
      width: 100% !important;
      height: 100% !important;
      display: block !important;
      border-radius: 999px !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .hp {
      font-size: 11.5px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text-dim) !important;
      font-variant-numeric: tabular-nums !important;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .content .party .node .status-icon {
      width: 16px !important;
      height: 16px !important;
      background-size: contain !important;
      background-repeat: no-repeat !important;
      flex-shrink: 0 !important;
      margin-left: auto !important;
    }

    /* Empty State */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-empty {
      margin: auto;
      padding: 28px 16px;
      text-align: center;
      color: var(--moba-c-text-muted);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-empty-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--moba-c-text-soft);
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-empty-sub {
      font-size: 12.5px;
      color: var(--moba-c-text-muted);
      max-width: 320px;
    }

    /* Hide Classic Toolbars & Resize Handle */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .navigation,
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .footer,
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) #PartyFriends .resize {
      display: none !important;
    }

    /* Inline Selected-Row Action Sheet */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-actions {
      display: none;
      padding: 10px 16px;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      background: var(--moba-c-action-bar-bg);
      border-top: 1px solid var(--moba-c-line-16);
      flex-shrink: 0;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-actions.show {
      display: flex;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-selected-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--moba-c-accent-icon);
      margin-right: auto;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 160px;
    }

    /* Labeled Footer */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-footer {
      padding: 10px 16px;
      border-top: 1px solid var(--moba-c-line-14);
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      flex-wrap: wrap;
      background: var(--moba-c-footer-bg-55);
      background-image: var(--moba-t-footerbar-image, none);
      flex-shrink: 0;
    }

    /* Touch-Friendly Fantasy Buttons */
    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn {
      min-height: 38px;
      padding: 0 14px;
      border-radius: 10px;
      border: 1px solid var(--moba-c-line-28);
      background: var(--moba-c-button-bg-72);
      color: var(--moba-c-control-text);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.14s ease, border-color 0.14s ease;
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn:hover {
      background: var(--moba-c-accent-24);
      border-color: var(--moba-c-accent-line-65);
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn.primary {
      background: linear-gradient(180deg, var(--moba-c-action-from-42), var(--moba-c-action-to-42));
      border-color: var(--moba-c-accent-line-78);
      color: var(--moba-c-on-primary);
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn.danger {
      background: var(--moba-c-danger-tint-18);
      border-color: var(--moba-c-danger-line-48);
      color: var(--moba-c-danger-text);
    }

    :host([data-moba-win="1"][data-moba-split="partyfriends"]) .moba-pf-btn.active {
      background: var(--moba-c-accent-22);
      border-color: var(--moba-c-accent);
      color: var(--moba-c-text-selected);
    }
  ` + PARTY_FRIENDS_PHONE_CSS;
}

export function attachPartyFriendsEnhancer(root, api, listen, components) {
  const pfEl = root.querySelector("#PartyFriends");
  if (!pfEl || pfEl.dataset.mobaPfInit === "1") return;
  pfEl.dataset.mobaPfInit = "1";

  const titlebar = pfEl.querySelector(".titlebar");
  const content = pfEl.querySelector(".content");
  if (!titlebar || !content) return;

  // 1. Header title
  const titleRight = titlebar.querySelector(".right");
  const titleEl = document.createElement("div");
  titleEl.className = "moba-pf-title";
  titleEl.textContent = "Party & Friends";
  if (titleRight) titlebar.insertBefore(titleEl, titleRight);
  else titlebar.appendChild(titleEl);

  // 2. Segmented Tabs
  const tabsBar = document.createElement("div");
  tabsBar.className = "moba-pf-tabs";
  tabsBar.innerHTML = `
    <button type="button" class="moba-pf-tab active" data-tab="friend">Friends (0)</button>
    <button type="button" class="moba-pf-tab" data-tab="party">Party (0/12)</button>
  `;
  titlebar.insertAdjacentElement("afterend", tabsBar);

  // 3. Optional Inline Search Bar
  const searchWrap = document.createElement("div");
  searchWrap.className = "moba-pf-search-wrap";
  searchWrap.innerHTML = `
    <input type="text" class="moba-pf-search-input" placeholder="Filter by name..." />
    <button type="button" class="moba-pf-search-clear">Clear</button>
  `;
  tabsBar.insertAdjacentElement("afterend", searchWrap);

  const searchInput = searchWrap.querySelector(".moba-pf-search-input");
  const searchClear = searchWrap.querySelector(".moba-pf-search-clear");

  // 3b. Inline Add Friend Prompt
  const addWrap = document.createElement("div");
  addWrap.className = "moba-pf-search-wrap moba-pf-add-wrap";
  addWrap.innerHTML = `
    <input type="text" class="moba-pf-search-input moba-pf-add-input" placeholder="Character name to add..." aria-label="Friend character name" />
    <button type="button" class="moba-pf-btn primary moba-pf-add-send">Send</button>
    <button type="button" class="moba-pf-search-clear moba-pf-add-cancel">Cancel</button>
  `;
  searchWrap.insertAdjacentElement("afterend", addWrap);

  const addInput = addWrap.querySelector(".moba-pf-add-input");
  const addSend = addWrap.querySelector(".moba-pf-add-send");
  const addCancel = addWrap.querySelector(".moba-pf-add-cancel");

  // 4. Inline Selected-Row Action Sheet
  const actionSheet = document.createElement("div");
  actionSheet.className = "moba-pf-actions";
  actionSheet.innerHTML = `
    <span class="moba-pf-selected-label"></span>
    <button type="button" class="moba-pf-btn" data-act="whisper">Whisper</button>
    <button type="button" class="moba-pf-btn" data-act="invite">Invite to Party</button>
    <button type="button" class="moba-pf-btn" data-act="mail">Mail</button>
    <button type="button" class="moba-pf-btn danger" data-act="remove">Remove</button>
  `;
  content.insertAdjacentElement("afterend", actionSheet);

  // 5. Labeled Footer
  const footerBar = document.createElement("div");
  footerBar.className = "moba-pf-footer";
  footerBar.innerHTML = `
    <button type="button" class="moba-pf-btn" data-foot="search">Search</button>
    <button type="button" class="moba-pf-btn primary" data-foot="addfriend">Add Friend</button>
    <button type="button" class="moba-pf-btn" data-foot="options">Settings</button>
    <button type="button" class="moba-pf-btn primary" data-foot="create">Create Party</button>
    <button type="button" class="moba-pf-btn primary" data-foot="invite">Invite</button>
    <button type="button" class="moba-pf-btn danger" data-foot="leave">Leave Party</button>
  `;
  actionSheet.insertAdjacentElement("afterend", footerBar);

  const tabFriendBtn = tabsBar.querySelector('[data-tab="friend"]');
  const tabPartyBtn = tabsBar.querySelector('[data-tab="party"]');
  const selectedLabel = actionSheet.querySelector(".moba-pf-selected-label");
  const actWhisper = actionSheet.querySelector('[data-act="whisper"]');
  const actInvite = actionSheet.querySelector('[data-act="invite"]');
  const actMail = actionSheet.querySelector('[data-act="mail"]');
  const actRemove = actionSheet.querySelector('[data-act="remove"]');

  const footSearch = footerBar.querySelector('[data-foot="search"]');
  const footAddFriend = footerBar.querySelector('[data-foot="addfriend"]');
  const footOptions = footerBar.querySelector('[data-foot="options"]');
  const footCreate = footerBar.querySelector('[data-foot="create"]');
  const footInvite = footerBar.querySelector('[data-foot="invite"]');
  const footLeave = footerBar.querySelector('[data-foot="leave"]');

  let searchQuery = "";
  let syncing = false;
  let lastEmptyKey = "";

  const isPartyTabActive = () => {
    const partyPane = content.querySelector(".party");
    const friendPane = content.querySelector(".friend");
    if (partyPane && isElementVisible(partyPane)) return true;
    if (friendPane && !isElementVisible(friendPane)) return true;
    return false;
  };

  const applySearchFilter = () => {
    const q = searchQuery.trim().toLowerCase();
    for (const node of content.querySelectorAll(".node")) {
      if (!q) {
        if (node.hasAttribute("data-moba-hidden")) node.removeAttribute("data-moba-hidden");
        continue;
      }
      const name = (node.querySelector(".name")?.textContent || "").toLowerCase();
      if (name.includes(q)) {
        if (node.hasAttribute("data-moba-hidden")) node.removeAttribute("data-moba-hidden");
      } else if (node.getAttribute("data-moba-hidden") !== "1") {
        node.setAttribute("data-moba-hidden", "1");
      }
    }
  };

  const syncAll = () => {
    if (syncing) return;
    syncing = true;
    try {
      const inPartyTab = isPartyTabActive();

      // Update tab active states
      tabFriendBtn.classList.toggle("active", !inPartyTab);
      tabPartyBtn.classList.toggle("active", inPartyTab);

      // Update live counts
      const friendNodes = content.querySelectorAll(".friend .node");
      const friendOnline = content.querySelectorAll(".friend .node.online").length;
      const friendCountText = pfEl.querySelector(".titlebar .friend .friendcount")?.textContent?.trim();
      const friendTotal = friendNodes.length || (friendCountText ? parseInt(friendCountText, 10) || 0 : 0);
      tabFriendBtn.textContent = friendOnline > 0
        ? `Friends (${friendOnline}/${friendTotal})`
        : `Friends (${friendTotal})`;

      const partyNodes = content.querySelectorAll(".party .node");
      const innerCount = pfEl.querySelector(".footer .party .count-box .inner-count")?.textContent?.trim();
      const partyCountLabel = innerCount && innerCount !== "0/12"
        ? innerCount
        : `${partyNodes.length}/12`;
      tabPartyBtn.textContent = `Party (${partyCountLabel})`;

      // Update header title with party name when in party tab
      const partyName = pfEl.querySelector(".titlebar .party .partyname")?.textContent?.trim() || "";
      titleEl.textContent = inPartyTab && partyName ? `Party ${partyName}` : "Party & Friends";

      // Apply search filter
      applySearchFilter();

      // Empty state
      const activeNodes = inPartyTab ? partyNodes : friendNodes;
      const visibleNodes = Array.from(activeNodes).filter((n) => !n.hasAttribute("data-moba-hidden"));
      let emptyEl = content.querySelector(".moba-pf-empty");
      if (visibleNodes.length > 0) {
        emptyEl?.remove();
        lastEmptyKey = "";
      } else {
        const isFiltered = Boolean(searchQuery.trim());
        const emptyKey = isFiltered ? "filtered" : inPartyTab ? "party" : "friend";
        if (!emptyEl) {
          emptyEl = document.createElement("div");
          emptyEl.className = "moba-pf-empty";
          content.appendChild(emptyEl);
        }
        if (lastEmptyKey !== emptyKey) {
          lastEmptyKey = emptyKey;
          emptyEl.innerHTML = isFiltered
            ? `<div class="moba-pf-empty-title">No matching members</div><div class="moba-pf-empty-sub">Clear the search filter to view all members.</div>`
            : inPartyTab
              ? `<div class="moba-pf-empty-title">Not in a party</div><div class="moba-pf-empty-sub">Tap Create Party below to form a group.</div>`
              : `<div class="moba-pf-empty-title">No friends yet</div><div class="moba-pf-empty-sub">Right-click a nearby player to send a friend request.</div>`;
        }
      }

      // Selected-row inline action sheet
      const activePane = inPartyTab ? content.querySelector(".party") : content.querySelector(".friend");
      const selectedNode = activePane?.querySelector(".node.selection, .node:has(.name.selection)") || null;
      const navCreate = pfEl.querySelector(".navigation .party.create");
      const navAdd = pfEl.querySelector(".navigation .party.add");
      const navLeave = pfEl.querySelector(".navigation .party.leave");
      const navMail = pfEl.querySelector(".navigation .friend.mail");
      const navPm = pfEl.querySelector(".navigation .friend.privatemessage");
      const navRemove = pfEl.querySelector(".navigation .friend.remove");

      if (selectedNode) {
        const nameTxt = selectedNode.querySelector(".name")?.textContent?.trim() || "Member";
        selectedLabel.textContent = nameTxt;
        actionSheet.classList.add("show");

        actWhisper.style.display = navPm ? "" : "none";
        actMail.style.display = inPartyTab && navMail ? "" : "none";

        // In Friends tab, show Invite to Party if native .party.add is available (user is party leader)
        const canInvite = !inPartyTab && navAdd && navAdd.style.display !== "none";
        actInvite.style.display = canInvite ? "" : "none";

        if (inPartyTab) {
          actRemove.textContent = "Kick";
          // Hide Kick if user is not party leader (native .party.add hidden when not leader)
          const isLeader = navAdd && navAdd.style.display !== "none";
          actRemove.style.display = isLeader && navRemove ? "" : "none";
        } else {
          actRemove.textContent = "Remove";
          actRemove.style.display = navRemove ? "" : "none";
        }
      } else {
        actionSheet.classList.remove("show");
      }

      // Footer buttons
      if (inPartyTab && addWrap.classList.contains("show")) {
        addWrap.classList.remove("show");
        footAddFriend.classList.remove("active");
      }
      footAddFriend.style.display = !inPartyTab ? "" : "none";
      footOptions.textContent = inPartyTab ? "Party Settings" : "Friend Setup";
      footCreate.style.display = inPartyTab && isElementVisible(navCreate) ? "" : "none";
      footInvite.style.display = inPartyTab && isElementVisible(navAdd) ? "" : "none";
      footLeave.style.display = inPartyTab && isElementVisible(navLeave) ? "" : "none";
    } finally {
      syncing = false;
      obs.takeRecords();
    }
  };

  // Tab clicks -> trigger native .switchtab.off via mousedown
  listen(tabFriendBtn, "click", () => {
    if (!isPartyTabActive()) return;
    const target = pfEl.querySelector(".footer .party .switchtab.off") || pfEl.querySelector(".footer .switchtab.off");
    dispatchNativeMouseDown(target);
    requestAnimationFrame(syncAll);
  });

  listen(tabPartyBtn, "click", () => {
    if (isPartyTabActive()) return;
    const target = pfEl.querySelector(".footer .friend .switchtab.off") || pfEl.querySelector(".footer .switchtab.off");
    dispatchNativeMouseDown(target);
    requestAnimationFrame(syncAll);
  });

  // Search toggle & input
  listen(footSearch, "click", () => {
    const show = !searchWrap.classList.contains("show");
    searchWrap.classList.toggle("show", show);
    footSearch.classList.toggle("active", show);
    if (show) {
      addWrap.classList.remove("show");
      footAddFriend.classList.remove("active");
      searchInput.focus();
    } else {
      searchQuery = "";
      searchInput.value = "";
      syncAll();
    }
  });

  // Add Friend toggle & inline submit (/addfriend <name> or native .navigation .friend.add)
  const submitAddFriend = () => {
    const targetName = (addInput.value || "").trim();
    if (!targetName) return;
    const chat = components?.get?.("ChatBox");
    const boxInput = chat?.root?.querySelector(".message.input-chatbox, .input-chatbox");
    if (chat?.host && boxInput) {
      const wasOpen = Boolean(chat.host.dataset.roChatOpen);
      if (!wasOpen) chat.host.dataset.mobaChatSending = "1";
      const whisperTargetInput = chat.root.querySelector("#chatbox .input input.username, input.username");
      if (whisperTargetInput && whisperTargetInput.value) whisperTargetInput.value = "";
      boxInput.focus();
      boxInput.textContent = `/addfriend ${targetName}`;
      boxInput.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      const evOpts = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
      boxInput.dispatchEvent(new KeyboardEvent("keydown", evOpts));
      boxInput.dispatchEvent(new KeyboardEvent("keyup", evOpts));
      if (!wasOpen) {
        setTimeout(() => {
          delete chat.host.dataset.mobaChatSending;
          boxInput.blur();
        }, 40);
      }
    }
    window.dispatchEvent(new CustomEvent("moba:add-friend", { detail: { name: targetName } }));
    addInput.value = "";
    addWrap.classList.remove("show");
    footAddFriend.classList.remove("active");
  };

  listen(footAddFriend, "click", () => {
    const show = !addWrap.classList.contains("show");
    addWrap.classList.toggle("show", show);
    footAddFriend.classList.toggle("active", show);
    if (show) {
      if (searchWrap.classList.contains("show")) {
        searchWrap.classList.remove("show");
        footSearch.classList.remove("active");
        searchQuery = "";
        searchInput.value = "";
        syncAll();
      }
      addInput.focus();
    } else {
      addInput.value = "";
    }
  });
  listen(addSend, "click", submitAddFriend);
  listen(addInput, "keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitAddFriend();
    } else if (e.key === "Escape") {
      e.preventDefault();
      addInput.value = "";
      addWrap.classList.remove("show");
      footAddFriend.classList.remove("active");
    }
  });
  listen(addCancel, "click", () => {
    addInput.value = "";
    addWrap.classList.remove("show");
    footAddFriend.classList.remove("active");
  });

  listen(searchInput, "input", () => {
    searchQuery = searchInput.value || "";
    syncAll();
  });

  listen(searchClear, "click", () => {
    searchQuery = "";
    searchInput.value = "";
    syncAll();
    searchInput.focus();
  });

  // Inline Action Sheet buttons -> native mousedown
  listen(actWhisper, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .friend.privatemessage, .navigation .privatemessage"));
  });

  listen(actInvite, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .party.add"));
  });

  listen(actMail, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .friend.mail, .navigation .mail"));
  });

  listen(actRemove, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .friend.remove, .navigation .remove"));
  });

  // Footer buttons -> native mousedown
  listen(footOptions, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .info"));
  });

  listen(footCreate, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .party.create"));
  });

  listen(footInvite, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .party.add"));
  });

  listen(footLeave, "click", () => {
    dispatchNativeMouseDown(pfEl.querySelector(".navigation .party.leave"));
  });

  // Sync after native mousedown on member rows
  listen(content, "mousedown", () => {
    requestAnimationFrame(syncAll);
  });

  // Observe DOM/style changes from native PartyFriends updates (scoped to native nodes)
  const obs = new MutationObserver(() => {
    syncAll();
  });
  obs.observe(content, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "class"],
  });
  const navEl = pfEl.querySelector(".navigation");
  if (navEl) {
    obs.observe(navEl, { subtree: true, attributes: true, attributeFilter: ["style"] });
  }
  const titleLeft = titlebar.querySelector(".left");
  if (titleLeft) {
    obs.observe(titleLeft, { childList: true, subtree: true, characterData: true });
  }
  const countBox = pfEl.querySelector(".footer .count-box");
  if (countBox) {
    obs.observe(countBox, { childList: true, subtree: true, characterData: true });
  }
  api?.cleanup?.(() => obs.disconnect());

  syncAll();
}
