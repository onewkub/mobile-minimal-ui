import { PAIR_VARS_CSS } from "./win-helpers.js";

export const WIN_STATS_CSS = `
  ${PAIR_VARS_CSS}
  :host([data-moba-win="1"][data-moba-split="stats"]) {
    left: 50% !important;
    top: 50% !important;
    transform: translate(-50%, -50%) !important;
    width: min(540px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    height: auto !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 48px) !important;
    z-index: 4200 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]:has(#WinStats[style*="display: none"])),
  :host([data-moba-win="1"][data-moba-split="stats"]:has(#WinStats[style*="display:none"])) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats:not([style*="display: none"]) {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    min-height: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-button,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-track,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-thumb {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="pair-right"]) {
    left: calc(var(--moba-pair-left) + var(--moba-pair-w) * var(--moba-left-ratio) + var(--moba-gap) / 2) !important;
    top: var(--moba-pair-top) !important;
    width: calc(var(--moba-pair-w) * var(--moba-right-ratio) - var(--moba-gap) / 2) !important;
    height: var(--moba-pair-h) !important;
    max-height: none !important;
    transform: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) {
    left: var(--moba-pair-left) !important;
    top: calc(var(--moba-pair-top) + var(--moba-pair-h) * 0.53 + var(--moba-gap) / 2) !important;
    width: calc(var(--moba-pair-w) * var(--moba-left-ratio) - var(--moba-gap) / 2) !important;
    height: calc(var(--moba-pair-h) * 0.47 - var(--moba-gap) / 2) !important;
    max-height: none !important;
    transform: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) #WinStats .titlebar {
    min-height: 32px !important;
    height: 32px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) #WinStats .panel {
    padding: 8px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.statuspoint, .trait_point, [data-moba-statuspt="1"]) {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    min-height: 26px !important;
    line-height: 26px !important;
    margin-bottom: 6px !important;
    padding: 0 12px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    font-variant-numeric: tabular-nums !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid {
    display: grid !important;
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr) !important;
    gap: 12px !important;
    align-items: start !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  @container (max-width: 440px) {
    :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid {
      grid-template-columns: 1fr !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-base {
    display: grid !important;
    grid-template-columns: minmax(96px, auto) auto auto auto !important;
    column-gap: 10px !important;
    justify-content: start !important;
    align-items: start !important;
    padding-right: 12px !important;
    border-right: 1px solid rgba(148, 197, 255, 0.16) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-combat {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 10px !important;
    align-items: start !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid :is(.stats, .bonus, .requirements, .up, .column1, .column2) {
    position: static !important;
    inset: auto !important;
    float: none !important;
    width: auto !important;
    min-width: 0 !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid :is(.column1, .column2) > * {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 6px !important;
    padding: 0 6px !important;
    border-radius: 6px !important;
    background: rgba(15, 23, 42, 0.45) !important;
    border: 1px solid rgba(148, 197, 255, 0.14) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > *,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.stats, .trait, .trait_stats, .trait.stats) > div,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.bonus, .t_bonus, .requirements, .t_requirements, .up, .t_up) > * {
    height: 25px !important;
    min-height: 25px !important;
    line-height: 25px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    font-size: 13.5px !important;
    font-variant-numeric: tabular-nums !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.up, .t_up) button {
    min-width: 24px !important;
    height: 22px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer {
    min-height: 30px !important;
    padding: 4px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer .view_traits {
    height: 26px !important;
    line-height: 26px !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="pair-right"]) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 14px + (var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.52) !important;
    }
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 14px + (var(--ro-view-height, 100dvh) - 26px) * 0.36) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 26px) * 0.24) !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel {
    padding: 12px 14px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.statuspoint, .trait_point) {
    background: rgba(56, 189, 248, 0.16) !important;
    border: 1px solid rgba(125, 211, 252, 0.4) !important;
    border-radius: 10px !important;
    color: #e0f2fe !important;
    padding: 0 12px !important;
    margin-bottom: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.stats, .trait.stats) > :nth-child(n)::before,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > *::before {
    color: #93c5fd !important;
    font-weight: 600 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .bonus > * {
    color: #4ade80 !important;
    font-weight: 600 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.requirements, .t_requirements) > * {
    color: #94a3b8 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > * {
    border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
    color: #f8fafc !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.up, .t_up) button {
    background: linear-gradient(135deg, #0ea5e9, #2563eb) !important;
    background-color: #0ea5e9 !important;
    border: 1px solid rgba(125, 211, 252, 0.65) !important;
    border-radius: 10px !important;
    color: #ffffff !important;
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer .view_traits {
    background: rgba(255, 255, 255, 0.12) !important;
    background-color: rgba(255, 255, 255, 0.12) !important;
    border: 1px solid rgba(148, 197, 255, 0.35) !important;
    border-radius: 10px !important;
    color: #f8fafc !important;
  }
`;

export function attachWinStatsLayout(root, api, listen) {
  const tryLayout = () => {
    const winStats = root.querySelector("#WinStats");
    const panel = winStats?.querySelector(".panel");
    if (!panel || panel.dataset.mobaStatsInit === "1") return Boolean(panel);

    const stats = panel.querySelector(".stats");
    const bonus = panel.querySelector(".bonus");
    const req = panel.querySelector(".requirements");
    const up = panel.querySelector(".up");
    const col1List = Array.from(panel.querySelectorAll(".column1"));
    const col2List = Array.from(panel.querySelectorAll(".column2"));
    const col1 = col1List.find((el) => el.children.length >= 4 && /\d/.test(el.textContent || "")) || col1List.at(-1);
    const col2 = col2List.find((el) => el.children.length >= 4 && /\d/.test(el.textContent || "")) || col2List.at(-1);
    if (!stats || !col1 || !col2) return false;

    panel.dataset.mobaStatsInit = "1";

    const statusPt =
      panel.querySelector(".statuspoint") ||
      Array.from(col2.children).find((el) => /status\s*points/i.test(el.textContent || ""));

    const grid = document.createElement("div");
    grid.className = "moba-stats-grid";

    const baseCard = document.createElement("div");
    baseCard.className = "moba-stats-base";
    for (const el of [stats, bonus, req, up]) {
      if (el) baseCard.appendChild(el);
    }

    const combatCard = document.createElement("div");
    combatCard.className = "moba-stats-combat";
    combatCard.appendChild(col1);
    combatCard.appendChild(col2);

    grid.appendChild(baseCard);
    grid.appendChild(combatCard);

    if (statusPt && !statusPt.contains(stats) && !statusPt.contains(col1) && !statusPt.contains(col2)) {
      statusPt.dataset.mobaStatuspt = "1";
      panel.prepend(statusPt);
      statusPt.insertAdjacentElement("afterend", grid);
    } else {
      panel.prepend(grid);
    }

    const viewTraitsBtn = winStats.querySelector(".footer .view_traits, .view_traits");
    if (viewTraitsBtn) {
      listen(viewTraitsBtn, "click", () => {
        winStats.classList.toggle("moba-traits-open");
      });
    }
    return true;
  };

  if (!tryLayout()) {
    const obs = new MutationObserver(() => {
      if (tryLayout()) obs.disconnect();
    });
    obs.observe(root, { childList: true, subtree: true });
    api.cleanup(() => obs.disconnect());
  }
}
