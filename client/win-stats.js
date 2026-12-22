import { PAIR_VARS_CSS } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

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
    height: auto !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    padding: 8px 12px 10px !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel > .ro-custom-scrollbar,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.statuspoint, .trait_point),
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head {
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    flex: 0 0 auto !important;
    margin: 10px 12px 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head button {
    min-width: 84px !important;
    height: 44px !important;
    border-radius: 10px !important;
    border: 1px solid var(--moba-c-line-30) !important;
    background: var(--moba-c-button-bg-70) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 14px !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head button[aria-pressed="true"] {
    background: var(--moba-c-accent-28) !important;
    border-color: var(--moba-c-accent-line-78) !important;
    color: var(--moba-c-text-selected) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head span {
    margin-left: auto !important;
    color: var(--moba-c-text-muted) !important;
    font-size: 13px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head b {
    color: var(--moba-c-warning) !important;
    font-size: 22px !important;
    font-variant-numeric: tabular-nums !important;
  }

  /* Basic and trait sets share one shape: six rows of name, bonus, cost, + */
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid {
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    flex: 1 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-base {
    display: grid !important;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.6fr) minmax(0, 0.9fr) 64px !important;
    grid-template-rows: repeat(6, minmax(48px, 1fr)) !important;
    row-gap: 6px !important;
    flex: 1 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats.moba-traits-open .moba-stats-grid {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats.moba-traits-open .traits_component {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.traits_component, .traits_panel) {
    position: static !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: none !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .traits_panel {
    display: grid !important;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.6fr) minmax(0, 0.9fr) 64px !important;
    grid-template-rows: repeat(6, minmax(48px, 1fr)) auto !important;
    gap: 6px 0 !important;
    flex: 1 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel .t_column2 > .trait_point {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .traits_panel > [class$="_tooltip"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.moba-stats-base > div, .traits_panel > .trait) {
    display: contents !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.moba-stats-base > div, .traits_panel > .trait) > * {
    position: static !important;
    inset: auto !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 10px !important;
    display: flex !important;
    align-items: center !important;
    align-self: stretch !important;
    box-sizing: border-box !important;
    font-size: 15px !important;
    font-variant-numeric: tabular-nums !important;
    background: var(--moba-c-cell-bg) !important;
    border-top: 1px solid var(--moba-c-line-20) !important;
    border-bottom: 1px solid var(--moba-c-line-20) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.moba-stats-base > .stats, .traits_panel > .trait.stats) > * {
    justify-content: space-between !important;
    border-left: 1px solid var(--moba-c-line-20) !important;
    border-radius: 10px 0 0 10px !important;
    color: var(--moba-c-text-strong) !important;
    font-size: 18px !important;
    font-weight: 800 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .bonus > * {
    color: var(--moba-c-success-text) !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.requirements, .t_requirements) > * {
    color: var(--moba-c-text-muted) !important;
    font-size: 13px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.up, .t_up) > button[class] {
    width: 64px !important;
    height: auto !important;
    min-height: 48px !important;
    padding: 0 !important;
    align-self: stretch !important;
    justify-content: center !important;
    background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
    border: 1px solid var(--moba-c-accent-line-65) !important;
    border-radius: 10px !important;
    color: var(--moba-c-on-primary) !important;
    font-size: 20px !important;
    font-weight: 700 !important;
    box-shadow: 0 4px 12px var(--moba-c-primary-glow-32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > .stats, .trait.stats) > * { grid-column: 1 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > .bonus, .trait.bonus) > * { grid-column: 2 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > .requirements, .trait.t_requirements) > * { grid-column: 3 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > .up, .trait.t_up) > * { grid-column: 4 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(1) { grid-row: 1 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(2) { grid-row: 2 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(3) { grid-row: 3 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(4) { grid-row: 4 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(5) { grid-row: 5 !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.moba-stats-base > div, .trait) > :nth-child(6) { grid-row: 6 !important; }

  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-combat {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 14px !important;
    align-items: start !important;
    flex: 0 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .traits_panel > .t_column1 { grid-column: 1 / 3 !important; grid-row: 7 !important; padding-right: 7px !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .traits_panel > .t_column2 { grid-column: 3 / 5 !important; grid-row: 7 !important; padding-left: 7px !important; }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) {
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    min-width: 0 !important;
    margin: 0 !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > * {
    position: static !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 6px !important;
    width: auto !important;
    height: 24px !important;
    margin: 0 !important;
    padding: 0 4px !important;
    color: var(--moba-c-text-strong) !important;
    font-size: 13.5px !important;
    font-variant-numeric: tabular-nums !important;
    border-top: 1px solid var(--moba-c-line-16) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.stats, .trait.stats) > :nth-child(n)::before,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > *::before {
    color: var(--moba-c-text-label) !important;
    font-size: 14px !important;
    font-weight: 600 !important;
  }

  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="character"]),
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="behind"]) {
    left: calc(var(--moba-char-left) + var(--moba-char-w) / 2) !important;
    top: var(--moba-char-top) !important;
    width: calc(var(--moba-char-w) / 2) !important;
    height: var(--moba-char-h) !important;
    max-height: none !important;
    transform: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="character"]) {
    z-index: 4210 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="behind"]) {
    /* Hidden, not closed: it still counts as open and returns when Inventory goes. */
    opacity: 0 !important;
    pointer-events: none !important;
    z-index: 4190 !important;
  }
  :host([data-moba-split="stats"][data-moba-paired="character"]) #WinStats {
    border-radius: 0 16px 16px 0 !important;
  }
  :host([data-moba-split="stats"][data-moba-paired="character"]) #WinStats .titlebar {
    min-height: 44px !important;
    height: 44px !important;
  }
  :host([data-moba-split="stats"][data-moba-paired="character"]) #WinStats .titlebar :is(.base:not(.close), .text) {
    visibility: hidden !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="character"]),
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="behind"]) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 72px + (var(--ro-view-height, 100dvh) - 80px) * 0.55) !important;
      width: var(--moba-pair-w) !important;
      height: calc((var(--ro-view-height, 100dvh) - 80px) * 0.45) !important;
    }
    :host([data-moba-split="stats"][data-moba-paired="character"]) #WinStats {
      border-radius: 0 0 16px 16px !important;
    }
  }
` + phoneOnly(`
  /* Rows and buttons shrink so most of the six stats show; the rest scrolls. */
  :host([data-moba-win="1"][data-moba-split="stats"]) {
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel {
    gap: 4px !important;
    padding: 4px 8px 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head {
    margin: 4px 8px 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head button {
    min-width: 72px !important;
    height: 30px !important;
    font-size: 13px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-status-head b {
    font-size: 18px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-base {
    grid-template-rows: repeat(6, minmax(34px, 1fr)) !important;
    row-gap: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .traits_panel {
    grid-template-rows: repeat(6, minmax(34px, 1fr)) auto !important;
    gap: 4px 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel :is(.up, .t_up) > button[class] {
    min-height: 34px !important;
  }
  :host([data-moba-split="stats"][data-moba-paired="character"]) #WinStats .titlebar {
    min-height: 30px !important;
    height: 30px !important;
  }
`);

// One header row: the Status / Trait switch and the points left for the shown set.
function attachStatusHead(winStats, panel, api, listen) {
  const viewTraits = winStats.querySelector(".view_traits");
  const traits = winStats.querySelector(".traits_component");
  const traitsOpen = () => Boolean(traits) && traits.style.display !== "none";

  const head = document.createElement("div");
  head.className = "moba-status-head";
  const tabs = viewTraits && traits
    ? [["Status", false], ["Trait", true]].map(([text, wantsTraits]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        listen(button, "click", () => {
          if (traitsOpen() !== wantsTraits) viewTraits.click();
        });
        head.appendChild(button);
        return [button, wantsTraits];
      })
    : [];
  const label = document.createElement("span");
  const points = document.createElement("b");
  head.append(label, points);
  // Outside the scrolling panel, so the points left stay in view.
  panel.before(head);

  const setText = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const render = () => {
    const open = traitsOpen();
    winStats.classList.toggle("moba-traits-open", open);
    for (const [button, wantsTraits] of tabs) button.setAttribute("aria-pressed", String(open === wantsTraits));
    setText(label, open ? "Trait Points" : "Status Points");
    const source = panel.querySelector(open ? ".trait_point" : ".statuspoint");
    setText(points, source?.textContent.trim() || "0");
  };
  render();
  const obs = new MutationObserver(render);
  obs.observe(panel, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style"] });
  api.cleanup(() => obs.disconnect());
}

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

    attachStatusHead(winStats, panel, api, listen);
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
