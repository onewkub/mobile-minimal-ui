// Theme of Windows and Pregame Screens, and the shared Window surface. Colors come from the
// tokens in theme-tokens.js; a literal color in a Window style is a bug in one of the Themes.
import { THEME_TOKENS } from "./theme-tokens.js";
import { HUD_TOKENS } from "./hud-tokens.js";
import { phoneOnly } from "./phone-layout.js";

export const THEME_STORAGE_KEY = "ragnarok:plugin:mobile-minimal-ui:theme";
export const THEMES = Object.freeze(["light", "dark"]);
export const DEFAULT_THEME = "light";

// The mod was called moba-minimal-ui before; a choice saved under that name still counts.
function readStored(key) {
  return localStorage.getItem(key) ?? localStorage.getItem(key.replace(":mobile-minimal-ui:", ":moba-minimal-ui:"));
}

function readChoice(key, fallback) {
  try {
    const stored = readStored(key);
    return THEMES.includes(stored) ? stored : fallback;
  } catch {
    return fallback;
  }
}

function saveChoice(key, theme) {
  if (!THEMES.includes(theme)) return;
  try {
    localStorage.setItem(key, theme);
  } catch {}
}

export function readThemePref() {
  return readChoice(THEME_STORAGE_KEY, DEFAULT_THEME);
}

export function saveThemePref(theme) {
  saveChoice(THEME_STORAGE_KEY, theme);
}

let appliedTheme = DEFAULT_THEME;
const themeListeners = new Set();

/** The Theme on screen now, which is also right when storage is blocked. */
export function activeTheme() {
  return appliedTheme;
}

/** For what CSS cannot repaint by itself. Returns the unsubscribe function. */
export function onThemeChange(listener) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

// Set on the document root, the tokens inherit into every shadow root, so open Windows repaint
// without being rebuilt.
export function applyTheme(theme = readThemePref()) {
  const rootStyle = document?.documentElement?.style;
  if (!rootStyle) return;
  appliedTheme = THEMES.includes(theme) ? theme : DEFAULT_THEME;
  for (const [name, value] of Object.entries(THEME_TOKENS[appliedTheme])) rootStyle.setProperty(name, value);
  for (const listener of themeListeners) listener(appliedTheme);
}

/** The player's choice: remembered on this device and shown at once. */
export function chooseTheme(theme) {
  saveThemePref(theme);
  applyTheme(theme);
}

// The HUD Theme is chosen apart from the Theme. It starts Dark, so an update never turns a
// player's HUD light by itself.
export const HUD_THEME_STORAGE_KEY = "ragnarok:plugin:mobile-minimal-ui:hud-theme";
export const DEFAULT_HUD_THEME = "dark";

export function readHudThemePref() {
  return readChoice(HUD_THEME_STORAGE_KEY, DEFAULT_HUD_THEME);
}

export function saveHudThemePref(theme) {
  saveChoice(HUD_THEME_STORAGE_KEY, theme);
}

let appliedHudTheme = DEFAULT_HUD_THEME;

/** The HUD Theme on screen now, which is also right when storage is blocked. */
export function activeHudTheme() {
  return appliedHudTheme;
}

export function applyHudTheme(theme = readHudThemePref()) {
  const rootStyle = document?.documentElement?.style;
  if (!rootStyle) return;
  appliedHudTheme = THEMES.includes(theme) ? theme : DEFAULT_HUD_THEME;
  for (const [name, value] of Object.entries(HUD_TOKENS[appliedHudTheme])) rootStyle.setProperty(name, value);
}

export function chooseHudTheme(theme) {
  saveHudThemePref(theme);
  applyHudTheme(theme);
}

export const GLASS_BLUR_STORAGE_KEY = "ragnarok:plugin:mobile-minimal-ui:glass-blur";

