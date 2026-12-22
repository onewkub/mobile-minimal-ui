// Full-screen RO Mobile / Landverse style Character Select HUD via api.screens.replace('charSelect')
import { canUseFullscreen } from "./fullscreen.js";
import { attachOverlayPropagationGuard } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const STAT_META = [
  {
    key: "str",
    label: "STR",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.4 7.2c-.8-.9-2.2-1-3.1-.2l-1.5 1.3-.9-.9c-.7-.7-1.9-.7-2.6 0l-1.6 1.6c-.5.5-.7 1.3-.4 2l.5 1.2-2.2 2.2c-.9-1.1-1-2.6-.3-3.8l.9-1.5c.3-.5.1-1.2-.4-1.5-.5-.3-1.2-.1-1.5.4l-.9 1.5c-1.3 2.2-.9 5 .9 6.8 1.9 1.9 4.9 2.1 7 .5l3.7-2.8c1.3-1 1.8-2.7 1.3-4.3l-.5-1.5.7-.6c.8-.8.9-2.1.2-2.9z"/></svg>`,
  },
  {
    key: "agi",
    label: "AGI",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 4.5c-4.2 0-8.2 1.8-10.9 5L7 12.6c-.4.5-.3 1.2.2 1.6.5.4 1.2.3 1.6-.2l1.2-1.4h3.5c.6 0 1.1-.4 1.2-1 .1-.6-.3-1.2-.9-1.3h-1.8c1.6-1.4 3.6-2.4 5.8-2.7-.6 1.7-1.8 3.2-3.3 4.2h2.2c.6 0 1.1.5 1.1 1.1 0 .6-.5 1.1-1.1 1.1H9.8l-3.9 4.6c-.4.5-1.1.5-1.6.1-.5-.4-.5-1.1-.1-1.6l2-2.4C4.8 13.5 4 11.8 4 10c0-.6.5-1.1 1.1-1.1.6 0 1.1.5 1.1 1.1 0 1.2.5 2.3 1.4 3.1C10.5 8.5 15.2 4.5 20.5 4.5z"/></svg>`,
  },
  {
    key: "vit",
    label: "VIT",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5L4.5 5.8v5.4c0 5.1 3.2 9.8 7.5 11.3 4.3-1.5 7.5-6.2 7.5-11.3V5.8L12 2.5zm0 4.2c1.4 0 2.5 1.1 2.5 2.5 0 1.7-2.5 4.1-2.5 4.1S9.5 10.9 9.5 9.2c0-1.4 1.1-2.5 2.5-2.5z"/></svg>`,
  },
  {
    key: "int",
    label: "INT",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3.5h11A1.5 1.5 0 0 1 18.5 5v14a1.5 1.5 0 0 1-1.5 1.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5zm6 3.7l1.1 2.4 2.6.3-1.9 1.8.5 2.5L12 13l-2.3 1.2.5-2.5-1.9-1.8 2.6-.3L12 7.2zM6 17a1 1 0 0 0 0 2h10.5v-2H6z"/></svg>`,
  },
  {
    key: "dex",
    label: "DEX",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5"/><path d="M14 5h5v5"/><path d="M7 5c5.5 0 12 6.5 12 12"/><path d="M5 13l6 6"/></svg>`,
  },
  {
    key: "luk",
    label: "LUK",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 10.6c-1.4-2.8-4.7-3.6-6.2-1.8-1.5 1.7-.5 4.6 2.5 5.2-3 .6-4 3.5-2.5 5.2 1.5 1.8 4.8 1 6.2-1.8 1.4 2.8 4.7 3.6 6.2 1.8 1.5-1.7.5-4.6-2.5-5.2 3-.6 4-3.5 2.5-5.2-1.5-1.8-4.8-1-6.2 1.8zm0-7.1c1.6 0 2.9 1.6 2.3 3.3-.4 1-1.3 2.1-2.3 2.8-1-.7-1.9-1.8-2.3-2.8-.6-1.7.7-3.3 2.3-3.3z"/></svg>`,
  },
];

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const fmtNum = (n) => Math.max(0, Number(n) || 0).toLocaleString();

