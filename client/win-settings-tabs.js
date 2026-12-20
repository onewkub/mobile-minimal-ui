// Graphics, Audio, and Shortcuts tabs for the Unified Tablet Settings Hub (Ticket #15)
// Bridges native roBrowser GraphicsOption, SoundOption, and ShortCutOption components.

import { escapeHtml } from "./win-helpers.js";
import { AURA_OPTIONS, GAME_TOGGLE_SECTIONS, auraCommand, readAura, readToggle, runSlashCommand } from "./game-commands.js";
import { readPerfPref, writePerfPref } from "./perf-readout.js";

export const DEFAULT_GRAPHICS_STATE = Object.freeze({
  details: 100,
  fpslimit: "-1",
  fps: false,
  cursor: false,
  footprintmine: false,
  pixelPerfect: false,
  bloom: false,
  bloomIntensity: 0.5,
  smoothlight: "1",
  blur: false,
  casEnabled: false,
  fxaaEnabled: false,
  vibranceEnabled: false,
  cartoonEnabled: false,
  performanceMode: false,
  viewArea: 14,
  occluderFade: "off",
  occluderFadeOpacity: 0.25,
});

export const DEFAULT_AUDIO_STATE = Object.freeze({
  bgm: 50,
  bgmEnabled: true,
  sfx: 50,
  sfxEnabled: true,
});

export const SHORTCUT_SUBTABS = Object.freeze([
  { id: "skill", label: "Skill", selector: ".content.t_skillbar" },
  { id: "ui", label: "UI", selector: ".content.t_ui" },
  { id: "game", label: "Game", selector: ".content.t_macro" },
]);

const GRAPHICS_CONTROL_MAP = Object.freeze({
  details: { sel: ".details", type: "number" },
  fpslimit: { sel: ".fpslimit", type: "string" },
  fps: { sel: ".fps", type: "boolean" },
  cursor: { sel: ".cursor-option", type: "boolean" },
  footprintmine: { sel: ".footprintmine", type: "boolean" },
  pixelPerfect: { sel: ".pixel-perfect", type: "boolean" },
  bloom: { sel: ".bloom", type: "boolean" },
  bloomIntensity: { sel: ".bloom-intensity", type: "number" },
  smoothlight: { sel: ".smoothlight", type: "string" },
  blur: { sel: ".blur", type: "boolean" },
  casEnabled: { sel: ".casEnabled", type: "boolean" },
  fxaaEnabled: { sel: ".fxaaEnabled", type: "boolean" },
  vibranceEnabled: { sel: ".vibranceEnabled", type: "boolean" },
  cartoonEnabled: { sel: ".cartoonEnabled", type: "boolean" },
  performanceMode: { sel: ".performanceMode", type: "boolean" },
  viewArea: { sel: ".view-area", type: "number" },
  occluderFade: { sel: ".occluderFade", type: "string" },
  occluderFadeOpacity: { sel: ".occluderFadeOpacity", type: "number" },
});

const AUDIO_CONTROL_MAP = Object.freeze({
  bgm: { sel: ".bgm", type: "number" },
  bgmEnabled: { sel: ".bgm_state", type: "boolean" },
  sfx: { sel: ".sound", type: "number" },
  sfxEnabled: { sel: ".sound_state", type: "boolean" },
});

function readControlMap(root, controlMap, defaults) {
  const out = { ...defaults };
  if (!root) return out;
  for (const [key, spec] of Object.entries(controlMap)) {
    const el = root.querySelector(spec.sel);
    if (!el) continue;
    if (spec.type === "boolean") {
      out[key] = Boolean(el.checked);
    } else if (spec.type === "number") {
      const n = Number(el.value);
      if (Number.isFinite(n)) out[key] = n;
    } else {
      out[key] = String(el.value ?? defaults[key]);
    }
  }
  return out;
}

function applyControlMap(root, controlMap, key, value) {
  const spec = controlMap[key];
  if (!root || !spec) return false;
  const el = root.querySelector(spec.sel);
  if (!el) return false;
  if (spec.type === "boolean") {
    el.checked = Boolean(value);
  } else {
    el.value = String(value);
  }
  const EventCtor = typeof Event === "function" ? Event : null;
  if (EventCtor && typeof el.dispatchEvent === "function") {
    el.dispatchEvent(new EventCtor("change", { bubbles: true }));
  } else if (typeof el.dispatchEvent === "function") {
    el.dispatchEvent({ type: "change", bubbles: true });
  }
  return true;
}

