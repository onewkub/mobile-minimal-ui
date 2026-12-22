import { activeTheme, onThemeChange } from "./theme.js";
import { phoneOnly } from "./phone-layout.js";

const checkboxUrlCache = new Map();
const touchScrollRoots = new WeakSet();
const guardedRoots = new WeakSet();

// `true` means capture, as in addEventListener. Spreading a boolean would drop it.
export function listenerOptions(opts, signal) {
  return { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal };
}

export function attachOverlayPropagationGuard(root, listen) {
  if (!root || guardedRoots.has(root)) return;
  guardedRoots.add(root);
  // Stop pointer/mouse/touch/click events in bubble phase on the ShadowRoot so internal
  // controls still work while taps on dialog chrome never reach the ground walk canvas
  // or roBrowser's whole-window touch handler (which calls preventDefault()).
  for (const ev of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel", "click"]) {
    listen(root, ev, (e) => e.stopPropagation(), { passive: true });
  }
}

export function isElVisible(el) {
  if (!el) return false;
  return el.style.display !== "none" && getComputedStyle(el).display !== "none";
}

function findScrollableContainer(startNode, root) {
  let node = startNode;
  while (node && node !== root) {
    if (node.nodeType === 1 && node.scrollHeight > node.clientHeight + 1) {
      const oy = getComputedStyle(node).overflowY;
      if (oy === "auto" || oy === "scroll" || oy === "overlay") {
        return { el: node, customScrollbar: false };
      }
      if (node.querySelector(":scope > .ro-custom-scrollbar")) {
        return { el: node, customScrollbar: true };
      }
    }
    node = node.parentElement || (node.getRootNode?.() === root ? null : node.assignedSlot || node.getRootNode?.()?.host);
  }
  return null;
}

