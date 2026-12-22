import { translateCaution } from "./enchant-caution.js";
import { itemWindowFrameCss } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const H = `:host([data-moba-win="1"][data-moba-split="enchant"])`;

// Slimmer chrome and a smaller board, so more of the results show; the action button sticks to the
// bottom edge while the rest scrolls.
const ENCHANT_PHONE_CSS = phoneOnly(`
  ${H} #Enchant .container {
    gap: 4px !important;
    padding-bottom: 4px !important;
  }
  ${H} #Enchant .titlebar {
    padding: 0 6px 0 14px !important;
  }
  ${H} #Enchant .titlebar .text {
    font-size: 14px !important;
  }
  ${H} #Enchant .titlebar .base.close {
    width: 34px !important;
    min-width: 34px !important;
    max-width: 34px !important;
    height: 34px !important;
    min-height: 34px !important;
    max-height: 34px !important;
  }
  ${H} #Enchant .item_entry {
    height: 44px !important;
    padding: 2px 8px !important;
  }
  ${H} #Enchant .action_tabs .tab {
    height: 34px !important;
  }
  ${H} #Enchant .slot_board {
    zoom: 0.8;
  }
  ${H} #Enchant .material {
    height: 40px !important;
  }
  ${H} #Enchant .material .icon {
    width: 36px !important;
    height: 36px !important;
  }
  ${H} #Enchant .action_btn {
    height: 44px !important;
    font-size: 14px !important;
  }
`);

