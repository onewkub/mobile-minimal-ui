import {
  WIN_RE,
  MODAL_RE,
  COLOR_FIX_RE,
  HOLD_INFO_RE,
  buildDarkSurfaceCss,
} from "./theme.js";

const checkboxUrlCache = new Map();
const touchScrollRoots = new WeakSet();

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

function attachTouchScroll(root, listen) {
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

function attachCheckboxStyler(root, api, listen) {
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

function attachColorFixer(root, api) {
  const fixColors = () => {
    for (const el of root.querySelectorAll("span, font, p, div, td, th")) {
      if (el.children.length > 0 && !el.getAttribute("style") && !el.getAttribute("color")) continue;
      const cs = getComputedStyle(el).color;
      const m = cs.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      let r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (Math.max(r, g, b) < 60 && Math.max(r, g, b) - Math.min(r, g, b) < 25) {
        el.style.setProperty("color", "#f1f5f9", "important");
      } else if (lum < 165) {
        const lift = 0.58;
        r = Math.round(r + (255 - r) * lift);
        g = Math.round(g + (255 - g) * lift);
        b = Math.round(b + (255 - b) * lift);
        el.style.setProperty("color", `rgb(${r}, ${g}, ${b})`, "important");
      }
    }
  };
  fixColors();
  const obs = new MutationObserver(fixColors);
  obs.observe(root, { childList: true, subtree: true });
  api.cleanup(() => obs.disconnect());
}

function attachLongPressInfo(root, isSkill, listen) {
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
    const item = e.target?.closest?.(".item, .skill");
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
  }, true);
}

const ITEM_INFO_CSS = `
  :host([data-moba-win="1"][data-moba-split="iteminfo"]),
  :host([data-moba-win="1"][data-moba-split="itemcompare"]) {
    width: min(480px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="iteminfo"][data-moba-paired="pair"]) {
    left: calc(50% + 6px) !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    width: min(440px, calc(50vw - 18px)) !important;
  }
  :host([data-moba-win="1"][data-moba-split="itemcompare"]) {
    left: auto !important;
    right: calc(50% + 6px) !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    width: min(440px, calc(50vw - 18px)) !important;
  }
  @media (max-width: 720px) {
    :host([data-moba-win="1"][data-moba-split="iteminfo"][data-moba-paired="pair"]) {
      left: 50% !important;
      top: calc(50% + 6px) !important;
      transform: translateX(-50%) !important;
      width: min(480px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
      max-height: calc(50dvh - 16px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="itemcompare"]) {
      left: 50% !important;
      right: auto !important;
      top: auto !important;
      bottom: calc(50% + 6px) !important;
      transform: translateX(-50%) !important;
      width: min(480px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
      max-height: calc(50dvh - 16px) !important;
    }
  }
  :host([data-moba-win="1"]) .ui-component-root {
    width: 100% !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) {
    width: 100% !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    padding: clamp(10px, 1.8vmin, 14px) !important;
    box-sizing: border-box !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    container-type: inline-size !important;
    container-name: iteminfo !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .container {
    position: relative !important;
    height: auto !important;
    min-height: 0 !important;
    box-sizing: border-box !important;
    display: grid !important;
    grid-template-columns: clamp(76px, 22cqi, 112px) minmax(0, 1fr) !important;
    grid-template-rows: auto auto 1fr !important;
    column-gap: clamp(10px, 3cqi, 16px) !important;
    row-gap: 8px !important;
    padding: clamp(10px, 2.6cqi, 16px) !important;
    border-radius: 14px !important;
    background: linear-gradient(165deg, rgba(30, 46, 76, 0.6), rgba(12, 18, 32, 0.82)) !important;
    background-image: linear-gradient(165deg, rgba(30, 46, 76, 0.6), rgba(12, 18, 32, 0.82)) !important;
    border: 1px solid rgba(148, 197, 255, 0.3) !important;
    box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.18) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .collection {
    position: relative !important;
    inset: auto !important;
    grid-column: 1 !important;
    grid-row: 1 / span 2 !important;
    width: 100% !important;
    height: auto !important;
    aspect-ratio: 3 / 4 !important;
    align-self: start !important;
    border-radius: 12px !important;
    background-color: rgba(255, 255, 255, 0.07) !important;
    background-position: center !important;
    background-size: contain !important;
    background-repeat: no-repeat !important;
    border: 1px solid rgba(148, 197, 255, 0.24) !important;
    image-rendering: pixelated !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .preview-action {
    grid-column: 1 !important;
    grid-row: 3 !important;
    padding: 0 !important;
    align-self: start !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .btn_mounting {
    width: 100% !important;
    height: auto !important;
    min-height: 32px !important;
    padding: 4px 8px !important;
    border-radius: 9px !important;
    background-image: none !important;
    background: linear-gradient(180deg, rgba(56, 82, 128, 0.42), rgba(24, 36, 62, 0.68)) !important;
    border: 1px solid rgba(148, 197, 255, 0.34) !important;
    color: #e0f2fe !important;
    font-size: 11.5px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .event_view {
    display: none !important;
  }
  :host([data-moba-win="1"]) .ItemInfo.is-card-art .collection {
    background-size: cover !important;
    image-rendering: auto !important;
    border-color: rgba(125, 211, 252, 0.5) !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .title {
    position: static !important;
    grid-column: 2 !important;
    grid-row: 1 !important;
    width: auto !important;
    height: auto !important;
    min-height: 0 !important;
    padding: 0 40px 6px 0 !important;
    margin: 0 !important;
    font-size: clamp(14px, 3.6cqi, 17px) !important;
    font-weight: 700 !important;
    line-height: 1.3 !important;
    color: #f8fafc !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7) !important;
    white-space: normal !important;
    overflow: visible !important;
    border-bottom: 1px solid rgba(148, 197, 255, 0.22) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .title.damaged {
    color: #fca5a5 !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .close {
    position: absolute !important;
    top: 8px !important;
    right: 8px !important;
    z-index: 4 !important;
    width: 34px !important;
    height: 34px !important;
    min-width: 34px !important;
    min-height: 34px !important;
    padding: 0 !important;
    border-radius: 999px !important;
    background-image: none !important;
    background: rgba(255, 255, 255, 0.12) !important;
    border: 1px solid rgba(148, 197, 255, 0.4) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 0 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .close::after {
    content: "";
    width: 16px;
    height: 16px;
    background-image: url("${""}ICON_CLOSE_PLACEHOLDER");
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description {
    position: relative !important;
    inset: auto !important;
    grid-column: 2 !important;
    grid-row: 2 / span 2 !important;
    width: auto !important;
    height: auto !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 260px) !important;
    min-height: 90px !important;
    padding: 2px 8px 6px 0 !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    line-height: 1.55 !important;
    font-size: clamp(12.5px, 3cqi, 14.5px) !important;
    color: #e2e8f0 !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    overflow-wrap: anywhere !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description .description-inner {
    width: 100% !important;
    padding-bottom: 8px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .ro-custom-scrollbar {
    display: none !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description::-webkit-scrollbar {
    width: 5px !important;
    height: 5px !important;
    background: transparent !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description::-webkit-scrollbar-track {
    background: rgba(15, 23, 42, 0.35) !important;
    border-radius: 999px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description::-webkit-scrollbar-thumb {
    background: rgba(148, 197, 255, 0.36) !important;
    background-image: none !important;
    border: none !important;
    border-radius: 999px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description::-webkit-scrollbar-button {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description * {
    max-width: 100% !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description hr,
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description-inner hr {
    border: 0 !important;
    border-top: 1px solid rgba(148, 197, 255, 0.24) !important;
    margin: 8px 0 !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .extend {
    display: none !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .option-container:empty {
    display: none !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .option-container,
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .optionlist {
    background: rgba(15, 23, 42, 0.62) !important;
    border: 1px solid rgba(148, 197, 255, 0.22) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    margin: 0 !important;
    color: #e2e8f0 !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist {
    background: rgba(15, 23, 42, 0.62) !important;
    background-image: none !important;
    border: 1px solid rgba(148, 197, 255, 0.22) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .border,
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .optionlist .border {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 8px !important;
    align-items: center !important;
    min-height: 38px !important;
    padding: 2px 4px !important;
    border: none !important;
    background: transparent !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .border:empty {
    min-height: 0 !important;
    padding: 0 !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist:has(.border:empty) {
    display: none !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .item {
    width: 38px !important;
    height: 38px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 9px !important;
    background: rgba(255, 255, 255, 0.07) !important;
    border: 1px solid rgba(148, 197, 255, 0.28) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .item .icon {
    width: 24px !important;
    height: 24px !important;
    transform: scale(1.2) !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
    image-rendering: pixelated !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .item .name {
    background: rgba(8, 12, 22, 0.92) !important;
    border: 1px solid rgba(148, 197, 255, 0.3) !important;
    border-radius: 8px !important;
    color: #f1f5f9 !important;
    font-size: 11.5px !important;
    height: auto !important;
    padding: 4px 8px !important;
  }
  @container iteminfo (max-width: 340px) {
    .container { grid-template-columns: 64px minmax(0, 1fr) !important; }
  }
`;

const PAIR_VARS_CSS = `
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
    transition: left 0.16s ease, top 0.16s ease, width 0.16s ease, height 0.16s ease;
  }
`;