export function attachTouchScroll(root, listen) {
  if (!root || touchScrollRoots.has(root)) return;
  touchScrollRoots.add(root);

  // Prevent touch gestures inside UI windows from reaching roBrowser's
  // whole-window camera/map touch handler, which calls preventDefault().
  for (const ev of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
    listen(root, ev, (e) => e.stopPropagation(), { passive: true });
  }

  let active = null;
  let rafId = 0;
  let blockClickTimer = 0;

  const stopInertia = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  listen(root, "scroll", (e) => {
    if (active && e.target === active.el && !active.fallbackActive) {
      if (active.el.scrollTop !== active.lastSetScrollTop) {
        active.nativeScrolled = true;
      }
    }
  }, { capture: true, passive: true });

  listen(root, "touchstart", (e) => {
    stopInertia();
    if (e.touches.length !== 1) {
      active = null;
      return;
    }
    const target = e.target;
    if (target?.closest?.("input, textarea, select, option, .ro-custom-scrollbar, .track")) {
      active = null;
      return;
    }
    const found = findScrollableContainer(target, root);
    if (!found) {
      active = null;
      return;
    }
    const { el, customScrollbar } = found;
    const y = e.touches[0].clientY;
    active = {
      el,
      customScrollbar,
      startY: y,
      lastY: y,
      lastTime: performance.now(),
      velocity: 0,
      startScrollTop: el.scrollTop,
      lastSetScrollTop: el.scrollTop,
      nativeScrolled: false,
      fallbackActive: false,
    };
  }, { passive: true });

  listen(root, "touchmove", (e) => {
    if (!active || e.touches.length !== 1) {
      active = null;
      return;
    }
    if (active.nativeScrolled) return;

    const y = e.touches[0].clientY;
    const dy = y - active.startY;
    const maxScroll = Math.max(0, active.el.scrollHeight - active.el.clientHeight);

    if (!active.fallbackActive) {
      if (!active.customScrollbar && active.el.scrollTop !== active.lastSetScrollTop) {
        active.nativeScrolled = true;
        return;
      }
      const slop = active.customScrollbar ? 4 : 12;
      if (Math.abs(dy) < slop) return;
      const canScroll =
        (dy < 0 && active.el.scrollTop < maxScroll - 0.5) ||
        (dy > 0 && active.el.scrollTop > 0.5);
      if (!canScroll) return;

      active.fallbackActive = true;
      active.startY = y;
      active.startScrollTop = active.el.scrollTop;
      active.lastY = y;
      active.lastTime = performance.now();
      return;
    }

    const now = performance.now();
    const dt = now - active.lastTime;
    if (dt > 0) {
      const instV = (y - active.lastY) / dt;
      active.velocity = active.velocity * 0.6 + instV * 0.4;
    }
    active.lastY = y;
    active.lastTime = now;

    const next = Math.max(0, Math.min(maxScroll, active.startScrollTop - (y - active.startY)));
    active.el.scrollTop = next;
    active.lastSetScrollTop = active.el.scrollTop;
  }, { passive: true });

  const finishTouch = () => {
    if (!active) return;
    const state = active;
    active = null;
    if (!state.fallbackActive) return;

    if (blockClickTimer) clearTimeout(blockClickTimer);
    const blockClick = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (blockClickTimer) {
        clearTimeout(blockClickTimer);
        blockClickTimer = 0;
      }
    };
    root.addEventListener("click", blockClick, { capture: true, once: true });
    blockClickTimer = setTimeout(() => {
      root.removeEventListener("click", blockClick, { capture: true });
      blockClickTimer = 0;
    }, 350);

    let v = state.velocity;
    if (Math.abs(v) > 0.15) {
      let last = performance.now();
      const step = (now) => {
        const dt = Math.min(32, now - last);
        last = now;
        const maxScroll = Math.max(0, state.el.scrollHeight - state.el.clientHeight);
        const prev = state.el.scrollTop;
        const next = Math.max(0, Math.min(maxScroll, prev - v * dt));
        state.el.scrollTop = next;
        v *= Math.pow(0.94, dt / 16);
        if (Math.abs(v) > 0.04 && next !== prev) {
          rafId = requestAnimationFrame(step);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(step);
    }
  };

  listen(root, "touchend", finishTouch, { passive: true });
  listen(root, "touchcancel", finishTouch, { passive: true });
}

function extractBgUrl(bg) {
  if (!bg || bg === "none") return "";
  const m = bg.match(/url\((['"]?)(.*?)\1\)/i);
  return m ? m[2] : "";
}

function detectCheckboxChecked(url, cb) {
  if (!url) return;
  if (/checkbox_1/i.test(url)) {
    checkboxUrlCache.set(url, true);
    cb(true);
    return;
  }
  if (/checkbox_0/i.test(url)) {
    checkboxUrlCache.set(url, false);
    cb(false);
    return;
  }
  if (checkboxUrlCache.has(url)) {
    cb(checkboxUrlCache.get(url));
    return;
  }
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const w = img.naturalWidth || 10;
      const h = img.naturalHeight || 10;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, w, h);
      let darkPixels = 0;
      const x0 = Math.max(1, Math.floor(w * 0.2));
      const x1 = Math.min(w - 1, Math.ceil(w * 0.8));
      const y0 = Math.max(1, Math.floor(h * 0.2));
      const y1 = Math.min(h - 1, Math.ceil(h * 0.8));
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] < 40) continue;
          const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          if (lum < 155) darkPixels++;
        }
      }
      const checked = darkPixels >= 2;
      checkboxUrlCache.set(url, checked);
      cb(checked);
    } catch {
      cb(false);
    }
  };
  img.src = url;
}

const CB_SELECTOR =
  '[data-background*="checkbox_"], [bg*="checkbox_"], .show_equip, .show_costume, .motion-check';

export function attachCheckboxStyler(root, api, listen) {
  const syncOne = (el) => {
    if (!el || el.tagName === "INPUT") return;
    el.setAttribute("data-moba-cb", "1");
    const inlineUrl = extractBgUrl(el.style?.backgroundImage || "");
    const fallbackAttr = el.getAttribute("data-background") || el.getAttribute("bg") || "";
    if (!el.hasAttribute("data-moba-checked")) {
      el.setAttribute("data-moba-checked", /checkbox_1/i.test(fallbackAttr) ? "1" : "0");
    }
    if (inlineUrl) {
      detectCheckboxChecked(inlineUrl, (checked) => {
        if (extractBgUrl(el.style?.backgroundImage || "") === inlineUrl) {
          el.setAttribute("data-moba-checked", checked ? "1" : "0");
          el.setAttribute("aria-checked", String(checked));
        }
      });
    }
    if (el.classList.contains("motion-check") && !el.dataset.mobaLabelWired) {
      el.dataset.mobaLabelWired = "1";
      const sib = el.nextElementSibling;
      if (sib && sib.tagName === "SPAN") {
        sib.style.cursor = "pointer";
        listen(sib, "click", () => {
          el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        });
      }
    }
  };

  const syncAll = () => {
    for (const el of root.querySelectorAll(CB_SELECTOR)) syncOne(el);
  };
  syncAll();

  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" && m.target?.matches?.(CB_SELECTOR)) {
        syncOne(m.target);
      } else if (m.type === "childList") {
        syncAll();
      }
    }
  });
  obs.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "bg", "data-background"],
  });
  api.cleanup(() => obs.disconnect());
}

