import { holdItem, savedBagTab } from "./shortcut-slots.js";
import { phoneOnly } from "./phone-layout.js";
import { PAIR_VARS_CSS, dragItemOnto, enhanceQuickSlotToolbar } from "./win-helpers.js";
import { findItemWindow, placeTappedItem } from "./window-arrangement.js";
import { placeInRefine } from "./win-refine.js";
import { placeInGrade } from "./win-grade.js";
import { placeInEnchant } from "./win-enchant.js";

// Trade and Mail take what a drag brings; the others are placed by index.
const receiversFor = (components, row) => ({
  refine: placeInRefine,
  grade: placeInGrade,
  enchant: placeInEnchant,
  trade: (comp) => dragItemOnto(row, comp.root?.querySelector("#Trade .box.send:not(.disabled)")),
  mail: () => dragItemOnto(row, components.get("WriteRodex")?.root?.querySelector("#WriteRodex .items")),
  cart: (comp) => dragItemOnto(row, comp.root?.querySelector("#cartitems")),
});

// Tabs, weight, footer and toolbar shrink so the item grid shows two rows or more.
const INV_PHONE_CSS = phoneOnly(`
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .panel {
      padding: 4px 6px !important;
      gap: 3px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs {
      margin-bottom: 3px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab {
      min-height: 28px !important;
      height: 28px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content {
      grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)) !important;
      gap: 4px !important;
      padding: 5px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer {
      min-height: 28px !important;
      padding: 2px 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer :is(.droplock, .compare, .deallock_on, .deallock_off, .sort) button {
      height: 26px !important;
      min-height: 26px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar {
      padding: 3px 8px !important;
      gap: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar button {
      min-height: 28px !important;
      padding: 0 10px !important;
    }
`);

