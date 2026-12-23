import { openCharacterWindow } from "./window-arrangement.js";
import { phoneOnly } from "./phone-layout.js";

// Menu Drawer: top-right 3-column icon+label tile grid anchored below the HUD Menu button.

const TILE_SVGS = {
  bank: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v8M10 10v8M14 10v8M19 10v8"/><path d="M3 21h18"/></svg>`,
  stats: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><rect x="6" y="12" width="3" height="5" rx="1"/><rect x="10.5" y="8" width="3" height="9" rx="1"/><rect x="15" y="4" width="3" height="13" rx="1"/></svg>`,
  worldmap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
  social: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  guild: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  emoticons: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
  achievements: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>`,
  chatroom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 11a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2a4 4 0 0 0 4 4h1v3l3-3h4a4 4 0 0 0 4-4z"/><path d="M17 7h2a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-1v3l-3-3h-1"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>`,
  "shortcut-slots": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
};

export const MENU_TILES = [
  { id: "stats", label: "Stats", action: "character" },
  { id: "worldmap", label: "World Map", action: "window", windowName: "WorldMap" },
  {
    id: "social",
    label: "Party & Friends",
    action: "window",
    windowName: "PartyFriends",
    basicSelector: ".friend, [data-ui='PartyFriends']",
    altKey: { key: "h", code: "KeyH", keyCode: 72 },
  },
  {
    id: "guild",
    label: "Guild",
    action: "shortcut-window",
    windowName: "Guild",
    basicSelector: ".guild, [data-ui='Guild']",
    altKey: { key: "g", code: "KeyG", keyCode: 71 },
  },
  {
    id: "bank",
    label: "Bank",
    action: "shortcut-window",
    windowName: "Bank",
    basicSelector: "#bank, .bank",
  },
  { id: "chat", label: "Chat", action: "chat" },
  {
    id: "emoticons",
    label: "Emoticons",
    action: "shortcut-window",
    windowName: "Emoticons",
    basicSelector: ".emotion, .emoticon, [data-ui='Emoticons']",
    altKey: { key: "l", code: "KeyL", keyCode: 76 },
  },
  {
    id: "achievements",
    label: "Achievements",
    action: "shortcut-window",
    windowName: "Achievement",
    basicSelector: ".achieve, .achievement, [data-ui='Achievement']",
    altKey: { key: "k", code: "KeyK", keyCode: 75 },
  },
  {
    id: "chatroom",
    label: "Chat Room",
    action: "shortcut-window",
    windowName: "ChatRoomCreate",
    basicSelector: ".chat, .chatroom, [data-ui='ChatRoomCreate']",
    altKey: { key: "c", code: "KeyC", keyCode: 67 },
  },
  { id: "shortcut-slots", label: "Shortcut Slots", action: "shortcut-slots" },
  { id: "target", label: "Target", action: "target" },
  {
    id: "settings",
    label: "Settings Hub (Graphics, Audio, Controls, Exit)",
    action: "menu",
    highlight: true,
  },
];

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

