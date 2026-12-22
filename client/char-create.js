// Full-screen RO Mobile / Landverse style Character Create HUD via api.screens.replace('charCreate')
import { canUseFullscreen } from "./fullscreen.js";
import { HAIR_COLORS } from "./hair-colors.js";
import { attachOverlayPropagationGuard } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const STAT_KEYS = [
  { key: "str", label: "STR" },
  { key: "agi", label: "AGI" },
  { key: "vit", label: "VIT" },
  { key: "int", label: "INT" },
  { key: "dex", label: "DEX" },
  { key: "luk", label: "LUK" },
];

const RACE_LORE = {
  0: {
    title: "Human",
    badge: "Novice",
    desc: "Dominant race of Rune-Midgard with unlimited job potential.",
  },
  4218: {
    title: "Doram",
    badge: "Summoner",
    desc: "Curious cat-folk from Pasta continent with natural magic.",
  },
};

const colorForIndex = (idx, min) => {
  const offset = Math.max(0, idx - min);
  if (offset < HAIR_COLORS.length) return HAIR_COLORS[offset];
  const hue = (offset * 47) % 360;
  return { hex: `hsl(${hue}, 72%, 62%)`, name: `Color ${idx}` };
};

// The phone: a short landscape screen. The columns shrink under a slim top bar, the name field and
// Create button sit in a slimmer row, and the screen is as tall as the visible area, so the
// on-screen keyboard (which shrinks it) leaves the name field in view.
const CHAR_CREATE_PHONE_CSS = phoneOnly(`
  .cc-root {
    inset: var(--ro-view-top, 0px) 0 auto 0;
    height: var(--ro-view-height, 100%);
  }
  .cc-stage-wrap {
    bottom: 8px;
    width: 200px;
    height: min(300px, 76%);
  }
  .cc-rotate-bar { bottom: 10px; gap: 6px; }
  .cc-rot-btn { width: 34px; height: 34px; }
  .cc-rot-hint { display: none; }

  .cc-topbar { top: 8px; }
  .cc-top-left, .cc-top-right { gap: 8px; }
  .cc-back-btn { width: 44px; height: 34px; }
  .cc-back-btn svg { width: 18px; height: 18px; }
  .cc-title-pill { height: 34px; padding: 0 14px 0 11px; font-size: 14.5px; }
  .cc-acct-pill { height: 30px; font-size: 12.5px; }

  .cc-left {
    top: 56px;
    left: 16px;
    bottom: 10px;
    width: 236px;
    gap: 6px;
  }
  .cc-section-label { font-size: 12px; }
  .cc-races { gap: 6px; }
  .cc-race-card { padding: 6px 10px; border-radius: 13px; gap: 9px; }
  .cc-race-icon { width: 34px; height: 34px; border-radius: 9px; }
  .cc-race-icon img { width: 24px; height: 24px; }
  .cc-race-name { font-size: 14px; }
  .cc-race-desc { font-size: 11px; line-height: 1.25; -webkit-line-clamp: 1; }
  .cc-gender-pill { margin-top: 2px; }
  .cc-gender-btn { height: 28px; }
  .cc-stats-grid { margin-top: 2px; }
  .cc-stat-cell { height: 28px; }

  .cc-right {
    top: 56px;
    right: 16px;
    bottom: 62px;
    width: 230px;
    gap: 6px;
  }
  /* The Full screen button sits in the top right corner: the column stands to its left. */
  .cc-topbar.has-pregame-fs ~ .cc-right { right: 80px; }
  .cc-hair-grid {
    grid-template-columns: repeat(4, minmax(44px, 1fr));
    grid-auto-rows: 52px;
    gap: 6px;
  }
  .cc-color-grid { gap: 6px; margin-top: 4px; }
  .cc-swatch { width: 24px; height: 24px; border-radius: 7px; }

  .cc-bottom-right { right: 16px; bottom: 8px; gap: 8px; }
  .cc-name-wrap { height: 42px; width: 190px; padding: 0 14px; }
  .cc-name-input { font-size: 16px; }
  .cc-create-btn { min-width: 120px; height: 42px; padding: 0 20px; font-size: 16px; }

  /* With the keyboard open there is no room for the hero or its rotate bar. */
  @media (max-height: 260px) {
    .cc-stage-wrap, .cc-rotate-bar { display: none; }
  }
`);