export function buildInvCss(icons) {
  return `
    ${PAIR_VARS_CSS}
    :host([data-moba-win="1"][data-moba-split="inv"]) {
      left: calc(var(--moba-pair-left) + var(--moba-pair-w) * var(--moba-left-ratio) + var(--moba-gap) / 2) !important;
      top: var(--moba-pair-top) !important;
      width: calc(var(--moba-pair-w) * var(--moba-right-ratio) - var(--moba-gap) / 2) !important;
      height: var(--moba-pair-h) !important;
      transform: none !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4200 !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"][data-moba-paired="solo"]) {
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(720px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
    }
    @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
      :host([data-moba-win="1"][data-moba-split="inv"]:not([data-moba-paired="solo"])) {
        left: var(--moba-pad-x) !important;
        top: calc(var(--moba-vtop) + 8px + (var(--ro-view-height, 100dvh) - 22px) * 0.46 + 6px) !important;
        width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
        height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.54) !important;
        transform: none !important;
      }
      :host([data-moba-win="1"][data-moba-split="inv"][data-moba-paired="solo"]) {
        top: calc(var(--moba-vtop) + 12px) !important;
        height: min(680px, calc(var(--ro-view-height, 100dvh) - 24px)) !important;
      }
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      container-type: inline-size !important;
      container-name: invroot !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .hidden {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .panel,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .middle {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      height: auto !important;
      max-height: none !important;
      padding: 0 !important;
      border: none !important;
      background: transparent !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .panel {
      padding: clamp(6px, 1.3cqi, 10px) !important;
      gap: clamp(5px, 1dvh, 8px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs {
      gap: clamp(4px, 1.1cqi, 8px) !important;
      padding: 0 !important;
      margin-bottom: clamp(5px, 1dvh, 8px) !important;
      min-height: 0 !important;
      border: none !important;
      background: transparent !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab {
      flex: 1 1 0 !important;
      min-width: 0 !important;
      min-height: clamp(32px, 5dvh, 42px) !important;
      height: clamp(32px, 5dvh, 42px) !important;
      padding: 0 6px !important;
      left: 0 !important;
      transform: none !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: clamp(4px, 1cqi, 7px) !important;
      border-radius: 10px !important;
      background: var(--moba-c-fill-08) !important;
      border: 1px solid var(--moba-c-line-25) !important;
      font-size: clamp(11px, 2.3cqi, 13.5px) !important;
      font-weight: 600 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab::before {
      content: "";
      display: inline-block;
      width: clamp(14px, 3.2cqi, 19px);
      height: clamp(14px, 3.2cqi, 19px);
      flex-shrink: 0;
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(1)::before { background-image: url("${icons.tab_use}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(2)::before { background-image: url("${icons.tab_eqp}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(3)::before { background-image: url("${icons.tab_etc}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(4)::before { background-image: url("${icons.tab_fav}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.selected,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.on,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.active,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab[aria-selected="true"] {
      background: linear-gradient(180deg, var(--moba-c-accent-34), var(--moba-c-accent-deep-28)) !important;
      border-color: var(--moba-c-accent-line-78) !important;
      box-shadow: 0 0 12px var(--moba-c-accent-22), inset 0 1px 0 var(--moba-c-glint-35) !important;
      color: var(--moba-c-text-selected) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .container {
      position: relative !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
      border: 1px solid var(--moba-c-line-20) !important;
      border-radius: 12px !important;
      background: var(--moba-c-grid-bg) !important;
      box-shadow: inset 0 2px 10px var(--moba-c-shade-32) !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .scroll-host {
      position: absolute !important;
      inset: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      scrollbar-width: thin !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .scroll-host::-webkit-scrollbar {
      display: block !important;
      width: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content {
      width: 100% !important;
      min-height: 100% !important;
      height: auto !important;
      max-height: none !important;
      margin: 0 !important;
      border: none !important;
      background: transparent !important;
      background-image: none !important;
      box-sizing: border-box !important;
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(clamp(48px, 11.5cqi, 70px), 1fr)) !important;
      grid-auto-rows: auto !important;
      align-content: start !important;
      gap: clamp(5px, 1.3cqi, 9px) !important;
      padding: clamp(7px, 1.5cqi, 12px) !important;
      overflow: visible !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      aspect-ratio: 1 / 1 !important;
      min-width: 0 !important;
      min-height: 0 !important;
      border-radius: clamp(8px, 1.8cqi, 12px) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      background: linear-gradient(165deg, var(--moba-c-item-top-48), var(--moba-c-item-bottom-68)) !important;
      border: 1px solid var(--moba-c-line-24) !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item .icon {
      position: static !important;
      transform: scale(1.6) !important;
      image-rendering: pixelated !important;
    }
    @container invroot (max-width: 390px) {
      #InventoryV3 .content .item .icon { transform: scale(1.38) !important; }
    }
    @container invroot (min-width: 560px) {
      #InventoryV3 .content .item .icon { transform: scale(1.8) !important; }
    }
    /* The game's "new item" bitmap has an opaque white ground, a white square on the
       Dark Theme and nothing at all on the Light one, so the mod draws its own dot. */
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item .new_item[style*="url("] {
      background-image: none !important;
      background-color: var(--moba-c-danger-solid) !important;
      width: 9px !important;
      height: 9px !important;
      top: 5px !important;
      right: 5px !important;
      left: auto !important;
      border-radius: 50% !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item .amount {
      position: absolute !important;
      bottom: 3px !important;
      right: 4px !important;
      left: auto !important;
      top: auto !important;
      padding: 1px 5px !important;
      border-radius: 6px !important;
      background: var(--moba-c-badge-bg-84) !important;
      border: 1px solid var(--moba-c-line-20) !important;
      font-size: clamp(9.5px, 2cqi, 11.5px) !important;
      font-weight: 700 !important;
      line-height: 1.15 !important;
      text-shadow: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      flex-shrink: 0 !important;
      padding: 0 4px !important;
      font-size: clamp(11px, 2.2cqi, 12.5px) !important;
      font-weight: 600 !important;
      line-height: 1.2 !important;
      font-variant-numeric: tabular-nums !important;
      white-space: nowrap !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight-bar {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      height: 8px !important;
      border-radius: 5px !important;
      overflow: hidden !important;
      background: var(--moba-c-well-55) !important;
      border: 1px solid var(--moba-c-line-25) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight-fill {
      display: block !important;
      height: 100% !important;
      background: var(--moba-c-accent) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight[data-level="warn"] .moba-weight-fill {
      background: var(--moba-c-warning) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight[data-level="warn"] .moba-weight-value {
      color: var(--moba-c-warning) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight[data-level="over"] .moba-weight-fill {
      background: var(--moba-c-danger-solid) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-weight[data-level="over"] .moba-weight-value {
      color: var(--moba-c-danger-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-zeny {
      color: var(--moba-c-text-zeny) !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .moba-bank-btn {
      flex: 0 0 auto !important;
      min-height: 28px !important;
      padding: 2px 12px !important;
      border-radius: 8px !important;
      background: var(--moba-c-zeny-badge-fill) !important;
      border: 1px solid var(--moba-c-zeny-badge-line) !important;
      color: var(--moba-c-text-zeny) !important;
      font: inherit !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer {
      position: relative !important;
      min-height: clamp(34px, 5.2dvh, 42px) !important;
      height: auto !important;
      border-radius: 10px !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 4px 10px !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .extend {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer > div:not(.hidden) {
      position: relative !important;
      left: auto !important;
      top: auto !important;
      right: auto !important;
      bottom: auto !important;
      width: auto !important;
      height: auto !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .expand:not(.hidden) {
      margin-right: auto !important;
      padding: 3px 8px !important;
      border-radius: 8px !important;
      background: var(--moba-c-well-55) !important;
      border: 1px solid var(--moba-c-line-22) !important;
      font-size: clamp(11px, 2.2cqi, 12.5px) !important;
      font-weight: 600 !important;
      font-variant-numeric: tabular-nums !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .expand .item_expansion {
      width: 18px !important;
      height: 18px !important;
      min-width: 18px !important;
      min-height: 18px !important;
      margin-right: 4px !important;
      background-position: center !important;
      background-size: contain !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer :is(.droplock, .compare, .deallock_on, .deallock_off, .sort) button {
      width: auto !important;
      min-width: clamp(32px, 5cqi, 38px) !important;
      height: clamp(28px, 4.4dvh, 34px) !important;
      min-height: clamp(28px, 4.4dvh, 34px) !important;
      padding: 0 8px !important;
      border-radius: 8px !important;
      background-color: var(--moba-c-control-base) !important;
      background-position: 7px center !important;
      background-repeat: no-repeat !important;
      background-size: 15px 15px !important;
      border: 1px solid var(--moba-c-line-34) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-glint-18) !important;
      color: var(--moba-c-control-text) !important;
      font-size: clamp(10.5px, 2cqi, 12px) !important;
      font-weight: 600 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer :is(.droplock, .compare) .item_drop_lock { padding-left: 26px !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_drop_lock::after { content: "Lock"; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer :is(.droplock, .compare) .item_compare { padding-left: 26px !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_compare::after { content: "Compare"; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_sort { background-image: none !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_sort::after { content: "Sort"; }
    @container invroot (max-width: 380px) {
      #InventoryV3 .footer :is(.item_drop_lock, .item_compare) {
        padding: 0 8px !important;
        background-position: center !important;
      }
      #InventoryV3 .footer :is(.item_drop_lock, .item_compare)::after { content: "" !important; }
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .moba-cart-toggle {
      height: clamp(28px, 4.4dvh, 34px);
      padding: 0 12px;
      border-radius: 8px;
      background: var(--moba-c-control-base);
      border: 1px solid var(--moba-c-line-34);
      color: var(--moba-c-control-text);
      font-size: clamp(10.5px, 2cqi, 12px);
      font-weight: 600;
      cursor: pointer;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar {
      position: relative !important;
      padding: clamp(6px, 1dvh, 9px) 10px !important;
      gap: 8px !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      flex-shrink: 0 !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      background: var(--moba-c-toolbar-bg) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar button {
      min-height: 34px !important;
      padding: 0 14px !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      border-radius: 9px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar button[data-moba-qs-item="1"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar .moba-quick-slot {
      margin-left: auto !important;
      background: linear-gradient(180deg, var(--moba-c-accent-24), var(--moba-c-accent-deep-24)) !important;
      border: 1px solid var(--moba-c-accent-line-52) !important;
      color: var(--moba-c-control-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-hide] .moba-quick-slot {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar output {
      display: none !important;
    }
  ` + INV_PHONE_CSS;
}

