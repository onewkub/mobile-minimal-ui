import { dropInventoryItem, itemWindowFrameCss } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const H = `:host([data-moba-win="1"][data-moba-split="grade"])`;

// One column stays, but each part is slimmer and the tank smaller, so more of it shows at once;
// the Enhance Grade button sticks to the bottom edge while the rest scrolls.
const GRADE_PHONE_CSS = phoneOnly(`
  ${H} #EnchantGrade .container {
    gap: 4px !important;
  }
  ${H} #EnchantGrade .titlebar {
    padding: 0 6px 0 14px !important;
  }
  ${H} #EnchantGrade .titlebar::before {
    font-size: 14px;
  }
  ${H} #EnchantGrade .close_btn {
    width: 34px !important;
    height: 34px !important;
  }
  ${H} #EnchantGrade .close_btn::after {
    line-height: 32px;
    font-size: 14px;
  }
  ${H} #EnchantGrade .grade_tank_container {
    width: 84px !important;
    height: 168px !important;
  }
  ${H} #EnchantGrade:not(:has(.enchant_container .item)) .grade_tank_container {
    height: 96px !important;
  }
  ${H} #EnchantGrade .probability {
    margin-top: 4px !important;
    font-size: 16px !important;
  }
  ${H} #EnchantGrade .notification_container {
    padding: 4px 8px !important;
    font-size: 12px !important;
  }
  ${H} #EnchantGrade .material_slot {
    min-height: 52px !important;
  }
  ${H} #EnchantGrade .start_grade {
    height: 44px !important;
    margin-bottom: 4px !important;
    font-size: 14px !important;
  }
`);