// The phone: a short landscape screen. Both columns shrink to fit under a slim top bar, the stat
// pills sit two to a row, and the screen is as tall as the visible area so nothing is cut off.
const CHAR_SELECT_PHONE_CSS = phoneOnly(`
  .cs-root {
    inset: var(--ro-view-top, 0px) 0 auto 0;
    height: var(--ro-view-height, 100%);
  }
  .cs-stage-wrap {
    bottom: 8px;
    width: 240px;
    height: min(300px, 74%);
  }

  .cs-topbar { top: 8px; }
  .cs-top-left, .cs-top-right { gap: 8px; }
  .cs-back-btn { width: 44px; height: 34px; }
  .cs-back-btn svg { width: 18px; height: 18px; }
  .cs-account-pill { height: 34px; padding: 0 14px 0 10px; font-size: 14px; }
  .cs-account-pill svg { width: 16px; height: 16px; }
  .cs-count-pill { height: 30px; font-size: 12.5px; }
  .cs-manage-btn { width: 34px; height: 34px; }

  .cs-left {
    top: 56px;
    left: 16px;
    width: 256px;
    gap: 4px;
    max-height: calc(var(--ro-view-height, 100dvh) - 66px);
    overflow-y: auto;
    touch-action: pan-y;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .cs-left::-webkit-scrollbar { display: none; }
  .cs-section-label { font-size: 12px; }
  .cs-identity { gap: 8px; margin-top: 0; }
  .cs-job-badge { width: 32px; height: 32px; border-radius: 9px; }
  .cs-char-name { font-size: 15px; }
  .cs-char-lv { font-size: 14px; }
  .cs-char-job { font-size: 11px; }
  .cs-vitals { width: 100%; gap: 3px; margin-bottom: 2px; }
  .cs-bar { height: 15px; }
  .cs-bar-text { font-size: 10px; }
  .cs-stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
  }
  .cs-stat-pill { height: 28px; padding: 0 10px 0 8px; }
  .cs-stat-lbl { font-size: 12px; gap: 6px; }
  .cs-stat-lbl svg { width: 14px; height: 14px; }
  .cs-stat-val { font-size: 14px; }

  .cs-right {
    top: 56px;
    right: 16px;
    bottom: 70px;
    gap: 4px;
  }
  /* The Full screen button sits in the top right corner: the column stands to its left. */
  .cs-topbar.has-pregame-fs ~ .cs-right { right: 80px; }
  .cs-grid {
    grid-template-columns: repeat(3, 56px);
    grid-auto-rows: 54px;
    gap: 6px;
    padding: 3px 6px 6px 3px;
  }
  .cs-slot-del { inset: auto 3px 20px 3px; }

  .cs-bottom-right { right: 16px; bottom: 8px; gap: 8px; }
  .cs-map-card { height: 44px; padding: 3px 12px 3px 4px; gap: 8px; }
  .cs-map-thumb { width: 36px; height: 36px; }
  .cs-start-btn { min-width: 160px; height: 44px; padding: 0 20px; font-size: 16px; }
`);

