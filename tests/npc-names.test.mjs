import { test } from "node:test";
import assert from "node:assert/strict";

import { mountNpcNames, readNpcNamesPref, writeNpcNamesPref } from "../client/npc-names.js";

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
      const x = parseFloat(this.style.left);
      const y = parseFloat(this.style.top) + parseFloat(this.style.marginTop || 0);
      return { left: x - 40, right: x + 40, top: y, bottom: y + 24, width: 80, height: 24 };
    },
  };
}

/** A page, with the app's hook when `actors` are given. */
function setup({ actors = null, stored = {}, storage = {} } = {}) {
  const page = { reloads: 0, sent: [], cleanups: [], body: element(), session: { FreezeUI: false }, mouse: { state: 0, MOUSE_STATE: { USESKILL } } };
  globalThis.localStorage = {
    getItem: (k) => storage[k] ?? null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; },
  };
  globalThis.location = { reload: () => page.reloads++ };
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
  page.draw = () => list.forEach((a) => a.display.display && a.display.render(CENTRED));
  page.popups = () => page.body.children.flatMap((layer) => layer.children.filter((c) => c.className === "moba-npc-name"));
  page.names = () => page.popups().map((popup) => popup.children[1].textContent);
  return { page, api, storage, list };
}

const dispose = (page) => page.cleanups.forEach((fn) => fn());

test("the first load asks the app for its hook and reloads once", () => {
  const storage = {};
  const first = setup({ storage });
  mountNpcNames({ api: first.api });
  assert.equal(first.page.reloads, 1);
  assert.equal(storage.roAgent, "1");
  dispose(first.page);

  // An app without the hook must not reload forever.
  const second = setup({ storage });
  mountNpcNames({ api: second.api });
  assert.equal(second.page.reloads, 0);
  dispose(second.page);
});

test("turning names off takes back only the flag the mod set", () => {
  const ours = setup({ storage: {} });
  writeNpcNamesPref(ours.api, true);
  writeNpcNamesPref(ours.api, false);
  assert.equal(ours.storage.roAgent, undefined);
  assert.equal(readNpcNamesPref(ours.api), false);

  const theirs = setup({ storage: { roAgent: "1" } });
  writeNpcNamesPref(theirs.api, false);
  assert.equal(theirs.storage.roAgent, "1");
});

test("puts a popup over every NPC in sight, and asks the server for the names it lacks", () => {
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
  page.draw();

  assert.deepEqual(page.names(), ["Npc1"]);
  assert.deepEqual(page.popups().map((p) => [p.style.left, p.style.top]), [["400px", "300px"]]);
  assert.deepEqual(page.sent.map((p) => [p.AID, p.modern]), [[2, true]]);
  assert.equal(page.reloads, 0);

  actors[1].display.load = TYPE.COMPLETE;
  actors[0].display.remove(); // the pointer left it
  names.refresh();
  page.draw();
  assert.deepEqual(page.names(), ["Npc1", "Npc2"]);
  dispose(page);
});

test("a popup goes when its NPC does", () => {
  const actors = [actor(1), actor(2)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  page.draw();

  actors.splice(0, 1);
  names.refresh();
  assert.deepEqual(page.names(), ["Npc2"]);
  dispose(page);
});

test("a tap on a popup talks to that NPC, and any other tap is left to the world", () => {
  const actors = [actor(1)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  page.draw();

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

test("popups of NPCs standing together stack instead of covering each other", () => {
  const actors = [actor(1), actor(2), actor(3)];
  const { page, api } = setup({ actors });
  const names = mountNpcNames({ api });
  names.refresh();
  page.draw();
  // Twice: the second pass must not lift the popups any further.
  names.refresh();
  names.refresh();

  assert.deepEqual(page.popups().map((p) => p.getBoundingClientRect().top), [300, 270, 240]);
  dispose(page);
});

test("turning names off hands the labels back to the client", () => {
  const actors = [actor(1), actor(2)];
  const stored = {};
  const { page, api } = setup({ actors, stored });
  const names = mountNpcNames({ api });
  names.refresh();
  page.draw();
  page.over = actors[1];
  stored.npcNames = false;
  names.refresh();

  assert.deepEqual(page.popups(), []);
  assert.deepEqual(actors.map((a) => a.display.display), [false, true]);
  assert.equal(actors[0].display.render, Display.prototype.render);
  dispose(page);
});