function buildEquipCss(icons) {
  return `
    ${PAIR_VARS_CSS}
    :host([data-moba-win="1"][data-moba-split="equip"]) {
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
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) {
      height: calc(var(--moba-pair-h) * 0.53 - var(--moba-gap) / 2) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="solo"]) {
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(680px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
    }
    @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
      :host([data-moba-win="1"][data-moba-split="equip"]:not([data-moba-paired="solo"])) {
        left: var(--moba-pad-x) !important;
        top: calc(var(--moba-vtop) + 8px) !important;
        width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
        height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
        transform: none !important;
      }
      :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) {
        height: calc((var(--ro-view-height, 100dvh) - 26px) * 0.36) !important;
      }
      :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="solo"]) {
        top: calc(var(--moba-vtop) + 12px) !important;
        height: min(680px, calc(var(--ro-view-height, 100dvh) - 24px)) !important;
      }
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      container-type: inline-size !important;
      container-name: equiproot !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .titlebar {
      width: 100% !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab-manager {
      display: flex !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      flex-shrink: 0 !important;
      gap: clamp(3px, 1cqi, 6px) !important;
      padding: clamp(4px, 1cqi, 7px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab {
      flex: 1 1 0 !important;
      min-width: 0 !important;
      width: auto !important;
      height: auto !important;
      margin: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a {
      width: 100% !important;
      min-width: 0 !important;
      padding: clamp(5px, 1.1cqi, 8px) clamp(3px, 0.9cqi, 8px) !important;
      min-height: clamp(30px, 4.8dvh, 38px) !important;
      height: 100% !important;
      font-size: clamp(10.5px, 2.4cqi, 13px) !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      box-sizing: border-box !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: clamp(3px, 0.9cqi, 6px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a span {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      text-align: center !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a::before {
      content: "";
      display: inline-block;
      width: clamp(13px, 3.2cqi, 17px);
      height: clamp(13px, 3.2cqi, 17px);
      flex-shrink: 0;
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    @container equiproot (max-width: 340px) {
      #EquipmentV4 .tab a::before { display: none !important; }
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab:nth-child(1) a::before { background-image: url("${icons.tab_general}"); }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab:nth-child(2) a::before { background-image: url("${icons.tab_costume}"); }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab:nth-child(3) a::before { background-image: url("${icons.tab_title}"); }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab:nth-child(4) a::before { background-image: url("${icons.atk}"); }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .panel {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: space-between !important;
      padding: clamp(6px, 1.4cqi, 12px) !important;
      gap: clamp(4px, 1dvh, 8px) !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      container-type: size !important;
      container-name: equippanel !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content.hide {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#general, #costume):not(.hide) {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      flex: 1 1 auto !important;
      overflow: hidden !important;
      background-image: radial-gradient(circle at 50% 48%, rgba(56, 189, 248, 0.16), rgba(15, 23, 42, 0.2) 44%, transparent 66%) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#general, #costume):not(.hide) tbody {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) minmax(68px, 24%) minmax(0, 1fr) !important;
      grid-template-rows: repeat(5, minmax(34px, 1fr)) !important;
      gap: clamp(4px, 1.1cqh, 8px) clamp(6px, 1.5cqi, 12px) !important;
      width: 100% !important;
      height: 100% !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#general, #costume):not(.hide) tr {
      display: contents !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col1,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col3 {
      width: 100% !important;
      min-width: 0 !important;
      height: 100% !important;
      min-height: 0 !important;
      padding: 0 !important;
      position: relative !important;
      border-radius: clamp(8px, 2cqi, 12px) !important;
      background: rgba(15, 23, 42, 0.42) !important;
      border: 1px dashed rgba(148, 197, 255, 0.18) !important;
      box-sizing: border-box !important;
      display: flex !important;
      align-items: center !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col1 { grid-column: 1 !important; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col3 { grid-column: 3 !important; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 :is(.col1, .col3):has(.item) {
      border-style: solid !important;
      border-color: transparent !important;
      background: transparent !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 :is(.col1, .col3):not(:has(.item))::before {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: clamp(9.5px, 2cqi, 11.5px);
      font-weight: 600;
      letter-spacing: 0.04em;
      color: rgba(148, 163, 184, 0.46);
      pointer-events: none;
      text-align: center;
      padding: 2px 6px;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .head_top:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .costume_head_top:not(:has(.item))::before { content: "Head Top"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .head_mid:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .costume_head_mid:not(:has(.item))::before { content: "Head Mid"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .head_bottom:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .costume_head_bottom:not(:has(.item))::before { content: "Head Low"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .armor:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_armor:not(:has(.item))::before { content: "Armor"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .weapon:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_weapon:not(:has(.item))::before { content: "Weapon"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shield:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_shield:not(:has(.item))::before { content: "Shield"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .garment:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_garment:not(:has(.item))::before { content: "Garment"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shoes:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_shoes:not(:has(.item))::before { content: "Shoes"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .accessory1:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_accessory1:not(:has(.item))::before { content: "Accessory L"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .accessory2:not(:has(.item))::before,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .shadow_accessory2:not(:has(.item))::before { content: "Accessory R"; }

    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 td[rowspan] {
      grid-column: 2 !important;
      grid-row: 1 / 6 !important;
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col2 {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      position: relative !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col2 canvas {
      width: clamp(54px, min(20cqi, 23cqh), 124px) !important;
      height: auto !important;
      aspect-ratio: 55 / 125 !important;
      transform: none !important;
      image-rendering: pixelated !important;
      filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.55)) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item {
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      padding: clamp(4px, 1cqi, 8px) clamp(6px, 1.6cqi, 12px) !important;
      border-radius: clamp(8px, 2cqi, 12px) !important;
      gap: clamp(6px, 1.5cqi, 10px) !important;
      background: linear-gradient(165deg, rgba(30, 46, 76, 0.58), rgba(15, 23, 42, 0.72)) !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.14) !important;
      display: flex !important;
      align-items: center !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item .itemName {
      display: flex !important;
      align-items: center !important;
      width: 100% !important;
      min-width: 0 !important;
      gap: clamp(6px, 1.4cqi, 10px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col1 .item button,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col3 .item button,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col1 .item span,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .col3 .item span {
      float: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item button {
      width: 24px !important;
      height: 24px !important;
      transform: scale(1.3) !important;
      transform-origin: center !important;
      flex-shrink: 0 !important;
      margin: 0 2px !important;
    }
    @container equippanel (max-height: 270px) {
      #EquipmentV4 .item button { transform: scale(1.08) !important; }
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item span {
      width: auto !important;
      height: auto !important;
      min-height: 0 !important;
      flex: 1 1 0 !important;
      min-width: 0 !important;
      font-size: clamp(10.5px, 2.35cqi, 13.5px) !important;
      line-height: 1.28 !important;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75) !important;
      word-break: break-word !important;
      white-space: normal !important;
      display: -webkit-box !important;
      -webkit-line-clamp: 2 !important;
      -webkit-box-orient: vertical !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #title td,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin td {
      vertical-align: top !important;
      width: 100% !important;
      height: 100% !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #title .title-list {
      width: 100% !important;
      height: 100% !important;
      min-height: 140px !important;
      box-sizing: border-box !important;
      background: rgba(15, 23, 42, 0.72) !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
      border-radius: 12px !important;
      padding: 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option {
      min-height: 36px !important;
      display: flex !important;
      align-items: center !important;
      padding: 6px 10px !important;
      border-radius: 8px !important;
      color: #e2e8f0 !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option.selected,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option:hover {
      background: rgba(56, 189, 248, 0.24) !important;
      border-color: rgba(125, 211, 252, 0.6) !important;
      color: #ffffff !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .damageskin-selector {
      width: 100% !important;
      display: grid !important;
      grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)) !important;
      gap: 10px !important;
      padding: 10px !important;
      box-sizing: border-box !important;
      background: rgba(15, 23, 42, 0.72) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
      border-radius: 12px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-wrapper {
      width: 100% !important;
      padding: 8px 6px !important;
      border-radius: 10px !important;
      background: rgba(255, 255, 255, 0.05) !important;
      border: 1px solid rgba(148, 197, 255, 0.18) !important;
      box-sizing: border-box !important;
      gap: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-option {
      width: 100% !important;
      height: 82px !important;
      border-radius: 8px !important;
      background-color: rgba(30, 46, 78, 0.45) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-option span {
      top: 0 !important;
      margin-bottom: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-wrapper > div:first-child {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      margin-top: 2px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .panel :is(span, p, label, td, th, div) {
      color: #f1f5f9 !important;
      text-shadow: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .attachment-controls {
      height: auto !important;
      min-height: 32px !important;
      background-image: none !important;
      background: rgba(15, 23, 42, 0.55) !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
      border-radius: 10px !important;
      padding: 4px 10px !important;
      flex-wrap: wrap !important;
      gap: 10px !important;
      align-items: center !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .attachment-control {
      position: static !important;
      height: auto !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer {
      height: auto !important;
      min-height: clamp(34px, 5.2dvh, 42px) !important;
      padding: clamp(5px, 1dvh, 8px) 10px !important;
      border-radius: 10px !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .clear {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .left,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .right {
      float: none !important;
      margin: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .left label {
      font-size: clamp(11.5px, 2.3cqi, 13px) !important;
      font-weight: 600 !important;
      line-height: 24px !important;
      padding: 0 6px 0 2px !important;
      margin: 0 4px 0 0 !important;
      cursor: pointer !important;
      user-select: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .left label[style*="display: none"],
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .left label[style*="display:none"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer :is(.switch_equip, .remove_equip) {
      width: auto !important;
      height: clamp(26px, 4.2dvh, 32px) !important;
      padding: 0 10px !important;
      border-radius: 8px !important;
      background-image: none !important;
      background: linear-gradient(180deg, rgba(56, 82, 128, 0.42), rgba(24, 36, 62, 0.68)) !important;
      border: 1px solid rgba(148, 197, 255, 0.34) !important;
      color: #e0f2fe !important;
      font-size: clamp(10.5px, 2.2cqi, 12px) !important;
      font-weight: 600 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .switch_equip::after { content: "Swap"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .remove_equip::after { content: "Take Off"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) .ro-mobile-toolbar {
      padding: clamp(5px, 1dvh, 8px) 10px !important;
      gap: 6px !important;
      flex-shrink: 0 !important;
      border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
      background: rgba(8, 13, 24, 0.42) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) #EquipmentV4 .titlebar {
      min-height: 32px !important;
      height: 32px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) #EquipmentV4 .tab-manager {
      padding: 4px 6px !important;
      gap: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) #EquipmentV4 .tab a {
      min-height: 28px !important;
      padding: 3px 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) #EquipmentV4 .panel {
      padding: 5px 8px !important;
      gap: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) #EquipmentV4 .footer {
      min-height: 30px !important;
      padding: 4px 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="stack-top"]) .ro-mobile-toolbar {
      padding: 4px 8px !important;
    }
  `;
}