// The HUD replaces Basic Info, the only window that shows the carried weight and
// Zeny and has the Bank button, so the bag repeats all three.
function attachWeightMeter(root, api, listen, components) {
  let basicRoot = null;

  const sync = () => {
    const found = [...(components?.values() ?? [])].find((c) => /^BasicInfo/.test(c?.name || ""))?.root;
    if (found && found !== basicRoot) {
      basicRoot = found;
      basicObs.disconnect();
      basicObs.observe(found, { childList: true, subtree: true, characterData: true });
    }

    const read = (selector) => Number(basicRoot?.querySelector(selector)?.textContent || NaN);
    const weight = read(".weight_value");
    const max = read(".weight_total");
    const footer = root.querySelector("#InventoryV3 .footer");
    if (!footer || !Number.isFinite(weight) || !(max > 0)) return;

    let meter = root.querySelector(".moba-weight");
    if (!meter) {
      meter = document.createElement("div");
      meter.className = "moba-weight";
      meter.innerHTML =
        '<span>Weight</span><span class="moba-weight-bar"><span class="moba-weight-fill"></span></span><span class="moba-weight-value"></span><span class="moba-zeny"></span><button type="button" class="moba-bank-btn">Bank</button>';
      footer.before(meter);
      // Basic Info's own button asks the server for the balance and toggles the Bank.
      listen(meter.querySelector(".moba-bank-btn"), "click", () => basicRoot?.querySelector("#bank, .bank")?.click());
    }

    const zeny = basicRoot.querySelector(".zeny_value")?.textContent.trim();
    const zenyEl = meter.querySelector(".moba-zeny");
    const zenyText = zeny ? `${zeny} z` : "";
    if (zenyEl.textContent !== zenyText) zenyEl.textContent = zenyText;

    const percent = Math.floor((weight * 100) / max);
    const text = `${weight.toLocaleString("en-US")} / ${max.toLocaleString("en-US")} (${percent}%)`;
    const value = meter.querySelector(".moba-weight-value");
    // Writing only on a change keeps the bag's own observer from looping.
    if (value.textContent === text) return;
    value.textContent = text;
    meter.querySelector(".moba-weight-fill").style.width = `${Math.min(100, percent)}%`;
    // The client turns its own figure red at 50%; at 90% the character can no longer attack.
    meter.dataset.level = percent >= 90 ? "over" : percent >= 50 ? "warn" : "ok";
  };

  const basicObs = new MutationObserver(sync);
  api.cleanup(() => basicObs.disconnect());
  return sync;
}

