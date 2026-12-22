import { ICONS } from "./icons.js";
import { applyGlassBlurPref, applyHudTheme, applyTheme, buildWinLoginBackgroundCss } from "./theme.js";
import { createWindowStyler } from "./windows.js";
import { listenerOptions } from "./win-helpers.js";
import { arrangeWindows, createCharacterWindowFollower, createItemWindowFollower } from "./window-arrangement.js";
import { mountMobaHud } from "./hud.js";
import { mountCharSelectScreen } from "./char-select.js";
import { mountCharCreateScreen } from "./char-create.js";
import { mountSettingsHub } from "./win-settings.js";
import { registerSettingsTabs } from "./win-settings-tabs.js";
import { mountPreGameFullscreenButton } from "./fullscreen.js";
import { mountNpcNames } from "./npc-names.js";
import { ensureAppHook } from "./app-hook.js";
import { cacheViewportSize } from "./viewport-size.js";
import { mountShopSigns } from "./shop-signs.js";

function isMobileLayout() {
  let mode = "auto";
  try {
    const pref = JSON.parse(localStorage.getItem("ragnarok:plugin:mobile-ui:layout") || "{}");
    if (["auto", "on", "off"].includes(pref?.mode)) mode = pref.mode;
  } catch {}
  if (mode === "on") return true;
  if (mode === "off") return false;
  return (
    Math.min(screen.width, screen.height) <= 900 &&
    (navigator.maxTouchPoints > 0 || "ontouchstart" in window)
  );
}

// The client packs sprites into shared texture atlases ("spriteBatching"). On tablets, after leaving
// a map full of monsters, NPCs and players in town come out as pieces of that map's sprites, so draw
// each sprite from its own texture instead. The client reads the server entry before its global
// config, and picks the value up on the next map load.
function disableSpriteBatching() {
  const servers = window.ROConfig?.servers;
  if (!Array.isArray(servers)) return;
  for (const server of servers) server.spriteBatching = false;
}

