// NPC names that stay on screen, as popups over their heads like a Chat Room's. The client
// shows a name only under the pointer, which a finger cannot hover. An NPC's sign, a Chat Room
// with no seats, is hidden while its name is up: the two cover each other.
//
// The mod API lists no entities. They are reached through the app's hook (app-hook.js); an app
// without it keeps the client's hover-only names.
const PREF = "npcNames";
const REFRESH_MS = 150;
// Trigger NPCs with no sprite of their own.
const HIDDEN_JOBS = new Set([111, 139]);
// The height the client hangs a Chat Room popup at, in its world units above an actor's feet.
const HEAD_HEIGHT = 120 / 35;
// How far outside a popup a finger still counts as on it, in px.
const TAP_SLOP_PX = 6;
// Room between popups stacked over NPCs standing together, in px.
const STACK_GAP_PX = 6;
// Popups this close in height on screen are level. Each height is rounded to a pixel on its own, so
// NPCs standing side by side come out a pixel apart one way, then the other, as the camera moves.
const LEVEL_PX = 4;

const ICON =
  '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>';

// The layer takes no touches, so a drag that starts on a popup still turns the camera.
const CSS = `
  .moba-npc-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 2; }
  .moba-npc-name {
    position: absolute;
    left: 0;
    top: 0;
    /* Placed with "translate", which moves a popup without laying the page out again. */
    will-change: translate;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px 4px 8px;
    transform: translate(-50%, 0);
    white-space: nowrap;
    font: 600 12px/16px system-ui, sans-serif;
    color: var(--moba-c-text);
    background: var(--moba-c-window-base);
    border: 1px solid var(--moba-c-line-38);
    border-radius: 10px;
    box-shadow: 0 3px 8px var(--moba-c-drop-55);
  }
  .moba-npc-name::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 7px;
    height: 7px;
    transform: translateX(-50%) rotate(45deg);
    background: inherit;
    border-right: 1px solid var(--moba-c-line-38);
    border-bottom: 1px solid var(--moba-c-line-38);
  }
  /* An NPC with a Chat Room to walk into: stand above that popup. */
  .moba-npc-name[data-stacked] { transform: translate(-50%, calc(-100% - 6px)); }
`;

export const readNpcNamesPref = (api) => api?.preferences?.get?.(PREF, true) !== false;

export function writeNpcNamesPref(api, on) {
  api?.preferences?.set?.(PREF, Boolean(on));
}

/** What the client's own label would read: the part before "#", which scripts use to tell twins apart. */
const visibleName = (display) => (display.fakename || display.name || "").split("#")[0].trim();

/** Where the client would hang a Chat Room popup, from the matrix it draws an actor's labels with. */
function headOnScreen(m) {
  const w = m[7] * HEAD_HEIGHT + m[15];
  const scale = w === 0 ? 1 : 1 / w;
  const halfWidth = window.innerWidth / 2;
  const halfHeight = window.innerHeight / 2;
  return {
    x: halfWidth + Math.round(halfWidth * (m[4] * HEAD_HEIGHT + m[12]) * scale),
    y: halfHeight - Math.round(halfHeight * (m[5] * HEAD_HEIGHT + m[13]) * scale),
  };
}

/** Shows or hides the Chat Room popup the client has over an actor, if any. */
function showRoom(entity, shown) {
  const host = entity.room?.node?.ui?.[0];
  if (host) host.style.visibility = shown ? "" : "hidden";
}