// What the adjustment changed, kept on the element so that copies made with innerHTML keep it too.
const ORIGINAL_COLOR = "data-moba-server-color";
const ADJUSTED_COLOR = "data-moba-adjusted-color";

/** True while the element still shows the adjusted color; the game may have set another since. */
const isAdjusted = (el) => {
  const adjusted = el.getAttribute(ADJUSTED_COLOR);
  return adjusted !== null && el.style.getPropertyValue("color") === adjusted;
};

function liftForDark(el) {
  if (isAdjusted(el)) return;
  if (el.children.length > 0 && !el.getAttribute("style") && !el.getAttribute("color")) return;
  const m = getComputedStyle(el).color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return;
  let r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
  const nearBlack = Math.max(r, g, b) < 60 && Math.max(r, g, b) - Math.min(r, g, b) < 25;
  if (!nearBlack && 0.299 * r + 0.587 * g + 0.114 * b >= 165) return;
  const lift = (channel) => Math.round(channel + (255 - channel) * 0.58);
  overrideColor(el, nearBlack ? "var(--moba-c-text)" : `rgb(${lift(r)}, ${lift(g)}, ${lift(b)})`);
}

/** Shows `color` on the element and remembers what was there, for restoreOriginal. */
function overrideColor(el, color) {
  const original = [el.style.getPropertyValue("color"), el.style.getPropertyPriority("color")];
  el.setAttribute(ORIGINAL_COLOR, original.join("|"));
  el.style.setProperty("color", color, "important");
  el.setAttribute(ADJUSTED_COLOR, el.style.getPropertyValue("color"));
}

