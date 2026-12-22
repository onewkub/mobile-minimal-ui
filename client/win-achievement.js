import { phoneOnly } from "./phone-layout.js";

export const ACHIEVEMENT_FILTERS = ["all", "complete", "incomplete"];

export function normalizeAchievementFilter(filter) {
  const token = String(filter ?? "").trim().toLowerCase();
  return ACHIEVEMENT_FILTERS.includes(token) ? token : "all";
}

export function calcAchievementProgressPct(current, max) {
  const cur = Number(current);
  const tot = Number(max);
  if (!Number.isFinite(cur) || !Number.isFinite(tot) || tot <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((cur / tot) * 100)));
}

export function formatAchievementRank(rank, totalPoints) {
  const r = Math.max(0, Number.parseInt(rank, 10) || 0);
  const pts = Math.max(0, Number.parseInt(totalPoints, 10) || 0);
  return `Rank Lv.${r} · ${pts.toLocaleString("en-US")} pts`;
}

const ACH = `:host([data-moba-win="1"][data-moba-split="achievement"])`;

// The tablet stacks the categories above the list below 540px of height. A phone is wide, so it
// keeps the categories in a column and the list beside its detail, and spends no height on chrome.
const ACHIEVEMENT_PHONE_CSS = phoneOnly(`
  ${ACH} {
    width: calc(var(--ro-view-width, 100vw) - 16px) !important;
    height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${ACH} .ui-component-root {
    grid-template-columns: 112px minmax(0, 1fr) !important;
    grid-template-rows: auto auto minmax(0, 1fr) !important;
  }
  ${ACH} .ui-component-root .titlebar {
    height: 34px !important;
    min-height: 34px !important;
    padding: 0 8px 0 38px !important;
    background-position: 12px center, 0 0 !important;
  }
  ${ACH} .ui-component-root .titlebar .btn-right.close {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    min-height: 28px !important;
  }
  ${ACH} .ui-component-root .header {
    min-height: 0 !important;
    padding: 4px 12px !important;
    gap: 8px !important;
    flex-wrap: nowrap !important;
  }
  ${ACH} .ui-component-root .header :is(.rank-badge, .overall-points) {
    padding: 2px 8px !important;
    white-space: nowrap !important;
  }
  ${ACH} .ui-component-root .header :is(.rank-progress, .cat-progress) {
    min-width: 0 !important;
  }
  ${ACH} .ui-component-root .header .radio-container {
    min-height: 26px !important;
    white-space: nowrap !important;
  }
  ${ACH} .ui-component-root .sidebar {
    grid-column: 1 !important;
    grid-row: 3 !important;
    flex-direction: column !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    padding: 6px !important;
    border-right: 1px solid var(--moba-c-line-14) !important;
    border-bottom: none !important;
  }
  ${ACH} .ui-component-root .sidebar .major-tab {
    min-height: 28px !important;
    padding: 4px 8px !important;
  }
  ${ACH} .ui-component-root .sidebar .minor-tab {
    min-height: 26px !important;
    padding: 4px 8px !important;
  }
  ${ACH} .ui-component-root :is(.pane-overview, .pane-listd) {
    grid-column: 2 !important;
    grid-row: 3 !important;
    padding: 8px 10px !important;
  }
  ${ACH} .ui-component-root .pane-listd:not([style*="display: none"]):not([style*="display:none"]) {
    grid-template-columns: minmax(0, 1fr) minmax(180px, 44%) !important;
    gap: 8px !important;
  }
  ${ACH} .ui-component-root .ach-item {
    min-height: 44px !important;
    padding: 6px 10px !important;
  }
  ${ACH} .ui-component-root .detail-view {
    padding: 8px 10px !important;
    gap: 6px !important;
  }
  ${ACH} .ui-component-root .detail-view .d-claim-btn {
    min-height: 34px !important;
  }
`);

