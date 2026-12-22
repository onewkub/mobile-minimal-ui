// The pushcart by touch. The client opens it with a keyboard shortcut and moves items by
// drag and drop, so the bag gets a `Pushcart` button and the two Windows stand side by side:
// one tap on an item moves it to the other one.
import { besideInventoryCss, dragItemOnto } from "./win-helpers.js";
import { isWindowVisible } from "./window-arrangement.js";

const findComp = (components, re) => [...(components?.values() ?? [])].find((c) => re.test(c?.name || ""));

/** The client fills in the cart's weight limit only for a character who has one. */
export const hasPushcart = (cartRoot) => Number(cartRoot?.querySelector(".mwt")?.textContent) > 0;

export function attachCartToggle(root, api, listen, components) {
  const bag = root.querySelector("#InventoryV3");
  if (!bag || !components) return;
  const button = bag.ownerDocument.createElement("button");
  button.type = "button";
  button.className = "moba-cart-toggle";
  button.textContent = "Pushcart";

  const sync = () => {
    const footer = bag.querySelector(".footer");
    if (footer && !footer.contains(button)) footer.append(button);
    const hidden = !hasPushcart(findComp(components, /^CartItems$/)?.root);
    if (button.hidden !== hidden) button.hidden = hidden;
  };

  listen(button, "click", (e) => {
    e.stopPropagation();
    const host = findComp(components, /^CartItems$/)?.host;
    if (host) host.style.display = host.style.display === "none" ? "" : "none";
  });

  // A pushcart can be rented between two openings of the bag.
  const observer = new MutationObserver(sync);
  observer.observe(bag, { childList: true, subtree: true });
  if (root.host) observer.observe(root.host, { attributes: true, attributeFilter: ["style"] });
  api.cleanup(() => {
    observer.disconnect();
    button.remove();
  });
  sync();
}

export function attachCartEnhancer(root, listen, components, host) {
  const tapped = (e) => e.target?.closest?.("#cartitems .content .item");
  // Alone, a tap only selects: there is nowhere to move the item to.
  const bagBeside = () => {
    if (host?.getAttribute("data-moba-paired") !== "pair") return null;
    const bag = findComp(components, /^Inventory/);
    return bag && isWindowVisible(bag) ? bag.root.querySelector("#InventoryV3 .content") : null;
  };

  listen(
    root,
    "click",
    (e) => {
      const item = tapped(e);
      if (!item) return;
      // Long press and scrolling cancel the click, which is only known once every listener has run.
      setTimeout(() => {
        const target = bagBeside();
        if (!e.defaultPrevented && target) dragItemOnto(item, target);
      }, 0);
    },
    { capture: true },
  );

  // The client moves an item on a double click, which would move a second one.
  listen(
    root,
    "dblclick",
    (e) => {
      if (!tapped(e) || !bagBeside()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true },
  );
}

const PAIRED = `:host([data-moba-win="1"][data-moba-split="cartitems"][data-moba-paired="pair"])`;

export function buildCartCss() {
  return besideInventoryCss("cartitems") + `
  ${PAIRED} {
    max-width: none !important;
    max-height: none !important;
    z-index: 4200 !important;
  }
  ${PAIRED} #cartitems,
  ${PAIRED} #cartitems .panel,
  ${PAIRED} #cartitems table,
  ${PAIRED} #cartitems tbody,
  ${PAIRED} #cartitems tr:first-child,
  ${PAIRED} #cartitems td.container,
  ${PAIRED} #cartitems .ff_bugfix {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
  }
  ${PAIRED} #cartitems {
    height: 100% !important;
  }
  ${PAIRED} #cartitems .content {
    flex: 1 1 0 !important;
    height: 0 !important;
    min-height: 0 !important;
    max-height: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="cartitems"]) #cartitems .titlebar .base.mini {
    display: none !important;
  }
`;
}
