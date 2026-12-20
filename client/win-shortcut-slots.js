/** The Shortcut Slots window: all four Shortcut Rows, and Clear for the selected slot. */
import { ROW_COUNT, ROW_SIZE, clearSlot, readSlots } from "./shortcut-slots.js";
import { attachOverlayPropagationGuard } from "./win-helpers.js";

const slotName = (index) => `Row ${Math.floor(index / ROW_SIZE) + 1} · F${(index % ROW_SIZE) + 1}`;

export const SHORTCUT_SLOTS_CSS = `
  :host {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 5300;
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    color: var(--moba-c-text);
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  * { box-sizing: border-box; }
  .ss-window {
    position: fixed;
    top: calc(var(--ro-view-top, 0px) + var(--ro-view-height, 100dvh) / 2);
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(760px, calc(var(--ro-view-width, 100vw) - 20px));
    max-height: calc(var(--ro-view-height, 100dvh) - 20px);
    display: flex;
    flex-direction: column;
    pointer-events: auto;
    border-radius: 16px;
    background:
      radial-gradient(circle at 50% 0%, var(--moba-c-accent-14), transparent 60%),
      linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96));
    background-color: var(--moba-c-window-base);
    border: 1.5px solid var(--moba-c-line-34);
    box-shadow: 0 22px 55px var(--moba-c-drop-78), inset 0 1px 0 var(--moba-c-glint-22);
    backdrop-filter: var(--moba-t-win-blur-lg, none);
    overflow: hidden;
  }
  .ss-window[hidden] { display: none; }
  .ss-header, .ss-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    flex: none;
  }
  .ss-header {
    border-bottom: 1px solid var(--moba-c-line-16);
    background-color: var(--moba-c-drawer-titlebar-bg);
    background-image: var(--moba-t-titlebar-image, none);
  }
  .ss-title { font-size: 15px; font-weight: 700; color: var(--moba-c-titlebar-text); }
  button { font-family: inherit; cursor: pointer; touch-action: manipulation; }
  .ss-close {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    border: 1px solid var(--moba-c-line-28);
    background: var(--moba-c-close-btn-bg-08);
    color: var(--moba-c-close-glyph);
    font-size: 14px;
  }
  .ss-grid {
    display: grid;
    grid-template-columns: 22px repeat(4, minmax(0, 1fr)) 10px repeat(5, minmax(0, 1fr));
    gap: 6px;
    align-items: center;
    padding: 12px 14px;
    overflow: auto;
    min-height: 0;
  }
  .ss-key, .ss-row {
    font-size: 11px;
    font-weight: 700;
    text-align: center;
    color: var(--moba-c-text-soft);
  }
  .ss-row { align-self: stretch; display: flex; align-items: center; justify-content: center; border-radius: 6px; }
  .ss-row.current { background: var(--moba-c-gold-fill-28); color: var(--moba-c-gold-text); }
  .ss-slot {
    position: relative;
    aspect-ratio: 1;
    min-width: 0;
    padding: 0;
    border-radius: 10px;
    border: 1.5px solid var(--moba-c-line-25);
    background: linear-gradient(180deg, var(--moba-c-tile-top), var(--moba-c-tile-bottom));
    color: var(--moba-c-text);
  }
  .ss-slot.orb { border-radius: 50%; }
  .ss-slot.current { border-color: var(--moba-c-gold); background: var(--moba-c-gold-fill-16); }
  .ss-slot.selected { border-color: var(--moba-c-accent-line-100); box-shadow: 0 0 0 3px var(--moba-c-accent-24); }
  .ss-icon {
    position: absolute;
    inset: 18%;
    background: center / contain no-repeat;
    image-rendering: pixelated;
    pointer-events: none;
  }
  .ss-amount {
    position: absolute;
    right: 3px;
    bottom: 2px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.2;
    padding: 0 3px;
    border-radius: 5px;
    background: var(--moba-c-window-base);
    color: var(--moba-c-text);
    pointer-events: none;
  }
  .ss-amount:empty { display: none; }
  .ss-footer { border-top: 1px solid var(--moba-c-line-16); }
  .ss-selected { font-size: 13px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ss-clear {
    min-width: 96px;
    min-height: 40px;
    flex: none;
    border-radius: 10px;
    border: 1px solid var(--moba-c-gold-line-48);
    background: var(--moba-c-gold-fill-16);
    color: var(--moba-c-text);
    font-size: 13px;
    font-weight: 700;
  }
  .ss-clear:disabled { opacity: 0.45; cursor: default; }
`;

