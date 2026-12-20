// Shared Fullscreen API helpers + pre-game floating fullscreen button (Login / CharSelect / CharCreate).

export const FS_ENTER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`;
export const FS_EXIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`;

export function getFullscreenElement(doc = typeof document !== "undefined" ? document : null) {
  if (!doc) return null;
  return doc.fullscreenElement || doc.webkitFullscreenElement || null;
}

export function canUseFullscreen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc) return false;
  const rootEl = doc.documentElement;
  const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true;
  return Boolean(enabled && (rootEl?.requestFullscreen || rootEl?.webkitRequestFullscreen));
}

export async function toggleFullscreen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc) return false;
  const rootEl = doc.documentElement;
  try {
    if (getFullscreenElement(doc)) {
      const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (!exit) return false;
      await exit.call(doc);
      return true;
    }
    const req = rootEl?.requestFullscreen || rootEl?.webkitRequestFullscreen;
    if (!req) return false;
    await req.call(rootEl, { navigationUI: "hide" });
    return true;
  } catch {
    // Ignore if browser/OS rejects fullscreen (e.g. missing user gesture or policy)
    return false;
  }
}

export function bindFullscreenButton(btn, listen, { doc = document } = {}) {
  if (!btn) return () => {};
  if (!canUseFullscreen(doc)) {
    btn.hidden = true;
    return () => {};
  }

  const sync = () => {
    const active = Boolean(getFullscreenElement(doc));
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.setAttribute("aria-label", active ? "Exit Fullscreen" : "Fullscreen");
    btn.title = active ? "Exit Fullscreen" : "Toggle Fullscreen";
    const ico = btn.querySelector(".q-float-ico");
    const lbl = btn.querySelector(".q-float-lbl");
    if (ico) ico.innerHTML = active ? FS_EXIT_SVG : FS_ENTER_SVG;
    if (lbl) lbl.textContent = active ? "Exit" : "Full";
  };

  sync();
  listen(btn, "click", () => {
    void toggleFullscreen(doc);
  });
  listen(doc, "fullscreenchange", sync);
  listen(doc, "webkitfullscreenchange", sync);
  return sync;
}

export function mountPreGameFullscreenButton({ listen }) {
  if (typeof document === "undefined" || !canUseFullscreen(document)) {
    return { host: null, setSuppressed() {}, destroy() {} };
  }

  const host = document.createElement("div");
  host.id = "moba-pregame-fullscreen";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        position: fixed;
        top: calc(env(safe-area-inset-top) + 12px);
        right: calc(env(safe-area-inset-right) + 14px);
        z-index: 2147483000;
        pointer-events: none;
        font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
      }
      :host([hidden]) {
        display: none;
      }
      .q-float {
        pointer-events: auto;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 4px 6px;
        border-radius: 12px;
        background: var(--moba-c-pregame-fs-frame);
        border: 1px solid var(--moba-c-pregame-fs-frame-line);
        color: var(--moba-c-text-strong);
        font-family: inherit;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 0.1s ease;
      }
      .q-float:active { transform: scale(0.93); }
      .q-float[hidden] { display: none; }
      .q-float-ico {
        width: clamp(32px, 3.8vw, 38px);
        height: clamp(32px, 3.8vw, 38px);
        border-radius: 11px;
        background: linear-gradient(180deg, var(--moba-c-pregame-backing-86), var(--moba-c-pregame-backing-76));
        border: 1.5px solid var(--moba-c-pregame-fs-line);
        backdrop-filter: var(--moba-t-win-blur-md, none);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px var(--moba-c-pregame-drop-36);
        transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
      }
      .q-float-ico svg {
        width: 18px;
        height: 18px;
        color: var(--moba-c-text);
        pointer-events: none;
      }
      .q-float-lbl {
        font-size: 10px;
        font-weight: 700;
        line-height: 1;
        color: var(--moba-c-text-strong);
        text-shadow: 0 1px 3px var(--moba-c-text-shadow-92), 0 0 5px var(--moba-c-text-shadow-65);
      }
      .q-float.active .q-float-ico {
        background: var(--moba-t-pregame-fs-active);
        border-color: var(--moba-c-pregame-selected-line);
        box-shadow: 0 0 0 2px var(--moba-c-pregame-ring-45), 0 6px 16px var(--moba-c-pregame-glow-42);
      }
      .q-float.active .q-float-ico svg { color: var(--moba-c-pregame-fs-active-ink); }
    </style>
    <button class="q-float" id="moba-pregame-fs-btn" aria-label="Fullscreen" aria-pressed="false" title="Toggle Fullscreen">
      <span class="q-float-ico">${FS_ENTER_SVG}</span>
      <span class="q-float-lbl">Full</span>
    </button>
  `;

  (document.body || document.documentElement).appendChild(host);
  const btn = shadow.querySelector("#moba-pregame-fs-btn");
  bindFullscreenButton(btn, listen);

  return {
    host,
    setSuppressed(suppressed) {
      host.hidden = Boolean(suppressed);
    },
    destroy() {
      host.remove();
    },
  };
}