export function buildAchievementCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="achievement"]) {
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

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      display: grid !important;
      grid-template-columns: 126px minmax(0, 1fr) !important;
      grid-template-rows: auto auto minmax(0, 1fr) !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      border-radius: 16px !important;
      background:
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96)) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      color: var(--moba-c-text) !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
    }

    /* Hide legacy bitmap decorations */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar :is(.corner, .center, .btn-left),
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header > ui-image,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar > ui-image,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .bg-summary,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .bg-list {
      display: none !important;
    }

    /* Titlebar */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar {
      grid-column: 1 / -1 !important;
      grid-row: 1 !important;
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 12px 0 40px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      background-color: var(--moba-c-titlebar-dense-base) !important;
      background-image: var(--moba-t-achievement-trophy-image), var(--moba-t-titlebar-dense-fill) !important;
      background-repeat: no-repeat, no-repeat !important;
      background-size: 18px 18px, 100% 100% !important;
      background-position: 14px center, 0 0 !important;
      border-bottom: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar .title {
      position: static !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      color: var(--moba-c-titlebar-text) !important;
      letter-spacing: 0.01em !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar .btn-right.close {
      position: static !important;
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
      margin-left: auto !important;
    }
    /* The cross is this button's own background; the shared one would add a second, squeezed. */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar .btn-right.close::after {
      content: none;
    }

    /* Header Summary & Filters */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header {
      grid-column: 1 / -1 !important;
      grid-row: 2 !important;
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 48px !important;
      padding: 8px 14px !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 12px !important;
      background: var(--moba-c-rail-bg) !important;
      border-bottom: 1px solid var(--moba-c-line-14) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .rank-badge,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .overall-points {
      position: static !important;
      width: auto !important;
      height: auto !important;
      padding: 4px 10px !important;
      border-radius: 999px !important;
      background: var(--moba-c-gold-fill-16) !important;
      border: 1px solid var(--moba-c-gold-line-42) !important;
      color: var(--moba-c-gold-text) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      line-height: 1.3 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .rank-badge::before {
      content: "Rank ";
      color: var(--moba-c-text-dim);
      font-weight: 600;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .overall-points::after {
      content: " pts";
      color: var(--moba-c-text-dim);
      font-weight: 600;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header :is(.rank-progress, .cat-progress) {
      position: static !important;
      width: auto !important;
      min-width: 140px !important;
      flex: 1 1 160px !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      color: var(--moba-c-text-soft) !important;
      font-size: 11px !important;
      font-weight: 600 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header :is(.rank-progress, .cat-progress) * {
      color: var(--moba-c-text-soft) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .cat-progress[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .cat-progress[style*="display:none"],
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .filter-group[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .filter-group[style*="display:none"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .bar-bg,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .bar-bg {
      position: static !important;
      flex: 1 !important;
      height: 8px !important;
      border-radius: 999px !important;
      background: var(--moba-c-track-bg) !important;
      border: none !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .bar-fill,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .bar-fill {
      height: 100% !important;
      background: linear-gradient(90deg, var(--moba-c-progress-from), var(--moba-c-progress-to)) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .filter-group {
      position: static !important;
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      margin-left: auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .radio-container {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      min-height: 32px !important;
      padding: 0 10px !important;
      border-radius: 999px !important;
      background: var(--moba-c-filter-bg) !important;
      border: 1px solid var(--moba-c-line-22) !important;
      color: var(--moba-c-text-soft) !important;
      font-size: 12px !important;
      cursor: pointer !important;
    }

    /* Sidebar Categories */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar {
      grid-column: 1 !important;
      grid-row: 3 !important;
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      padding: 8px !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: var(--moba-c-rail-bg-42) !important;
      border-right: 1px solid var(--moba-c-line-14) !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 3px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .major-tab {
      position: relative !important;
      inset: auto !important;
      height: auto !important;
      min-height: 32px !important;
      line-height: 1.2 !important;
      padding: 6px 10px !important;
      border-radius: 10px !important;
      border: 1px solid transparent !important;
      background: var(--moba-c-side-tab-bg) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .major-tab.active {
      background: var(--moba-c-accent-22) !important;
      border-color: var(--moba-c-accent) !important;
      color: var(--moba-c-text-selected) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .tab-bg {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tabs {
      background: transparent !important;
      max-height: none !important;
      padding: 2px 0 4px 8px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 3px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tab {
      padding: 6px 8px !important;
      min-height: 30px !important;
      border-radius: 8px !important;
      border: none !important;
      color: var(--moba-c-text-muted) !important;
      font-size: 11px !important;
      display: flex !important;
      align-items: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tab.active,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tab:hover {
      background: var(--moba-c-accent-14) !important;
      color: var(--moba-c-control-text) !important;
    }

    /* Overview & List/Detail Panes */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root :is(.pane-overview, .pane-listd) {
      grid-column: 2 !important;
      grid-row: 3 !important;
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      background: transparent !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      padding: 12px 14px !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root :is(.pane-overview, .pane-listd)[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root :is(.pane-overview, .pane-listd)[style*="display:none"] {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .js-overview-container {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .category-gauge,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .recent-achievements {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      padding: 10px 12px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg) !important;
      border: 1px solid var(--moba-c-line-16) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .category-total,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .recent-achievements {
      grid-column: 1 / -1 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .name {
      margin: 0 !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 12px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .progress-text,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .recent-title {
      color: var(--moba-c-text-accent) !important;
      font-size: 11px !important;
      font-weight: 700 !important;
    }

    /* List + Detail Split */
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-listd:not([style*="display: none"]):not([style*="display:none"]) {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) minmax(170px, 46%) !important;
      gap: 12px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-list-container {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      padding-right: 4px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-list {
      width: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 60px !important;
      padding: 10px 12px !important;
      border-radius: 12px !important;
      background: var(--moba-c-card-bg) !important;
      border: 1px solid var(--moba-c-line-16) !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item.selected {
      background: var(--moba-c-accent-18) !important;
      border-color: var(--moba-c-accent) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item :is(.icon, .title, .desc, .reward-icon, .reward-pts, .date-completed) {
      position: static !important;
      width: auto !important;
      height: auto !important;
      color: var(--moba-c-text-soft) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item .title {
      font-size: 13px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-strong) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item .desc {
      font-size: 11px !important;
      color: var(--moba-c-text-muted) !important;
      white-space: normal !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      padding: 12px !important;
      border-radius: 12px !important;
      background: var(--moba-c-well-72) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
      overflow-y: auto !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view :is(.d-title, .d-desc, .d-goals, .d-reward) {
      position: static !important;
      width: auto !important;
      height: auto !important;
      color: var(--moba-c-text-soft) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-title {
      font-size: 14px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-strong) !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-claim-btn {
      position: static !important;
      margin-top: auto !important;
      min-height: 40px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-accent) !important;
      background-color: var(--moba-c-claim-bg) !important;
      background-image: none !important;
      color: var(--moba-c-on-primary) !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-claim-btn[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-claim-btn[style*="display:none"] {
      display: none !important;
    }

    @media (max-width: 720px), (max-height: 540px) {
      :host([data-moba-win="1"][data-moba-split="achievement"]) {
        width: calc(var(--ro-view-width, 100vw) - 16px) !important;
        height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root {
        grid-template-columns: 1fr !important;
        grid-template-rows: auto auto auto minmax(0, 1fr) !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar {
        grid-column: 1 !important;
        grid-row: 3 !important;
        flex-direction: row !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        border-right: none !important;
        border-bottom: 1px solid var(--moba-c-line-14) !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root :is(.pane-overview, .pane-listd) {
        grid-column: 1 !important;
        grid-row: 4 !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-listd:not([style*="display: none"]):not([style*="display:none"]) {
        grid-template-columns: 1fr !important;
      }
    }
    ${ACHIEVEMENT_PHONE_CSS}
  `;
}

export function attachAchievementEnhancer(root, _api, listen) {
  if (!root || root.dataset?.mobaAchievementBound === "1") return;
  if (root.dataset) root.dataset.mobaAchievementBound = "1";

  const claimBtn = root.querySelector(".js-d-claim");
  if (claimBtn && !claimBtn.textContent.trim()) {
    claimBtn.textContent = "Claim Reward";
  }
}