function buildInvCss(icons) {
  return `
    ${PAIR_VARS_CSS}
    :host([data-moba-win="1"][data-moba-split="inv"]) {
      left: calc(var(--moba-pair-left) + var(--moba-pair-w) * var(--moba-left-ratio) + var(--moba-gap) / 2) !important;
      top: var(--moba-pair-top) !important;
      width: calc(var(--moba-pair-w) * var(--moba-right-ratio) - var(--moba-gap) / 2) !important;
      height: var(--moba-pair-h) !important;
      transform: none !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4200 !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"][data-moba-paired="solo"]) {
      left: 50% !important;
      transform: translateX(-50%) !important;
      width: min(720px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
    }
    @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
      :host([data-moba-win="1"][data-moba-split="inv"]:not([data-moba-paired="solo"])) {
        left: var(--moba-pad-x) !important;
        top: calc(var(--moba-vtop) + 8px + (var(--ro-view-height, 100dvh) - 22px) * 0.46 + 6px) !important;
        width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
        height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.54) !important;
        transform: none !important;
      }
      :host([data-moba-win="1"][data-moba-split="inv"][data-moba-paired="solo"]) {
        top: calc(var(--moba-vtop) + 12px) !important;
        height: min(680px, calc(var(--ro-view-height, 100dvh) - 24px)) !important;
      }
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 {
      width: 100% !important;
      height: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      container-type: inline-size !important;
      container-name: invroot !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .hidden {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .panel,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .middle {
      flex: 1 1 auto !important;
      min-height: 0 !important;
      height: auto !important;
      max-height: none !important;
      padding: 0 !important;
      border: none !important;
      background: transparent !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .panel {
      padding: clamp(6px, 1.3cqi, 10px) !important;
      gap: clamp(5px, 1dvh, 8px) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs {
      gap: clamp(4px, 1.1cqi, 8px) !important;
      padding: 0 !important;
      margin-bottom: clamp(5px, 1dvh, 8px) !important;
      min-height: 0 !important;
      border: none !important;
      background: transparent !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab {
      flex: 1 1 0 !important;
      min-width: 0 !important;
      min-height: clamp(32px, 5dvh, 42px) !important;
      height: clamp(32px, 5dvh, 42px) !important;
      padding: 0 6px !important;
      left: 0 !important;
      transform: none !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: clamp(4px, 1cqi, 7px) !important;
      border-radius: 10px !important;
      background: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      font-size: clamp(11px, 2.3cqi, 13.5px) !important;
      font-weight: 600 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab::before {
      content: "";
      display: inline-block;
      width: clamp(14px, 3.2cqi, 19px);
      height: clamp(14px, 3.2cqi, 19px);
      flex-shrink: 0;
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(1)::before { background-image: url("${icons.tab_use}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(2)::before { background-image: url("${icons.tab_eqp}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(3)::before { background-image: url("${icons.tab_etc}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab:nth-child(4)::before { background-image: url("${icons.tab_fav}"); }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.selected,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.on,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab.active,
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .tabs .tab[aria-selected="true"] {
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.34), rgba(14, 116, 144, 0.28)) !important;
      border-color: rgba(125, 211, 252, 0.78) !important;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(224, 242, 254, 0.35) !important;
      color: #ffffff !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .container {
      position: relative !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
      border-radius: 12px !important;
      background: rgba(10, 16, 30, 0.52) !important;
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.32) !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .scroll-host {
      position: absolute !important;
      inset: 0 !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      scrollbar-width: thin !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .scroll-host::-webkit-scrollbar {
      display: block !important;
      width: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content {
      width: 100% !important;
      min-height: 100% !important;
      height: auto !important;
      max-height: none !important;
      margin: 0 !important;
      border: none !important;
      background: transparent !important;
      background-image: none !important;
      box-sizing: border-box !important;
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(clamp(48px, 11.5cqi, 70px), 1fr)) !important;
      grid-auto-rows: auto !important;
      align-content: start !important;
      gap: clamp(5px, 1.3cqi, 9px) !important;
      padding: clamp(7px, 1.5cqi, 12px) !important;
      overflow: visible !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item {
      position: relative !important;
      width: 100% !important;
      height: auto !important;
      aspect-ratio: 1 / 1 !important;
      min-width: 0 !important;
      min-height: 0 !important;
      border-radius: clamp(8px, 1.8cqi, 12px) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      background: linear-gradient(165deg, rgba(30, 46, 76, 0.48), rgba(15, 23, 42, 0.68)) !important;
      border: 1px solid rgba(148, 197, 255, 0.24) !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item .icon {
      position: static !important;
      transform: scale(1.6) !important;
      image-rendering: pixelated !important;
    }
    @container invroot (max-width: 390px) {
      #InventoryV3 .content .item .icon { transform: scale(1.38) !important; }
    }
    @container invroot (min-width: 560px) {
      #InventoryV3 .content .item .icon { transform: scale(1.8) !important; }
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .content .item .amount {
      position: absolute !important;
      bottom: 3px !important;
      right: 4px !important;
      left: auto !important;
      top: auto !important;
      padding: 1px 5px !important;
      border-radius: 6px !important;
      background: rgba(8, 12, 22, 0.84) !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
      font-size: clamp(9.5px, 2cqi, 11.5px) !important;
      font-weight: 700 !important;
      line-height: 1.15 !important;
      text-shadow: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer {
      position: relative !important;
      min-height: clamp(34px, 5.2dvh, 42px) !important;
      height: auto !important;
      border-radius: 10px !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 4px 10px !important;
      flex-shrink: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .extend {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer > div:not(.hidden) {
      position: relative !important;
      left: auto !important;
      top: auto !important;
      right: auto !important;
      bottom: auto !important;
      width: auto !important;
      height: auto !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .expand:not(.hidden) {
      margin-right: auto !important;
      padding: 3px 8px !important;
      border-radius: 8px !important;
      background: rgba(15, 23, 42, 0.55) !important;
      border: 1px solid rgba(148, 197, 255, 0.22) !important;
      font-size: clamp(11px, 2.2cqi, 12.5px) !important;
      font-weight: 600 !important;
      font-variant-numeric: tabular-nums !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .expand .item_expansion {
      width: 18px !important;
      height: 18px !important;
      min-width: 18px !important;
      min-height: 18px !important;
      margin-right: 4px !important;
      background-position: center !important;
      background-size: contain !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer :is(.droplock, .compare, .deallock_on, .deallock_off, .sort) button {
      width: auto !important;
      min-width: clamp(32px, 5cqi, 38px) !important;
      height: clamp(28px, 4.4dvh, 34px) !important;
      min-height: clamp(28px, 4.4dvh, 34px) !important;
      padding: 0 8px !important;
      border-radius: 8px !important;
      background-color: rgba(30, 46, 78, 0.55) !important;
      background-position: 7px center !important;
      background-repeat: no-repeat !important;
      background-size: 15px 15px !important;
      border: 1px solid rgba(148, 197, 255, 0.34) !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.18) !important;
      color: #e0f2fe !important;
      font-size: clamp(10.5px, 2cqi, 12px) !important;
      font-weight: 600 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_drop_lock { padding-left: 26px !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_drop_lock::after { content: "Lock"; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_compare { padding-left: 26px !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_compare::after { content: "Compare"; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_sort { background-image: none !important; }
    :host([data-moba-win="1"][data-moba-split="inv"]) #InventoryV3 .footer .item_sort::after { content: "Sort"; }
    @container invroot (max-width: 380px) {
      #InventoryV3 .footer :is(.item_drop_lock, .item_compare) {
        padding: 0 8px !important;
        background-position: center !important;
      }
      #InventoryV3 .footer :is(.item_drop_lock, .item_compare)::after { content: "" !important; }
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar {
      position: relative !important;
      padding: clamp(6px, 1dvh, 9px) 10px !important;
      gap: 8px !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      flex-shrink: 0 !important;
      border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
      background: rgba(8, 13, 24, 0.42) !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar button {
      min-height: 34px !important;
      padding: 0 14px !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      border-radius: 9px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar button[data-moba-qs-item="1"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-open="1"] button[data-moba-qs-item="1"] {
      display: inline-flex !important;
      background: linear-gradient(170deg, rgba(20, 29, 48, 0.96), rgba(10, 15, 26, 0.98)) !important;
      border: 1px solid rgba(148, 197, 255, 0.5) !important;
      padding: 0 10px !important;
      font-size: 12px !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar .moba-qs-toggle {
      margin-left: auto !important;
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.24), rgba(14, 116, 144, 0.24)) !important;
      border: 1px solid rgba(125, 211, 252, 0.52) !important;
      color: #e0f2fe !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-hide="1"] .moba-qs-toggle,
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar[data-moba-qs-hide="1"] button[data-moba-qs-item="1"] {
      display: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="inv"]) .ro-mobile-toolbar output {
      display: none !important;
    }
  `;
}

const STORAGE_CSS = `
  ${PAIR_VARS_CSS}
  :host([data-moba-win="1"][data-moba-split="storage"]) {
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
  :host([data-moba-win="1"][data-moba-split="storage"][data-moba-paired="solo"]) {
    left: 50% !important;
    transform: translateX(-50%) !important;
    width: min(680px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="storage"]:not([data-moba-paired="solo"])) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 8px) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      transform: none !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage {
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel table,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel tbody,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel tr,
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .container {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .panel td:has(.container) {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :host([data-moba-win="1"][data-moba-split="storage"]) #Storage .content {
    flex: 1 1 auto !important;
    height: auto !important;
    max-height: none !important;
    min-height: 0 !important;
    overflow-y: auto !important;
  }
`;

