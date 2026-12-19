const TROPHY_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fbbf24' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9H4.5a2.5 2.5 0 0 1 0-5H6'/%3E%3Cpath d='M18 9h1.5a2.5 2.5 0 0 0 0-5H18'/%3E%3Cpath d='M4 22h16'/%3E%3Cpath d='M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22'/%3E%3Cpath d='M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22'/%3E%3Cpath d='M18 2H6v7a6 6 0 0 0 12 0V2Z'/%3E%3C/svg%3E")`;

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
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.94), rgba(10, 14, 24, 0.96)) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
      color: #f1f5f9 !important;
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
      background-color: rgba(24, 38, 64, 0.85) !important;
      background-image: ${TROPHY_SVG}, linear-gradient(90deg, rgba(30, 48, 82, 0.78), rgba(19, 30, 52, 0.86)) !important;
      background-repeat: no-repeat, no-repeat !important;
      background-size: 18px 18px, 100% 100% !important;
      background-position: 14px center, 0 0 !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.18) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar .title {
      position: static !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      color: #e0f2fe !important;
      letter-spacing: 0.01em !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .titlebar .btn-right.close {
      position: static !important;
      width: 34px !important;
      height: 34px !important;
      min-width: 34px !important;
      min-height: 34px !important;
      border-radius: 999px !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 15px 15px !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
      cursor: pointer !important;
      margin-left: auto !important;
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
      background: rgba(8, 13, 25, 0.48) !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.14) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .rank-badge,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .overall-points {
      position: static !important;
      width: auto !important;
      height: auto !important;
      padding: 4px 10px !important;
      border-radius: 999px !important;
      background: rgba(251, 191, 36, 0.16) !important;
      border: 1px solid rgba(251, 191, 36, 0.42) !important;
      color: #fde68a !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      line-height: 1.3 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .rank-badge::before {
      content: "Rank ";
      color: #cbd5e1;
      font-weight: 600;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .overall-points::after {
      content: " pts";
      color: #cbd5e1;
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
      color: #e2e8f0 !important;
      font-size: 11px !important;
      font-weight: 600 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header :is(.rank-progress, .cat-progress) * {
      color: #e2e8f0 !important;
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
      background: rgba(255, 255, 255, 0.1) !important;
      border: none !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .header .bar-fill,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .bar-fill {
      height: 100% !important;
      background: linear-gradient(90deg, #38bdf8, #4ade80) !important;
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
      background: rgba(19, 30, 52, 0.65) !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
      color: #e2e8f0 !important;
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
      background: rgba(8, 13, 25, 0.42) !important;
      border-right: 1px solid rgba(148, 197, 255, 0.14) !important;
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
      background: rgba(19, 30, 52, 0.5) !important;
      color: #cbd5e1 !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .major-tab.active {
      background: rgba(56, 189, 248, 0.22) !important;
      border-color: #38bdf8 !important;
      color: #ffffff !important;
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
      color: #94a3b8 !important;
      font-size: 11px !important;
      display: flex !important;
      align-items: center !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tab.active,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .sidebar .minor-tab:hover {
      background: rgba(56, 189, 248, 0.14) !important;
      color: #e0f2fe !important;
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
      background: rgba(19, 30, 52, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.16) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .category-total,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .recent-achievements {
      grid-column: 1 / -1 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .name {
      margin: 0 !important;
      color: #f8fafc !important;
      font-size: 12px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .progress-text,
    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-overview .recent-title {
      color: #7dd3fc !important;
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
      background: rgba(19, 30, 52, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.16) !important;
      box-sizing: border-box !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item.selected {
      background: rgba(56, 189, 248, 0.18) !important;
      border-color: #38bdf8 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item :is(.icon, .title, .desc, .reward-icon, .reward-pts, .date-completed) {
      position: static !important;
      width: auto !important;
      height: auto !important;
      color: #e2e8f0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item .title {
      font-size: 13px !important;
      font-weight: 700 !important;
      color: #f8fafc !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .ach-item .desc {
      font-size: 11px !important;
      color: #94a3b8 !important;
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
      background: rgba(15, 23, 42, 0.72) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.18) !important;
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
      color: #e2e8f0 !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-title {
      font-size: 14px !important;
      font-weight: 700 !important;
      color: #f8fafc !important;
    }

    :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .detail-view .d-claim-btn {
      position: static !important;
      margin-top: auto !important;
      min-height: 40px !important;
      padding: 0 14px !important;
      border-radius: 10px !important;
      border: 1px solid #38bdf8 !important;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.34), rgba(14, 116, 144, 0.55)) !important;
      background-image: none !important;
      color: #ffffff !important;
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
        border-bottom: 1px solid rgba(148, 197, 255, 0.14) !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root :is(.pane-overview, .pane-listd) {
        grid-column: 1 !important;
        grid-row: 4 !important;
      }
      :host([data-moba-win="1"][data-moba-split="achievement"]) .ui-component-root .pane-listd:not([style*="display: none"]):not([style*="display:none"]) {
        grid-template-columns: 1fr !important;
      }
    }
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
