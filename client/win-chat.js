// Expanded Chat (ChatBox) frosted dark-fantasy drawer & inline channel selector
import { openEmoticonPicker } from "./win-emoticons.js";

export const CHAT_FILTER_TABS = ["All", "Party", "Guild", "Battle", "Whisper"];
export const CHAT_SEND_CHANNELS = ["All", "Party", "Guild", "Clan"];

let suppressContextMenu = false;
export function isContextMenuSuppressed() {
  return suppressContextMenu;
}

/**
 * Classify a chat log node into a canonical channel key.
 */
export function classifyChatMessage({ className = "", text = "", channel = "" } = {}) {
  const explicit = String(channel || "").trim().toLowerCase();
  if (["party", "guild", "battle", "whisper", "system", "public"].includes(explicit)) {
    return explicit;
  }

  const cls = String(className || "").toLowerCase();
  if (/\bparty\b/.test(cls)) return "party";
  if (/\bguild\b/.test(cls)) return "guild";
  if (/\bbattle\b/.test(cls)) return "battle";
  if (/\bwhisper\b/.test(cls)) return "whisper";
  if (/\b(sys|system)\b/.test(cls)) return "system";

  const body = String(text || "").trim();
  if (/^\[(party|p)\]/i.test(body)) return "party";
  if (/^\[(guild|g)\]/i.test(body)) return "guild";
  if (/^\[whisper\]/i.test(body) || /^(from|to)\s+[^:\n]+:/i.test(body)) return "whisper";
  if (
    /^\[battle\]/i.test(body) ||
    /\b(damage|crit(?:ical)?|base exp|job exp|exp gained|defeated|cast(?:s|ing)?)\b/i.test(body)
  ) {
    return "battle";
  }
  if (/^\[(system|sys)\]/i.test(body)) return "system";
  return "public";
}

/**
 * Return true if a classified message belongs in the selected filter tab.
 */
export function matchesChatFilter(messageChannel, activeFilter = "All") {
  const filter = String(activeFilter || "All").trim().toLowerCase();
  if (!filter || filter === "all") return true;
  return String(messageChannel || "").toLowerCase() === filter;
}

/**
 * Map a native ContextMenu item label to a canonical send channel.
 */
export function matchChannelOptionText(text) {
  const raw = String(text || "").trim().toLowerCase();
  if (!raw) return null;
  if (/\b(all|public|normal)\b/.test(raw)) return "All";
  if (/\bparty\b/.test(raw)) return "Party";
  if (/\bguild\b/.test(raw)) return "Guild";
  if (/\bclan\b/.test(raw)) return "Clan";
  return null;
}

export const CONTEXT_MENU_CSS = `
  :host([data-moba-ctx="1"]) {
    z-index: 5300 !important;
  }
  :host([data-moba-ctx="1"][data-moba-ctx-hidden="1"]) {
    display: none !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
  :host([data-moba-ctx="1"]) #ContextMenu .menu {
    background: rgba(11, 18, 34, 0.96) !important;
    border: 1px solid rgba(125, 211, 252, 0.48) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.72) !important;
    backdrop-filter: var(--moba-t-win-blur-md, none) !important;
    color: #e2e8f0 !important;
  }
  :host([data-moba-ctx="1"]) #ContextMenu .menu div,
  :host([data-moba-ctx="1"]) #ContextMenu .menu button {
    min-height: 36px !important;
    padding: 6px 12px !important;
    border-radius: 8px !important;
    color: #e2e8f0 !important;
    background: transparent !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
  }
  :host([data-moba-ctx="1"]) #ContextMenu .menu div:hover,
  :host([data-moba-ctx="1"]) #ContextMenu .menu button:hover {
    background: rgba(56, 189, 248, 0.22) !important;
    color: #ffffff !important;
  }
`;