export function triggerMenuTile(tile, { api, components, onChatOpen, onShortcutSlotsOpen, dispatchAltKey = defaultDispatchAltKey } = {}) {
  if (!tile) return false;
  if (tile.action === "shortcut-slots") {
    onShortcutSlotsOpen?.();
    return true;
  }
  if (tile.action === "chat") {
    const chat = components?.get("ChatBox");
    if (chat?.host) {
      chat.host.dataset.roChatOpen = "true";
      chat.root?.querySelector(".input-chatbox, .message.input-chatbox")?.focus?.();
    }
    onChatOpen?.();
    return true;
  }
  if (tile.action === "target") {
    return api?.actions?.perform?.("target") ?? false;
  }
  if (tile.action === "menu") {
    return api?.actions?.perform?.("menu") ?? false;
  }
  if (tile.action === "character" && api?.actions?.perform) {
    openCharacterWindow(components ?? new Map(), api.actions.perform);
    return true;
  }
  if (tile.action === "window" || tile.action === "shortcut-window") {
    const handled = api?.actions?.perform?.("window", { name: tile.windowName, open: true });
    if (handled) {
      if (tile.windowName === "PartyFriends" && tile.altKey && components) {
        const pf = [...components.values()].find((c) => /^PartyFriends/.test(c?.name || ""));
        const isShown = Boolean(pf?.host?.isConnected && pf.host.style.display !== "none");
        if (!isShown) {
          const basicComp = [...components.values()].find((c) => /^BasicInfo/.test(c?.name || ""));
          const btn = tile.basicSelector ? basicComp?.root?.querySelector?.(tile.basicSelector) : null;
          if (btn?.click) btn.click();
          else dispatchAltKey(tile.altKey);
        }
      }
      return true;
    }
    const basicComp = [...(components?.values?.() || [])].find((c) => /^BasicInfo/.test(c?.name || ""));
    const btn = tile.basicSelector ? basicComp?.root?.querySelector?.(tile.basicSelector) : null;
    if (btn?.click) {
      btn.click();
      return true;
    }
    if (tile.altKey) {
      dispatchAltKey(tile.altKey);
      return true;
    }
  }
  return false;
}

// Phone (822x370, down to 822x320): five tiles to a row and shorter ones, right under the HUD's top
// bar. The grid scrolls inside the drawer when the screen is still too short, so no tile is cut off.
const MENU_DRAWER_PHONE_CSS = phoneOnly(`
  .menu-drawer {
    top: calc(var(--ro-view-top, 0px) + env(safe-area-inset-top) + 54px);
    width: min(480px, calc(var(--ro-view-width, 100vw) - 24px));
    max-height: calc(var(--ro-view-height, 100dvh) - 62px);
    display: flex;
    flex-direction: column;
    border-radius: 12px;
  }
  .menu-drawer-header { padding: 5px 12px; flex: 0 0 auto; }
  .menu-drawer-title { font-size: 13px; }
  .menu-drawer-close { width: 28px; height: 28px; font-size: 13px; }
  .menu-grid {
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    padding: 10px;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
  .menu-tile { min-height: 56px; gap: 3px; padding: 6px 4px; border-radius: 10px; }
  .menu-tile .t-ico, .menu-tile .t-ico svg { width: 20px; height: 20px; }
  .menu-tile .t-lbl { font-size: 11px; }
  .menu-tile.highlight { grid-column: span 5; min-height: 44px; padding: 6px 12px; }
`);

export const MENU_DRAWER_CSS = `
  :host {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 5350;
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    color: var(--moba-c-text);
    user-select: none;
    -webkit-user-select: none;
  }
  .menu-drawer {
    position: fixed;
    top: calc(var(--ro-view-top, 0px) + env(safe-area-inset-top) + 68px);
    right: calc(env(safe-area-inset-right) + clamp(142px, 14.5vw, 170px));
    width: min(344px, calc(var(--ro-view-width, 100vw) - 24px));
    pointer-events: auto;
    border-radius: 16px;
    background:
      radial-gradient(circle at 50% 0%, var(--moba-c-accent-14), transparent 60%),
      linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96));
    border: 1.5px solid var(--moba-c-line-34);
    box-shadow: 0 22px 55px var(--moba-c-drop-78), 0 0 24px var(--moba-c-accent-12), inset 0 1px 0 var(--moba-c-glint-22);
    backdrop-filter: var(--moba-t-win-blur-lg, none);
    color: var(--moba-c-text);
    overflow: hidden;
  }
  .menu-drawer[hidden] { display: none !important; }
  .menu-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid var(--moba-c-line-16);
    background-color: var(--moba-c-drawer-titlebar-bg);
    background-image: var(--moba-t-titlebar-image, none);
  }
  .menu-drawer-title {
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: var(--moba-c-titlebar-text);
  }
  .menu-drawer-close {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 1px solid var(--moba-c-line-28);
    background: var(--moba-c-close-btn-bg-08);
    color: var(--moba-c-close-glyph);
    font-size: 14px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
  }
  .menu-drawer-close:active {
    background: var(--moba-c-accent-24);
    border-color: var(--moba-c-accent-line-100);
  }
  .menu-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 14px;
  }
  .menu-tile {
    min-height: 76px;
    border-radius: 12px;
    background: linear-gradient(180deg, var(--moba-c-tile-top), var(--moba-c-tile-bottom));
    border: 1px solid var(--moba-c-line-20);
    color: var(--moba-c-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 6px;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
    font-family: inherit;
  }
  .menu-tile:hover, .menu-tile:active {
    background: linear-gradient(180deg, var(--moba-c-accent-24), var(--moba-c-tile-hover-bottom));
    border-color: var(--moba-c-accent-line-100);
    transform: translateY(-1px);
  }
  .menu-tile .t-ico {
    width: 22px;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--moba-c-text-info);
  }
  .menu-tile .t-ico svg {
    width: 22px;
    height: 22px;
  }
  .menu-tile .t-lbl {
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    text-align: center;
  }
  .menu-tile.highlight {
    grid-column: span 3;
    min-height: 52px;
    flex-direction: row;
    gap: 10px;
    padding: 10px 14px;
    border-color: var(--moba-c-gold-line-48);
    background: linear-gradient(160deg, var(--moba-c-gold-fill-16), var(--moba-c-tile-gold-bottom));
  }
  .menu-tile.highlight .t-ico {
    color: var(--moba-c-gold-text);
  }
  .menu-tile.highlight:hover, .menu-tile.highlight:active {
    border-color: var(--moba-c-gold);
    background: linear-gradient(160deg, var(--moba-c-gold-fill-28), var(--moba-c-tile-gold-hover-bottom));
  }
` + MENU_DRAWER_PHONE_CSS;