export const CHAR_SELECT_CSS = `
  :host {
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    color: var(--moba-c-text-strong);
    user-select: none;
    -webkit-user-select: none;
  }
  * { box-sizing: border-box; }

  /* Light puts each column in its own Window; Dark leaves it on the art. */
  .cs-left, .cs-right {
    border-radius: var(--moba-t-pregame-column-radius);
    background: var(--moba-c-pregame-column);
    box-shadow: var(--moba-t-pregame-column-shadow);
  }

  .cs-root {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--moba-t-pregame-vignette-select);
  }

  /* Center Hero Stage */
  .cs-stage-wrap {
    position: absolute;
    left: 50%;
    bottom: clamp(28px, 6dvh, 64px);
    transform: translateX(-50%);
    width: min(420px, 48vw);
    height: min(460px, 76dvh);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 2;
    touch-action: pan-y;
    cursor: grab;
  }
  .cs-stage-wrap:active { cursor: grabbing; }
  .cs-stage-shadow {
    position: absolute;
    bottom: 9%;
    left: 50%;
    transform: translateX(-50%);
    width: 124px;
    height: 30px;
    border-radius: 50%;
    background: var(--moba-t-pregame-floor-shadow);
    pointer-events: none;
    transition: opacity 0.2s ease;
  }
  .cs-stage-shadow[hidden] { display: none; }
  canvas.cs-hero-canvas {
    width: 100%;
    height: 100%;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .cs-empty-hint {
    position: absolute;
    bottom: 34%;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 18px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-62);
    border: 1px solid var(--moba-c-pregame-hint-line);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    font-size: 13.5px;
    font-weight: 600;
    color: var(--moba-c-text-soft);
    white-space: nowrap;
    pointer-events: none;
  }
  .cs-empty-hint[hidden] { display: none; }

  /* Top Bar */
  .cs-topbar {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + clamp(10px, 2.2dvh, 20px));
    left: calc(env(safe-area-inset-left, 0px) + clamp(12px, 2.2vw, 24px));
    right: calc(env(safe-area-inset-right, 0px) + clamp(12px, 2.2vw, 24px));
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 10;
    pointer-events: none;
  }
  .cs-topbar.has-pregame-fs {
    right: calc(env(safe-area-inset-right, 0px) + clamp(74px, 8.2vw, 88px));
  }
  .cs-top-left, .cs-top-right {
    display: flex;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
    position: relative;
  }
  .cs-back-btn {
    width: 52px;
    height: 42px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-38);
    border: 1.5px solid var(--moba-c-rule-68);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    color: var(--moba-c-pregame-ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 14px var(--moba-c-shade-28);
    transition: background 0.15s ease, transform 0.1s ease;
  }
  .cs-back-btn:hover { background: var(--moba-c-pregame-hover-58); }
  .cs-back-btn:active { transform: scale(0.95); }
  .cs-back-btn svg { width: 22px; height: 22px; }

  .cs-account-pill {
    height: 40px;
    padding: 0 18px 0 12px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-48), var(--moba-c-pregame-backing-16));
    border: 1px solid var(--moba-c-rule-22);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 16px;
    font-weight: 600;
    color: var(--moba-c-text-strong);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-65);
  }
  .cs-account-pill svg { width: 19px; height: 19px; opacity: 0.95; }

  .cs-count-pill {
    height: 36px;
    padding: 0 14px 0 10px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-44);
    border: 1px solid var(--moba-c-rule-32);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-65);
  }
  .cs-count-pill svg { width: 18px; height: 18px; color: var(--moba-c-pregame-ink-blue); }

  .cs-manage-btn {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: var(--moba-c-pregame-backing-42);
    border: 1.5px solid var(--moba-c-rule-62);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    color: var(--moba-c-pregame-ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 14px var(--moba-c-shade-28);
    transition: background 0.15s ease, transform 0.1s ease;
  }
  .cs-manage-btn:hover { background: var(--moba-c-pregame-hover-62); }
  .cs-manage-btn:active { transform: scale(0.95); }
  .cs-manage-btn[hidden] { display: none; }
  .cs-manage-btn svg { width: 20px; height: 20px; }

  .cs-manage-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    min-width: 196px;
    padding: 8px;
    border-radius: 14px;
    background: var(--moba-c-pregame-menu-bg);
    border: 1.5px solid var(--moba-c-line-38);
    backdrop-filter: var(--moba-t-win-blur-lg, none);
    box-shadow: 0 14px 34px var(--moba-c-shade-62);
    display: flex;
    flex-direction: column;
    gap: 6px;
    z-index: 30;
  }
  .cs-manage-menu[hidden] { display: none; }
  .cs-manage-item {
    min-height: 38px;
    padding: 8px 12px;
    border-radius: 9px;
    border: 1px solid var(--moba-c-danger-line-38);
    background: var(--moba-c-pregame-danger-fill);
    color: var(--moba-c-danger-text);
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
  }
  .cs-manage-item.secondary {
    border-color: var(--moba-c-line-34);
    background: var(--moba-c-fill-10);
    color: var(--moba-c-text);
  }
  .cs-manage-item:hover { filter: brightness(1.15); }

  /* Left Column: Character Detail & Stat Pills */
  .cs-left {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + clamp(64px, 11dvh, 88px));
    left: calc(env(safe-area-inset-left, 0px) + clamp(14px, 2.4vw, 28px));
    width: clamp(200px, 25vw, 268px);
    display: flex;
    flex-direction: column;
    gap: clamp(6px, 1.2dvh, 10px);
    z-index: 6;
    pointer-events: auto;
  }
  .cs-left[hidden] { display: none; }

  .cs-section-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--moba-c-text-strong);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-78);
    letter-spacing: 0.01em;
    flex-shrink: 0;
  }

  .cs-identity {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 2px;
  }
  .cs-job-badge {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: var(--moba-t-pregame-badge);
    border: 1.5px solid var(--moba-c-pregame-badge-line-72);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 10px var(--moba-c-shade-32);
    overflow: hidden;
  }
  .cs-job-badge img {
    width: 26px;
    height: 26px;
    object-fit: contain;
    image-rendering: pixelated;
  }
  .cs-job-badge svg {
    width: 22px;
    height: 22px;
    color: var(--moba-c-pregame-ink-tint);
  }
  .cs-id-main {
    flex: 1;
    min-width: 0;
  }
  .cs-id-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .cs-char-name {
    font-size: clamp(15px, 1.7vw, 18px);
    font-weight: 700;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 4px var(--moba-c-text-shadow-85);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cs-char-lv {
    font-size: clamp(14.5px, 1.6vw, 17px);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 4px var(--moba-c-text-shadow-85);
    flex-shrink: 0;
  }
  .cs-char-job {
    font-size: 12px;
    font-weight: 600;
    color: var(--moba-c-text-soft);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-85);
    margin-top: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* HP & SP Bars */
  .cs-vitals {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 82%;
    margin-bottom: 4px;
  }
  .cs-bar {
    position: relative;
    height: 18px;
    border-radius: 999px;
    background: var(--moba-c-pregame-bar-track);
    border: 1px solid var(--moba-c-rule-28);
    overflow: hidden;
    box-shadow: 0 2px 6px var(--moba-c-shade-28);
  }
  .cs-bar-fill {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 999px;
    transition: width 0.22s ease;
  }
  .cs-bar.hp .cs-bar-fill {
    background: var(--moba-t-pregame-hp-fill);
  }
  .cs-bar.sp .cs-bar-fill {
    background: var(--moba-t-pregame-sp-fill);
  }
  .cs-bar-text {
    position: relative;
    z-index: 1;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-78);
    letter-spacing: 0.02em;
  }

  /* 6 Stat Pills */
  .cs-stats {
    display: flex;
    flex-direction: column;
    gap: clamp(5px, 1dvh, 8px);
  }
  .cs-stat-pill {
    height: clamp(32px, 5.2dvh, 40px);
    padding: 0 16px 0 11px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-52), var(--moba-c-pregame-backing-28));
    border: 1px solid var(--moba-c-rule-22);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 2px 8px var(--moba-c-shade-18);
  }
  .cs-stat-lbl {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-70);
  }
  .cs-stat-lbl svg {
    width: 17px;
    height: 17px;
    color: var(--moba-c-pregame-ink);
    opacity: 0.92;
  }
  .cs-stat-val {
    font-size: 16px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-78);
  }

  /* Right Column: Choose Character 3-Column Grid */
  .cs-right {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + clamp(72px, 11.5dvh, 90px));
    right: calc(env(safe-area-inset-right, 0px) + clamp(14px, 2.4vw, 28px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(84px, 13dvh, 108px));
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
    z-index: 6;
    pointer-events: auto;
  }
  .cs-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(3, clamp(68px, 8vw, 88px));
    grid-auto-rows: clamp(72px, 8.5vw, 94px);
    gap: clamp(7px, 1vw, 10px);
    overflow-y: auto;
    overflow-x: hidden;
    touch-action: pan-y;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 4px 8px 8px 4px;
    scrollbar-width: thin;
    scrollbar-color: var(--moba-c-pregame-scroll-55) transparent;
  }
  .cs-grid::-webkit-scrollbar { width: 5px; }
  .cs-grid::-webkit-scrollbar-thumb {
    background: var(--moba-c-pregame-scroll-52);
    border-radius: 999px;
  }

  .cs-slot {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 0;
    margin: 0;
    border: none;
    background: none;
    font: inherit;
    color: inherit;
    text-align: inherit;
    appearance: none;
    -webkit-appearance: none;
    border-radius: 13px;
    overflow: hidden;
    cursor: pointer;
    touch-action: pan-y;
    transition: transform 0.12s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .cs-slot:active:not(.locked) { transform: scale(0.95); }

  .cs-slot.occupied {
    background: var(--moba-t-pregame-card);
    border: 2px solid var(--moba-c-rule-72);
    box-shadow: 0 4px 12px var(--moba-c-pregame-drop-28);
  }
  .cs-slot.occupied.selected {
    border-color: var(--moba-c-pregame-selected-line);
    box-shadow:
      0 0 0 2.5px var(--moba-c-pregame-ring-92),
      0 8px 20px var(--moba-c-pregame-glow-42);
    transform: translateY(-1px);
  }
  .cs-slot canvas {
    width: 100%;
    height: 100%;
    display: block;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .cs-slot-job {
    position: absolute;
    top: 5px;
    left: 5px;
    width: 19px;
    height: 19px;
    border-radius: 5px;
    background: var(--moba-c-pregame-tag-22);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .cs-slot-job img {
    width: 17px;
    height: 17px;
    object-fit: contain;
    image-rendering: pixelated;
  }
  .cs-slot-num {
    position: absolute;
    top: 5px;
    right: 6px;
    min-width: 17px;
    height: 17px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--moba-c-pregame-num-bg);
    color: var(--moba-c-on-primary);
    font-size: 10.5px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-shadow: 0 1px 2px var(--moba-c-pregame-num-shadow);
    pointer-events: none;
  }
  .cs-slot-lv {
    position: absolute;
    left: 5px;
    bottom: 5px;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-68);
    border: 1px solid var(--moba-c-rule-22);
    font-size: 11px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-85);
    pointer-events: none;
  }
  .cs-slot-del {
    position: absolute;
    inset: auto 4px 22px 4px;
    padding: 1px 4px;
    border-radius: 5px;
    background: var(--moba-c-pregame-danger-solid);
    color: var(--moba-c-on-primary);
    font-size: 9.5px;
    font-weight: 700;
    text-align: center;
    pointer-events: none;
  }

  .cs-slot.empty {
    background: var(--moba-t-pregame-slot-empty);
    border: 1.5px solid var(--moba-c-pregame-slot-empty-line);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--moba-c-text-strong);
    box-shadow: 0 4px 12px var(--moba-c-pregame-drop-22);
  }
  .cs-slot.empty:hover {
    background: var(--moba-t-pregame-slot-empty-hover);
  }
  .cs-slot.empty svg {
    width: 26px;
    height: 26px;
    filter: drop-shadow(0 1px 2px var(--moba-c-pregame-glyph-shadow));
  }

  .cs-slot.locked {
    background: var(--moba-c-pregame-locked-bg);
    border: 1.5px solid var(--moba-c-rule-42);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--moba-c-pregame-locked-ink);
    cursor: default;
  }
  .cs-slot.locked svg { width: 24px; height: 24px; }

  /* Bottom-Right Map & Game Start Bar */
  .cs-bottom-right {
    position: absolute;
    right: calc(env(safe-area-inset-right, 0px) + clamp(14px, 2.4vw, 28px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(12px, 2.2dvh, 22px));
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 10;
    pointer-events: auto;
  }

  .cs-map-card {
    height: 54px;
    padding: 4px 16px 4px 5px;
    border-radius: 13px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-56), var(--moba-c-pregame-backing-34));
    border: 1px solid var(--moba-c-rule-28);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: inline-flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 4px 14px var(--moba-c-shade-28);
  }
  .cs-map-card[hidden] { display: none; }
  .cs-map-thumb {
    width: 44px;
    height: 44px;
    border-radius: 9px;
    background: var(--moba-t-pregame-map-thumb);
    border: 1.5px solid var(--moba-c-pregame-map-line);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .cs-map-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    image-rendering: pixelated;
  }
  .cs-map-thumb svg {
    width: 22px;
    height: 22px;
    color: var(--moba-c-pregame-map-ink);
  }
  .cs-map-meta {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .cs-map-eyebrow {
    font-size: 11px;
    font-weight: 600;
    color: var(--moba-c-text-soft);
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-75);
  }
  .cs-map-name {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--moba-c-pregame-ink);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-82);
    max-width: 130px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cs-start-btn {
    min-width: clamp(176px, 22vw, 244px);
    height: 56px;
    padding: 0 28px;
    border-radius: 999px;
    background: var(--moba-t-pregame-cta);
    border: 2px solid var(--moba-c-pregame-cta-line);
    box-shadow: var(--moba-t-pregame-cta-shadow);
    color: var(--moba-c-on-primary);
    font-size: clamp(16px, 1.8vw, 19px);
    font-weight: 700;
    letter-spacing: 0.02em;
    text-shadow: 0 1px 3px var(--moba-c-pregame-cta-text-shadow);
    cursor: pointer;
    transition: filter 0.15s ease, transform 0.1s ease;
  }
  .cs-start-btn:hover:not(:disabled) { filter: brightness(1.05); }
  .cs-start-btn:active:not(:disabled) { transform: scale(0.97); }
  .cs-start-btn:disabled {
    opacity: var(--moba-t-pregame-disabled-opacity);
    background: var(--moba-t-pregame-cta-disabled);
    color: var(--moba-c-pregame-cta-disabled-text);
    border-color: var(--moba-c-pregame-cta-disabled-line);
    cursor: not-allowed;
  }

  @media (max-width: 720px) {
    .cs-left { width: clamp(164px, 34vw, 210px); }
    .cs-grid {
      grid-template-columns: repeat(3, clamp(54px, 10vw, 68px));
      grid-auto-rows: clamp(57px, 10.6vw, 72px);
      gap: 6px;
    }
    .cs-stat-pill { height: 30px; padding: 0 12px 0 9px; }
    .cs-stat-lbl { font-size: 12px; gap: 6px; }
    .cs-stat-val { font-size: 14px; }
    .cs-start-btn { min-width: 152px; height: 48px; font-size: 15.5px; }
    .cs-map-card { height: 48px; }
    .cs-map-thumb { width: 38px; height: 38px; }
  }
` + CHAR_SELECT_PHONE_CSS;

