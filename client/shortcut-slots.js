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