/** WCAG contrast of an opaque color against white, the Light chat log. */
function contrastOnWhite(channels) {
  const [r, g, b] = channels.map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

// The game picks chat colors for a dark log. Near-white and gray lines become body text; a tint
// loses the same amount from each channel, which keeps its hue without washing it out.
function darkenForLight(el) {
  // Only the game's own colors: anything else follows the stylesheet, which may not be in yet.
  if (!el.style.getPropertyValue("color") && !el.getAttribute("color")) return;
  if (isAdjusted(el)) return;
  const m = getComputedStyle(el).color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return;
  let channels = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (contrastOnWhite(channels) >= 4.5) return;
  if (Math.max(...channels) - Math.min(...channels) < 40) return overrideColor(el, "var(--moba-c-text)");
  while (contrastOnWhite(channels) < 4.5) channels = channels.map((channel) => Math.max(0, channel - 5));
  overrideColor(el, `rgb(${channels.join(", ")})`);
}

function restoreOriginal(el) {
  if (el.getAttribute(ADJUSTED_COLOR) === null) return;
  if (isAdjusted(el)) {
    const [value, priority] = el.getAttribute(ORIGINAL_COLOR).split("|");
    if (value) el.style.setProperty("color", value, priority);
    else el.style.removeProperty("color");
  }
  el.removeAttribute(ORIGINAL_COLOR);
  el.removeAttribute(ADJUSTED_COLOR);
}

/**
 * Keeps colored text from the game server readable: lightened on Dark, in its own colors on Light,
 * including text already on screen when the Theme changes. Returns the function that stops it.
 */
export function watchServerTextColors(root) {
  return watchTextColors(root, "span, font, p, div, td, th", { dark: liftForDark, light: restoreOriginal });
}

/** The same for chat lines, which are pale: their own colors on Dark, darkened on Light. */
export function watchChatColors(root) {
  return watchTextColors(root, "#chatbox .content *, #ChatRoom .messages *", { dark: restoreOriginal, light: darkenForLight });
}

// The watchers of each shadow root, for repaintTextColors.
const repainters = new WeakMap();

/**
 * Reads a Window's text colors again. For a Window put back on the page: while it was away a Theme
 * switch could not read them, and coming back changes nothing inside it for the watcher to see.
 */
export function repaintTextColors(root) {
  for (const repaint of repainters.get(root) ?? []) repaint();
}

function watchTextColors(root, selector, adjustments) {
  const repaint = () => {
    const adjust = adjustments[activeTheme()];
    for (const el of root.querySelectorAll(selector)) adjust(el);
  };
  repaint();
  const obs = new MutationObserver(repaint);
  obs.observe(root, { childList: true, subtree: true });
  const offTheme = onThemeChange(repaint);
  if (!repainters.has(root)) repainters.set(root, new Set());
  repainters.get(root).add(repaint);
  return () => {
    obs.disconnect();
    offTheme();
    repainters.get(root)?.delete(repaint);
  };
}

export function attachColorFixer(root, api) {
  api.cleanup(watchServerTextColors(root));
}

export function attachLongPressInfo(root, isSkill, listen) {
  let holdTimer = null;
  let holdStart = null;
  let heldFired = false;
  const clearHold = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  };
  listen(root, "pointerdown", (e) => {
    const item = e.target?.closest?.(".item, .skill, .item_slot, .slot_icon, .material .icon, .entry_icon");
    if (!item) return;
    clearHold();
    heldFired = false;
    holdStart = { x: e.clientX, y: e.clientY };
    holdTimer = setTimeout(() => {
      holdTimer = null;
      heldFired = true;
      const target = isSkill ? (item.querySelector(".icon, .name") || item) : item;
      target.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: holdStart.x,
          clientY: holdStart.y,
        }),
      );
    }, 380);
  }, { passive: true });
  listen(root, "pointermove", (e) => {
    if (!holdTimer || !holdStart) return;
    if (Math.hypot(e.clientX - holdStart.x, e.clientY - holdStart.y) > 12) clearHold();
  }, { passive: true });
  listen(root, "pointerup", clearHold, { passive: true });
  listen(root, "pointercancel", clearHold, { passive: true });
  listen(root, "click", (e) => {
    if (heldFired) {
      heldFired = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, { capture: true });
}

export const PAIR_VARS_CSS = `
  :host([data-moba-win="1"][data-moba-split]) {
    --moba-vtop: var(--ro-view-top, 0px);
    --moba-gap: 10px;
    --moba-pad-x: 10px;
    --moba-top-safe: 88px;
    --moba-bot-safe: 10px;
    --moba-left-ratio: 0.54;
    --moba-right-ratio: 0.46;
    --moba-pair-w: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2);
    --moba-pair-h: calc(var(--ro-view-height, 100dvh) - var(--moba-top-safe) - var(--moba-bot-safe));
    --moba-pair-left: var(--moba-pad-x);
    --moba-pair-top: calc(var(--moba-vtop) + var(--moba-top-safe));
    /* Character Window: starts low enough to leave the player card tappable. */
    --moba-char-w: min(1120px, var(--moba-pair-w));
    --moba-char-h: min(760px, calc(var(--ro-view-height, 100dvh) - 80px));
    --moba-char-left: calc((var(--ro-view-width, 100vw) - var(--moba-char-w)) / 2);
    --moba-char-top: calc(var(--moba-vtop) + max(72px, (var(--ro-view-height, 100dvh) - var(--moba-char-h)) / 2));
    transition: left 0.16s ease, top 0.16s ease, width 0.16s ease, height 0.16s ease;
  }
` + phoneOnly(`
  /* A phone gives the pair nearly all of its height, but not the top 58px: the top HUD buttons stay tappable. */
  :host([data-moba-win="1"][data-moba-split]) {
    --moba-gap: 6px;
    --moba-pad-x: 6px;
    --moba-top-safe: 58px;
    --moba-bot-safe: 6px;
    --moba-char-h: calc(var(--ro-view-height, 100dvh) - 64px);
    --moba-char-top: calc(var(--moba-vtop) + 58px);
  }
`);

/**
 * Stands one Quick Slot button in for the app's `Set F1`..`Set F4` in `.ro-mobile-toolbar`: a tap
 * hands `onPick` what `pick` says is selected.
 */
export function enhanceQuickSlotToolbar(root, listen, { pick, onPick }) {
  const toolbar = root.querySelector(".ro-mobile-toolbar");
  if (!toolbar) return null;

  for (const btn of toolbar.querySelectorAll("button")) {
    if (/^Set\s*F\d+$/i.test((btn.textContent || "").trim())) btn.dataset.mobaQsItem = "1";
  }

  if (toolbar.querySelector("[data-moba-qs-item]") && !toolbar.querySelector(".moba-quick-slot")) {
    const quickSlot = document.createElement("button");
    quickSlot.type = "button";
    quickSlot.className = "moba-quick-slot";
    quickSlot.textContent = "Quick Slot";
    listen(quickSlot, "click", (e) => {
      e.stopPropagation();
      const entry = pick();
      if (entry) onPick(entry);
    });
    toolbar.appendChild(quickSlot);
  }
  return toolbar;
}

export function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  }[c]));
}

