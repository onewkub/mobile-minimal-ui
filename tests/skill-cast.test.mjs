import test from "node:test";
import assert from "node:assert/strict";
import { isEnemy, isGone, lockEnemy, planCast, skillKind } from "../client/skill-cast.js";

const ME = 2000003;
const poring = { id: 110001, class: 1002, hp: -1 };
const ally = { id: 2000010, class: 4057, hp: -1 };
const npc = { id: 110500, class: 100, hp: -1 };

test("a slot's tooltip leads to the skill's target type", () => {
  const ids = new Map([["Heal", 28], ["Bash", 5], ["Hiding", 51], ["Sanctuary", 70], ["Resurrection", 54]]);
  assert.equal(skillKind("[ F1 ] Heal", ids), "support");
  assert.equal(skillKind("[ F2 ] Bash", ids), "attack");
  assert.equal(skillKind("Hiding", ids), "self");
  // The key bound to the slot can be the closing bracket itself.
  assert.equal(skillKind("[ ] ] Heal", ids), "support");
  assert.equal(skillKind("[ F4 ] Sanctuary", ids), "ground");
  assert.equal(skillKind("[ F4 ] Resurrection", ids), "others");
  assert.equal(skillKind("[ F5 ] Red Potion", ids), "other");
  assert.equal(skillKind("", ids), "other");
});

test("a dead monster or one that has left the screen is no target", () => {
  assert.equal(isGone(null), true);
  assert.equal(isGone({ id: 110001, class: 1002, hp: 0 }), true);
  assert.equal(isGone({ id: -1, class: 1002, hp: -1 }), true);
  assert.equal(isGone(poring), false);
  // A fallen player stays a target, so Resurrection can reach them.
  assert.equal(isGone({ ...ally, hp: 0 }), false);
});

test("an NPC or the player's own character is not an enemy", () => {
  assert.equal(isEnemy(poring, ME), true);
  assert.equal(isEnemy(npc, ME), false);
  assert.equal(isEnemy({ id: ME, class: 8, hp: 10 }, ME), false);
});

test("an attack skill locks a monster only when it has none", () => {
  assert.equal(planCast("attack", poring, ME), "cast");
  assert.equal(planCast("attack", null, ME), "lock");
  assert.equal(planCast("attack", { ...poring, hp: 0 }, ME), "lock");
  assert.equal(planCast("attack", npc, ME), "lock");
});

test("a support skill goes on the chosen ally and otherwise on its caster", () => {
  assert.equal(planCast("support", ally, ME), "cast");
  assert.equal(planCast("support", poring, ME), "self");
  assert.equal(planCast("support", null, ME), "self");
});

test("skills that cannot go on their caster ask the player to pick", () => {
  assert.equal(planCast("others", ally, ME), "cast");
  assert.equal(planCast("others", poring, ME), "pick");
  assert.equal(planCast("trap", poring, ME), "pick");
});

test("a ground skill is placed by dragging, never by a tap", () => {
  assert.equal(planCast("ground", null, ME), "aim");
  assert.equal(planCast("ground", poring, ME), "aim");
});

test("self skills and item slots are used as they are, whatever is targeted", () => {
  for (const kind of ["self", "other"]) {
    assert.equal(planCast(kind, null, ME), "cast");
    assert.equal(planCast(kind, poring, ME), "cast");
  }
});

test("locking a monster focuses it without attacking or walking to it", () => {
  const calls = [];
  let target = { id: -1, class: 1002, hp: -1 };
  const api = {
    actions: {
      perform: (name) => {
        calls.push(name);
        if (calls.length === 1) target = poring;
      },
      attackNearest: () => calls.push("attackNearest"),
    },
    snapshot: () => ({ target, player: { id: ME } }),
  };
  assert.equal(lockEnemy(api), true);
  assert.deepEqual(calls, ["target", "target"]);
});

test("locking reports when there is no monster", () => {
  const api = { actions: { perform: () => {} }, snapshot: () => ({ target: null, player: { id: ME } }) };
  assert.equal(lockEnemy(api), false);
});
