// Touch gestures on the game world: tap, one-finger drag to turn the camera, two-finger pinch.
//
// These replace the client's own (roBrowser Mobile.js), which counts every finger on the
// screen as part of a pinch, the joystick thumb included, and lets the zoom run to 2 (ground
// drawn as blocks) or 325 (most of the map). Only fingers that started on the canvas count here.
import { readTouchPref } from "./touch-prefs.js";

const DRAG_SLOP_PX = 10;
const TURN_DEG_PER_PX = 0.18;
const PINCH_PX_PER_LEVEL = 36;

// The client zooms in steps of 15 from a closest distance of 65: distance = 65 + 15 * level.
export const ZOOM = Object.freeze({ min: 2, max: 8, fallback: 4 });
// Enough zoom-in steps to reach the closest distance from the farthest one.
const STEPS_TO_CLOSEST = 20;

const clampLevel = (level) =>
  Number.isFinite(level) ? Math.min(ZOOM.max, Math.max(ZOOM.min, Math.round(level))) : ZOOM.fallback;

/** Fingers moving apart zoom in, which is a lower level. */
export function pinchLevel(startLevel, startDistance, distance) {
  return clampLevel(startLevel - Math.round((distance - startDistance) / PINCH_PX_PER_LEVEL));
}

// With /q2 on, the client casts a skill on every wheel step.
const wheelCastsSkills = () => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem("QuickSpell") || "null")?.wheel === true;
  } catch {
    return false;
  }
};

export function mountCameraTouch({ api, listen, isActive, clickCanvas, isSelectingTarget }) {
  // The client exposes no zoom action, so the level is set through its canvas wheel handler:
  // all the way in, then out to the level. It runs within one frame, so nothing flickers.
  const applyZoom = (level) => {
    const canvas = document.querySelector("canvas");
    // While a skill waits for its target, the wheel changes the skill level instead.
    if (!canvas || isSelectingTarget?.() || wheelCastsSkills()) return false;
    const wheel = (deltaY) => canvas.dispatchEvent(new WheelEvent("wheel", { deltaY, cancelable: true }));
    for (let i = 0; i < STEPS_TO_CLOSEST; i++) wheel(100);
    for (let i = 0; i < level; i++) wheel(-100);
    return true;
  };

  let zoomLevel = clampLevel(Number(api.preferences?.get?.("zoom", ZOOM.fallback) ?? ZOOM.fallback));

  const fingers = new Map();
  let drag = null;
  let pinch = null;

  const fingerDistance = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  // Keep canvas touches away from Mobile.js while the HUD is up.
  const shield = (e) => {
    if (!isActive() || e.target?.tagName !== "CANVAS") return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
    listen(window, type, shield, { capture: true, passive: false });
  }
  // A second finger on a game window, with a thumb on the joystick, would start its pinch
  // too. Stopping at document lets the window handle the touch first.
  listen(document, "touchstart", (e) => {
    if (isActive() && e.touches.length > 1) e.stopPropagation();
  });

  listen(window, "pointerdown", (e) => {
    if (e.pointerType === "mouse" || !isActive() || e.target?.tagName !== "CANVAS") return;
    // A primary pointer means no other finger is down, so anything still listed is stale.
    if (e.isPrimary) {
      fingers.clear();
      pinch = null;
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 1) {
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, moved: false };
      return;
    }
    drag = null;
    if (fingers.size === 2) pinch = { startDistance: fingerDistance(), startLevel: zoomLevel };
  });

  listen(window, "pointermove", (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    finger.x = e.clientX;
    finger.y = e.clientY;

    if (pinch && fingers.size === 2) {
      const level = pinchLevel(pinch.startLevel, pinch.startDistance, fingerDistance());
      if (level !== zoomLevel && applyZoom(level)) {
        zoomLevel = level;
        api.preferences?.set?.("zoom", level);
      }
      return;
    }

    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < DRAG_SLOP_PX) return;
      drag.moved = true;
      drag.lastX = e.clientX;
    }
    const step = e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    if (step !== 0) api.actions?.rotateCamera?.(step * TURN_DEG_PER_PX * readTouchPref(api, "turnSpeed"));
  });

  const release = (e, cancelled) => {
    if (!fingers.delete(e.pointerId)) return;
    if (fingers.size < 2) pinch = null;
    if (drag?.id !== e.pointerId) return;
    const { moved, startX, startY } = drag;
    drag = null;
    if (!cancelled && !moved) clickCanvas(startX, startY);
  };
  listen(window, "pointerup", (e) => release(e, false));
  listen(window, "pointercancel", (e) => release(e, true));

  return {
    /** The client restores whatever zoom it last saved, so set ours again on a new map. */
    restoreZoom: () => applyZoom(zoomLevel),
  };
}
