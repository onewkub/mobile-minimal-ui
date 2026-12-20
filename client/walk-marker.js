// A ring on the ground where a tap on the world sends the character.
//
// The cell is read from the move request the client sends, so it is the one actually asked for:
// the client picks a free cell nearby when the tapped one is taken. The ring is drawn from the
// cell's place in the world, so it stays put while the camera follows the character. Needs the
// app's hook (app-hook.js).
const SEGMENTS = 24;
const RADIUS = 0.5; // in cells
const INTRO_MS = 200;
// How long the character may stand short of the cell (a refused or blocked walk).
const IDLE_MS = 700;
const FADE_MS = 200;

/** A circle lying on the ground around a cell, as the path of its outline on screen. */
export function groundRing(project, [x, y], radius) {
  const points = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const angle = (i / SEGMENTS) * Math.PI * 2;
    const point = project(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    if (!point) return "";
    points.push(`${point.x} ${point.y}`);
  }
  return `M${points.join("L")}Z`;
}

export function mountWalkMarker({ api, svg }) {
  const ring = svg.querySelector(".walk-ring");
  let target = null;
  let frame = 0;
  let requested = null;
  let unwrap = null;

  const clear = () => {
    target = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    svg.setAttribute("hidden", "");
  };

  const draw = () => {
    frame = 0;
    const agent = globalThis.window?.roAgent;
    const player = agent?.modules.Session.Entity;
    if (!target || !player || agent.modules.MapRenderer.currentMap !== target.map) return clear();
    const now = performance.now();
    const [x, y] = target.cell;
    if (!target.doneAt) {
      if (player.action === player.ACTION.WALK) target.movedAt = now;
      const arrived = Math.abs(player.position[0] - x) < 0.5 && Math.abs(player.position[1] - y) < 0.5;
      if (arrived || now - target.movedAt > IDLE_MS) {
        target.doneAt = now;
        svg.classList.add("done");
      }
    } else if (now - target.doneAt > FADE_MS) {
      return clear();
    }

    const still = globalThis.window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Closes in on the cell once, then stays.
    const closing = still ? 0 : Math.max(0, 1 - (now - target.since) / INTRO_MS);
    ring.setAttribute("d", groundRing(agent.project, target.cell, RADIUS * (1 + closing * closing)));
    frame = requestAnimationFrame(draw);
  };

  const show = (cell, map) => {
    const now = performance.now();
    target = { cell, map, since: now, movedAt: now, doneAt: 0 };
    svg.classList.remove("done");
    svg.removeAttribute("hidden");
    draw();
  };

  /** Any move the client asks for, from the joystick or an attack too, replaces the marked one. */
  const watchMoves = ({ Network, PACKET }) => {
    if (unwrap) return;
    const send = Network.sendPacket;
    let live = true;
    const watching = function (packet) {
      if (live && [PACKET.CZ.REQUEST_MOVE, PACKET.CZ.REQUEST_MOVE2].some((type) => type && packet instanceof type)) {
        requested = [packet.dest[0], packet.dest[1]];
        clear();
      }
      return send.apply(this, arguments);
    };
    Network.sendPacket = watching;
    unwrap = () => {
      live = false;
      // Left in place when something wrapped it after us.
      if (Network.sendPacket === watching) Network.sendPacket = send;
    };
  };

  api.cleanup(() => {
    clear();
    unwrap?.();
  });

  return {
    /** Runs a press on the world, and marks where it sends the character. */
    press(dispatch) {
      const modules = globalThis.window?.roAgent?.modules;
      if (!modules) return dispatch();
      watchMoves(modules);
      requested = null;
      dispatch();
      // A move with an action queued is an approach to attack or pick up, not a walk to a spot.
      if (requested && !modules.Session.moveAction) show(requested, modules.MapRenderer.currentMap);
    },
  };
}