// The client draws two side-by-side panels. `display: contents` turns them into
// one column, read top to bottom, without moving any element it listens on.
export const GRADE_CSS = `
  ${itemWindowFrameCss("grade")}
  ${H} .ui-component-root,
  ${H} #EnchantGrade {
    width: 100% !important;
    height: 100% !important;
    position: relative !important;
  }
  ${H} #EnchantGrade .container {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: clamp(6px, 1dvh, 10px) !important;
    padding: 0 12px !important;
    box-sizing: border-box !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    touch-action: pan-y !important;
    overscroll-behavior: contain !important;
    scrollbar-width: thin !important;
    scrollbar-color: var(--moba-c-line-50) var(--moba-c-well-40) !important;
  }
  ${H} #EnchantGrade .container > ui-image,
  ${H} #EnchantGrade .enchant_drop_proxy,
  ${H} #EnchantGrade .big_close_container {
    display: none !important;
  }
  ${H} #EnchantGrade .left_panel,
  ${H} #EnchantGrade .right_panel,
  ${H} #EnchantGrade .footer {
    display: contents !important;
  }

  ${H} #EnchantGrade .titlebar {
    order: 0 !important;
    position: sticky !important;
    top: 0 !important;
    left: 0 !important;
    z-index: 5 !important;
    width: calc(100% + 24px) !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 2px 8px 2px 14px !important;
    box-sizing: border-box !important;
    background: var(--moba-t-titlebar-solid-fill) !important;
  }
  ${H} #EnchantGrade .titlebar::before {
    content: "Grade Enhancement";
    font-size: 16px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
  }
  ${H} #EnchantGrade .close_btn {
    position: static !important;
    width: 44px !important;
    height: 44px !important;
    border-radius: 999px !important;
    background: var(--moba-c-close-btn-bg) !important;
    border: 1px solid var(--moba-c-line-42) !important;
    cursor: pointer !important;
  }
  ${H} #EnchantGrade .close_btn::after {
    content: "✕";
    display: block;
    text-align: center;
    line-height: 42px;
    font-size: 16px;
    color: var(--moba-c-grade-close-glyph);
  }

  /* Item and success chance, on the client's own tank and wheel animation. */
  ${H} #EnchantGrade .grade_tank_container {
    order: 1 !important;
    visibility: visible !important;
    position: relative !important;
    top: 0 !important;
    left: 0 !important;
    flex: 0 0 auto !important;
    width: 104px !important;
    height: 208px !important;
    margin: 0 !important;
    justify-content: flex-start !important;
    background-position: center !important;
    background-size: contain !important;
    background-repeat: no-repeat !important;
  }
  ${H} #EnchantGrade:not(:has(.enchant_container .item)) .grade_tank_container {
    height: 120px !important;
    background-image: none !important;
    border: 2px dashed var(--moba-c-accent-line-60) !important;
    border-radius: 16px !important;
  }
  ${H} #EnchantGrade:not(:has(.enchant_container .item)) .grade_tank_container::after {
    content: "Tap an item";
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: var(--moba-c-text-info-90);
  }
  ${H} #EnchantGrade .probability {
    margin: 8px 0 0 !important;
    width: 100% !important;
    height: auto !important;
    font-size: 18px !important;
    font-weight: 800 !important;
    color: var(--moba-c-text-highlight) !important;
    text-shadow: 0 1px 3px var(--moba-c-probability-shadow) !important;
  }
  /* The chance sits on the tank artwork, which is pale in both Themes. */
  ${H} #EnchantGrade .probability:not(:empty) {
    align-self: center !important;
    width: auto !important;
    padding: 2px 12px !important;
    border-radius: 999px !important;
    background: var(--moba-c-well-92) !important;
  }
  ${H} #EnchantGrade .enchant_container {
    visibility: visible !important;
    position: absolute !important;
    left: 50% !important;
    top: 50% !important;
    margin: 0 !important;
    width: 44px !important;
    height: 44px !important;
    transform: translate(-50%, -50%) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  ${H} #EnchantGrade .enchant_container .item {
    position: relative !important;
    width: 44px !important;
    height: 44px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  ${H} #EnchantGrade .item .icon {
    position: absolute !important;
    top: 50% !important;
    left: 50% !important;
    margin: -12px 0 0 -12px !important;
    width: 24px !important;
    height: 24px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  }
  ${H} #EnchantGrade .grade-wheel {
    order: 1 !important;
    flex: 0 0 auto !important;
    margin: -6px 0 !important;
    background-position: center !important;
  }
  ${H} #EnchantGrade:not(:has(.enchant_container .item)) .grade-wheel {
    visibility: hidden !important;
  }

  /* Warnings. */
  ${H} #EnchantGrade .notification_container {
    order: 2 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 2px !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    line-height: 1.3 !important;
    text-align: center !important;
    padding: 6px 8px !important;
    box-sizing: border-box !important;
    border-radius: 10px !important;
    background: var(--moba-c-notice-bg) !important;
    border: 1px solid var(--moba-c-line-22) !important;
    color: var(--moba-c-text-soft) !important;
  }
  ${H} #EnchantGrade .notification_container span[style*="de0808"] {
    color: var(--moba-c-danger-text-soft) !important;
  }
  /* The client's green for a safe attempt is unreadable on white. */
  ${H} #EnchantGrade .notification_container span[style*="00ef5a"] {
    color: var(--moba-c-server-good) !important;
  }
  ${H} #EnchantGrade .notification_container div {
    width: auto !important;
    margin: 0 !important;
    font-size: inherit !important;
  }

  ${H} #EnchantGrade .materials_container {
    order: 3 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }
  ${H} #EnchantGrade .material_slot {
    position: static !important;
    width: auto !important;
    height: auto !important;
    min-height: 64px !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 2px !important;
    padding: 4px !important;
    border-radius: 12px !important;
    background: var(--moba-c-fill-06) !important;
    border: 1.5px solid var(--moba-c-line-24) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 11.5px !important;
    font-weight: 700 !important;
    line-height: 1.2 !important;
    text-align: center !important;
    cursor: pointer !important;
  }
  ${H} #EnchantGrade .material_slot:empty {
    opacity: 0.32 !important;
    border-style: dashed !important;
    pointer-events: none !important;
  }
  ${H} #EnchantGrade .material_slot[data-moba-selected="1"] {
    border-color: var(--moba-c-accent) !important;
    background: var(--moba-c-accent-22) !important;
    box-shadow: 0 0 14px var(--moba-c-accent-30) !important;
  }
  ${H} #EnchantGrade .material_slot .item {
    position: relative !important;
    top: 0 !important;
    left: 0 !important;
    margin: 0 !important;
    width: 30px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  ${H} #EnchantGrade .material_slot[data-breakable="1"]::before {
    content: "May destroy";
    order: 1;
    color: var(--moba-c-danger-text-soft);
  }
  ${H} #EnchantGrade .material_slot[data-downgrade="1"]::after {
    content: "May downgrade";
    order: 2;
    color: var(--moba-c-downgrade-text);
  }

  /* Blessing − / + */
  ${H} #EnchantGrade .additional_materials {
    order: 4 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
  }
  ${H} #EnchantGrade .additional_materials:has(.BED_container:empty) {
    display: none !important;
  }
  ${H} #EnchantGrade .chance_panel {
    position: static !important;
  }
  ${H} #EnchantGrade .chance_panel {
    order: 2 !important;
    width: auto !important;
    height: auto !important;
    display: flex !important;
    flex-direction: row-reverse !important;
    gap: 8px !important;
  }
  ${H} #EnchantGrade .add_material_btn,
  ${H} #EnchantGrade .remove_material_btn {
    width: 48px !important;
    height: 44px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 10px !important;
    background: var(--moba-c-control-bg-50) !important;
    border: 1px solid var(--moba-c-line-40) !important;
    cursor: pointer !important;
  }
  ${H} #EnchantGrade .add_material_btn::after { content: "+"; font-size: 22px; font-weight: 700; color: var(--moba-c-text-strong); }
  ${H} #EnchantGrade .remove_material_btn::after { content: "−"; font-size: 22px; font-weight: 700; color: var(--moba-c-text-strong); }
  ${H} #EnchantGrade .BED_container {
    order: 1 !important;
    position: static !important;
    flex: 1 1 auto !important;
    width: auto !important;
    height: auto !important;
    min-height: 44px !important;
    display: flex !important;
    align-items: center !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    color: var(--moba-c-blessing-text) !important;
  }
  ${H} #EnchantGrade .BED_container .item {
    position: relative !important;
    top: 0 !important;
    left: 0 !important;
    width: 44px !important;
    height: 44px !important;
    flex-shrink: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 10px !important;
    border: 1px solid var(--moba-c-warning-line-45) !important;
  }

  ${H} #EnchantGrade .zeny_cost_container {
    order: 5 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    text-align: center !important;
    color: var(--moba-c-text-cost) !important;
    font-size: 13px !important;
    font-weight: 700 !important;
  }
  ${H} #EnchantGrade .zeny_cost_container:not(:empty)::after {
    content: " Zeny";
  }
  ${H} #EnchantGrade .start_grade {
    order: 6 !important;
    position: sticky !important;
    bottom: 8px !important;
    z-index: 4 !important;
    width: 100% !important;
    height: 52px !important;
    flex-shrink: 0 !important;
    margin: auto 0 8px !important;
    border-radius: 12px !important;
    background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
    border: 1px solid var(--moba-c-accent-line-80) !important;
    color: var(--moba-c-on-primary) !important;
    font-size: 15px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  ${H} #EnchantGrade .start_grade::after {
    content: "Enhance Grade";
  }
  ${H} #EnchantGrade:not([data-moba-ready="1"]) .start_grade {
    background: var(--moba-c-disabled-solid-bg) !important;
    border-color: var(--moba-c-disabled-line-40) !important;
    color: var(--moba-c-disabled-label) !important;
    pointer-events: none !important;
  }
  ${GRADE_PHONE_CSS}
`;

