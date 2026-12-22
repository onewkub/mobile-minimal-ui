// Emoticon Picker (Alt+L) top-right safe-zone floating popover
import { attachOverlayPropagationGuard } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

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

// Phone layout (a short landscape screen): see client/phone-layout.js.
const EMOTICONS_PHONE_CSS = phoneOnly(`
  :host([data-moba-emoticons="1"]) {
    top: calc(var(--ro-view-top, 0px) + 6px) !important;
    right: calc(env(safe-area-inset-right) + 8px) !important;
    width: min(372px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .titlebar {
    padding: 4px 10px !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .moba-emote-pin {
    min-height: 26px !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .titlebar .close {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    min-height: 28px !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .content {
    grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)) !important;
    gap: 6px !important;
    padding: 8px 10px !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 96px) !important;
    overflow-y: auto !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .navigation {
    padding: 5px 10px !important;
  }
  :host([data-moba-emoticons="1"]) #Emoticons .navigation button {
    min-height: 30px !important;
  }
`);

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
      box-shadow: 0 22px 55px var(--moba-c-drop-78), 0 0 24px var(--moba-c-accent-14) !important;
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
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-95), var(--moba-c-surface-bottom-97)) !important;
      border: 1.5px solid var(--moba-c-line-36) !important;
      border-radius: 16px !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-glint-24) !important;
      color: var(--moba-c-text) !important;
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
      background: transparent !important;
      background-image: var(--moba-t-titlebar-image, none) !important;
      border-bottom: 1px solid var(--moba-c-line-22) !important;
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
      color: var(--moba-c-text-strong) !important;
      text-shadow: none !important;
      vertical-align: middle !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .moba-emote-pin {
      min-height: 30px !important;
      padding: 0 10px !important;
      border-radius: 999px !important;
      border: 1px solid var(--moba-c-line-34) !important;
      background: var(--moba-c-fill-08) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      white-space: nowrap !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .moba-emote-pin.on {
      border-color: var(--moba-c-warning-line) !important;
      background: var(--moba-c-warning-fill-22) !important;
      color: var(--moba-c-warning-soft-text) !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .close {
      width: 30px !important;
      height: 30px !important;
      min-width: 30px !important;
      min-height: 30px !important;
      border-radius: 9px !important;
      background: var(--moba-c-close-btn-bg-10) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-30) !important;
      color: var(--moba-c-close-x-text) !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .titlebar .close:hover {
      background: var(--moba-c-close-x-hover) !important;
      border-color: var(--moba-c-close-x-hover-line) !important;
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
      background: var(--moba-c-emote-cell-bg) !important;
      border: 1px solid var(--moba-c-line-20) !important;
      cursor: pointer !important;
      transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .content canvas:hover,
    :host([data-moba-emoticons="1"]) #Emoticons .content canvas:active {
      background: var(--moba-c-accent-22) !important;
      border-color: var(--moba-c-accent-line-72) !important;
      transform: translateY(-1px) !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      padding: 8px 12px !important;
      background: var(--moba-c-footer-bg-55) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      border-radius: 0 0 14px 14px !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 12px !important;
      font-weight: 600 !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation button {
      min-width: 44px !important;
      min-height: 36px !important;
      padding: 0 12px !important;
      border-radius: 10px !important;
      background: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-line-26) !important;
      color: var(--moba-c-text-soft) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation button:hover:not(.disabled) {
      background: var(--moba-c-accent-22) !important;
      border-color: var(--moba-c-accent-line-65) !important;
      color: var(--moba-c-text-selected) !important;
    }
    :host([data-moba-emoticons="1"]) #Emoticons .navigation button.disabled {
      background: var(--moba-c-pager-disabled-bg) !important;
      color: var(--moba-c-pager-disabled-text) !important;
    }
  ` + EMOTICONS_PHONE_CSS;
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
  // The client labels it "Close", which is wider than the square button; aria-label keeps the word.
  if (closeBtn) closeBtn.textContent = "✕";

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