export function attachInvToolbarEnhancer(root, api, listen, components, holdForSlot) {
  const syncWeight = attachWeightMeter(root, api, listen, components);
  const tappedItem = (e) => e.target?.closest?.("#InventoryV3 .content .item");

  // One tap puts the item in the open item window. Long press and scrolling
  // cancel the click, which is only known once every listener has run.
  listen(
    root,
    "click",
    (e) => {
      const index = Number(tappedItem(e)?.getAttribute("data-index") ?? NaN);
      if (!components || !Number.isInteger(index)) return;
      const row = tappedItem(e);
      setTimeout(() => {
        if (!e.defaultPrevented) placeTappedItem(components, index, receiversFor(components, row));
      }, 0);
    },
    { capture: true },
  );

  // Two quick taps must not also use or wear the item.
  listen(
    root,
    "dblclick",
    (e) => {
      if (!tappedItem(e) || !components || !findItemWindow(components)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true },
  );

  const quickSlot = {
    pick: () => holdItem(root.querySelector(".item.ro-mobile-selected")),
    onPick: (entry) => holdForSlot?.(entry),
  };
  // Etc items cannot go in a slot, so their tab offers no `Quick Slot` button.
  const updateTabContext = (toolbar) => {
    const tabs = [...root.querySelectorAll("#InventoryV3 .tabs button")];
    const highlighted = tabs.findIndex((tab) => tab.classList.contains("selected"));
    const open = highlighted < 0 ? savedBagTab() : highlighted;
    toolbar.toggleAttribute("data-moba-qs-hide", open === 2);
  };

  const syncToolbar = () => {
    syncWeight();
    const toolbar = enhanceQuickSlotToolbar(root, listen, quickSlot);
    if (!toolbar) return;

    const tabsEl = root.querySelector("#InventoryV3 .tabs");
    if (tabsEl && tabsEl.dataset.mobaTabWired !== "1") {
      tabsEl.dataset.mobaTabWired = "1";
      listen(tabsEl, "click", () => requestAnimationFrame(() => updateTabContext(toolbar)));
    }
    updateTabContext(toolbar);
  };

  syncToolbar();
  const obs = new MutationObserver(syncToolbar);
  obs.observe(root, { childList: true, subtree: true });
  api.cleanup(() => obs.disconnect());
}
