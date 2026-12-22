import { dragData, dropPayload } from "./win-helpers.js";

/** Reads and writes the 36 Shortcut Slots through the client's hidden ShortCut component. */
export const ROW_SIZE = 9;
export const ROW_COUNT = 4;
export const slotIndex = (row, column) => row * ROW_SIZE + column;
export const rowOf = (index) => Math.floor(index / ROW_SIZE);

export const slotElement = (components, index) =>
  components.get("ShortCut")?.root?.querySelector(`.container[data-index="${index}"]`) || null;

/** The name in a slot's tooltip. The client prefixes the bound key, which may itself be a
 * bracket: "[ F1 ] Red Potion", "[ ] ] Heal". */
export const tooltipName = (tooltip) => String(tooltip || "").replace(/^\[ .*? \] /, "").trim();

/** `amount` is the item count or the skill level. A slot with no icon is empty: the client
 * leaves the old tooltip on a cleared slot, and draws nothing for a used-up item. */
export function readSlot(components, index) {
  const el = slotElement(components, index);
  const image = el?.querySelector(".img")?.style.backgroundImage || "";
  if (!image) return { index, image: "", name: "", amount: "" };
  return {
    index,
    image,
    name: tooltipName(el.getAttribute("data-tooltip")),
    amount: el.querySelector(".amount")?.textContent?.trim() || "",
  };
}

export function readSlots(components) {
  return Array.from({ length: ROW_SIZE * ROW_COUNT }, (_, index) => readSlot(components, index));
}

/** The Shortcut Row the Row Switcher goes to from `row`: the next one with anything in it,
 * or `row` itself when every other one is empty. */
export function nextFilledRow(components, row) {
  for (let step = 1; step < ROW_COUNT; step++) {
    const next = (row + step) % ROW_COUNT;
    for (let column = 0; column < ROW_SIZE; column++) {
      if (readSlot(components, slotIndex(next, column)).image) return next;
    }
  }
  return row;
}

/** The bridge cannot clear a slot, so this drops what a drag from the shortcut bar would
 * carry for a slot holding nothing (ADR 0005). */
export function clearSlot(components, index) {
  return dropPayload(slotElement(components, index), {
    type: "item",
    from: "ShortCut",
    data: { isSkill: false, ID: 0, count: 0 },
  });
}

/** The character's learned active skills, read from the client's skill list. Homunculus,
 * Mercenary and Guild skills live in other components, so they are not listed. */
export function readSkills(components) {
  const root = (components.get("SkillListV2") || components.get("SkillList"))?.root;
  const skills = new Map();
  for (const row of root?.querySelectorAll(".content .skill[data-index]") || []) {
    const id = Number(row.getAttribute("data-index"));
    if (skills.has(id) || !row.classList.contains("active")) continue;
    const selectable = Boolean(row.querySelector(".currentUp"));
    // A selectable row shows the chosen level as current and the learned level as max.
    const level = Number(row.querySelector(selectable ? ".level .max" : ".level .current")?.textContent);
    skills.set(id, {
      id,
      name: row.querySelector(".name")?.childNodes[0]?.textContent.trim() || "",
      icon: row.querySelector(".icon img")?.getAttribute("src") || "",
      level,
      selectable,
    });
  }
  return [...skills.values()];
}

/** What the client keeps for a filled slot: `{isSkill, id}`, or null. The slot itself draws
 * skills and items alike, so this asks for what a drag from it would carry. */
export function readSlotContent(components, index) {
  const icon = slotElement(components, index)?.querySelector(".icon");
  const data = icon ? dragData(icon) : null;
  return data ? { isSkill: Boolean(data.isSkill), id: data.ID } : null;
}

/** The level choice for a slot, or null. `content` is what `readSlotContent` says is in it. `down` and
 * `up` are the nearest levels no other slot in its Shortcut Row holds for the skill, or null:
 * the client empties any slot in the row that holds the same skill at the level written. */
export function levelControl(slots, index, skills, content) {
  const slot = slots[index];
  if (!slot?.image || !content?.isSkill) return null;
  const skill = skills.find((entry) => entry.selectable && entry.id === content.id);
  if (!skill) return null;
  const level = Number(slot.amount);
  const taken = new Set(slots
    .filter((other) => other.index !== index && rowOf(other.index) === rowOf(index))
    .filter((other) => other.image === slot.image && other.name === slot.name)
    .map((other) => Number(other.amount)));
  const nearest = (step) => {
    for (let next = level + step; next >= 1 && next <= skill.level; next += step) {
      if (!taken.has(next)) return next;
    }
    return null;
  };
  return { id: skill.id, level, max: skill.level, down: nearest(-1), up: nearest(1) };
}

/** The bridge places a skill at the level selected in the skill list, or the highest. */
export function placeSkill(api, index, id) {
  return Boolean(api?.actions?.perform?.("shortcut:assign", { slot: index, kind: "skill", id }));
}

/** The bridge cannot choose a level, so this drops what a drag from the skill list
 * would carry (ADR 0005). */
export function setSlotLevel(components, index, { id, max }, level) {
  if (level < 1 || level > max) return false;
  return dropPayload(slotElement(components, index), {
    type: "skill",
    from: "SkillList",
    data: { SKID: id, selectedLevel: level },
  });
}

