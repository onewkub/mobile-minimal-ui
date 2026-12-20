// The app's agent hook (window.roAgent, patches/client/AgentHook.mjs) reaches the client's
// internals, which the mod API does not offer. NPC names, shop signs and the walk marker are built
// on it.
// The app installs it while loading, before mods run, and only when localStorage.roAgent is "1".
// An app without the hook goes without them.
const HOOK_KEY = "roAgent";

/** Asks the app for the hook. Mods load before the game does, so the one reload costs nothing. */
export function ensureAppHook() {
  if (globalThis.window?.roAgent) return;
  try {
    const storage = globalThis.localStorage;
    // Asked already: an app without the hook must not reload forever.
    if (storage.getItem(HOOK_KEY) === "1") return;
    storage.setItem(HOOK_KEY, "1");
    if (storage.getItem(HOOK_KEY) === "1") globalThis.location?.reload?.();
  } catch {}
}
