import {
  WIN_RE,
  MODAL_RE,
  COLOR_FIX_RE,
  HOLD_INFO_RE,
  buildDarkSurfaceCss,
} from "./theme.js";
import {
  attachTouchScroll,
  attachCheckboxStyler,
  attachColorFixer,
  attachLongPressInfo,
} from "./win-helpers.js";
import { ITEM_INFO_CSS } from "./win-item-info.js";
import { buildEquipCss } from "./win-equip.js";
import { buildInvCss, attachInvToolbarEnhancer } from "./win-inv.js";
import { REFINE_CSS, attachRefineEnhancer } from "./win-refine.js";
import { STORAGE_CSS } from "./win-storage.js";
import { buildCashShopCss, attachCashShopEnhancer } from "./win-cashshop.js";
import { SKILL_TREE_CSS } from "./win-skills.js";
import { attachSkillTree } from "./win-skill-tree.js";
import { WIN_STATS_CSS, attachWinStatsLayout } from "./win-stats.js";

export const MOBA_EDGE_X = "clamp(18px, 3.6vw, 46px)";
export const MOBA_EDGE_Y = "clamp(18px, 4.2dvh, 36px)";
import { QUEST_CSS, QUEST_INFO_CSS, attachQuestEnhancer, attachQuestInfoEnhancer } from "./win-quest.js";

export function syncWindowPairing(components) {
  const findVisible = (re) => {
    for (const comp of components.values()) {
      if (
        re.test(comp?.name || "") &&
        comp?.host?.isConnected &&
        comp.host.getClientRects().length > 0 &&
        getComputedStyle(comp.host).display !== "none" &&
        (!/^WinStats/.test(comp?.name || "") || comp.root?.querySelector("#WinStats")?.style?.display !== "none") &&
        (!/^QuestHelper/.test(comp?.name || "") || (comp.root?.querySelector("#QuestInfo")?.style?.display !== "none" && comp.root?.querySelector(".ui-component-root")?.style?.display !== "none"))
      ) {
        return comp;
      }
    }
    return null;
  };

  const equip = findVisible(/^Equipment/);
  const inv = findVisible(/^Inventory/);
  const storage = findVisible(/^Storage/);
  const refine = findVisible(/^Refine/);
  const stats = findVisible(/^WinStats/);
  const itemInfo = findVisible(/^ItemInfo/);
  const itemCompare = findVisible(/^ItemCompare/);
  const quest = findVisible(/^Quest(?!Window|Helper)/);
  const questHelper = findVisible(/^QuestHelper/);

  if (itemInfo?.host) {
    itemInfo.host.setAttribute("data-moba-paired", itemCompare ? "pair" : "solo");
  }
  if (quest && questHelper) {
    quest.host.setAttribute("data-moba-paired", "pair");
    questHelper.host.setAttribute("data-moba-paired", "pair");
  } else {
    if (quest?.host) quest.host.setAttribute("data-moba-paired", "solo");
    if (questHelper?.host) questHelper.host.setAttribute("data-moba-paired", "solo");
  }
  if (inv?.host) {
    if (refine) inv.host.setAttribute("data-moba-refine-open", "1");
    else inv.host.removeAttribute("data-moba-refine-open");
  }

  if (refine && inv) {
    refine.host.setAttribute("data-moba-paired", "pair");
    inv.host.setAttribute("data-moba-paired", "pair");
    if (equip?.host) equip.host.setAttribute("data-moba-paired", "solo");
    if (storage?.host) storage.host.setAttribute("data-moba-paired", "solo");
    if (stats?.host) stats.host.setAttribute("data-moba-paired", "solo");
  } else if (storage && inv) {
    storage.host.setAttribute("data-moba-paired", "pair");
    inv.host.setAttribute("data-moba-paired", "pair");
    if (equip?.host) equip.host.setAttribute("data-moba-paired", "solo");
    if (stats?.host) stats.host.setAttribute("data-moba-paired", "solo");
  } else if (equip && stats && inv) {
    equip.host.setAttribute("data-moba-paired", "stack-top");
    stats.host.setAttribute("data-moba-paired", "stack-bot");
    inv.host.setAttribute("data-moba-paired", "pair");
  } else if (equip && inv) {
    equip.host.setAttribute("data-moba-paired", "pair");
    inv.host.setAttribute("data-moba-paired", "pair");
  } else if (equip && stats) {
    equip.host.setAttribute("data-moba-paired", "pair");
    stats.host.setAttribute("data-moba-paired", "pair-right");
  } else {
    if (equip?.host) equip.host.setAttribute("data-moba-paired", "solo");
    if (inv?.host) inv.host.setAttribute("data-moba-paired", "solo");
    if (storage?.host) storage.host.setAttribute("data-moba-paired", "solo");
    if (refine?.host) refine.host.setAttribute("data-moba-paired", "solo");
    if (stats?.host) stats.host.setAttribute("data-moba-paired", "solo");
  }
}

