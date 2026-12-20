import { MOBA_EDGE_X, MOBA_EDGE_Y, patchMobileUiHost } from "./windows.js";
import { arrangeWindows, isCharacterWindowOpen, toggleCharacterWindow } from "./window-arrangement.js";
import { createMenuDrawer } from "./win-menu.js";
import { createShortcutSlotsWindow } from "./win-shortcut-slots.js";
import { readSlot, slotElement, slotIndex } from "./shortcut-slots.js";
import { bindFullscreenButton } from "./fullscreen.js";
import { isEnemy, isGone, lockEnemy, planCast, readSkillIds, skillKind } from "./skill-cast.js";

const LONG_PRESS_MS = 500;
const CAST_HINT_MS = 1600;

/**
 * Copies the last three chat lines of the client's ChatBox into the HUD preview. Other players
 * type them, so they go in as text and are never parsed as HTML.
 */
export function renderChatPreview(chatLogEl, contentEl) {
  const texts = [...contentEl.querySelectorAll("div, p")].slice(-3).map((node) => node.textContent || "");
  if (!texts.length) return;
  const key = JSON.stringify(texts);
  if (chatLogEl.dataset.lastLines === key) return;
  chatLogEl.dataset.lastLines = key;
  chatLogEl.replaceChildren(...texts.map((text) => {
    const line = document.createElement("div");
    line.className = "chat-line";
    line.textContent = text;
    return line;
  }));
}