export default function mobileMinimalUI(_params, api) {
  if (api?.version !== 1 || !isMobileLayout()) return;
  disableSpriteBatching();
  ensureAppHook();
  api.cleanup(cacheViewportSize());
  mountShopSigns({ api });
  const npcNames = mountNpcNames({ api });
  applyTheme();
  applyHudTheme();
  applyGlassBlurPref();

  const abort = new AbortController();
  const listen = (node, ev, fn, opts) =>
    node?.addEventListener(ev, fn, listenerOptions(opts, abort.signal));
  api.cleanup(() => abort.abort());

  const syncViewportVars = () => {
    const vv = window.visualViewport;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--ro-view-width", `${vv?.width || window.innerWidth}px`);
    rootStyle.setProperty("--ro-view-height", `${vv?.height || window.innerHeight}px`);
    rootStyle.setProperty("--ro-view-top", `${vv?.offsetTop || 0}px`);
    // How far the on-screen keyboard covers the bottom of the page: 0 whether the browser resizes the
    // page for it or lays it over the page, unlike --ro-keyboard-height, which a resize would count twice.
    const covered = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    rootStyle.setProperty("--moba-kb-covered", `${covered}px`);
  };
  syncViewportVars();
  listen(window, "resize", syncViewportVars, { passive: true });
  if (window.visualViewport) {
    listen(window.visualViewport, "resize", syncViewportVars, { passive: true });
    listen(window.visualViewport, "scroll", syncViewportVars, { passive: true });
  }

  // Re-enable RO official cursor (hidden unconditionally by mobile-ui's `.cursor{display:none!important}`)
  // whenever a mouse or stylus is used, while still hiding it during finger touch input.
  const cursorStyle = document.createElement("style");
  cursorStyle.dataset.mobaCursor = "true";
  cursorStyle.textContent = `
    body.custom-cursor:not(.ro-touch-input) .cursor:has(.cursor__sprite) {
      display: block !important;
      z-index: 2147483647 !important;
    }
    body.custom-cursor:not(:has(.cursor .cursor__sprite)) {
      --ro-game-cursor: off !important;
    }
    body.custom-cursor:not(:has(.cursor .cursor__sprite)),
    body.custom-cursor:not(:has(.cursor .cursor__sprite)) * {
      cursor: auto !important;
    }
  `;
  document.head.appendChild(cursorStyle);
  api.cleanup(() => cursorStyle.remove());

  const cutinStyle = document.createElement("style");
  cutinStyle.dataset.mobaCutin = "true";
  cutinStyle.textContent = `
    #cutin {
      position: fixed !important;
      max-width: min(440px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
      max-height: min(320px, calc(var(--ro-view-height, 100dvh) * 0.44)) !important;
      width: auto !important;
      height: auto !important;
      object-fit: contain !important;
      pointer-events: none !important;
      border-radius: 12px !important;
      box-shadow: 0 12px 32px var(--moba-c-drop-55) !important;
      z-index: 1500 !important;
    }
    #cutin[style*="top: 50%"] {
      top: calc(var(--ro-view-top, 0px) + 58%) !important;
      left: 50% !important;
      margin: 0 !important;
      transform: translate(-50%, -50%) !important;
    }
    #cutin[style*="bottom: 0px"][style*="left: 50%"] {
      bottom: calc(env(safe-area-inset-bottom) + 96px) !important;
      left: 50% !important;
      margin: 0 !important;
      transform: translateX(-50%) !important;
    }
  `;
  document.head.appendChild(cutinStyle);
  api.cleanup(() => cutinStyle.remove());

  const bgStyle = document.createElement("style");
  bgStyle.dataset.mobaBg = "true";
  bgStyle.textContent = buildWinLoginBackgroundCss();
  document.head.appendChild(bgStyle);
  api.cleanup(() => bgStyle.remove());

  const syncPointerCursor = (e) => {
    if (!document.body) return;
    if (e.pointerType === "mouse" || e.pointerType === "pen") {
      document.body.classList.remove("ro-touch-input");
    } else if (e.pointerType === "touch") {
      document.body.classList.add("ro-touch-input");
    }
  };
  listen(window, "pointermove", syncPointerCursor, { capture: true, passive: true });
  listen(window, "pointerdown", syncPointerCursor, { capture: true, passive: true });

  const components = new Map();
  let accountName = "";
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (/WinLogin/i.test(k)) {
        const parsed = JSON.parse(localStorage.getItem(k) || "{}");
        if (typeof parsed?.user_id === "string" && parsed.user_id.trim()) {
          accountName = parsed.user_id.trim();
          break;
        }
      }
    }
  } catch {}

  mountCharSelectScreen({
    api,
    getAccountName: () => accountName,
  });

  mountCharCreateScreen({
    api,
    getAccountName: () => accountName,
  });

  const settingsHub = mountSettingsHub({ api, listen, components });
  const settingsTabs = registerSettingsTabs({ api, settingsHub, listen, components });
  const styleComponent = createWindowStyler({
    api, listen, icons: ICONS, components, settingsHub, settingsTabs,
    holdForSlot: (entry) => syncHud?.holdForSlot(entry),
  });

  const PAIRED_OR_QUICK_RE =
    /^(Equipment|Inventory|Storage|Refine|Enchant|WinStats|ItemInfo|ItemCompare|Quest(?!Window)|QuestHelper|SkillList|WorldMap|PartyFriends|Guild|Achievement|CashShop|ChatBox|Escape|Trade|Rodex|CartItems)/i;
  const hostObservers = new Map();
  let windowSyncRaf = 0;
  let syncHud = null;

  const followCharacterWindow = createCharacterWindowFollower(components, api.actions.perform);
  const followItemWindow = createItemWindowFollower(components, api.actions.perform);
  let followRetry = 0;

  const runWindowSync = () => {
    windowSyncRaf = 0;
    clearTimeout(followRetry);
    // The client refuses window actions while it is frozen, so try again shortly.
    const itemFollowed = followItemWindow();
    const characterFollowed = followCharacterWindow();
    if (!itemFollowed || !characterFollowed) followRetry = setTimeout(scheduleWindowSync, 180);
    arrangeWindows(components);
    syncHud?.syncWindowStates?.();
  };

  const scheduleWindowSync = () => {
    if (windowSyncRaf) return;
    windowSyncRaf = requestAnimationFrame(runWindowSync);
  };
  api.cleanup(() => {
    if (windowSyncRaf) cancelAnimationFrame(windowSyncRaf);
    clearTimeout(followRetry);
    for (const obs of hostObservers.values()) obs.disconnect();
    hostObservers.clear();
  });

  const observeComponentVisibility = (comp) => {
    if (!comp?.name || !comp?.host || !PAIRED_OR_QUICK_RE.test(comp.name)) return;
    hostObservers.get(comp.name)?.disconnect();
    const obs = new MutationObserver(scheduleWindowSync);
    obs.observe(comp.host, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    if (/^WinStats/.test(comp.name)) {
      const inner = comp.root?.querySelector("#WinStats");
      if (inner) obs.observe(inner, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    } else if (/^QuestHelper/.test(comp.name)) {
      const info = comp.root?.querySelector("#QuestInfo");
      const rootEl = comp.root?.querySelector(".ui-component-root");
      if (info) obs.observe(info, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
      if (rootEl) obs.observe(rootEl, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    }
    hostObservers.set(comp.name, obs);
  };

  const offAppend = api.on(
    "ui:append",
    (comp) => {
      if (!comp?.name) return;
      components.set(comp.name, comp);
      if (/^WinLogin/i.test(comp.name) && comp.root) {
        const userInput = comp.root.querySelector("input.user, input[type=text]");
        const syncUser = () => {
          const val = (userInput?.value || "").trim();
          if (val) accountName = val;
        };
        syncUser();
        listen(userInput, "input", syncUser, { passive: true });
        listen(userInput, "change", syncUser, { passive: true });
      }
      styleComponent(comp);
      observeComponentVisibility(comp);
      scheduleWindowSync();
    },
    { replay: true },
  );
  const offRemove = api.on("ui:remove", (comp) => {
    if (comp?.name) {
      components.delete(comp.name);
      hostObservers.get(comp.name)?.disconnect();
      hostObservers.delete(comp.name);
    }
    if (comp?.name === "Escape" && settingsHub.isOpen() && settingsHub.getActiveTab() === "system") {
      settingsHub.close({ skipEscapeCancel: true });
    }
    scheduleWindowSync();
  });
  api.cleanup(() => {
    offAppend();
    offRemove();
  });

  // Intercept standalone ui-scale window if opened by ui-scale mod
  let observedUiScaleWin = null;
  let uiScaleStyleObs = null;
  const syncUiScaleIntercept = () => {
    const uiScaleWin = document.getElementById("ui-scale");
    if (uiScaleWin && uiScaleWin !== observedUiScaleWin) {
      observedUiScaleWin = uiScaleWin;
      uiScaleStyleObs?.disconnect();
      uiScaleStyleObs = new MutationObserver(() => {
        if (uiScaleWin.style.display !== "none") {
          uiScaleWin.style.display = "none";
          settingsHub.open("display");
        }
      });
      uiScaleStyleObs.observe(uiScaleWin, { attributes: true, attributeFilter: ["style"] });
    }
    if (uiScaleWin && uiScaleWin.style.display !== "none") {
      uiScaleWin.style.display = "none";
      settingsHub.open("display");
    }
  };
  const uiScaleObs = new MutationObserver(syncUiScaleIntercept);
  if (document.body) {
    uiScaleObs.observe(document.body, { childList: true });
    syncUiScaleIntercept();
  }
  api.cleanup(() => {
    uiScaleObs.disconnect();
    uiScaleStyleObs?.disconnect();
  });

  const preGameFs = mountPreGameFullscreenButton({ listen });
  api.cleanup(() => preGameFs.destroy());

  syncHud = mountMobaHud({
    api,
    listen,
    components,
    icons: ICONS,
    settingsHub,
    tapNpcName: npcNames.tapAt,
    onVisibilityChange: (hudVisible) => preGameFs.setSuppressed(hudVisible),
  });
  const timer = setInterval(syncHud, 180);
  api.cleanup(() => clearInterval(timer));
  syncHud();
  scheduleWindowSync();
}