export function createMenuDrawer({ api, components, menuBtn, listen, onChatOpen, onShortcutSlotsOpen }) {
  const host = document.createElement("div");
  host.id = "ro-moba-menu-drawer";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>${MENU_DRAWER_CSS}</style>
    <div id="moba-menu-drawer" class="menu-drawer" hidden role="dialog" aria-label="Menu Drawer">
      <div class="menu-drawer-header">
        <span class="menu-drawer-title">Menu</span>
        <button type="button" class="menu-drawer-close" aria-label="Close menu">✕</button>
      </div>
      <div class="menu-grid">
        ${MENU_TILES.map(
          (tile) => `
          <button type="button" class="menu-tile${tile.highlight ? " highlight" : ""}" data-tile-id="${tile.id}">
            <span class="t-ico">${TILE_SVGS[tile.id] || ""}</span>
            <span class="t-lbl">${tile.label}</span>
          </button>`
        ).join("")}
      </div>
    </div>
  `;
  document.body.appendChild(host);
  api?.cleanup?.(() => host.remove());

  const drawer = root.querySelector("#moba-menu-drawer");

  const setOpen = (next) => {
    const open = Boolean(next);
    drawer.hidden = !open;
    menuBtn?.classList.toggle("active", open);
    menuBtn?.setAttribute("aria-expanded", String(open));
  };

  const close = () => setOpen(false);
  const open = () => setOpen(true);
  const toggle = () => setOpen(drawer.hidden);
  const isOpen = () => !drawer.hidden;

  listen(drawer, "pointerdown", (e) => e.stopPropagation());
  listen(drawer, "mousedown", (e) => e.stopPropagation());
  listen(drawer.querySelector(".menu-drawer-close"), "click", (e) => {
    e.stopPropagation();
    close();
  });

  for (const btn of drawer.querySelectorAll(".menu-tile")) {
    listen(btn, "click", () => {
      const tile = MENU_TILES.find((t) => t.id === btn.dataset.tileId);
      close();
      triggerMenuTile(tile, { api, components, onChatOpen, onShortcutSlotsOpen });
    });
  }

  listen(
    document,
    "pointerdown",
    (e) => {
      if (drawer.hidden) return;
      const path = e.composedPath?.() || [];
      if (path.includes(drawer) || (menuBtn && path.includes(menuBtn))) return;
      close();
    },
    { capture: true, passive: true }
  );

  return { host, drawer, open, close, toggle, isOpen };
}