export function createShortcutSlotsWindow({ api, components, listen, getActiveRow }) {
  const columns = Array.from({ length: ROW_SIZE }, (_, column) => column);
  // F1-F4 are the Skill Orbs: round, and a spacer column keeps them apart from F5-F9.
  const spaced = (cells) => [...cells.slice(0, 4), "<span></span>", ...cells.slice(4)].join("");
  const gridHtml = [
    "<span></span>",
    spaced(columns.map((column) => `<span class="ss-key">F${column + 1}</span>`)),
    ...Array.from({ length: ROW_COUNT }, (_, row) =>
      `<span class="ss-row" data-row="${row}">${row + 1}</span>` +
      spaced(columns.map((column) =>
        `<button type="button" class="ss-slot${column < 4 ? " orb" : ""}" data-index="${row * ROW_SIZE + column}">` +
        `<span class="ss-icon"></span><span class="ss-amount"></span></button>`)),
    ),
  ].join("");

  const host = document.createElement("div");
  host.id = "ro-moba-shortcut-slots";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>${SHORTCUT_SLOTS_CSS}</style>
    <div class="ss-window" hidden role="dialog" aria-label="Shortcut Slots">
      <div class="ss-header">
        <span class="ss-title">Shortcut Slots</span>
        <button type="button" class="ss-close" aria-label="Close Shortcut Slots">✕</button>
      </div>
      <div class="ss-grid">${gridHtml}</div>
      <div class="ss-footer">
        <span class="ss-selected" aria-live="polite"></span>
        <button type="button" class="ss-clear">Clear</button>
      </div>
    </div>
  `;
  document.body.appendChild(host);
  api?.cleanup?.(() => host.remove());

  const windowEl = root.querySelector(".ss-window");
  const selectedEl = root.querySelector(".ss-selected");
  const clearBtn = root.querySelector(".ss-clear");
  const slotButtons = [...root.querySelectorAll(".ss-slot")];
  const rowLabels = [...root.querySelectorAll(".ss-row")];
  let selected = null;

  // Runs on every HUD sync, so the DOM is only written where something changed.
  const setText = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const render = () => {
    if (windowEl.hidden) return;
    const slots = readSlots(components);
    const activeRow = getActiveRow();
    for (const label of rowLabels) label.classList.toggle("current", Number(label.dataset.row) === activeRow);
    slots.forEach(({ index, image, name, amount }) => {
      const button = slotButtons[index];
      const icon = button.firstElementChild;
      if (button.dataset.image !== image) {
        button.dataset.image = image;
        icon.style.backgroundImage = image;
      }
      setText(button.lastElementChild, amount);
      button.classList.toggle("current", Math.floor(index / ROW_SIZE) === activeRow);
      button.classList.toggle("selected", index === selected);
      button.setAttribute("aria-pressed", String(index === selected));
      const label = `${slotName(index)}: ${name || "empty"}`;
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
    });
    setText(
      selectedEl,
      selected === null ? "Tap a slot to select it" : `${slotName(selected)} — ${slots[selected].name || "empty"}`,
    );
    clearBtn.disabled = selected === null;
  };

  const open = (index = null) => {
    selected = index;
    windowEl.hidden = false;
    render();
  };
  const close = () => {
    windowEl.hidden = true;
  };

  attachOverlayPropagationGuard(root, listen);
  listen(root.querySelector(".ss-close"), "click", close);
  listen(clearBtn, "click", () => {
    if (selected === null) return;
    clearSlot(components, selected);
    render();
  });
  for (const button of slotButtons) {
    listen(button, "click", () => {
      selected = Number(button.dataset.index);
      render();
    });
  }

  return { open, close, sync: render };
}