export function mountNpcNames({ api }) {
  const popups = new Map(); // entity -> { popup, label, at }
  const moved = new Set(); // the popups to place when the client's frame is done
  let layer = null;

  const getLayer = () => {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "moba-npc-layer";
      const style = document.createElement("style");
      style.textContent = CSS;
      layer.appendChild(style);
    }
    if (!layer.isConnected) document.body.appendChild(layer);
    return layer;
  };

  // Written only after the client has drawn the whole frame: it reads the window's size for every
  // actor, and a write between two reads makes the browser lay the page out again each time.
  const place = () => {
    for (const { popup, at } of moved) {
      popup.style.translate = at;
      // Appended here, so that a popup never shows before it has a place.
      if (!popup.isConnected) getLayer().appendChild(popup);
    }
    moved.clear();
  };

  const createPopup = (entity) => {
    const popup = document.createElement("div");
    popup.className = "moba-npc-name";
    const icon = document.createElement("span");
    icon.innerHTML = ICON;
    const label = document.createElement("span");
    popup.append(icon, label);
    const entry = { popup, label, at: "", rank: Infinity };
    // The client calls this every frame it draws the actor, in place of drawing its own label,
    // so the popup moves with the camera without lagging behind it.
    entity.display.render = (matrix) => {
      const { x, y } = headOnScreen(matrix);
      const at = `${x}px ${y}px`;
      if (at === entry.at) return;
      entry.at = at;
      // Runs when the client's frame returns, still ahead of the paint.
      if (!moved.size) queueMicrotask(place);
      moved.add(entry);
    };
    // The label the pointer may already have put up.
    entity.display.canvas?.remove();
    popups.set(entity, entry);
    return entry;
  };

  const drop = (entity) => {
    const entry = popups.get(entity);
    if (!entry) return;
    popups.delete(entity);
    moved.delete(entry);
    entry.popup.remove();
    delete entity.display.render; // back to the client's own
    showRoom(entity, true);
  };

  const hide = () => {
    const manager = globalThis.window?.roAgent?.modules?.EntityManager;
    for (const entity of popups.keys()) {
      drop(entity);
      // The client keeps the name of whatever is under the pointer or targeted.
      if (entity !== manager?.getOverEntity?.() && entity !== manager?.getFocusEntity?.()) entity.display.remove();
    }
  };

  /** NPCs standing together would put one popup over another's name, so those behind go up. */
  const unstack = () => {
    const boxes = [];
    for (const entry of popups.values()) {
      const { popup } = entry;
      if (!popup.isConnected || popup.style.display === "none") continue;
      const { left, right, top, bottom } = popup.getBoundingClientRect();
      const lift = Number(popup.dataset.lift || 0);
      boxes.push({ entry, popup, left, right, top: top + lift, height: bottom - top });
    }
    // The lowest on screen is the nearest NPC, and keeps its place. Popups start in the order of the
    // last pass, newcomers last from left to right, and one passes another only when clearly lower,
    // so that two level names do not keep trading places.
    const order = [];
    for (const box of boxes.sort((a, b) => a.entry.rank - b.entry.rank || a.left - b.left)) {
      let i = order.length;
      while (i > 0 && box.top > order[i - 1].top + LEVEL_PX) i--;
      order.splice(i, 0, box);
    }
    const placed = [];
    for (const [rank, box] of order.entries()) {
      box.entry.rank = rank;
      let top = box.top;
      const inTheWay = (o) => o.left < box.right && o.right > box.left && o.top < top + box.height && o.bottom > top;
      for (let other; (other = placed.find(inTheWay)); ) top = other.top - box.height - STACK_GAP_PX;
      placed.push({ left: box.left, right: box.right, top, bottom: top + box.height });
      box.popup.dataset.lift = String(box.top - top);
      box.popup.style.marginTop = `${top - box.top}px`;
    }
  };

  const refresh = () => {
    const modules = globalThis.window?.roAgent?.modules;
    if (!modules) return;
    if (!readNpcNamesPref(api)) return hide();
    const { EntityManager, Entity, Network, PACKET, PACKETVER } = modules;
    // forEach stops at a callback that returns false, so every path returns nothing.
    EntityManager.forEach((entity) => {
      if (entity.objecttype !== Entity.TYPE_NPC && entity.objecttype !== Entity.TYPE_NPC2) return;
      const { display } = entity;
      if (entity.remove_tick || HIDDEN_JOBS.has(entity._job) || entity.effectColor?.[3] === 0) {
        if (popups.has(entity)) {
          drop(entity);
          display.remove();
        }
        return;
      }
      if (display.load === display.TYPE.NONE) {
        // What the client sends when the pointer first reaches an unnamed actor.
        display.load = display.TYPE.LOADING;
        const request = PACKETVER.value >= 20180307 ? new PACKET.CZ.REQNAME2() : new PACKET.CZ.REQNAME();
        request.AID = entity.GID;
        Network.sendPacket(request);
        return;
      }
      if (display.load !== display.TYPE.COMPLETE) return;
      const name = visibleName(display);
      if (!name) return drop(entity);
      const { popup, label } = popups.get(entity) || createPopup(entity);
      if (label.textContent !== name) label.textContent = name;
      popup.style.display = entity.culled ? "none" : "";
      // A room with seats is one to walk into, such as a quest's queue, so it stays.
      const seats = entity.room?.limit > 0;
      showRoom(entity, seats);
      if (seats && entity.room.display) popup.dataset.stacked = "";
      else delete popup.dataset.stacked;
      // Again after the pointer leaves an NPC: the client stops drawing its label then.
      if (!display.display) display.add();
    });
    // Actors that left the screen, or the map.
    for (const entity of popups.keys()) if (EntityManager.get(entity.GID) !== entity) drop(entity);
    unstack();
  };

  /** Talks to the NPC whose popup is at this point. False when there is none, for the world to take the tap. */
  const tapAt = (x, y) => {
    const modules = globalThis.window?.roAgent?.modules;
    if (!modules) return false;
    const { Session, Mouse } = modules;
    // A dialog holds the game, or a skill is waiting for its target.
    if (Session.FreezeUI || Mouse.state === Mouse.MOUSE_STATE.USESKILL) return false;
    let hit = null;
    let nearest = Infinity;
    for (const [entity, { popup }] of popups) {
      if (!popup.isConnected || popup.style.display === "none") continue;
      const box = popup.getBoundingClientRect();
      const dx = x - (box.left + box.right) / 2;
      const dy = y - (box.top + box.bottom) / 2;
      if (Math.abs(dx) > box.width / 2 + TAP_SLOP_PX || Math.abs(dy) > box.height / 2 + TAP_SLOP_PX) continue;
      if (Math.hypot(dx, dy) < nearest) {
        nearest = Math.hypot(dx, dy);
        hit = entity;
      }
    }
    // The client's own handler for a click on the NPC.
    hit?.onMouseDown();
    return Boolean(hit);
  };

  const timer = setInterval(refresh, REFRESH_MS);
  api?.cleanup?.(() => {
    clearInterval(timer);
    hide();
    layer?.remove();
  });

  return { refresh, tapAt };
}