export const CHAR_CREATE_CSS = `
  :host {
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    color: var(--moba-c-text-strong);
    user-select: none;
    -webkit-user-select: none;
  }
  * { box-sizing: border-box; }

  /* Light puts each column in its own Window; Dark leaves it on the art. */
  .cc-left, .cc-right {
    border-radius: var(--moba-t-pregame-column-radius);
    background: var(--moba-c-pregame-column);
    box-shadow: var(--moba-t-pregame-column-shadow);
  }

  .cc-root {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--moba-t-pregame-vignette-create);
  }

  /* Center Hero Stage */
  .cc-stage-wrap {
    position: absolute;
    left: 50%;
    bottom: clamp(44px, 8dvh, 84px);
    transform: translateX(-50%);
    width: min(400px, 44vw);
    height: min(440px, 72dvh);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 2;
    touch-action: pan-y;
    cursor: grab;
  }
  .cc-stage-wrap:active { cursor: grabbing; }
  .cc-stage-shadow {
    position: absolute;
    bottom: 9%;
    left: 50%;
    transform: translateX(-50%);
    width: 124px;
    height: 30px;
    border-radius: 50%;
    background: var(--moba-t-pregame-floor-shadow);
    pointer-events: none;
  }
  canvas.cc-hero-canvas {
    width: 100%;
    height: 100%;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
  }

  .cc-rotate-bar {
    position: absolute;
    left: 50%;
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(14px, 2.5dvh, 26px));
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    z-index: 8;
    pointer-events: auto;
  }
  .cc-rot-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--moba-c-pregame-backing-48);
    border: 1.5px solid var(--moba-c-rule-55);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    color: var(--moba-c-pregame-ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px var(--moba-c-shade-30);
    transition: background 0.15s ease, transform 0.1s ease;
  }
  .cc-rot-btn:hover { background: var(--moba-c-pregame-hover-68); }
  .cc-rot-btn:active { transform: scale(0.93); }
  .cc-rot-btn svg { width: 18px; height: 18px; }
  .cc-rot-hint {
    height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-42);
    border: 1px solid var(--moba-c-rule-24);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    display: inline-flex;
    align-items: center;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--moba-c-text-soft);
    white-space: nowrap;
  }

  /* Top Bar */
  .cc-topbar {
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
  .cc-topbar.has-pregame-fs {
    right: calc(env(safe-area-inset-right, 0px) + clamp(74px, 8.2vw, 88px));
  }
  .cc-top-left, .cc-top-right {
    display: flex;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
  }
  .cc-back-btn {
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
  .cc-back-btn:hover { background: var(--moba-c-pregame-hover-58); }
  .cc-back-btn:active { transform: scale(0.95); }
  .cc-back-btn svg { width: 22px; height: 22px; }

  .cc-title-pill {
    height: 40px;
    padding: 0 18px 0 13px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-50), var(--moba-c-pregame-backing-20));
    border: 1px solid var(--moba-c-rule-24);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 15.5px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-65);
  }
  .cc-title-pill svg { width: 18px; height: 18px; color: var(--moba-c-text-label); }

  .cc-acct-pill {
    height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-44);
    border: 1px solid var(--moba-c-rule-28);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    font-weight: 600;
    color: var(--moba-c-pregame-ink-tint);
  }
  .cc-acct-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--moba-c-pregame-online);
    box-shadow: 0 0 6px var(--moba-c-pregame-online-glow);
  }

  /* Left Column: Race & Gender (& optional Stats) */
  .cc-left {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + clamp(64px, 11dvh, 88px));
    left: calc(env(safe-area-inset-left, 0px) + clamp(14px, 2.4vw, 28px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(16px, 3dvh, 28px));
    width: clamp(220px, 27vw, 290px);
    display: flex;
    flex-direction: column;
    gap: clamp(7px, 1.3dvh, 11px);
    z-index: 6;
    overflow-y: auto;
    touch-action: pan-y;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding-right: 4px;
    scrollbar-width: none;
    pointer-events: auto;
  }
  .cc-left::-webkit-scrollbar { display: none; }

  .cc-section-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--moba-c-text-strong);
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-78);
    letter-spacing: 0.01em;
    flex-shrink: 0;
  }

  .cc-races {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .cc-race-card {
    width: 100%;
    padding: 10px 12px;
    border-radius: 16px;
    background: linear-gradient(135deg, var(--moba-c-pregame-backing-62), var(--moba-c-pregame-backing-34));
    border: 1.5px solid var(--moba-c-rule-24);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: flex;
    align-items: center;
    gap: 11px;
    text-align: left;
    color: var(--moba-c-text-strong);
    cursor: pointer;
    box-shadow: 0 4px 12px var(--moba-c-shade-22);
    transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease;
  }
  .cc-race-card:hover {
    border-color: var(--moba-c-pregame-choice-hover-line);
    background: var(--moba-t-pregame-choice-hover);
  }
  .cc-race-card:active { transform: scale(0.98); }
  .cc-race-card.active {
    background: var(--moba-t-pregame-choice-active);
    border-color: var(--moba-c-pregame-focus-line);
    box-shadow: var(--moba-t-pregame-choice-active-shadow);
  }
  .cc-race-icon {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: var(--moba-t-pregame-badge-race);
    border: 1.5px solid var(--moba-c-pregame-badge-line-65);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }
  .cc-race-icon img {
    width: 28px;
    height: 28px;
    object-fit: contain;
    image-rendering: pixelated;
  }
  .cc-race-icon svg {
    width: 22px;
    height: 22px;
    color: var(--moba-c-pregame-ink-tint);
  }
  .cc-race-meta { min-width: 0; flex: 1; }
  .cc-race-head {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .cc-race-name {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--moba-c-pregame-ink);
  }
  .cc-race-badge {
    font-size: 10px;
    font-weight: 700;
    padding: 1px 7px;
    border-radius: 999px;
    background: var(--moba-c-pregame-tag-32);
    border: 1px solid var(--moba-c-pregame-tag-line);
    color: var(--moba-c-pregame-ink-blue);
  }
  .cc-race-desc {
    margin-top: 2px;
    font-size: 11.5px;
    line-height: 1.32;
    color: var(--moba-c-text-dim);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Gender Toggle */
  .cc-gender-wrap[hidden] { display: none; }
  .cc-gender-pill {
    padding: 4px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-56), var(--moba-c-pregame-backing-34));
    border: 1px solid var(--moba-c-rule-26);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    margin-top: 4px;
  }
  .cc-gender-btn {
    height: 34px;
    border-radius: 999px;
    border: none;
    background: transparent;
    color: var(--moba-c-text-dim);
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }
  .cc-gender-btn.active.male {
    background: var(--moba-t-pregame-male);
    color: var(--moba-c-on-primary);
    box-shadow: 0 2px 10px var(--moba-c-pregame-male-glow);
  }
  .cc-gender-btn.active.female {
    background: var(--moba-t-pregame-female);
    color: var(--moba-c-on-primary);
    box-shadow: 0 2px 10px var(--moba-c-pregame-female-glow);
  }

  /* Optional Starting Stats */
  .cc-stats-wrap[hidden] { display: none; }
  .cc-stats-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .cc-stats-pts {
    font-size: 12px;
    font-weight: 700;
    color: var(--moba-c-text-label);
    font-variant-numeric: tabular-nums;
  }
  .cc-stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-top: 4px;
  }
  .cc-stat-cell {
    height: 32px;
    padding: 0 6px 0 10px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-52);
    border: 1px solid var(--moba-c-rule-22);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    font-weight: 700;
  }
  .cc-stat-ctrl {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .cc-stat-btn {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 1px solid var(--moba-c-rule-30);
    background: var(--moba-c-pregame-step-bg);
    color: var(--moba-c-pregame-step-ink);
    font-size: 12px;
    font-weight: 800;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .cc-stat-btn:disabled { opacity: var(--moba-t-pregame-step-disabled-opacity); color: var(--moba-c-pregame-step-disabled-ink); background: var(--moba-c-pregame-step-disabled-bg); cursor: default; }
  .cc-stat-num {
    min-width: 14px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* Right Column: Hair Style & Hair Color */
  .cc-right {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + clamp(64px, 11dvh, 88px));
    right: calc(env(safe-area-inset-right, 0px) + clamp(14px, 2.4vw, 28px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(84px, 13dvh, 108px));
    width: clamp(220px, 25vw, 276px);
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 6;
    pointer-events: auto;
  }
  .cc-hair-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .cc-sub-val {
    font-size: 12px;
    font-weight: 700;
    color: var(--moba-c-pregame-ink-sub);
    font-variant-numeric: tabular-nums;
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-70);
  }
  .cc-hair-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(46px, 1fr));
    grid-auto-rows: clamp(54px, 6.2vw, 66px);
    gap: 7px;
    overflow-y: auto;
    overflow-x: hidden;
    touch-action: pan-y;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 4px 6px 6px 2px;
    scrollbar-width: thin;
    scrollbar-color: var(--moba-c-pregame-scroll-50) transparent;
  }
  .cc-hair-grid::-webkit-scrollbar { width: 5px; }
  .cc-hair-grid::-webkit-scrollbar-thumb {
    background: var(--moba-c-pregame-scroll-48);
    border-radius: 999px;
  }
  .cc-hair-card {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 12px;
    background: var(--moba-t-pregame-card-hair);
    border: 1.5px solid var(--moba-c-rule-65);
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.12s ease, border-color 0.14s ease, box-shadow 0.14s ease;
  }
  .cc-hair-card:active { transform: scale(0.95); }
  .cc-hair-card.active {
    border-color: var(--moba-c-pregame-selected-line);
    box-shadow: 0 0 0 2.5px var(--moba-c-pregame-ring-92), 0 6px 16px var(--moba-c-pregame-glow-42);
  }
  .cc-hair-card canvas {
    width: 100%;
    height: 100%;
    display: block;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .cc-hair-num {
    position: absolute;
    right: 4px;
    bottom: 3px;
    padding: 0 5px;
    border-radius: 999px;
    background: var(--moba-c-pregame-backing-68);
    color: var(--moba-c-pregame-ink);
    font-size: 10px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
  }

  .cc-color-section {
    flex-shrink: 0;
  }
  .cc-color-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 6px;
  }
  .cc-swatch {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 2px solid var(--moba-c-rule-68);
    cursor: pointer;
    box-shadow: 0 2px 6px var(--moba-c-shade-30);
    transition: transform 0.12s ease, box-shadow 0.14s ease;
  }
  .cc-swatch:hover { transform: scale(1.08); }
  .cc-swatch.active {
    border-color: var(--moba-c-pregame-selected-line);
    box-shadow: 0 0 0 2.5px var(--moba-c-pregame-ring-95), 0 4px 12px var(--moba-c-pregame-glow-48);
    transform: scale(1.1);
  }

  /* Bottom-Right Name Input & Create Button */
  .cc-bottom-right {
    position: absolute;
    right: calc(env(safe-area-inset-right, 0px) + clamp(14px, 2.4vw, 28px));
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(12px, 2.2dvh, 22px));
    display: flex;
    align-items: center;
    gap: 10px;
    z-index: 10;
    pointer-events: auto;
  }
  .cc-name-wrap {
    height: 52px;
    width: clamp(190px, 24vw, 260px);
    padding: 0 16px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--moba-c-pregame-backing-64), var(--moba-c-pregame-backing-44));
    border: 1.5px solid var(--moba-c-rule-34);
    backdrop-filter: var(--moba-t-win-blur-md, none);
    display: flex;
    align-items: center;
    gap: 9px;
    box-shadow: 0 4px 14px var(--moba-c-shade-30);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .cc-name-wrap:focus-within {
    border-color: var(--moba-c-pregame-focus-line);
    box-shadow: 0 0 0 2px var(--moba-c-pregame-ring-35), 0 4px 16px var(--moba-c-shade-36);
  }
  .cc-name-wrap.invalid {
    border-color: var(--moba-c-pregame-invalid-line);
    box-shadow: 0 0 0 2px var(--moba-c-pregame-invalid-glow);
  }
  .cc-name-wrap svg {
    width: 17px;
    height: 17px;
    color: var(--moba-c-pregame-ink-sub);
    flex-shrink: 0;
  }
  .cc-name-input {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: var(--moba-c-pregame-ink);
    font-family: inherit;
    font-size: 14.5px;
    font-weight: 600;
    user-select: text;
    -webkit-user-select: text;
  }
  .cc-name-input::placeholder {
    color: var(--moba-c-pregame-placeholder);
  }

  .cc-create-btn {
    min-width: clamp(138px, 16vw, 188px);
    height: 52px;
    padding: 0 26px;
    border-radius: 999px;
    background: var(--moba-t-pregame-cta);
    border: 2px solid var(--moba-c-pregame-cta-line);
    box-shadow: var(--moba-t-pregame-cta-shadow);
    color: var(--moba-c-on-primary);
    font-size: clamp(15px, 1.7vw, 18px);
    font-weight: 700;
    letter-spacing: 0.02em;
    text-shadow: 0 1px 3px var(--moba-c-pregame-cta-text-shadow);
    cursor: pointer;
    transition: filter 0.15s ease, transform 0.1s ease;
  }
  .cc-create-btn:hover:not(:disabled) { filter: brightness(1.06); }
  .cc-create-btn:active:not(:disabled) { transform: scale(0.97); }
  .cc-create-btn:disabled { opacity: var(--moba-t-pregame-disabled-opacity); background: var(--moba-t-pregame-cta-disabled); color: var(--moba-c-pregame-cta-disabled-text); border-color: var(--moba-c-pregame-cta-disabled-line); cursor: not-allowed; }

  @media (max-width: 720px) {
    .cc-left { width: clamp(170px, 34vw, 215px); }
    .cc-right { width: clamp(175px, 34vw, 215px); }
    .cc-hair-grid {
      grid-template-columns: repeat(3, minmax(44px, 1fr));
      grid-auto-rows: clamp(48px, 9.5vw, 58px);
    }
    .cc-name-wrap { width: 160px; height: 46px; }
    .cc-create-btn { min-width: 116px; height: 46px; font-size: 14.5px; padding: 0 18px; }
    .cc-rotate-bar { display: none; }
  }
` + CHAR_CREATE_PHONE_CSS;