// The client draws three columns. `display: contents` turns them into one,
// read top to bottom, without moving any element it listens on.
export const ENCHANT_CSS = `
  ${itemWindowFrameCss("enchant")}
  ${H} .ui-component-root,
  ${H} #Enchant {
    width: 100% !important;
    height: 100% !important;
    position: relative !important;
    color: var(--moba-c-text-soft) !important;
  }
  ${H} #Enchant .container {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    gap: clamp(4px, 0.8dvh, 8px) !important;
    padding: 0 10px 8px !important;
    box-sizing: border-box !important;
    background-image: none !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    touch-action: pan-y !important;
    overscroll-behavior: contain !important;
    scrollbar-width: thin !important;
    scrollbar-color: var(--moba-c-line-50) var(--moba-c-well-40) !important;
  }
  ${H} #Enchant .panel,
  ${H} #Enchant .left_panel,
  ${H} #Enchant .main_panel,
  ${H} #Enchant .tax_panel,
  ${H} #Enchant .log_panel {
    display: contents !important;
  }
  ${H} #Enchant .subpage,
  ${H} #Enchant .action_content,
  ${H} #Enchant .slot_markers,
  ${H} #Enchant .overlay {
    display: none !important;
  }

  ${H} #Enchant .titlebar {
    order: 0 !important;
    position: sticky !important;
    top: 0 !important;
    width: calc(100% + 20px) !important;
    margin: 0 -10px !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 2px 8px 2px 14px !important;
    box-sizing: border-box !important;
    background: var(--moba-t-titlebar-solid-fill) !important;
    z-index: 5 !important;
  }
  ${H} #Enchant .titlebar .text {
    display: block !important;
    font-size: 16px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-strong) !important;
  }
  ${H} #Enchant .titlebar .left { float: none !important; margin: 0 !important; }
  ${H} #Enchant .titlebar .right { position: static !important; }
  ${H} #Enchant .titlebar .clear { display: none !important; }
  ${H} #Enchant .titlebar .base.close {
    width: 44px !important;
    min-width: 44px !important;
    max-width: 44px !important;
    height: 44px !important;
    min-height: 44px !important;
    max-height: 44px !important;
    cursor: pointer !important;
  }

  /* Accepted items. */
  ${H} #Enchant .item_list {
    order: 1 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    gap: 6px !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    touch-action: pan-x !important;
    padding-bottom: 4px !important;
    scrollbar-width: thin !important;
  }
  ${H} #Enchant .item_list_empty {
    width: 100% !important;
    color: var(--moba-c-text-dim) !important;
    font-size: 13px !important;
  }
  ${H} #Enchant .item_entry {
    position: static !important;
    flex: 0 0 auto !important;
    width: 176px !important;
    height: 52px !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    padding: 4px 8px !important;
    box-sizing: border-box !important;
    border-radius: 12px !important;
    background: var(--moba-c-fill-06) !important;
    border: 1.5px solid var(--moba-c-line-24) !important;
    text-align: left !important;
  }
  ${H} #Enchant .item_entry.active {
    border-color: var(--moba-c-accent) !important;
    background: var(--moba-c-accent-22) !important;
  }
  ${H} #Enchant .item_entry .item_slot {
    position: static !important;
    flex: 0 0 auto !important;
    width: 32px !important;
    height: 40px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  }
  ${H} #Enchant .item_entry .item_info {
    position: static !important;
    display: flex !important;
    align-items: center !important;
    min-width: 0 !important;
  }
  ${H} #Enchant .item_entry .item_grade {
    position: static !important;
    flex-shrink: 0 !important;
  }
  ${H} #Enchant .item_entry .item_grade:not([style*="url"]) { display: none !important; }
  ${H} #Enchant .item_entry .item_name {
    color: var(--moba-c-text-strong) !important;
    font-size: 11.5px !important;
    line-height: 1.25 !important;
    white-space: normal !important;
    display: -webkit-box !important;
    -webkit-line-clamp: 2 !important;
    -webkit-box-orient: vertical !important;
    overflow: hidden !important;
  }

  ${H} #Enchant .action_tabs {
    order: 2 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    gap: 6px !important;
    background-image: none !important;
  }
  ${H} #Enchant .action_tabs .tab {
    position: static !important;
    width: auto !important;
    height: 44px !important;
    border-radius: 10px !important;
    background: var(--moba-c-fill-08) !important;
    border: 1px solid var(--moba-c-line-25) !important;
    color: var(--moba-c-text-dim) !important;
    font-size: 13px !important;
    font-weight: 700 !important;
  }
  ${H} #Enchant .action_tabs .tab.active {
    background: var(--moba-c-accent-30) !important;
    border-color: var(--moba-c-accent-line-80) !important;
    color: var(--moba-c-text-selected) !important;
  }
  ${H} #Enchant .action_tabs .tab.disabled { opacity: var(--moba-t-tab-disabled-opacity) !important; color: var(--moba-c-tab-disabled-text) !important; background-image: var(--moba-t-tab-disabled-fill) !important; }

  /* The item with its slots. */
  ${H} #Enchant .slot_board {
    order: 3 !important;
    position: relative !important;
    align-self: center !important;
    width: 300px !important;
    height: 176px !important;
    flex-shrink: 0 !important;
  }
  ${H} #Enchant .preview_item { top: 40px !important; }
  ${H} #Enchant .slot_list { width: 300px !important; height: 176px !important; }
  ${H} #Enchant .slot_empty { color: var(--moba-c-text-dim) !important; }
  ${H} #Enchant .slot_list:has(.slot_empty[style*="flex"]) .slot_entry { display: none !important; }
  ${H} #Enchant .slot_list .slot_entry {
    width: 48px !important;
    height: 48px !important;
    border-radius: 999px !important;
    background-image: none !important;
    background-color: var(--moba-c-socket-bg) !important;
    border: 2px solid var(--moba-c-accent-line-60) !important;
  }
  ${H} #Enchant .slot_list .slot_entry.empty { border-style: dashed !important; }
  ${H} #Enchant .slot_list .slot_entry.active {
    border-color: var(--moba-c-accent) !important;
    box-shadow: 0 0 16px var(--moba-c-accent-60) !important;
  }
  ${H} #Enchant .slot_list .slot_entry[data-slot="0"] { top: 8px !important; left: 38px !important; }
  ${H} #Enchant .slot_list .slot_entry[data-slot="1"] { top: 114px !important; left: 56px !important; }
  ${H} #Enchant .slot_list .slot_entry[data-slot="2"] { top: 114px !important; left: 196px !important; }
  ${H} #Enchant .slot_list .slot_entry[data-slot="3"] { top: 8px !important; left: 214px !important; }
  ${H} #Enchant .slot_entry .slot_icon { left: 12px !important; top: 12px !important; width: 24px !important; height: 24px !important; }

  /* Possible results. */
  ${H} #Enchant .enchant_list {
    order: 4 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex: 1 1 96px !important;
    min-height: 96px !important;
    display: grid !important;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)) !important;
    align-content: start !important;
    gap: 6px !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    touch-action: pan-y !important;
    overscroll-behavior: contain !important;
    padding: 6px !important;
    box-sizing: border-box !important;
    border-radius: 12px !important;
    background: var(--moba-c-list-bg) !important;
    border: 1px solid var(--moba-c-line-20) !important;
    scrollbar-width: thin !important;
    scrollbar-color: var(--moba-c-line-50) var(--moba-c-well-40) !important;
  }
  ${H} #Enchant .enchant_entry {
    width: auto !important;
    height: auto !important;
    min-height: 44px !important;
    margin: 0 !important;
    padding: 4px 6px !important;
    box-sizing: border-box !important;
    border-radius: 10px !important;
    background: var(--moba-c-fill-07) !important;
    border: 1px solid var(--moba-c-line-24) !important;
  }
  ${H} #Enchant .enchant_entry.disabled { opacity: 1 !important; cursor: default !important; }
  ${H} #Enchant .enchant_entry.active {
    border-color: var(--moba-c-accent) !important;
    background: var(--moba-c-accent-25) !important;
  }
  ${H} #Enchant .enchant_entry .entry_text { width: auto !important; min-width: 0 !important; }
  ${H} #Enchant .enchant_entry .entry_name {
    color: var(--moba-c-text-strong) !important;
    font-size: 12px !important;
    white-space: normal !important;
  }

  ${H} #Enchant .enchant_entry .entry_sub { color: var(--moba-c-text-entry-sub) !important; }

  ${H} #Enchant .materials_panel {
    order: 5 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
  }
  ${H} #Enchant .material_list { justify-content: center !important; }
  ${H} #Enchant .material {
    width: auto !important;
    min-width: 96px !important;
    height: 48px !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    padding: 2px 10px 2px 2px !important;
    box-sizing: border-box !important;
    border-radius: 12px !important;
    background-image: none !important;
    background-color: var(--moba-c-fill-07) !important;
    border: 1px solid var(--moba-c-line-30) !important;
  }
  ${H} #Enchant .material[data-background*="enc_off"] {
    border-color: var(--moba-c-danger-line-70) !important;
  }
  ${H} #Enchant .material .icon {
    position: static !important;
    width: 44px !important;
    height: 44px !important;
  }
  ${H} #Enchant .material .count {
    position: static !important;
    color: var(--moba-c-text-strong) !important;
    text-shadow: none !important;
    font-weight: 700 !important;
  }
  ${H} #Enchant .material[data-background*="enc_off"] .count { color: var(--moba-c-danger-text-soft) !important; }

  ${H} #Enchant .cost_panel {
    order: 6 !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
  }
  ${H} #Enchant .zeny_cost {
    text-align: center !important;
    color: var(--moba-c-text-cost) !important;
    font-size: 13px !important;
  }
  ${H} #Enchant .zeny_cost:not(:empty)::after { content: " Zeny"; }

  ${H} #Enchant .status,
  ${H} #Enchant .caution {
    flex-shrink: 0 !important;
    text-align: center !important;
    font-size: 12px !important;
    color: var(--moba-c-danger-text-soft) !important;
  }
  ${H} #Enchant .status { order: 7 !important; }
  ${H} #Enchant .caution { order: 9 !important; white-space: pre-line !important; }
  ${H} #Enchant .status:empty,
  ${H} #Enchant .caution:empty { display: none !important; }

  ${H} #Enchant .action_btn {
    order: 8 !important;
    position: sticky !important;
    bottom: 0 !important;
    z-index: 4 !important;
    left: auto !important;
    top: auto !important;
    width: 100% !important;
    height: 52px !important;
    flex-shrink: 0 !important;
    border-radius: 12px !important;
    background-image: none !important;
    background-color: var(--moba-c-primary-to) !important;
    border: 1px solid var(--moba-c-accent-line-80) !important;
    color: var(--moba-c-on-primary) !important;
    font-size: 15px !important;
    font-weight: 700 !important;
  }
  ${H} #Enchant .action_btn::after { content: attr(title); }
  ${H} #Enchant .action_btn.disabled {
    background-color: var(--moba-c-disabled-solid-bg) !important;
    border-color: var(--moba-c-disabled-line-40) !important;
    color: var(--moba-c-disabled-label) !important;
  }

  ${H} #Enchant .moba-toast,
  ${H} #Enchant .moba-confirm {
    position: absolute;
    z-index: 20;
  }
  ${H} #Enchant .moba-toast {
    left: 50%;
    top: 56px;
    transform: translateX(-50%);
    width: max-content;
    max-width: 90%;
    padding: 10px 16px;
    border-radius: 12px;
    background: var(--moba-c-danger-toast-bg);
    border: 1px solid var(--moba-c-danger-border);
    color: var(--moba-c-on-primary);
    font-size: 13px;
    font-weight: 700;
    pointer-events: none;
  }
  ${H} #Enchant .moba-confirm {
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--moba-c-scrim-75);
  }
  ${H} #Enchant .moba-confirm > div {
    width: min(340px, 90%);
    padding: 16px;
    border-radius: 16px;
    background: var(--moba-c-prompt-bg);
    border: 1.5px solid var(--moba-c-line-42);
    text-align: center;
    font-size: 14px;
    line-height: 1.4;
    color: var(--moba-c-text-strong);
  }
  ${H} #Enchant .moba-confirm button {
    min-width: 110px;
    height: 44px;
    margin: 12px 6px 0;
    border-radius: 10px;
    border: 1px solid var(--moba-c-line-42);
    background: var(--moba-c-control-bg-55);
    color: var(--moba-c-text-strong);
    font-size: 14px;
    font-weight: 700;
  }
  ${H} #Enchant .moba-confirm button[data-confirm] {
    background: var(--moba-c-danger-solid);
    border-color: var(--moba-c-danger-border);
    color: var(--moba-c-on-danger-solid);
  }
  ${ENCHANT_PHONE_CSS}
`;

