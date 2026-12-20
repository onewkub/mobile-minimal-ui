import { dropPayload } from "./win-helpers.js";

/** Reads and writes the 36 Shortcut Slots through the client's hidden ShortCut component. */
export const ROW_SIZE = 9;
export const ROW_COUNT = 4;

const slotElement = (components, index) =>
  components.get("ShortCut")?.root?.querySelector(`.container[data-index="${index}"]`) || null;

/** `amount` is the item count or the skill level. A slot with no icon is empty: the client
 * leaves the old tooltip on a cleared slot, and draws nothing for a used-up item. */
export function readSlot(components, index) {
  const el = slotElement(components, index);
  const image = el?.querySelector(".img")?.style.backgroundImage || "";
  if (!image) return { index, image: "", name: "", amount: "" };
  return {
    index,
    image,
    // The client prefixes the key binding: "[ F1 ] Red Potion".
    name: (el.getAttribute("data-tooltip") || "").replace(/^\[ .*? \] /, ""),
    amount: el.querySelector(".amount")?.textContent?.trim() || "",
  };
}

export function readSlots(components) {
  return Array.from({ length: ROW_SIZE * ROW_COUNT }, (_, index) => readSlot(components, index));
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

/** The level choice for a slot, or null. A slot names what it holds but not its id. */
export function levelControl(slot, skills) {
  if (!slot?.image) return null;
  const skill = skills.find((entry) => entry.selectable && entry.name === slot.name);
  return skill ? { id: skill.id, level: Number(slot.amount), max: skill.level } : null;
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
