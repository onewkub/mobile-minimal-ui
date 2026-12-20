// The client reads window.innerWidth and innerHeight for every actor it draws, and moves its shop
// signs and name labels in between. On a mobile viewport each of those reads lays the page out
// again, which drops frames in a crowded town. So the size is read once per task and repeated to
// the rest of that task's readers. The copy is gone before anything else can run.
const KEYS = ["innerWidth", "innerHeight"];

/** Returns the function that puts the window's own properties back. */
export function cacheViewportSize(win = globalThis.window) {
  const restores = [];
  for (const key of KEYS) {
    const own = Object.getOwnPropertyDescriptor(win, key);
    if (!own?.get || !own.configurable) continue;
    let value = null;
    const get = () => {
      if (value === null) {
        value = own.get.call(win);
        queueMicrotask(() => (value = null));
      }
      return value;
    };
    Object.defineProperty(win, key, { ...own, get });
    restores.push(() => {
      // Left in place when something redefined it after us.
      if (Object.getOwnPropertyDescriptor(win, key)?.get === get) Object.defineProperty(win, key, own);
    });
  }
  return () => restores.forEach((restore) => restore());
}