export function readGlassBlurPref() {
  try {
    return readStored(GLASS_BLUR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function applyGlassBlurPref(enabled = readGlassBlurPref()) {
  const rootStyle = document?.documentElement?.style;
  if (!rootStyle) return;
  if (enabled) {
    rootStyle.setProperty("--moba-blur-sm", "blur(6px)");
    rootStyle.setProperty("--moba-blur-md", "blur(10px)");
    rootStyle.setProperty("--moba-blur-lg", "blur(16px)");
  } else {
    rootStyle.setProperty("--moba-blur-sm", "none");
    rootStyle.setProperty("--moba-blur-md", "none");
    rootStyle.setProperty("--moba-blur-lg", "none");
  }
}

export const WIN_RE =
  /^(WinLogin|CharSelect|CharCreate|Inventory|Equipment|WinStats|SkillList|Quest(?!Window)|QuestHelper|NpcStore|VendingShop|Vending|CartItems|ShortCuts|Storage|CashShop|NpcBox|NpcMenu|Escape|GraphicsOption|SoundOption|ShortCutOption|WinPopup|WinPrompt|WinMSG|WinError|InputBox|SkillDescription|ItemInfo|ItemSelection|ItemCompare|PartyFriends|PartyHelper|Refine|EnchantGrade|Enchant|WorldMap|Rodex|ReadRodex|WriteRodex|RodexIcon|Trade|Bank|Guild(?:Companion)?|Achievement|ChatRoom(?:Create)?)/i;

export const MODAL_RE =
  /^Win(Popup|Prompt|MSG|Error|Wait)|^InputBox|^Escape|^ItemInfo|^ItemCompare/i;

export const COLOR_FIX_RE =
  /^(NpcBox|NpcMenu|Quest(?!Window)|QuestHelper|SkillDescription|ItemInfo|ItemCompare)/i;

export const HOLD_INFO_RE =
  /^(Inventory|Equipment|Storage|EnchantGrade|Enchant|NpcStore|VendingShop|Vending|CartItems|SkillList|CashShop)/i;

export function classifyWindow(name, { hasWinPopup = false } = {}) {
  const safeName = String(name || "");
  const isThemed = WIN_RE.test(safeName) || Boolean(hasWinPopup);
  const isLogin = /^WinLogin/i.test(safeName);
  const isAuth = /^CharSelect|^CharCreate/i.test(safeName);
  const isSecondaryDialog = /^(ShortCuts|VendingShop|VendingReport|Vending|CartItems)$/i.test(safeName);
  const isCenteredCard =
    /^CharCreate|^NpcStore|^NpcBox|^NpcMenu/i.test(safeName) || isSecondaryDialog;
  const isModalPopup = MODAL_RE.test(safeName) || Boolean(hasWinPopup);

  let splitKey = null;
  if (/^Equipment/.test(safeName)) splitKey = "equip";
  else if (/^Inventory/.test(safeName)) splitKey = "inv";
  else if (/^Storage/.test(safeName)) splitKey = "storage";
  else if (/^CashShop$/i.test(safeName)) splitKey = "cashshop";
  else if (/^Refine/.test(safeName)) splitKey = "refine";
  else if (/^EnchantGrade/.test(safeName)) splitKey = "grade";
  else if (/^Enchant$/.test(safeName)) splitKey = "enchant";
  else if (/^SkillList/.test(safeName)) splitKey = "skill";
  else if (/^WinStats/.test(safeName)) splitKey = "stats";
  else if (/^Quest(?!Window|Helper)/i.test(safeName)) splitKey = "quest";
  else if (/^QuestHelper/i.test(safeName)) splitKey = "questinfo";
  else if (/^PartyFriends/i.test(safeName)) splitKey = "partyfriends";
  else if (/^PartyHelper$/i.test(safeName)) splitKey = "partyhelper";
  else if (/^Guild(?:Companion)?$/i.test(safeName)) splitKey = "guild";
  else if (/^Achievement$/i.test(safeName)) splitKey = "achievement";
  else if (/^ChatRoomCreate$/i.test(safeName)) splitKey = "chatroom-create";
  else if (/^ChatRoom$/i.test(safeName)) splitKey = "chatroom";
  else if (/^Trade$/i.test(safeName)) splitKey = "trade";
  else if (/^Bank$/i.test(safeName)) splitKey = "bank";
  else if (/^NpcBox/i.test(safeName)) splitKey = "npcbox";
  else if (/^NpcMenu/i.test(safeName)) splitKey = "npcmenu";
  else if (/^NpcStore/i.test(safeName)) splitKey = "npcstore";
  else if (/^ItemInfo/i.test(safeName)) splitKey = "iteminfo";
  else if (/^ItemCompare/i.test(safeName)) splitKey = "itemcompare";
  else if (/^WorldMap/i.test(safeName)) splitKey = "worldmap";
  else if (/^ShortCuts$/i.test(safeName)) splitKey = "shortcuts";
  else if (/^VendingShop$/i.test(safeName)) splitKey = "vendingshop";
  else if (/^VendingReport$/i.test(safeName)) splitKey = "vendingreport";
  else if (/^Vending$/i.test(safeName)) splitKey = "vending";
  else if (/^CartItems$/i.test(safeName)) splitKey = "cartitems";
  else if (/^Rodex$/i.test(safeName)) splitKey = "rodex";
  else if (/^(ReadRodex|WriteRodex)$/i.test(safeName)) splitKey = "rodex-sub";
  else if (/^RodexIcon$/i.test(safeName)) splitKey = "rodex-icon";

  return {
    isThemed,
    isLogin,
    isAuth,
    isSecondaryDialog,
    isCenteredCard,
    isModalPopup,
    splitKey,
  };
}

// A phone is about half as high as the tablet, so every Window gives its height to content: it
// starts near the top, and the header, footer, close button and buttons take less. A Window that
// needs more room overrides this for itself with a more specific selector in its own file.
const PHONE_SURFACE_CSS = phoneOnly(`
    :host([data-moba-win="1"]) {
      top: calc(var(--ro-view-top, 0px) + 6px) !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
    }
    :host([data-moba-win="1"]) .titlebar {
      min-height: 30px !important;
    }
    :host([data-moba-win="1"]) .footer,
    :host([data-moba-win="1"]) .ro-mobile-toolbar {
      padding-top: 3px !important;
      padding-bottom: 3px !important;
    }
    :host([data-moba-win="1"]) .titlebar .close {
      width: 26px !important;
      min-width: 26px !important;
      max-width: 26px !important;
      height: 26px !important;
      min-height: 26px !important;
      max-height: 26px !important;
    }
    :host([data-moba-win="1"]) .titlebar .close::after {
      width: 14px;
      height: 14px;
    }
    :host([data-moba-win="1"]) .ro-mobile-button,
    :host([data-moba-win="1"]) ui-button[aria-label],
    :host([data-moba-win="1"]) button[data-mobile-label],
    :host([data-moba-win="1"]) .tabs button,
    :host([data-moba-win="1"]) .footer .btn {
      min-height: 28px !important;
      padding: 3px 8px !important;
    }
`);

export function buildWindowSurfaceCss(icons) {
  return `
    :host([data-moba-win="1"]) {
      top: calc(var(--ro-view-top, 0px) + clamp(54px, 11dvh, 112px)) !important;
      max-height: calc(var(--ro-view-height, 100dvh) - clamp(64px, 13dvh, 128px)) !important;
      border-radius: clamp(12px, 1.6vmin, 18px) !important;
      box-shadow: 0 22px 55px var(--moba-c-drop-78), 0 0 24px var(--moba-c-accent-12) !important;
      color: var(--moba-c-text) !important;
      touch-action: pan-x pan-y !important;
      overscroll-behavior: contain !important;
    }
    :host([data-moba-win="1"]) :is(.content, .middle, .panel, .scroll-host, .description, .quest-right-panel, .list, .container) {
      touch-action: pan-x pan-y !important;
      overscroll-behavior: contain !important;
      -webkit-overflow-scrolling: touch !important;
    }
    :host([data-moba-win="1"]) #win_popup,
    :host([data-moba-win="1"]) #win_msg,
    :host([data-moba-win="1"]) #win_prompt,
    :host([data-moba-win="1"]) #inputbox,
    :host([data-moba-win="1"]) #inputbox .border,
    :host([data-moba-win="1"]) #Storage,
    :host([data-moba-win="1"]) #CashShop,
    :host([data-moba-win="1"]) #NpcStore > div,
    :host([data-moba-win="1"]) #Escape,
    :host([data-moba-win="1"]) #WinLogin,
    :host([data-moba-win="1"]) #CharSelectV4,
    :host([data-moba-win="1"]) #charcreate_v4,
    :host([data-moba-win="1"]) #InventoryV3,
    :host([data-moba-win="1"]) #EquipmentV4,
    :host([data-moba-win="1"]) #WinStats,
    :host([data-moba-win="1"]) #SkillList,
    :host([data-moba-win="1"]) #SkillListV2,
    :host([data-moba-win="1"]) #Quest,
    :host([data-moba-win="1"]) #QuestInfo,
    :host([data-moba-win="1"]) #NpcBox,
    :host([data-moba-win="1"]) #NpcMenu,
    :host([data-moba-win="1"]) #SkillDescription,
    :host([data-moba-win="1"]) #ItemInfo,
    :host([data-moba-win="1"]) .ItemInfo,
    :host([data-moba-win="1"]) #ItemCompare,
    :host([data-moba-win="1"]) .ItemCompare,
    :host([data-moba-win="1"]) #PartyFriends,
    :host([data-moba-win="1"]) #Guild,
    :host([data-moba-win="1"]) #GuildCompanion,
    :host([data-moba-win="1"]) #ChatRoomCreate,
    :host([data-moba-win="1"]) #ChatRoom,
    :host([data-moba-win="1"]) #Refine,
    :host([data-moba-win="1"]) #WorldMap,
    :host([data-moba-win="1"]) #ShortCuts,
    :host([data-moba-win="1"]) #vendingshop,
    :host([data-moba-win="1"]) #VendingReport,
    :host([data-moba-win="1"]) #PartyHelper,
    :host([data-moba-win="1"]) #vending > div,
    :host([data-moba-win="1"]) #cartitems,
    :host([data-moba-win="1"]) #Rodex,
    :host([data-moba-win="1"]) #ReadRodex,
    :host([data-moba-win="1"]) #WriteRodex,
    :host([data-moba-win="1"]) #Trade,
    :host([data-moba-win="1"]) #Bank {
      background:
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96)) !important;
      background-color: var(--moba-c-window-base) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      border-radius: 16px !important;
      color: var(--moba-c-text) !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
      box-shadow:
        inset 0 1px 0 var(--moba-c-glint-25),
        inset 0 0 0 1px var(--moba-c-well-70) !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab-manager,
    :host([data-moba-win="1"]) #EquipmentV4 .tabs {
      background: var(--moba-c-tabbar-bg) !important;
      background-image: none !important;
      border-bottom: 1px solid var(--moba-c-line-22) !important;
      display: flex !important;
      gap: 4px !important;
      padding: 6px !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a {
      background: var(--moba-c-fill-08) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-25) !important;
      border-radius: 8px !important;
      color: var(--moba-c-text-soft) !important;
      text-decoration: none !important;
      text-align: center !important;
      font-weight: 600 !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab.selected a,
    :host([data-moba-win="1"]) #EquipmentV4 .tab.active a,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a.selected,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a.active {
      background: linear-gradient(180deg, var(--moba-c-accent-34), var(--moba-c-accent-deep-28)) !important;
      border-color: var(--moba-c-accent-line-78) !important;
      box-shadow: 0 0 12px var(--moba-c-accent-22), inset 0 1px 0 var(--moba-c-glint-35) !important;
      color: var(--moba-c-text-selected) !important;
    }
    :host([data-moba-win="1"]) .titlebar,
    :host([data-moba-win="1"]) #NpcStore .titlebar,
    :host([data-moba-win="1"]) #Storage .titlebar,
    :host([data-moba-win="1"]) #Quest .titlebar,
    :host([data-moba-win="1"]) #Quest .quest-top-panel,
    :host([data-moba-win="1"]) #WinStats .titlebar,
    :host([data-moba-win="1"]) .panel-header {
      box-sizing: border-box !important;
      background-color: var(--moba-c-titlebar-base) !important;
      background-image: var(--moba-t-titlebar-image, none) !important;
      background-size: 100% 100% !important;
      background-position: 0 0 !important;
      background-repeat: no-repeat !important;
      border-bottom: 1px solid var(--moba-c-line-24) !important;
      border-top: 1px solid var(--moba-c-line-18) !important;
      color: var(--moba-c-titlebar-text) !important;
      letter-spacing: 0.02em !important;
    }
    :host([data-moba-win="1"]) .footer,
    :host([data-moba-win="1"]) #NpcStore .footer,
    :host([data-moba-win="1"]) #Storage .footer,
    :host([data-moba-win="1"]) #Quest .quest-bottom-panel,
    :host([data-moba-win="1"]) #WinStats .footer,
    :host([data-moba-win="1"]) .ro-mobile-toolbar,
    :host([data-moba-win="1"]) #CharSelectV4 .btns {
      box-sizing: border-box !important;
      background-color: var(--moba-c-footerbar-base) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      background-size: auto !important;
      background-position: 0 0 !important;
      background-repeat: repeat !important;
      border-bottom: 1px solid var(--moba-c-line-24) !important;
      border-top: 1px solid var(--moba-c-line-18) !important;
      color: var(--moba-c-footerbar-text) !important;
      letter-spacing: 0.02em !important;
    }
    /* The game puts item buttons under Inventory and Storage: close the frame around them. */
    :host([data-moba-win="1"]) :is(#InventoryV3, #Storage):has(~ .ro-mobile-toolbar) {
      border-bottom: none !important;
      border-bottom-left-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
    }
    :host([data-moba-win="1"]) :is(#InventoryV3, #Storage) ~ .ro-mobile-toolbar {
      background-color: var(--moba-c-window-base) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      border-radius: 0 0 16px 16px !important;
    }
    :host([data-moba-win="1"]) #NpcStore .titlebar .text,
    :host([data-moba-win="1"]) #NpcStore .footer .total,
    :host([data-moba-win="1"]) #NpcStore .selectall {
      color: var(--moba-c-text-strong) !important;
    }
    :host([data-moba-win="1"]) #NpcStore,
    :host([data-moba-win="1"]) #vending {
      background: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) .titlebar {
      overflow: hidden !important;
      min-height: clamp(36px, 5.4dvh, 44px) !important;
      height: auto !important;
      padding-right: 6px !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .titlebar .close,
    :host([data-moba-win="1"]) #EquipmentV4 .titlebar .close,
    :host([data-moba-win="1"]) #SkillListV2 .titlebar .close,
    :host([data-moba-win="1"]) #Storage .titlebar .close,
    :host([data-moba-win="1"]) #WinStats .titlebar .close,
    :host([data-moba-win="1"]) .titlebar .close {
      width: clamp(28px, 4.4dvh, 34px) !important;
      min-width: clamp(28px, 4.4dvh, 34px) !important;
      max-width: clamp(28px, 4.4dvh, 34px) !important;
      height: clamp(28px, 4.4dvh, 34px) !important;
      min-height: clamp(28px, 4.4dvh, 34px) !important;
      max-height: clamp(28px, 4.4dvh, 34px) !important;
      aspect-ratio: 1 / 1 !important;
      padding: 0 !important;
      margin-left: auto !important;
      margin-right: 4px !important;
      border-radius: 999px !important;
      background: var(--moba-c-close-btn-bg) !important;
      border: 1px solid var(--moba-c-line-36) !important;
      font-size: 0 !important;
      line-height: 0 !important;
      color: transparent !important;
      flex-shrink: 0 !important;
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-win="1"]) .titlebar .close::after {
      content: "";
      width: 18px;
      height: 18px;
      background-image: url("${icons.close}");
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    :host([data-moba-win="1"]),
    :host([data-moba-win="1"]) * {
      scrollbar-width: thin !important;
      scrollbar-color: var(--moba-c-line-45) var(--moba-c-well-25) !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare)::-webkit-scrollbar,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar {
      width: 6px !important;
      height: 6px !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:start,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:end,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:single-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:double-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:vertical:decrement,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button:vertical:decrement {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-track,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-track-piece,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-corner,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-track,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-track-piece,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-corner {
      background: var(--moba-c-well-25) !important;
      background-image: none !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-thumb,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-thumb {
      background: var(--moba-c-line-42) !important;
      background-image: none !important;
      border: none !important;
      border-radius: 999px !important;
    }
    :host([data-moba-win="1"]) .ro-custom-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      pointer-events: none !important;
    }
    :host([data-moba-win="1"]) .titlebar .text,
    :host([data-moba-win="1"]) .text,
    :host([data-moba-win="1"]) label,
    :host([data-moba-win="1"]) p,
    :host([data-moba-win="1"]) td,
    :host([data-moba-win="1"]) th,
    :host([data-moba-win="1"]) a,
    :host([data-moba-win="1"]) .name,
    :host([data-moba-win="1"]) .amount,
    :host([data-moba-win="1"]) #charcreate_v4 .human_title,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_title,
    :host([data-moba-win="1"]) #charcreate_v4 .human_desc,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_desc,
    :host([data-moba-win="1"]) option {
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"]) option {
      background-color: var(--moba-c-option-bg) !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .content,
    :host([data-moba-win="1"]) #Storage .content,
    :host([data-moba-win="1"]) #NpcStore .content,
    :host([data-moba-win="1"]) .content,
    :host([data-moba-win="1"]) .quest-right-panel,
    :host([data-moba-win="1"]) .tabs,
    :host([data-moba-win="1"]) .container,
    :host([data-moba-win="1"]) .panel,
    :host([data-moba-win="1"]) #charcreate_v4 .human_label,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_label {
      background: var(--moba-c-fill-06) !important;
      background-color: var(--moba-c-fill-06) !important;
      border: 1px solid var(--moba-c-rule-16) !important;
      border-radius: 12px !important;
      padding: 10px !important;
      min-height: 86px !important;
      color: var(--moba-c-text-soft) !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .male_button,
    :host([data-moba-win="1"]) #charcreate_v4 .female_button {
      background: var(--moba-c-fill-10) !important;
      background-color: var(--moba-c-fill-10) !important;
      border: 1px solid var(--moba-c-rule-24) !important;
      border-radius: 10px !important;
      color: var(--moba-c-text-strong) !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 input:checked + label {
      outline: 2px solid var(--moba-c-accent) !important;
      background: var(--moba-c-accent-18) !important;
      border-color: var(--moba-c-accent-line-65) !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .hair_style_title,
    :host([data-moba-win="1"]) #charcreate_v4 .hair_color_title,
    :host([data-moba-win="1"]) #charcreate_v4 .title {
      color: var(--moba-c-text-strong) !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .hstyle_button,
    :host([data-moba-win="1"]) #charcreate_v4 .hcolor_button {
      border: 1px solid var(--moba-c-rule-25) !important;
      border-radius: 8px !important;
      background-color: var(--moba-c-fill-08) !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .btns {
      background: var(--moba-c-footer-solid-bg) !important;
      border-top: 1px solid var(--moba-c-rule-14) !important;
      padding: 10px 0 4px !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 #char_name {
      background: var(--moba-c-fill-09) !important;
      border: 1px solid var(--moba-c-rule-26) !important;
      border-radius: 10px !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 16px !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .content .item,
    :host([data-moba-win="1"]) #Storage .content .item,
    :host([data-moba-win="1"]) .item,
    :host([data-moba-win="1"]) .skill,
    :host([data-moba-win="1"]) .quest-item {
      border-color: var(--moba-c-rule-12) !important;
      background: var(--moba-c-fill-05) !important;
      border-radius: 8px !important;
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"]) #WinLogin .btn,
    :host([data-moba-win="1"]) #Escape .container button,
    :host([data-moba-win="1"]) .ro-mobile-button,
    :host([data-moba-win="1"]) ui-button[aria-label],
    :host([data-moba-win="1"]) button[data-mobile-label],
    :host([data-moba-win="1"]) .tabs button,
    :host([data-moba-win="1"]) #Quest .quest-menu-item,
    :host([data-moba-win="1"]) #SkillListV2 .tab-label-mini,
    :host([data-moba-win="1"]) #NpcStore .footer .btn,
    :host([data-moba-win="1"]) .footer .btn,
    :host([data-moba-win="1"]) #NpcBox .btn,
    :host([data-moba-win="1"]) #NpcMenu .btn,
    :host([data-moba-win="1"]) #win_popup .btn,
    :host([data-moba-win="1"]) #CharSelectV4 .btns .btn,
    :host([data-moba-win="1"]) #charcreate_v4 .btns .btn {
      min-height: clamp(32px, 5dvh, 42px) !important;
      padding: clamp(4px, 0.8dvh, 8px) clamp(8px, 1.2vw, 14px) !important;
      font-size: clamp(11.5px, 1.5vmin, 13.5px) !important;
      line-height: 1.2 !important;
      background: linear-gradient(180deg, var(--moba-c-control-top-38), var(--moba-c-control-bottom-62)) !important;
      background-color: var(--moba-c-control-base) !important;
      border: 1px solid var(--moba-c-line-34) !important;
      border-radius: 10px !important;
      color: var(--moba-c-control-text-strong) !important;
      text-shadow: 0 1px 2px var(--moba-c-text-shadow-60) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-glint-20), 0 2px 6px var(--moba-c-shade-35) !important;
      transition: background 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) .ro-mobile-button:disabled {
      color: var(--moba-c-disabled-text) !important;
      background-image: var(--moba-t-disabled-fill) !important;
    }
    :host([data-moba-win="1"]) #WinLogin .connect {
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      border: 1px solid var(--moba-c-accent-line-65) !important;
      border-radius: 10px !important;
      color: var(--moba-c-on-primary) !important;
      font-weight: 700 !important;
      box-shadow: 0 6px 18px var(--moba-c-primary-glow-35) !important;
    }
    :host([data-moba-win="1"]) button:active,
    :host([data-moba-win="1"]) .ro-mobile-button:active,
    :host([data-moba-win="1"]) ui-button[aria-label]:active {
      background: var(--moba-c-fill-24) !important;
      transform: scale(0.97) !important;
    }
    :host([data-moba-win="1"]) .ro-mobile-selected {
      outline: 2px solid var(--moba-c-accent) !important;
      background: var(--moba-c-accent-20) !important;
    }
    :host([data-moba-win="1"]) #NpcMenu :is(.selected, .active, [aria-selected="true"]) {
      background: linear-gradient(90deg, var(--moba-c-accent-34), var(--moba-c-primary-tint-24)) !important;
      background-color: var(--moba-c-accent-28) !important;
      border: 1px solid var(--moba-c-accent-line-65) !important;
      border-radius: 8px !important;
      color: var(--moba-c-text-selected) !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox] {
      -webkit-appearance: none !important;
      appearance: none !important;
      position: relative !important;
      display: inline-block !important;
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      min-height: 20px !important;
      max-width: 20px !important;
      max-height: 20px !important;
      padding: 0 !important;
      margin: 0 !important;
      flex-shrink: 0 !important;
      border-radius: 6px !important;
      background-color: var(--moba-c-check-bg) !important;
      border: 1.5px solid var(--moba-c-line-44) !important;
      box-shadow: inset 0 1px 3px var(--moba-c-shade-60) !important;
      cursor: pointer !important;
      vertical-align: middle !important;
      overflow: hidden !important;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox]::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 4.5px;
      opacity: 0;
      transform: scale(0.65);
      transition: opacity 0.14s ease, transform 0.14s ease;
      background-image:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.3L6.6 11.4L12.6 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"),
        linear-gradient(135deg, var(--moba-c-accent), var(--moba-c-accent-deep));
      background-size: 14px 14px, 100% 100%;
      background-position: center, 0 0;
      background-repeat: no-repeat, no-repeat;
      pointer-events: none;
    }
    :host([data-moba-win="1"]) input[type=checkbox]:checked {
      border-color: var(--moba-c-check-on-line) !important;
      box-shadow: 0 0 10px var(--moba-c-accent-42) !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox]:checked::after {
      opacity: 1;
      transform: scale(1);
    }
    :host([data-moba-win="1"]) input[type=checkbox]:active {
      transform: scale(0.92) !important;
    }
    :host([data-moba-win="1"]) #NpcStore [data-moba-cb="1"],
    :host([data-moba-win="1"]) [data-moba-cb="1"] {
      position: relative !important;
      display: inline-block;
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      min-height: 20px !important;
      max-width: 20px !important;
      max-height: 20px !important;
      padding: 0 !important;
      margin: 0 !important;
      transform: none !important;
      flex-shrink: 0 !important;
      border-radius: 6px !important;
      background-color: var(--moba-c-check-bg) !important;
      background-size: 0 0 !important;
      background-repeat: no-repeat !important;
      border: 1.5px solid var(--moba-c-line-44) !important;
      box-shadow: inset 0 1px 3px var(--moba-c-shade-60) !important;
      cursor: pointer !important;
      vertical-align: middle !important;
      overflow: hidden !important;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][style*="display: none"],
    :host([data-moba-win="1"]) [data-moba-cb="1"][style*="display:none"] {
      display: none !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"]:active {
      transform: scale(0.92) !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"]::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 4.5px;
      opacity: 0;
      transform: scale(0.65);
      transition: opacity 0.14s ease, transform 0.14s ease;
      background-image:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.3L6.6 11.4L12.6 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"),
        linear-gradient(135deg, var(--moba-c-accent), var(--moba-c-accent-deep));
      background-size: 14px 14px, 100% 100%;
      background-position: center, 0 0;
      background-repeat: no-repeat, no-repeat;
      pointer-events: none;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][data-moba-checked="1"] {
      border-color: var(--moba-c-check-on-line) !important;
      box-shadow: 0 0 10px var(--moba-c-accent-42) !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][data-moba-checked="1"]::after {
      opacity: 1;
      transform: scale(1);
    }
    :host([data-moba-win="1"]) #WinLogin input.user,
    :host([data-moba-win="1"]) #WinLogin input.pass,
    :host([data-moba-win="1"]) input[type=text],
    :host([data-moba-win="1"]) input[type=password],
    :host([data-moba-win="1"]) input[type=number],
    :host([data-moba-win="1"]) textarea,
    :host([data-moba-win="1"]) select {
      background: var(--moba-c-fill-08) !important;
      background-color: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-rule-22) !important;
      border-radius: 10px !important;
      color: var(--moba-c-text-strong) !important;
      caret-color: var(--moba-c-accent) !important;
    }
    :host([data-moba-win="1"]) input::placeholder,
    :host([data-moba-win="1"]) textarea::placeholder {
      color: var(--moba-c-text-muted) !important;
      opacity: 1 !important;
    }
    :host([data-moba-win="1"]) input:focus,
    :host([data-moba-win="1"]) textarea:focus,
    :host([data-moba-win="1"]) select:focus {
      outline: none !important;
      border-color: var(--moba-c-accent-75) !important;
      box-shadow: 0 0 0 2px var(--moba-c-accent-20) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .content,
    :host([data-moba-win="1"]) #NpcMenu .content {
      font-size: 15.5px !important;
      line-height: 1.6 !important;
      padding: 14px 16px !important;
      color: var(--moba-c-text) !important;
      border-radius: 12px !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btns,
    :host([data-moba-win="1"]) #NpcBox .footer,
    :host([data-moba-win="1"]) #NpcBox .bottom,
    :host([data-moba-win="1"]) #NpcMenu .btns,
    :host([data-moba-win="1"]) #NpcMenu .footer,
    :host([data-moba-win="1"]) #NpcMenu .bottom {
      display: flex !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 10px !important;
      width: 100% !important;
      padding: 12px 2px 2px !important;
      background: transparent !important;
      background-image: none !important;
      border: none !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #NpcMenu .container:has(> .btn) {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 10px !important;
    }
    :host([data-moba-win="1"]) #NpcMenu .container:has(> .btn) > :not(.btn) {
      flex: 1 0 100% !important;
      width: 100% !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn,
    :host([data-moba-win="1"]) #NpcMenu .btn {
      position: static !important;
      min-width: 96px !important;
      min-height: 40px !important;
      padding: 8px 18px !important;
      margin: 0 !important;
      font-size: 14px !important;
      font-weight: 600 !important;
      letter-spacing: 0.01em !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn.cancel,
    :host([data-moba-win="1"]) #NpcMenu .btn.cancel,
    :host([data-moba-win="1"]) #NpcMenu .btn:first-child:not(:last-child) {
      background: var(--moba-c-fill-08) !important;
      background-color: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-line-28) !important;
      color: var(--moba-c-text-dim) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-rule-10) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn.next,
    :host([data-moba-win="1"]) #NpcBox .btn.ok,
    :host([data-moba-win="1"]) #NpcBox .btn:last-child:not(.cancel),
    :host([data-moba-win="1"]) #NpcMenu .btn.ok,
    :host([data-moba-win="1"]) #NpcMenu .btn:last-child:not(.cancel) {
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      background-color: var(--moba-c-primary-from) !important;
      border: 1px solid var(--moba-c-accent-line-80) !important;
      color: var(--moba-c-on-primary) !important;
      font-weight: 700 !important;
      box-shadow: 0 4px 14px var(--moba-c-primary-glow-36), inset 0 1px 0 var(--moba-c-glint-38) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn:active,
    :host([data-moba-win="1"]) #NpcMenu .btn:active,
    :host([data-moba-win="1"]) #NpcStore .footer .btn:active {
      transform: scale(0.96) !important;
      filter: brightness(1.1) !important;
    }
    :host([data-moba-win="1"]) #NpcStore {
      gap: 10px !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 8px 10px !important;
      padding: 8px 12px !important;
      background: var(--moba-c-well-55) !important;
      border-top: 1px solid var(--moba-c-line-18) !important;
      border-bottom: none !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer > * {
      position: static !important;
      margin: 0 !important;
    }
    :host([data-moba-win="1"]) #NpcStore .selectall {
      margin: 0 !important;
      vertical-align: middle !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .total {
      order: 0 !important;
      width: auto !important;
      margin-right: auto !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-zeny) !important;
      text-shadow: 0 1px 2px var(--moba-c-text-shadow-60) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn {
      position: static !important;
      min-width: 88px !important;
      min-height: 38px !important;
      padding: 7px 16px !important;
      margin: 0 !important;
      font-size: 13.5px !important;
      font-weight: 600 !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn:first-of-type {
      order: 2 !important;
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      background-color: var(--moba-c-primary-from) !important;
      border: 1px solid var(--moba-c-accent-line-80) !important;
      color: var(--moba-c-on-primary) !important;
      font-weight: 700 !important;
      box-shadow: 0 4px 14px var(--moba-c-primary-glow-36), inset 0 1px 0 var(--moba-c-glint-38) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn:last-of-type:not(:first-of-type) {
      order: 1 !important;
      background: var(--moba-c-fill-08) !important;
      background-color: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-line-28) !important;
      color: var(--moba-c-text-dim) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-rule-10) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .ro-mobile-toolbar {
      display: flex !important;
      justify-content: flex-end !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      padding: 6px 12px 10px !important;
      background: transparent !important;
      background-color: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) #NpcStore .ro-mobile-toolbar .ro-mobile-button {
      min-height: 36px !important;
      padding: 6px 14px !important;
      font-size: 13px !important;
    }
    :host([data-moba-win="1"]) #ItemInfo {
      padding: 12px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .container,
    :host([data-moba-win="1"]) #ItemInfo .description,
    :host([data-moba-win="1"]) #ItemInfo .cardlist {
      background: var(--moba-c-inset-bg) !important;
      background-color: var(--moba-c-inset-bg) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-20) !important;
      border-radius: 10px !important;
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .title {
      color: var(--moba-c-text-strong) !important;
      font-weight: 700 !important;
      padding-right: 40px !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .close {
      position: absolute !important;
      top: 10px !important;
      right: 10px !important;
      width: 32px !important;
      height: 32px !important;
      min-width: 32px !important;
      min-height: 32px !important;
      border-radius: 999px !important;
      font-size: 0 !important;
      padding: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .close::after {
      content: "✕";
      font-size: 14px;
      font-weight: 700;
      color: var(--moba-c-text-strong);
    }
    :host([data-moba-win="1"]) .ro-mobile-title {
      color: var(--moba-c-text-strong) !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) #NpcBox:empty,
    :host([data-moba-win="1"]) #NpcMenu:empty,
    :host([data-moba-win="1"]) #SkillDescription:empty {
      display: none !important;
    }
  ` + PHONE_SURFACE_CSS;
}

/**
 * A switched-off control: faded on Dark, a flat fill with grey text on Light (the `--moba-t-off-*`
 * tokens). `opacity`, `fill` and `text` are what Dark shows.
 */
export function buildOffStateCss({ opacity, fill, text, important = "" }) {
  return `opacity: var(--moba-t-off-opacity, ${opacity})${important};
      background: var(--moba-t-off-fill, ${fill})${important};
      color: var(--moba-t-off-text, ${text})${important};`;
}

export function buildWinLoginBackgroundCss() {
  return `
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      overflow: hidden;
    }
    .ro-background {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100dvh !important;
      min-width: 100vw !important;
      min-height: 100dvh !important;
      background-position: center center !important;
      background-repeat: no-repeat !important;
      background-size: cover !important;
    }
    .ro-background[data-ro-tiled="true"] {
      display: flex !important;
      flex-wrap: wrap !important;
    }
    .ro-background[data-ro-tiled="true"] > div {
      width: 25% !important;
      height: 33.334% !important;
      float: none !important;
      background-size: 100% 100% !important;
    }
  `;
}

export function buildSecondaryDialogsCss() {
  return `
    :host([data-moba-win="1"][data-moba-split="shortcuts"]),
    :host([data-moba-win="1"][data-moba-split="vendingshop"]),
    :host([data-moba-win="1"][data-moba-split="vending"]),
    :host([data-moba-win="1"][data-moba-split="cartitems"]),
    :host([data-moba-win="1"][data-moba-split="vendingreport"]) {
      position: fixed !important;
      left: 50% !important;
      top: calc(var(--ro-view-top, 0px) + clamp(60px, 10dvh, 92px)) !important;
      transform: translateX(-50%) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - clamp(160px, 24dvh, 210px)) !important;
      z-index: 4800 !important;
    }
    :host([data-moba-win="1"][data-moba-split="shortcuts"]) {
      width: min(560px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
    }
    :host([data-moba-win="1"][data-moba-split="vendingshop"]),
    :host([data-moba-win="1"][data-moba-split="cartitems"]) {
      width: min(540px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
    }
    :host([data-moba-win="1"][data-moba-split="vending"]) {
      width: min(760px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
    }
    :host([data-moba-win="1"]) #ShortCuts,
    :host([data-moba-win="1"]) #vendingshop,
    :host([data-moba-win="1"]) #vending,
    :host([data-moba-win="1"]) #cartitems {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"]) #vending {
      gap: 10px !important;
      overflow: visible !important;
    }
    @media (min-width: 720px) {
      :host([data-moba-win="1"]) #vending {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        align-items: start !important;
      }
    }
    :host([data-moba-win="1"]) #vending > div {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .titlebar,
    :host([data-moba-win="1"]) #vendingshop .titlebar,
    :host([data-moba-win="1"]) #vending .titlebar,
    :host([data-moba-win="1"]) #cartitems .titlebar {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      padding: 6px 12px !important;
      border-radius: 14px 14px 0 0 !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .titlebar .left,
    :host([data-moba-win="1"]) #vendingshop .titlebar .left,
    :host([data-moba-win="1"]) #cartitems .titlebar .left {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .titlebar .base:not(.close),
    :host([data-moba-win="1"]) #cartitems .titlebar .base:not(.close):not(.mini),
    :host([data-moba-win="1"]) #ShortCuts .titlebar .clear,
    :host([data-moba-win="1"]) #vendingshop .titlebar .clear,
    :host([data-moba-win="1"]) #cartitems .titlebar .clear,
    :host([data-moba-win="1"]) #vending ui-image {
      display: none !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .panel,
    :host([data-moba-win="1"]) #vendingshop .panel,
    :host([data-moba-win="1"]) #vending .container,
    :host([data-moba-win="1"]) #cartitems .panel {
      width: 100% !important;
      box-sizing: border-box !important;
      padding: 10px 12px !important;
      background: transparent !important;
      border: none !important;
      border-radius: 0 !important;
    }
    :host([data-moba-win="1"]) #ShortCuts,
    :host([data-moba-win="1"]) #ShortCuts .panel {
      display: flex !important;
      flex-direction: column !important;
      position: relative !important;
      inset: auto !important;
      height: auto !important;
      gap: 10px !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .macro {
      position: relative !important;
      inset: auto !important;
      display: grid !important;
      grid-template-columns: auto minmax(0, 1fr) !important;
      align-items: center !important;
      gap: 8px 10px !important;
      max-height: clamp(180px, 42dvh, 320px) !important;
      overflow-y: auto !important;
      padding-right: 4px !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .macro br {
      display: none !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .macro label {
      font-size: 13px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text-dim) !important;
      white-space: nowrap !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .macro input.macro_,
    :host([data-moba-win="1"]) #vending input.shopname,
    :host([data-moba-win="1"]) #vending input.limitZeny {
      width: 100% !important;
      min-height: 40px !important;
      padding: 8px 12px !important;
      font-size: 14px !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #vendingshop table,
    :host([data-moba-win="1"]) #cartitems table {
      width: 100% !important;
      border-collapse: collapse !important;
    }
    :host([data-moba-win="1"]) #vendingshop .content,
    :host([data-moba-win="1"]) #vending .content,
    :host([data-moba-win="1"]) #cartitems .content {
      max-height: clamp(160px, 34dvh, 280px) !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .footer,
    :host([data-moba-win="1"]) #vendingshop .footer,
    :host([data-moba-win="1"]) #vending .footer,
    :host([data-moba-win="1"]) #cartitems .footer {
      position: relative !important;
      inset: auto !important;
      top: auto !important;
      left: auto !important;
      right: auto !important;
      bottom: auto !important;
      width: 100% !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 8px 12px !important;
      padding: 8px 12px !important;
      min-height: 46px !important;
    }
    :host([data-moba-win="1"]) #cartitems .footer .cnt,
    :host([data-moba-win="1"]) #cartitems .footer .wt,
    :host([data-moba-win="1"]) #vending .footer.WinBuy {
      font-size: 13px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text-soft) !important;
      margin-right: auto !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .titlebar .base:not(.close) {
      display: none !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .titlebar .close {
      color: var(--moba-c-text-strong) !important;
    }
    :host([data-moba-win="1"]) #ShortCuts .footer button,
    :host([data-moba-win="1"]) #ShortCuts #emoticons_shortcuts,
    :host([data-moba-win="1"]) #vendingshop .footer .btn,
    :host([data-moba-win="1"]) #vending .footer .btn,
    :host([data-moba-win="1"]) #vending ui-button,
    :host([data-moba-win="1"]) #cartitems .footer button {
      position: static !important;
      inset: auto !important;
      margin: 0 !important;
      min-height: clamp(36px, 5dvh, 44px) !important;
      min-width: 72px !important;
      padding: 8px 14px !important;
      font-size: 13.5px !important;
      font-weight: 600 !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    /* The game lays the cart and stall lists out as a narrow table of bare icons. */
    :host([data-moba-win="1"]) #cartitems table,
    :host([data-moba-win="1"]) #vendingshop table,
    :host([data-moba-win="1"]) #cartitems tbody,
    :host([data-moba-win="1"]) #vendingshop tbody,
    :host([data-moba-win="1"]) #cartitems tr,
    :host([data-moba-win="1"]) #vendingshop tr,
    :host([data-moba-win="1"]) #cartitems td,
    :host([data-moba-win="1"]) #vendingshop td,
    :host([data-moba-win="1"]) #cartitems .ff_bugfix,
    :host([data-moba-win="1"]) #vendingshop .ff_bugfix {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      padding-left: 0 !important;
      border: none !important;
      background: transparent !important;
    }
    :host([data-moba-win="1"]) #cartitems .hide,
    :host([data-moba-win="1"]) #vendingshop .hide,
    :host([data-moba-win="1"]) #cartitems .ro-custom-scrollbar,
    :host([data-moba-win="1"]) #vendingshop .ro-custom-scrollbar,
    :host([data-moba-win="1"]) #vending .InputWindow .ro-custom-scrollbar,
    :host([data-moba-win="1"]) #cartitems .footer .extend {
      display: none !important;
    }
    :host([data-moba-win="1"]) #cartitems .content,
    :host([data-moba-win="1"]) #vendingshop .content,
    :host([data-moba-win="1"]) #vending .InputWindow .content {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)) !important;
      grid-auto-rows: 60px !important;
      align-content: start !important;
      gap: 8px !important;
      height: auto !important;
      min-height: 84px !important;
      padding: 10px !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) #cartitems .content .item,
    :host([data-moba-win="1"]) #vendingshop .content .item,
    :host([data-moba-win="1"]) #vending .InputWindow .content .item {
      position: relative !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      background-color: var(--moba-c-cell-bg) !important;
      border: 1px solid var(--moba-c-line-32) !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #cartitems .content .item .icon,
    :host([data-moba-win="1"]) #vendingshop .content .item .icon,
    :host([data-moba-win="1"]) #vending .InputWindow .content .item .icon {
      position: static !important;
      width: 24px !important;
      height: 24px !important;
      margin: 0 !important;
      transform: scale(1.5);
    }
    :host([data-moba-win="1"]) #cartitems .content .item .amount,
    :host([data-moba-win="1"]) #vendingshop .content .item .amount,
    :host([data-moba-win="1"]) #vending .InputWindow .content .item .amount {
      position: absolute !important;
      inset: auto 5px 3px auto !important;
      width: auto !important;
      height: auto !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text) !important;
    }
    /* The seller's one button closes the stall, and the game draws it without words. */
    :host([data-moba-win="1"]) #vendingshop .footer .btn.close {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      background-image: none !important;
      background-color: var(--moba-c-danger-fill-32) !important;
      border: 1px solid var(--moba-c-danger-line-48) !important;
      color: var(--moba-c-danger-text) !important;
    }
    :host([data-moba-win="1"]) #vendingshop .footer .btn.close::after {
      content: "Close stall";
    }
    /* The sales report the game opens after a stall closes. */
    :host([data-moba-win="1"][data-moba-split="vendingreport"]) {
      width: min(540px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
    }
    :host([data-moba-win="1"]) #VendingReport {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"]) #VendingReport .titlebar {
      display: flex !important;
      align-items: center !important;
      padding: 6px 12px !important;
      border-radius: 14px 14px 0 0 !important;
    }
    :host([data-moba-win="1"]) #VendingReport ui-image,
    :host([data-moba-win="1"]) #VendingReport .ro-custom-scrollbar,
    :host([data-moba-win="1"]) #VendingReport .footer .extend {
      display: none !important;
    }
    :host([data-moba-win="1"]) #VendingReport .panel,
    :host([data-moba-win="1"]) #VendingReport .container {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      background: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) #VendingReport .panel {
      padding: 10px 12px !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content {
      width: 100% !important;
      height: auto !important;
      min-height: 80px !important;
      max-height: clamp(160px, 34dvh, 280px) !important;
      overflow: hidden auto !important;
      box-sizing: border-box !important;
      padding: 4px 8px !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content:not(:has(.item))::after {
      content: "No sales yet";
      display: block;
      padding: 24px 0;
      text-align: center;
      font-size: 13px;
      color: var(--moba-c-text-muted);
    }
    :host([data-moba-win="1"]) #VendingReport .content .item {
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      width: 100% !important;
      height: auto !important;
      padding: 8px 0 !important;
      border-bottom: 1px solid var(--moba-c-line-32) !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .icon {
      flex: 0 0 24px !important;
      width: 24px !important;
      height: 24px !important;
      background-repeat: no-repeat !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .info {
      display: flex !important;
      flex: 1 !important;
      flex-wrap: wrap !important;
      gap: 4px 12px !important;
      font-size: 13px !important;
      color: var(--moba-c-text) !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .info > div {
      position: static !important;
      width: auto !important;
      margin: 0 !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .count::before {
      content: "×";
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .zeny {
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) #VendingReport .content .item .date {
      margin-left: auto !important;
      color: var(--moba-c-text-muted) !important;
    }
    :host([data-moba-win="1"]) #VendingReport .footer {
      position: static !important;
      width: 100% !important;
      height: auto !important;
      box-sizing: border-box !important;
      display: flex !important;
      justify-content: flex-end !important;
      padding: 8px 12px !important;
      background-image: none !important;
      background-color: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) #VendingReport .footer .btn.close {
      position: static !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      min-width: 96px !important;
      min-height: 40px !important;
      background-image: none !important;
      background-color: var(--moba-c-fill-10) !important;
      border: 1px solid var(--moba-c-line-32) !important;
      border-radius: 10px !important;
      font-size: 13.5px !important;
      font-weight: 600 !important;
      color: var(--moba-c-text-soft) !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #VendingReport .footer .btn.close::after {
      content: "Close";
    }
    /* The game places the Buying Store's zeny limit and totals by pixel, on top of the buttons. */
    :host([data-moba-win="1"]) #vending .footer .limit,
    :host([data-moba-win="1"]) #vending .footer .zeny,
    :host([data-moba-win="1"]) #vending .footer input.limitZeny,
    :host([data-moba-win="1"]) #vending .footer .zenyLabel,
    :host([data-moba-win="1"]) #vending .footer .zenySpan,
    :host([data-moba-win="1"]) #vending .footer .weightLabel,
    :host([data-moba-win="1"]) #vending .footer .weightSpan {
      position: static !important;
      margin: 0 !important;
      width: auto !important;
      height: auto !important;
    }
    :host([data-moba-win="1"]) #vending .footer .limit {
      flex: 1 0 100% !important;
    }
    :host([data-moba-win="1"]) #vending .footer input.limitZeny {
      flex: 1 1 80px !important;
      min-width: 0 !important;
    }
    :host([data-moba-win="1"]) #vending .footer br {
      display: none !important;
    }
    /* The game pins the stall name over the title bar and gives the list a fixed height that pushes the buttons out of the Window. */
    :host([data-moba-win="1"]) #vending .nstore,
    :host([data-moba-win="1"]) #vending input.shopname {
      position: static !important;
    }
    :host([data-moba-win="1"]) #vending .content.add_shop {
      height: clamp(120px, 24dvh, 220px) !important;
    }
    :host([data-moba-win="1"]) #vending .footer {
      height: auto !important;
    }
    :host([data-moba-win="1"]) #vending .footer ui-button.extend,
    :host([data-moba-win="1"]) #vending .footer[style*="display: none"] {
      display: none !important;
    }
    :host([data-moba-win="1"]) #vending .footer ui-button:not(.extend) {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      background: var(--moba-c-button-bg-78) !important;
      border: 1px solid var(--moba-c-line-34) !important;
      color: var(--moba-c-text-strong) !important;
    }
    :host([data-moba-win="1"]) #vending .footer ui-button.sell::after {
      content: "OK";
    }
    :host([data-moba-win="1"]) #vending .footer ui-button.cancel::after {
      content: "Cancel";
    }
    :host([data-moba-win="1"]) #NpcStore.WinBuyingStore .titlebar,
    :host([data-moba-win="1"]) #vending .WinBuy .titlebar,
    :host([data-moba-win="1"]) #vending .footer.WinBuy {
      border-color: var(--moba-c-buying-line) !important;
    }
    :host([data-moba-win="1"]) #NpcStore.WinBuyingStore .WinBuyingStore,
    :host([data-moba-win="1"]) #vending .WinBuy {
      color: var(--moba-c-buying-text) !important;
    }
  `;
}