/** What a drag from a client element would carry. The client hands its own data to whatever is
 * dragged and exposes it no other way, so the drag is started and ended at once. Its handlers
 * record the drag in `window._OBJ_DRAG_`, which decides where a drag may drop, so the record of
 * a drag the player is making is put back. */
export function dragData(el) {
  const dragging = globalThis._OBJ_DRAG_;
  let payload = "";
  const fire = (type) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", {
      value: { setData: (_, value) => { payload = value; }, setDragImage: () => {} },
    });
    el.dispatchEvent(event);
  };
  fire("dragstart");
  fire("dragend");
  if (dragging) globalThis._OBJ_DRAG_ = dragging;
  return payload ? JSON.parse(payload).data : null;
}

/** Drops a payload on a client element that takes drops, as a finished drag would. */
export function dropPayload(target, data) {
  if (!target) return false;
  const payload = JSON.stringify(data);
  const drop = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(drop, "dataTransfer", { value: { getData: () => payload } });
  target.dispatchEvent(drop);
  return true;
}

/** Puts an Inventory item into a client window that takes items by drop. */
export function dropInventoryItem(target, index) {
  dropPayload(target, { type: "item", from: "Inventory", data: { index } });
}

/** Moves an item between the client's windows the way a drag does, so the client
 * hands over its own item data and asks for a quantity when it needs one. */
export function dragItemOnto(itemEl, target) {
  if (!itemEl || !target) return;
  const dataTransfer = new DataTransfer();
  const fire = (el, type) =>
    el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer }));
  fire(itemEl, "dragstart");
  fire(target, "drop");
  fire(itemEl, "dragend");
}

/** Trade and Mail stand left of Inventory while the player picks items for them. */
export function besideInventoryCss(key) {
  const paired = `:host([data-moba-win="1"][data-moba-split="${key}"][data-moba-paired="pair"])`;
  return `
  ${PAIR_VARS_CSS}
  ${paired} {
    left: var(--moba-pair-left) !important;
    top: var(--moba-pair-top) !important;
    width: calc(var(--moba-pair-w) * var(--moba-left-ratio) - var(--moba-gap) / 2) !important;
    height: var(--moba-pair-h) !important;
    transform: none !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    ${paired} {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 8px) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
    }
  }
`;
}

/** Frame of an item window: left of Inventory, or alone and centred. */
export function itemWindowFrameCss(key) {
  const host = `:host([data-moba-win="1"][data-moba-split="${key}"])`;
  const solo = `:host([data-moba-win="1"][data-moba-split="${key}"][data-moba-paired="solo"])`;
  const paired = `:host([data-moba-win="1"][data-moba-split="${key}"]:not([data-moba-paired="solo"]))`;
  return `
  ${PAIR_VARS_CSS}
  ${host} {
    left: var(--moba-pair-left) !important;
    top: var(--moba-pair-top) !important;
    width: calc(var(--moba-pair-w) * var(--moba-left-ratio) - var(--moba-gap) / 2) !important;
    height: var(--moba-pair-h) !important;
    transform: none !important;
    max-width: none !important;
    max-height: none !important;
    z-index: 4200 !important;
    overflow: hidden !important;
  }
  ${host} :is(#EnchantGrade, #Enchant) {
    background:
      radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
      linear-gradient(170deg, var(--moba-c-surface-top-98), var(--moba-c-surface-bottom-99)) !important;
    border: 1.5px solid var(--moba-c-line-34) !important;
    border-radius: 16px !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  ${solo} {
    left: 50% !important;
    transform: translateX(-50%) !important;
    width: min(560px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    ${paired} {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 8px) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      transform: none !important;
    }
    ${solo} {
      top: calc(var(--moba-vtop) + 12px) !important;
      height: min(680px, calc(var(--ro-view-height, 100dvh) - 24px)) !important;
    }
  }
`;
}