const TOAST_MS = 2000;

// The client locks its close button until the server answers.
const isEnchantRunning = (root) => Boolean(root.querySelector("#Enchant .titlebar .close")?.disabled);

function toast(root, text) {
  const win = root.querySelector("#Enchant");
  win.querySelector(".moba-toast")?.remove();
  const el = document.createElement("div");
  el.className = "moba-toast";
  el.setAttribute("role", "status");
  el.textContent = text;
  win.appendChild(el);
  setTimeout(() => el.remove(), TOAST_MS);
}

export function placeInEnchant(comp, index) {
  const root = comp?.root;
  if (!root || isEnchantRunning(root)) return;
  const entry = root.querySelector(`#Enchant .item_entry[data-index="${index}"]`);
  if (entry) entry.click();
  else toast(root, "This item cannot be enchanted here.");
}

/**
 * Names in the item's four slots and its full name, read from the client's item
 * info window, opened and closed before the screen repaints. Null when the item
 * is no longer in Inventory.
 */
function readItem(components, index) {
  const list = [...components.values()].find((c) => /^Inventory/.test(c?.name || ""))?.root
    ?.querySelector(".container .content");
  if (!list) return null;
  const probe = document.createElement("div");
  probe.className = "item";
  probe.dataset.index = String(index);
  list.appendChild(probe);
  const open = () => probe.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  const info = () => {
    const comp = components.get("ItemInfo");
    return comp?.host?.isConnected ? comp.root : null;
  };
  open();
  // The client toggles the window shut when it already showed this item.
  if (!info()) open();
  probe.remove();
  const root = info();
  if (!root) return null;
  const read = {
    name: root.querySelector(".title")?.textContent.trim() || "",
    slots: [0, 1, 2, 3].map(
      (slot) => root.querySelector(`.cardlist .item[data-index="${slot}"] .name`)?.textContent.trim() || "",
    ),
  };
  root.querySelector(".close")?.click();
  return read;
}