/** The client's item type numbers, by the tab of the list they belong to. */
const ITEM_KINDS = new Map([
  [0, "use"], [2, "use"], [11, "use"], [18, "use"],
  [4, "equip"], [5, "equip"], [7, "equip"], [8, "equip"], [12, "equip"],
]);

/** The Bag tab the client saved last, for when the Bag itself does not show which is open: no
 * tab is highlighted until the player taps one (ADR 0005). */
export function savedBagTab() {
  try {
    const saved = localStorage.getItem("InventoryV3") || localStorage.getItem("ragnarok:phone:InventoryV3");
    return JSON.parse(saved)?.tab;
  } catch {
    return undefined;
  }
}

/** The items of every Bag tab. The client draws only the open tab, so each tab is opened in
 * turn and the player's is opened again, all before the screen is next painted. The elements
 * shown before are then put back, so whatever marks one as selected still holds it.
 * `rememberedTab` settles which one that was while no tab is highlighted and several look alike. */
function readBagTabs(root, rememberedTab) {
  const tabs = [...(root?.querySelectorAll(".tabs button") || [])];
  const content = root?.querySelector(".container .content");
  if (!content || !tabs.length) return [];
  const scroll = root.querySelector(".scroll-host");
  const scrollTop = scroll?.scrollTop;
  const shown = () => [...content.querySelectorAll(".item")];
  const signature = () => shown().map((el) => el.getAttribute("data-index")).join();
  const open = (tab) => tab.dispatchEvent(new Event("mousedown", { cancelable: true }));

  const before = signature();
  const drawn = [...content.childNodes];
  let current = tabs.findIndex((tab) => tab.classList.contains("selected"));
  const alike = [];
  const items = [];
  tabs.forEach((tab, index) => {
    open(tab);
    if (signature() === before) alike.push(index);
    for (const el of shown()) {
      const data = dragData(el);
      if (data) items.push(data);
    }
  });
  if (current < 0) current = alike.includes(rememberedTab) ? rememberedTab : alike[0] ?? 0;
  open(tabs[current]);
  content.replaceChildren(...drawn);
  if (scroll) scroll.scrollTop = scrollTop;
  return items;
}

const bagRoot = (components) => (components.get("InventoryV3") || components.get("Inventory"))?.root;

/** What can go in a slot from the Bag: `{use, equip}`, one `{id, bagIndex, count, unidentified}`
 * per item type, where `bagIndex` is the Bag item to place. Worn equipment is not in the Bag. */
export function readBag(components, rememberedTab = savedBagTab()) {
  const types = new Map();
  for (const item of readBagTabs(bagRoot(components), rememberedTab)) {
    const kind = ITEM_KINDS.get(item.type);
    if (!kind || (item.WearState && kind === "equip")) continue;
    const unidentified = !item.IsIdentified;
    const entry = types.get(item.ITID);
    if (!entry) {
      types.set(item.ITID, { kind, id: item.ITID, bagIndex: item.index, count: item.count || 1, unidentified });
      continue;
    }
    entry.count += item.count || 1;
    if (entry.unidentified && !unidentified) Object.assign(entry, { bagIndex: item.index, unidentified });
  }
  const of = (wanted) => [...types.values()]
    .filter((entry) => entry.kind === wanted)
    .map(({ kind, ...entry }) => entry);
  return { use: of("use"), equip: of("equip") };
}

/** Cheap to read, and different after most Bag changes: what the open tab shows and the
 * client's item total. Reading the whole Bag reopens its tabs, so it waits for this. */
export function bagStamp(components) {
  const root = bagRoot(components);
  const shown = [...(root?.querySelectorAll(".container .content .item") || [])]
    .map((el) => `${el.getAttribute("data-index")}:${el.querySelector(".count")?.textContent || ""}`);
  return `${root?.querySelector(".ncnt")?.textContent || ""}|${shown.join()}`;
}

/** `bagIndex` is the item's place in the Bag; the slot keeps its item type. */
export function placeItem(api, index, bagIndex) {
  return Boolean(api?.actions?.perform?.("shortcut:assign", { slot: index, kind: "item", id: bagIndex }));
}

/** The entry to hold for a Bag item element, or null for one that cannot go in a slot. */
export function holdItem(el) {
  const item = el ? dragData(el) : null;
  const kind = item && ITEM_KINDS.get(item.type);
  if (!kind || (item.WearState && kind === "equip")) return null;
  return { kind: "item", id: item.ITID, bagIndex: item.index, count: item.count || 1, unidentified: !item.IsIdentified };
}

/** The entry to hold for a skill, or null unless it is a learned active skill. */
export function holdSkill(components, id) {
  return readSkills(components).some((skill) => skill.id === id) ? { kind: "skill", id } : null;
}

/** What the player holds, as it can be placed now, or null if the Bag no longer has that item
 * type. The Bag may have changed since the pick, so the item's place in it is found again. */
export function findHeld(components, held) {
  if (held.kind === "skill") return held;
  const { use, equip } = readBag(components);
  const item = [...use, ...equip].find((entry) => entry.id === held.id);
  return item ? { ...held, bagIndex: item.bagIndex } : null;
}

/** Places what the player holds, from the Skill Tree or the Bag: `{kind: "skill", id}` or
 * `{kind: "item", id, bagIndex}` with the item type and its place in the Bag. */
export function placeHeld(api, slot, held) {
  return held.kind === "skill" ? placeSkill(api, slot, held.id) : placeItem(api, slot, held.bagIndex);
}