const SKILL_TREE_CSS = `
  :host([data-moba-win="1"][data-moba-split="skill"]) {
    left: 50% !important;
    transform: translateX(-50%) !important;
    top: calc(var(--ro-view-top, 0px) + clamp(8px, 6dvh, 48px)) !important;
    width: min(960px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
    height: min(740px, calc(var(--ro-view-height, 100dvh) - clamp(16px, 8dvh, 72px))) !important;
    max-width: none !important;
    max-height: none !important;
    z-index: 4200 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ui-component-root {
    height: 100% !important;
    width: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    height: auto !important;
    width: 100% !important;
    position: relative !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 > .border,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList > .border {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    width: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    border: none !important;
    margin: 0 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .panel {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    width: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right {
    font-size: 0 !important;
    display: flex !important;
    align-items: center !important;
    margin-left: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .view_skill_info,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .resize,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .extend {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content {
    flex: 1 1 auto !important;
    height: auto !important;
    min-height: 0 !important;
    width: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    position: relative !important;
    background: transparent !important;
    border: none !important;
    padding: 6px 10px !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content {
    flex: 1 1 auto !important;
    height: auto !important;
    min-height: 0 !important;
    width: 100% !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    padding: 10px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content[style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content[style*="display:none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tabs-mini {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    width: 100% !important;
    position: relative !important;
    display: flex !important;
    flex-wrap: wrap !important;
    align-content: flex-start !important;
    gap: 6px !important;
    padding: 4px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tabs-mini::before,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tabs-mini::after {
    display: none !important;
    content: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-label-mini {
    background: rgba(255, 255, 255, 0.08) !important;
    background-color: rgba(255, 255, 255, 0.08) !important;
    background-image: none !important;
    border: 1px solid rgba(148, 197, 255, 0.28) !important;
    border-radius: 10px !important;
    color: #e2e8f0 !important;
    min-width: 88px !important;
    height: 40px !important;
    padding: 0 16px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-switch-mini:checked + .tab-label-mini {
    background: rgba(56, 189, 248, 0.26) !important;
    border-color: rgba(125, 211, 252, 0.75) !important;
    color: #ffffff !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-content-mini {
    position: absolute !important;
    left: 4px !important;
    right: 4px !important;
    top: 52px !important;
    bottom: 4px !important;
    width: auto !important;
    height: auto !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    padding: 8px !important;
    box-sizing: border-box !important;
    background: rgba(8, 13, 25, 0.42) !important;
    border: 1px solid rgba(148, 197, 255, 0.16) !important;
    border-radius: 12px !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-switch-mini:checked + label + .tab-content-mini {
    opacity: 1 !important;
    z-index: 4 !important;
    pointer-events: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .contentbig {
    width: 100% !important;
    max-width: 100% !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content table,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content table {
    display: grid !important;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)) !important;
    gap: 8px !important;
    width: 100% !important;
    max-width: 100% !important;
    padding-top: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content table tbody,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content table tbody {
    display: contents !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    width: 100% !important;
    min-height: 62px !important;
    height: auto !important;
    padding: 8px 12px !important;
    border-radius: 12px !important;
    background: linear-gradient(165deg, rgba(30, 46, 76, 0.52), rgba(15, 23, 42, 0.72)) !important;
    border: 1px solid rgba(148, 197, 255, 0.24) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.ro-mobile-selected,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill.ro-mobile-selected {
    background: rgba(56, 189, 248, 0.22) !important;
    border-color: rgba(125, 211, 252, 0.85) !important;
    outline: 2px solid #38bdf8 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .icon,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .icon {
    padding: 0 !important;
    flex-shrink: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 38px !important;
    height: 38px !important;
    border-radius: 9px !important;
    background: rgba(10, 15, 28, 0.72) !important;
    border: 1px solid rgba(148, 197, 255, 0.24) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .icon img,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .icon img {
    width: 28px !important;
    height: 28px !important;
    image-rendering: pixelated !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer:empty,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer:empty {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content td.selectable:not(.type),
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content td.selectable:not(.type) {
    flex: 1 1 auto !important;
    min-width: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content div.name,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content div.name {
    width: auto !important;
    height: auto !important;
    padding: 0 !important;
    line-height: 1.3 !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    white-space: normal !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content div.name .level,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content div.name .level {
    font-size: 11.5px !important;
    font-weight: 500 !important;
    color: #93c5fd !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content td.type,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content td.type {
    flex-shrink: 0 !important;
    margin-left: auto !important;
    font-size: 11.5px !important;
    color: #cbd5e1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .footer {
    flex-shrink: 0 !important;
    height: auto !important;
    min-height: 38px !important;
    display: flex !important;
    align-items: center !important;
    padding: 6px 14px !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .text,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .footer .text {
    padding: 0 !important;
    margin: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar {
    flex-shrink: 0 !important;
    align-items: center !important;
  }
`;

const WIN_STATS_CSS = `
  ${PAIR_VARS_CSS}
  :host([data-moba-win="1"][data-moba-split="stats"]) {
    left: 50% !important;
    top: 50% !important;
    transform: translate(-50%, -50%) !important;
    width: min(540px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
    height: auto !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 48px) !important;
    z-index: 4200 !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]:has(#WinStats[style*="display: none"])),
  :host([data-moba-win="1"][data-moba-split="stats"]:has(#WinStats[style*="display:none"])) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats:not([style*="display: none"]) {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    min-height: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-button,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-track,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel::-webkit-scrollbar-thumb {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="pair-right"]) {
    left: calc(var(--moba-pair-left) + var(--moba-pair-w) * var(--moba-left-ratio) + var(--moba-gap) / 2) !important;
    top: var(--moba-pair-top) !important;
    width: calc(var(--moba-pair-w) * var(--moba-right-ratio) - var(--moba-gap) / 2) !important;
    height: var(--moba-pair-h) !important;
    max-height: none !important;
    transform: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) {
    left: var(--moba-pair-left) !important;
    top: calc(var(--moba-pair-top) + var(--moba-pair-h) * 0.53 + var(--moba-gap) / 2) !important;
    width: calc(var(--moba-pair-w) * var(--moba-left-ratio) - var(--moba-gap) / 2) !important;
    height: calc(var(--moba-pair-h) * 0.47 - var(--moba-gap) / 2) !important;
    max-height: none !important;
    transform: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) #WinStats .titlebar {
    min-height: 32px !important;
    height: 32px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) #WinStats .panel {
    padding: 8px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.statuspoint, .trait_point, [data-moba-statuspt="1"]) {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    min-height: 26px !important;
    line-height: 26px !important;
    margin-bottom: 6px !important;
    padding: 0 12px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    font-variant-numeric: tabular-nums !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid {
    display: grid !important;
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr) !important;
    gap: 12px !important;
    align-items: start !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  @container (max-width: 440px) {
    :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid {
      grid-template-columns: 1fr !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-base {
    display: grid !important;
    grid-template-columns: minmax(96px, auto) auto auto auto !important;
    column-gap: 10px !important;
    justify-content: start !important;
    align-items: start !important;
    padding-right: 12px !important;
    border-right: 1px solid rgba(148, 197, 255, 0.16) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-combat {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 10px !important;
    align-items: start !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid :is(.stats, .bonus, .requirements, .up, .column1, .column2) {
    position: static !important;
    inset: auto !important;
    float: none !important;
    width: auto !important;
    min-width: 0 !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .moba-stats-grid :is(.column1, .column2) > * {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 6px !important;
    padding: 0 6px !important;
    border-radius: 6px !important;
    background: rgba(15, 23, 42, 0.45) !important;
    border: 1px solid rgba(148, 197, 255, 0.14) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > *,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.stats, .trait, .trait_stats, .trait.stats) > div,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.bonus, .t_bonus, .requirements, .t_requirements, .up, .t_up) > * {
    height: 25px !important;
    min-height: 25px !important;
    line-height: 25px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    font-size: 13.5px !important;
    font-variant-numeric: tabular-nums !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.up, .t_up) button {
    min-width: 24px !important;
    height: 22px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer {
    min-height: 30px !important;
    padding: 4px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer .view_traits {
    height: 26px !important;
    line-height: 26px !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="pair-right"]) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 14px + (var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.52) !important;
    }
    :host([data-moba-win="1"][data-moba-split="stats"][data-moba-paired="stack-bot"]) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 14px + (var(--ro-view-height, 100dvh) - 26px) * 0.36) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 26px) * 0.24) !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .panel {
    padding: 12px 14px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.statuspoint, .trait_point) {
    background: rgba(56, 189, 248, 0.16) !important;
    border: 1px solid rgba(125, 211, 252, 0.4) !important;
    border-radius: 10px !important;
    color: #e0f2fe !important;
    padding: 0 12px !important;
    margin-bottom: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.stats, .trait.stats) > :nth-child(n)::before,
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > *::before {
    color: #93c5fd !important;
    font-weight: 600 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .bonus > * {
    color: #4ade80 !important;
    font-weight: 600 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.requirements, .t_requirements) > * {
    color: #94a3b8 !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.column1, .column2, .t_column1, .t_column2) > * {
    border-top: 1px solid rgba(148, 197, 255, 0.16) !important;
    color: #f8fafc !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats :is(.up, .t_up) button {
    background: linear-gradient(135deg, #0ea5e9, #2563eb) !important;
    background-color: #0ea5e9 !important;
    border: 1px solid rgba(125, 211, 252, 0.65) !important;
    border-radius: 10px !important;
    color: #ffffff !important;
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="stats"]) #WinStats .footer .view_traits {
    background: rgba(255, 255, 255, 0.12) !important;
    background-color: rgba(255, 255, 255, 0.12) !important;
    border: 1px solid rgba(148, 197, 255, 0.35) !important;
    border-radius: 10px !important;
    color: #f8fafc !important;
  }
`;

function attachWinStatsLayout(root, api, listen) {
  const tryLayout = () => {
    const winStats = root.querySelector("#WinStats");
    const panel = winStats?.querySelector(".panel");
    if (!panel || panel.dataset.mobaStatsInit === "1") return Boolean(panel);

    const stats = panel.querySelector(".stats");
    const bonus = panel.querySelector(".bonus");
    const req = panel.querySelector(".requirements");
    const up = panel.querySelector(".up");
    const col1List = Array.from(panel.querySelectorAll(".column1"));
    const col2List = Array.from(panel.querySelectorAll(".column2"));
    const col1 = col1List.find((el) => el.children.length >= 4 && /\d/.test(el.textContent || "")) || col1List.at(-1);
    const col2 = col2List.find((el) => el.children.length >= 4 && /\d/.test(el.textContent || "")) || col2List.at(-1);
    if (!stats || !col1 || !col2) return false;

    panel.dataset.mobaStatsInit = "1";

    const statusPt =
      panel.querySelector(".statuspoint") ||
      Array.from(col2.children).find((el) => /status\s*points/i.test(el.textContent || ""));

    const grid = document.createElement("div");
    grid.className = "moba-stats-grid";

    const baseCard = document.createElement("div");
    baseCard.className = "moba-stats-base";
    for (const el of [stats, bonus, req, up]) {
      if (el) baseCard.appendChild(el);
    }

    const combatCard = document.createElement("div");
    combatCard.className = "moba-stats-combat";
    combatCard.appendChild(col1);
    combatCard.appendChild(col2);

    grid.appendChild(baseCard);
    grid.appendChild(combatCard);

    if (statusPt && !statusPt.contains(stats) && !statusPt.contains(col1) && !statusPt.contains(col2)) {
      statusPt.dataset.mobaStatuspt = "1";
      panel.prepend(statusPt);
      statusPt.insertAdjacentElement("afterend", grid);
    } else {
      panel.prepend(grid);
    }

    const viewTraitsBtn = winStats.querySelector(".footer .view_traits, .view_traits");
    if (viewTraitsBtn) {
      listen(viewTraitsBtn, "click", () => {
        winStats.classList.toggle("moba-traits-open");
      });
    }
    return true;
  };

  if (!tryLayout()) {
    const obs = new MutationObserver(() => {
      if (tryLayout()) obs.disconnect();
    });
    obs.observe(root, { childList: true, subtree: true });
    api.cleanup(() => obs.disconnect());
  }
}

