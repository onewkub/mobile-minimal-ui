// The FPS and ping readout beside the player card.

const PREF_KEY = "perfReadout";
const PING_EVERY_MS = 3000;
const PING_TIMEOUT_MS = 5000;

export const readPerfPref = (api) => Boolean(api?.preferences?.get(PREF_KEY, false));
export const writePerfPref = (api, on) => api?.preferences?.set(PREF_KEY, Boolean(on));

/**
 * The client's own FPS window counts the frames the game really draws, and keeps
 * counting while it is hidden, so the number is read from it.
 */
export function readFps(components) {
  const text = components?.get("FPS")?.root?.querySelector("#fpsCounter")?.textContent;
  const fps = Number.parseFloat(text);
  return Number.isFinite(fps) ? Math.round(fps) : null;
}

/**
 * A plugin cannot read the client's own map-server ping, so this times a small
 * request to the host that serves the game, which is the same machine.
 */
export function createPingProbe({
  url = "/",
  fetch: request = (...args) => globalThis.fetch(...args),
  now = () => performance.now(),
} = {}) {
  let value = null;
  let startedAt = -Infinity;
  let busy = false;

  const measure = async () => {
    busy = true;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), PING_TIMEOUT_MS);
    const from = now();
    try {
      await request(url, { method: "HEAD", cache: "no-store", signal: abort.signal });
      value = Math.round(now() - from);
    } catch {
      value = null;
    } finally {
      clearTimeout(timeout);
      busy = false;
    }
  };

  return {
    /** The last round trip in milliseconds, starting a new one when it is due. */
    poll() {
      if (!busy && now() - startedAt >= PING_EVERY_MS) {
        startedAt = now();
        measure();
      }
      return value;
    },
  };
}