export function mountCharCreateScreen({ api, getAccountName }) {
  if (!api?.screens?.supported?.()) return;

  let state = null;
  const imageCache = new Map();

  const loadGameImage = (path) => {
    if (imageCache.has(path)) return imageCache.get(path);
    const p = Promise.resolve(api.screens.image?.(path)).catch(() => null);
    imageCache.set(path, p);
    return p;
  };

  function disposeHairStages() {
    if (!state) return;
    for (const st of state.hairStages.splice(0)) {
      try { st.dispose(); } catch {}
    }
  }

  function currentRace() {
    const races = state?.view?.races || [];
    return races.find((r) => r.job === state.job) || races[0] || null;
  }

  function clampHairAndColor(race) {
    if (!race || !state) return;
    const hMin = race.hair.min;
    const hMax = race.hair.max;
    if (state.hair < hMin || state.hair > hMax) state.hair = hMin;
    const cMin = race.hairColor.min;
    const cMax = race.hairColor.max;
    if (state.hairColor < cMin || state.hairColor > cMax) state.hairColor = cMin;
  }

  function renderHeroPreview() {
    if (!state) return;
    const race = currentRace();
    if (!race) return;
    const key = `${race.job}:${state.sex}:${state.hair}:${state.hairColor}`;
    if (key !== state.lastHeroKey) {
      state.lastHeroKey = key;
      state.heroStage.clear();
      state.heroActor = state.heroStage.add(
        {
          job: race.job,
          sex: state.sex,
          head: state.hair,
          headpalette: state.hairColor,
        },
        { x: 0.5, y: 0.86, direction: state.direction, action: "idle" },
      );
    } else if (state.heroActor) {
      state.heroActor.place({ direction: state.direction });
    }
  }

  function renderHairGrid() {
    if (!state) return;
    const race = currentRace();
    if (!race) return;
    const { el } = state;
    const min = race.hair.min;
    const max = race.hair.max;
    el.hairVal.textContent = `#${state.hair} / ${max}`;

    const sig = `${race.job}:${state.sex}:${state.hairColor}:${min}:${max}`;
    if (sig !== state.lastHairSig) {
      state.lastHairSig = sig;
      disposeHairStages();
      const cards = [];
      for (let h = min; h <= max; h++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cc-hair-card${h === state.hair ? " active" : ""}`;
        btn.dataset.hair = String(h);
        btn.setAttribute("aria-label", `Hair style ${h}`);
        btn.innerHTML = `<canvas width="64" height="68"></canvas><span class="cc-hair-num">#${h}</span>`;
        const canvas = btn.querySelector("canvas");
        const st = api.screens.stage(canvas, { scale: 1.45 });
        const headY = race.job === 4218 ? 1.68 : 2.12;
        st.add(
          {
            job: race.job,
            sex: state.sex,
            head: h,
            headpalette: state.hairColor,
          },
          { x: 0.5, y: headY, direction: 0, action: "idle" },
        );
        state.hairStages.push(st);
        btn.addEventListener("click", () => {
          state.hair = h;
          renderHairSelection();
          renderHeroPreview();
        });
        cards.push(btn);
      }
      el.hairGrid.replaceChildren(...cards);
    } else {
      renderHairSelection();
    }
  }

  function renderHairSelection() {
    if (!state) return;
    const race = currentRace();
    if (!race) return;
    state.el.hairVal.textContent = `#${state.hair} / ${race.hair.max}`;
    for (const card of state.el.hairGrid.querySelectorAll(".cc-hair-card")) {
      card.classList.toggle("active", Number(card.dataset.hair) === state.hair);
    }
  }

  function renderColorGrid() {
    if (!state) return;
    const race = currentRace();
    if (!race) return;
    const { el } = state;
    const min = race.hairColor.min;
    const max = race.hairColor.max;
    el.colorVal.textContent = colorForIndex(state.hairColor, min).name;

    const sig = `${min}:${max}`;
    if (sig !== state.lastColorSig) {
      state.lastColorSig = sig;
      const btns = [];
      for (let c = min; c <= max; c++) {
        const meta = colorForIndex(c, min);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cc-swatch${c === state.hairColor ? " active" : ""}`;
        btn.dataset.color = String(c);
        btn.style.background = meta.hex;
        btn.title = meta.name;
        btn.setAttribute("aria-label", `Hair color ${meta.name}`);
        btn.addEventListener("click", () => {
          state.hairColor = c;
          for (const b of el.colorGrid.querySelectorAll(".cc-swatch")) {
            b.classList.toggle("active", Number(b.dataset.color) === c);
          }
          el.colorVal.textContent = meta.name;
          renderHairGrid();
          renderHeroPreview();
        });
        btns.push(btn);
      }
      el.colorGrid.replaceChildren(...btns);
    } else {
      for (const b of el.colorGrid.querySelectorAll(".cc-swatch")) {
        b.classList.toggle("active", Number(b.dataset.color) === state.hairColor);
      }
    }
  }

  function renderRaces() {
    if (!state) return;
    const { el, view } = state;
    const sig = view.races.map((r) => `${r.job}:${r.name}`).join("|");
    if (sig !== state.lastRaceSig) {
      state.lastRaceSig = sig;
      const cards = view.races.map((race) => {
        const lore = RACE_LORE[race.job] || {};
        const title = lore.title || race.name || `Job ${race.job}`;
        const badge = lore.badge || race.name || "Starter";
        const desc = lore.desc || "Begin your adventure in Rune-Midgard.";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cc-race-card${race.job === state.job ? " active" : ""}`;
        btn.dataset.job = String(race.job);
        btn.innerHTML = `
          <div class="cc-race-icon">
            <img alt="" hidden />
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.2 6.5L22 9.5l-5 4.9 1.2 6.8L12 18l-6.2 3.2L7 14.4 2 9.5l6.8-1L12 2z"/></svg>
          </div>
          <div class="cc-race-meta">
            <div class="cc-race-head">
              <span class="cc-race-name">${title}</span>
              <span class="cc-race-badge">${badge}</span>
            </div>
            <div class="cc-race-desc">${desc}</div>
          </div>
        `;
        loadGameImage(`renewalparty/icon_jobs_${race.job}.bmp`).then((url) => {
          const img = btn.querySelector("img");
          const svg = btn.querySelector("svg");
          if (url && img) {
            img.src = url;
            img.hidden = false;
            if (svg) svg.style.display = "none";
          }
        });
        btn.addEventListener("click", () => {
          state.job = race.job;
          clampHairAndColor(race);
          renderRaces();
          renderColorGrid();
          renderHairGrid();
          renderHeroPreview();
        });
        return btn;
      });
      el.racesBox.replaceChildren(...cards);
    } else {
      for (const card of el.racesBox.querySelectorAll(".cc-race-card")) {
        card.classList.toggle("active", Number(card.dataset.job) === state.job);
      }
    }
  }

  function renderGender() {
    if (!state) return;
    const { el, view } = state;
    el.genderWrap.hidden = !view.chooseSex;
    el.maleBtn.classList.toggle("active", state.sex === 1);
    el.femaleBtn.classList.toggle("active", state.sex === 0);
  }

  function renderStats() {
    if (!state) return;
    const { el, view } = state;
    el.statsWrap.hidden = !view.hasStats;
    if (!view.hasStats) return;
    const used = Object.values(state.stats).reduce((a, b) => a + b, 0);
    const remain = Math.max(0, 30 - used);
    el.statsPts.textContent = `Points: ${remain}`;
    for (const { key } of STAT_KEYS) {
      const row = el.statCells[key];
      if (!row) continue;
      const val = state.stats[key];
      row.num.textContent = String(val);
      row.dec.disabled = val <= 1;
      row.inc.disabled = val >= 9 || remain <= 0;
    }
  }

  function submitCreate() {
    if (!state?.view) return;
    const name = state.el.nameInput.value.trim();
    if (!name) {
      state.el.nameWrap.classList.add("invalid");
      state.el.nameInput.focus();
      setTimeout(() => state?.el?.nameWrap?.classList.remove("invalid"), 900);
      return;
    }
    const race = currentRace();
    if (!race) return;
    state.view.create({
      name,
      job: race.job,
      sex: state.sex,
      hair: state.hair,
      hairColor: state.hairColor,
      stats: state.view.hasStats ? { ...state.stats } : undefined,
    });
  }

  function renderView(view) {
    if (!state) return;
    state.view = view;
    const acct = (getAccountName?.() || "").trim() || "Adventurer";
    state.el.acctName.textContent = acct;

    if (!view.races.some((r) => r.job === state.job)) {
      state.job = view.races[0]?.job ?? 0;
    }
    if (!view.chooseSex) {
      state.sex = view.sex;
    }
    clampHairAndColor(currentRace());

    state.el.createBtn.disabled = view.races.length === 0;
    renderRaces();
    renderGender();
    renderStats();
    renderColorGrid();
    renderHairGrid();
    renderHeroPreview();
  }

  api.screens.replace("charCreate", {
    show(view) {
      const root = view.root;
      if (!root) return;

      const styleEl = document.createElement("style");
      styleEl.textContent = CHAR_CREATE_CSS;

      const host = document.createElement("div");
      host.className = "cc-root";
      host.innerHTML = `
        <div class="cc-topbar${canUseFullscreen() ? " has-pregame-fs" : ""}">
          <div class="cc-top-left">
            <button type="button" class="cc-back-btn" aria-label="Back to Character Select">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div class="cc-title-pill">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.1 0-7.5 2.2-7.5 5v1h15v-1c0-2.8-3.4-5-7.5-5z"/></svg>
              <span>Create Character</span>
            </div>
          </div>
          <div class="cc-top-right">
            <div class="cc-acct-pill">
              <span class="cc-acct-dot"></span>
              <span class="cc-acct-name">Adventurer</span>
            </div>
          </div>
        </div>

        <div class="cc-stage-wrap">
          <div class="cc-stage-shadow"></div>
          <canvas class="cc-hero-canvas" width="380" height="440"></canvas>
        </div>

        <div class="cc-rotate-bar">
          <button type="button" class="cc-rot-btn cc-rot-left" aria-label="Rotate Left">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <span class="cc-rot-hint">Drag or Rotate</span>
          <button type="button" class="cc-rot-btn cc-rot-right" aria-label="Rotate Right">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
          </button>
        </div>

        <div class="cc-left">
          <div class="cc-section-label">Choose Race:</div>
          <div class="cc-races"></div>

          <div class="cc-gender-wrap">
            <div class="cc-section-label">Gender:</div>
            <div class="cc-gender-pill">
              <button type="button" class="cc-gender-btn male">♂ Male</button>
              <button type="button" class="cc-gender-btn female">♀ Female</button>
            </div>
          </div>

          <div class="cc-stats-wrap" hidden>
            <div class="cc-stats-head">
              <span class="cc-section-label">Starting Stats:</span>
              <span class="cc-stats-pts">Points: 0</span>
            </div>
            <div class="cc-stats-grid"></div>
          </div>
        </div>

        <div class="cc-right">
          <div class="cc-hair-head">
            <span class="cc-section-label">Hair Style:</span>
            <span class="cc-sub-val cc-hair-val">#1</span>
          </div>
          <div class="cc-hair-grid"></div>

          <div class="cc-color-section">
            <div class="cc-hair-head">
              <span class="cc-section-label">Hair Color:</span>
              <span class="cc-sub-val cc-color-val">Blonde</span>
            </div>
            <div class="cc-color-grid"></div>
          </div>
        </div>

        <div class="cc-bottom-right">
          <div class="cc-name-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            <input type="text" class="cc-name-input" maxlength="23" placeholder="Character name..." />
          </div>
          <button type="button" class="cc-create-btn">Create</button>
        </div>
      `;

      root.replaceChildren(styleEl, host);

      const heroCanvas = host.querySelector(".cc-hero-canvas");
      const heroStage = api.screens.stage(heroCanvas, { scale: 2.35 });

      const statsGrid = host.querySelector(".cc-stats-grid");
      const statCells = {};
      const defaultStats = { str: 5, agi: 5, vit: 5, int: 5, dex: 5, luk: 5 };
      for (const { key, label } of STAT_KEYS) {
        const cell = document.createElement("div");
        cell.className = "cc-stat-cell";
        cell.innerHTML = `
          <span>${label}</span>
          <span class="cc-stat-ctrl">
            <button type="button" class="cc-stat-btn dec" aria-label="Decrease ${label}">-</button>
            <span class="cc-stat-num">5</span>
            <button type="button" class="cc-stat-btn inc" aria-label="Increase ${label}">+</button>
          </span>
        `;
        const dec = cell.querySelector(".dec");
        const inc = cell.querySelector(".inc");
        const num = cell.querySelector(".cc-stat-num");
        dec.addEventListener("click", () => {
          if (!state || state.stats[key] <= 1) return;
          state.stats[key] -= 1;
          renderStats();
        });
        inc.addEventListener("click", () => {
          if (!state) return;
          const used = Object.values(state.stats).reduce((a, b) => a + b, 0);
          if (state.stats[key] >= 9 || used >= 30) return;
          state.stats[key] += 1;
          renderStats();
        });
        statsGrid.appendChild(cell);
        statCells[key] = { dec, inc, num };
      }

      const firstRace = view.races[0];
      state = {
        root,
        view,
        heroStage,
        heroActor: null,
        hairStages: [],
        job: firstRace?.job ?? 0,
        sex: view.sex ?? 1,
        hair: firstRace?.hair?.min ?? 1,
        hairColor: firstRace?.hairColor?.min ?? 0,
        direction: 0,
        stats: defaultStats,
        lastHeroKey: "",
        lastRaceSig: "",
        lastHairSig: "",
        lastColorSig: "",
        el: {
          acctName: host.querySelector(".cc-acct-name"),
          racesBox: host.querySelector(".cc-races"),
          genderWrap: host.querySelector(".cc-gender-wrap"),
          maleBtn: host.querySelector(".cc-gender-btn.male"),
          femaleBtn: host.querySelector(".cc-gender-btn.female"),
          statsWrap: host.querySelector(".cc-stats-wrap"),
          statsPts: host.querySelector(".cc-stats-pts"),
          statCells,
          hairGrid: host.querySelector(".cc-hair-grid"),
          hairVal: host.querySelector(".cc-hair-val"),
          colorGrid: host.querySelector(".cc-color-grid"),
          colorVal: host.querySelector(".cc-color-val"),
          nameWrap: host.querySelector(".cc-name-wrap"),
          nameInput: host.querySelector(".cc-name-input"),
          createBtn: host.querySelector(".cc-create-btn"),
        },
      };

      host.querySelector(".cc-back-btn").addEventListener("click", () => {
        state?.view?.exit();
      });
      state.el.maleBtn.addEventListener("click", () => {
        if (!state?.view?.chooseSex) return;
        state.sex = 1;
        renderGender();
        renderHairGrid();
        renderHeroPreview();
      });
      state.el.femaleBtn.addEventListener("click", () => {
        if (!state?.view?.chooseSex) return;
        state.sex = 0;
        renderGender();
        renderHairGrid();
        renderHeroPreview();
      });

      host.querySelector(".cc-rot-left").addEventListener("click", () => {
        if (!state) return;
        state.direction = (state.direction + 7) % 8;
        renderHeroPreview();
      });
      host.querySelector(".cc-rot-right").addEventListener("click", () => {
        if (!state) return;
        state.direction = (state.direction + 1) % 8;
        renderHeroPreview();
      });

      const stageWrap = host.querySelector(".cc-stage-wrap");
      let dragStartX = 0;
      let dragStartDir = 0;
      let dragging = false;
      stageWrap.addEventListener("pointerdown", (e) => {
        dragging = true;
        dragStartX = e.clientX;
        dragStartDir = state?.direction || 0;
        try { stageWrap.setPointerCapture(e.pointerId); } catch {}
      });
      stageWrap.addEventListener("pointermove", (e) => {
        if (!dragging || !state?.heroActor) return;
        const step = Math.round((e.clientX - dragStartX) / 28);
        const nextDir = ((dragStartDir + step) % 8 + 8) % 8;
        if (nextDir !== state.direction) {
          state.direction = nextDir;
          state.heroActor.place({ direction: nextDir });
        }
      });
      const stopDrag = () => { dragging = false; };
      stageWrap.addEventListener("pointerup", stopDrag);
      stageWrap.addEventListener("pointercancel", stopDrag);

      state.el.nameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitCreate();
        }
      });
      state.el.createBtn.addEventListener("click", submitCreate);

      const onKeyDown = (e) => {
        if (!state) return;
        if (e.key === "Escape") {
          e.preventDefault();
          state.view.exit();
        }
      };
      const screenAbort = new AbortController();
      const screenListen = (node, ev, fn, opts = {}) =>
        node?.addEventListener(ev, fn, { ...opts, signal: screenAbort.signal });
      attachOverlayPropagationGuard(view.root, screenListen);

      window.addEventListener("keydown", onKeyDown);
      state.cleanupKey = () => {
        screenAbort.abort();
        window.removeEventListener("keydown", onKeyDown);
      };

      renderView(view);
    },
    update(view) {
      renderView(view);
    },
    hide() {
      if (!state) return;
      state.cleanupKey?.();
      disposeHairStages();
      try { state.heroStage.dispose(); } catch {}
      state.root.replaceChildren();
      state = null;
    },
  });
}
