// Unified Tablet Settings Hub (ADR-0003)
// Consolidates Escape (System), Display & Scale, Controls, and pluggable slots
// for Graphics, Audio, and Shortcuts (Ticket #15).

import { escapeHtml } from "./win-helpers.js";
import {
  GLASS_BLUR_STORAGE_KEY,
  readGlassBlurPref,
  applyGlassBlurPref,
  activeHudTheme,
  activeTheme,
  chooseHudTheme,
  chooseTheme,
} from "./theme.js";
import { TOUCH_PREFS, readTouchPref, writeTouchPref } from "./touch-prefs.js";
import { readNpcNamesPref, writeNpcNamesPref } from "./npc-names.js";
import { phoneOnly } from "./phone-layout.js";

export const SETTINGS_TABS = Object.freeze([
  { id: "system", label: "System" },
  { id: "graphics", label: "Graphics" },
  { id: "audio", label: "Audio" },
  { id: "game", label: "Game" },
  { id: "display", label: "Display & Scale" },
  { id: "controls", label: "Controls" },
  { id: "shortcuts", label: "Shortcuts" },
]);

export const LAYOUT_MODES = Object.freeze(["auto", "on", "off"]);

export const DEFAULT_CONTROLS = Object.freeze({
  enabled: true,
  arrows: true,
  rotate: true,
  attack: true,
  policy: "movement",
  bindings: { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD" },
});

const SCALE_WINDOWS = Object.freeze([
  { key: "*", label: "All Windows" },
  { key: "BasicInfo", label: "Basic Info (HP/SP)" },
  { key: "ChatBox", label: "Chat" },
  { key: "ShortCut", label: "Hotbar" },
]);

const DIR_LABELS = Object.freeze({
  up: "Up",
  left: "Left",
  down: "Down",
  right: "Right",
});

function snapStep(value, min, max, step = 0.05) {
  const clamped = Math.min(max, Math.max(min, value));
  return Math.round(clamped / step) / (1 / step);
}

export function normalizeLayoutPref(raw) {
  const mode = LAYOUT_MODES.includes(raw?.mode) ? raw.mode : "auto";
  const scale = Number.isFinite(Number(raw?.scale))
    ? snapStep(Number(raw.scale), 0.85, 1.25, 0.05)
    : 1;
  return { mode, scale };
}

export function normalizeScalePref(raw) {
  const all = Number.isFinite(Number(raw?.all))
    ? snapStep(Number(raw.all), 0.5, 3, 0.05)
    : 1;
  const windows = {};
  if (raw?.windows && typeof raw.windows === "object") {
    for (const [name, val] of Object.entries(raw.windows)) {
      const num = Number(val);
      if (Number.isFinite(num)) {
        const snapped = snapStep(num, 0.5, 3, 0.05);
        if (snapped !== 1) windows[name] = snapped;
      }
    }
  }
  return { all, windows };
}

export function normalizeControlsPref(raw) {
  const v = raw && typeof raw === "object" ? raw : {};
  const bindings = { ...DEFAULT_CONTROLS.bindings };
  const candidate = v.bindings;
  if (
    candidate &&
    typeof candidate === "object" &&
    Object.keys(bindings).every((k) => typeof candidate[k] === "string" && candidate[k].length > 0) &&
    new Set(Object.values(candidate)).size === 4
  ) {
    for (const k of Object.keys(bindings)) bindings[k] = candidate[k];
  }
  return {
    enabled: v.enabled !== false,
    arrows: v.arrows !== false,
    rotate: v.rotate !== false,
    attack: v.attack !== false,
    policy: v.policy === "shortcuts" ? "shortcuts" : "movement",
    bindings,
  };
}

export function formatKeyCode(code) {
  if (!code || typeof code !== "string") return "?";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code === "ArrowUp") return "↑";
  if (code === "ArrowDown") return "↓";
  if (code === "ArrowLeft") return "←";
  if (code === "ArrowRight") return "→";
  return code;
}

