// Emoticon Picker (Alt+L) top-right safe-zone floating popover
import { attachOverlayPropagationGuard } from "./win-helpers.js";

/**
 * Pure state machine for the Emoticon Picker pin/auto-close behavior.
 */
export function createEmoticonPickerState({ initialPinned = false } = {}) {
  let pinned = Boolean(initialPinned);
  return {
    isPinned() {
      return pinned;
    },
    togglePin() {
      pinned = !pinned;
      return pinned;
    },
    getPinLabel() {
      return pinned ? "📌 Pinned" : "📌 Auto-Close";
    },
    onEmoticonSelected() {
      return { shouldClose: !pinned };
    },
  };
}

const EMOTICON_ALT_KEY = { key: "l", code: "KeyL", keyCode: 76 };
const EMOTICON_BASIC_SELECTOR = ".emotion, .emoticon, [data-ui='Emoticons']";

function defaultDispatchAltKey(altKey) {
  if (typeof window === "undefined" || !altKey) return;
  const opts = {
    key: altKey.key,
    code: altKey.code,
    keyCode: altKey.keyCode,
    which: altKey.keyCode,
    altKey: true,
    bubbles: true,
    cancelable: true,
  };
  window.dispatchEvent(new KeyboardEvent("keydown", opts));
  window.dispatchEvent(new KeyboardEvent("keyup", opts));
}

/**
 * Open or toggle the Emoticon Picker (Alt+L) via ExtensionBridge, BasicInfo, or synthetic Alt+L.
 */
export function openEmoticonPicker({ api, components, dispatchAltKey = defaultDispatchAltKey } = {}) {
  const handled = api?.actions?.perform?.("window", { name: "Emoticons", open: true });
  if (handled) return true;

  const basicComp = [...(components?.values?.() || [])].find((c) => /^BasicInfo/.test(c?.name || ""));
  const btn = basicComp?.root?.querySelector?.(EMOTICON_BASIC_SELECTOR);
  if (btn?.click) {
    btn.click();
    return true;
  }

  dispatchAltKey(EMOTICON_ALT_KEY);
  return true;
}

export function buildEmoticonsCss() {
  return `
    :host([data-moba-emoticons="1"]) {
      position: fixed !important;
      top: calc(var(--ro-view-top, 0px) + clamp(76px, 10dvh, 92px)) !important;
      right: calc(env(safe-area-inset-right) + clamp(152px, 16vw, 196px)) !important;
      left: auto !important;
      bottom: auto !important;
      width: min(324px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 270px) !important;
      z-index: 3300 !important;
      border-radius: 16px !important;
      box-shadow: 0 22px 55px rgba(4, 8, 18, 0.78), 0 0 24px rgba(56, 189, 248, 0.14) !important;
      touch-action: pan-y !important;
      overscroll-behavior: contain !important;
    }
    :host([data-moba-emoticons="1"]) .ui-component-root {
      width: 100% !important;
      height: auto !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons,
    :host([data-moba-emoticons="1"]) #Emoticons * {
      box-sizing: border-box !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      background:
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.95), rgba(10, 14, 24, 0.97)) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.36) !important;
      border-radius: 16px !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.24) !important;
      color: #f1f5f9 !important;
      overflow: hidden !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      width: 100% !important;
      height: auto !important;
      padding: 10px 12px !important;
      background: linear-gradient(90deg, rgba(30, 48, 82, 0.72), rgba(19, 30, 52, 0.82)) !important;
      background-image: none !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.22) !important;
      border-radius: 14px 14px 0 0 !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .left,
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .right {
      float: none !important;
      margin: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .left .base,
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .clear {
      display: none !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .text {
      width: auto !important;
      height: auto !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      color: #f8fafc !important;
      text-shadow: none !important;
      vertical-align: middle !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .moba-emote-pin {
      min-height: 30px !important;
      padding: 0 10px !important;
      border-radius: 999px !important;
      border: 1px solid rgba(148, 197, 255, 0.34) !important;
      background: rgba(255, 255, 255, 0.08) !important;
      color: #cbd5e1 !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      white-space: nowrap !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .moba-emote-pin.on {
      border-color: #f59e0b !important;
      background: rgba(245, 158, 11, 0.22) !important;
      color: #fde68a !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .close {
      width: 30px !important;
      height: 30px !important;
      min-width: 30px !important;
      min-height: 30px !important;
      border-radius: 9px !important;
      background: rgba(255, 255, 255, 0.1) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.3) !important;
      color: #f8fafc !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .close:hover {
      background: rgba(239, 68, 68, 0.28) !important;
      border-color: rgba(252, 165, 165, 0.6) !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .content {
      display: grid !important;
      grid-template-columns: repeat(5, minmax(48px, 1fr)) !important;
      gap: 8px !important;
      padding: 12px !important;
      height: auto !important;
      max-height: min(280px, calc(var(--ro-view-height, 100dvh) - 360px)) !important;
      overflow-y: auto !important;
      background: transparent !important;
      touch-action: pan-y !important;
      overscroll-behavior: contain !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .content canvas {
      display: block !important;
      width: 48px !important;
      height: 48px !important;
      min-width: 48px !important;
      min-height: 48px !important;
      margin: 0 auto !important;
      padding: 4px !important;
      border-radius: 12px !important;
      background: rgba(30, 41, 59, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
      cursor: pointer !important;
      transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .content canvas:hover,
    :host([data-moba-emoticons="1"]) #Emoticons .content canvas:active {
      background: rgba(56, 189, 248, 0.22) !important;
      border-color: rgba(125, 211, 252, 0.72) !important;
      transform: translateY(-1px) !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      padding: 8px 12px !important;
      background: rgba(8, 13, 25, 0.55) !important;
      border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
      border-radius: 0 0 14px 14px !important;
      color: #cbd5e1 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation button {
      min-width: 44px !important;
      min-height: 36px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 197, 255, 0.26) !important;
      color: #e2e8f0 !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation button:hover:not(.disabled) {
      background: rgba(56, 189, 248, 0.22) !important;
      border-color: rgba(125, 211, 252, 0.65) !important;
      color: #ffffff !important;
    }
  `;
}