function succeeded(attempt, slots) {
  if (attempt.action === "reset") return attempt.enchantSlots.every((i) => !slots[i]);
  const now = slots[attempt.slot] || "";
  return attempt.expected ? now === attempt.expected : Boolean(now);
}

function showResultCard(attempt, item) {
  document.getElementById("ro-moba-enchant-result")?.remove();
  const ok = item ? succeeded(attempt, item.slots) : false;
  const host = document.createElement("div");
  host.id = "ro-moba-enchant-result";
  const sr = host.attachShadow({ mode: "open" });
  sr.innerHTML = `
    <style>
      :host {
        position: fixed;
        inset: 0;
        z-index: 5300;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--moba-c-scrim-60);
        font-family: system-ui, -apple-system, sans-serif;
        touch-action: none;
      }
      button {
        width: min(380px, calc(100vw - 32px));
        max-height: calc(100dvh - 32px);
        overflow-y: auto;
        padding: 20px;
        border-radius: 16px;
        border: 2px solid var(--moba-c-result-fail-line);
        background: linear-gradient(170deg, var(--moba-c-prompt-bg), var(--moba-c-prompt-bg-end));
        color: var(--moba-c-text);
        font: inherit;
        text-align: center;
        cursor: pointer;
      }
      button.ok { border-color: var(--moba-c-result-ok-line); }
      h2 { margin: 0 0 6px; font-size: 20px; color: var(--moba-c-danger-text-soft); }
      .ok h2 { color: var(--moba-c-success-title); }
      .name { font-size: 15px; font-weight: 700; }
      ul { list-style: none; margin: 12px 0; padding: 0; font-size: 14px; line-height: 1.6; color: var(--moba-c-text-info); }
      small { color: var(--moba-c-text-muted); }
    </style>
    <button type="button">
      <h2></h2>
      <div class="name"></div>
      <ul></ul>
      <small>Tap to close</small>
    </button>
  `;
  const card = sr.querySelector("button");
  card.classList.toggle("ok", ok);
  sr.querySelector("h2").textContent = ok ? "Enchant succeeded" : "Enchant failed";
  sr.querySelector(".name").textContent = item?.name || attempt.name;
  const enchants = item ? attempt.enchantSlots.map((i) => item.slots[i]).filter(Boolean) : [];
  for (const text of enchants.length ? enchants : [item ? "No enchants" : "The item is no longer in Inventory"]) {
    const li = document.createElement("li");
    li.textContent = text;
    sr.querySelector("ul").appendChild(li);
  }
  for (const ev of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel"]) {
    sr.addEventListener(ev, (e) => e.stopPropagation());
  }
  sr.addEventListener("click", (e) => {
    e.stopPropagation();
    if (card.contains(e.target)) host.remove();
  });
  document.body.appendChild(host);
}

