// Shop signs and Chat Room popups wear the Theme, like the NPC names (npc-names.js). Without this
// they keep the client's own white box in both Themes.
//
// The client places every shop sign and Chat Room popup once a frame: it writes "top", reads
// "clientWidth" to centre it, then writes "left". Each read after a write lays the page out again,
// once per sign, which drops frames on walking through a street of vending shops. A sign's width
// comes from its stylesheet and never changes, so it is read once and repeated from then on.
//
// The signs are reached through the app's hook (app-hook.js).
const FIND_MS = 500;

// The client's own size (140 x 26) stays: it places a sign by that width. ":host" makes each rule
// outrank the client's, whichever stylesheet comes first.
const CSS = `
  :host .EntityRoom {
    padding: 0 6px 0 4px;
    height: 26px;
    font: 600 12px/16px system-ui, sans-serif;
    color: var(--moba-c-text);
    background: var(--moba-c-window-base);
    border: 1px solid var(--moba-c-line-38);
    border-radius: 10px;
    box-shadow: 0 3px 8px var(--moba-c-drop-55);
  }
  :host .EntityRoom::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 7px;
    height: 7px;
    transform: translateX(-50%) rotate(45deg);
    background: var(--moba-c-window-base);
    border-right: 1px solid var(--moba-c-line-38);
    border-bottom: 1px solid var(--moba-c-line-38);
  }
  :host .EntityRoom button {
    height: 100%;
    border: 0;
    font: inherit;
    color: inherit;
  }
  :host .EntityRoom button::after { content: none; }
  :host .EntityRoom .image { width: 18px; height: 18px; margin: 0 5px 0 0; }
  /* The whole title, over a sign that had to cut it short. */
  :host .EntityRoom .overlay {
    color: var(--moba-c-text);
    background: var(--moba-c-window-base);
    border: 1px solid var(--moba-c-line-38);
    border-radius: 8px;
    text-shadow: none;
  }
`;

export function mountShopSigns({ api }) {
  const pinned = new WeakSet();
  let timer = null;
  let restore = () => {};

  const styles = new Map(); // a sign's shadow root -> the style put in it

  const dress = (component) => {
    const { name, root } = component || {};
    if (name !== "EntityRoom" || !root || styles.has(root)) return;
    const style = document.createElement("style");
    style.textContent = CSS;
    root.appendChild(style);
    styles.set(root, style);
  };
  const undress = (component) => {
    styles.get(component?.root)?.remove();
    styles.delete(component?.root);
  };
  const offAppend = api?.on?.("ui:append", dress, { replay: true });
  const offRemove = api?.on?.("ui:remove", undress);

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
    offAppend?.();
    offRemove?.();
    for (const style of styles.values()) style.remove();
    styles.clear();
  });

  return { find };
}