function attachInvToolbarEnhancer(root, api, listen) {
  const updateTabContext = (toolbar) => {
    if (!toolbar) return;
    const tabs = Array.from(root.querySelectorAll("#InventoryV3 .tabs .tab"));
    if (!tabs.length) {
      toolbar.removeAttribute("data-moba-qs-hide");
      return;
    }
    const activeIdx = tabs.findIndex(
      (t) =>
        t.classList.contains("selected") ||
        t.classList.contains("on") ||
        t.classList.contains("active") ||
        t.getAttribute("aria-selected") === "true"
    );
    const hideQuickSlot = activeIdx === 1 || activeIdx === 2;
    if (hideQuickSlot) {
      toolbar.setAttribute("data-moba-qs-hide", "1");
      toolbar.removeAttribute("data-moba-qs-open");
    } else {
      toolbar.removeAttribute("data-moba-qs-hide");
    }
  };

  const tryInit = () => {
    const toolbar = root.querySelector(".ro-mobile-toolbar");
    if (!toolbar || toolbar.dataset.mobaQsInit === "1") return Boolean(toolbar);

    const setBtns = Array.from(toolbar.querySelectorAll("button")).filter((b) =>
      /^Set\s*F\d+$/i.test((b.textContent || "").trim())
    );
    if (!setBtns.length) return false;

    toolbar.dataset.mobaQsInit = "1";
    for (const btn of setBtns) {
      btn.dataset.mobaQsItem = "1";
      listen(btn, "click", () => toolbar.removeAttribute("data-moba-qs-open"));
    }

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "moba-qs-toggle";
    toggle.textContent = "Quick Slot ▾";
    listen(toggle, "click", (e) => {
      e.stopPropagation();
      if (toolbar.getAttribute("data-moba-qs-open") === "1") {
        toolbar.removeAttribute("data-moba-qs-open");
      } else {
        toolbar.setAttribute("data-moba-qs-open", "1");
      }
    });
    toolbar.appendChild(toggle);

    const tabsEl = root.querySelector("#InventoryV3 .tabs");
    if (tabsEl) {
      listen(tabsEl, "click", () => requestAnimationFrame(() => updateTabContext(toolbar)));
    }
    updateTabContext(toolbar);
    return true;
  };

  if (!tryInit()) {
    const obs = new MutationObserver(() => {
      if (tryInit()) obs.disconnect();
    });
    obs.observe(root, { childList: true, subtree: true });
    api.cleanup(() => obs.disconnect());
  }
}

export function syncWindowPairing(components) {
  const findVisible = (re) => {
    for (const comp of components.values()) {
      if (
        re.test(comp?.name || "") &&
        comp?.host?.isConnected &&
        comp.host.getClientRects().length > 0 &&
        getComputedStyle(comp.host).display !== "none" &&
        (!/^WinStats/.test(comp?.name || "") || comp.root?.querySelector("#WinStats")?.style?.display !== "none")
      ) {
        return comp;
      }
    }
    return null;
  };

  const equip = findVisible(/^Equipment/);
  const inv = findVisible(/^Inventory/);
  const storage = findVisible(/^Storage/);
  const stats = findVisible(/^WinStats/);
  const itemInfo = findVisible(/^ItemInfo/);
  const itemCompare = findVisible(/^ItemCompare/);

  if (itemInfo?.host) {
    itemInfo.host.setAttribute("data-moba-paired", itemCompare ? "pair" : "solo");
  }

  if (storage && inv) {
    storage.host.setAttribute("data-moba-paired", "pair");
    inv.host.setAttribute("data-moba-paired", "pair");
    if (equip?.host) equip.host.setAttribute("data-moba-paired", "solo");
    if (stats?.host) stats.host.setAttribute("data-moba-paired", "solo");
  } else if (equip && stats && inv) {
    equip.host.setAttribute("data-moba-paired", "stack-top");
    stats.host.setAttribute("data-moba-paired", "stack-bot");
    inv.host.setAttribute("data-moba-paired", "pair");
  } else if (equip && inv) {
    equip.host.setAttribute("data-moba-paired", "pair");
    inv.host.setAttribute("data-moba-paired", "pair");
  } else if (equip && stats) {
    equip.host.setAttribute("data-moba-paired", "pair");
    stats.host.setAttribute("data-moba-paired", "pair-right");
  } else {
    if (equip?.host) equip.host.setAttribute("data-moba-paired", "solo");
    if (inv?.host) inv.host.setAttribute("data-moba-paired", "solo");
    if (storage?.host) storage.host.setAttribute("data-moba-paired", "solo");
    if (stats?.host) stats.host.setAttribute("data-moba-paired", "solo");
  }
}

