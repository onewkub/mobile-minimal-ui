// Decides who a tapped Skill Orb should cast on. The client's touch targeting
// sends every targeted skill to whatever is focused, so a Heal would land on a
// monster and a dead one would swallow the next skill.
import { SKILL_TARGETS } from "./skill-targets.js";

const KIND_BY_ID = new Map(
  Object.entries(SKILL_TARGETS).flatMap(([kind, ids]) => ids.map((id) => [id, kind])),
);

// Job ids of players (and the homunculus and mercenary a support skill can reach).
const isPlayerClass = (c) => (c >= 0 && c < 45) || (c >= 4000 && c < 4400) || (c >= 6000 && c < 7000);
const isNpcClass = (c) => (c >= 45 && c < 1000) || (c >= 10000 && c < 20000);

// The client drops a removed entity's id to -1 but keeps it focused.
export const isGone = (target) =>
  !target || target.id <= 0 || (target.hp === 0 && !isPlayerClass(target.class));

export const isEnemy = (target, playerId) =>
  !isGone(target) && !isNpcClass(target.class) && (playerId === undefined || target.id !== playerId);

const isAlly = (target, playerId) =>
  Boolean(target) && target.id > 0 && target.id !== playerId && isPlayerClass(target.class);

// Skill names as the client's skill lists show them, which is what a slot's tooltip carries.
export function readSkillIds(components) {
  const ids = new Map();
  for (const comp of components.values()) {
    if (!/^SkillList/.test(comp?.name || "")) continue;
    for (const skill of comp.root?.querySelectorAll(".skill[data-index]") || []) {
      const name = skill.querySelector(".name")?.childNodes?.[0]?.textContent?.trim();
      if (name) ids.set(name, Number(skill.getAttribute("data-index")));
    }
  }
  return ids;
}

// "other" covers items, empty slots and skills the table does not know.
export function skillKind(tooltip, ids) {
  const name = String(tooltip || "").replace(/^\[[^\]]*\]\s*/, "").trim();
  return KIND_BY_ID.get(ids.get(name)) || "other";
}

// "cast": use the slot as it is. "lock": focus a monster first. "self": put it
// on the caster. "pick": let the player tap the target.
export function planCast(kind, target, playerId) {
  if (kind === "attack") return isEnemy(target, playerId) ? "cast" : "lock";
  if (kind === "support") return isAlly(target, playerId) ? "cast" : "self";
  if (kind === "others") return isAlly(target, playerId) ? "cast" : "pick";
  if (kind === "trap") return "pick";
  return "cast";
}
