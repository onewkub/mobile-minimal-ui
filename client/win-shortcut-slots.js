/** The Shortcut Slots window: all four Shortcut Rows, the skills and Bag items that can go in
 * them, and Clear and level choice for the selected slot. Opened holding a skill or item (from the
 * Skill Tree or the Bag), it shows only the slots, and one tap places it and closes. */
import {
  ROW_COUNT, ROW_SIZE, bagStamp, clearSlot, findHeld, levelControl, placeHeld, placeItem, placeSkill, readBag,
  readSlotContent, readSkills, readSlots, rowOf, setSlotLevel, slotIndex,
} from "./shortcut-slots.js";
import { phoneOnly } from "./phone-layout.js";
import { attachOverlayPropagationGuard } from "./win-helpers.js";

// A stack on a Bag tab that is not open changes without a trace in the page, so the Use list's
// counts are also read again this often.
const RECOUNT_MS = 2000;
const TABS = { skill: "Skill", use: "Use", equip: "Equip" };
const EMPTY_LIST = {
  skill: "No active skills learned",
  use: "No usable items in the Bag",
  equip: "No equipment in the Bag",
};

const slotName = (index) => `Row ${rowOf(index) + 1} · F${(index % ROW_SIZE) + 1}`;

// A phone is 370px high or less, so the four Shortcut Rows share the height with the title, the footer
// and Clear: slots take a fixed height instead of staying square, and the chrome and list tighten.
const SHORTCUT_SLOTS_PHONE_CSS = phoneOnly(`
  .ss-window {
    width: min(980px, calc(var(--ro-view-width, 100vw) - 12px));
    max-height: calc(var(--ro-view-height, 100dvh) - 8px);
    border-radius: 12px;
  }
  .ss-header, .ss-footer {
    gap: 8px;
    padding: 4px 10px;
  }
  .ss-title { font-size: 14px; }
  .ss-close {
    width: 28px;
    height: 28px;
  }
  .ss-list { width: 200px; }
  .ss-tabs { padding: 6px 8px 4px; }
  .ss-tab { min-height: 32px; }
  .ss-entries {
    gap: 4px;
    padding: 0 8px 8px;
  }
  .ss-entry { min-height: 36px; }
  .ss-grid {
    gap: 4px;
    padding: 6px 10px;
  }
  .ss-slot {
    aspect-ratio: auto;
    height: 38px;
  }
  .ss-slot.orb {
    width: 38px;
    justify-self: center;
  }
  .ss-held { min-height: 32px; }
  .ss-minus, .ss-plus {
    width: 36px;
    height: 36px;
  }
  .ss-clear {
    min-width: 84px;
    min-height: 36px;
  }
`);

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
    width: min(980px, calc(var(--ro-view-width, 100vw) - 20px));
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
  .ss-body { display: flex; min-height: 0; flex: 1; }
  .ss-list {
    width: 220px;
    flex: none;
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-left: 1px solid var(--moba-c-line-16);
  }
  .ss-list[hidden], .ss-actions[hidden] { display: none; }
  .ss-tabs { display: flex; gap: 6px; padding: 10px 12px 8px; flex: none; }
  .ss-tab {
    flex: 1;
    min-width: 0;
    min-height: 40px;
    border-radius: 8px;
    border: 1px solid var(--moba-c-line-25);
    background: linear-gradient(180deg, var(--moba-c-tile-top), var(--moba-c-tile-bottom));
    color: var(--moba-c-text-soft);
    font-size: 12px;
    font-weight: 700;
  }
  .ss-tab[aria-selected="true"] {
    border-color: var(--moba-c-gold-line-48);
    background: var(--moba-c-gold-fill-28);
    color: var(--moba-c-gold-text);
  }
  .ss-entries {
    flex: 1 1 0;
    min-height: 0;
    overflow: auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    align-content: start;
    padding: 0 12px 12px;
  }
  .ss-entry {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 8px;
    border-radius: 10px;
    border: 1px solid var(--moba-c-line-25);
    background: linear-gradient(180deg, var(--moba-c-tile-top), var(--moba-c-tile-bottom));
    color: var(--moba-c-text);
    font-size: 12px;
    font-weight: 600;
    text-align: left;
  }
  .ss-entry img { width: 26px; height: 26px; flex: none; image-rendering: pixelated; }
  .ss-entry img:not([src]) { visibility: hidden; }
  .ss-entry span { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ss-entry small { color: var(--moba-c-text-soft); font-size: 11px; }
  .ss-entry:disabled { opacity: 0.45; cursor: default; }
  .ss-empty { font-size: 12px; color: var(--moba-c-text-soft); }
  @media (orientation: portrait) {
    .ss-tabs { max-width: 360px; width: 100%; }
    .ss-body { flex-direction: column; }
    .ss-list { width: auto; height: 38vh; border-left: 0; border-top: 1px solid var(--moba-c-line-16); }
    .ss-entries { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
  }
  .ss-grid {
    flex: 1;
    min-width: 0;
    align-content: start;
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
  .ss-held { display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 40px; }
  .ss-held img { width: 26px; height: 26px; flex: none; image-rendering: pixelated; }
  .ss-held img[hidden] { display: none; }
  .ss-selected { font-size: 13px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ss-actions { display: flex; align-items: center; gap: 10px; flex: none; }
  .ss-level { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; }
  .ss-level[hidden] { display: none; }
  .ss-level-text { min-width: 44px; text-align: center; }
  .ss-minus, .ss-plus {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    border: 1px solid var(--moba-c-line-28);
    background: var(--moba-c-close-btn-bg-08);
    color: var(--moba-c-text);
    font-size: 18px;
  }
  .ss-minus:disabled, .ss-plus:disabled { opacity: 0.45; cursor: default; }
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
` + SHORTCUT_SLOTS_PHONE_CSS;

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
        `<button type="button" class="ss-slot${column < 4 ? " orb" : ""}" data-index="${slotIndex(row, column)}">` +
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
      <div class="ss-body">
        <div class="ss-grid">${gridHtml}</div>
        <div class="ss-list">
          <div class="ss-tabs" role="tablist">${Object.entries(TABS).map(([tab, label]) =>
            `<button type="button" class="ss-tab" role="tab" data-tab="${tab}">${label}</button>`).join("")}</div>
          <div class="ss-entries"></div>
        </div>
      </div>
      <div class="ss-footer">
        <div class="ss-held">
          <img class="ss-held-icon" alt="" hidden>
          <span class="ss-selected" aria-live="polite"></span>
        </div>
        <div class="ss-actions">
          <span class="ss-level" hidden>
            <button type="button" class="ss-minus" aria-label="Lower skill level">−</button>
            <span class="ss-level-text" aria-live="polite"></span>
            <button type="button" class="ss-plus" aria-label="Raise skill level">+</button>
          </span>
          <button type="button" class="ss-clear">Clear</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(host);
  api?.cleanup?.(() => host.remove());

  const windowEl = root.querySelector(".ss-window");
  const selectedEl = root.querySelector(".ss-selected");
  const heldIcon = root.querySelector(".ss-held-icon");
  const listEl = root.querySelector(".ss-list");
  const actionsEl = root.querySelector(".ss-actions");
  const clearBtn = root.querySelector(".ss-clear");
  const slotButtons = [...root.querySelectorAll(".ss-slot")];
  const rowLabels = [...root.querySelectorAll(".ss-row")];
  const entriesEl = root.querySelector(".ss-entries");
  const tabButtons = [...root.querySelectorAll(".ss-tab")];
  const levelEl = root.querySelector(".ss-level");
  const levelText = root.querySelector(".ss-level-text");
  const minusBtn = root.querySelector(".ss-minus");
  const plusBtn = root.querySelector(".ss-plus");
  let selected = null;
  let holding = null; // what the Skill Tree or the Bag opened the window with
  let level = null; // the selected slot's level choice, or null when it has none
  let listed = null;
  let tab = "skill";
  let bag = null; // the Bag as last read, or null to read it again
  let bagSeen = "";
  let bagReadAt = 0;
  let lastRead = { seen: "", content: null }; // what is in the selected slot, as last read
  const icons = new Map(); // item type -> promise of its icon URL

  // Runs on every HUD sync, so the DOM is only written where something changed.
  const setText = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const itemIcon = (id) => {
    if (!icons.has(id)) icons.set(id, Promise.resolve(api?.items?.icon?.(id)).catch(() => null));
    return icons.get(id);
  };
  const skillEntry = (skill) => ({ id: skill.id, name: skill.name, icon: skill.icon, note: `Lv ${skill.level}` });
  // The client's tables only name an item as identified, which would give an unknown one away.
  const itemEntry = ({ id, count, unidentified }) => ({
    id,
    name: unidentified ? "Unidentified item" : api?.items?.get?.(id)?.name || `Item ${id}`,
    icon: unidentified ? "" : itemIcon(id),
    note: tab === "use" || count > 1 ? `×${count}` : "",
  });

  // Rebuilt only when what it lists changes, so a sync does not move the list under a finger.
  const renderList = (entries) => {
    const signature = JSON.stringify([tab, entries]);
    if (signature !== listed) {
      listed = signature;
      entriesEl.replaceChildren(...entries.map((entry) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ss-entry";
        button.dataset.id = String(entry.id);
        const icon = document.createElement("img");
        icon.alt = "";
        if (typeof entry.icon === "string") {
          if (entry.icon) icon.src = entry.icon;
        } else {
          entry.icon.then((url) => { if (url) icon.src = url; });
        }
        const name = document.createElement("span");
        name.textContent = entry.name;
        const note = document.createElement("small");
        note.textContent = entry.note;
        button.append(icon, name, note);
        return button;
      }));
      if (!entries.length) {
        const empty = document.createElement("span");
        empty.className = "ss-empty";
        empty.textContent = EMPTY_LIST[tab];
        entriesEl.append(empty);
      }
    }
    for (const button of entriesEl.querySelectorAll(".ss-entry")) button.disabled = selected === null;
  };

  // The Bag is read again when it, or a slot, shows a change, and on a timer for the Use list's
  // counts. The timer waits out a drag (`_OBJ_DRAG_`), which reading the Bag would end.
  const bagItems = (slots) => {
    const seen = `${bagStamp(components)}|${slots.map((slot) => slot.amount).join()}`;
    const recount = tab === "use" && Date.now() - bagReadAt >= RECOUNT_MS && !globalThis._OBJ_DRAG_;
    if (!bag || seen !== bagSeen || recount) {
      bag = readBag(components);
      bagSeen = seen;
      bagReadAt = Date.now();
    }
    return bag;
  };

  // Reading a slot's content drags it, which would end a drag the player is making, so it is
  // read again only when the slot shows a change.
  const contentOf = (slot) => {
    if (!slot?.image) return null;
    const seen = [slot.index, slot.image, slot.name, slot.amount].join("|");
    if (seen !== lastRead.seen) lastRead = { seen, content: readSlotContent(components, slot.index) };
    return lastRead.content;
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
      button.classList.toggle("current", rowOf(index) === activeRow);
      button.classList.toggle("selected", index === selected);
      button.setAttribute("aria-pressed", String(index === selected));
      const label = `${slotName(index)}: ${name || "empty"}`;
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
    });
    listEl.hidden = actionsEl.hidden = Boolean(holding);
    // The list stays unread: reading the Bag redraws it behind the window.
    if (holding) return;
    setText(
      selectedEl,
      selected === null ? "Tap a slot to select it" : `${slotName(selected)} — ${slots[selected].name || "empty"}`,
    );
    clearBtn.disabled = selected === null;
    const skills = readSkills(components);
    for (const button of tabButtons) button.setAttribute("aria-selected", String(button.dataset.tab === tab));
    renderList(tab === "skill" ? skills.map(skillEntry) : bagItems(slots)[tab].map(itemEntry));
    level = levelControl(slots, selected, skills, contentOf(slots[selected]));
    levelEl.hidden = !level;
    if (level) {
      setText(levelText, `Lv ${level.level}`);
      minusBtn.disabled = level.down === null;
      plusBtn.disabled = level.up === null;
    }
  };

  const showHeld = () => {
    heldIcon.hidden = true;
    if (!holding) return;
    const entry = holding.kind === "skill"
      ? readSkills(components).find((skill) => skill.id === holding.id)
      : itemEntry(holding);
    setText(selectedEl, `Tap a slot to place ${entry?.name || "the skill"}`);
    const current = holding;
    Promise.resolve(entry?.icon).then((url) => {
      if (!url || holding !== current) return;
      heldIcon.src = url;
      heldIcon.hidden = false;
    });
  };

  const open = (index = null, entry = null) => {
    selected = index;
    holding = entry;
    bag = null;
    lastRead = { seen: "", content: null };
    windowEl.hidden = false;
    showHeld();
    render();
  };
  const close = () => {
    holding = null;
    windowEl.hidden = true;
  };

  attachOverlayPropagationGuard(root, listen);
  listen(root.querySelector(".ss-close"), "click", close);
  listen(clearBtn, "click", () => {
    if (selected === null) return;
    clearSlot(components, selected);
    render();
  });
  for (const button of tabButtons) {
    listen(button, "click", () => {
      tab = button.dataset.tab;
      bag = null;
      entriesEl.scrollTop = 0;
      render();
    });
  }
  // One listener on the list: its entries are rebuilt as they change.
  listen(entriesEl, "click", (event) => {
    const entry = event.target.closest(".ss-entry");
    if (!entry || selected === null) return;
    const id = Number(entry.dataset.id);
    if (tab === "skill") {
      placeSkill(api, selected, id);
    } else {
      // Read afresh: the item may have been used up, or moved in the Bag, since it was listed.
      bag = readBag(components);
      const item = bag[tab].find((candidate) => candidate.id === id);
      if (item) placeItem(api, selected, item.bagIndex);
    }
    render();
  });
  const changeLevel = (direction) => {
    if (selected === null || !level) return;
    setSlotLevel(components, selected, level, level[direction]);
    render();
  };
  listen(minusBtn, "click", () => changeLevel("down"));
  listen(plusBtn, "click", () => changeLevel("up"));
  for (const button of slotButtons) {
    listen(button, "click", () => {
      if (holding) {
        const current = findHeld(components, holding);
        if (!current) {
          setText(selectedEl, `${itemEntry(holding).name} is no longer in the Bag`);
          return;
        }
        placeHeld(api, Number(button.dataset.index), current);
        close();
        return;
      }
      selected = Number(button.dataset.index);
      render();
    });
  }

  return { open, close, sync: render };
}