export function buildChatCss(icons) {
  return `
    :host([data-moba-chat="1"]:not([data-ro-chat-open]):not([data-moba-chat-sending])) {
      display: none !important;
    }
    :host([data-moba-chat="1"][data-moba-chat-sending="1"]) {
      display: flex !important;
      opacity: 0 !important;
      pointer-events: none !important;
      position: fixed !important;
      left: -9999px !important;
    }
    :host([data-moba-chat="1"][data-ro-chat-open]) {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      position: fixed !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      top: auto !important;
      bottom: calc(var(--ro-keyboard-height, 0px) + env(safe-area-inset-bottom) + 16px) !important;
      width: min(600px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
      height: min(350px, calc(var(--ro-view-height, 100dvh) * 0.44)) !important;
      max-height: calc(var(--ro-view-height, 100dvh) - var(--ro-keyboard-height, 0px) - 24px) !important;
      z-index: 3200 !important;
    }
    :host([data-moba-chat="1"]) .ui-component-root {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      width: 100% !important;
      height: 100% !important;
    }
    :host([data-moba-chat="1"]) .ro-mobile-button {
      display: none !important;
    }
    :host([data-moba-chat="1"]) #chatbox,
    :host([data-moba-chat="1"]) #chatbox * {
      box-sizing: border-box !important;
    }
    :host([data-moba-chat="1"]) #chatbox {
      position: relative !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      max-height: 100% !important;
      background:
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.94), rgba(10, 14, 24, 0.96)) !important;
      background-image: none !important;
      border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
      border-radius: 16px !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
      box-shadow:
        0 22px 55px rgba(4, 8, 18, 0.78),
        0 0 24px rgba(56, 189, 248, 0.12),
        inset 0 1px 0 rgba(224, 242, 254, 0.25) !important;
      padding: 0 !important;
      color: #f1f5f9 !important;
      overflow: visible !important;
    }
    :host([data-moba-chat="1"]) #chatbox .size,
    :host([data-moba-chat="1"]) #chatbox > .event,
    :host([data-moba-chat="1"]) #chatbox .header,
    :host([data-moba-chat="1"]) #chatbox .chat-function,
    :host([data-moba-chat="1"]) #chatbox .input .list,
    :host([data-moba-chat="1"]) #chatbox .input .filter {
      display: none !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-header {
      flex: 0 0 auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      padding: 10px 14px !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.14) !important;
      background: rgba(15, 23, 42, 0.48) !important;
      border-radius: 14px 14px 0 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-title {
      font-size: 14px !important;
      font-weight: 700 !important;
      color: #f8fafc !important;
      letter-spacing: 0.01em !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 8px !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-header-actions {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox [data-moba-chat-emoticons="1"] {
      height: 36px !important;
      min-height: 36px !important;
      padding: 0 10px !important;
      border-radius: 10px !important;
      background: rgba(56, 189, 248, 0.14) !important;
      border: 1px solid rgba(125, 211, 252, 0.36) !important;
      color: #e0f2fe !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 4px !important;
      cursor: pointer !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox [data-moba-chat-emoticons="1"]:hover {
      background: rgba(56, 189, 248, 0.28) !important;
      border-color: rgba(125, 211, 252, 0.72) !important;
      color: #ffffff !important;
    }
    :host([data-moba-chat="1"]) #chatbox [data-moba-chat-close="1"] {
      width: 36px !important;
      height: 36px !important;
      min-width: 36px !important;
      min-height: 36px !important;
      padding: 0 !important;
      border-radius: 10px !important;
      background: rgba(255, 255, 255, 0.1) !important;
      border: 1px solid rgba(148, 197, 255, 0.3) !important;
      color: #f8fafc !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox [data-moba-chat-close="1"]:hover {
      background: rgba(239, 68, 68, 0.28) !important;
      border-color: rgba(252, 165, 165, 0.6) !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-tabs {
      flex: 0 0 auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 8px 14px !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.12) !important;
      background: rgba(8, 13, 25, 0.45) !important;
      overflow-x: auto !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-tab {
      min-height: 32px !important;
      padding: 0 12px !important;
      border-radius: 999px !important;
      border: 1px solid transparent !important;
      background: transparent !important;
      color: #94a3b8 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-chat-tab.active {
      background: rgba(56, 189, 248, 0.2) !important;
      border-color: #38bdf8 !important;
      color: #ffffff !important;
    }
    :host([data-moba-chat="1"]) #chatbox .body {
      position: static !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      background: transparent !important;
      border: none !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    :host([data-moba-chat="1"]) #chatbox .contentwrapper {
      position: static !important;
      flex: 1 1 auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      touch-action: pan-y !important;
      overscroll-behavior: contain !important;
      -webkit-overflow-scrolling: touch !important;
      background: rgba(6, 10, 18, 0.42) !important;
      background-image: none !important;
      border: none !important;
      border-radius: 0 !important;
      padding: 10px 14px !important;
      margin: 0 !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(148, 197, 255, 0.45) rgba(15, 23, 42, 0.25) !important;
    }
    :host([data-moba-chat="1"]) * {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(148, 197, 255, 0.45) rgba(15, 23, 42, 0.25) !important;
    }
    :host([data-moba-chat="1"]) ::-webkit-scrollbar,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar {
      width: 6px !important;
      height: 6px !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:start,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:end,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:single-button,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:double-button,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-button:vertical:decrement,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-button,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-button:vertical:decrement {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-track,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-track-piece,
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-corner,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-track,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-track-piece,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-corner {
      background: rgba(15, 23, 42, 0.25) !important;
      background-image: none !important;
      border: none !important;
    }
    :host([data-moba-chat="1"]) ::-webkit-scrollbar-thumb,
    :host([data-moba-chat="1"]) #chatbox :is(.body, .contentwrapper, .content)::-webkit-scrollbar-thumb {
      background: rgba(148, 197, 255, 0.42) !important;
      background-image: none !important;
      border: none !important;
      border-radius: 999px !important;
    }
    :host([data-moba-chat="1"]) .ro-custom-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      pointer-events: none !important;
    }
    :host([data-moba-chat="1"]) #chatbox .content {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow: visible !important;
      background: transparent !important;
      background-image: none !important;
      border: none !important;
      padding: 0 !important;
      margin: 0 !important;
      color: #f1f5f9 !important;
      font-size: 13px !important;
      line-height: 1.45 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
      word-break: break-word !important;
    }
    :host([data-moba-chat="1"]) #chatbox .content > [data-moba-chat-hidden="1"] {
      display: none !important;
    }
    :host([data-moba-chat="1"]) #chatbox .input {
      position: relative !important;
      flex: 0 0 auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 60px !important;
      padding: 10px 12px !important;
      border-top: 1px solid rgba(148, 197, 255, 0.14) !important;
      background: rgba(8, 13, 25, 0.6) !important;
      background-image: none !important;
      border-radius: 0 0 14px 14px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 8px !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-channel-pill {
      min-height: 40px !important;
      height: 40px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      border: 1px solid rgba(148, 197, 255, 0.34) !important;
      background: rgba(30, 41, 59, 0.85) !important;
      color: #bae6fd !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-channel-popover {
      display: none !important;
      position: absolute !important;
      left: 12px !important;
      bottom: 58px !important;
      z-index: 30 !important;
      background: rgba(11, 18, 34, 0.96) !important;
      border: 1px solid rgba(125, 211, 252, 0.48) !important;
      border-radius: 12px !important;
      padding: 6px !important;
      flex-direction: column !important;
      gap: 4px !important;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.72) !important;
      min-width: 140px !important;
      backdrop-filter: var(--moba-t-win-blur-md, none) !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-channel-popover.open {
      display: flex !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-channel-opt {
      min-height: 38px !important;
      padding: 0 12px !important;
      border-radius: 8px !important;
      border: none !important;
      background: transparent !important;
      color: #e2e8f0 !important;
      text-align: left !important;
      font-size: 12.5px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
    }
    :host([data-moba-chat="1"]) #chatbox .moba-channel-opt.active,
    :host([data-moba-chat="1"]) #chatbox .moba-channel-opt:hover {
      background: rgba(56, 189, 248, 0.22) !important;
      color: #ffffff !important;
    }
    :host([data-moba-chat="1"]) #chatbox .input input.username {
      position: static !important;
      flex: 0 0 108px !important;
      width: 108px !important;
      min-width: 88px !important;
      max-width: 120px !important;
      height: 40px !important;
      min-height: 40px !important;
      background: rgba(15, 23, 42, 0.85) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.26) !important;
      border-radius: 10px !important;
      color: #f8fafc !important;
      padding: 0 12px !important;
      font-size: 13px !important;
      outline: none !important;
    }
    :host([data-moba-chat="1"]) #chatbox .input .wrapper,
    :host([data-moba-chat="1"]) #chatbox .input .inputbox {
      position: static !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      max-width: 100% !important;
      height: auto !important;
      background: transparent !important;
      background-image: none !important;
      display: flex !important;
      align-items: center !important;
    }
    :host([data-moba-chat="1"]) #chatbox .input .message.input-chatbox,
    :host([data-moba-chat="1"]) .input-chatbox {
      position: static !important;
      flex: 1 1 auto !important;
      width: auto !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: 40px !important;
      min-height: 40px !important;
      line-height: 38px !important;
      background: rgba(15, 23, 42, 0.85) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.26) !important;
      border-radius: 10px !important;
      color: #f8fafc !important;
      padding: 0 12px !important;
      font-size: 13.5px !important;
      outline: none !important;
      overflow-x: auto !important;
      white-space: nowrap !important;
      cursor: text !important;
      user-select: text !important;
      -webkit-user-select: text !important;
      pointer-events: auto !important;
    }
    :host([data-moba-chat="1"]) #chatbox .input .message.input-chatbox:empty::before {
      content: attr(data-placeholder);
      color: rgba(148, 163, 184, 0.72);
      pointer-events: none;
    }
    :host([data-moba-chat="1"]) [data-moba-send="1"] {
      flex: 0 0 auto !important;
      white-space: nowrap !important;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.42), rgba(14, 116, 144, 0.68)) !important;
      border: 1px solid rgba(125, 211, 252, 0.72) !important;
      border-radius: 10px !important;
      color: #ffffff !important;
      min-height: 40px !important;
      height: 40px !important;
      min-width: 68px !important;
      padding: 0 14px !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 6px !important;
      cursor: pointer !important;
      box-shadow: 0 4px 14px rgba(14, 116, 144, 0.35) !important;
    }
    :host([data-moba-chat="1"]) [data-moba-send="1"]::before {
      content: "";
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      background: url("${icons?.send || ""}") center / contain no-repeat;
    }
  `;
}