export function mountCharSelectScreen({ api, getAccountName }) {
  if (!api?.screens?.supported?.()) return;

  let state = null;
  const imageCache = new Map();

  const loadGameImage = (path) => {
    if (imageCache.has(path)) return imageCache.get(path);
    const p = Promise.resolve(api.screens.image?.(path)).catch(() => null);
    imageCache.set(path, p);
    return p;
  };

  const slotsSignature = (view) =>
    `${view.maxSlots}|` +
    view.characters
      .map(
        (c) =>
          `${c.slot}:${c.id}:${c.level}:${c.job}:${c.deletePending ? 1 : 0}:${JSON.stringify(c.look)}`,
      )
      .join(";");

  function disposePortraits() {
    if (!state) return;
    for (const st of state.portraits.splice(0)) {
      try { st.dispose(); } catch {}
    }
  }

  const onTap = (el, handler) => {
    let touchStart = null;
    let lastTouchAt = -Infinity;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch" || !e.isPrimary) {
        touchStart = null;
        return;
      }
      touchStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    el.addEventListener("pointerup", (e) => {
      if (!touchStart || e.pointerId !== touchStart.id) return;
      const dx = e.clientX - touchStart.x;
      const dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) > 12) return;
      const box = el.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      ) {
        return;
      }
      lastTouchAt = e.timeStamp;
      handler(e);
    });
    const clearTouch = (e) => {
      if (touchStart && e.pointerId === touchStart.id) touchStart = null;
    };
    el.addEventListener("pointercancel", clearTouch);
    el.addEventListener("click", (e) => {
      if (e.detail !== 0 && e.timeStamp - lastTouchAt < 1000) return;
      handler(e);
    });
  };

  function buildSlotCard(view, slot) {
    const unlocked = slot < view.maxSlots;
    const who = unlocked ? view.characters.find((c) => c.slot === slot) : null;

    if (!unlocked) {
      const btn = document.createElement("div");
      btn.className = "cs-slot locked";
      btn.setAttribute("aria-hidden", "true");
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 1 1 4 0v2h-4V7z"/></svg>`;
      return btn;
    }

    const btn = document.createElement("button");
    btn.type = "button";

    if (!who) {
      btn.className = `cs-slot empty${slot === view.index ? " selected" : ""}`;
      btn.dataset.slot = String(slot);
      btn.setAttribute("aria-label", `Create character in slot ${slot + 1}`);
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
      onTap(btn, () => {
        if (!state?.view?.enabled) return;
        state.view.create(slot);
      });
      return btn;
    }

    btn.className = `cs-slot occupied${slot === view.index ? " selected" : ""}`;
    btn.dataset.slot = String(slot);
    btn.setAttribute("aria-label", `${who.name} Lv.${who.level}`);
    btn.innerHTML = `
      <canvas width="88" height="94"></canvas>
      <div class="cs-slot-job"><img alt="" hidden /></div>
      <div class="cs-slot-num">${slot + 1}</div>
      ${who.deletePending ? '<div class="cs-slot-del">Deleting</div>' : ""}
      <div class="cs-slot-lv">Lv.${who.level}</div>
    `;

    const portraitCanvas = btn.querySelector("canvas");
    const portraitStage = api.screens.stage(portraitCanvas, { scale: 1.18 });
    portraitStage.add(who.look, {
      x: 0.5,
      y: 1.48,
      direction: 0,
      action: who.deletePending ? "sit" : "idle",
    });
    state.portraits.push(portraitStage);

    loadGameImage(`renewalparty/icon_jobs_${who.job}.bmp`).then((url) => {
      const img = btn.querySelector(".cs-slot-job img");
      if (url && img) {
        img.src = url;
        img.hidden = false;
      }
    });

    onTap(btn, () => {
      state.menuOpen = false;
      state.el.manageMenu.hidden = true;
      state.view.select(slot);
    });
    btn.addEventListener("dblclick", () => {
      if (state.view.enabled && !who.deletePending) state.view.play(slot);
    });
    return btn;
  }

  function renderView(view) {
    if (!state) return;
    state.view = view;
    const { el } = state;

    const acct = (getAccountName?.() || "").trim() || "Adventurer";
    el.accountName.textContent = acct;
    el.countText.textContent = `${view.characters.length} / ${view.maxSlots}`;

    const sig = slotsSignature(view);
    if (sig !== state.lastSig) {
      state.lastSig = sig;
      disposePortraits();
      const totalCells = Math.max(view.maxSlots, 12);
      const keepScroll = el.grid.scrollTop;
      const cards = [];
      for (let s = 0; s < totalCells; s++) cards.push(buildSlotCard(view, s));
      el.grid.replaceChildren(...cards);
      el.grid.scrollTop = keepScroll;
    } else {
      for (const card of el.grid.querySelectorAll(".cs-slot[data-slot]")) {
        card.classList.toggle("selected", Number(card.dataset.slot) === view.index);
      }
    }

    const who = view.selected;
    const heroKey = who
      ? `${who.id}:${who.deletePending ? 1 : 0}:${JSON.stringify(who.look)}`
      : "";
    if (heroKey !== state.lastHeroKey) {
      state.lastHeroKey = heroKey;
      state.direction = 0;
      state.heroStage.clear();
      state.heroActor = who
        ? state.heroStage.add(who.look, {
            x: 0.5,
            y: 0.86,
            direction: 0,
            action: who.deletePending ? "sit" : "idle",
          })
        : null;
    }

    el.stageShadow.hidden = !who;
    el.emptyHint.hidden = Boolean(who);
    el.leftCol.hidden = !who;
    el.manageBtn.hidden = !who;
    if (!who) {
      state.menuOpen = false;
      el.manageMenu.hidden = true;
    }

    if (who) {
      try {
        sessionStorage.setItem(
          "ro:moba:activeChar",
          JSON.stringify({
            id: who.id,
            name: who.name,
            level: who.level,
            job: who.job,
            jobName: who.jobName,
            jobLevel: who.jobLevel,
          }),
        );
      } catch {}
      el.charName.textContent = who.name;
      el.charLv.textContent = `Lv.${who.level}`;
      el.charJob.textContent = who.jobName
        ? `Job: ${who.jobLevel} · ${who.jobName}`
        : `Job: ${who.jobLevel}`;

      const jobKey = who.job;
      if (state.lastJobIconId !== jobKey) {
        state.lastJobIconId = jobKey;
        el.jobImg.hidden = true;
        el.jobFallback.style.display = "";
        loadGameImage(`renewalparty/icon_jobs_${jobKey}.bmp`).then((url) => {
          if (!state || state.lastJobIconId !== jobKey) return;
          if (url) {
            el.jobImg.src = url;
            el.jobImg.hidden = false;
            el.jobFallback.style.display = "none";
          }
        });
      }

      const hpPct = Math.max(0, Math.min(100, (100 * who.hp) / Math.max(1, who.maxHp)));
      const spPct = Math.max(0, Math.min(100, (100 * who.sp) / Math.max(1, who.maxSp)));
      el.hpFill.style.width = `${hpPct}%`;
      el.hpText.textContent = `HP ${fmtNum(who.hp)} / ${fmtNum(who.maxHp)}`;
      el.spFill.style.width = `${spPct}%`;
      el.spText.textContent = `SP ${fmtNum(who.sp)} / ${fmtNum(who.maxSp)}`;

      for (const { key } of STAT_META) {
        if (el.statVals[key]) el.statVals[key].textContent = String(who.stats?.[key] ?? 1);
      }

      const mapCode = who.map || who.mapName || "prontera";
      el.mapCard.hidden = false;
      el.mapName.textContent = mapCode;
      if (state.lastMapCode !== mapCode) {
        state.lastMapCode = mapCode;
        el.mapImg.hidden = true;
        el.mapFallback.style.display = "";
        loadGameImage(`map/${who.map}.bmp`).then((url) => {
          if (!state || state.lastMapCode !== mapCode) return;
          if (url) {
            el.mapImg.src = url;
            el.mapImg.hidden = false;
            el.mapFallback.style.display = "none";
          }
        });
      }

      // Populate delete management popover actions
      el.manageMenu.replaceChildren();
      if (who.deletePending) {
        const confirmBtn = document.createElement("button");
        confirmBtn.className = "cs-manage-item";
        confirmBtn.textContent = `Confirm delete "${who.name}"`;
        confirmBtn.addEventListener("click", () => {
          el.manageMenu.hidden = true;
          state.menuOpen = false;
          state.view.confirmDelete();
        });
        const cancelBtn = document.createElement("button");
        cancelBtn.className = "cs-manage-item secondary";
        cancelBtn.textContent = "Cancel deletion";
        cancelBtn.addEventListener("click", () => {
          el.manageMenu.hidden = true;
          state.menuOpen = false;
          state.view.cancelDelete();
        });
        el.manageMenu.append(confirmBtn, cancelBtn);
      } else {
        const delBtn = document.createElement("button");
        delBtn.className = "cs-manage-item";
        delBtn.textContent = `Delete "${who.name}"`;
        delBtn.addEventListener("click", () => {
          el.manageMenu.hidden = true;
          state.menuOpen = false;
          state.view.requestDelete();
        });
        el.manageMenu.append(delBtn);
      }
    } else {
      el.mapCard.hidden = true;
    }

    el.startBtn.textContent = who ? "Game Start" : "Create Character";
    el.startBtn.disabled = !view.enabled || Boolean(who?.deletePending);
  }

  api.screens.replace("charSelect", {
    show(view) {
      view.root.innerHTML = `
        <style>${CHAR_SELECT_CSS}</style>
        <div class="cs-root" tabindex="-1">
          <div class="cs-topbar${canUseFullscreen() ? " has-pregame-fs" : ""}">
            <div class="cs-top-left">
              <button class="cs-back-btn" type="button" aria-label="Back to login">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <div class="cs-account-pill">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2.2c-3.8 0-7.5 1.9-7.5 4.8v1.5h15V19c0-2.9-3.7-4.8-7.5-4.8z"/></svg>
                <span class="cs-account-name">Adventurer</span>
              </div>
            </div>
            <div class="cs-top-right">
              <div class="cs-count-pill">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 1a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm8 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4zm-8 0c-.7 0-1.5.1-2.4.3C3.5 14.8 2 16 2 17.5V20h4v-2c0-1.6.9-2.9 2.5-3.9-.2 0-.3-.1-.5-.1z"/></svg>
                <span class="cs-count-text">0 / 9</span>
              </div>
              <button class="cs-manage-btn" type="button" aria-label="Manage character">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-6.5 1.7-6.5 4.3V20h9.2a5.5 5.5 0 0 1-.7-2.7c0-1.2.4-2.3 1.1-3.1-.9-.1-2-.2-3.1-.2zm8.5.5a1 1 0 0 1 1 1v.4a3.4 3.4 0 0 1 1 .6l.4-.2a1 1 0 0 1 1.3.4 1 1 0 0 1-.3 1.3l-.4.3v1.2l.4.3a1 1 0 0 1 .3 1.3 1 1 0 0 1-1.3.4l-.4-.2a3.4 3.4 0 0 1-1 .6v.4a1 1 0 0 1-2 0v-.4a3.4 3.4 0 0 1-1-.6l-.4.2a1 1 0 0 1-1.3-.4 1 1 0 0 1 .3-1.3l.4-.3v-1.2l-.4-.3a1 1 0 0 1-.3-1.3 1 1 0 0 1 1.3-.4l.4.2a3.4 3.4 0 0 1 1-.6v-.4a1 1 0 0 1 1-1zm0 2.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>
              </button>
              <div class="cs-manage-menu" hidden></div>
            </div>
          </div>

          <div class="cs-left">
            <div class="cs-section-label">Character Detail:</div>
            <div class="cs-identity">
              <div class="cs-job-badge">
                <img class="cs-job-img" alt="" hidden />
                <svg class="cs-job-fallback" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l7 3.5v5.2c0 4.5-3 8.6-7 9.8-4-1.2-7-5.3-7-9.8V6.5L12 3z"/></svg>
              </div>
              <div class="cs-id-main">
                <div class="cs-id-top">
                  <div class="cs-char-name"></div>
                  <div class="cs-char-lv"></div>
                </div>
                <div class="cs-char-job"></div>
              </div>
            </div>
            <div class="cs-vitals">
              <div class="cs-bar hp"><div class="cs-bar-fill"></div><div class="cs-bar-text"></div></div>
              <div class="cs-bar sp"><div class="cs-bar-fill"></div><div class="cs-bar-text"></div></div>
            </div>
            <div class="cs-stats">
              ${STAT_META.map(
                (s) => `
                <div class="cs-stat-pill" data-stat="${s.key}">
                  <span class="cs-stat-lbl">${s.svg}<span>${s.label}</span></span>
                  <span class="cs-stat-val">1</span>
                </div>`,
              ).join("")}
            </div>
          </div>

          <div class="cs-stage-wrap" title="Drag left or right to rotate character">
            <div class="cs-stage-shadow"></div>
            <canvas class="cs-hero-canvas" width="420" height="460"></canvas>
            <div class="cs-empty-hint" hidden>Tap + to create a new character</div>
          </div>

          <div class="cs-right">
            <div class="cs-section-label">Choose Character:</div>
            <div class="cs-grid"></div>
          </div>

          <div class="cs-bottom-right">
            <div class="cs-map-card">
              <div class="cs-map-thumb">
                <img class="cs-map-img" alt="" hidden />
                <svg class="cs-map-fallback" viewBox="0 0 24 24" fill="currentColor"><path d="M14.5 4l-5 2-5.5-2v15l5.5 2 5-2 5.5 2V6l-5.5-2zm-.5 13.2l-4 1.6V6.8l4-1.6v12z"/></svg>
              </div>
              <div class="cs-map-meta">
                <div class="cs-map-eyebrow">Current Map:</div>
                <div class="cs-map-name">prontera</div>
              </div>
            </div>
            <button class="cs-start-btn" type="button">Game Start</button>
          </div>
        </div>
      `;

      const rootEl = view.root.querySelector(".cs-root");
      const heroCanvas = rootEl.querySelector(".cs-hero-canvas");
      const heroStage = api.screens.stage(heroCanvas, { scale: 2.35 });

      const statVals = {};
      for (const { key } of STAT_META) {
        statVals[key] = rootEl.querySelector(`.cs-stat-pill[data-stat="${key}"] .cs-stat-val`);
      }

      state = {
        view,
        heroStage,
        heroActor: null,
        direction: 0,
        portraits: [],
        lastSig: "",
        lastHeroKey: "",
        lastJobIconId: null,
        lastMapCode: "",
        menuOpen: false,
        el: {
          rootEl,
          accountName: rootEl.querySelector(".cs-account-name"),
          countText: rootEl.querySelector(".cs-count-text"),
          manageBtn: rootEl.querySelector(".cs-manage-btn"),
          manageMenu: rootEl.querySelector(".cs-manage-menu"),
          leftCol: rootEl.querySelector(".cs-left"),
          jobImg: rootEl.querySelector(".cs-job-img"),
          jobFallback: rootEl.querySelector(".cs-job-fallback"),
          charName: rootEl.querySelector(".cs-char-name"),
          charLv: rootEl.querySelector(".cs-char-lv"),
          charJob: rootEl.querySelector(".cs-char-job"),
          hpFill: rootEl.querySelector(".cs-bar.hp .cs-bar-fill"),
          hpText: rootEl.querySelector(".cs-bar.hp .cs-bar-text"),
          spFill: rootEl.querySelector(".cs-bar.sp .cs-bar-fill"),
          spText: rootEl.querySelector(".cs-bar.sp .cs-bar-text"),
          statVals,
          stageWrap: rootEl.querySelector(".cs-stage-wrap"),
          stageShadow: rootEl.querySelector(".cs-stage-shadow"),
          emptyHint: rootEl.querySelector(".cs-empty-hint"),
          grid: rootEl.querySelector(".cs-grid"),
          mapCard: rootEl.querySelector(".cs-map-card"),
          mapImg: rootEl.querySelector(".cs-map-img"),
          mapFallback: rootEl.querySelector(".cs-map-fallback"),
          mapName: rootEl.querySelector(".cs-map-name"),
          startBtn: rootEl.querySelector(".cs-start-btn"),
        },
      };

      rootEl.querySelector(".cs-back-btn").addEventListener("click", () => state?.view.exit());
      state.el.manageBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.menuOpen = !state.menuOpen;
        state.el.manageMenu.hidden = !state.menuOpen;
      });
      rootEl.addEventListener("click", () => {
        if (state?.menuOpen) {
          state.menuOpen = false;
          state.el.manageMenu.hidden = true;
        }
      });

      state.el.startBtn.addEventListener("click", () => {
        if (!state?.view.enabled) return;
        if (state.view.selected) state.view.play();
        else state.view.create(state.view.index);
      });

      // Drag left/right on center stage to rotate hero character 360°
      let dragX = null;
      state.el.stageWrap.addEventListener("pointerdown", (e) => {
        if (!state?.heroActor) return;
        dragX = e.clientX;
        state.el.stageWrap.setPointerCapture(e.pointerId);
      });
      state.el.stageWrap.addEventListener("pointermove", (e) => {
        if (dragX === null || !state?.heroActor) return;
        const delta = e.clientX - dragX;
        if (Math.abs(delta) >= 26) {
          const steps = Math.trunc(delta / 26);
          state.direction = (state.direction + steps + 80) % 8;
          state.heroActor.place({ direction: state.direction });
          dragX += steps * 26;
        }
      });
      const endDrag = () => { dragX = null; };
      state.el.stageWrap.addEventListener("pointerup", endDrag);
      state.el.stageWrap.addEventListener("pointercancel", endDrag);

      // Keyboard navigation while charSelect is active
      const onKey = (e) => {
        if (!state?.view) return;
        if (document.querySelector('[data-moba-modal="1"]')) return;
        if (e.key === "Escape") {
          e.preventDefault();
          state.view.exit();
        } else if (e.key === "Enter") {
          if (!state.view.enabled) return;
          e.preventDefault();
          if (state.view.selected) {
            if (!state.view.selected.deletePending) state.view.play();
          } else {
            state.view.create(state.view.index);
          }
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const max = state.view.maxSlots || 1;
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const next = (state.view.index + dir + max) % max;
          e.preventDefault();
          state.view.select(next);
        }
      };
      const screenAbort = new AbortController();
      const screenListen = (node, ev, fn, opts = {}) =>
        node?.addEventListener(ev, fn, { ...opts, signal: screenAbort.signal });
      attachOverlayPropagationGuard(view.root, screenListen);

      window.addEventListener("keydown", onKey);
      state.cleanupKey = () => {
        screenAbort.abort();
        window.removeEventListener("keydown", onKey);
      };

      renderView(view);
    },

    update(view) {
      renderView(view);
    },

    hide() {
      state?.cleanupKey?.();
      disposePortraits();
      try { state?.heroStage.dispose(); } catch {}
      state = null;
    },
  });
}