export function mountMobaHud({ api, listen, components, icons, settingsHub, onVisibilityChange }) {
  let activeRow = Math.max(0, Math.min(3, Number(api.preferences.get("row", 0)) || 0));
  const imageCache = new Map();
  const loadGameImage = (path) => {
    if (imageCache.has(path)) return imageCache.get(path);
    const p = Promise.resolve(api.screens?.image?.(path)).catch(() => null);
    imageCache.set(path, p);
    return p;
  };

  const hudHost = document.createElement("div");
  hudHost.id = "ro-moba-minimal-hud";
  const shadow = hudHost.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        --moba-edge-x: ${MOBA_EDGE_X};
        --moba-edge-y: ${MOBA_EDGE_Y};
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 1410;
        font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        user-select: none;
        -webkit-user-select: none;
      }
      * { box-sizing: border-box; }
      .hud[hidden] { display: none !important; }
      .hud { position: absolute; inset: 0; pointer-events: none; }

      /* TOP-LEFT: Vitals Card (Tap for Stats + Equipment) */
      .top-left-wrap {
        position: absolute;
        top: calc(env(safe-area-inset-top) + 10px);
        left: calc(env(safe-area-inset-left) + 12px);
        pointer-events: auto;
      }
      .vitals-card {
        width: clamp(206px, 24vw, 248px);
        padding: 9px 11px;
        border-radius: 16px;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.88), rgba(12, 18, 34, 0.82));
        border: 1.5px solid rgba(191, 219, 254, 0.36);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: 0 8px 24px rgba(8, 13, 24, 0.38);
        cursor: pointer;
        transition: border-color 0.15s ease, transform 0.1s ease;
      }
      .vitals-card:hover { border-color: rgba(147, 197, 253, 0.72); }
      .vitals-card:active { transform: scale(0.985); }
      .vitals-card.active {
        border-color: #93c5fd;
        box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.32), 0 8px 24px rgba(8, 13, 24, 0.44);
      }

      .vitals-head {
        display: flex;
        align-items: center;
        gap: 9px;
        margin-bottom: 7px;
      }
      .job-badge {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: linear-gradient(145deg, rgba(96, 165, 250, 0.42), rgba(30, 58, 138, 0.62));
        border: 1.5px solid rgba(191, 219, 254, 0.72);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
      }
      .job-badge img {
        width: 24px;
        height: 24px;
        object-fit: contain;
        image-rendering: pixelated;
      }
      .job-badge svg { width: 18px; height: 18px; color: #e0f2fe; }
      .id-meta { flex: 1; min-width: 0; }
      .id-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .char-name {
        font-size: 13px;
        font-weight: 700;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75);
      }
      .char-lv {
        font-size: 10.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(59, 130, 246, 0.32);
        border: 1px solid rgba(147, 197, 253, 0.45);
        color: #dbeafe;
        flex-shrink: 0;
      }
      .char-job {
        font-size: 10.5px;
        font-weight: 600;
        color: #cbd5e1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }

      .meter-pill {
        position: relative;
        height: 16px;
        border-radius: 999px;
        background: rgba(12, 18, 30, 0.68);
        border: 1px solid rgba(255, 255, 255, 0.24);
        overflow: hidden;
        margin-bottom: 5px;
      }
      .meter-pill.meter-exp {
        height: 13px;
        margin-bottom: 4px;
        border-color: rgba(255, 255, 255, 0.18);
      }
      .meter-pill.meter-last { margin-bottom: 0; }
      .fill-hp, .fill-sp, .fill-bexp, .fill-jexp {
        position: absolute;
        inset: 0 auto 0 0;
        width: 0%;
        border-radius: 999px;
        transition: width 0.14s linear;
      }
      .fill-hp, .fill-sp { width: 100%; }
      .fill-hp { background: linear-gradient(90deg, #22c55e, #4ade80); }
      .fill-sp { background: linear-gradient(90deg, #3b82f6, #60a5fa); }
      .fill-bexp { background: linear-gradient(90deg, #d97706, #fbbf24); }
      .fill-jexp { background: linear-gradient(90deg, #7c3aed, #a78bfa); }
      .meter-text {
        position: relative;
        z-index: 1;
        height: 100%;
        padding: 0 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #ffffff;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
      }
      .meter-pill.meter-exp .meter-text {
        font-size: 9px;
        padding: 0 7px;
      }

      /* TOP-CENTER: Target Frame */
      .target-card {
        position: absolute;
        top: calc(env(safe-area-inset-top) + 10px);
        left: 50%;
        transform: translateX(-50%);
        width: clamp(160px, 16vw, 210px);
        padding: 7px 11px 8px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(30, 16, 24, 0.88), rgba(15, 23, 42, 0.84));
        border: 1.5px solid rgba(248, 113, 113, 0.52);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: 0 8px 24px rgba(8, 13, 24, 0.42);
        display: flex;
        flex-direction: column;
        gap: 5px;
        pointer-events: none;
      }
      @media (max-width: 1250px) {
        .target-card {
          top: calc(env(safe-area-inset-top) + 72px);
        }
      }
      .target-card[hidden] { display: none; }
      .target-card.is-neutral {
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.88), rgba(12, 18, 34, 0.82));
        border-color: rgba(191, 219, 254, 0.36);
      }
      .target-name {
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.2;
        color: #fef2f2;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
      }
      .target-card.is-neutral .target-name {
        color: #f8fafc;
      }
      .target-hp-pill {
        position: relative;
        height: 15px;
        border-radius: 999px;
        background: rgba(12, 18, 30, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.22);
        overflow: hidden;
      }
      .target-hp-pill[hidden] { display: none; }
      .fill-target-hp {
        position: absolute;
        inset: 0 auto 0 0;
        width: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #dc2626, #f87171);
        transition: width 0.14s linear;
      }
      .target-hp-text {
        position: relative;
        z-index: 1;
        height: 100%;
        padding: 0 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #ffffff;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
      }

      /* TOP-RIGHT: Floating Icons (Bag, Equip, Skills, Quest, Shop, Menu) beside Minimap */
      .top-right-bar {
        position: absolute;
        top: calc(env(safe-area-inset-top) + 10px);
        right: calc(env(safe-area-inset-right) + clamp(134px, 14vw, 158px));
        display: flex;
        align-items: flex-start;
        gap: clamp(3px, 0.5vw, 6px);
        pointer-events: auto;
      }
      .q-float {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 3px 5px;
        border-radius: 12px;
        background: transparent;
        border: 1px solid transparent;
        color: #f8fafc;
        font-family: inherit;
        cursor: pointer;
        touch-action: manipulation;
        transition: background 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .q-float:active { transform: scale(0.93); }
      .q-float[hidden] { display: none; }
      .q-float-ico {
        width: clamp(30px, 3.6vw, 36px);
        height: clamp(30px, 3.6vw, 36px);
        border-radius: 11px;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.86), rgba(15, 23, 42, 0.76));
        border: 1.5px solid rgba(191, 219, 254, 0.34);
        backdrop-filter: var(--moba-blur-md, none);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(8, 13, 24, 0.32);
        transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
      }
      .q-float-ico img {
        width: 21px;
        height: 21px;
        object-fit: contain;
        pointer-events: none;
      }
      .q-float-ico svg {
        width: 18px;
        height: 18px;
        color: #f1f5f9;
        pointer-events: none;
      }
      .q-float-lbl {
        font-size: 10px;
        font-weight: 700;
        line-height: 1;
        color: #f8fafc;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.92), 0 0 5px rgba(0, 0, 0, 0.65);
      }
      .q-float.active .q-float-ico {
        background: linear-gradient(180deg, rgba(96, 165, 250, 0.52), rgba(37, 99, 235, 0.68));
        border-color: #ffffff;
        box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.45), 0 6px 16px rgba(37, 99, 235, 0.42);
      }

      /* BOTTOM-CENTER: In-Game Chat Bar */
      .bottom-chat {
        position: absolute;
        left: 50%;
        bottom: calc(env(safe-area-inset-bottom) + var(--moba-edge-y));
        transform: translateX(-50%);
        width: min(320px, calc(100vw - 2 * var(--moba-edge-x) - 520px));
        min-width: 200px;
        border-radius: 16px;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.84), rgba(12, 18, 34, 0.9));
        border: 1px solid rgba(191, 219, 254, 0.28);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: 0 8px 24px rgba(8, 13, 24, 0.42);
        overflow: hidden;
        pointer-events: auto;
      }
      @media (max-width: 720px) {
        .bottom-chat { display: none; }
      }
      .chat-log {
        padding: 6px 10px 4px;
        max-height: 54px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        gap: 2px;
        cursor: pointer;
      }
      .chat-line {
        font-size: 11px;
        line-height: 1.25;
        color: #e2e8f0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
      }
      .chat-input-row {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        background: rgba(15, 23, 42, 0.56);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .chat-input {
        flex: 1;
        min-width: 0;
        background: transparent;
        border: none;
        outline: none;
        color: #ffffff;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 500;
        user-select: text;
        -webkit-user-select: text;
      }
      .chat-input::placeholder { color: rgba(203, 213, 225, 0.68); }
      .chat-send-btn {
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid rgba(191, 219, 254, 0.45);
        background: linear-gradient(180deg, #60a5fa, #3b82f6);
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
      }

      /* BOTTOM-LEFT: Floating Movement Joystick Touch Zone */
      .joy-zone {
        position: absolute;
        left: 0;
        bottom: 0;
        width: clamp(220px, 32vw, 380px);
        height: clamp(120px, min(44dvh, calc(100dvh - 175px)), 360px);
        pointer-events: auto;
        touch-action: none;
      }

      /* BOTTOM-RIGHT: MOBA Cluster (5 Item Slots + Compact Row Icon + 4 Skill Orbs + Attack) */
      .moba-cluster {
        position: absolute;
        right: calc(env(safe-area-inset-right) + var(--moba-edge-x));
        bottom: calc(env(safe-area-inset-bottom) + var(--moba-edge-y));
        width: 290px;
        height: 248px;
        pointer-events: none;
        transform: scale(clamp(0.76, min(calc(100vw / 1060), calc(100dvh / 640)), 1.06));
        transform-origin: bottom right;
      }
      .orb {
        position: absolute;
        pointer-events: auto;
        touch-action: none;
        border-radius: 999px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #fff;
        background: radial-gradient(circle at 30% 25%, rgba(51, 65, 85, 0.78), rgba(15, 23, 42, 0.88));
        border: 1.5px solid rgba(191, 219, 254, 0.42);
        box-shadow: 0 6px 16px rgba(8, 13, 24, 0.42);
        backdrop-filter: var(--moba-blur-md, none);
        background-position: center;
        background-repeat: no-repeat;
        background-size: 100% 100%;
        padding: 0;
        cursor: pointer;
        transition: transform 0.1s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      }
      .orb:active, .orb.aiming {
        transform: scale(0.92);
        border-color: #ffffff;
        box-shadow: 0 0 14px rgba(96, 165, 250, 0.55);
      }
      .orb-atk {
        right: 4px;
        bottom: 4px;
        width: 78px;
        height: 78px;
        background: linear-gradient(180deg, #6ba3ff 0%, #467cf5 52%, #3162d9 100%);
        border: 2.5px solid rgba(224, 240, 255, 0.94);
        box-shadow:
          inset 0 2px 6px rgba(255, 255, 255, 0.5),
          inset 0 -4px 8px rgba(15, 23, 42, 0.32),
          0 8px 24px rgba(37, 99, 235, 0.52);
      }
      .orb-sub {
        width: 42px;
        height: 42px;
        font-size: 10px;
        font-weight: 600;
      }
      #moba-talk { right: 170px; bottom: 4px; }
      #moba-loot { right: 170px; bottom: 54px; }

      .orb-skill { width: 48px; height: 48px; font-size: 11px; font-weight: 700; }
      .orb.has-icon { background-size: 32px, 100% 100%; }
      .orb-item {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        font-size: 10.5px;
        font-weight: 700;
      }
      .orb-item.has-icon { background-size: 28px, 100% 100%; }
      .key-badge {
        position: absolute;
        bottom: -3px;
        right: -3px;
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid rgba(191, 219, 254, 0.4);
        font-size: 9px;
        line-height: 1.1;
      }

      /* 4 Primary Skill Orbs (F1-F4) in Arc around Attack */
      [data-slot="0"] { right: 106px; bottom: 6px; }
      [data-slot="1"] { right: 98px;  bottom: 64px; }
      [data-slot="2"] { right: 56px;  bottom: 108px; }
      [data-slot="3"] { right: 6px;   bottom: 126px; }

      /* Top 5 Potion / Usable Item Slots (F5-F9) */
      [data-slot="4"] { right: 242px; top: 4px; }
      [data-slot="5"] { right: 194px; top: 4px; }
      [data-slot="6"] { right: 146px; top: 4px; }
      [data-slot="7"] { right: 98px;  top: 4px; }
      [data-slot="8"] { right: 50px;  top: 4px; }

      /* Compact Row Switcher Icon */
      .row-btn {
        position: absolute;
        right: 6px;
        top: 6px;
        pointer-events: auto;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.78));
        border: 1.5px solid rgba(191, 219, 254, 0.42);
        color: #e0f2fe;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: 0 4px 12px rgba(8, 13, 24, 0.35);
      }
      .row-btn:active { transform: scale(0.92); }
      .row-btn svg { width: 16px; height: 16px; pointer-events: none; }
      .row-badge {
        position: absolute;
        top: -3px;
        right: -3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #3b82f6;
        border: 1.5px solid #ffffff;
        color: #ffffff;
        font-size: 9.5px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .cancel-zone {
        position: absolute;
        right: 6px;
        bottom: 256px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(220, 38, 38, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.75);
        color: #fff;
        font-size: 11.5px;
        font-weight: 700;
        backdrop-filter: var(--moba-blur-sm, none);
      }
      .cancel-zone[hidden] { display: none; }
      .cast-hint {
        position: absolute;
        right: 6px;
        bottom: 256px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.86);
        border: 1px solid rgba(147, 197, 253, 0.75);
        color: #fff;
        font-size: 11.5px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
      }
      .cast-hint[hidden] { display: none; }
      .cancel-zone.hot { transform: scale(1.1); background: rgba(239, 68, 68, 0.94); }

      .aim-tether {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .aim-tether[hidden] { display: none; }
      .aim-tether line {
        stroke: rgba(147, 197, 253, 0.72);
        stroke-width: 2.5;
        stroke-dasharray: 6 5;
        stroke-linecap: round;
      }
      .aim-tether.cancelling line { stroke: rgba(248, 113, 113, 0.85); }

      .aim-reticle {
        position: fixed;
        width: 76px;
        height: 76px;
        margin-left: -38px;
        margin-top: -38px;
        border-radius: 999px;
        border: 2px solid rgba(147, 197, 253, 0.95);
        background: rgba(59, 130, 246, 0.16);
        box-shadow: 0 0 22px rgba(96, 165, 250, 0.45), inset 0 0 12px rgba(191, 219, 254, 0.25);
        pointer-events: none;
      }
      .aim-reticle.cancelling {
        border-color: rgba(248, 113, 113, 0.95);
        background: rgba(239, 68, 68, 0.18);
        box-shadow: 0 0 22px rgba(239, 68, 68, 0.45);
      }
      .aim-reticle::after {
        content: "";
        position: absolute;
        left: 50%; top: 50%;
        width: 8px; height: 8px;
        margin: -4px 0 0 -4px;
        border-radius: 999px;
        background: #fff;
      }
      .aim-reticle[hidden] { display: none; }
    </style>
    <div class="hud" hidden>
      <div class="top-left-wrap">
        <div class="vitals-card" id="moba-vitals-btn" title="Tap to open Stats & Equipment">
          <div class="vitals-head">
            <div class="job-badge">
              <img id="moba-job-img" alt="" hidden />
              <svg id="moba-job-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.2 6.5L22 9.5l-5 4.9 1.2 6.8L12 18l-6.2 3.2L7 14.4 2 9.5l6.8-1L12 2z"/></svg>
            </div>
            <div class="id-meta">
              <div class="id-row">
                <span class="char-name" id="moba-name">Player</span>
                <span class="char-lv" id="moba-lv">Lv.1</span>
              </div>
              <div class="char-job" id="moba-job">Adventurer</div>
            </div>
          </div>
          <div class="meter-pill">
            <div class="fill-hp" id="moba-hp-bar"></div>
            <div class="meter-text"><span>HP</span><span id="moba-hp-text">0 / 0</span></div>
          </div>
          <div class="meter-pill">
            <div class="fill-sp" id="moba-sp-bar"></div>
            <div class="meter-text"><span>SP</span><span id="moba-sp-text">0 / 0</span></div>
          </div>
          <div class="meter-pill meter-exp">
            <div class="fill-bexp" id="moba-bexp-bar"></div>
            <div class="meter-text"><span>EXP</span><span id="moba-bexp-text">0.0%</span></div>
          </div>
          <div class="meter-pill meter-exp meter-last">
            <div class="fill-jexp" id="moba-jexp-bar"></div>
            <div class="meter-text"><span>Job EXP</span><span id="moba-jexp-text">0.0%</span></div>
          </div>
        </div>
      </div>

      <div class="target-card" id="moba-target" hidden>
        <div class="target-name" id="moba-target-name">Target</div>
        <div class="target-hp-pill" id="moba-target-hp-wrap" hidden>
          <div class="fill-target-hp" id="moba-target-hp-bar"></div>
          <div class="target-hp-text" id="moba-target-hp-text">0 / 0</div>
        </div>
      </div>

      <div class="top-right-bar">
        <button class="q-float" data-win="Inventory">
          <span class="q-float-ico"><img src="${icons.bag}" alt="" /></span>
          <span class="q-float-lbl">Bag</span>
        </button>
        <button class="q-float" data-win="Equipment">
          <span class="q-float-ico"><img src="${icons.equip}" alt="" /></span>
          <span class="q-float-lbl">Equip</span>
        </button>
        <button class="q-float" data-win="SkillList">
          <span class="q-float-ico"><img src="${icons.skills}" alt="" /></span>
          <span class="q-float-lbl">Skills</span>
        </button>
        <button class="q-float" data-win="Quest">
          <span class="q-float-ico"><img src="${icons.quest}" alt="" /></span>
          <span class="q-float-lbl">Quest</span>
        </button>
        <button class="q-float" id="moba-shop-btn">
          <span class="q-float-ico"><img src="${icons.shop}" alt="" /></span>
          <span class="q-float-lbl">Shop</span>
        </button>
        <button class="q-float" id="moba-fullscreen-btn" aria-label="Fullscreen" aria-pressed="false" title="Toggle Fullscreen">
          <span class="q-float-ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </span>
          <span class="q-float-lbl">Full</span>
        </button>
        <button class="q-float" id="moba-menu-btn" aria-label="Menu">
          <span class="q-float-ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </span>
          <span class="q-float-lbl">Menu</span>
        </button>
      </div>

      <div class="joy-zone" id="moba-joy-zone" aria-hidden="true"></div>

      <div class="bottom-chat" id="moba-bottom-chat">
        <div class="chat-log" id="moba-chat-log" title="Tap to expand Chat">
          <div class="chat-line" style="opacity:0.65;">Tap to open chat...</div>
        </div>
        <div class="chat-input-row">
          <input type="text" class="chat-input" id="moba-chat-input" placeholder="Tap to chat..." />
          <button type="button" class="chat-send-btn" id="moba-chat-send">Send</button>
        </div>
      </div>

      <div class="moba-cluster">
        <button class="orb orb-atk" id="moba-atk" aria-label="Attack">
          <img src="${icons.atk}" alt="" style="width:42px;height:42px;object-fit:contain;pointer-events:none;" />
        </button>
        <button class="orb orb-sub" id="moba-talk" aria-label="Talk">
          <img src="${icons.talk}" alt="" style="width:24px;height:24px;object-fit:contain;pointer-events:none;" />
        </button>
        <button class="orb orb-sub" id="moba-loot" aria-label="Loot">
          <img src="${icons.loot}" alt="" style="width:24px;height:24px;object-fit:contain;pointer-events:none;" />
        </button>
        ${[0, 1, 2, 3]
          .map(
            (i) =>
              `<button class="orb orb-skill" data-slot="${i}"><span class="slot-lbl">F${i + 1}</span><span class="key-badge">${i + 1}</span></button>`,
          )
          .join("")}
        ${[4, 5, 6, 7, 8]
          .map(
            (i) =>
              `<button class="orb orb-item" data-slot="${i}"><span class="slot-lbl">F${i + 1}</span><span class="key-badge">${i + 1}</span></button>`,
          )
          .join("")}
        <button class="row-btn" id="moba-row-btn" aria-label="Switch Skill Row">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          <span class="row-badge" id="moba-row-num">1</span>
        </button>
        <div class="cancel-zone" id="moba-cancel" hidden>✕ Cancel</div>
        <div class="cast-hint" id="moba-cast-hint" role="status" hidden>Drag to place</div>
      </div>
      <svg class="aim-tether" id="moba-aim-tether" hidden>
        <line id="moba-aim-line" x1="0" y1="0" x2="0" y2="0" />
      </svg>
      <div class="aim-reticle" id="moba-reticle" hidden></div>
    </div>
  `;
  document.body.appendChild(hudHost);
  api.cleanup(() => hudHost.remove());

  for (const ev of [
    "pointerdown", "pointermove", "pointerup",
    "mousedown", "mousemove", "mouseup", "click",
    "touchstart", "touchmove", "touchend", "touchcancel",
  ]) {
    listen(shadow, ev, (e) => e.stopPropagation());
  }

  const hudEl = shadow.querySelector(".hud");
  const aimTetherEl = shadow.querySelector("#moba-aim-tether");
  const aimLineEl = shadow.querySelector("#moba-aim-line");
  const reticleEl = shadow.querySelector("#moba-reticle");
  const cancelEl = shadow.querySelector("#moba-cancel");
  const castHintEl = shadow.querySelector("#moba-cast-hint");
  let castHintTimer = 0;
  const showCastHint = (visible) => {
    clearTimeout(castHintTimer);
    castHintEl.hidden = !visible;
    if (visible) castHintTimer = setTimeout(() => showCastHint(false), CAST_HINT_MS);
  };
  api.cleanup(() => clearTimeout(castHintTimer));
  const rowBtn = shadow.querySelector("#moba-row-btn");
  const rowNum = shadow.querySelector("#moba-row-num");
  rowNum.textContent = String(activeRow + 1);

  let lastJobId = null;

  // Cached DOM references for hot-path sync
  const vitalsBtn = shadow.querySelector("#moba-vitals-btn");
  const menuBtn = shadow.querySelector("#moba-menu-btn");
  const nameEl = shadow.querySelector("#moba-name");
  const lvEl = shadow.querySelector("#moba-lv");
  const jobEl = shadow.querySelector("#moba-job");
  const hpTextEl = shadow.querySelector("#moba-hp-text");
  const spTextEl = shadow.querySelector("#moba-sp-text");
  const hpBarEl = shadow.querySelector("#moba-hp-bar");
  const spBarEl = shadow.querySelector("#moba-sp-bar");
  const bexpTextEl = shadow.querySelector("#moba-bexp-text");
  const jexpTextEl = shadow.querySelector("#moba-jexp-text");
  const bexpBarEl = shadow.querySelector("#moba-bexp-bar");
  const jexpBarEl = shadow.querySelector("#moba-jexp-bar");
  const jobImgEl = shadow.querySelector("#moba-job-img");
  const jobSvgEl = shadow.querySelector("#moba-job-svg");
  const targetEl = shadow.querySelector("#moba-target");
  const targetNameEl = shadow.querySelector("#moba-target-name");
  const targetHpWrapEl = shadow.querySelector("#moba-target-hp-wrap");
  const targetHpBarEl = shadow.querySelector("#moba-target-hp-bar");
  const targetHpTextEl = shadow.querySelector("#moba-target-hp-text");
  const chatLogEl = shadow.querySelector("#moba-chat-log");
  const bottomChatEl = shadow.querySelector("#moba-bottom-chat");
  const quickBtns = [...shadow.querySelectorAll("[data-win]")].map((el) => ({
    el,
    win: el.dataset.win,
  }));
  const slotBtns = [...shadow.querySelectorAll("[data-slot]")].map((el) => ({
    el,
    slotIdx: Number(el.dataset.slot),
    lblEl: el.querySelector(".slot-lbl"),
  }));

  function dispatchCanvasEvent(type, clientX, clientY) {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    canvas.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX,
        clientY,
        button: 0,
        buttons: type === "mousedown" ? 1 : 0,
      }),
    );
  }

  // The client works out which cell and actor are under the pointer while it draws
  // a frame, so a press sent along with the move lands where the last one was.
  // 40 ms covers a frame at the client's 30 FPS limit.
  let unmounted = false;
  api.cleanup(() => { unmounted = true; });
  function clickCanvas(x, y, { onlyIf, then } = {}) {
    dispatchCanvasEvent("mousemove", x, y);
    const start = performance.now();
    let frames = 0;
    const press = () => {
      if (unmounted) return;
      if (++frames < 2 || performance.now() - start < 40) {
        requestAnimationFrame(press);
        return;
      }
      if (!onlyIf || onlyIf()) {
        dispatchCanvasEvent("mousedown", x, y);
        dispatchCanvasEvent("mouseup", x, y);
        dispatchCanvasEvent("click", x, y);
      }
      then?.();
    };
    requestAnimationFrame(press);
  }

  const bindTap = (el, fn) => {
    if (!el) return;
    let pid = null;
    listen(el, "pointerdown", (e) => {
      pid = e.pointerId;
      el.setPointerCapture(pid);
    });
    listen(el, "pointerup", (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      fn();
    });
    listen(el, "click", (e) => {
      if (e.detail === 0) fn();
    });
  };

  const isWinOpen = (prefix) => {
    const re = new RegExp(`^${prefix}`);
    for (const comp of components.values()) {
      if (!re.test(comp?.name || "") || !comp?.host?.isConnected) continue;
      if (comp.host.style?.display === "none" || comp.host.hidden) continue;
      if (/^WinStats/.test(comp?.name || "") && comp.root?.querySelector("#WinStats")?.style?.display === "none") {
        continue;
      }
      const st = getComputedStyle(comp.host);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) continue;
      const r = comp.host.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return true;
    }
    return false;
  };

  bindTap(shadow.querySelector("#moba-atk"), () => api.actions.perform("attack"));
  bindTap(shadow.querySelector("#moba-talk"), () => api.actions.perform("interact"));
  bindTap(shadow.querySelector("#moba-loot"), () => api.actions.perform("pickup"));
  bindTap(rowBtn, () => {
    activeRow = (activeRow + 1) % 4;
    api.preferences.set("row", activeRow);
    rowNum.textContent = String(activeRow + 1);
    syncShortcuts();
    shortcutSlots.sync();
  });

  // Player card tap -> open or close the Character Window
  bindTap(shadow.querySelector("#moba-vitals-btn"), () => {
    toggleCharacterWindow(components, api.actions.perform);
  });

  // Shop button -> click CashShopIcon or close CashShop
  bindTap(shadow.querySelector("#moba-shop-btn"), () => {
    const shopWin = [...components.values()].find((c) => /^CashShop$/i.test(c?.name || ""));
    if (shopWin?.host?.isConnected && getComputedStyle(shopWin.host).display !== "none") {
      shopWin.root?.querySelector(".close, .btn_close, button")?.click();
      return;
    }
    // The client's open handler is on the button itself, not on its #CashShopIcon wrapper.
    components.get("CashShopIcon")?.root?.querySelector(".cashshop-icon")?.click();
  });

  // Fullscreen toggle (for tablet/mobile/desktop browsers supporting Fullscreen API)
  bindFullscreenButton(shadow.querySelector("#moba-fullscreen-btn"), listen);

  const shortcutSlots = createShortcutSlotsWindow({ api, components, listen, getActiveRow: () => activeRow });

  // Menu Drawer -> toggle 3-column tablet tile grid
  const menuDrawer = createMenuDrawer({
    api,
    components,
    menuBtn: shadow.querySelector("#moba-menu-btn"),
    listen,
    onChatOpen: () => syncChatPreview(),
    onShortcutSlotsOpen: () => shortcutSlots.open(),
  });
  bindTap(shadow.querySelector("#moba-menu-btn"), () => {
    menuDrawer.toggle();
  });

  // Bottom-center Chat Log tap -> toggle full ChatBox
  const getDeepActiveElement = () => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  };

  const isEditableTarget = (el) => {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName?.toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  };

  const getChatMessageInput = (chat = components.get("ChatBox")) =>
    chat?.root?.querySelector(".message.input-chatbox, .input-chatbox");

  const collapseExpandedChat = (chat = components.get("ChatBox")) => {
    if (!chat?.host) return;
    delete chat.host.dataset.roChatOpen;
    chat.root?.activeElement?.blur?.();
    const deepActive = getDeepActiveElement();
    if (deepActive && (chat.root?.contains(deepActive) || chat.host.contains(deepActive))) {
      deepActive.blur?.();
    }
    syncChatPreview();
  };

  const toggleFullChat = () => {
    const chat = components.get("ChatBox");
    if (!chat?.host) return;
    if (chat.host.dataset.roChatOpen) {
      collapseExpandedChat(chat);
    } else {
      chat.host.dataset.roChatOpen = "true";
      getChatMessageInput(chat)?.focus();
    }
  };
  bindTap(shadow.querySelector("#moba-chat-log"), toggleFullChat);

  // Bottom-center inline chat input & send
  const chatInput = shadow.querySelector("#moba-chat-input");
  const sendInlineChat = () => {
    const text = (chatInput?.value || "").trim();
    if (!text) return;
    if (/^[@#]/.test(text) && api.server?.command?.(text)) {
      chatInput.value = "";
      setTimeout(syncChatPreview, 60);
      return;
    }
    const chat = components.get("ChatBox");
    const boxInput = getChatMessageInput(chat);
    if (chat?.host && boxInput) {
      const wasOpen = Boolean(chat.host.dataset.roChatOpen);
      if (!wasOpen) chat.host.dataset.mobaChatSending = "1";
      const whisperTargetInput = chat.root.querySelector("#chatbox .input input.username, input.username");
      if (whisperTargetInput && whisperTargetInput.value) {
        whisperTargetInput.value = "";
      }
      boxInput.focus();
      boxInput.textContent = text;
      boxInput.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      boxInput.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      const evOpts = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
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
      if ((boxInput.textContent || "").trim()) {
        chat.root?.querySelector('[data-moba-send="1"]')?.click();
      }
      chatInput.value = "";
      if (!wasOpen) {
        setTimeout(() => {
          delete chat.host.dataset.mobaChatSending;
          boxInput.blur();
          syncChatPreview();
        }, 40);
      }
    } else {
      toggleFullChat();
    }
  };
  listen(chatInput, "keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendInlineChat();
    }
  });
  bindTap(shadow.querySelector("#moba-chat-send"), sendInlineChat);
  listen(window, "moba:chat-close", () => collapseExpandedChat());

  listen(
    window,
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        const chat = components.get("ChatBox");
        if (!chat?.host?.dataset?.roChatOpen) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        collapseExpandedChat(chat);
        return;
      }
      if (e.key !== "Enter" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (hudEl.hidden) return;
      const active = getDeepActiveElement();
      const target = e.composedPath?.()?.[0];
      if (isEditableTarget(active) || isEditableTarget(target)) return;
      if (isWinOpen("(Win(Popup|Prompt|MSG|Error|Wait)|InputBox|Escape|NpcBox|NpcMenu)")) return;
      const chat = components.get("ChatBox");
      if (chat?.host?.dataset?.roChatOpen) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        getChatMessageInput(chat)?.focus();
        return;
      }
      if (chatInput) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        chatInput.focus();
      }
    },
    { capture: true },
  );

  for (const qBtn of shadow.querySelectorAll("[data-win]")) {
    bindTap(qBtn, () => {
      const name = qBtn.dataset.win;
      if (name === "Equipment") {
        toggleCharacterWindow(components, api.actions.perform);
        return;
      }
      api.actions.perform("window", { name, open: !isWinOpen(name) });
      setTimeout(() => arrangeWindows(components), 40);
    });
  }

  let touchTargetingChecked = false;
  const getTouchTargetBtn = () => components.get("MobileUI")?.root?.querySelector("#toggleTargetingButton");
  const isTouchTargetingOn = () => Boolean(getTouchTargetBtn()?.classList.contains("active"));
  const ensureTouchTargeting = () => {
    if (touchTargetingChecked) return;
    const btn = getTouchTargetBtn();
    if (!btn) return;
    touchTargetingChecked = true;
    if (!btn.classList.contains("active")) {
      btn.click();
    }
  };

  // With touch targeting off, a targeted skill waits for a tap instead of going to the focus.
  const castByHand = (cast) => {
    if (!isTouchTargetingOn()) {
      cast();
      return;
    }
    const autoBtn = components.get("MobileUI")?.root?.querySelector("#toggleAutoTargetButton");
    const wasAuto = Boolean(autoBtn?.classList.contains("active"));
    getTouchTargetBtn().click();
    cast();
    getTouchTargetBtn()?.click();
    if (wasAuto) autoBtn.click();
  };

  const isSelectingTarget = () => Boolean(components.get("SkillTargetSelection")?.host?.isConnected);

  let tapCount = 0;
  function tapSlot(slotIdx) {
    const tap = ++tapCount;
    ensureTouchTargeting();
    const index = slotIndex(activeRow, slotIdx);
    const cast = () => api.actions.perform("shortcut", { index });
    const slot = slotElement(components, index);
    const kind = skillKind(slot?.getAttribute("data-tooltip"), readSkillIds(components));
    const snapshot = api.snapshot?.() || {};
    let plan = planCast(kind, snapshot.target, snapshot.player?.id);
    showCastHint(plan === "aim");
    if (plan === "aim") return;
    if (plan === "lock") plan = isTouchTargetingOn() && lockEnemy(api) ? "cast" : "pick";
    if (plan === "cast") {
      cast();
      return;
    }
    castByHand(cast);
    if (plan !== "self") return;
    // The camera keeps the character's feet at the middle of the screen.
    const canvas = document.querySelector("canvas")?.getBoundingClientRect();
    if (!canvas) return;
    clickCanvas(canvas.left + canvas.width / 2, canvas.top + canvas.height / 2 - 30, {
      // Another orb tapped within the wait has its own skill to aim.
      onlyIf: () => tap === tapCount && isSelectingTarget(),
    });
  }

  for (const btn of shadow.querySelectorAll("[data-slot]")) {
    const slotIdx = Number(btn.dataset.slot);
    let state = null;

    // Holding an empty slot opens Shortcut Slots on it. A tap still opens nothing, so
    // tapping a used-up potion in a fight does not cover the screen.
    let holdTimer = 0;
    const endHold = () => clearTimeout(holdTimer);
    listen(btn, "contextmenu", (e) => e.preventDefault());

    listen(btn, "pointerdown", (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      endHold();
      const index = slotIndex(activeRow, slotIdx);
      if (!readSlot(components, index).image) {
        holdTimer = setTimeout(() => {
          state = null;
          shortcutSlots.open(index);
        }, LONG_PRESS_MS);
      }
      state = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        aiming: false,
        aimX: window.innerWidth / 2,
        aimY: window.innerHeight / 2,
      };
    });

    listen(btn, "pointermove", (e) => {
      if (!state || e.pointerId !== state.id) return;
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      if (!state.aiming && Math.hypot(dx, dy) > 14) {
        state.aiming = true;
        endHold();
        btn.classList.add("aiming");
        showCastHint(false);
        cancelEl.hidden = false;
        aimTetherEl.removeAttribute("hidden");
        reticleEl.hidden = false;
        // Temporarily disable TouchTargeting while drag-aiming so single-target skills
        // enter SkillTargetSelection instead of auto-casting on the previous target.
        if (isTouchTargetingOn()) {
          state.restoreTouchTargeting = true;
          getTouchTargetBtn()?.click();
        }
        api.actions.perform("shortcut", { index: slotIndex(activeRow, slotIdx) });
      }
      if (state.aiming) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const scale = Math.max(3.6, Math.min(5.2, Math.max(window.innerWidth, window.innerHeight) / 220));
        state.aimX = Math.max(20, Math.min(window.innerWidth - 20, cx + dx * scale));
        state.aimY = Math.max(20, Math.min(window.innerHeight - 20, cy + dy * scale));
        reticleEl.style.left = `${state.aimX}px`;
        reticleEl.style.top = `${state.aimY}px`;
        aimLineEl.setAttribute("x1", String(cx));
        aimLineEl.setAttribute("y1", String(cy));
        aimLineEl.setAttribute("x2", String(state.aimX));
        aimLineEl.setAttribute("y2", String(state.aimY));
        dispatchCanvasEvent("mousemove", state.aimX, state.aimY);

        const cBox = cancelEl.getBoundingClientRect();
        const inCancel =
          e.clientX >= cBox.left - 10 &&
          e.clientX <= cBox.right + 10 &&
          e.clientY >= cBox.top - 10 &&
          e.clientY <= cBox.bottom + 10;
        cancelEl.classList.toggle("hot", inCancel);
        reticleEl.classList.toggle("cancelling", inCancel);
        aimTetherEl.classList.toggle("cancelling", inCancel);
      }
    });

    const finish = (e, cancelled) => {
      endHold();
      if (!state || e.pointerId !== state.id) return;
      const { aiming: wasAiming, aimX, aimY, restoreTouchTargeting } = state;
      const inCancel = cancelEl.classList.contains("hot");
      state = null;
      btn.classList.remove("aiming");
      cancelEl.classList.remove("hot");
      reticleEl.classList.remove("cancelling");
      aimTetherEl.classList.remove("cancelling");
      cancelEl.hidden = true;
      aimTetherEl.setAttribute("hidden", "");
      reticleEl.hidden = true;

      if (cancelled || (wasAiming && inCancel)) {
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
        window.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", keyCode: 27, bubbles: true }));
        if (restoreTouchTargeting && !isTouchTargetingOn()) getTouchTargetBtn()?.click();
        return;
      }
      if (wasAiming) {
        clickCanvas(aimX, aimY, {
          then: () => {
            if (restoreTouchTargeting && !isTouchTargetingOn()) getTouchTargetBtn()?.click();
          },
        });
      } else {
        tapSlot(slotIdx);
      }
    };

    listen(btn, "pointerup", (e) => finish(e, false));
    listen(btn, "pointercancel", (e) => finish(e, true));
  }

  // Tablet single-finger camera drag on empty canvas (yaw via api.actions.rotateCamera).
  // Shield roBrowser Mobile.js (bubble-phase touchstart -> 200ms delayedClick walk)
  // so dragging to rotate the camera never makes the character walk.
  const activeCanvasTouches = new Set();
  let camDrag = null;
  let canvasTouchShield = false;
  listen(
    window,
    "touchstart",
    (e) => {
      if (hudEl.hidden || e.touches.length !== 1 || e.target?.tagName !== "CANVAS") {
        canvasTouchShield = false;
        return;
      }
      canvasTouchShield = true;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true, passive: false },
  );
  listen(
    window,
    "touchmove",
    (e) => {
      if (!canvasTouchShield) return;
      if (e.touches.length > 1) {
        canvasTouchShield = false;
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true, passive: false },
  );
  listen(
    window,
    "touchend",
    (e) => {
      if (!canvasTouchShield) return;
      canvasTouchShield = false;
      e.stopImmediatePropagation();
    },
    { capture: true, passive: false },
  );

  listen(window, "pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    activeCanvasTouches.add(e.pointerId);
    if (activeCanvasTouches.size > 1) {
      camDrag = null;
      return;
    }
    if (hudEl.hidden || !e.isPrimary || e.target?.tagName !== "CANVAS") return;
    camDrag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      dragging: false,
    };
  });
  listen(window, "pointermove", (e) => {
    if (!camDrag || e.pointerId !== camDrag.id) return;
    if (activeCanvasTouches.size > 1) {
      camDrag = null;
      return;
    }
    if (!camDrag.dragging) {
      if (Math.hypot(e.clientX - camDrag.startX, e.clientY - camDrag.startY) < 10) return;
      camDrag.dragging = true;
      camDrag.lastX = e.clientX;
    }
    const stepDx = e.clientX - camDrag.lastX;
    camDrag.lastX = e.clientX;
    if (stepDx !== 0) {
      api.actions?.rotateCamera?.(stepDx * 0.35);
    }
  });
  const endCamDrag = (e, cancelled = false) => {
    activeCanvasTouches.delete(e.pointerId);
    if (camDrag && e.pointerId === camDrag.id) {
      const { dragging, startX, startY } = camDrag;
      camDrag = null;
      if (!cancelled && !dragging) clickCanvas(startX, startY);
    }
  };
  listen(window, "pointerup", (e) => endCamDrag(e, false));
  listen(window, "pointercancel", (e) => endCamDrag(e, true));

  // Floating Movement Joystick: touch anywhere in bottom-left Touch Zone to center joystick under thumb
  const joyZone = shadow.querySelector("#moba-joy-zone");
  if (joyZone) {
    let joyPointer = null;
    let activeBase = null;
    let activeContainer = null;

    const resolveJoystickNodes = () => {
      const mobileUi = components.get("MobileUI")?.root;
      const container = mobileUi?.querySelector("#joystickContainer");
      const base = mobileUi?.querySelector("#joystickBase");
      return { container, base };
    };

    const guardJoystickCapture = (base) => {
      if (!base || base.dataset.mobaCaptureGuarded) return;
      base.dataset.mobaCaptureGuarded = "1";
      const origCapture = base.setPointerCapture;
      if (typeof origCapture === "function") {
        base.setPointerCapture = (id) => {
          // Keep pointer capture on joyZone while relaying a floating drag.
          if (id === joyPointer) return;
          try { return origCapture.call(base, id); } catch {}
        };
      }
    };

    const relayPointer = (target, type, e) => {
      if (!target) return;
      target.dispatchEvent(
        new PointerEvent(type, {
          pointerId: e.pointerId,
          pointerType: e.pointerType,
          button: e.button,
          buttons: e.buttons,
          clientX: e.clientX,
          clientY: e.clientY,
          isPrimary: e.isPrimary,
          bubbles: false,
          cancelable: true,
        }),
      );
    };

    const endFloatingJoy = (e, type) => {
      if (e.pointerId !== joyPointer) return;
      e.preventDefault();
      e.stopPropagation();
      const base = activeBase;
      const container = activeContainer;
      joyPointer = null;
      activeBase = null;
      activeContainer = null;
      if (joyZone.hasPointerCapture?.(e.pointerId)) {
        try { joyZone.releasePointerCapture(e.pointerId); } catch {}
      }
      relayPointer(base, type, e);
      if (container) {
        delete container.dataset.mobaJoyActive;
        container.style.removeProperty("--moba-joy-x");
        container.style.removeProperty("--moba-joy-y");
      }
    };

    listen(joyZone, "pointerdown", (e) => {
      if (joyPointer !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
      const { container, base } = resolveJoystickNodes();
      if (!container || !base) return;
      guardJoystickCapture(base);
      e.preventDefault();
      e.stopPropagation();

      const half = Math.max(48, (container.getBoundingClientRect().width || 112) / 2);
      const cx = Math.max(half + 8, Math.min(window.innerWidth - half - 8, e.clientX));
      const cy = Math.max(half + 8, Math.min(window.innerHeight - half - 8, e.clientY));
      container.dataset.mobaJoyActive = "1";
      container.style.setProperty("--moba-joy-x", `${cx}px`);
      container.style.setProperty("--moba-joy-y", `${cy}px`);

      joyPointer = e.pointerId;
      activeBase = base;
      activeContainer = container;
      try { joyZone.setPointerCapture(e.pointerId); } catch {}
      relayPointer(base, "pointerdown", e);
    });

    listen(joyZone, "pointermove", (e) => {
      if (e.pointerId !== joyPointer) return;
      e.preventDefault();
      e.stopPropagation();
      relayPointer(activeBase, "pointermove", e);
    });

    listen(joyZone, "pointerup", (e) => endFloatingJoy(e, "pointerup"));
    listen(joyZone, "pointercancel", (e) => endFloatingJoy(e, "pointercancel"));
    listen(joyZone, "lostpointercapture", (e) => endFloatingJoy(e, "pointercancel"));
    // Prevent compatibility mouse/touch events from reaching window camera/walk handlers.
    listen(joyZone, "mousedown", (e) => { e.preventDefault(); e.stopPropagation(); });
    for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
      listen(joyZone, type, (e) => e.stopPropagation(), { passive: true });
    }
  }

  let lastShortcutRow = -1;
  const lastSlotImages = new Array(9).fill(null);
  const lastSlotTips = new Array(9).fill(null);

  function syncShortcuts() {
    const shortcuts = components.get("ShortCut");
    if (!shortcuts?.root) return;
    const rowChanged = activeRow !== lastShortcutRow;
    lastShortcutRow = activeRow;
    for (const { el: btn, slotIdx, lblEl } of slotBtns) {
      const slot = slotElement(components, slotIndex(activeRow, slotIdx));
      const image = slot?.querySelector(".img")?.style.backgroundImage || "";
      const tip = image ? slot?.getAttribute("data-tooltip") || "" : "";
      if (!rowChanged && image === lastSlotImages[slotIdx] && tip === lastSlotTips[slotIdx]) {
        continue;
      }
      lastSlotImages[slotIdx] = image;
      lastSlotTips[slotIdx] = tip;
      btn.classList.toggle("has-icon", Boolean(image));
      btn.style.backgroundImage = image
        ? `${image}, radial-gradient(circle at 30% 25%, rgba(51, 65, 85, 0.78), rgba(15, 23, 42, 0.88))`
        : "";
      if (lblEl) lblEl.textContent = image ? "" : `F${slotIdx + 1}`;
      btn.setAttribute(
        "aria-label",
        image ? `Use ${tip || `slot ${slotIdx + 1}`}` : `Row ${activeRow + 1} Slot ${slotIdx + 1}`,
      );
    }
  }

  let lastChatExpanded = null;
  let lastChatChildCount = -1;
  let lastChatTailText = null;

  function syncChatPreview() {
    const chat = components.get("ChatBox");
    if (!chatLogEl || !bottomChatEl) return;
    const isExpanded = Boolean(chat?.host?.dataset?.roChatOpen);
    if (isExpanded !== lastChatExpanded) {
      lastChatExpanded = isExpanded;
      bottomChatEl.style.display = isExpanded ? "none" : "";
    }
    if (!chat?.root || isExpanded) return;

    const contentEl = chat.root.querySelector("#chatbox .content");
    if (!contentEl) return;
    const count = contentEl.childElementCount;
    const tailText = contentEl.lastElementChild?.textContent || "";
    if (count === lastChatChildCount && tailText === lastChatTailText) return;
    lastChatChildCount = count;
    lastChatTailText = tailText;

    renderChatPreview(chatLogEl, contentEl);
  }

  const syncWindowStates = () => {
    if (hudEl.hidden) return;
    for (const { el, win } of quickBtns) {
      el.classList.toggle("active", isWinOpen(win));
    }
    vitalsBtn?.classList.toggle("active", isCharacterWindowOpen(components));
  };

  let mobilePatched = false;
  let mobileHudEl = null;
  let basicCompCache = null;
  let lastActiveCharRaw = null;
  let lastActiveCharObj = null;
  const prevHud = {
    show: null,
    menuOpen: null,
    name: null,
    lv: null,
    job: null,
    hpText: null,
    spText: null,
    hpWidth: null,
    spWidth: null,
    bexpText: null,
    jexpText: null,
    bexpWidth: null,
    jexpWidth: null,
    targetHidden: null,
    targetName: null,
    targetHpHidden: null,
    targetHpWidth: null,
    targetHpText: null,
  };

  const clampPct = (n) => Math.max(0, Math.min(100, n));
  const parsePctText = (str) => {
    if (!str) return null;
    const pctMatch = str.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) return clampPct(parseFloat(pctMatch[1]));
    const ratioMatch = str.match(/([\d,]+)\s*\/\s*([\d,]+)/);
    if (ratioMatch) {
      const cur = Number(ratioMatch[1].replace(/,/g, ""));
      const max = Number(ratioMatch[2].replace(/,/g, ""));
      if (Number.isFinite(cur) && Number.isFinite(max) && max > 0) {
        return clampPct((cur / max) * 100);
      }
    }
    return null;
  };
  const readExpPercent = (root, barSelectors, valSelectors) => {
    if (!root) return null;
    for (const sel of valSelectors) {
      const el = root.querySelector?.(sel);
      if (!el) continue;
      const parsed = parsePctText(el.textContent) ?? parsePctText(el.getAttribute?.("title"));
      if (parsed !== null) return parsed;
    }
    for (const sel of barSelectors) {
      const el = root.querySelector?.(sel);
      if (!el) continue;
      const prog = el.tagName === "PROGRESS" ? el : el.querySelector?.("progress");
      if (prog && Number.isFinite(prog.value) && Number.isFinite(prog.max) && prog.max > 0) {
        return clampPct((prog.value / prog.max) * 100);
      }
      const widthStr = el.style?.width || "";
      if (widthStr.endsWith("%")) {
        const n = parseFloat(widthStr);
        if (Number.isFinite(n)) return clampPct(n);
      }
      const child = el.querySelector?.("div, span, .bar, .fill");
      const childW = child?.style?.width || "";
      if (childW.endsWith("%")) {
        const n = parseFloat(childW);
        if (Number.isFinite(n)) return clampPct(n);
      }
      const parsed = parsePctText(el.textContent) ?? parsePctText(el.getAttribute?.("title"));
      if (parsed !== null) return parsed;
    }
    return null;
  };

  function syncHud() {
    if (!mobilePatched) {
      mobilePatched = patchMobileUiHost(api, icons, settingsHub);
    }
    if (!mobileHudEl?.isConnected) {
      mobileHudEl = document.getElementById("ragnarok-mobile")?.shadowRoot?.querySelector(".hud") || null;
    }
    const state = api.snapshot();
    const show = Boolean(state.map && state.player && mobileHudEl && !mobileHudEl.hidden);
    if (show !== prevHud.show) {
      prevHud.show = show;
      hudEl.hidden = !show;
      onVisibilityChange?.(show);
      if (show) syncWindowStates();
    }
    if (!show) {
      if (menuDrawer.isOpen()) menuDrawer.close();
      shortcutSlots.close();
      return;
    }
    ensureTouchTargeting();

    const menuOpen = menuDrawer.isOpen();
    if (menuOpen !== prevHud.menuOpen) {
      prevHud.menuOpen = menuOpen;
      menuBtn?.classList.toggle("active", menuOpen);
    }

    const p = state.player;
    let cachedChar = null;
    try {
      const rawStr = sessionStorage.getItem("ro:moba:activeChar") || "null";
      if (rawStr !== lastActiveCharRaw) {
        lastActiveCharRaw = rawStr;
        lastActiveCharObj = JSON.parse(rawStr);
      }
      if (
        lastActiveCharObj &&
        (lastActiveCharObj.id === p.characterId || (lastActiveCharObj.name && lastActiveCharObj.name === p.name))
      ) {
        cachedChar = lastActiveCharObj;
      }
    } catch {}

    if (!basicCompCache?.host?.isConnected) {
      basicCompCache = null;
      for (const c of components.values()) {
        if (/^BasicInfo/.test(c?.name || "")) {
          basicCompCache = c;
          break;
        }
      }
    }
    const basicRoot = basicCompCache?.root;
    const domLv = basicRoot?.querySelector?.(".blvl, .base_level, .lv_base")?.textContent?.match(/\d+/)?.[0];
    const domJobLv = basicRoot?.querySelector?.(".jlvl, .job_level, .lv_job")?.textContent?.match(/\d+/)?.[0];
    const domJob = basicRoot?.querySelector?.(".job, .job_name")?.textContent?.trim();

    const lvVal = p.level ?? (domLv ? Number(domLv) : cachedChar?.level) ?? 1;
    const jobLvVal = p.jobLevel ?? (domJobLv ? Number(domJobLv) : cachedChar?.jobLevel);
    const jobLabel = p.jobName || domJob || cachedChar?.jobName || "Adventurer";
    const jobId = p.job ?? cachedChar?.job;

    const bExpPct = readExpPercent(basicRoot, [".bexp", ".base_exp", ".exp_base"], [".bexp_value", ".base_exp_value", ".bexp-text"]);
    const jExpPct = readExpPercent(basicRoot, [".jexp", ".job_exp", ".exp_job"], [".jexp_value", ".job_exp_value", ".jexp-text"]);

    const nextName = p.name || "Player";
    const nextLv = `Lv.${lvVal}`;
    const nextJob = Number.isFinite(jobLvVal) ? `${jobLabel} · J.Lv.${jobLvVal}` : jobLabel;
    const hpCur = Math.max(0, p.hp);
    const hpMax = Math.max(0, p.maxHp);
    const spCur = Math.max(0, p.sp);
    const spMax = Math.max(0, p.maxSp);
    const nextHpText = `${hpCur} / ${hpMax}`;
    const nextSpText = `${spCur} / ${spMax}`;
    const nextHpWidth = `${Math.max(0, Math.min(100, (100 * p.hp) / Math.max(1, p.maxHp)))}%`;
    const nextSpWidth = `${Math.max(0, Math.min(100, (100 * p.sp) / Math.max(1, p.maxSp)))}%`;
    const nextBexpText = bExpPct !== null ? `${bExpPct.toFixed(1)}%` : "0.0%";
    const nextJexpText = jExpPct !== null ? `${jExpPct.toFixed(1)}%` : "0.0%";
    const nextBexpWidth = `${bExpPct ?? 0}%`;
    const nextJexpWidth = `${jExpPct ?? 0}%`;

    if (nextName !== prevHud.name) { prevHud.name = nextName; nameEl.textContent = nextName; }
    if (nextLv !== prevHud.lv) { prevHud.lv = nextLv; lvEl.textContent = nextLv; }
    if (nextJob !== prevHud.job) { prevHud.job = nextJob; jobEl.textContent = nextJob; }
    if (nextHpText !== prevHud.hpText) { prevHud.hpText = nextHpText; hpTextEl.textContent = nextHpText; }
    if (nextSpText !== prevHud.spText) { prevHud.spText = nextSpText; spTextEl.textContent = nextSpText; }
    if (nextHpWidth !== prevHud.hpWidth) { prevHud.hpWidth = nextHpWidth; hpBarEl.style.width = nextHpWidth; }
    if (nextSpWidth !== prevHud.spWidth) { prevHud.spWidth = nextSpWidth; spBarEl.style.width = nextSpWidth; }
    if (nextBexpText !== prevHud.bexpText) { prevHud.bexpText = nextBexpText; bexpTextEl.textContent = nextBexpText; }
    if (nextJexpText !== prevHud.jexpText) { prevHud.jexpText = nextJexpText; jexpTextEl.textContent = nextJexpText; }
    if (nextBexpWidth !== prevHud.bexpWidth) { prevHud.bexpWidth = nextBexpWidth; bexpBarEl.style.width = nextBexpWidth; }
    if (nextJexpWidth !== prevHud.jexpWidth) { prevHud.jexpWidth = nextJexpWidth; jexpBarEl.style.width = nextJexpWidth; }

    if (jobId !== undefined && jobId !== lastJobId) {
      lastJobId = jobId;
      if (jobImgEl) jobImgEl.hidden = true;
      if (jobSvgEl) jobSvgEl.style.display = "";
      loadGameImage(`renewalparty/icon_jobs_${jobId}.bmp`).then((url) => {
        if (url && jobImgEl && jobId === lastJobId) {
          jobImgEl.src = url;
          jobImgEl.hidden = false;
          if (jobSvgEl) jobSvgEl.style.display = "none";
        }
      });
    }

    const targetHidden = !state.target?.name || isGone(state.target);
    if (targetHidden !== prevHud.targetHidden) {
      prevHud.targetHidden = targetHidden;
      targetEl.hidden = targetHidden;
    }
    if (!targetHidden) {
      // The game hides what follows "#" in a name, such as Zonda Teleportation#pro.
      const nextTargetName = String(state.target.name ?? "").split("#")[0];
      if (nextTargetName !== prevHud.targetName) {
        prevHud.targetName = nextTargetName;
        targetNameEl.textContent = nextTargetName;
      }
      const hasHp =
        Number.isFinite(state.target.hp) &&
        Number.isFinite(state.target.maxHp) &&
        state.target.maxHp > 0;
      const targetHpHidden = !hasHp;
      if (targetHpHidden !== prevHud.targetHpHidden) {
        prevHud.targetHpHidden = targetHpHidden;
        targetHpWrapEl.hidden = targetHpHidden;
        targetEl.classList.toggle("is-neutral", targetHpHidden);
      }
      if (hasHp) {
        const nextTargetHpWidth = `${clampPct((state.target.hp / state.target.maxHp) * 100)}%`;
        const nextTargetHpText = `${state.target.hp} / ${state.target.maxHp}`;
        if (nextTargetHpWidth !== prevHud.targetHpWidth) {
          prevHud.targetHpWidth = nextTargetHpWidth;
          targetHpBarEl.style.width = nextTargetHpWidth;
        }
        if (nextTargetHpText !== prevHud.targetHpText) {
          prevHud.targetHpText = nextTargetHpText;
          targetHpTextEl.textContent = nextTargetHpText;
        }
      }
    }

    syncShortcuts();
    shortcutSlots.sync();
    syncChatPreview();
  }

  syncHud.syncWindowStates = syncWindowStates;
  syncHud.holdForSlot = (entry) => shortcutSlots.open(null, entry);
  return syncHud;
}