export function attachEnchantEnhancer(root, api, listen, components) {
  const win = root.querySelector("#Enchant");
  if (!win || win.dataset.mobaEnchantInit === "1") return;
  win.dataset.mobaEnchantInit = "1";

  const $ = (sel) => win.querySelector(sel);
  const close = $(".titlebar .close");
  let attempt = null;
  let confirmed = false;
  let resultTimer = 0;

  const snapshot = () => {
    const action = $(".action_tabs .tab.active")?.dataset.action;
    const entries = [...win.querySelectorAll(".slot_entry")];
    const enchantSlots = entries.filter((e) => !e.classList.contains("locked")).map((e) => Number(e.dataset.slot));
    const target = entries.find((e) => e.classList.contains("active"));
    const item = $(".item_entry.active");
    return {
      action,
      enchantSlots,
      // Normal and Perfect fill the next empty slot, Upgrade the chosen one.
      slot: target ? Number(target.dataset.slot) : -1,
      expected: action === "perfect" || action === "upgrade" ? $(".enchant_entry.active")?.dataset.name || "" : "",
      index: Number(item?.dataset.index),
      name: item?.querySelector(".item_name")?.textContent.trim() || "",
    };
  };

  const askReset = (button) => {
    $(".moba-confirm")?.remove();
    const box = document.createElement("div");
    box.className = "moba-confirm";
    box.innerHTML = `
      <div role="alertdialog">
        Reset removes every enchant on this item.<br />
        <button type="button" data-cancel>Cancel</button>
        <button type="button" data-confirm>Reset</button>
      </div>`;
    box.querySelector("[data-cancel]").addEventListener("click", () => box.remove());
    box.querySelector("[data-confirm]").addEventListener("click", () => {
      box.remove();
      confirmed = true;
      button.click();
      confirmed = false;
    });
    win.appendChild(box);
  };

  // Runs before the client's own listener on the button.
  listen(win, "click", (e) => {
    const button = e.target.closest(".action_btn");
    if (!button || button.classList.contains("disabled")) return;
    const next = snapshot();
    if (next.action === "reset" && !confirmed) {
      e.stopPropagation();
      askReset(button);
      return;
    }
    // A microtask would run before the client's listener on a real tap.
    setTimeout(() => {
      if (isEnchantRunning(root)) attempt = next;
    }, 0);
  }, { capture: true });

  // The result card waits for the client's effect, which dims the screen.
  const showWhenEffectEnds = (done, tries = 40) => {
    resultTimer = setTimeout(() => {
      if (tries > 0 && document.body.classList.contains("enchant-effect-active")) {
        showWhenEffectEnds(done, tries - 1);
        return;
      }
      showResultCard(done, readItem(components, done.index));
    }, 250);
  };

  const caution = $(".caution");
  if (caution) {
    const translate = () => {
      const text = translateCaution(caution.textContent);
      if (text !== caution.textContent) caution.textContent = text;
    };
    const cautionObs = new MutationObserver(translate);
    cautionObs.observe(caution, { childList: true, characterData: true, subtree: true });
    translate();
    api.cleanup(() => cautionObs.disconnect());
  }

  // The client unlocks the close button as it closes the window.
  const obs = new MutationObserver(() => {
    if (close.disabled) return;
    $(".moba-confirm")?.remove();
    if (!attempt) return;
    showWhenEffectEnds(attempt);
    attempt = null;
  });
  obs.observe(close, { attributes: true, attributeFilter: ["disabled"] });
  api.cleanup(() => {
    obs.disconnect();
    clearTimeout(resultTimer);
    document.getElementById("ro-moba-enchant-result")?.remove();
  });
}
