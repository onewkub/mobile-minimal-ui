import { test } from "node:test";
import assert from "node:assert/strict";

import { mountNpcNames } from "../client/npc-names.js";

const TYPE = { NONE: 0, LOADING: 1, COMPLETE: 2 };
const Entity = { TYPE_PC: 0, TYPE_MOB: 5, TYPE_NPC: 6, TYPE_NPC2: 12 };
const USESKILL = 1;
// Puts an actor's head in the middle of an 800x600 screen.
const CENTRED = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

class Display {
  TYPE = TYPE;
  display = false;
  fakename = "";
  canvas = { remove() {} };
  constructor(name, load) {
    this.name = name;
    this.load = load;
  }
  add() { this.display = true; }
  remove() { this.display = false; }
  render() {}
}

function actor(GID, { type = Entity.TYPE_NPC, load = TYPE.COMPLETE, job = 400, alpha = 1, name = `Npc${GID}#town` } = {}) {
  return {
    GID,
    objecttype: type,
    _job: job,
    remove_tick: 0,
    effectColor: [1, 1, 1, alpha],
    display: new Display(name, load),
    talks: 0,
    onMouseDown() { this.talks++; },
  };
}

function element() {
  return {
    style: {},
    dataset: {},
    children: [],
    parent: null,
    textContent: "",
    get isConnected() { return Boolean(this.parent); },
    appendChild(child) { child.parent = this; this.children.push(child); return child; },
    append(...all) { all.forEach((child) => this.appendChild(child)); },
    remove() {
      if (!this.parent) return;
      this.parent.children.splice(this.parent.children.indexOf(this), 1);
      this.parent = null;
    },
    getBoundingClientRect() {
      const [x, top] = this.style.translate.split(" ").map(parseFloat);
      const y = top + parseFloat(this.style.marginTop || 0);
      return { left: x - 40, right: x + 40, top: y, bottom: y + 24, width: 80, height: 24 };
    },
  };
}

/** A page, with the app's hook when `actors` are given. */
function setup({ actors = null, stored = {} } = {}) {
  const page = { sent: [], cleanups: [], body: element(), session: { FreezeUI: false }, mouse: { state: 0, MOUSE_STATE: { USESKILL } } };
  globalThis.document = { body: page.body, createElement: element };
  const list = actors || [];
  globalThis.window = { innerWidth: 800, innerHeight: 600 };
  if (actors) {
    window.roAgent = {
      modules: {
        Entity,
        EntityManager: {
          forEach: (fn) => { for (const e of list) if (fn(e) === false) return; },
          get: (gid) => list.find((e) => e.GID === gid) || null,
          getOverEntity: () => page.over || null,
          getFocusEntity: () => null,
        },
        Network: { sendPacket: (p) => page.sent.push(p) },
        PACKET: { CZ: { REQNAME: class {}, REQNAME2: class { modern = true; } } },
        PACKETVER: { value: 20200401 },
        Session: page.session,
        Mouse: page.mouse,
      },
    };
  }
  const api = {
    preferences: { get: (k, d) => stored[k] ?? d, set: (k, v) => { stored[k] = v; } },
    cleanup: (fn) => page.cleanups.push(fn),
  };
  /** The client's next frame: it draws the label of every actor that has one up. */
  page.draw = async (matrix = CENTRED) => {
    list.forEach((a) => a.display.display && a.display.render(matrix));
    await null; // the popups are placed once the frame is drawn
  };
  page.popups = () => page.body.children.flatMap((layer) => layer.children.filter((c) => c.className === "moba-npc-name"));
  page.names = () => page.popups().map((popup) => popup.children[1].textContent);
  return { page, api, list };
}

const dispose = (page) => page.cleanups.forEach((fn) => fn());

test("puts a popup over every NPC in sight, and asks the server for the names it lacks", async () => {
  const actors = [
    actor(1),
    actor(2, { type: Entity.TYPE_NPC2, load: TYPE.NONE }),
    actor(3, { type: Entity.TYPE_MOB }),
    actor(4, { job: 111 }),
    actor(5, { alpha: 0 }),
    actor(6, { name: "#unseen" }),
  ];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  names.refresh();
  await page.draw();

  assert.deepEqual(page.names(), ["Npc1"]);
  assert.deepEqual(page.popups().map((p) => p.style.translate), ["400px 300px"]);
  assert.deepEqual(page.sent.map((p) => [p.AID, p.modern]), [[2, true]]);

  actors[1].display.load = TYPE.COMPLETE;
  actors[0].display.remove(); // the pointer left it
  names.refresh();
  await page.draw();
  assert.deepEqual(page.names(), ["Npc1", "Npc2"]);
  dispose(page);
});