function submitChatInput(boxInput) {
  if (!boxInput) return;
  const text = (boxInput.value ?? boxInput.textContent ?? "").trim();
  if (!text) return;

  boxInput.focus();
  const evOpts = {
    key: "Enter",
    code: "Enter",
    keyCode: 13,
    which: 13,
    bubbles: true,
    cancelable: true,
    composed: true,
  };
  boxInput.dispatchEvent(new KeyboardEvent("keydown", evOpts));
  boxInput.dispatchEvent(new KeyboardEvent("keypress", evOpts));
  boxInput.dispatchEvent(new KeyboardEvent("keyup", evOpts));
  try {
    if (window.jQuery) {
      const jq = window.jQuery(boxInput);
      jq.trigger(window.jQuery.Event("keydown", { keyCode: 13, which: 13 }));
      jq.trigger(window.jQuery.Event("keyup", { keyCode: 13, which: 13 }));
    }
  } catch {}
}

/**
 * Route the Expanded Chat quick-emoticon trigger to open the Emoticon Picker (Alt+L).
 */
export function triggerChatEmoticons({ api, components, dispatchAltKey } = {}) {
  return openEmoticonPicker({ api, components, dispatchAltKey });
}

/**
 * Enhance the native ChatBox component with the frosted drawer header,
 * channel filter tabs, inline To: <Channel> popover, and touch composer.
 */