export function readGraphicsState(root) {
  return readControlMap(root, GRAPHICS_CONTROL_MAP, DEFAULT_GRAPHICS_STATE);
}

export function applyGraphicsControl(root, key, value) {
  return applyControlMap(root, GRAPHICS_CONTROL_MAP, key, value);
}

export function readAudioState(root) {
  return readControlMap(root, AUDIO_CONTROL_MAP, DEFAULT_AUDIO_STATE);
}

export function applyAudioControl(root, key, value) {
  return applyControlMap(root, AUDIO_CONTROL_MAP, key, value);
}

export function extractShortcutGroups(root) {
  const groups = { skill: [], ui: [], game: [] };
  if (!root) return groups;

  for (const sub of SHORTCUT_SUBTABS) {
    const container = root.querySelector(sub.selector);
    if (!container) continue;
    const rows = container.querySelectorAll("tr");
    for (const row of rows) {
      const cells = Array.from(row.querySelectorAll("td"));
      for (let i = 0; i + 1 < cells.length; i += 2) {
        const labelCell = cells[i];
        const keyCell = cells[i + 1];
        const button = keyCell?.dataset?.button;
        if (!button) continue;
        const label = String(labelCell?.textContent ?? "").trim();
        const keyText = String(keyCell?.textContent ?? "").trim() || "N/A";
        const changed = Boolean(keyCell?.classList?.contains("changed"));
        groups[sub.id].push({ label, button, keyText, changed });
      }
    }
  }
  return groups;
}