export function createWindowStyler({ api, listen, icons, components, settingsHub }) {
  const styledRoots = new WeakSet();
  const darkSurfaceCss = buildDarkSurfaceCss(icons);
  const equipCss = buildEquipCss(icons);
  const invCss = buildInvCss(icons);
  const cashShopCss = buildCashShopCss(icons);
  const itemInfoCss = ITEM_INFO_CSS.replace("ICON_CLOSE_PLACEHOLDER", icons.close);
  const questCss = QUEST_CSS
    .replaceAll("ICON_QUEST_PLACEHOLDER", icons.quest)
    .replaceAll("ICON_CLOSE_PLACEHOLDER", icons.close);
  const questInfoCss = QUEST_INFO_CSS
    .replaceAll("ICON_QUEST_PLACEHOLDER", icons.quest)
    .replaceAll("ICON_CLOSE_PLACEHOLDER", icons.close);
  let pendingCardArt = null;

  const openCardModal = ({ titleHtml, descHtml, closeIcon }) => {
    document.getElementById("ro-moba-card-overlay")?.remove();
    const overlayHost = document.createElement("div");
    overlayHost.id = "ro-moba-card-overlay";
    const sr = overlayHost.attachShadow({ mode: "open" });
    sr.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          z-index: 5400;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          background: rgba(4, 8, 18, 0.58);
          backdrop-filter: blur(4px);
          font-family: system-ui, -apple-system, sans-serif;
        }
        .card-dialog {
          position: relative;
          width: min(460px, calc(100vw - 24px));
          max-height: calc(100dvh - 28px);
          padding: clamp(12px, 2vmin, 16px);
          box-sizing: border-box;
          border-radius: 16px;
          background:
            radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14), transparent 55%),
            linear-gradient(170deg, rgba(20, 29, 48, 0.97), rgba(10, 14, 24, 0.98));
          border: 1.5px solid rgba(148, 197, 255, 0.42);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 28px rgba(56, 189, 248, 0.16);
          display: grid;
          grid-template-columns: clamp(84px, 24vw, 118px) minmax(0, 1fr);
          grid-template-rows: auto 1fr;
          column-gap: 14px;
          row-gap: 8px;
          color: #f1f5f9;
        }
        .art {
          grid-column: 1;
          grid-row: 1 / span 2;
          width: 100%;
          aspect-ratio: 3 / 4;
          border-radius: 12px;
          background-color: rgba(255, 255, 255, 0.06);
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          border: 1px solid rgba(125, 211, 252, 0.48);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.48);
        }
        .title {
          grid-column: 2;
          grid-row: 1;
          padding: 0 40px 6px 0;
          font-size: clamp(14.5px, 2.2vw, 17px);
          font-weight: 700;
          line-height: 1.3;
          color: #f8fafc;
          border-bottom: 1px solid rgba(148, 197, 255, 0.24);
        }
        .close {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(148, 197, 255, 0.42);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
        }
        .close::after {
          content: "";
          width: 16px;
          height: 16px;
          background: url("${closeIcon}") center / contain no-repeat;
        }
        .desc {
          grid-column: 2;
          grid-row: 2;
          max-height: calc(100dvh - 140px);
          overflow-y: auto;
          overflow-x: hidden;
          touch-action: pan-y;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          padding-right: 6px;
          font-size: clamp(12.5px, 1.8vw, 14.5px);
          line-height: 1.55;
          color: #e2e8f0;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .desc hr {
          border: 0;
          border-top: 1px solid rgba(148, 197, 255, 0.24);
          margin: 8px 0;
        }
        .desc::-webkit-scrollbar { width: 5px; }
        .desc::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.35); border-radius: 999px; }
        .desc::-webkit-scrollbar-thumb { background: rgba(148, 197, 255, 0.36); border-radius: 999px; }
      </style>
      <div class="card-dialog" role="dialog" aria-modal="true">
        <div class="art"></div>
        <div class="title"></div>
        <button type="button" class="close" aria-label="Close"></button>
        <div class="desc"></div>
      </div>
    `;
    const dialog = sr.querySelector(".card-dialog");
    const artEl = sr.querySelector(".art");
    const titleEl = sr.querySelector(".title");
    const descEl = sr.querySelector(".desc");
    titleEl.innerHTML = titleHtml;
    descEl.innerHTML = descHtml;
    const close = () => overlayHost.remove();
    sr.querySelector(".close").addEventListener("click", close);
    overlayHost.addEventListener("click", (e) => {
      if (!dialog.contains(e.composedPath()[0])) close();
    });
    for (const ev of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel", "click"]) {
      sr.addEventListener(ev, (e) => e.stopPropagation());
    }
    document.body.appendChild(overlayHost);
    for (const el of descEl.querySelectorAll("span, font, p, div")) {
      const m = getComputedStyle(el).color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      let r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (Math.max(r, g, b) < 60 && Math.max(r, g, b) - Math.min(r, g, b) < 25) {
        el.style.setProperty("color", "#f1f5f9", "important");
      } else if (lum < 165) {
        r = Math.round(r + (255 - r) * 0.58);
        g = Math.round(g + (255 - g) * 0.58);
        b = Math.round(b + (255 - b) * 0.58);
        el.style.setProperty("color", `rgb(${r}, ${g}, ${b})`, "important");
      }
    }
    return artEl;
  };

  return function styleComponent(comp) {
    if (!comp?.root) return;
    const { name, root, host } = comp;
    if (name === "CardIllustration" && pendingCardArt) {
      const target = pendingCardArt;
      const contentEl = root.querySelector(".content");
      const closeBtn = root.querySelector(".close");
      host?.style?.setProperty("display", "none", "important");
      let waitedClear = false;
      const applyArt = () => {
        const bg = contentEl?.style?.backgroundImage || "";
        if (!bg || bg === "none" || !bg.includes("url(")) {
          waitedClear = true;
          return false;
        }
        if (target.skipInitial && !waitedClear) return false;
        if (target.artEl?.isConnected) {
          target.artEl.style.backgroundImage = bg;
          target.itemInfoEl?.classList.add("is-card-art");
        }
        pendingCardArt = null;
        host?.style?.removeProperty("display");
        closeBtn?.click();
        return true;
      };
      if (!applyArt() && contentEl) {
        const artObs = new MutationObserver(() => {
          if (applyArt()) artObs.disconnect();
        });
        artObs.observe(contentEl, { attributes: true, attributeFilter: ["style"] });
        setTimeout(() => {
          artObs.disconnect();
          if (pendingCardArt === target) {
            pendingCardArt = null;
            host?.style?.removeProperty("display");
          }
        }, 2500);
      }
      return;
    }
    if (styledRoots.has(root)) return;
    let css = "";

    if (/^Announce/.test(name)) {
      host?.setAttribute("data-moba-announce", "1");
      css = `
        :host([data-moba-announce="1"]) #announce:empty,
        :host([data-moba-announce="1"]:empty) { display: none !important; }
        :host([data-moba-announce="1"]) #announce {
          background: rgba(15, 23, 42, 0.72) !important;
          border-bottom: 1px solid rgba(191, 219, 254, 0.25) !important;
          color: #f8fafc !important;
        }
      `;
    } else if (/^MiniMap/.test(name)) {
      host?.setAttribute("data-moba-ui", "1");
      css = `
        :host([data-moba-ui="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 10px) !important;
          right: calc(env(safe-area-inset-right) + 10px) !important;
          left: auto !important;
          bottom: auto !important;
          z-index: 1450 !important;
          border-radius: 16px !important;
          overflow: hidden !important;
          border: 1.5px solid rgba(191, 219, 254, 0.38) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.48)) !important;
          box-shadow: 0 8px 24px rgba(8, 13, 24, 0.42) !important;
          backdrop-filter: blur(10px) !important;
          transform: scale(clamp(0.86, min(calc(100vw / 1150), calc(100dvh / 660)), 1.12));
          transform-origin: top right;
        }
      `;
    } else if (/^StatusIcons/.test(name)) {
      host?.setAttribute("data-moba-ui", "1");
      css = `
        :host([data-moba-ui="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 160px) !important;
          left: calc(env(safe-area-inset-left) + 12px) !important;
          right: auto !important;
          bottom: auto !important;
          width: auto !important;
          max-width: clamp(206px, 24vw, 248px) !important;
          z-index: 1420 !important;
          pointer-events: auto !important;
        }
        #StatusIcons, #StatusIcons table, #StatusIcons tbody, #StatusIcons tr {
          position: static !important;
          display: flex !important;
          flex-wrap: wrap !important;
          justify-content: flex-start !important;
          gap: 4px !important;
          width: auto !important;
          height: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
        }
        #StatusIcons td, #StatusIcons .state, #StatusIcons > div {
          position: static !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 24px !important;
          height: 24px !important;
          border-radius: 6px !important;
          background: rgba(0, 0, 0, 0.45) !important;
          border: 1px solid rgba(255, 255, 255, 0.22) !important;
          overflow: hidden !important;
        }
        #StatusIcons canvas, #StatusIcons img {
          width: 20px !important;
          height: 20px !important;
          object-fit: contain !important;
        }
      `;
    } else if (/^QuestWindow/i.test(name)) {
      host?.setAttribute("data-moba-quest-hud", "1");
      css = `
        :host([data-moba-quest-hud="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 158px) !important;
          right: calc(env(safe-area-inset-right) + 10px) !important;
          left: auto !important;
          bottom: auto !important;
          width: clamp(148px, 18vw, 188px) !important;
          max-height: clamp(80px, 28dvh, 200px) !important;
          overflow-y: auto !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          overflow-x: hidden !important;
          transform: none !important;
          z-index: 1410 !important;
          pointer-events: none !important;
          border-radius: 12px !important;
          border: 1px solid rgba(191, 219, 254, 0.3) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.68), rgba(15, 23, 42, 0.48)) !important;
          box-shadow: 0 6px 18px rgba(8, 13, 24, 0.38) !important;
          backdrop-filter: blur(10px) !important;
        }
        :host([data-moba-quest-hud="1"]):has(.quest-window-ul:empty) {
          display: none !important;
        }
        #QuestWindow {
          width: 100% !important;
          display: block !important;
          padding: 6px 9px !important;
          box-sizing: border-box !important;
          font-size: 10.5px !important;
          line-height: 1.25 !important;
        }
        #QuestWindow .quest-window-ul {
          list-style: none !important;
          margin: 0 !important;
          padding: 0 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
        }
        #QuestWindow .quest-window-li {
          list-style: none !important;
          margin-top: 6px !important;
        }
        #QuestWindow .quest-window-li:first-child {
          margin-top: 0 !important;
        }
        #QuestWindow .quest-window-li-title {
          color: #fde047 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          line-height: 1.25 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        #QuestWindow .quest-window-li-summary {
          color: #e2e8f0 !important;
          font-size: 10px !important;
          line-height: 1.25 !important;
          word-break: break-word !important;
        }
        #QuestWindow .quest-window-li-monster {
          font-size: 9.5px !important;
          color: #cbd5e1 !important;
          line-height: 1.25 !important;
        }
        #QuestWindow .quest-window-li-monster ul {
          list-style: none !important;
          margin: 2px 0 0 !important;
          padding-left: 10px !important;
        }
      `;
    } else if (name === "MobileUI") {
      css = `
        #MobileUI[id] #joystickContainer {
          left: calc(env(safe-area-inset-left) + ${MOBA_EDGE_X}) !important;
          bottom: calc(env(safe-area-inset-bottom) + ${MOBA_EDGE_Y}) !important;
          width: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
          height: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
          opacity: 0.56 !important;
          pointer-events: none !important;
          transition: opacity 0.14s ease !important;
        }
        #MobileUI[id] #joystickContainer[data-moba-joy-active="1"] {
          left: var(--moba-joy-x, 50%) !important;
          top: var(--moba-joy-y, 50%) !important;
          bottom: auto !important;
          transform: translate(-50%, -50%) !important;
          opacity: 1 !important;
          transition: none !important;
        }
        #MobileUI[id] #joystickBase {
          pointer-events: none !important;
          border: 1.5px solid rgba(191, 219, 254, 0.44) !important;
          background: rgba(15, 23, 42, 0.46) !important;
          box-shadow: 0 6px 20px rgba(8, 13, 24, 0.4), inset 0 0 14px rgba(147, 197, 253, 0.12) !important;
          backdrop-filter: blur(10px) !important;
        }
        #MobileUI[id] #joystickThumb {
          width: 48px !important;
          height: 48px !important;
          background: radial-gradient(circle at 35% 35%, #e0f2fe 0%, #93c5fd 55%, #3b82f6 100%) !important;
          border: 2px solid #ffffff !important;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.52) !important;
        }
      `;
    } else if (name === "ChatBox") {
      host?.setAttribute("data-moba-chat", "1");
      attachTouchScroll(root, listen);
      for (const btn of root.querySelectorAll("button, .ro-mobile-button")) {
        if (/^send$/i.test((btn.textContent || "").trim())) btn.setAttribute("data-moba-send", "1");
      }
      const whisperTargetInput = root.querySelector("#chatbox .input input.username, input.username");
      if (whisperTargetInput && !whisperTargetInput.getAttribute("placeholder")) {
        whisperTargetInput.setAttribute("placeholder", "Whisper");
      }
      const listBtn = root.querySelector("#chatbox .input .list");
      if (listBtn && !listBtn.getAttribute("title")) listBtn.setAttribute("title", "Whisper History");
      const filterBtn = root.querySelector("#chatbox .input .filter");
      if (filterBtn && !filterBtn.getAttribute("title")) filterBtn.setAttribute("title", "Chat Filter");
      const header = root.querySelector("#chatbox .header");
      if (header && !header.querySelector('[data-moba-chat-close="1"]')) {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.setAttribute("data-moba-chat-close", "1");
        closeBtn.setAttribute("aria-label", "Close chat");
        closeBtn.textContent = "×";
        header.appendChild(closeBtn);
        listen(closeBtn, "click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          window.dispatchEvent(new CustomEvent("moba:chat-close"));
        });
      }
      css = `
        :host([data-moba-chat="1"]:not([data-ro-chat-open]):not([data-moba-chat-sending])) { display: none !important; }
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
          gap: 6px !important;
          position: fixed !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          top: auto !important;
          bottom: calc(var(--ro-keyboard-height, 0px) + env(safe-area-inset-bottom) + 14px) !important;
          width: min(520px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
          max-height: 48vh !important;
          z-index: 3200 !important;
        }
        :host([data-moba-chat="1"]) .ui-component-root {
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-end !important;
          gap: 6px !important;
          width: 100% !important;
        }
        :host([data-moba-chat="1"]) #chatbox,
        :host([data-moba-chat="1"]) #chatbox * {
          box-sizing: border-box !important;
        }
        :host([data-moba-chat="1"]) #chatbox {
          position: static !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 6px !important;
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          max-height: 48vh !important;
          background: linear-gradient(165deg, rgba(15, 23, 42, 0.94), rgba(10, 14, 24, 0.96)) !important;
          background-image: none !important;
          border: 1.5px solid rgba(191, 219, 254, 0.36) !important;
          border-radius: 16px !important;
          backdrop-filter: blur(14px) !important;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.68) !important;
          padding: 10px !important;
          color: #f1f5f9 !important;
          overflow: hidden !important;
        }
        :host([data-moba-chat="1"]) #chatbox .size,
        :host([data-moba-chat="1"]) #chatbox > .event,
        :host([data-moba-chat="1"]) #chatbox .header button:not([data-moba-chat-close="1"]) {
          display: none !important;
        }
        :host([data-moba-chat="1"]) #chatbox .chat-function {
          position: static !important;
          flex: 0 0 auto !important;
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          gap: 6px !important;
          width: 100% !important;
          height: auto !important;
          padding: 0 2px !important;
          margin: 0 !important;
        }
        :host([data-moba-chat="1"]) #chatbox .chat-function .cfunc {
          position: static !important;
          width: 24px !important;
          height: 22px !important;
          min-width: 24px !important;
          border-radius: 6px !important;
          border: 1px solid rgba(191, 219, 254, 0.25) !important;
          background-color: rgba(255, 255, 255, 0.08) !important;
          background-position: center !important;
          background-repeat: no-repeat !important;
          background-size: contain !important;
          cursor: pointer !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header {
          position: static !important;
          flex: 0 0 auto !important;
          width: 100% !important;
          height: auto !important;
          min-height: 28px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          background: transparent !important;
          background-image: none !important;
          border: none !important;
          padding: 0 2px 4px !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tabs,
        :host([data-moba-chat="1"]) #chatbox .tabs {
          position: static !important;
          display: flex !important;
          align-items: center !important;
          gap: 6px !important;
          background: transparent !important;
          background-image: none !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tab,
        :host([data-moba-chat="1"]) #chatbox .tab {
          position: static !important;
          height: 24px !important;
          padding: 0 10px !important;
          border-radius: 999px !important;
          background: rgba(255, 255, 255, 0.08) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.25) !important;
          color: #cbd5e1 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          display: inline-flex !important;
          align-items: center !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tab.on,
        :host([data-moba-chat="1"]) #chatbox .header .tab.active,
        :host([data-moba-chat="1"]) #chatbox .tab.on,
        :host([data-moba-chat="1"]) #chatbox .tab.active {
          background: linear-gradient(180deg, rgba(96, 165, 250, 0.45), rgba(37, 99, 235, 0.6)) !important;
          border-color: #93c5fd !important;
          color: #ffffff !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header button,
        :host([data-moba-chat="1"]) #chatbox .header .btn {
          width: 24px !important;
          height: 24px !important;
          min-width: 24px !important;
          padding: 0 !important;
          border-radius: 6px !important;
          background: rgba(255, 255, 255, 0.1) !important;
          border: 1px solid rgba(191, 219, 254, 0.24) !important;
          color: #f8fafc !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          cursor: pointer !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header [data-moba-chat-close="1"] {
          margin-left: auto !important;
          background: rgba(255, 255, 255, 0.14) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.35) !important;
          color: #ffffff !important;
          font-size: 16px !important;
          font-weight: 700 !important;
          line-height: 1 !important;
          flex-shrink: 0 !important;
        }
        :host([data-moba-chat="1"]) #chatbox .contentwrapper {
          position: static !important;
          flex: 1 1 auto !important;
          width: 100% !important;
          height: auto !important;
          min-height: 0 !important;
          max-height: 24vh !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          background: rgba(6, 10, 18, 0.55) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.18) !important;
          border-radius: 10px !important;
          padding: 8px 10px !important;
          margin: 0 !important;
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
          word-break: break-word !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input {
          position: static !important;
          flex: 0 0 auto !important;
          width: 100% !important;
          height: auto !important;
          min-height: 38px !important;
          background: transparent !important;
          background-image: none !important;
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          gap: 6px !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input input.username {
          position: static !important;
          flex: 0 0 92px !important;
          width: 92px !important;
          min-width: 76px !important;
          max-width: 104px !important;
          height: 38px !important;
          min-height: 38px !important;
          background: rgba(15, 23, 42, 0.72) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.34) !important;
          border-radius: 10px !important;
          color: #f8fafc !important;
          padding: 0 10px !important;
          font-size: 13px !important;
          outline: none !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input .list,
        :host([data-moba-chat="1"]) #chatbox .input .filter {
          position: static !important;
          flex: 0 0 auto !important;
          width: 26px !important;
          height: 28px !important;
          min-width: 26px !important;
          border-radius: 8px !important;
          border: 1px solid rgba(191, 219, 254, 0.28) !important;
          background-color: rgba(30, 41, 59, 0.85) !important;
          background-position: center !important;
          background-repeat: no-repeat !important;
          cursor: pointer !important;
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
          height: 38px !important;
          min-height: 38px !important;
          line-height: 36px !important;
          background: rgba(15, 23, 42, 0.72) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.34) !important;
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
        :host([data-moba-chat="1"]) .ro-mobile-button {
          flex: 0 0 auto !important;
          white-space: nowrap !important;
          background: linear-gradient(180deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.95)) !important;
          border: 1px solid rgba(191, 219, 254, 0.38) !important;
          border-radius: 999px !important;
          color: #f8fafc !important;
          height: 34px !important;
          padding: 0 14px !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 5px !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45) !important;
        }
        :host([data-moba-chat="1"]) [data-moba-send="1"]::before {
          content: "";
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          background: url("${icons.send}") center / contain no-repeat;
        }
      `;
    } else if (/^CashShopIcon/i.test(name)) {
      css = `
        :host {
          display: none !important;
          pointer-events: none !important;
        }
      `;
    } else if (name === "ContextMenu") {
      host?.setAttribute("data-moba-ctx", "1");
      css = `
        :host([data-moba-ctx="1"]) {
          z-index: 5300 !important;
        }
      `;
    } else if (WIN_RE.test(name) || root.querySelector("#win_popup")) {
      host?.setAttribute("data-moba-win", "1");
      const isLogin = /^WinLogin/i.test(name);
      const isAuth = /^CharSelect|^CharCreate/i.test(name);
      const isCenteredCard = /^CharCreate|^NpcStore|^NpcBox|^NpcMenu/i.test(name);
      const isModalPopup = MODAL_RE.test(name) || Boolean(root.querySelector("#win_popup"));
      if (isModalPopup) host?.setAttribute("data-moba-modal", "1");

      const isEquip = /^Equipment/.test(name);
      const isInv = /^Inventory/.test(name);
      const isStorage = /^Storage/.test(name);
      const isCashShop = /^CashShop$/i.test(name);
      const isRefine = /^Refine/.test(name);
      const isSkill = /^SkillList/.test(name);
      const isStats = /^WinStats/.test(name);
      const isQuest = /^Quest(?!Window|Helper)/i.test(name);
      const isQuestHelper = /^QuestHelper/i.test(name);
      const isItemInfo = /^(ItemInfo|ItemCompare)/.test(name);
      if (isEquip) host?.setAttribute("data-moba-split", "equip");
      if (isInv) host?.setAttribute("data-moba-split", "inv");
      if (isStorage) host?.setAttribute("data-moba-split", "storage");
      if (isCashShop) {
        host?.setAttribute("data-moba-split", "cashshop");
        host?.setAttribute("data-moba-paired", "solo");
        attachCashShopEnhancer(root, api, listen, comp);
      }
      if (isRefine) host?.setAttribute("data-moba-split", "refine");
      if (isQuest) host?.setAttribute("data-moba-split", "quest");
      if (isQuestHelper) host?.setAttribute("data-moba-split", "questinfo");
      if (isStats) {
        const statsClose = root.querySelector(".titlebar .close");
        if (statsClose && !statsClose.dataset.mobaCloseBound) {
          statsClose.dataset.mobaCloseBound = "1";
          listen(statsClose, "click", () => {
            requestAnimationFrame(() => {
              const winEl = root.querySelector("#WinStats");
              const stillVisible =
                host?.isConnected &&
                getComputedStyle(host).display !== "none" &&
                winEl?.style?.display !== "none";
              if (stillVisible) {
                api.actions.perform("window", { name: "WinStats", open: false });
              }
              if (components) {
                syncWindowPairing(components);
                setTimeout(() => syncWindowPairing(components), 60);
              }
            });
          });
        }
      }
      if (isSkill) {
        host?.setAttribute("data-moba-split", "skill");
        attachSkillTree(root, api, listen, comp);
      }
      if (isStats) host?.setAttribute("data-moba-split", "stats");
      if (/^ItemInfo/i.test(name)) {
        host?.setAttribute("data-moba-split", "iteminfo");
        const itemInfoEl = root.querySelector(".ItemInfo");
        const collectionEl = itemInfoEl?.querySelector(".collection");
        const titleEl = itemInfoEl?.querySelector(".title");
        const descInnerEl = itemInfoEl?.querySelector(".description-inner");
        const optEl = itemInfoEl?.querySelector(".option-container");
        const cardBorderEl = itemInfoEl?.querySelector(".cardlist .border");
        const mountBtn = itemInfoEl?.querySelector(".btn_mounting");
        const viewBtn = itemInfoEl?.querySelector(".event_view .view");
        const closeBtn = itemInfoEl?.querySelector(".close");

        let pendingCardPopupSnap = null;
        const captureSnap = () => ({
          titleNodes: [...(titleEl?.childNodes || [])],
          damaged: titleEl?.classList.contains("damaged") || false,
          collectionBg: collectionEl?.style.backgroundImage || "",
          collectionSrc: collectionEl?.dataset.src || "",
          isCardArt: itemInfoEl?.classList.contains("is-card-art") || false,
          descNodes: [...(descInnerEl?.childNodes || [])],
          optNodes: optEl ? [...optEl.childNodes] : [],
          optDisplay: optEl?.style.display || "",
          cardNodes: [...(cardBorderEl?.childNodes || [])],
          mountDisplay: mountBtn?.style.display || "",
          viewDisplay: viewBtn?.style.display || "",
        });
        const restoreSnap = (snap) => {
          if (!snap || !titleEl || !descInnerEl || !cardBorderEl) return;
          titleEl.classList.toggle("damaged", snap.damaged);
          titleEl.replaceChildren(...snap.titleNodes);
          if (collectionEl) {
            collectionEl.dataset.src = snap.collectionSrc;
            collectionEl.style.backgroundImage = snap.collectionBg;
          }
          itemInfoEl?.classList.toggle("is-card-art", snap.isCardArt);
          descInnerEl.replaceChildren(...snap.descNodes);
          if (optEl) {
            optEl.replaceChildren(...snap.optNodes);
            optEl.style.display = snap.optDisplay;
          }
          cardBorderEl.replaceChildren(...snap.cardNodes);
          if (mountBtn) mountBtn.style.display = snap.mountDisplay;
          if (viewBtn) viewBtn.style.display = snap.viewDisplay;
        };

        const cardListEl = itemInfoEl?.querySelector(".cardlist");
        if (cardListEl) {
          listen(cardListEl, "contextmenu", (e) => {
            const cardItem = e.target?.closest?.(".item");
            if (!cardItem || !cardItem.querySelector(".name")) return;
            const snap = captureSnap();
            pendingCardPopupSnap = snap;
            queueMicrotask(() => {
              if (pendingCardPopupSnap !== snap) return;
              pendingCardPopupSnap = null;
              const cardTitleHtml = titleEl?.innerHTML || "";
              const cardDescHtml = descInnerEl?.innerHTML || "";
              const modalArtEl = openCardModal({
                titleHtml: cardTitleHtml,
                descHtml: cardDescHtml,
                closeIcon: icons.close,
              });
              const ci = components?.get("CardIllustration")?.root?.querySelector(".content");
              if (ci) ci.style.backgroundImage = "none";
              pendingCardArt = { artEl: modalArtEl, skipInitial: Boolean(ci) };
              viewBtn?.click();
              restoreSnap(snap);
            });
          }, true);
          listen(cardListEl, "click", (e) => {
            const cardItem = e.target?.closest?.(".item");
            const iconEl = cardItem?.querySelector?.(".icon");
            if (!cardItem || !iconEl || !cardItem.querySelector(".name")) return;
            e.preventDefault();
            e.stopPropagation();
            iconEl.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
          });
        }

        listen(closeBtn, "click", () => {
          document.getElementById("ro-moba-card-overlay")?.remove();
        });
        api.cleanup(() => document.getElementById("ro-moba-card-overlay")?.remove());

        let lastCardSrc = "";
        const syncCardIllustration = () => {
          if (pendingCardPopupSnap || !viewBtn || !collectionEl) return;
          const isCard = viewBtn.style.display !== "none" && getComputedStyle(viewBtn).display !== "none";
          if (!isCard) {
            lastCardSrc = "";
            itemInfoEl?.classList.remove("is-card-art");
            return;
          }
          const srcKey = `${collectionEl.dataset.src || ""}|${titleEl?.textContent || ""}`;
          if (srcKey === lastCardSrc) return;
          lastCardSrc = srcKey;
          const ci = components?.get("CardIllustration")?.root?.querySelector(".content");
          if (ci) ci.style.backgroundImage = "none";
          pendingCardArt = { itemInfoEl, artEl: collectionEl, skipInitial: Boolean(ci) };
          viewBtn.click();
        };
        if (viewBtn && collectionEl) {
          syncCardIllustration();
          const cardObs = new MutationObserver(syncCardIllustration);
          cardObs.observe(viewBtn, { attributes: true, attributeFilter: ["style"] });
          cardObs.observe(collectionEl, { attributes: true, attributeFilter: ["data-src"] });
          api.cleanup(() => cardObs.disconnect());
        }
      }
      if (/^ItemCompare/i.test(name)) host?.setAttribute("data-moba-split", "itemcompare");

      attachTouchScroll(root, listen);
      attachCheckboxStyler(root, api, listen);
      if (COLOR_FIX_RE.test(name)) attachColorFixer(root, api);
      if (HOLD_INFO_RE.test(name)) attachLongPressInfo(root, isSkill, listen);

      if (isEquip || isInv || isStorage || isRefine || isStats || isQuest || isQuestHelper) {
        const closeSelector = isQuest
          ? ".moba-quest-close, .close-quest-container-btn"
          : isQuestHelper
            ? ".quest-info-bottom-btn, .quest-info-close-btn"
            : ".titlebar .close";
        listen(root.querySelector(closeSelector), "click", () => {
          if (components) {
            requestAnimationFrame(() => syncWindowPairing(components));
            setTimeout(() => syncWindowPairing(components), 60);
          }
        });
      }
      if (isInv) {
        attachInvToolbarEnhancer(root, api, listen, components);
      }
      if (isRefine) {
        attachRefineEnhancer(root, api, listen);
      }
      if (isStats) {
        attachWinStatsLayout(root, api, listen);
      }
      if (isQuest) {
        attachQuestEnhancer(root, api, listen, components);
      }
      if (isQuestHelper) {
        attachQuestInfoEnhancer(root, api, listen, () => {
          if (components) {
            requestAnimationFrame(() => syncWindowPairing(components));
            setTimeout(() => syncWindowPairing(components), 60);
          }
        });
        const qi = root.querySelector("#QuestInfo");
        const uiRoot = root.querySelector(".ui-component-root");
        if (components && (qi || uiRoot)) {
          const qiObs = new MutationObserver(() => {
            requestAnimationFrame(() => syncWindowPairing(components));
          });
          if (qi) qiObs.observe(qi, { attributes: true, attributeFilter: ["style"] });
          if (uiRoot) qiObs.observe(uiRoot, { attributes: true, attributeFilter: ["style"] });
          api.cleanup(() => qiObs.disconnect());
        }
      }

      if (name === "Escape") {
        const openSystemHubIfVisible = () => {
          if (comp.host && comp.host.style.display !== "none") {
            settingsHub?.open("system");
          }
        };
        openSystemHubIfVisible();
        if (comp.host) {
          const escObs = new MutationObserver(openSystemHubIfVisible);
          escObs.observe(comp.host, { attributes: true, attributeFilter: ["style"] });
          api.cleanup(() => escObs.disconnect());
        }
      }

      const winIcon =
        /^Inventory|^Storage/.test(name) ? icons.bag :
        /^Equipment|^Refine/.test(name) ? icons.equip :
        /^WinStats/.test(name) ? icons.stats :
        /^SkillList/.test(name) ? icons.skills :
        /^Quest/.test(name) ? icons.quest :
        /^NpcStore|^CashShop$/i.test(name) ? icons.shop :
        /^NpcBox|^NpcMenu/.test(name) ? icons.talk : "";
      const iconCss = winIcon ? `
        :host([data-moba-win="1"]) .titlebar {
          padding-left: 36px !important;
          background-image: url("${winIcon}"), linear-gradient(90deg, rgba(30, 48, 82, 0.65), rgba(19, 30, 52, 0.75)) !important;
          background-repeat: no-repeat, no-repeat !important;
          background-size: 20px 20px, 100% 100% !important;
          background-position: 10px center, 0 0 !important;
        }
      ` : "";
      const escapeCss = name === "Escape" ? `
        :host([data-moba-win="1"]) {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          width: 0 !important;
          height: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }
        :host([data-moba-win="1"]) #Escape {
          display: none !important;
        }
      ` : "";
      const splitCss = isEquip ? equipCss : isInv ? invCss : isStorage ? STORAGE_CSS : isCashShop ? cashShopCss : isRefine ? REFINE_CSS : isSkill ? SKILL_TREE_CSS : isStats ? WIN_STATS_CSS : isQuest ? questCss : isQuestHelper ? questInfoCss : isItemInfo ? itemInfoCss : escapeCss;
      const modalCss = isModalPopup ? `
        :host([data-moba-win="1"][data-moba-modal="1"]) {
          left: 50% !important;
          top: 50% !important;
          transform: translate(-50%, -50%) !important;
          width: min(380px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
          height: auto !important;
          max-height: calc(var(--ro-view-height, 100dvh) - 36px) !important;
          z-index: 5200 !important;
        }
      ` : "";
      const posCss = (isAuth || /^NpcStore|^NpcBox|^NpcMenu|^PartyFriends/i.test(name)) ? `
        :host([data-moba-win="1"]) {
          ${isAuth ? "top: calc(var(--ro-view-top, 0px) + 20px) !important; max-height: calc(var(--ro-view-height, 100dvh) - 40px) !important;" : ""}
          ${/^NpcBox|^NpcMenu/i.test(name) ? "width: min(680px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${/^NpcStore/i.test(name) ? "width: min(760px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${/^PartyFriends/i.test(name) ? "left: 50% !important; transform: translateX(-50%) !important; width: min(560px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${isCenteredCard ? "left: 50% !important; transform: translateX(-50%) !important;" : ""}
        }
        :host([data-moba-win="1"]) #NpcStore .content {
          max-height: 32dvh !important;
          height: clamp(140px, 26dvh, 260px) !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]):has(#NpcMenu),
        :host([data-moba-win="1"]):has(#NpcBox) {
          overflow: hidden !important;
        }
        :host([data-moba-win="1"]) #NpcMenu .content {
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
        }
        :host([data-moba-win="1"]) :is(#NpcMenu .middle, #NpcBox .content, #NpcStore .content, #VendingShop .content, #PartyFriends .content, #SkillDescription .content) {
          overflow-y: auto !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]) :is(#NpcMenu .middle, #NpcStore .content):has(.ro-custom-scrollbar) {
          padding-right: 4px !important;
        }
      ` : "";
      const loginCss = isLogin ? `
        :host([data-moba-win="1"]) {
          position: fixed !important;
          left: 50% !important;
          top: calc(var(--ro-view-top, 0px) + (var(--ro-view-height, 100dvh) / 2)) !important;
          transform: translate(-50%, -50%) !important;
          width: min(420px, calc(var(--ro-view-width, 100vw) - 28px)) !important;
          height: auto !important;
          max-height: calc(var(--ro-view-height, 100dvh) - 28px) !important;
          overflow-y: auto !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]) #WinLogin {
          position: relative !important;
          inset: auto !important;
          width: 100% !important;
          height: auto !important;
          padding: clamp(18px, 3vmin, 26px) !important;
          border-radius: clamp(16px, 2vmin, 22px) !important;
          box-sizing: border-box !important;
        }
        :host([data-moba-win="1"]) #WinLogin .win_login {
          gap: clamp(10px, 1.5vmin, 14px) !important;
        }
        :host([data-moba-win="1"]) .ro-mobile-title {
          font-size: clamp(21px, 2.8vmin, 26px) !important;
          line-height: 1.25 !important;
          text-align: center !important;
          margin: 0 0 6px !important;
          letter-spacing: 0.01em !important;
        }
        :host([data-moba-win="1"]) #WinLogin input.user,
        :host([data-moba-win="1"]) #WinLogin input.pass {
          min-height: 48px !important;
          padding: 12px 14px !important;
          font-size: 16px !important;
          border-radius: 12px !important;
        }
        :host([data-moba-win="1"]) #WinLogin .connect {
          min-height: 48px !important;
          height: auto !important;
          padding: 12px 16px !important;
          font-size: 16px !important;
          border-radius: 12px !important;
          margin-top: 2px !important;
        }
        :host([data-moba-win="1"]) #WinLogin .btn:not(.connect) {
          min-height: 44px !important;
          height: auto !important;
          padding: 10px 14px !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          border-radius: 12px !important;
        }
        @media (max-height: 480px) {
          :host([data-moba-win="1"]) #WinLogin {
            padding: 14px 18px !important;
          }
          :host([data-moba-win="1"]) #WinLogin .win_login {
            gap: 8px !important;
          }
          :host([data-moba-win="1"]) .ro-mobile-title {
            font-size: 20px !important;
            margin: 0 0 2px !important;
          }
          :host([data-moba-win="1"]) #WinLogin input.user,
          :host([data-moba-win="1"]) #WinLogin input.pass,
          :host([data-moba-win="1"]) #WinLogin .connect {
            min-height: 44px !important;
            padding: 10px 12px !important;
          }
        }
      ` : "";
      css = darkSurfaceCss + iconCss + modalCss + posCss + loginCss + splitCss;
    }

    if (css) {
      root.querySelector('style[data-moba-minimal]')?.remove();
      const style = document.createElement("style");
      style.dataset.mobaMinimal = "true";
      style.textContent = css;
      root.appendChild(style);
      styledRoots.add(root);
      api.cleanup(() => style.remove());
    }
  };
}

export function patchMobileUiHost(api, icons, settingsHub) {
  const controlsHost = document.getElementById("ragnarok-controls");
  const controlsSr = controlsHost?.shadowRoot;
  if (controlsSr && !controlsSr.querySelector("style[data-moba-minimal]")) {
    const cStyle = document.createElement("style");
    cStyle.dataset.mobaMinimal = "true";
    cStyle.textContent = `
      #open { display: none !important; }
      dialog {
        background: rgba(15, 20, 32, 0.95) !important;
        border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
        border-radius: 16px !important;
        color: #f8fafc !important;
      }
      dialog select, dialog button {
        background: rgba(255, 255, 255, 0.12) !important;
        border: 1px solid rgba(148, 197, 255, 0.3) !important;
        color: #f8fafc !important;
        border-radius: 9px !important;
      }
    `;
    controlsSr.appendChild(cStyle);
    api.cleanup(() => cStyle.remove());

    const cOpenBtn = controlsSr.querySelector("#open");
    if (cOpenBtn && settingsHub) {
      const onControlsOpen = (e) => {
        e.stopImmediatePropagation();
        e.preventDefault();
        settingsHub.open("controls");
      };
      cOpenBtn.addEventListener("click", onControlsOpen, { capture: true });
      api.cleanup(() => cOpenBtn.removeEventListener("click", onControlsOpen, { capture: true }));
    }
    const cDialog = controlsSr.querySelector("dialog");
    if (cDialog && settingsHub) {
      const cObs = new MutationObserver(() => {
        if (cDialog.open) {
          cDialog.close();
          settingsHub.open("controls");
        }
      });
      cObs.observe(cDialog, { attributes: true, attributeFilter: ["open"] });
      api.cleanup(() => cObs.disconnect());
    }
  }

  const mobileHost = document.getElementById("ragnarok-mobile");
  const sr = mobileHost?.shadowRoot;
  if (!sr) return false;

  const menu = sr.querySelector(".menu");
  if (menu && controlsSr && !menu.querySelector('[data-moba-controls="1"]')) {
    const btn = document.createElement("button");
    btn.dataset.mobaControls = "1";
    btn.textContent = "Controls";
    btn.addEventListener("click", () => {
      menu.hidden = true;
      sr.querySelector("#menuButton")?.setAttribute("aria-expanded", "false");
      if (settingsHub) settingsHub.open("controls");
      else controlsSr.querySelector("#open")?.click();
    });
    const closeBtn = menu.querySelector('[data-menu="Close"]');
    if (closeBtn) menu.insertBefore(btn, closeBtn);
    else menu.appendChild(btn);
    api.cleanup(() => btn.remove());
  }

  if (sr.querySelector("style[data-moba-minimal]")) return true;
  if (settingsHub) {
    const interceptDisplay = (e) => {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (menu) menu.hidden = true;
      sr.querySelector("#menuButton")?.setAttribute("aria-expanded", "false");
      settingsHub.open("display");
    };
    const displayMenuBtn = menu?.querySelector('[data-menu="Display"]');
    const displayBtn = sr.querySelector("#displayButton");
    displayMenuBtn?.addEventListener("click", interceptDisplay, { capture: true });
    displayBtn?.addEventListener("click", interceptDisplay, { capture: true });
    api.cleanup(() => {
      displayMenuBtn?.removeEventListener("click", interceptDisplay, { capture: true });
      displayBtn?.removeEventListener("click", interceptDisplay, { capture: true });
    });

    const mDialog = sr.querySelector("dialog");
    if (mDialog) {
      const mObs = new MutationObserver(() => {
        if (mDialog.open) {
          mDialog.close();
          settingsHub.open("display");
        }
      });
      mObs.observe(mDialog, { attributes: true, attributeFilter: ["open"] });
      api.cleanup(() => mObs.disconnect());
    }
  }
  const style = document.createElement("style");
  style.dataset.mobaMinimal = "true";
  style.textContent = `
    .vitals, #target, .skills, .actions, #menuButton { display: none !important; }
    .menu {
      top: calc(env(safe-area-inset-top) + 64px) !important;
      right: calc(env(safe-area-inset-right) + 150px) !important;
      background:
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14), transparent 60%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.94), rgba(10, 14, 24, 0.96)) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
      border-radius: 16px !important;
      box-shadow: 0 18px 42px rgba(4, 8, 18, 0.72), inset 0 1px 0 rgba(224, 242, 254, 0.22) !important;
      backdrop-filter: blur(14px) !important;
    }
    .menu button {
      background: linear-gradient(180deg, rgba(56, 82, 128, 0.36), rgba(24, 36, 62, 0.6)) !important;
      border: 1px solid rgba(148, 197, 255, 0.3) !important;
      color: #f0f9ff !important;
      border-radius: 10px !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.18) !important;
    }
    dialog {
      background: rgba(15, 20, 28, 0.94) !important;
      border: 1px solid rgba(255,255,255,0.24) !important;
      border-radius: 14px !important;
      color: #f8fafc !important;
    }
    dialog select, dialog button {
      background: rgba(255,255,255,0.12) !important;
      border: 1px solid rgba(255,255,255,0.24) !important;
      color: #f8fafc !important;
      border-radius: 8px !important;
    }
  `;
  sr.appendChild(style);
  api.cleanup(() => style.remove());
  return true;
}