function readJsonPref(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonPref(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Phone (822x370, down to 822x320): the header, tab rail and rows are tighter so the settings get the
// height. The panel fills the screen; the tab rail and the settings still scroll on their own.
const HUB_PHONE_CSS = phoneOnly(`
  :host { padding: 6px; }
  .hub-panel {
    width: min(860px, calc(var(--ro-view-width, 100vw) - 12px));
    height: calc(var(--ro-view-height, 100dvh) - 12px);
    border-radius: 12px;
  }
  .hub-header { padding: 5px 12px; gap: 8px; }
  .hub-title-wrap { gap: 8px; }
  .hub-icon { width: 18px; height: 18px; }
  .hub-title { font-size: 14px; }
  .hub-subtitle { display: none; }
  .hub-close { width: 32px; height: 32px; border-radius: 8px; font-size: 14px; }
  .hub-body { grid-template-columns: 150px 1fr; }
  .settings-rail { padding: 6px; gap: 3px; overflow-y: auto; }
  .rail-tab { min-height: 32px; padding: 0 10px; font-size: 12.5px; }
  .settings-content { padding: 10px 14px; gap: 10px; overflow-y: auto; }
  .tab-pane { gap: 8px; }
  .setting-row { min-height: 44px; padding: 6px 12px; gap: 12px; }
  .s-label { font-size: 13px; }
  .s-desc { font-size: 11.5px; margin-top: 1px; }
  .btn-fantasy { min-height: 36px; padding: 0 12px; }
  .seg-btn { min-height: 30px; padding: 0 10px; }
  .range-wrap { min-width: 170px; }
  .sys-actions { gap: 8px; }
  .confirm-box { padding: 8px 12px; }
`);

export const HUB_CSS = `
  :host {
    position: fixed;
    inset: 0;
    z-index: 5500;
    display: none;
    align-items: center;
    justify-content: center;
    background: var(--moba-c-scrim);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    pointer-events: auto;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    color: var(--moba-c-text);
    box-sizing: border-box;
    padding: 14px;
  }
  :host([data-open="1"]) {
    display: flex;
  }
  * {
    box-sizing: border-box;
  }
  .hub-panel {
    width: min(860px, calc(var(--ro-view-width, 100vw) - 28px));
    height: min(560px, calc(var(--ro-view-height, 100dvh) - 36px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 18px;
    border: 1.5px solid var(--moba-c-line-34);
    background:
      radial-gradient(circle at 50% 0%, var(--moba-c-accent-14), transparent 55%),
      linear-gradient(170deg, var(--moba-c-surface-top-96), var(--moba-c-surface-bottom-98));
    box-shadow:
      0 24px 64px var(--moba-c-drop-85),
      0 0 28px var(--moba-c-accent-14),
      inset 0 1px 0 var(--moba-c-glint-25);
    backdrop-filter: var(--moba-t-win-blur-lg, none);
  }
  .hub-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 18px;
    background: var(--moba-t-titlebar-fill);
    border-bottom: 1px solid var(--moba-c-line-22);
    flex-shrink: 0;
  }
  .hub-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .hub-icon {
    width: 24px;
    height: 24px;
    color: var(--moba-c-accent-icon);
    flex-shrink: 0;
  }
  .hub-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
    line-height: 1.2;
  }
  .hub-subtitle {
    font-size: 12px;
    color: var(--moba-c-titlebar-subtitle);
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hub-close {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    border: 1px solid var(--moba-c-line-30);
    background: var(--moba-c-close-bg);
    color: var(--moba-c-text-soft);
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .hub-close:hover {
    background: var(--moba-c-accent-20);
    border-color: var(--moba-c-accent-line-60);
    color: var(--moba-c-text-selected);
  }
  .hub-body {
    flex: 1;
    display: grid;
    grid-template-columns: 205px 1fr;
    min-height: 0;
  }
  .settings-rail {
    border-right: 1px solid var(--moba-c-line-14);
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: var(--moba-c-rail-bg);
    overflow-y: auto;
  }
  .rail-tab {
    min-height: 46px;
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--moba-c-text-muted);
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }
  .rail-tab:hover {
    background: var(--moba-c-line-08);
    color: var(--moba-c-text-soft);
  }
  .rail-tab.active {
    background: var(--moba-c-accent-16);
    border-color: var(--moba-c-accent-48);
    color: var(--moba-c-text-selected);
    box-shadow: inset 0 1px 0 var(--moba-c-glint-20);
  }
  .settings-content {
    padding: 18px 22px;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .tab-pane {
    display: none;
    flex-direction: column;
    gap: 12px;
  }
  .tab-pane.active {
    display: flex;
  }
  .setting-section-title {
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--moba-c-text-info);
    font-weight: 700;
    margin-top: 2px;
  }
  .setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 52px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--moba-c-well-62);
    border: 1px solid var(--moba-c-line-14);
  }
  .s-meta {
    min-width: 0;
    flex: 1;
  }
  .s-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--moba-c-text-strong);
  }
  .s-desc {
    font-size: 12px;
    color: var(--moba-c-text-muted);
    margin-top: 2px;
  }
  .btn-fantasy {
    min-height: 42px;
    padding: 0 16px;
    border-radius: 10px;
    border: 1px solid var(--moba-c-line-34);
    background: var(--moba-c-button-bg-72);
    color: var(--moba-c-text);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
  }
  .btn-fantasy:hover {
    border-color: var(--moba-c-accent-line-70);
    background: var(--moba-c-button-bg-hover);
  }
  .btn-fantasy.primary {
    background: linear-gradient(180deg, var(--moba-c-accent-34), var(--moba-c-accent-deep-55));
    border-color: var(--moba-c-accent-78);
    color: var(--moba-c-text-selected);
  }
  .btn-fantasy.danger {
    background: var(--moba-c-danger-fill-42);
    border-color: var(--moba-c-danger-line-55);
    color: var(--moba-c-danger-text);
  }
  .btn-fantasy.danger:hover {
    background: var(--moba-c-danger-fill-hover);
    border-color: var(--moba-c-danger-line-85);
  }
  .btn-fantasy.sm {
    min-height: 34px;
    padding: 0 11px;
    font-size: 12px;
  }
  .sys-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .confirm-box {
    display: none;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--moba-c-danger-fill-32);
    border: 1px solid var(--moba-c-danger-line-48);
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .confirm-box.show {
    display: flex;
  }
  .toggle-pill {
    width: 52px;
    height: 30px;
    border-radius: 999px;
    border: 1px solid var(--moba-c-line-34);
    background: var(--moba-c-well-88);
    position: relative;
    cursor: pointer;
    flex-shrink: 0;
    padding: 0;
  }
  .toggle-pill::after {
    content: "";
    position: absolute;
    left: 3px;
    top: 3px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--moba-c-knob-off);
    transition: left 0.15s ease, background 0.15s ease;
  }
  .toggle-pill.on {
    background: var(--moba-c-accent-36);
    border-color: var(--moba-c-accent);
  }
  .toggle-pill.on::after {
    left: 25px;
    background: var(--moba-c-knob-on);
  }
  .seg-group {
    display: inline-flex;
    padding: 3px;
    border-radius: 10px;
    background: var(--moba-c-segment-bg);
    border: 1px solid var(--moba-c-line-22);
    gap: 3px;
    flex-shrink: 0;
  }
  .seg-btn {
    min-height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--moba-c-text-muted);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .seg-btn.active {
    background: linear-gradient(180deg, var(--moba-c-accent-32), var(--moba-c-accent-deep-42));
    border-color: var(--moba-c-accent-line-65);
    color: var(--moba-c-text-selected);
  }
  .range-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 230px;
  }
  .range-wrap input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    flex: 1;
    height: 6px;
    border-radius: 999px;
    background: var(--moba-c-line-22);
    outline: none;
    cursor: pointer;
  }
  .range-wrap input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--moba-c-accent);
    border: 2px solid var(--moba-c-knob-line);
    box-shadow: 0 0 8px var(--moba-c-accent-50);
  }
  .range-wrap input[type="range"]::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--moba-c-accent);
    border: 2px solid var(--moba-c-knob-line);
  }
  .range-val {
    font-size: 12.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--moba-c-text-info);
    min-width: 42px;
    text-align: right;
  }
  .step-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 1px solid var(--moba-c-line-26);
    background: var(--moba-c-button-bg-65);
    color: var(--moba-c-text-soft);
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }
  .key-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: flex-end;
  }
  .key-pill {
    min-height: 34px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid var(--moba-c-line-34);
    background: var(--moba-c-button-bg-72);
    color: var(--moba-c-control-text);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .key-pill.listening {
    border-color: var(--moba-c-warning);
    background: var(--moba-c-warning-fill);
    color: var(--moba-c-warning-text);
  }
  .status-note {
    font-size: 12px;
    color: var(--moba-c-text-label);
    min-height: 16px;
  }
  .placeholder-card {
    padding: 20px;
    border-radius: 12px;
    background: var(--moba-c-well-55);
    border: 1px dashed var(--moba-c-line-25);
    color: var(--moba-c-text-muted);
    font-size: 13px;
    line-height: 1.5;
  }
  @media (max-width: 640px) {
    .hub-body {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }
    .settings-rail {
      flex-direction: row;
      border-right: none;
      border-bottom: 1px solid var(--moba-c-line-14);
      overflow-x: auto;
      padding: 8px 10px;
    }
    .rail-tab {
      min-height: 38px;
      padding: 0 12px;
      white-space: nowrap;
    }
    .setting-row {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }
    .sys-actions {
      grid-template-columns: 1fr;
    }
  }
` + HUB_PHONE_CSS;

export function mountSettingsHub({ api, listen, components }) {
  const existing = document.getElementById("moba-settings-hub");
  if (existing) existing.remove();

  const host = document.createElement("div");
  host.id = "moba-settings-hub";
  const sr = host.attachShadow({ mode: "open" });

  let activeTab = "system";
  let openState = false;
  let internalEscapeAction = false;
  let releaseInput = null;
  let rebindDir = null;
  const tabHooks = new Map();

  sr.innerHTML = `
    <style>${HUB_CSS}</style>
    <div class="hub-panel" role="dialog" aria-modal="true" aria-label="Settings Hub">
      <div class="hub-header">
        <div class="hub-title-wrap">
          <svg class="hub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.09a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          <div>
            <div class="hub-title">Settings Hub</div>
            <div class="hub-subtitle">Unified Game Options, Graphics, Audio, Scale &amp; Controls</div>
          </div>
        </div>
        <button type="button" class="hub-close" aria-label="Close Settings Hub">✕</button>
      </div>
      <div class="hub-body">
        <nav class="settings-rail" aria-label="Settings sections">
          ${SETTINGS_TABS.map(
            (t) => `<button type="button" class="rail-tab${t.id === "system" ? " active" : ""}" data-stab="${t.id}"><span>${escapeHtml(t.label)}</span></button>`,
          ).join("")}
        </nav>
        <div class="settings-content">
          <div class="tab-pane active" data-spane="system"></div>
          <div class="tab-pane" data-spane="graphics">
            <div class="setting-section-title">Graphics</div>
            <div class="placeholder-card">Graphics settings will be integrated here in the Graphics &amp; Audio slice.</div>
          </div>
          <div class="tab-pane" data-spane="audio">
            <div class="setting-section-title">Audio</div>
            <div class="placeholder-card">Audio volume &amp; mute settings will be integrated here in the Graphics &amp; Audio slice.</div>
          </div>
          <div class="tab-pane" data-spane="game"></div>
          <div class="tab-pane" data-spane="display"></div>
          <div class="tab-pane" data-spane="controls"></div>
          <div class="tab-pane" data-spane="shortcuts">
            <div class="setting-section-title">Shortcuts</div>
            <div class="placeholder-card">Keyboard &amp; gamepad shortcut bindings will be integrated here in the Graphics &amp; Audio slice.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(host);
  api.cleanup(() => {
    releaseInput?.();
    releaseInput = null;
    host.remove();
  });

  // --- Helpers for bridging native Escape, mobile-ui, wasd-movement, ui-scale ---
  const getEscapeComp = () => components?.get("Escape") || null;
  const isEscapeVisible = () => {
    const comp = getEscapeComp();
    return Boolean(comp?.host && comp.host.style.display !== "none" && comp.host.isConnected);
  };

  const triggerEscapeButton = (selector) => {
    const clickIfPresent = () => {
      const btn = getEscapeComp()?.root?.querySelector(selector);
      if (!btn) return false;
      btn.click();
      return true;
    };
    if (clickIfPresent()) return;
    internalEscapeAction = true;
    api.actions?.perform?.("menu");
    let attempts = 0;
    const poll = setInterval(() => {
      attempts += 1;
      if (clickIfPresent() || attempts > 20) {
        clearInterval(poll);
        internalEscapeAction = false;
      }
    }, 30);
  };

  // --- Render System Tab ---
  const systemPane = sr.querySelector('[data-spane="system"]');
  const renderSystem = () => {
    const escRoot = getEscapeComp()?.root;
    const canResurrect = Boolean(
      escRoot?.querySelector(".resurection") &&
      getComputedStyle(escRoot.querySelector(".resurection")).display !== "none",
    );
    const canSavePoint = Boolean(
      escRoot?.querySelector(".savepoint") &&
      getComputedStyle(escRoot.querySelector(".savepoint")).display !== "none",
    );

    systemPane.innerHTML = `
      <div class="setting-section-title">Session</div>
      <div class="sys-actions">
        <button type="button" class="btn-fantasy primary" data-sys="return">Return to Game</button>
        <button type="button" class="btn-fantasy" data-sys="charselect">Character Selection</button>
        ${canResurrect ? `<button type="button" class="btn-fantasy" data-sys="resurrect">Resurrect</button>` : ""}
        ${canSavePoint ? `<button type="button" class="btn-fantasy" data-sys="savepoint">Return to Save Point</button>` : ""}
      </div>
      <div class="setting-section-title" style="margin-top:8px;">Account</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Log Out</div>
          <div class="s-desc">Disconnect and return to the login screen</div>
        </div>
        <button type="button" class="btn-fantasy danger" data-sys="logout-ask">Log Out</button>
      </div>
      <div class="confirm-box" data-sys="logout-confirm">
        <span style="font-size:13px;font-weight:600;color:var(--moba-c-danger-text);">Confirm log out to login screen?</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-fantasy sm" data-sys="logout-cancel">Cancel</button>
          <button type="button" class="btn-fantasy danger sm" data-sys="logout-yes">Yes, Log Out</button>
        </div>
      </div>
    `;
  };
  renderSystem();

  systemPane.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sys]");
    if (!btn) return;
    const act = btn.dataset.sys;
    if (act === "return") {
      close();
    } else if (act === "charselect") {
      close({ skipEscapeCancel: true });
      triggerEscapeButton(".charselect");
    } else if (act === "resurrect") {
      close({ skipEscapeCancel: true });
      triggerEscapeButton(".resurection");
    } else if (act === "savepoint") {
      close({ skipEscapeCancel: true });
      triggerEscapeButton(".savepoint");
    } else if (act === "logout-ask") {
      systemPane.querySelector('[data-sys="logout-confirm"]')?.classList.add("show");
    } else if (act === "logout-cancel") {
      systemPane.querySelector('[data-sys="logout-confirm"]')?.classList.remove("show");
    } else if (act === "logout-yes") {
      close({ skipEscapeCancel: true });
      triggerEscapeButton(".exit");
    }
  });

  // --- Display & Scale Tab ---
  const displayPane = sr.querySelector('[data-spane="display"]');
  const getMobileSr = () => document.getElementById("ragnarok-mobile")?.shadowRoot || null;

  const readLayoutState = () => {
    const mSr = getMobileSr();
    const modeEl = mSr?.querySelector("#layoutMode");
    const scaleEl = mSr?.querySelector("#uiScale");
    if (modeEl && scaleEl) {
      return normalizeLayoutPref({ mode: modeEl.value, scale: Number(scaleEl.value) });
    }
    return normalizeLayoutPref(readJsonPref("ragnarok:plugin:mobile-ui:layout", {}));
  };

  const writeLayoutMode = (mode) => {
    const mSr = getMobileSr();
    const modeEl = mSr?.querySelector("#layoutMode");
    if (modeEl) {
      modeEl.value = mode;
      modeEl.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      const cur = readLayoutState();
      writeJsonPref("ragnarok:plugin:mobile-ui:layout", { ...cur, mode });
    }
  };

  const writeControlScale = (scale) => {
    const mSr = getMobileSr();
    const scaleEl = mSr?.querySelector("#uiScale");
    if (scaleEl) {
      scaleEl.value = String(scale);
      scaleEl.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      const cur = readLayoutState();
      writeJsonPref("ragnarok:plugin:mobile-ui:layout", { ...cur, scale });
      document.documentElement.style.setProperty("--ro-ui-scale", String(scale));
    }
  };

  const readScaleState = () => {
    const saved = normalizeScalePref(readJsonPref("ragnarok:plugin:ui-scale:scale", null));
    const scaleApi = api.ui?.scale;
    if (scaleApi?.supported?.()) {
      const g = scaleApi.getGlobal?.();
      if (Number.isFinite(g)) saved.all = snapStep(g, 0.5, 3, 0.05);
      for (const w of SCALE_WINDOWS) {
        if (w.key === "*") continue;
        const val = scaleApi.get?.(w.key);
        if (Number.isFinite(val) && val !== 1) saved.windows[w.key] = snapStep(val, 0.5, 3, 0.05);
      }
    }
    return saved;
  };

  const applyScaleValue = (winKey, factor) => {
    const snapped = snapStep(factor, 0.5, 3, 0.05);
    const saved = readScaleState();
    const scaleApi = api.ui?.scale;
    if (winKey === "*") {
      saved.all = scaleApi?.setGlobal?.(snapped) ?? snapped;
    } else {
      const applied = scaleApi?.set?.(winKey, snapped) ?? snapped;
      if (applied === 1) delete saved.windows[winKey];
      else saved.windows[winKey] = applied;
    }
    writeJsonPref("ragnarok:plugin:ui-scale:scale", saved);
    return winKey === "*" ? saved.all : saved.windows[winKey] ?? 1;
  };

  const touchLabels = {};
  const touchRange = (key, format, label) => {
    const { min, max, step } = TOUCH_PREFS[key];
    const value = readTouchPref(api, key);
    touchLabels[key] = format;
    return `<div class="range-wrap">
          <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-touch-pref="${key}" aria-label="${label}" />
          <span class="range-val" data-touch-pref-val="${key}">${format(value)}</span>
        </div>`;
  };

  let initialLayoutMode = readLayoutState().mode;
  const renderDisplay = () => {
    const layout = readLayoutState();
    const uiScale = readScaleState();
    const glassBlur = readGlassBlurPref();
    const theme = activeTheme();
    const hudTheme = activeHudTheme();
    const needsReload = layout.mode !== initialLayoutMode;
    const npcNames = readNpcNamesPref(api);
    // The app installs what the names need only while it loads.
    const npcNamesNeedReload = npcNames && !window.roAgent;

    displayPane.innerHTML = `
      <div class="setting-section-title">Tablet Layout &amp; Control Size</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Phone / Tablet Layout</div>
          <div class="s-desc">Enable touch HUD &amp; MOBA overlay${needsReload ? " (reload to apply)" : ""}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="seg-group" role="group" aria-label="Phone layout">
            ${LAYOUT_MODES.map(
              (m) =>
                `<button type="button" class="seg-btn${layout.mode === m ? " active" : ""}" data-layout-mode="${m}">${m === "auto" ? "Auto" : m === "on" ? "On" : "Off"}</button>`,
            ).join("")}
          </div>
          ${needsReload ? `<button type="button" class="btn-fantasy primary sm" data-display-reload="1">Reload</button>` : ""}
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Control Size</div>
          <div class="s-desc">Scale HUD joystick and action buttons</div>
        </div>
        <div class="range-wrap">
          <input type="range" min="0.85" max="1.25" step="0.05" value="${layout.scale}" data-control-scale="1" aria-label="Control size" />
          <span class="range-val" data-control-scale-val="1">${Math.round(layout.scale * 100)}%</span>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Button Height</div>
          <div class="s-desc">Raise the attack and skill buttons to where your thumb rests</div>
        </div>
        ${touchRange("buttonLift", (v) => `+${v}px`, "Button height")}
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Camera Turn Speed</div>
          <div class="s-desc">How far the camera turns when you drag the screen</div>
        </div>
        ${touchRange("turnSpeed", (v) => `${Math.round(v * 100)}%`, "Camera turn speed")}
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">NPC Names</div>
          <div class="s-desc">Name popups over NPCs; tap one to talk${npcNamesNeedReload ? " (reload to apply)" : ""}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="seg-group" role="group" aria-label="NPC names">
            <button type="button" class="seg-btn${!npcNames ? " active" : ""}" data-npc-names="0">Off</button>
            <button type="button" class="seg-btn${npcNames ? " active" : ""}" data-npc-names="1">On</button>
          </div>
          ${npcNamesNeedReload ? `<button type="button" class="btn-fantasy primary sm" data-display-reload="1">Reload</button>` : ""}
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Theme</div>
          <div class="s-desc">Look of windows and menus</div>
        </div>
        <div class="seg-group" role="group" aria-label="Theme">
          <button type="button" class="seg-btn${theme === "light" ? " active" : ""}" aria-pressed="${theme === "light"}" data-theme-choice="light">Light</button>
          <button type="button" class="seg-btn${theme === "dark" ? " active" : ""}" aria-pressed="${theme === "dark"}" data-theme-choice="dark">Dark</button>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">HUD Theme</div>
          <div class="s-desc">Look of the controls over the game world</div>
        </div>
        <div class="seg-group" role="group" aria-label="HUD Theme">
          <button type="button" class="seg-btn${hudTheme === "light" ? " active" : ""}" aria-pressed="${hudTheme === "light"}" data-hud-theme-choice="light">Light</button>
          <button type="button" class="seg-btn${hudTheme === "dark" ? " active" : ""}" aria-pressed="${hudTheme === "dark"}" data-hud-theme-choice="dark">Dark</button>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Glass Blur (High GPU)</div>
          <div class="s-desc">Frosted blur behind HUD &amp; Dark windows (off recommended for tablet battery &amp; heat)</div>
        </div>
        <div class="seg-group" role="group" aria-label="Glass blur">
          <button type="button" class="seg-btn${!glassBlur ? " active" : ""}" data-glass-blur="0">Off</button>
          <button type="button" class="seg-btn${glassBlur ? " active" : ""}" data-glass-blur="1">On</button>
        </div>
      </div>

      <div class="setting-section-title" style="margin-top:6px;">UI Scale</div>
      ${SCALE_WINDOWS.map((w) => {
        const val = w.key === "*" ? uiScale.all : uiScale.windows[w.key] ?? 1;
        return `
          <div class="setting-row" data-scale-row="${escapeHtml(w.key)}">
            <div class="s-meta">
              <div class="s-label">${escapeHtml(w.label)}</div>
            </div>
            <div class="range-wrap">
              <button type="button" class="step-btn" data-scale-step="-0.1" aria-label="Smaller ${escapeHtml(w.label)}">−</button>
              <input type="range" min="0.5" max="2" step="0.05" value="${val}" data-scale-range="${escapeHtml(w.key)}" aria-label="${escapeHtml(w.label)} scale" />
              <button type="button" class="step-btn" data-scale-step="0.1" aria-label="Larger ${escapeHtml(w.label)}">+</button>
              <span class="range-val">${Math.round(val * 100)}%</span>
            </div>
          </div>
        `;
      }).join("")}
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="btn-fantasy sm" data-scale-reset="1">Reset UI Scale</button>
      </div>
    `;
  };
  renderDisplay();

  displayPane.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-layout-mode]");
    if (modeBtn) {
      writeLayoutMode(modeBtn.dataset.layoutMode);
      renderDisplay();
      return;
    }
    const themeBtn = e.target.closest("[data-theme-choice]");
    if (themeBtn) {
      chooseTheme(themeBtn.dataset.themeChoice);
      renderDisplay();
      return;
    }
    const hudThemeBtn = e.target.closest("[data-hud-theme-choice]");
    if (hudThemeBtn) {
      chooseHudTheme(hudThemeBtn.dataset.hudThemeChoice);
      renderDisplay();
      return;
    }
    const npcNamesBtn = e.target.closest("[data-npc-names]");
    if (npcNamesBtn) {
      writeNpcNamesPref(api, npcNamesBtn.dataset.npcNames === "1");
      renderDisplay();
      return;
    }
    const blurBtn = e.target.closest("[data-glass-blur]");
    if (blurBtn) {
      const enabled = blurBtn.dataset.glassBlur === "1";
      try {
        localStorage.setItem(GLASS_BLUR_STORAGE_KEY, enabled ? "1" : "0");
      } catch {}
      applyGlassBlurPref(enabled);
      renderDisplay();
      return;
    }
    if (e.target.closest("[data-display-reload]")) {
      const reloadBtn = getMobileSr()?.querySelector("#reload");
      if (reloadBtn) reloadBtn.click();
      else location.reload();
      return;
    }
    const stepBtn = e.target.closest("[data-scale-step]");
    if (stepBtn) {
      const row = stepBtn.closest("[data-scale-row]");
      const key = row?.dataset.scaleRow;
      const input = row?.querySelector("input[type='range']");
      if (key && input) {
        const next = applyScaleValue(key, Number(input.value) + Number(stepBtn.dataset.scaleStep));
        input.value = String(next);
        row.querySelector(".range-val").textContent = `${Math.round(next * 100)}%`;
      }
      return;
    }
    if (e.target.closest("[data-scale-reset]")) {
      const scaleApi = api.ui?.scale;
      scaleApi?.setGlobal?.(1);
      for (const w of SCALE_WINDOWS) {
        if (w.key !== "*") scaleApi?.set?.(w.key, 1);
      }
      writeJsonPref("ragnarok:plugin:ui-scale:scale", { all: 1, windows: {} });
      renderDisplay();
    }
  });

  displayPane.addEventListener("input", (e) => {
    const touchKey = e.target.dataset?.touchPref;
    if (touchKey) {
      const next = writeTouchPref(api, touchKey, e.target.value);
      const out = displayPane.querySelector(`[data-touch-pref-val="${touchKey}"]`);
      if (out) out.textContent = touchLabels[touchKey](next);
      return;
    }
    if (e.target.matches("[data-control-scale]")) {
      const val = snapStep(Number(e.target.value), 0.85, 1.25, 0.05);
      writeControlScale(val);
      const out = displayPane.querySelector("[data-control-scale-val]");
      if (out) out.textContent = `${Math.round(val * 100)}%`;
      return;
    }
    if (e.target.matches("[data-scale-range]")) {
      const row = e.target.closest("[data-scale-row]");
      const key = e.target.dataset.scaleRange;
      const next = applyScaleValue(key, Number(e.target.value));
      const out = row?.querySelector(".range-val");
      if (out) out.textContent = `${Math.round(next * 100)}%`;
    }
  });

  // --- Controls Tab ---
  const controlsPane = sr.querySelector('[data-spane="controls"]');
  const getControlsSr = () => document.getElementById("ragnarok-controls")?.shadowRoot || null;

  const readControlsState = () => {
    const cSr = getControlsSr();
    if (cSr && cSr.querySelector("#enabled")) {
      const bindings = { ...DEFAULT_CONTROLS.bindings };
      for (const dir of Object.keys(bindings)) {
        const txt = cSr.querySelector(`[data-direction="${dir}"]`)?.textContent || "";
        const code = txt.split(":")[1]?.trim();
        if (code) bindings[dir] = code;
      }
      return normalizeControlsPref({
        enabled: cSr.querySelector("#enabled").checked,
        arrows: cSr.querySelector("#arrows").checked,
        rotate: cSr.querySelector("#rotate").checked,
        attack: cSr.querySelector("#attack").checked,
        policy: cSr.querySelector("#policy")?.value,
        bindings,
      });
    }
    return normalizeControlsPref(readJsonPref("ragnarok:plugin:wasd-movement:controls", null));
  };

  const writeControlFlag = (key, val) => {
    const cSr = getControlsSr();
    const el = cSr?.querySelector(`#${key}`);
    if (el) {
      el.checked = val;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      const cur = readControlsState();
      cur[key] = val;
      writeJsonPref("ragnarok:plugin:wasd-movement:controls", cur);
    }
  };

  const writeControlPolicy = (policy) => {
    const cSr = getControlsSr();
    const el = cSr?.querySelector("#policy");
    if (el) {
      el.value = policy;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      const cur = readControlsState();
      cur.policy = policy;
      writeJsonPref("ragnarok:plugin:wasd-movement:controls", cur);
    }
  };

  let controlsNote = "";
  const renderControls = () => {
    const state = readControlsState();
    const toggleRows = [
      { key: "enabled", label: "Keyboard Movement (WASD)", desc: "Move character using keyboard directional keys" },
      { key: "arrows", label: "Arrow Keys Move", desc: "Allow arrow keys as directional movement" },
      { key: "rotate", label: "Q / E Camera Rotation", desc: "Turn camera left or right with Q and E" },
      { key: "attack", label: "Space Auto-Attack", desc: "Press Spacebar to attack the nearest monster" },
    ];

    controlsPane.innerHTML = `
      <div class="setting-section-title">Touch &amp; Movement</div>
      ${toggleRows
        .map(
          (r) => `
        <div class="setting-row">
          <div class="s-meta">
            <div class="s-label">${escapeHtml(r.label)}</div>
            <div class="s-desc">${escapeHtml(r.desc)}</div>
          </div>
          <button type="button" class="toggle-pill${state[r.key] ? " on" : ""}" role="switch" aria-checked="${state[r.key]}" data-ctrl-toggle="${r.key}" aria-label="${escapeHtml(r.label)}"></button>
        </div>
      `,
        )
        .join("")}
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Battle Shortcut Conflicts</div>
          <div class="s-desc">Choose priority when movement keys overlap hotkeys</div>
        </div>
        <div class="seg-group" role="group" aria-label="Shortcut conflict policy">
          <button type="button" class="seg-btn${state.policy === "movement" ? " active" : ""}" data-ctrl-policy="movement">Movement</button>
          <button type="button" class="seg-btn${state.policy === "shortcuts" ? " active" : ""}" data-ctrl-policy="shortcuts">Shortcuts</button>
        </div>
      </div>

      <div class="setting-section-title" style="margin-top:6px;">Keyboard Movement Bindings</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">WASD Fallback Keys</div>
          <div class="s-desc">Tap a key pill, then press any key to rebind</div>
        </div>
        <div class="key-grid">
          ${Object.entries(state.bindings)
            .map(
              ([dir, code]) =>
                `<button type="button" class="key-pill${rebindDir === dir ? " listening" : ""}" data-ctrl-bind="${dir}">${DIR_LABELS[dir]}: ${rebindDir === dir ? "Press key..." : escapeHtml(formatKeyCode(code))}</button>`,
            )
            .join("")}
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <span class="status-note">${escapeHtml(controlsNote)}</span>
        <button type="button" class="btn-fantasy sm" data-ctrl-reset="1">Restore Defaults</button>
      </div>
    `;
  };
  renderControls();

  controlsPane.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-ctrl-toggle]");
    if (toggleBtn) {
      const key = toggleBtn.dataset.ctrlToggle;
      const next = !toggleBtn.classList.contains("on");
      writeControlFlag(key, next);
      controlsNote = "";
      renderControls();
      return;
    }
    const policyBtn = e.target.closest("[data-ctrl-policy]");
    if (policyBtn) {
      writeControlPolicy(policyBtn.dataset.ctrlPolicy);
      controlsNote = "";
      renderControls();
      return;
    }
    const bindBtn = e.target.closest("[data-ctrl-bind]");
    if (bindBtn) {
      rebindDir = rebindDir === bindBtn.dataset.ctrlBind ? null : bindBtn.dataset.ctrlBind;
      controlsNote = rebindDir ? `Press a key for ${DIR_LABELS[rebindDir]} (Esc to cancel)` : "";
      renderControls();
      return;
    }
    if (e.target.closest("[data-ctrl-reset]")) {
      rebindDir = null;
      const resetBtn = getControlsSr()?.querySelector("#reset");
      if (resetBtn) resetBtn.click();
      else writeJsonPref("ragnarok:plugin:wasd-movement:controls", DEFAULT_CONTROLS);
      controlsNote = "Restored default controls.";
      renderControls();
    }
  });

  // --- Key Capture for Rebinding & Escape Close ---
  listen(
    window,
    "keydown",
    (e) => {
      if (!openState) return;
      if (rebindDir && activeTab === "controls") {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === "Escape") {
          rebindDir = null;
          controlsNote = "Rebind cancelled.";
          renderControls();
          return;
        }
        const cur = readControlsState();
        if (Object.entries(cur.bindings).some(([d, c]) => d !== rebindDir && c === e.code)) {
          controlsNote = `${formatKeyCode(e.code)} is already assigned to another direction.`;
          renderControls();
          return;
        }
        const cSr = getControlsSr();
        const dirBtn = cSr?.querySelector(`[data-direction="${rebindDir}"]`);
        const cDialog = cSr?.querySelector("dialog");
        if (dirBtn && cDialog) {
          dirBtn.click();
          cDialog.dispatchEvent(new KeyboardEvent("keydown", { code: e.code, bubbles: true, cancelable: true }));
        } else {
          cur.bindings[rebindDir] = e.code;
          writeJsonPref("ragnarok:plugin:wasd-movement:controls", cur);
        }
        controlsNote = `Bound ${DIR_LABELS[rebindDir]} to ${formatKeyCode(e.code)}.`;
        rebindDir = null;
        renderControls();
      }
    },
    { capture: true },
  );

  // --- Navigation & Modal Lifecycle ---
  const setTab = (tabId) => {
    const valid = SETTINGS_TABS.some((t) => t.id === tabId) ? tabId : "system";
    activeTab = valid;
    rebindDir = null;
    for (const btn of sr.querySelectorAll(".rail-tab")) {
      btn.classList.toggle("active", btn.dataset.stab === valid);
    }
    for (const pane of sr.querySelectorAll(".tab-pane")) {
      pane.classList.toggle("active", pane.dataset.spane === valid);
    }
    sync();
  };

  const sync = () => {
    if (activeTab === "system") renderSystem();
    else if (activeTab === "display") renderDisplay();
    else if (activeTab === "controls") renderControls();
    else tabHooks.get(activeTab)?.onSync?.();
  };

  const open = (tabId = "system") => {
    if (internalEscapeAction) return;
    if (!openState) {
      openState = true;
      host.setAttribute("data-open", "1");
      releaseInput = api.input?.suspend?.() || null;
    }
    setTab(tabId);
  };

  const close = ({ skipEscapeCancel = false } = {}) => {
    if (!openState) return;
    openState = false;
    rebindDir = null;
    host.removeAttribute("data-open");
    releaseInput?.();
    releaseInput = null;
    systemPane.querySelector('[data-sys="logout-confirm"]')?.classList.remove("show");
    if (!skipEscapeCancel && isEscapeVisible()) {
      getEscapeComp()?.root?.querySelector(".cancel")?.click();
    }
    for (const hook of tabHooks.values()) {
      hook.onClose?.();
    }
  };

  for (const evName of ["pointerdown", "mousedown", "touchstart", "click"]) {
    listen(host, evName, (e) => e.stopPropagation());
  }
  sr.querySelector(".hub-close").addEventListener("click", (e) => {
    e.stopPropagation();
    close();
  });
  host.addEventListener("click", (e) => {
    if (e.composedPath()[0] === host) close();
  });
  sr.querySelector(".settings-rail").addEventListener("click", (e) => {
    const tab = e.target.closest(".rail-tab");
    if (tab) setTab(tab.dataset.stab);
  });

  const registerTab = (tabId, hooks = {}) => {
    const pane = sr.querySelector(`[data-spane="${tabId}"]`);
    if (!pane) return false;
    tabHooks.set(tabId, hooks);
    hooks.render?.(pane);
    return true;
  };

  return {
    host,
    shadowRoot: sr,
    open,
    close,
    toggle: (tabId = "system") => (openState && activeTab === tabId ? close() : open(tabId)),
    isOpen: () => openState,
    getActiveTab: () => activeTab,
    setTab,
    sync,
    registerTab,
  };
}