export function createWindowStyler({ api, listen, icons, components }) {
  const styledRoots = new WeakSet();
  const darkSurfaceCss = buildDarkSurfaceCss(icons);
  const equipCss = buildEquipCss(icons);
  const invCss = buildInvCss(icons);
  const itemInfoCss = ITEM_INFO_CSS.replace("ICON_CLOSE_PLACEHOLDER", icons.close);
  let pendingCardArt = null;

  const openCardModal = ({ titleHtml, descHtml, closeIcon }) => {
    document.getElementById("ro-moba-card-overlay")?.remove();
    const overlayHost = document.createElement("div");
    overlayHost.id = "ro-moba-card-overlay";
    const sr = overlayHost.attachShadow({ mode: "open" });
    sr.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          z-index: 5400;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          background: rgba(4, 8, 18, 0.58);
          backdrop-filter: blur(4px);
          font-family: system-ui, -apple-system, sans-serif;
        }
        .card-dialog {
          position: relative;
          width: min(460px, calc(100vw - 24px));
          max-height: calc(100dvh - 28px);
          padding: clamp(12px, 2vmin, 16px);
          box-sizing: border-box;
          border-radius: 16px;
          background:
            radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14), transparent 55%),
            linear-gradient(170deg, rgba(20, 29, 48, 0.97), rgba(10, 14, 24, 0.98));
          border: 1.5px solid rgba(148, 197, 255, 0.42);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 28px rgba(56, 189, 248, 0.16);
          display: grid;
          grid-template-columns: clamp(84px, 24vw, 118px) minmax(0, 1fr);
          grid-template-rows: auto 1fr;
          column-gap: 14px;
          row-gap: 8px;
          color: #f1f5f9;
        }
        .art {
          grid-column: 1;
          grid-row: 1 / span 2;
          width: 100%;
          aspect-ratio: 3 / 4;
          border-radius: 12px;
          background-color: rgba(255, 255, 255, 0.06);
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          border: 1px solid rgba(125, 211, 252, 0.48);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.48);
        }
        .title {
          grid-column: 2;
          grid-row: 1;
          padding: 0 40px 6px 0;
          font-size: clamp(14.5px, 2.2vw, 17px);
          font-weight: 700;
          line-height: 1.3;
          color: #f8fafc;
          border-bottom: 1px solid rgba(148, 197, 255, 0.24);
        }
        .close {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(148, 197, 255, 0.42);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
        }
        .close::after {
          content: "";
          width: 16px;
          height: 16px;
          background: url("${closeIcon}") center / contain no-repeat;
        }
        .desc {
          grid-column: 2;
          grid-row: 2;
          max-height: calc(100dvh - 140px);
          overflow-y: auto;
          overflow-x: hidden;
          touch-action: pan-y;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          padding-right: 6px;
          font-size: clamp(12.5px, 1.8vw, 14.5px);
          line-height: 1.55;
          color: #e2e8f0;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .desc hr {
          border: 0;
          border-top: 1px solid rgba(148, 197, 255, 0.24);
          margin: 8px 0;
        }
        .desc::-webkit-scrollbar { width: 5px; }
        .desc::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.35); border-radius: 999px; }
        .desc::-webkit-scrollbar-thumb { background: rgba(148, 197, 255, 0.36); border-radius: 999px; }
      </style>
      <div class="card-dialog" role="dialog" aria-modal="true">
        <div class="art"></div>
        <div class="title"></div>
        <button type="button" class="close" aria-label="Close"></button>
        <div class="desc"></div>
      </div>
    `;
    const dialog = sr.querySelector(".card-dialog");
    const artEl = sr.querySelector(".art");
    const titleEl = sr.querySelector(".title");
    const descEl = sr.querySelector(".desc");
    titleEl.innerHTML = titleHtml;
    descEl.innerHTML = descHtml;
    const close = () => overlayHost.remove();
    sr.querySelector(".close").addEventListener("click", close);
    overlayHost.addEventListener("click", (e) => {
      if (!dialog.contains(e.composedPath()[0])) close();
    });
    for (const ev of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel", "click"]) {
      sr.addEventListener(ev, (e) => e.stopPropagation());
    }
    document.body.appendChild(overlayHost);
    for (const el of descEl.querySelectorAll("span, font, p, div")) {
      const m = getComputedStyle(el).color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) continue;
      let r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (Math.max(r, g, b) < 60 && Math.max(r, g, b) - Math.min(r, g, b) < 25) {
        el.style.setProperty("color", "#f1f5f9", "important");
      } else if (lum < 165) {
        r = Math.round(r + (255 - r) * 0.58);
        g = Math.round(g + (255 - g) * 0.58);
        b = Math.round(b + (255 - b) * 0.58);
        el.style.setProperty("color", `rgb(${r}, ${g}, ${b})`, "important");
      }
    }
    return artEl;
  };

  return function styleComponent(comp) {
    if (!comp?.root) return;
    const { name, root, host } = comp;
    if (name === "CardIllustration" && pendingCardArt) {
      const target = pendingCardArt;
      const contentEl = root.querySelector(".content");
      const closeBtn = root.querySelector(".close");
      host?.style?.setProperty("display", "none", "important");
      let waitedClear = false;
      const applyArt = () => {
        const bg = contentEl?.style?.backgroundImage || "";
        if (!bg || bg === "none" || !bg.includes("url(")) {
          waitedClear = true;
          return false;
        }
        if (target.skipInitial && !waitedClear) return false;
        if (target.artEl?.isConnected) {
          target.artEl.style.backgroundImage = bg;
          target.itemInfoEl?.classList.add("is-card-art");
        }
        pendingCardArt = null;
        host?.style?.removeProperty("display");
        closeBtn?.click();
        return true;
      };
      if (!applyArt() && contentEl) {
        const artObs = new MutationObserver(() => {
          if (applyArt()) artObs.disconnect();
        });
        artObs.observe(contentEl, { attributes: true, attributeFilter: ["style"] });
        setTimeout(() => {
          artObs.disconnect();
          if (pendingCardArt === target) {
            pendingCardArt = null;
            host?.style?.removeProperty("display");
          }
        }, 2500);
      }
      return;
    }
    if (styledRoots.has(root)) return;
    let css = "";

    if (/^Announce/.test(name)) {
      host?.setAttribute("data-moba-announce", "1");
      css = `
        :host([data-moba-announce="1"]) #announce:empty,
        :host([data-moba-announce="1"]:empty) { display: none !important; }
        :host([data-moba-announce="1"]) #announce {
          background: rgba(15, 23, 42, 0.72) !important;
          border-bottom: 1px solid rgba(191, 219, 254, 0.25) !important;
          color: #f8fafc !important;
        }
      `;
    } else if (/^MiniMap/.test(name)) {
      host?.setAttribute("data-moba-ui", "1");
      css = `
        :host([data-moba-ui="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 10px) !important;
          right: calc(env(safe-area-inset-right) + 10px) !important;
          left: auto !important;
          bottom: auto !important;
          z-index: 1450 !important;
          border-radius: 16px !important;
          overflow: hidden !important;
          border: 1.5px solid rgba(191, 219, 254, 0.38) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.48)) !important;
          box-shadow: 0 8px 24px rgba(8, 13, 24, 0.42) !important;
          backdrop-filter: blur(10px) !important;
          transform: scale(clamp(0.86, min(calc(100vw / 1150), calc(100dvh / 660)), 1.12));
          transform-origin: top right;
        }
      `;
    } else if (/^StatusIcons/.test(name)) {
      host?.setAttribute("data-moba-ui", "1");
      css = `
        :host([data-moba-ui="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 158px) !important;
          right: calc(env(safe-area-inset-right) + 12px) !important;
          left: auto !important;
          bottom: auto !important;
          width: auto !important;
          max-width: 240px !important;
          z-index: 1420 !important;
          pointer-events: auto !important;
        }
        #StatusIcons, #StatusIcons table, #StatusIcons tbody, #StatusIcons tr {
          position: static !important;
          display: flex !important;
          flex-wrap: wrap !important;
          justify-content: flex-end !important;
          gap: 4px !important;
          width: auto !important;
          height: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
        }
        #StatusIcons td, #StatusIcons .state, #StatusIcons > div {
          position: static !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 24px !important;
          height: 24px !important;
          border-radius: 6px !important;
          background: rgba(0, 0, 0, 0.45) !important;
          border: 1px solid rgba(255, 255, 255, 0.22) !important;
          overflow: hidden !important;
        }
        #StatusIcons canvas, #StatusIcons img {
          width: 20px !important;
          height: 20px !important;
          object-fit: contain !important;
        }
      `;
    } else if (/^QuestWindow/i.test(name)) {
      host?.setAttribute("data-moba-quest-hud", "1");
      css = `
        :host([data-moba-quest-hud="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 190px) !important;
          right: calc(env(safe-area-inset-right) + 10px) !important;
          left: auto !important;
          bottom: auto !important;
          width: clamp(148px, 18vw, 188px) !important;
          max-height: clamp(80px, 28dvh, 200px) !important;
          overflow-y: auto !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          overflow-x: hidden !important;
          transform: none !important;
          z-index: 1410 !important;
          pointer-events: none !important;
          border-radius: 12px !important;
          border: 1px solid rgba(191, 219, 254, 0.3) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.68), rgba(15, 23, 42, 0.48)) !important;
          box-shadow: 0 6px 18px rgba(8, 13, 24, 0.38) !important;
          backdrop-filter: blur(10px) !important;
        }
        :host([data-moba-quest-hud="1"]):has(.quest-window-ul:empty) {
          display: none !important;
        }
        #QuestWindow {
          width: 100% !important;
          display: block !important;
          padding: 6px 9px !important;
          box-sizing: border-box !important;
          font-size: 10.5px !important;
          line-height: 1.25 !important;
        }
        #QuestWindow .quest-window-ul {
          list-style: none !important;
          margin: 0 !important;
          padding: 0 !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
        }
        #QuestWindow .quest-window-li {
          list-style: none !important;
          margin-top: 6px !important;
        }
        #QuestWindow .quest-window-li:first-child {
          margin-top: 0 !important;
        }
        #QuestWindow .quest-window-li-title {
          color: #fde047 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          line-height: 1.25 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        #QuestWindow .quest-window-li-summary {
          color: #e2e8f0 !important;
          font-size: 10px !important;
          line-height: 1.25 !important;
          word-break: break-word !important;
        }
        #QuestWindow .quest-window-li-monster {
          font-size: 9.5px !important;
          color: #cbd5e1 !important;
          line-height: 1.25 !important;
        }
        #QuestWindow .quest-window-li-monster ul {
          list-style: none !important;
          margin: 2px 0 0 !important;
          padding-left: 10px !important;
        }
      `;
    } else if (name === "MobileUI") {
      css = `
        #MobileUI[id] #joystickContainer {
          width: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
          height: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
        }
        #MobileUI[id] #joystickBase {
          border: 1.5px solid rgba(191, 219, 254, 0.44) !important;
          background: rgba(15, 23, 42, 0.46) !important;
          box-shadow: 0 6px 20px rgba(8, 13, 24, 0.4), inset 0 0 14px rgba(147, 197, 253, 0.12) !important;
          backdrop-filter: blur(10px) !important;
        }
        #MobileUI[id] #joystickThumb {
          width: 48px !important;
          height: 48px !important;
          background: radial-gradient(circle at 35% 35%, #e0f2fe 0%, #93c5fd 55%, #3b82f6 100%) !important;
          border: 2px solid #ffffff !important;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.52) !important;
        }
      `;
    } else if (name === "ChatBox") {
      host?.setAttribute("data-moba-chat", "1");
      attachTouchScroll(root, listen);
      for (const btn of root.querySelectorAll("button, .ro-mobile-button")) {
        if (/^send$/i.test((btn.textContent || "").trim())) btn.setAttribute("data-moba-send", "1");
      }
      css = `
        :host([data-moba-chat="1"]:not([data-ro-chat-open])) { display: none !important; }
        :host([data-moba-chat="1"][data-ro-chat-open]) {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 6px !important;
          position: fixed !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          top: auto !important;
          bottom: calc(var(--ro-keyboard-height, 0px) + env(safe-area-inset-bottom) + 14px) !important;
          width: min(520px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
          max-height: 48vh !important;
          z-index: 3200 !important;
        }
        :host([data-moba-chat="1"]) .ui-component-root {
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-end !important;
          gap: 6px !important;
          width: 100% !important;
        }
        :host([data-moba-chat="1"]) #chatbox,
        :host([data-moba-chat="1"]) #chatbox * {
          box-sizing: border-box !important;
        }
        :host([data-moba-chat="1"]) #chatbox {
          position: static !important;
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          background: linear-gradient(165deg, rgba(15, 23, 42, 0.94), rgba(10, 14, 24, 0.96)) !important;
          background-image: none !important;
          border: 1.5px solid rgba(191, 219, 254, 0.36) !important;
          border-radius: 16px !important;
          backdrop-filter: blur(14px) !important;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.68) !important;
          padding: 10px !important;
          color: #f1f5f9 !important;
          overflow: hidden !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header {
          position: static !important;
          width: 100% !important;
          height: auto !important;
          min-height: 28px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          background: transparent !important;
          background-image: none !important;
          border: none !important;
          padding: 0 2px 6px !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tabs,
        :host([data-moba-chat="1"]) #chatbox .tabs {
          position: static !important;
          display: flex !important;
          align-items: center !important;
          gap: 6px !important;
          background: transparent !important;
          background-image: none !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tab,
        :host([data-moba-chat="1"]) #chatbox .tab {
          position: static !important;
          height: 24px !important;
          padding: 0 10px !important;
          border-radius: 999px !important;
          background: rgba(255, 255, 255, 0.08) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.25) !important;
          color: #cbd5e1 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          display: inline-flex !important;
          align-items: center !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header .tab.on,
        :host([data-moba-chat="1"]) #chatbox .header .tab.active,
        :host([data-moba-chat="1"]) #chatbox .tab.on,
        :host([data-moba-chat="1"]) #chatbox .tab.active {
          background: linear-gradient(180deg, rgba(96, 165, 250, 0.45), rgba(37, 99, 235, 0.6)) !important;
          border-color: #93c5fd !important;
          color: #ffffff !important;
        }
        :host([data-moba-chat="1"]) #chatbox .header button,
        :host([data-moba-chat="1"]) #chatbox .header .btn {
          width: 22px !important;
          height: 22px !important;
          min-width: 22px !important;
          padding: 0 !important;
          border-radius: 6px !important;
          background: rgba(255, 255, 255, 0.1) !important;
          border: 1px solid rgba(191, 219, 254, 0.24) !important;
        }
        :host([data-moba-chat="1"]) #chatbox .content {
          position: static !important;
          width: 100% !important;
          height: auto !important;
          min-height: 110px !important;
          max-height: 24vh !important;
          overflow-y: auto !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          background: rgba(6, 10, 18, 0.55) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.18) !important;
          border-radius: 10px !important;
          padding: 8px 10px !important;
          margin-bottom: 8px !important;
          color: #f1f5f9 !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input {
          position: static !important;
          width: 100% !important;
          height: auto !important;
          min-height: 38px !important;
          background: transparent !important;
          background-image: none !important;
          display: flex !important;
          align-items: center !important;
          gap: 6px !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input .wrapper,
        :host([data-moba-chat="1"]) #chatbox .input .message,
        :host([data-moba-chat="1"]) #chatbox .input .inputbox {
          position: static !important;
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          background: transparent !important;
          background-image: none !important;
          display: flex !important;
          flex: 1 1 auto !important;
          min-width: 0 !important;
        }
        :host([data-moba-chat="1"]) #chatbox .input input,
        :host([data-moba-chat="1"]) .input-chatbox {
          position: static !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          height: 38px !important;
          min-height: 38px !important;
          background: rgba(15, 23, 42, 0.72) !important;
          background-image: none !important;
          border: 1px solid rgba(191, 219, 254, 0.34) !important;
          border-radius: 10px !important;
          color: #f8fafc !important;
          padding: 0 12px !important;
          font-size: 13.5px !important;
          outline: none !important;
        }
        :host([data-moba-chat="1"]) .ro-mobile-button {
          background: linear-gradient(180deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.95)) !important;
          border: 1px solid rgba(191, 219, 254, 0.38) !important;
          border-radius: 999px !important;
          color: #f8fafc !important;
          height: 34px !important;
          padding: 0 14px !important;
          font-size: 12px !important;
          font-weight: 700 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 5px !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45) !important;
        }
        :host([data-moba-chat="1"]) [data-moba-send="1"]::before {
          content: "";
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          background: url("${icons.send}") center / contain no-repeat;
        }
      `;
    } else if (WIN_RE.test(name) || root.querySelector("#win_popup")) {
      host?.setAttribute("data-moba-win", "1");
      const isLogin = /^WinLogin/i.test(name);
      const isAuth = /^CharSelect|^CharCreate/i.test(name);
      const isCenteredCard = /^CharCreate|^NpcStore|^NpcBox|^NpcMenu/i.test(name);
      const isModalPopup = MODAL_RE.test(name) || Boolean(root.querySelector("#win_popup"));
      if (isModalPopup) host?.setAttribute("data-moba-modal", "1");

      const isEquip = /^Equipment/.test(name);
      const isInv = /^Inventory/.test(name);
      const isStorage = /^Storage/.test(name);
      const isSkill = /^SkillList/.test(name);
      const isStats = /^WinStats/.test(name);
      const isItemInfo = /^(ItemInfo|ItemCompare)/.test(name);
      if (isEquip) host?.setAttribute("data-moba-split", "equip");
      if (isInv) host?.setAttribute("data-moba-split", "inv");
      if (isStorage) host?.setAttribute("data-moba-split", "storage");
      if (isStats) {
        const statsClose = root.querySelector(".titlebar .close");
        if (statsClose && !statsClose.dataset.mobaCloseBound) {
          statsClose.dataset.mobaCloseBound = "1";
          listen(statsClose, "click", () => {
            requestAnimationFrame(() => {
              const winEl = root.querySelector("#WinStats");
              const stillVisible =
                host?.isConnected &&
                getComputedStyle(host).display !== "none" &&
                winEl?.style?.display !== "none";
              if (stillVisible) {
                api.actions.perform("window", { name: "WinStats", open: false });
              }
              if (components) {
                syncWindowPairing(components);
                setTimeout(() => syncWindowPairing(components), 60);
              }
            });
          });
        }
      }
      if (isSkill) {
        host?.setAttribute("data-moba-split", "skill");
        let syncingSkill = false;
        const ensureMiniSkillList = () => {
          if (syncingSkill) return;
          syncingSkill = true;
          try {
            for (const r of root.querySelectorAll("#SkillListV2 .tab-switch-mini")) {
              if (r.name === "css-tabs") r.name = "css-tabs-mini";
            }
            const contentEl = root.querySelector("#SkillListV2 .content");
            const bigEl = root.querySelector("#SkillListV2 .contentbig");
            if (contentEl && bigEl && contentEl.style.display === "none") {
              const bigChecked = root.querySelector("#SkillListV2 .tab-switch:checked");
              root.querySelector("#SkillListV2 .titlebar .mini")?.click();
              if (contentEl.style.display === "none") {
                contentEl.style.display = "";
                bigEl.style.display = "none";
              }
              if (bigChecked) {
                const tabNum = bigChecked.id.split("-")[1];
                const targetMini = root.querySelector(`#tab-${tabNum}-mini`);
                if (targetMini) targetMini.checked = true;
              }
            }
            if (root.querySelector("#SkillListV2 .tab-switch-mini") && !root.querySelector("#SkillListV2 .tab-switch-mini:checked")) {
              const firstMini = root.querySelector("#tab-1-mini") || root.querySelector("#SkillListV2 .tab-switch-mini");
              if (firstMini) firstMini.checked = true;
            }
          } finally {
            syncingSkill = false;
          }
        };
        ensureMiniSkillList();
        const skillObs = new MutationObserver(ensureMiniSkillList);
        skillObs.observe(root, { childList: true, subtree: true });
        api.cleanup(() => skillObs.disconnect());
      }
      if (isStats) host?.setAttribute("data-moba-split", "stats");
      if (/^ItemInfo/i.test(name)) {
        host?.setAttribute("data-moba-split", "iteminfo");
        const itemInfoEl = root.querySelector(".ItemInfo");
        const collectionEl = itemInfoEl?.querySelector(".collection");
        const titleEl = itemInfoEl?.querySelector(".title");
        const descInnerEl = itemInfoEl?.querySelector(".description-inner");
        const optEl = itemInfoEl?.querySelector(".option-container");
        const cardBorderEl = itemInfoEl?.querySelector(".cardlist .border");
        const mountBtn = itemInfoEl?.querySelector(".btn_mounting");
        const viewBtn = itemInfoEl?.querySelector(".event_view .view");
        const closeBtn = itemInfoEl?.querySelector(".close");

        let pendingCardPopupSnap = null;
        const captureSnap = () => ({
          titleNodes: [...(titleEl?.childNodes || [])],
          damaged: titleEl?.classList.contains("damaged") || false,
          collectionBg: collectionEl?.style.backgroundImage || "",
          collectionSrc: collectionEl?.dataset.src || "",
          isCardArt: itemInfoEl?.classList.contains("is-card-art") || false,
          descNodes: [...(descInnerEl?.childNodes || [])],
          optNodes: optEl ? [...optEl.childNodes] : [],
          optDisplay: optEl?.style.display || "",
          cardNodes: [...(cardBorderEl?.childNodes || [])],
          mountDisplay: mountBtn?.style.display || "",
          viewDisplay: viewBtn?.style.display || "",
        });
        const restoreSnap = (snap) => {
          if (!snap || !titleEl || !descInnerEl || !cardBorderEl) return;
          titleEl.classList.toggle("damaged", snap.damaged);
          titleEl.replaceChildren(...snap.titleNodes);
          if (collectionEl) {
            collectionEl.dataset.src = snap.collectionSrc;
            collectionEl.style.backgroundImage = snap.collectionBg;
          }
          itemInfoEl?.classList.toggle("is-card-art", snap.isCardArt);
          descInnerEl.replaceChildren(...snap.descNodes);
          if (optEl) {
            optEl.replaceChildren(...snap.optNodes);
            optEl.style.display = snap.optDisplay;
          }
          cardBorderEl.replaceChildren(...snap.cardNodes);
          if (mountBtn) mountBtn.style.display = snap.mountDisplay;
          if (viewBtn) viewBtn.style.display = snap.viewDisplay;
        };

        const cardListEl = itemInfoEl?.querySelector(".cardlist");
        if (cardListEl) {
          listen(cardListEl, "contextmenu", (e) => {
            const cardItem = e.target?.closest?.(".item");
            if (!cardItem || !cardItem.querySelector(".name")) return;
            const snap = captureSnap();
            pendingCardPopupSnap = snap;
            queueMicrotask(() => {
              if (pendingCardPopupSnap !== snap) return;
              pendingCardPopupSnap = null;
              const cardTitleHtml = titleEl?.innerHTML || "";
              const cardDescHtml = descInnerEl?.innerHTML || "";
              const modalArtEl = openCardModal({
                titleHtml: cardTitleHtml,
                descHtml: cardDescHtml,
                closeIcon: icons.close,
              });
              const ci = components?.get("CardIllustration")?.root?.querySelector(".content");
              if (ci) ci.style.backgroundImage = "none";
              pendingCardArt = { artEl: modalArtEl, skipInitial: Boolean(ci) };
              viewBtn?.click();
              restoreSnap(snap);
            });
          }, true);
          listen(cardListEl, "click", (e) => {
            const cardItem = e.target?.closest?.(".item");
            const iconEl = cardItem?.querySelector?.(".icon");
            if (!cardItem || !iconEl || !cardItem.querySelector(".name")) return;
            e.preventDefault();
            e.stopPropagation();
            iconEl.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
          });
        }

        listen(closeBtn, "click", () => {
          document.getElementById("ro-moba-card-overlay")?.remove();
        });
        api.cleanup(() => document.getElementById("ro-moba-card-overlay")?.remove());

        let lastCardSrc = "";
        const syncCardIllustration = () => {
          if (pendingCardPopupSnap || !viewBtn || !collectionEl) return;
          const isCard = viewBtn.style.display !== "none" && getComputedStyle(viewBtn).display !== "none";
          if (!isCard) {
            lastCardSrc = "";
            itemInfoEl?.classList.remove("is-card-art");
            return;
          }
          const srcKey = `${collectionEl.dataset.src || ""}|${titleEl?.textContent || ""}`;
          if (srcKey === lastCardSrc) return;
          lastCardSrc = srcKey;
          const ci = components?.get("CardIllustration")?.root?.querySelector(".content");
          if (ci) ci.style.backgroundImage = "none";
          pendingCardArt = { itemInfoEl, artEl: collectionEl, skipInitial: Boolean(ci) };
          viewBtn.click();
        };
        if (viewBtn && collectionEl) {
          syncCardIllustration();
          const cardObs = new MutationObserver(syncCardIllustration);
          cardObs.observe(viewBtn, { attributes: true, attributeFilter: ["style"] });
          cardObs.observe(collectionEl, { attributes: true, attributeFilter: ["data-src"] });
          api.cleanup(() => cardObs.disconnect());
        }
      }
      if (/^ItemCompare/i.test(name)) host?.setAttribute("data-moba-split", "itemcompare");

      attachTouchScroll(root, listen);
      attachCheckboxStyler(root, api, listen);
      if (COLOR_FIX_RE.test(name)) attachColorFixer(root, api);
      if (HOLD_INFO_RE.test(name)) attachLongPressInfo(root, isSkill, listen);

      if (isEquip || isInv || isStorage || isStats) {
        listen(root.querySelector(".titlebar .close"), "click", () => {
          if (components) {
            requestAnimationFrame(() => syncWindowPairing(components));
            setTimeout(() => syncWindowPairing(components), 60);
          }
        });
      }
      if (isInv) {
        attachInvToolbarEnhancer(root, api, listen);
      }
      if (isStats) {
        attachWinStatsLayout(root, api, listen);
      }

      if (name === "Escape") {
        const labelEscapeButtons = () => {
          for (const btn of root.querySelectorAll("#Escape .container button, #Escape .container ui-button")) {
            if (!btn.textContent.trim()) {
              const txt = btn.getAttribute("title") || btn.getAttribute("aria-label") || btn.getAttribute("data-tooltip") || "UI Scale";
              btn.textContent = txt;
              btn.style.backgroundImage = "none";
            }
          }
        };
        labelEscapeButtons();
        const container = root.querySelector("#Escape .container");
        if (container) {
          const obs = new MutationObserver(labelEscapeButtons);
          obs.observe(container, { childList: true, subtree: true });
          api.cleanup(() => obs.disconnect());
        }
      }

      const winIcon =
        /^Inventory|^Storage/.test(name) ? icons.bag :
        /^Equipment/.test(name) ? icons.equip :
        /^WinStats/.test(name) ? icons.stats :
        /^SkillList/.test(name) ? icons.skills :
        /^Quest/.test(name) ? icons.quest :
        /^NpcStore/.test(name) ? icons.shop :
        /^NpcBox|^NpcMenu/.test(name) ? icons.talk : "";
      const iconCss = winIcon ? `
        :host([data-moba-win="1"]) .titlebar {
          padding-left: 36px !important;
          background-image: url("${winIcon}"), linear-gradient(90deg, rgba(30, 48, 82, 0.65), rgba(19, 30, 52, 0.75)) !important;
          background-repeat: no-repeat, no-repeat !important;
          background-size: 20px 20px, 100% 100% !important;
          background-position: 10px center, 0 0 !important;
        }
      ` : "";
      const splitCss = isEquip ? equipCss : isInv ? invCss : isStorage ? STORAGE_CSS : isSkill ? SKILL_TREE_CSS : isStats ? WIN_STATS_CSS : isItemInfo ? itemInfoCss : "";
      const modalCss = isModalPopup ? `
        :host([data-moba-win="1"][data-moba-modal="1"]) {
          left: 50% !important;
          top: 50% !important;
          transform: translate(-50%, -50%) !important;
          width: min(380px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
          height: auto !important;
          max-height: calc(var(--ro-view-height, 100dvh) - 36px) !important;
          z-index: 5200 !important;
        }
      ` : "";
      const posCss = (isAuth || /^NpcStore|^NpcBox|^NpcMenu|^Quest|^PartyFriends/i.test(name)) ? `
        :host([data-moba-win="1"]) {
          ${isAuth ? "top: calc(var(--ro-view-top, 0px) + 20px) !important; max-height: calc(var(--ro-view-height, 100dvh) - 40px) !important;" : ""}
          ${/^NpcBox|^NpcMenu/i.test(name) ? "width: min(680px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${/^NpcStore/i.test(name) ? "width: min(760px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${/^Quest/i.test(name) ? "left: 50% !important; transform: translateX(-50%) !important; width: min(740px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${/^PartyFriends/i.test(name) ? "left: 50% !important; transform: translateX(-50%) !important; width: min(560px, calc(var(--ro-view-width, 100vw) - 24px)) !important;" : ""}
          ${isCenteredCard ? "left: 50% !important; transform: translateX(-50%) !important;" : ""}
        }
        :host([data-moba-win="1"]) #Quest .quest-right-panel {
          max-height: calc(var(--ro-view-height, 100dvh) - 250px) !important;
          height: clamp(200px, 46dvh, 440px) !important;
        }
        :host([data-moba-win="1"]) #NpcStore .content {
          max-height: 32dvh !important;
          height: clamp(140px, 26dvh, 260px) !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]):has(#NpcMenu),
        :host([data-moba-win="1"]):has(#NpcBox) {
          overflow: hidden !important;
        }
        :host([data-moba-win="1"]) #NpcMenu .content {
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
        }
        :host([data-moba-win="1"]) :is(#NpcMenu .middle, #NpcBox .content, #NpcStore .content, #VendingShop .content, #PartyFriends .content, #SkillDescription .content) {
          overflow-y: auto !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]) :is(#NpcMenu .middle, #NpcStore .content):has(.ro-custom-scrollbar) {
          padding-right: 4px !important;
        }
      ` : "";
      const loginCss = isLogin ? `
        :host([data-moba-win="1"]) {
          position: fixed !important;
          left: 50% !important;
          top: calc(var(--ro-view-top, 0px) + (var(--ro-view-height, 100dvh) / 2)) !important;
          transform: translate(-50%, -50%) !important;
          width: min(420px, calc(var(--ro-view-width, 100vw) - 28px)) !important;
          height: auto !important;
          max-height: calc(var(--ro-view-height, 100dvh) - 28px) !important;
          overflow-y: auto !important;
          touch-action: pan-y !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
          overflow-x: hidden !important;
        }
        :host([data-moba-win="1"]) #WinLogin {
          position: relative !important;
          inset: auto !important;
          width: 100% !important;
          height: auto !important;
          padding: clamp(18px, 3vmin, 26px) !important;
          border-radius: clamp(16px, 2vmin, 22px) !important;
          box-sizing: border-box !important;
        }
        :host([data-moba-win="1"]) #WinLogin .win_login {
          gap: clamp(10px, 1.5vmin, 14px) !important;
        }
        :host([data-moba-win="1"]) .ro-mobile-title {
          font-size: clamp(21px, 2.8vmin, 26px) !important;
          line-height: 1.25 !important;
          text-align: center !important;
          margin: 0 0 6px !important;
          letter-spacing: 0.01em !important;
        }
        :host([data-moba-win="1"]) #WinLogin input.user,
        :host([data-moba-win="1"]) #WinLogin input.pass {
          min-height: 48px !important;
          padding: 12px 14px !important;
          font-size: 16px !important;
          border-radius: 12px !important;
        }
        :host([data-moba-win="1"]) #WinLogin .connect {
          min-height: 48px !important;
          height: auto !important;
          padding: 12px 16px !important;
          font-size: 16px !important;
          border-radius: 12px !important;
          margin-top: 2px !important;
        }
        :host([data-moba-win="1"]) #WinLogin .btn:not(.connect) {
          min-height: 44px !important;
          height: auto !important;
          padding: 10px 14px !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          border-radius: 12px !important;
        }
        @media (max-height: 480px) {
          :host([data-moba-win="1"]) #WinLogin {
            padding: 14px 18px !important;
          }
          :host([data-moba-win="1"]) #WinLogin .win_login {
            gap: 8px !important;
          }
          :host([data-moba-win="1"]) .ro-mobile-title {
            font-size: 20px !important;
            margin: 0 0 2px !important;
          }
          :host([data-moba-win="1"]) #WinLogin input.user,
          :host([data-moba-win="1"]) #WinLogin input.pass,
          :host([data-moba-win="1"]) #WinLogin .connect {
            min-height: 44px !important;
            padding: 10px 12px !important;
          }
        }
      ` : "";
      css = darkSurfaceCss + iconCss + modalCss + posCss + loginCss + splitCss;
    }

    if (css) {
      root.querySelector('style[data-moba-minimal]')?.remove();
      const style = document.createElement("style");
      style.dataset.mobaMinimal = "true";
      style.textContent = css;
      root.appendChild(style);
      styledRoots.add(root);
      api.cleanup(() => style.remove());
    }
  };
}