const TABS_EXTRA_CSS = `
  .hub-select {
    min-height: 36px;
    padding: 0 12px;
    border-radius: 9px;
    border: 1px solid var(--moba-c-line-34);
    background: var(--moba-c-well-92);
    color: var(--moba-c-text);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
  }
  .hub-select:focus {
    border-color: var(--moba-c-accent-78);
  }
  .inline-controls {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .action-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 4px;
  }
  .action-btns {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .shortcut-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .shortcut-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 46px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--moba-c-well-62);
    border: 1px solid var(--moba-c-line-14);
  }
  .shortcut-item .s-label {
    font-size: 13px;
    line-height: 1.25;
  }
  .key-pill.changed {
    border-color: var(--moba-c-accent-78);
    background: var(--moba-c-accent-deep-42);
    color: var(--moba-c-text-selected);
  }
  @media (max-width: 720px) {
    .shortcut-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export function registerSettingsTabs({ api, settingsHub, listen, components }) {
  if (!settingsHub?.registerTab || !settingsHub?.shadowRoot) return null;

  const sr = settingsHub.shadowRoot;
  if (!sr.querySelector('style[data-moba-settings-tabs="1"]')) {
    const style = document.createElement("style");
    style.setAttribute("data-moba-settings-tabs", "1");
    style.textContent = TABS_EXTRA_CSS;
    sr.appendChild(style);
  }

  let internalTrigger = false;
  let pendingEscapePoll = null;
  let shortcutSubTab = "skill";
  let listeningButton = null;
  let graphicsNote = "";
  let audioNote = "";
  let shortcutsNote = "";

  const ensureNativeComponent = (compName, escapeBtnSelector) => {
    const existing = components?.get(compName);
    if (existing?.root) return existing;

    const clickEscapeBtn = () => {
      const escBtn = components?.get("Escape")?.root?.querySelector(escapeBtnSelector);
      if (!escBtn) return false;
      internalTrigger = true;
      try {
        escBtn.click();
      } finally {
        queueMicrotask(() => {
          internalTrigger = false;
        });
      }
      return true;
    };

    if (clickEscapeBtn()) {
      return components?.get(compName) || null;
    }

    if (api?.actions?.perform && !pendingEscapePoll) {
      internalTrigger = true;
      api.actions.perform("menu");
      let attempts = 0;
      pendingEscapePoll = setInterval(() => {
        attempts += 1;
        if (clickEscapeBtn() || attempts > 20) {
          clearInterval(pendingEscapePoll);
          pendingEscapePoll = null;
          if (attempts > 20) internalTrigger = false;
        }
      }, 30);
    }
    return components?.get(compName) || null;
  };

  // --- Graphics Tab ---
  let graphicsPane = null;
  const renderGraphics = () => {
    if (!graphicsPane) return;
    const comp = ensureNativeComponent("GraphicsOption", ".graphics");
    const st = readGraphicsState(comp?.root || null);

    graphicsPane.innerHTML = `
      <div class="setting-section-title">Rendering</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Quality Details</div>
          <div class="s-desc">3D scene &amp; texture resolution scale</div>
        </div>
        <div class="range-wrap">
          <input type="range" min="25" max="100" step="5" value="${st.details}" data-gfx-range="details" aria-label="Quality Details" />
          <span class="range-val" data-gfx-val="details">${st.details}%</span>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Pixel Perfect Sprites</div>
          <div class="s-desc">Crisp nearest-neighbor character rendering</div>
        </div>
        <button type="button" class="toggle-pill${st.pixelPerfect ? " on" : ""}" role="switch" aria-checked="${st.pixelPerfect}" data-gfx-toggle="pixelPerfect" aria-label="Pixel Perfect Sprites"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Bloom &amp; Lighting</div>
          <div class="s-desc">Ambient glow and map lightmaps</div>
        </div>
        <div class="inline-controls">
          <select class="hub-select" data-gfx-select="smoothlight" aria-label="Map Lighting">
            <option value="1"${st.smoothlight === "1" ? " selected" : ""}>Smooth</option>
            <option value="2"${st.smoothlight === "2" ? " selected" : ""}>Smooth (gamma)</option>
            <option value="0"${st.smoothlight === "0" ? " selected" : ""}>Original (banded)</option>
          </select>
          <button type="button" class="toggle-pill${st.bloom ? " on" : ""}" role="switch" aria-checked="${st.bloom}" data-gfx-toggle="bloom" aria-label="Bloom"></button>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Bloom Intensity</div>
          <div class="s-desc">Strength of bright area glow</div>
        </div>
        <div class="range-wrap">
          <input type="range" min="0.1" max="3.0" step="0.05" value="${st.bloomIntensity}" data-gfx-range="bloomIntensity" aria-label="Bloom Intensity" />
          <span class="range-val" data-gfx-val="bloomIntensity">${st.bloomIntensity.toFixed(2)}</span>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">See-through Occluders</div>
          <div class="s-desc">Fade walls and trees blocking your character</div>
        </div>
        <select class="hub-select" data-gfx-select="occluderFade" aria-label="See-through Occluders">
          <option value="off"${st.occluderFade === "off" ? " selected" : ""}>Off</option>
          <option value="dither"${st.occluderFade === "dither" ? " selected" : ""}>Dither (fast)</option>
          <option value="alpha"${st.occluderFade === "alpha" ? " selected" : ""}>Alpha (smooth)</option>
        </select>
      </div>

      <div class="setting-section-title">Performance &amp; Post-Processing</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Performance Mode</div>
          <div class="s-desc">Cull distant objects and reduce post-processing</div>
        </div>
        <button type="button" class="toggle-pill${st.performanceMode ? " on" : ""}" role="switch" aria-checked="${st.performanceMode}" data-gfx-toggle="performanceMode" aria-label="Performance Mode"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">FPS &amp; Ping Readout</div>
          <div class="s-desc">Show both beside your HP/SP card</div>
        </div>
        <button type="button" class="toggle-pill${readPerfPref(api) ? " on" : ""}" role="switch" aria-checked="${readPerfPref(api)}" data-perf-toggle="1" aria-label="FPS and Ping Readout"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">FPS Limit</div>
          <div class="s-desc">Cap the frame rate</div>
        </div>
        <div class="inline-controls">
          <select class="hub-select" data-gfx-select="fpslimit" aria-label="FPS Limit">
            <option value="-1"${st.fpslimit === "-1" ? " selected" : ""}>Match display</option>
            <option value="30"${st.fpslimit === "30" ? " selected" : ""}>30 FPS</option>
            <option value="60"${st.fpslimit === "60" ? " selected" : ""}>60 FPS</option>
            <option value="90"${st.fpslimit === "90" ? " selected" : ""}>90 FPS</option>
            <option value="120"${st.fpslimit === "120" ? " selected" : ""}>120 FPS</option>
          </select>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Anti-Aliasing (FXAA)</div>
          <div class="s-desc">Smooth jagged 3D edges</div>
        </div>
        <button type="button" class="toggle-pill${st.fxaaEnabled ? " on" : ""}" role="switch" aria-checked="${st.fxaaEnabled}" data-gfx-toggle="fxaaEnabled" aria-label="FXAA"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Sharpening (CAS)</div>
          <div class="s-desc">Contrast Adaptive Sharpening</div>
        </div>
        <button type="button" class="toggle-pill${st.casEnabled ? " on" : ""}" role="switch" aria-checked="${st.casEnabled}" data-gfx-toggle="casEnabled" aria-label="CAS"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Vibrance</div>
          <div class="s-desc">Boost color saturation</div>
        </div>
        <button type="button" class="toggle-pill${st.vibranceEnabled ? " on" : ""}" role="switch" aria-checked="${st.vibranceEnabled}" data-gfx-toggle="vibranceEnabled" aria-label="Vibrance"></button>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Official Cursor &amp; Footprints</div>
          <div class="s-desc">Show RO cursor / hide other players' footprints</div>
        </div>
        <div class="inline-controls">
          <button type="button" class="btn-fantasy sm" data-gfx-toggle="cursor">${st.cursor ? "Cursor: RO" : "Cursor: OS"}</button>
          <button type="button" class="btn-fantasy sm" data-gfx-toggle="footprintmine">${st.footprintmine ? "Footprints: Mine" : "Footprints: All"}</button>
        </div>
      </div>
      <div class="action-row">
        <span class="status-note">${escapeHtml(graphicsNote)}</span>
        <div class="action-btns">
          <button type="button" class="btn-fantasy sm" data-gfx-reset="1">Reset to Default</button>
        </div>
      </div>
    `;
  };

  // --- Audio Tab ---
  let audioPane = null;
  const renderAudio = () => {
    if (!audioPane) return;
    const comp = ensureNativeComponent("SoundOption", ".sound");
    const st = readAudioState(comp?.root || null);

    audioPane.innerHTML = `
      <div class="setting-section-title">Volume &amp; Mute</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Background Music (BGM)</div>
          <div class="s-desc">${st.bgmEnabled ? "Music enabled" : "Muted"}</div>
        </div>
        <div class="inline-controls">
          <div class="range-wrap">
            <input type="range" min="0" max="100" step="1" value="${st.bgm}" data-audio-range="bgm" aria-label="BGM Volume" />
            <span class="range-val" data-audio-val="bgm">${st.bgm}%</span>
          </div>
          <button type="button" class="toggle-pill${st.bgmEnabled ? " on" : ""}" role="switch" aria-checked="${st.bgmEnabled}" data-audio-toggle="bgmEnabled" aria-label="Toggle BGM"></button>
        </div>
      </div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Sound Effects (SFX)</div>
          <div class="s-desc">${st.sfxEnabled ? "Effects enabled" : "Muted"}</div>
        </div>
        <div class="inline-controls">
          <div class="range-wrap">
            <input type="range" min="0" max="100" step="1" value="${st.sfx}" data-audio-range="sfx" aria-label="SFX Volume" />
            <span class="range-val" data-audio-val="sfx">${st.sfx}%</span>
          </div>
          <button type="button" class="toggle-pill${st.sfxEnabled ? " on" : ""}" role="switch" aria-checked="${st.sfxEnabled}" data-audio-toggle="sfxEnabled" aria-label="Toggle SFX"></button>
        </div>
      </div>
      <div class="status-note">${escapeHtml(audioNote)}</div>
    `;
  };

  // --- Game Tab ---
  let gamePane = null;
  let gameNote = "";
  const renderGame = () => {
    if (!gamePane) return;
    const aura = readAura();
    gamePane.innerHTML = `
      <div class="setting-section-title">Aura</div>
      <div class="setting-row">
        <div class="s-meta">
          <div class="s-label">Level Aura</div>
          <div class="s-desc">The glow around level 99 and 175 characters (/aura, /aura2)</div>
        </div>
        <div class="seg-group" role="group" aria-label="Level Aura">
          ${AURA_OPTIONS.map(
            (o) =>
              `<button type="button" class="seg-btn${aura === o.value ? " active" : ""}" aria-pressed="${aura === o.value}" data-game-aura="${o.value}">${o.label}</button>`,
          ).join("")}
        </div>
      </div>
      ${GAME_TOGGLE_SECTIONS.map(
        (section) => `
          <div class="setting-section-title">${escapeHtml(section.title)}</div>
          ${section.items
            .map((spec) => {
              const on = readToggle(spec);
              return `
                <div class="setting-row">
                  <div class="s-meta">
                    <div class="s-label">${escapeHtml(spec.label)}</div>
                    <div class="s-desc">${escapeHtml(spec.desc)} (/${spec.command})</div>
                  </div>
                  <button type="button" class="toggle-pill${on ? " on" : ""}" role="switch" aria-checked="${on}" data-game-command="${spec.command}" aria-label="${escapeHtml(spec.label)}"></button>
                </div>
              `;
            })
            .join("")}
        `,
      ).join("")}
      <div class="status-note" role="status">${escapeHtml(gameNote)}</div>
    `;
  };

  // --- Shortcuts Tab ---
  let shortcutsPane = null;
  const renderShortcuts = () => {
    if (!shortcutsPane) return;
    const comp = ensureNativeComponent("ShortCutOption", ".hotkey");
    const groups = extractShortcutGroups(comp?.root || null);
    const items = groups[shortcutSubTab] || [];

    shortcutsPane.innerHTML = `
      <div class="action-row" style="margin-top:0;">
        <div class="setting-section-title" style="margin-top:0;">Keyboard Shortcuts</div>
        <div class="seg-group" role="tablist" aria-label="Shortcut categories">
          ${SHORTCUT_SUBTABS.map(
            (t) =>
              `<button type="button" class="seg-btn${shortcutSubTab === t.id ? " active" : ""}" role="tab" aria-selected="${shortcutSubTab === t.id}" data-sc-sub="${t.id}">${escapeHtml(t.label)}</button>`,
          ).join("")}
        </div>
      </div>
      ${
        items.length
          ? `<div class="shortcut-grid">
              ${items
                .map((item) => {
                  const isListening = listeningButton === item.button;
                  const label = escapeHtml(item.label);
                  const btnText = isListening ? "Press key..." : escapeHtml(item.keyText);
                  return `
                    <div class="shortcut-item">
                      <span class="s-label">${label}</span>
                      <button type="button" class="key-pill${isListening ? " listening" : ""}${item.changed ? " changed" : ""}" data-sc-bind="${escapeHtml(item.button)}">${btnText}</button>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : `<div class="placeholder-card">Shortcut bindings are available once in-game.</div>`
      }
      <div class="action-row">
        <span class="status-note">${escapeHtml(shortcutsNote)}</span>
        <div class="action-btns">
          <button type="button" class="btn-fantasy sm" data-sc-action="reset">Reset</button>
          <button type="button" class="btn-fantasy sm" data-sc-action="cancel">Cancel</button>
          <button type="button" class="btn-fantasy sm primary" data-sc-action="apply">Apply</button>
        </div>
      </div>
    `;
  };

  // --- Event Wiring ---
  const closeNative = (compName) => {
    const comp = components?.get(compName);
    if (!comp?.root) return;
    comp.root.querySelector(".close")?.click();
  };

  settingsHub.registerTab("graphics", {
    render(pane) {
      graphicsPane = pane;
      listen(pane, "input", (e) => {
        const range = e.target.closest("[data-gfx-range]");
        if (!range) return;
        const key = range.dataset.gfxRange;
        const valEl = pane.querySelector(`[data-gfx-val="${key}"]`);
        if (valEl) {
          valEl.textContent = key === "details" ? `${range.value}%` : Number(range.value).toFixed(2);
        }
      });
      listen(pane, "change", (e) => {
        const comp = ensureNativeComponent("GraphicsOption", ".graphics");
        const range = e.target.closest("[data-gfx-range]");
        if (range) {
          applyGraphicsControl(comp?.root, range.dataset.gfxRange, Number(range.value));
          graphicsNote = "";
          return;
        }
        const sel = e.target.closest("[data-gfx-select]");
        if (sel) {
          applyGraphicsControl(comp?.root, sel.dataset.gfxSelect, sel.value);
          graphicsNote = "";
        }
      });
      listen(pane, "click", (e) => {
        const comp = ensureNativeComponent("GraphicsOption", ".graphics");
        const tog = e.target.closest("[data-gfx-toggle]");
        if (tog) {
          const key = tog.dataset.gfxToggle;
          const cur = readGraphicsState(comp?.root || null);
          applyGraphicsControl(comp?.root, key, !cur[key]);
          graphicsNote = "";
          renderGraphics();
          return;
        }
        if (e.target.closest("[data-perf-toggle]")) {
          writePerfPref(api, !readPerfPref(api));
          // The readout replaces the client's own FPS window.
          applyGraphicsControl(comp?.root, "fps", false);
          renderGraphics();
          return;
        }
        if (e.target.closest("[data-gfx-reset]")) {
          const resetBtn = comp?.root?.querySelector(".reset-button");
          if (resetBtn) resetBtn.click();
          graphicsNote = "Restored default graphics settings.";
          renderGraphics();
        }
      });
    },
    onSync: renderGraphics,
    onClose: () => closeNative("GraphicsOption"),
  });

  settingsHub.registerTab("audio", {
    render(pane) {
      audioPane = pane;
      listen(pane, "input", (e) => {
        const range = e.target.closest("[data-audio-range]");
        if (!range) return;
        const key = range.dataset.audioRange;
        const valEl = pane.querySelector(`[data-audio-val="${key}"]`);
        if (valEl) valEl.textContent = `${range.value}%`;
      });
      listen(pane, "change", (e) => {
        const range = e.target.closest("[data-audio-range]");
        if (!range) return;
        const comp = ensureNativeComponent("SoundOption", ".sound");
        applyAudioControl(comp?.root, range.dataset.audioRange, Number(range.value));
        audioNote = "";
      });
      listen(pane, "click", (e) => {
        const tog = e.target.closest("[data-audio-toggle]");
        if (!tog) return;
        const comp = ensureNativeComponent("SoundOption", ".sound");
        const key = tog.dataset.audioToggle;
        const cur = readAudioState(comp?.root || null);
        applyAudioControl(comp?.root, key, !cur[key]);
        audioNote = "";
        renderAudio();
      });
    },
    onSync: renderAudio,
    onClose: () => closeNative("SoundOption"),
  });

  settingsHub.registerTab("game", {
    render(pane) {
      gamePane = pane;
      listen(pane, "click", (e) => {
        const auraBtn = e.target.closest("[data-game-aura]");
        const toggle = e.target.closest("[data-game-command]");
        const command = auraBtn
          ? auraCommand(readAura(), Number(auraBtn.dataset.gameAura))
          : toggle?.dataset.gameCommand;
        if (!command) return;
        gameNote = runSlashCommand(components?.get("ChatBox"), command)
          ? ""
          : "The game did not take the command. Enter the world and close any NPC dialogue, then try again.";
        renderGame();
      });
    },
    onSync: () => {
      gameNote = "";
      renderGame();
    },
  });

  settingsHub.registerTab("shortcuts", {
    render(pane) {
      shortcutsPane = pane;
      listen(pane, "click", (e) => {
        const subBtn = e.target.closest("[data-sc-sub]");
        if (subBtn) {
          shortcutSubTab = subBtn.dataset.scSub;
          listeningButton = null;
          renderShortcuts();
          return;
        }
        const bindBtn = e.target.closest("[data-sc-bind]");
        if (bindBtn) {
          const btnId = bindBtn.dataset.scBind;
          const comp = ensureNativeComponent("ShortCutOption", ".hotkey");
          const cell = comp?.root?.querySelector(`td.customize[data-button="${btnId}"]`);
          if (cell) cell.click();
          listeningButton = btnId;
          shortcutsNote = "Press any key (Esc to clear), then click Apply.";
          renderShortcuts();
          return;
        }
        const actBtn = e.target.closest("[data-sc-action]");
        if (actBtn) {
          const comp = ensureNativeComponent("ShortCutOption", ".hotkey");
          const action = actBtn.dataset.scAction;
          listeningButton = null;
          if (action === "reset") {
            comp?.root?.querySelector(".button.reset")?.click();
            shortcutsNote = "Defaults staged. Click Apply to save.";
          } else if (action === "cancel") {
            comp?.root?.querySelector(".button.cancel")?.click();
            shortcutsNote = "Reverted unapplied shortcut changes.";
          } else if (action === "apply") {
            comp?.root?.querySelector(".button.ok")?.click();
            shortcutsNote = "Shortcut bindings saved.";
          }
          renderShortcuts();
        }
      });

      listen(window, "keydown", (e) => {
        if (!listeningButton || !settingsHub.isOpen() || settingsHub.getActiveTab() !== "shortcuts") return;
        if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
        const targetBtn = listeningButton;
        setTimeout(() => {
          listeningButton = null;
          shortcutsNote = `Updated ${targetBtn}. Click Apply to save.`;
          renderShortcuts();
        }, 0);
      });
    },
    onSync: renderShortcuts,
    onClose: () => {
      listeningButton = null;
      closeNative("ShortCutOption");
    },
  });

  return {
    isInternalTrigger: () => internalTrigger,
  };
}
