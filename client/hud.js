import { MOBA_EDGE_X, MOBA_EDGE_Y, patchMobileUiHost } from "./windows.js";
import { arrangeWindows, isCharacterWindowOpen, toggleCharacterWindow } from "./window-arrangement.js";
import { createMenuDrawer } from "./win-menu.js";
import { createShortcutSlotsWindow } from "./win-shortcut-slots.js";
import { readSlot, slotElement, slotIndex } from "./shortcut-slots.js";
import { bindFullscreenButton } from "./fullscreen.js";
import { isEnemy, isGone, lockEnemy, planCast, readSkillIds, skillKind } from "./skill-cast.js";
import { mountCameraTouch } from "./camera-touch.js";
import { applyButtonLift, readTouchPref } from "./touch-prefs.js";
import { createPingProbe, readFps, readPerfPref } from "./perf-readout.js";
import { mountWalkMarker } from "./walk-marker.js";
import { mountGroundSelector } from "./ground-selector.js";
import { PHONE_HUD_SCALE, phoneOnly } from "./phone-layout.js";

// Phone layout (822x370, down to 822x320). The whole HUD is drawn at PHONE_HUD_SCALE: on this screen
// the tablet size felt too big. Each group scales from the corner it is anchored to, so it keeps its
// place. The arrangement is the tablet's, except that the aiming hints sit above the cluster (the
// minimap would cover them), and the buff icons and quest tracker (hud-css.js) go to the left.
const PHONE_HUD_CSS = `
      .top-left-wrap { transform: scale(${PHONE_HUD_SCALE}); transform-origin: top left; }
      .top-right-bar { transform: scale(${PHONE_HUD_SCALE}); transform-origin: top right; }
      /* The Vitals Card is the biggest piece: narrower, with EXP and Job EXP side by side. */
      .vitals-card {
        width: 184px;
        padding: 8px 10px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px 5px;
      }
      .vitals-head, .meter-pill:not(.meter-exp) { grid-column: 1 / -1; }
      .vitals-head, .meter-pill { margin-bottom: 0; }
      .meter-pill.meter-exp .meter-text { padding: 0 6px; }
      .target-card {
        top: calc(env(safe-area-inset-top) + 64px);
        transform: translateX(-50%) scale(${PHONE_HUD_SCALE});
        transform-origin: top center;
      }
      /* Chat: right of the Movement Joystick instead of in the middle of the screen, with only the last
         line above the input. */
      .bottom-chat {
        left: calc(env(safe-area-inset-left) + var(--moba-edge-x) + 96px * ${PHONE_HUD_SCALE} + 12px);
        transform: scale(${PHONE_HUD_SCALE});
        transform-origin: bottom left;
        width: 240px;
        min-width: 0;
      }
      .chat-log { padding: 5px 10px 3px; }
      .chat-line:not(:last-child) { display: none; }
      .moba-cluster { transform: scale(${PHONE_HUD_SCALE}); transform-origin: bottom right; }
      /* Item slots and the Row Switcher: a little lower, so the minimap does not touch them at 822x320. */
      [data-slot="4"], [data-slot="5"], [data-slot="6"], [data-slot="7"], [data-slot="8"] { top: 10px; }
      .row-btn { top: 12px; }
      .cancel-zone, .cast-hint { right: 130px; bottom: calc(100% + 6px); }
`;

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

