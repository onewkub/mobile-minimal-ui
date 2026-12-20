// Player-adjustable touch controls, set in Settings Hub > Display & Scale.
export const TOUCH_PREFS = Object.freeze({
  // How far the right-hand buttons sit above the bottom edge margin, in px.
  buttonLift: Object.freeze({ min: 0, max: 200, step: 8, fallback: 56 }),
  // Multiplier on the camera drag speed.
  turnSpeed: Object.freeze({ min: 0.5, max: 2, step: 0.1, fallback: 1 }),
});

const clampPref = (key, value) => {
  const { min, max, fallback } = TOUCH_PREFS[key];
  const num = Number(value);
  return Number.isFinite(num) ? Math.min(max, Math.max(min, num)) : fallback;
};

export function readTouchPref(api, key) {
  return clampPref(key, api?.preferences?.get?.(key, TOUCH_PREFS[key].fallback));
}

/** The HUD reads the lift from this property, which its shadow root inherits. */
export function applyButtonLift(px) {
  globalThis.document?.documentElement?.style?.setProperty("--moba-button-lift", `${px}px`);
}

export function writeTouchPref(api, key, value) {
  const next = clampPref(key, value);
  api?.preferences?.set?.(key, next);
  if (key === "buttonLift") applyButtonLift(next);
  return next;
}
