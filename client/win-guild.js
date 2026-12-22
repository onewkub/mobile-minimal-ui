import { phoneOnly } from "./phone-layout.js";
export const GUILD_TABS = [
  { flag: "0", key: "info", label: "Info" },
  { flag: "1", key: "members", label: "Members" },
  { flag: "2", key: "positions", label: "Positions" },
  { flag: "3", key: "skills", label: "Skills" },
  { flag: "4", key: "history", label: "Expulsion" },
  { flag: "6", key: "notice", label: "Notice" },
];

export function normalizeGuildTab(flagOrKey) {
  const token = String(flagOrKey ?? "").trim().toLowerCase();
  return GUILD_TABS.find((t) => t.flag === token || t.key === token) || GUILD_TABS[0];
}

export function formatGuildTitle(name, level) {
  const cleanName = String(name ?? "").trim();
  if (!cleanName) return "Guild";
  const lvlNum = Number.parseInt(level, 10);
  return Number.isFinite(lvlNum) && lvlNum > 0 ? `${cleanName} · Lv.${lvlNum}` : cleanName;
}

export function formatGuildMemberSummary(numOnline, numTotal, maxMembers) {
  const total = Math.max(0, Number.parseInt(numTotal, 10) || 0);
  const max = Math.max(0, Number.parseInt(maxMembers, 10) || 0);
  const online = Math.max(0, Number.parseInt(numOnline, 10) || 0);
  return online > 0 ? `${total} / ${max} (${online} online)` : `${total} / ${max}`;
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const GUILD_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="guild"]) {
    width: min(510px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]):has(#GuildCompanion) {
    width: min(440px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    height: auto !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar {
    height: 34px !important;
    min-height: 34px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar :is(.close, .btn_x) {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    min-height: 28px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs {
    min-height: 0 !important;
    padding: 5px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs button {
    min-height: 30px !important;
    padding: 4px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel {
    padding: 8px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info:not([style*="display: none"]):not([style*="display:none"]) {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info > div {
    padding: 6px 10px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .tendency,
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .ally_list,
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .hostile_list {
    grid-column: span 2 !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .tendency {
    min-height: 100px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel table {
    border-spacing: 0 3px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel thead th {
    padding: 3px 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody td {
    padding: 5px 8px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel input[type="text"],
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel textarea,
  :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion input.guildname {
    min-height: 34px !important;
    padding: 5px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.notice textarea.notice {
    min-height: 90px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.skills .skill_list > div {
    min-height: 40px !important;
    padding: 6px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer {
    min-height: 40px !important;
    padding: 5px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-button:not([style*="display: none"]):not([style*="display:none"]),
  :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns ui-button {
    min-height: 32px !important;
    min-width: 84px !important;
  }
`);

export function buildGuildCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="guild"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: min(510px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: min(500px, calc(var(--ro-view-height, 100dvh) - 64px)) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4250 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]:has(#GuildCompanion)) {
      width: min(440px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 64px) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild,
    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      border-radius: 16px !important;
      background-image: none !important;
    }

    /* Titlebar */
    :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar {
      position: relative !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 12px 0 40px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      background-color: var(--moba-c-titlebar-dense-base) !important;
      background-image: var(--moba-t-guild-title-image), var(--moba-t-titlebar-dense-fill) !important;
      background-repeat: no-repeat, no-repeat !important;
      background-size: 18px 18px, 100% 100% !important;
      background-position: 14px center, 0 0 !important;
      border-bottom: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar > ui-image,
    :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar .clear {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) .moba-guild-title,
    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .titlebar .title {
      font-size: 15px !important;
      font-weight: 700 !important;
      color: var(--moba-c-titlebar-text) !important;
      letter-spacing: 0.01em !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      position: static !important;
      line-height: 1.2 !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar .right {
      float: none !important;
      display: flex !important;
      align-items: center !important;
      margin: 0 0 0 auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) :is(#Guild, #GuildCompanion) .titlebar :is(.close, .btn_x) {
      width: 34px !important;
      height: 34px !important;
      min-width: 34px !important;
      min-height: 34px !important;
      border-radius: 999px !important;
      background-color: var(--moba-c-close-btn-bg-08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 15px 15px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      cursor: pointer !important;
      margin: 0 !important;
      font-size: 0 !important;
    }

    /* Segmented Tabs */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs {
      position: relative !important;
      inset: auto !important;
      display: flex !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      padding: 9px 14px !important;
      width: 100% !important;
      height: auto !important;
      background: var(--moba-c-rail-bg-45) !important;
      border-bottom: 1px solid var(--moba-c-line-14) !important;
      overflow-x: auto !important;
      flex-shrink: 0 !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs button {
      position: relative !important;
      inset: auto !important;
      flex: 1 0 auto !important;
      min-height: 36px !important;
      height: auto !important;
      width: auto !important;
      padding: 6px 12px !important;
      margin: 0 !important;
      border-radius: 10px !important;
      border: 1px solid transparent !important;
      background: var(--moba-c-tab-idle-bg) !important;
      background-image: none !important;
      color: var(--moba-c-text-muted) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      white-space: nowrap !important;
      cursor: pointer !important;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs button.active,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .tabs button.selected {
      background: var(--moba-c-accent-22) !important;
      border-color: var(--moba-c-accent) !important;
      color: var(--moba-c-text-selected) !important;
    }

    /* Panel Container */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel {
      position: relative !important;
      inset: auto !important;
      flex: 1 1 auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      padding: 14px 16px !important;
      margin: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: transparent !important;
      border: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel > .content {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      background: transparent !important;
      color: var(--moba-c-text) !important;
      box-sizing: border-box !important;
    }

    /* Info Tab */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info:not([style*="display: none"]):not([style*="display:none"]) {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 10px !important;
      align-content: start !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info > div {
      position: relative !important;
      inset: auto !important;
      width: auto !important;
      height: auto !important;
      margin: 0 !important;
      padding: 10px 12px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg) !important;
      border: 1px solid var(--moba-c-line-16) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 13px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .value,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .numMember,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .maxMember {
      color: var(--moba-c-text-strong) !important;
      font-weight: 700 !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .tendency,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .ally_list,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .hostile_list {
      grid-column: span 2 !important;
    }

    /* The tendency graph is placed absolutely; without a height it covers the cells below. */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .tendency {
      min-height: 140px !important;
    }

    /* Tables (Members, Positions, History) */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel table {
      width: 100% !important;
      border-collapse: separate !important;
      border-spacing: 0 6px !important;
      margin: 0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel thead th {
      padding: 6px 10px !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      text-transform: uppercase !important;
      letter-spacing: 0.04em !important;
      color: var(--moba-c-text-muted) !important;
      text-align: left !important;
      border-bottom: 1px solid var(--moba-c-line-18) !important;
      background: transparent !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody tr {
      background: var(--moba-c-card-bg) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody tr.selected,
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody tr.selection {
      background: var(--moba-c-accent-18) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody td {
      padding: 10px !important;
      font-size: 13px !important;
      color: var(--moba-c-text) !important;
      border-top: 1px solid var(--moba-c-line-14) !important;
      border-bottom: 1px solid var(--moba-c-line-14) !important;
      vertical-align: middle !important;
    }

    /* The game paints an online member's row pale green, too pale for light text. */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.members tr.online td {
      background-color: var(--moba-c-guild-online-bg) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody td:first-child {
      border-left: 1px solid var(--moba-c-line-14) !important;
      border-top-left-radius: 10px !important;
      border-bottom-left-radius: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel tbody td:last-child {
      border-right: 1px solid var(--moba-c-line-14) !important;
      border-top-right-radius: 10px !important;
      border-bottom-right-radius: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel input[type="text"],
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .panel textarea,
    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion input.guildname {
      min-height: 40px !important;
      padding: 8px 12px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      background: var(--moba-c-field-bg-88) !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 13px !important;
      box-sizing: border-box !important;
      outline: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.notice:not([style*="display: none"]):not([style*="display:none"]) {
      display: flex !important;
      flex-direction: column !important;
      gap: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.notice input.subject {
      width: 100% !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.notice textarea.notice {
      width: 100% !important;
      min-height: 160px !important;
      resize: vertical !important;
    }

    /* Skills Tab */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.skills .skill_list {
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
      width: 100% !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.skills .skill_list > div {
      position: relative !important;
      inset: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 12px !important;
      min-height: 52px !important;
      padding: 10px 14px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg) !important;
      border: 1px solid var(--moba-c-line-16) !important;
      box-sizing: border-box !important;
    }

    /* Footer */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer {
      position: relative !important;
      inset: auto !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      min-height: 54px !important;
      height: auto !important;
      padding: 10px 16px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      background: var(--moba-c-footer-bg-65) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-image {
      display: none !important;
    }

    /* The client hides the footer buttons a tab does not use; those stay hidden. */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-button:not([style*="display: none"]):not([style*="display:none"]),
    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns ui-button {
      position: relative !important;
      inset: auto !important;
      min-height: 40px !important;
      min-width: 92px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-line-34) !important;
      background: var(--moba-c-button-bg-78) !important;
      background-image: none !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }

    /* Their names were bitmaps, which the flat buttons above drop. */
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-button.btn_disband::after {
      content: "Disband";
    }
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-button.btn_ok::after {
      content: "OK";
    }
    :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .footer > ui-button.btn_use::after {
      content: "Use";
    }

    /* GuildCompanion (no guild yet) */
    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .win {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      background: transparent !important;
      border: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .body {
      padding: 18px 16px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 14px !important;
      align-items: center !important;
      text-align: center !important;
      color: var(--moba-c-text-soft) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns {
      display: flex !important;
      gap: 10px !important;
      justify-content: center !important;
      flex-wrap: wrap !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns ui-button.btn_create {
      background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
      border-color: var(--moba-c-accent-line-80) !important;
      color: var(--moba-c-on-primary) !important;
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns ui-button.btn_create::after {
      content: "Create Guild";
    }

    :host([data-moba-win="1"][data-moba-split="guild"]) #GuildCompanion .btns ui-button.btn_close::after {
      content: "Close";
    }

    @media (max-width: 760px), (max-height: 540px) {
      :host([data-moba-win="1"][data-moba-split="guild"]) {
        width: calc(var(--ro-view-width, 100vw) - 16px) !important;
        height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info:not([style*="display: none"]):not([style*="display:none"]) {
        grid-template-columns: 1fr !important;
      }
      :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .tendency,
      :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .ally_list,
      :host([data-moba-win="1"][data-moba-split="guild"]) #Guild .content.info .hostile_list {
        grid-column: span 1 !important;
      }
    }
  ` + GUILD_PHONE_CSS;
}

export function attachGuildEnhancer(root, api, listen) {
  if (!root || root.dataset?.mobaGuildBound === "1") return;
  if (root.dataset) root.dataset.mobaGuildBound = "1";

  const guildRoot = root.querySelector("#Guild");
  if (!guildRoot) return;

  const titlebar = guildRoot.querySelector(".titlebar");
  let titleEl = titlebar?.querySelector(".moba-guild-title");
  if (titlebar && !titleEl) {
    titleEl = document.createElement("span");
    titleEl.className = "moba-guild-title";
    titleEl.textContent = "Guild";
    titlebar.insertBefore(titleEl, titlebar.firstChild);
  }

  const nameVal = guildRoot.querySelector(".content.info .name .value");
  const lvlVal = guildRoot.querySelector(".content.info .level .value");
  let syncing = false;
  let obs = null;
  const syncTitle = () => {
    if (syncing || !titleEl) return;
    syncing = true;
    try {
      const next = formatGuildTitle(nameVal?.textContent, lvlVal?.textContent);
      if (titleEl.textContent !== next) titleEl.textContent = next;
    } finally {
      obs?.takeRecords();
      syncing = false;
    }
  };
  syncTitle();

  obs = new MutationObserver(() => {
    syncTitle();
  });
  if (nameVal) obs.observe(nameVal, { childList: true, characterData: true, subtree: true });
  if (lvlVal) obs.observe(lvlVal, { childList: true, characterData: true, subtree: true });
  api?.cleanup?.(() => obs.disconnect());
}