test("popups move once the whole frame is drawn, not between two actors", async () => {
  const actors = [actor(1), actor(2)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();
  const placed = () => page.popups().map((p) => p.style.translate);

  // The camera moves: the same matrix, half a screen to the right.
  const moved = CENTRED.map((value, i) => (i === 12 ? 0.5 : value));
  const frame = page.draw(moved);
  assert.deepEqual(placed(), ["400px 300px", "400px 300px"]);
  await frame;
  assert.deepEqual(placed(), ["600px 300px", "600px 300px"]);
  dispose(page);
});

test("an NPC that goes before the frame is done leaves no popup behind", async () => {
  const actors = [actor(1)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  const frame = page.draw();
  actors.length = 0;
  names.refresh();
  await frame;

  assert.deepEqual(page.popups(), []);
  dispose(page);
});

test("a popup goes when its NPC does", async () => {
  const actors = [actor(1), actor(2)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();

  actors.splice(0, 1);
  names.refresh();
  assert.deepEqual(page.names(), ["Npc2"]);
  dispose(page);
});

test("a tap on a popup talks to that NPC, and any other tap is left to the world", async () => {
  const actors = [actor(1)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();

  assert.equal(names.tapAt(400, 312), true);
  assert.equal(names.tapAt(400, 400), false);
  page.session.FreezeUI = true;
  assert.equal(names.tapAt(400, 312), false);
  page.session.FreezeUI = false;
  page.mouse.state = USESKILL;
  assert.equal(names.tapAt(400, 312), false);
  assert.equal(actors[0].talks, 1);
  dispose(page);
});

test("popups of NPCs standing together stack instead of covering each other", async () => {
  const actors = [actor(1), actor(2), actor(3)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();
  // Twice: the second pass must not lift the popups any further.
  names.refresh();
  names.refresh();

  assert.deepEqual(page.popups().map((p) => p.getBoundingClientRect().top), [300, 270, 240]);
  dispose(page);
});

test("level popups keep their places while their heights jitter, and trade them when one is nearer", async () => {
  const actors = [actor(1), actor(2)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();
  /** The next frame, with each head this many px below the middle of the screen. */
  const lifted = async (...drops) => {
    actors.forEach((a, i) => a.display.render(CENTRED.map((value, at) => (at === 13 ? -drops[i] / 300 : value))));
    await null;
    names.refresh();
    return page.popups().map((p) => Number(p.dataset.lift) > 0);
  };

  assert.deepEqual(await lifted(0, 0), [false, true]);
  assert.deepEqual(await lifted(0, 1), [false, true]);
  assert.deepEqual(await lifted(1, 0), [false, true]);
  assert.deepEqual(await lifted(0, 20), [true, false]);
  assert.deepEqual(await lifted(1, 0), [true, false]);
  dispose(page);
});

test("turning names off hands the labels back to the client", async () => {
  const actors = [actor(1), actor(2)];
  const stored = {};
  const { page, api } = setup({ actors, stored });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();
  page.over = actors[1];
  stored.npcNames = false;
  names.refresh();

  assert.deepEqual(page.popups(), []);
  assert.deepEqual(actors.map((a) => a.display.display), [false, true]);
  assert.equal(actors[0].display.render, Display.prototype.render);
  dispose(page);
});

test("an NPC's sign gives way to its name, and a room that can be joined stays under it", async () => {
  const room = (limit) => ({ display: true, limit, node: { ui: [{ style: {} }] } });
  const actors = [actor(1), actor(2)];
  actors[0].room = room(0);
  actors[1].room = room(20);
  const stored = {};
  const { page, api } = setup({ actors, stored });
  const names = mountNpcNames({ api });
  names.refresh();
  await page.draw();
  names.refresh();

  const shown = () => actors.map((a) => a.room.node.ui[0].style.visibility);
  assert.deepEqual(shown(), ["hidden", ""]);
  assert.deepEqual(page.popups().map((p) => "stacked" in p.dataset), [false, true]);

  stored.npcNames = false;
  names.refresh();
  assert.deepEqual(shown(), ["", ""]);
  dispose(page);
});