export function patchMobileUiHost(api, icons) {
  const controlsHost = document.getElementById("ragnarok-controls");
  const controlsSr = controlsHost?.shadowRoot;
  if (controlsSr && !controlsSr.querySelector("style[data-moba-minimal]")) {
    const cStyle = document.createElement("style");
    cStyle.dataset.mobaMinimal = "true";
    cStyle.textContent = `
      #open { display: none !important; }
      dialog {
        background: rgba(15, 20, 32, 0.95) !important;
        border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
        border-radius: 16px !important;
        color: #f8fafc !important;
      }
      dialog select, dialog button {
        background: rgba(255, 255, 255, 0.12) !important;
        border: 1px solid rgba(148, 197, 255, 0.3) !important;
        color: #f8fafc !important;
        border-radius: 9px !important;
      }
    `;
    controlsSr.appendChild(cStyle);
    api.cleanup(() => cStyle.remove());
  }

  const mobileHost = document.getElementById("ragnarok-mobile");
  const sr = mobileHost?.shadowRoot;
  if (!sr) return false;

  const menu = sr.querySelector(".menu");
  if (menu && controlsSr && !menu.querySelector('[data-moba-controls="1"]')) {
    const btn = document.createElement("button");
    btn.dataset.mobaControls = "1";
    btn.textContent = "Controls";
    btn.addEventListener("click", () => {
      menu.hidden = true;
      sr.querySelector("#menuButton")?.setAttribute("aria-expanded", "false");
      controlsSr.querySelector("#open")?.click();
    });
    const closeBtn = menu.querySelector('[data-menu="Close"]');
    if (closeBtn) menu.insertBefore(btn, closeBtn);
    else menu.appendChild(btn);
    api.cleanup(() => btn.remove());
  }

  if (sr.querySelector("style[data-moba-minimal]")) return true;
  const style = document.createElement("style");
  style.dataset.mobaMinimal = "true";
  style.textContent = `
    .vitals, #target, .skills, .actions, #menuButton { display: none !important; }
    .menu {
      top: calc(env(safe-area-inset-top) + 64px) !important;
      right: calc(env(safe-area-inset-right) + 150px) !important;
      background:
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14), transparent 60%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.94), rgba(10, 14, 24, 0.96)) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
      border-radius: 16px !important;
      box-shadow: 0 18px 42px rgba(4, 8, 18, 0.72), inset 0 1px 0 rgba(224, 242, 254, 0.22) !important;
      backdrop-filter: blur(14px) !important;
    }
    .menu button {
      background: linear-gradient(180deg, rgba(56, 82, 128, 0.36), rgba(24, 36, 62, 0.6)) !important;
      border: 1px solid rgba(148, 197, 255, 0.3) !important;
      color: #f0f9ff !important;
      border-radius: 10px !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.18) !important;
    }
    dialog {
      background: rgba(15, 20, 28, 0.94) !important;
      border: 1px solid rgba(255,255,255,0.24) !important;
      border-radius: 14px !important;
      color: #f8fafc !important;
    }
    dialog select, dialog button {
      background: rgba(255,255,255,0.12) !important;
      border: 1px solid rgba(255,255,255,0.24) !important;
      color: #f8fafc !important;
      border-radius: 8px !important;
    }
  `;
  sr.appendChild(style);
  api.cleanup(() => style.remove());
  return true;
}