export function attachChatBoxEnhancer({ root, host, api, listen, components }) {
  const chatbox = root?.querySelector("#chatbox");
  if (!chatbox || chatbox.dataset.mobaChatEnhanced === "1") return;
  chatbox.dataset.mobaChatEnhanced = "1";

  let activeFilter = "All";
  let selectedChannel = "All";

  // 1. Header with title + quick emoticon trigger + close button
  const headerEl = document.createElement("div");
  headerEl.className = "moba-chat-header";
  headerEl.innerHTML = `
    <div class="moba-chat-title">💬 Expanded Chat</div>
    <div class="moba-chat-header-actions">
      <button type="button" data-moba-chat-emoticons="1" aria-label="Open emoticons" title="Emoticons (Alt+L)">😊</button>
      <button type="button" data-moba-chat-close="1" aria-label="Close chat">✕</button>
    </div>
  `;
  const emoticonBtn = headerEl.querySelector('[data-moba-chat-emoticons="1"]');
  listen(emoticonBtn, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    triggerChatEmoticons({ api, components });
  });
  const closeBtn = headerEl.querySelector('[data-moba-chat-close="1"]');
  listen(closeBtn, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent("moba:chat-close"));
  });

  // 2. Top channel filter tabs (All, Party, Guild, Battle, Whisper)
  const tabsEl = document.createElement("div");
  tabsEl.className = "moba-chat-tabs";
  tabsEl.setAttribute("role", "tablist");
  for (const label of CHAT_FILTER_TABS) {
    const tabBtn = document.createElement("button");
    tabBtn.type = "button";
    tabBtn.className = `moba-chat-tab${label === activeFilter ? " active" : ""}`;
    tabBtn.dataset.filter = label;
    tabBtn.setAttribute("role", "tab");
    tabBtn.setAttribute("aria-selected", label === activeFilter ? "true" : "false");
    tabBtn.textContent = label;
    tabsEl.appendChild(tabBtn);
  }

  chatbox.prepend(tabsEl);
  chatbox.prepend(headerEl);

  const applyFilter = () => {
    for (const contentEl of chatbox.querySelectorAll(".content")) {
      for (const child of contentEl.children) {
        const msgChan = classifyChatMessage({
          className: child.className,
          text: child.textContent,
          channel: child.dataset?.channel,
        });
        if (matchesChatFilter(msgChan, activeFilter)) {
          delete child.dataset.mobaChatHidden;
        } else {
          child.dataset.mobaChatHidden = "1";
        }
      }
    }
  };

  listen(tabsEl, "click", (e) => {
    const btn = e.target?.closest?.(".moba-chat-tab");
    if (!btn) return;
    activeFilter = btn.dataset.filter || "All";
    for (const tab of tabsEl.querySelectorAll(".moba-chat-tab")) {
      const isActive = tab === btn;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    }
    applyFilter();
  });

  // Observe incoming chat messages to filter live
  const bodyEl = chatbox.querySelector(".body") || chatbox;
  if (typeof MutationObserver === "function") {
    const observer = new MutationObserver(() => applyFilter());
    observer.observe(bodyEl, { childList: true, subtree: true });
    api?.cleanup?.(() => observer.disconnect());
  }
  applyFilter();

  // 3. Composer controls (.input)
  const inputBar = chatbox.querySelector(".input");
  if (!inputBar) return;

  const whisperTargetInput = inputBar.querySelector("input.username");
  if (whisperTargetInput) {
    whisperTargetInput.setAttribute("placeholder", "Whisper...");
    whisperTargetInput.setAttribute("aria-label", "Whisper target");
  }

  const msgInput = inputBar.querySelector(".message.input-chatbox, .input-chatbox");
  if (msgInput) {
    msgInput.setAttribute("data-placeholder", "Type a message...");
    msgInput.setAttribute("aria-label", "Chat message");
  }

  // Inline To: <Channel> selector pill + dark-fantasy popover
  const channelPill = document.createElement("button");
  channelPill.type = "button";
  channelPill.className = "moba-channel-pill";
  channelPill.setAttribute("aria-haspopup", "listbox");
  channelPill.setAttribute("aria-expanded", "false");
  channelPill.textContent = `To: ${selectedChannel} ▾`;

  const popover = document.createElement("div");
  popover.className = "moba-channel-popover";
  popover.setAttribute("role", "listbox");
  for (const ch of CHAT_SEND_CHANNELS) {
    const opt = document.createElement("button");
    opt.type = "button";
    opt.className = `moba-channel-opt${ch === selectedChannel ? " active" : ""}`;
    opt.dataset.channel = ch;
    opt.textContent = `To: ${ch}`;
    popover.appendChild(opt);
  }

  inputBar.prepend(popover);
  inputBar.prepend(channelPill);

  // Always render/keep the touch Send button inside #chatbox .input
  let sendBtn = inputBar.querySelector('[data-moba-send="1"]');
  if (!sendBtn) {
    sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "moba-chat-send";
    sendBtn.setAttribute("data-moba-send", "1");
    sendBtn.textContent = "Send";
    inputBar.appendChild(sendBtn);
  }
  listen(sendBtn, "click", (e) => {
    e.preventDefault();
    submitChatInput(msgInput);
  });

  const setPopoverOpen = (open) => {
    popover.classList.toggle("open", open);
    channelPill.setAttribute("aria-expanded", open ? "true" : "false");
  };

  const syncNativeChannel = (channel) => {
    const nativeFilterBtn = inputBar.querySelector(".filter");
    if (!nativeFilterBtn) return;
    suppressContextMenu = true;
    const prevCtxHost = components?.get?.("ContextMenu")?.host;
    if (prevCtxHost) prevCtxHost.setAttribute("data-moba-ctx-hidden", "1");
    let mountedCtxHost = prevCtxHost;
    try {
      nativeFilterBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      const ctxComp = components?.get?.("ContextMenu");
      mountedCtxHost = ctxComp?.host || prevCtxHost;
      if (mountedCtxHost) mountedCtxHost.setAttribute("data-moba-ctx-hidden", "1");
      const menuRoot = ctxComp?.root || document.querySelector("#ContextMenu")?.getRootNode?.();
      if (menuRoot) {
        const items = menuRoot.querySelectorAll("#ContextMenu .menu > div, #ContextMenu .menu button, .menu > *");
        for (const item of items) {
          if (matchChannelOptionText(item.textContent) === channel) {
            item.click();
            break;
          }
        }
      }
    } finally {
      setTimeout(() => {
        suppressContextMenu = false;
        mountedCtxHost?.removeAttribute("data-moba-ctx-hidden");
      }, 0);
    }
  };

  listen(channelPill, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPopoverOpen(!popover.classList.contains("open"));
  });

  listen(popover, "click", (e) => {
    const opt = e.target?.closest?.(".moba-channel-opt");
    if (!opt) return;
    e.preventDefault();
    e.stopPropagation();
    selectedChannel = opt.dataset.channel || "All";
    channelPill.textContent = `To: ${selectedChannel} ▾`;
    for (const el of popover.querySelectorAll(".moba-channel-opt")) {
      el.classList.toggle("active", el === opt);
    }
    setPopoverOpen(false);
    syncNativeChannel(selectedChannel);
  });

  listen(root, "pointerdown", (e) => {
    if (!popover.classList.contains("open")) return;
    if (e.target === channelPill || popover.contains(e.target)) return;
    setPopoverOpen(false);
  });
  listen(window, "pointerdown", (e) => {
    if (!popover.classList.contains("open")) return;
    if (host?.contains(e.target)) return;
    setPopoverOpen(false);
  });
}