export function mountMobaHud({ api, listen, components, icons, settingsHub, tapNpcName, onVisibilityChange }) {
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
        color: var(--moba-hud-text);
        user-select: none;
        -webkit-user-select: none;
      }
      * { box-sizing: border-box; }
      .hud[hidden] { display: none !important; }
      .hud { position: absolute; inset: 0; pointer-events: none; }

      .perf-chip {
        position: absolute;
        top: 0;
        left: calc(100% + 8px);
        display: flex;
        gap: 8px;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--moba-hud-card-bg);
        border: 1px solid var(--moba-hud-card-line);
        color: var(--moba-hud-name-text);
        text-shadow: var(--moba-hud-name-text-shadow);
        font-size: 10.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: none;
      }
      .perf-chip[hidden] { display: none; }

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
        background: var(--moba-hud-card-bg);
        border: 1.5px solid var(--moba-hud-card-line);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: var(--moba-hud-card-shadow);
        cursor: pointer;
        transition: border-color 0.15s ease, transform 0.1s ease;
      }
      .vitals-card:hover { border-color: var(--moba-hud-card-line-hover); }
      .vitals-card:active { transform: scale(0.985); }
      .vitals-card.active {
        border-color: var(--moba-hud-card-line-active);
        box-shadow: var(--moba-hud-card-shadow-active);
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
        background: var(--moba-hud-badge-bg);
        border: 1.5px solid var(--moba-hud-badge-line);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        box-shadow: var(--moba-hud-badge-shadow);
      }
      .job-badge img {
        width: 24px;
        height: 24px;
        object-fit: contain;
        image-rendering: pixelated;
      }
      .job-badge svg { width: 18px; height: 18px; color: var(--moba-hud-badge-icon); }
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
        color: var(--moba-hud-name-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: var(--moba-hud-name-text-shadow);
      }
      .char-lv {
        font-size: 10.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--moba-hud-level-bg);
        border: 1px solid var(--moba-hud-level-line);
        color: var(--moba-hud-level-text);
        flex-shrink: 0;
      }
      .char-job {
        font-size: 10.5px;
        font-weight: 600;
        color: var(--moba-hud-job-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }

      .meter-pill {
        position: relative;
        height: 16px;
        border-radius: 999px;
        background: var(--moba-hud-track-bg);
        border: 1px solid var(--moba-hud-track-line);
        overflow: hidden;
        margin-bottom: 5px;
      }
      .meter-pill.meter-exp {
        height: 13px;
        margin-bottom: 4px;
        border-color: var(--moba-hud-track-line-faint);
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
      .fill-hp { background: var(--moba-hud-fill-hp); }
      .fill-sp { background: var(--moba-hud-fill-sp); }
      .fill-bexp { background: var(--moba-hud-fill-bexp); }
      .fill-jexp { background: var(--moba-hud-fill-jexp); }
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
        color: var(--moba-hud-meter-text);
        text-shadow: var(--moba-hud-meter-text-shadow);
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
        background: var(--moba-hud-target-bg);
        border: 1.5px solid var(--moba-hud-target-line);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: var(--moba-hud-float-shadow);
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
        background: var(--moba-hud-card-bg);
        border-color: var(--moba-hud-card-line);
      }
      .target-name {
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.2;
        color: var(--moba-hud-target-text);
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: var(--moba-hud-text-shadow);
      }
      .target-card.is-neutral .target-name {
        color: var(--moba-hud-neutral-text);
      }
      .target-hp-pill {
        position: relative;
        height: 15px;
        border-radius: 999px;
        background: var(--moba-hud-target-track-bg);
        border: 1px solid var(--moba-hud-target-track-line);
        overflow: hidden;
      }
      .target-hp-pill[hidden] { display: none; }
      .fill-target-hp {
        position: absolute;
        inset: 0 auto 0 0;
        width: 100%;
        border-radius: 999px;
        background: var(--moba-hud-fill-target);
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
        color: var(--moba-hud-meter-text);
        text-shadow: var(--moba-hud-target-hp-text-shadow);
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
        color: var(--moba-hud-text);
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
        background: var(--moba-hud-tile-bg);
        border: 1.5px solid var(--moba-hud-tile-line);
        backdrop-filter: var(--moba-blur-md, none);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: var(--moba-hud-tile-shadow);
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
        color: var(--moba-hud-tile-icon);
        pointer-events: none;
      }
      .q-float-lbl {
        font-size: 10px;
        font-weight: 700;
        line-height: 1;
        color: var(--moba-hud-label-text);
        text-shadow: var(--moba-hud-label-text-shadow);
      }
      .q-float.active .q-float-ico {
        background: var(--moba-hud-tile-active-bg);
        border-color: var(--moba-hud-tile-active-line);
        box-shadow: var(--moba-hud-tile-active-shadow);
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
        background: var(--moba-hud-chat-bg);
        border: 1px solid var(--moba-hud-chat-line-border);
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: var(--moba-hud-float-shadow);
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
        color: var(--moba-hud-chat-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: var(--moba-hud-text-shadow);
      }
      .chat-input-row {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        background: var(--moba-hud-chat-input-bg);
        border-top: 1px solid var(--moba-hud-chat-divider);
      }
      .chat-input {
        flex: 1;
        min-width: 0;
        background: transparent;
        border: none;
        outline: none;
        color: var(--moba-hud-chat-input-text);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 500;
        user-select: text;
        -webkit-user-select: text;
      }
      .chat-input::placeholder { color: var(--moba-hud-chat-placeholder); }
      .chat-send-btn {
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid var(--moba-hud-send-line);
        background: var(--moba-hud-send-bg);
        color: var(--moba-hud-send-text);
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
        /* Lifted for the thumb, but never so far that the top of the cluster leaves the screen. */
        bottom: calc(env(safe-area-inset-bottom) + var(--moba-edge-y) + min(var(--moba-button-lift, 0px), max(0px, 100dvh - 420px)));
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
        color: var(--moba-hud-orb-text);
        background: var(--moba-hud-orb-bg);
        border: 1.5px solid var(--moba-hud-orb-line);
        box-shadow: var(--moba-hud-orb-shadow);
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
        border-color: var(--moba-hud-orb-press-line);
        box-shadow: var(--moba-hud-orb-press-glow);
      }
      .orb-atk {
        right: 4px;
        bottom: 4px;
        width: 78px;
        height: 78px;
        background: var(--moba-hud-atk-bg);
        border: 2.5px solid var(--moba-hud-atk-line);
        box-shadow:
          var(--moba-hud-atk-shadow);
      }
      .orb-atk:active, .orb-atk.aiming { border-color: var(--moba-hud-atk-press-line); }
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
        background: var(--moba-hud-key-bg);
        border: 1px solid var(--moba-hud-key-line);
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
        background: var(--moba-hud-row-bg);
        border: 1.5px solid var(--moba-hud-orb-line);
        color: var(--moba-hud-row-icon);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: var(--moba-blur-md, none);
        box-shadow: var(--moba-hud-row-shadow);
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
        background: var(--moba-hud-row-badge-bg);
        border: 1.5px solid var(--moba-hud-row-badge-line);
        color: var(--moba-hud-row-badge-text);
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
        background: var(--moba-hud-cancel-bg);
        border: 1px solid var(--moba-hud-cancel-line);
        color: var(--moba-hud-cancel-text);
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
        background: var(--moba-hud-hint-bg);
        border: 1px solid var(--moba-hud-hint-line);
        color: var(--moba-hud-hint-text);
        font-size: 11.5px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
      }
      .cast-hint[hidden] { display: none; }
      .cancel-zone.hot { transform: scale(1.1); background: var(--moba-hud-cancel-hot-bg); }

      .aim-tether {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .aim-tether[hidden] { display: none; }
      .aim-tether line {
        stroke: var(--moba-hud-tether);
        stroke-width: 2.5;
        stroke-dasharray: 6 5;
        stroke-linecap: round;
      }
      .aim-tether.cancelling line { stroke: var(--moba-hud-tether-cancel); }

      .aim-reticle {
        position: fixed;
        width: 76px;
        height: 76px;
        margin-left: -38px;
        margin-top: -38px;
        border-radius: 999px;
        border: 2px solid var(--moba-hud-reticle-line);
        background: var(--moba-hud-reticle-fill);
        box-shadow: var(--moba-hud-reticle-glow);
        pointer-events: none;
      }
      .aim-reticle.cancelling {
        border-color: var(--moba-hud-reticle-cancel-line);
        background: var(--moba-hud-reticle-cancel-fill);
        box-shadow: var(--moba-hud-reticle-cancel-glow);
      }
      .aim-reticle::after {
        content: "";
        position: absolute;
        left: 50%; top: 50%;
        width: 8px; height: 8px;
        margin: -4px 0 0 -4px;
        border-radius: 999px;
        background: var(--moba-hud-reticle-dot);
      }
      .aim-reticle[hidden] { display: none; }

      /* Where a tap on the world sends the character. First in the HUD, so every panel covers it. */
      .walk-marker {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        /* Twice, for a solid white edge that holds the blue line on any ground. */
        filter: drop-shadow(0 0 1px var(--moba-hud-walk-shadow)) drop-shadow(0 0 1px var(--moba-hud-walk-shadow));
        transition: opacity 0.2s;
      }
      .walk-marker[hidden] { display: none; }
      .walk-marker.done { opacity: 0; }
      .walk-ring { fill: none; stroke: var(--moba-hud-walk-line); stroke-width: 3.5; }

      ${phoneOnly(PHONE_HUD_CSS)}
    </style>
    <div class="hud" hidden>
      <svg class="walk-marker" id="moba-walk-marker" aria-hidden="true" hidden>
        <path class="walk-ring" />
      </svg>
      <div class="top-left-wrap">
        <div class="perf-chip" id="moba-perf" hidden><span id="moba-fps"></span><span id="moba-ping"></span></div>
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
  applyButtonLift(readTouchPref(api, "buttonLift"));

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

  const groundSelector = mountGroundSelector({
    api,
    listen,
    // index.js keeps this class by the last pointer used.
    isTouch: () => Boolean(document.body?.classList.contains("ro-touch-input")),
    isSelectingTarget: () => isSelectingTarget(),
  });

  function dispatchCanvasEvent(type, clientX, clientY) {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    groundSelector.show();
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

  const walkMarker = mountWalkMarker({ api, svg: shadow.querySelector("#moba-walk-marker") });

  // The client works out which cell and actor are under the pointer while it draws
  // a frame, so a press sent along with the move lands where the last one was.
  // 40 ms covers a frame at the client's 30 FPS limit.
  let unmounted = false;
  api.cleanup(() => { unmounted = true; });
  function clickCanvas(x, y, { onlyIf, then } = {}) {
    const release = groundSelector.hold();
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
        walkMarker.press(() => {
          dispatchCanvasEvent("mousedown", x, y);
          dispatchCanvasEvent("mouseup", x, y);
          dispatchCanvasEvent("click", x, y);
        });
      }
      release();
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

  const cameraTouch = mountCameraTouch({
    api,
    listen,
    isActive: () => !hudEl.hidden,
    // A tap on an NPC's name popup talks to them; any other tap is a click on the world.
    clickCanvas: (x, y) => {
      if (isSelectingTarget() || !tapNpcName?.(x, y)) clickCanvas(x, y);
    },
    isSelectingTarget,
  });
  let zoomedMap = null;
  let zoomTimer = 0;
  api.cleanup(() => clearTimeout(zoomTimer));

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
        ? `${image}, var(--moba-hud-orb-bg)`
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

  const perfEl = shadow.querySelector("#moba-perf");
  const fpsEl = shadow.querySelector("#moba-fps");
  const pingEl = shadow.querySelector("#moba-ping");
  const pingProbe = createPingProbe();

  function syncPerf() {
    const on = readPerfPref(api);
    perfEl.hidden = !on;
    if (!on || document.hidden) return;
    const fps = `${readFps(components) ?? "--"} FPS`;
    const ping = `${pingProbe.poll() ?? "--"} ms`;
    if (fpsEl.textContent !== fps) fpsEl.textContent = fps;
    if (pingEl.textContent !== ping) pingEl.textContent = ping;
  }

  function syncHud() {
    groundSelector.hide();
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
    if (state.map !== zoomedMap) {
      zoomedMap = state.map;
      clearTimeout(zoomTimer);
      // The client sets the map's camera up after announcing the map.
      zoomTimer = setTimeout(cameraTouch.restoreZoom, 800);
    }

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
    syncPerf();
  }

  syncHud.syncWindowStates = syncWindowStates;
  syncHud.holdForSlot = (entry) => shortcutSlots.open(null, entry);
  return syncHud;
}