// The wheel redraws while the server's answer plays; the success or failure
// effect follows for two seconds and then the client takes the item out.
const RUNNING_MS = 3000;

function isGradeRunning(root) {
  const win = root.querySelector("#EnchantGrade");
  return Boolean(
    root.querySelector("#EnchantGrade .enchant_container .item") &&
      Date.now() - Number(win?.dataset.mobaProcessAt || 0) < RUNNING_MS,
  );
}

export function placeInGrade(comp, index) {
  const root = comp?.root;
  if (!root || isGradeRunning(root)) return;
  dropInventoryItem(root.querySelector("#EnchantGrade .enchant_drop_proxy"), index);
}

export function attachGradeEnhancer(root, api, listen) {
  const win = root.querySelector("#EnchantGrade");
  if (!win || win.dataset.mobaGradeInit === "1") return;
  win.dataset.mobaGradeInit = "1";

  const $ = (sel) => win.querySelector(sel);
  let wheelFrames = 0;
  let settleTimer = 0;
  const slots = () => [...win.querySelectorAll(".material_slot")];
  let placed = null;

  // The client wires the button to the material last clicked by replacing it,
  // and leaves the old wiring in place when the next material cannot be paid.
  const unwireStart = () => {
    const start = $(".start_grade");
    start?.replaceWith(start.cloneNode(true));
  };

  const show = (slot, ready) => {
    for (const other of slots()) other.toggleAttribute("data-moba-selected", false);
    slot?.setAttribute("data-moba-selected", "1");
    win.dataset.mobaReady = ready ? "1" : "0";
  };

  // Clicks a material and reports whether the client accepted it as payable.
  const click = (slot) => {
    const start = $(".start_grade");
    slot.click();
    return $(".start_grade") !== start;
  };

  const autoSelect = () => {
    if (!(parseFloat($(".probability")?.textContent) > 0)) return;
    const notes = $(".notification_container");
    const zeny = $(".zeny_cost_container");
    const before = { notes: [...notes.childNodes], zeny: zeny.textContent };
    const offered = slots().filter((s) => s.dataset.index !== undefined);
    const usable = offered.filter(click);
    if (usable.length === 1) {
      click(usable[0]);
      show(usable[0], true);
      return;
    }
    unwireStart();
    show(null, false);
    notes.replaceChildren(...before.notes);
    zeny.textContent = before.zeny;
  };

  // The client keeps a Blessing count from one item to the next.
  const clearBlessing = () => {
    const count = parseInt($(".BED_container .additonal_mat_amount")?.textContent, 10) || 0;
    if (!count) return;
    for (let i = 0; i <= count; i++) $(".remove_material_btn")?.click();
  };

  const sync = () => {
    const item = $(".enchant_container .item");
    if (item === placed) return;
    placed = item;
    wheelFrames = 0;
    clearTimeout(settleTimer);
    show(null, false);
    if (!item) return;
    clearBlessing();
    autoSelect();
  };

  const materials = $(".materials_container");
  let startBefore = null;
  listen(materials, "click", () => { startBefore = $(".start_grade"); }, { capture: true });
  listen(materials, "click", (e) => {
    const slot = e.target.closest(".material_slot");
    // A click from autoSelect is followed up there.
    if (!slot || slot.dataset.index === undefined || !e.isTrusted) return;
    const payable = $(".start_grade") !== startBefore;
    if (!payable) unwireStart();
    show(slot, payable && parseFloat($(".probability")?.textContent) > 0);
  });

  const itemObs = new MutationObserver(sync);
  itemObs.observe($(".enchant_container"), { childList: true });
  api.cleanup(() => itemObs.disconnect());

  // The client takes the item out after a success or a failure only. After a
  // downgrade or a break it would stay there, ready to be enhanced again.
  const takeOutAfterEffect = () => {
    const item = $(".enchant_container .item");
    // One change is the wheel loading; an attempt redraws it many times.
    if (!item || ++wheelFrames < 3) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if ($(".enchant_container .item") !== item) return;
      item.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    }, RUNNING_MS);
  };

  const wheel = $(".grade-wheel");
  if (wheel) {
    const wheelObs = new MutationObserver(() => {
      win.dataset.mobaProcessAt = String(Date.now());
      takeOutAfterEffect();
    });
    wheelObs.observe(wheel, { attributes: true, attributeFilter: ["style"] });
    api.cleanup(() => {
      wheelObs.disconnect();
      clearTimeout(settleTimer);
    });
  }
  sync();
}