/**
 * Enhance native Emoticons (Alt+L) into a top-right safe-zone floating popover
 * with 44x44px+ tap-to-send tiles, pin/auto-close toggle, and canvas propagation blocking.
 */
export function attachEmoticonsEnhancer({ root, host, api, listen }) {
  const emoticonsEl = root?.querySelector("#Emoticons");
  if (!emoticonsEl || emoticonsEl.dataset.mobaEmoticonsEnhanced === "1") return;
  emoticonsEl.dataset.mobaEmoticonsEnhanced = "1";

  const state = createEmoticonPickerState();

  // Block pointer/mouse/touch/click propagation at the shadow root boundary so taps never reach ground walk canvas
  attachOverlayPropagationGuard(root, listen);

  const rightBar = emoticonsEl.querySelector(".titlebar .right");
  const closeBtn = emoticonsEl.querySelector(".titlebar .close");
  if (closeBtn && !closeBtn.textContent.trim()) {
    closeBtn.textContent = "✕";
  }

  if (rightBar && !rightBar.querySelector(".moba-emote-pin")) {
    const pinBtn = document.createElement("button");
    pinBtn.type = "button";
    pinBtn.className = "moba-emote-pin";
    pinBtn.setAttribute("aria-pressed", "false");
    pinBtn.textContent = state.getPinLabel();
    listen(pinBtn, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pinned = state.togglePin();
      pinBtn.classList.toggle("on", pinned);
      pinBtn.setAttribute("aria-pressed", pinned ? "true" : "false");
      pinBtn.textContent = state.getPinLabel();
    });
    if (closeBtn) rightBar.insertBefore(pinBtn, closeBtn);
    else rightBar.appendChild(pinBtn);
  }

  const contentEl = emoticonsEl.querySelector(".content");
  if (contentEl) {
    // Prevent native mousedown from focusing ChatBox input on single tap
    listen(
      contentEl,
      "mousedown",
      (e) => {
        if (e.target?.closest?.("canvas")) {
          e.stopPropagation();
        }
      },
      { capture: true },
    );

    // Tap-to-send: single click/tap dispatches dblclick so native onPlayEmoticon sends immediately
    listen(contentEl, "click", (e) => {
      const canvas = e.target?.closest?.("canvas");
      if (!canvas) return;
      e.preventDefault();
      e.stopPropagation();
      canvas.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
      const { shouldClose } = state.onEmoticonSelected();
      if (shouldClose) {
        const titleClose = root.querySelector(".titlebar .close") || closeBtn;
        if (titleClose) {
          titleClose.click();
        } else {
          api?.actions?.perform?.("window", { name: "Emoticons", open: false });
        }
        const stillVisible =
          host &&
          host.style.display !== "none" &&
          (typeof getComputedStyle !== "function" || getComputedStyle(host).display !== "none");
        if (stillVisible) {
          host.style.display = "none";
        }
      }
    });
  }
}
