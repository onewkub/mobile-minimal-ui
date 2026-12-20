// The client places every shop sign and Chat Room popup once a frame: it writes "top", reads
// "clientWidth" to centre it, then writes "left". Each read after a write lays the page out again,
// once per sign, which drops frames on walking through a street of vending shops. A sign's width
// comes from its stylesheet and never changes, so it is read once and repeated from then on.
//
// The signs are reached through the app's hook (app-hook.js).
const FIND_MS = 500;

export function mountShopSigns({ api }) {
  const pinned = new WeakSet();
  let timer = null;
  let restore = () => {};

  const pinWidth = (host) => {
    const width = host.clientWidth;
    // None while the sign is hidden: asked again the next time it is placed.
    if (!width) return;
    Object.defineProperty(host, "clientWidth", { configurable: true, get: () => width });
    pinned.add(host);
  };

  /** Wraps the render all signs share. True once done: there is none to reach before an actor exists. */
  const patch = () => {
    let proto = null;
    globalThis.window?.roAgent?.modules?.EntityManager?.forEach((entity) => {
      proto = entity.room?.constructor.prototype;
      return !proto; // forEach stops at false
    });
    if (!proto) return false;
    const original = proto.render;
    const render = function (matrix) {
      const host = this.node?.ui?.[0];
      if (host && !pinned.has(host)) pinWidth(host);
      return original.call(this, matrix);
    };
    proto.render = render;
    restore = () => {
      // Left in place when something wrapped it after us.
      if (proto.render === render) proto.render = original;
    };
    return true;
  };

  const find = () => {
    if (patch()) clearInterval(timer);
  };

  timer = setInterval(find, FIND_MS);
  api?.cleanup?.(() => {
    clearInterval(timer);
    restore();
  });

  return { find };
}
