import { PAIR_VARS_CSS, dragItemOnto } from "./win-helpers.js";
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
});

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
    /* The game puts its item buttons under the window: close the frame around them. */
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3:has(~ .ro-mobile-toolbar) {
      border-bottom: none !important;
      border-bottom-left-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 ~ .ro-mobile-toolbar {
      background-color: var(--moba-c-window-base) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      border-radius: 0 0 16px 16px !important;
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
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-open="1"] button[data-moba-qs-item="1"] {
      display: inline-flex !important;
      background: linear-gradient(170deg, var(--moba-c-surface-top-96), var(--moba-c-menu-bottom-98)) !important;
      border: 1px solid var(--moba-c-line-50) !important;
      padding: 0 10px !important;
      font-size: 12px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar .moba-qs-toggle {
      margin-left: auto !important;
      background: linear-gradient(180deg, var(--moba-c-accent-24), var(--moba-c-accent-deep-24)) !important;
      border: 1px solid var(--moba-c-accent-line-52) !important;
      color: var(--moba-c-control-text) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-hide="1"] .moba-qs-toggle,
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-hide="1"] button[data-moba-qs-item="1"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar output {
      display: none !important;
    }
  `;
}

export function attachInvToolbarEnhancer(root, api, listen, components) {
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

  const updateTabContext = (toolbar) => {
    if (!toolbar) return;
    const tabs = Array.from(root.querySelectorAll("#InventoryV3 .tabs .tab"));
    if (!tabs.length) {
      toolbar.removeAttribute("data-moba-qs-hide");
      return;
    }
    const activeIdx = tabs.findIndex(
      (t) =>
        t.classList.contains("selected") ||
        t.classList.contains("on") ||
        t.classList.contains("active") ||
        t.getAttribute("aria-selected") === "true"
    );
    const hideQuickSlot = activeIdx === 1 || activeIdx === 2;
    if (hideQuickSlot) {
      toolbar.setAttribute("data-moba-qs-hide", "1");
      toolbar.removeAttribute("data-moba-qs-open");
    } else {
      toolbar.removeAttribute("data-moba-qs-hide");
    }
  };

  const syncToolbar = () => {
    const toolbar = root.querySelector(".ro-mobile-toolbar");
    if (!toolbar) return;

    const setBtns = Array.from(toolbar.querySelectorAll("button")).filter((b) =>
      /^Set\s*F\d+$/i.test((b.textContent || "").trim())
    );
    for (const btn of setBtns) {
      if (btn.dataset.mobaQsItem !== "1") {
        btn.dataset.mobaQsItem = "1";
        listen(btn, "click", () => toolbar.removeAttribute("data-moba-qs-open"));
      }
    }

    if (setBtns.length && !toolbar.querySelector(".moba-qs-toggle")) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "moba-qs-toggle";
      toggle.textContent = "Quick Slot ▾";
      listen(toggle, "click", (e) => {
        e.stopPropagation();
        if (toolbar.getAttribute("data-moba-qs-open") === "1") {
          toolbar.removeAttribute("data-moba-qs-open");
        } else {
          toolbar.setAttribute("data-moba-qs-open", "1");
        }
      });
      toolbar.appendChild(toggle);
    }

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
