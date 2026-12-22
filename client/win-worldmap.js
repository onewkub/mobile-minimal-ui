import { phoneOnly } from "./phone-layout.js";

export function clampMapZoom(zoom) {
  const num = Number(zoom);
  if (!Number.isFinite(num)) return 1;
  return Math.min(2, Math.max(0.75, Math.round(num * 100) / 100));
}

export function formatZoomLabel(zoom) {
  return `${Math.round(clampMapZoom(zoom) * 100)}%`;
}

export function parseMobList(rawText) {
  if (!rawText || typeof rawText !== "string") return [];
  const lines = rawText
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const mobs = [];
  for (const line of lines) {
    const m = line.match(/^(.+?)\s*(?:\(|\[|\s-\s|\s+)?(?:Lv\.?|Level)\s*([0-9]+(?:\s*[–-]\s*[0-9]+)?)\)?\]?$/i);
    if (m) {
      mobs.push({ name: m[1].trim(), level: `Lv.${m[2].replace(/\s+/g, "")}` });
    } else if (!/^none$/i.test(line)) {
      mobs.push({ name: line, level: "" });
    }
  }
  return mobs;
}

export function extractRegionInfo(sectionEl, tooltipEl) {
  if (!sectionEl) {
    return {
      id: "",
      name: "Select a Region",
      levelRange: "",
      description: "Tap any region or dungeon pin on the map to inspect its details and monster spawns.",
      isDungeon: false,
      isCurrent: false,
      hasMembers: false,
      previewBg: "",
      mobs: [],
    };
  }

  const tooltipName = tooltipEl?.querySelector(".tooltip-mapname")?.textContent?.trim() || "";
  const tooltipId = tooltipEl?.querySelector(".tooltip-mapid")?.textContent?.trim() || "";
  const tooltipImg = tooltipEl?.querySelector(".tooltip-img");
  const previewBg = tooltipImg?.style?.backgroundImage || "";

  const id = sectionEl.id || tooltipId || sectionEl.dataset.mapid || "";
  const rawDisplay =
    sectionEl.dataset.displayname ||
    sectionEl.querySelector(".displayname, .mapname")?.textContent?.trim() ||
    tooltipName ||
    id ||
    "Unknown Region";
  const levelRange = sectionEl.querySelector(".level-range-text")?.textContent?.trim() || "";
  const isDungeon = sectionEl.classList.contains("is-dungeon");
  const isCurrent = sectionEl.classList.contains("currentmap");
  const hasMembers = sectionEl.classList.contains("membersonmap");

  let mobs = [];
  if (sectionEl.dataset.mobs) {
    try {
      const parsed = JSON.parse(sectionEl.dataset.mobs);
      if (Array.isArray(parsed)) {
        mobs = parsed.map((m) =>
          typeof m === "string"
            ? { name: m, level: "" }
            : { name: String(m?.name || ""), level: String(m?.level || "") }
        ).filter((m) => m.name);
      }
    } catch {
      mobs = parseMobList(sectionEl.dataset.mobs);
    }
  }
  if (!mobs.length && tooltipEl) {
    const tooltipMobs = tooltipEl.querySelector(".tooltip-mobs, .mobs")?.textContent?.trim() || "";
    if (tooltipMobs) mobs = parseMobList(tooltipMobs);
  }

  const description =
    sectionEl.dataset.desc ||
    (isDungeon
      ? `Dungeon zone${levelRange ? ` (${levelRange})` : ""}. Watch out for aggressive monsters.`
      : levelRange
        ? `Field / region (${levelRange}).`
        : "Rune-Midgarts region.");

  return {
    id,
    name: rawDisplay,
    levelRange,
    description,
    isDungeon,
    isCurrent,
    hasMembers,
    previewBg,
    mobs,
  };
}

const WM = `:host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap`;

// On a phone the map takes the height the HUD rows would leave (the tablet reserves 110-150px of it).
const WORLD_MAP_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="worldmap"]) {
    height: calc(var(--ro-view-height, 100dvh) - 16px) !important;
  }
  ${WM} .titlebar {
    min-height: 40px !important;
    padding: 4px 10px !important;
    gap: 8px !important;
  }
  ${WM} select#WorldMaps {
    min-height: 30px !important;
  }
  ${WM} button.showlvl,
  ${WM} button.togglemaps {
    min-height: 30px !important;
  }
  ${WM} .moba-zoom-controls {
    left: 10px !important;
    bottom: 10px !important;
  }
  ${WM} .moba-zoom-btn {
    min-height: 32px !important;
    min-width: 32px !important;
  }
  ${WM} .moba-map-inspector {
    padding: 10px 12px !important;
    gap: 8px !important;
  }
  ${WM} .moba-insp-preview {
    min-height: 72px !important;
    padding: 8px !important;
  }
`);

export const WORLD_MAP_CSS = `
  :host([data-moba-win="1"][data-moba-split="worldmap"]) {
    left: 50% !important;
    top: 50% !important;
    right: auto !important;
    bottom: auto !important;
    transform: translate(-50%, -50%) !important;
    width: min(900px, calc(var(--ro-view-width, 100vw) - 32px)) !important;
    height: min(560px, calc(var(--ro-view-height, 100dvh) - clamp(110px, 18dvh, 150px))) !important;
    max-width: none !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 32px) !important;
    z-index: 4200 !important;
    overflow: hidden !important;
    border-radius: 16px !important;
    container-type: inline-size;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) .ui-component-root {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
    background: transparent !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap {
    position: relative !important;
    inset: auto !important;
    width: 100% !important;
    height: 100% !important;
    min-width: 0 !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap > .border {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
    width: 100% !important;
    height: 100% !important;
    border: none !important;
    background: transparent !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .titlebar {
    position: relative !important;
    inset: auto !important;
    flex: 0 0 auto !important;
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    min-height: 52px !important;
    padding: 8px 14px !important;
    box-sizing: border-box !important;
    width: 100% !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-wm-title {
    font-size: 15px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-strong) !important;
    letter-spacing: 0.02em !important;
    white-space: nowrap !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap select#WorldMaps {
    min-height: 34px !important;
    padding: 0 10px !important;
    border-radius: 10px !important;
    border: 1px solid var(--moba-c-line-34) !important;
    background: var(--moba-c-well-78) !important;
    color: var(--moba-c-text-strong) !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    outline: none !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-wm-actions {
    margin-left: auto !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap button.showlvl,
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap button.togglemaps {
    position: static !important;
    inset: auto !important;
    float: none !important;
    flex: 0 0 auto !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    height: auto !important;
    min-height: 36px !important;
    padding: 0 12px !important;
    text-indent: 0 !important;
    overflow: visible !important;
    border-radius: 999px !important;
    border: 1px solid var(--moba-c-line-34) !important;
    background: var(--moba-c-toggle-bg-72) !important;
    background-image: none !important;
    color: var(--moba-c-text-dim) !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 6px !important;
    white-space: nowrap !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap button.showlvl.on,
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap button.togglemaps.on {
    border-color: var(--moba-c-gold-line-85) !important;
    background: var(--moba-c-gold-fill-18) !important;
    color: var(--moba-c-gold-text) !important;
    box-shadow: 0 0 12px var(--moba-c-gold-fill-20) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .titlebar .close {
    position: static !important;
    inset: auto !important;
    margin-left: 2px !important;
    margin-right: 0 !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-map-body {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) 270px !important;
    overflow: hidden !important;
  }
  @container (max-width: 640px) {
    :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-map-body {
      grid-template-columns: 1fr !important;
      grid-template-rows: minmax(0, 1fr) auto !important;
    }
    :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .map {
      border-right: none !important;
      border-bottom: 1px solid var(--moba-c-line-16) !important;
    }
    :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-map-inspector {
      max-height: 210px !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .map {
    position: relative !important;
    inset: auto !important;
    width: 100% !important;
    height: 100% !important;
    min-width: 0 !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
    background:
      radial-gradient(circle at 42% 45%, var(--moba-c-map-land-tint), transparent 55%),
      radial-gradient(circle at 72% 30%, var(--moba-c-accent-14), transparent 45%),
      linear-gradient(155deg, var(--moba-c-map-sea-top) 0%, var(--moba-c-map-sea-mid) 45%, var(--moba-c-map-sea-bottom) 100%) !important;
    border-right: 1px solid var(--moba-c-line-16) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .map > .content {
    position: relative !important;
    inset: auto !important;
    width: 100% !important;
    height: 100% !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    overflow: auto !important;
    touch-action: pan-x pan-y !important;
    overscroll-behavior: contain !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .worldmap {
    position: relative !important;
    transform: scale(var(--moba-map-zoom, 1)) !important;
    transform-origin: center center !important;
    transition: transform 0.16s ease !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .worldmap .section {
    cursor: pointer !important;
    transition: box-shadow 0.14s ease, outline-color 0.14s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .worldmap .section[data-moba-selected="1"] {
    outline: 2px solid var(--moba-c-map-marker) !important;
    box-shadow: 0 0 14px var(--moba-c-map-marker-glow) !important;
    z-index: 5 !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .worldmap:not(.show-lvls) :is(.level-range-text, .mob-badge) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap #map-tooltip {
    position: fixed !important;
    left: -9999px !important;
    top: -9999px !important;
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-zoom-controls {
    position: absolute !important;
    left: 14px !important;
    bottom: 14px !important;
    z-index: 12 !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-zoom-btn {
    min-height: 36px !important;
    min-width: 36px !important;
    padding: 0 12px !important;
    border-radius: 10px !important;
    border: 1px solid var(--moba-c-line-36) !important;
    background: linear-gradient(180deg, var(--moba-c-overlay-btn-top), var(--moba-c-overlay-btn-bottom)) !important;
    color: var(--moba-c-text-strong) !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
    box-shadow: 0 6px 16px var(--moba-c-drop-50) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-map-inspector {
    padding: 16px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
    background: var(--moba-c-inspector-bg) !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    min-height: 0 !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-preview {
    min-height: 112px !important;
    border-radius: 12px !important;
    border: 1px solid var(--moba-c-line-30) !important;
    background-color: var(--moba-c-well-92) !important;
    background-image: radial-gradient(circle at 50% 38%, var(--moba-c-accent-24), var(--moba-c-well-96)) !important;
    background-size: cover !important;
    background-position: center !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 4px !important;
    padding: 12px !important;
    text-align: center !important;
    position: relative !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-preview.has-img::before {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, var(--moba-c-preview-scrim-top), var(--moba-c-preview-scrim-bottom));
    pointer-events: none;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-preview > * {
    position: relative;
    z-index: 1;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-name {
    font-size: 15px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-strong) !important;
    text-shadow: 0 1px 4px var(--moba-c-text-shadow-85) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-id {
    font-size: 12px !important;
    color: var(--moba-c-text-label) !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-badges {
    display: flex !important;
    flex-wrap: wrap !important;
    justify-content: center !important;
    gap: 6px !important;
    margin-top: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-badge {
    font-size: 10.5px !important;
    font-weight: 700 !important;
    padding: 2px 8px !important;
    border-radius: 999px !important;
    background: var(--moba-c-badge-bg) !important;
    border: 1px solid var(--moba-c-badge-line) !important;
    color: var(--moba-c-badge-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-badge.dungeon {
    background: var(--moba-c-badge-danger-bg) !important;
    border-color: var(--moba-c-danger-line-48) !important;
    color: var(--moba-c-danger-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-desc {
    font-size: 12.5px !important;
    line-height: 1.45 !important;
    color: var(--moba-c-text-dim) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-section-title {
    font-size: 11px !important;
    font-weight: 700 !important;
    letter-spacing: 0.06em !important;
    text-transform: uppercase !important;
    color: var(--moba-c-text-muted) !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-insp-mobs {
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-mob-chip {
    padding: 8px 10px !important;
    border-radius: 10px !important;
    background: var(--moba-c-fill-06) !important;
    border: 1px solid var(--moba-c-line-16) !important;
    font-size: 12px !important;
    color: var(--moba-c-text) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="worldmap"]) #WorldMap .moba-mob-lvl {
    color: var(--moba-c-success-text) !important;
    font-weight: 700 !important;
    font-variant-numeric: tabular-nums !important;
    white-space: nowrap !important;
  }
  ${WORLD_MAP_PHONE_CSS}
`;

export function attachWorldMapEnhancer(root, api, listen) {
  if (!root || root.querySelector(".moba-map-body")) return;
  const winEl = root.querySelector("#WorldMap");
  if (!winEl) return;

  const container = winEl.querySelector(".border") || winEl;
  const titlebar = winEl.querySelector(".titlebar");
  const mapEl = winEl.querySelector(".map");
  const tooltipEl = winEl.querySelector("#map-tooltip");
  if (!titlebar || !mapEl) return;

  const getWorldmapEl = () => mapEl.querySelector(".worldmap");

  // 1. Header / Titlebar organization
  let titleSpan = titlebar.querySelector(".moba-wm-title");
  if (!titleSpan) {
    titleSpan = document.createElement("span");
    titleSpan.className = "moba-wm-title";
    titleSpan.textContent = "World Map";
    titlebar.prepend(titleSpan);
  }

  const worldMapsSelect = titlebar.querySelector("select#WorldMaps");
  if (worldMapsSelect && worldMapsSelect.parentElement !== titlebar) {
    titleSpan.after(worldMapsSelect);
  }

  let actionsWrap = titlebar.querySelector(".moba-wm-actions");
  if (!actionsWrap) {
    actionsWrap = document.createElement("div");
    actionsWrap.className = "moba-wm-actions";
    titlebar.appendChild(actionsWrap);
  }

  const showLvlBtn = titlebar.querySelector("button.showlvl");
  const toggleMapsBtn = titlebar.querySelector("button.togglemaps");
  const closeBtn = titlebar.querySelector("button.close");

  if (showLvlBtn) {
    if (!showLvlBtn.textContent.trim()) showLvlBtn.textContent = "Show Mobs";
    actionsWrap.appendChild(showLvlBtn);
  }
  if (toggleMapsBtn) {
    if (!toggleMapsBtn.textContent.trim()) toggleMapsBtn.textContent = "All Maps";
    actionsWrap.appendChild(toggleMapsBtn);
  }
  if (closeBtn) {
    actionsWrap.appendChild(closeBtn);
  }

  // Remove stray native text/labels in .titlebar (e.g. "Mob" text next to checkbox/button)
  for (const node of [...titlebar.childNodes]) {
    if (
      node === actionsWrap ||
      node.classList?.contains("moba-wm-title") ||
      node.id === "WorldMaps"
    ) {
      continue;
    }
    if (node.nodeType === 3) {
      node.textContent = "";
    } else if (node.nodeType === 1) {
      node.style.display = "none";
    }
  }

  const syncToggleStates = () => {
    const worldmapEl = getWorldmapEl();
    if (showLvlBtn && worldmapEl) {
      showLvlBtn.classList.toggle("on", worldmapEl.classList.contains("show-lvls"));
    }
    if (toggleMapsBtn && worldmapEl) {
      const anyAll = Boolean(worldmapEl.querySelector(".section.allmapvisible"));
      toggleMapsBtn.classList.toggle("on", anyAll);
    }
  };
  syncToggleStates();

  // 2. Body split: Map Canvas + Docked Region Inspector
  const body = document.createElement("div");
  body.className = "moba-map-body";
  mapEl.parentNode.insertBefore(body, mapEl);
  body.appendChild(mapEl);

  const inspector = document.createElement("aside");
  inspector.className = "moba-map-inspector";
  inspector.innerHTML = `
    <div class="moba-insp-preview">
      <div class="moba-insp-name">Select a Region</div>
      <div class="moba-insp-id"></div>
      <div class="moba-insp-badges"></div>
    </div>
    <div class="moba-insp-desc">Tap any region or dungeon pin on the map to inspect its details and monster spawns.</div>
    <div class="moba-insp-section-title">Monster Spawns</div>
    <div class="moba-insp-mobs"></div>
  `;
  body.appendChild(inspector);

  const previewEl = inspector.querySelector(".moba-insp-preview");
  const nameEl = inspector.querySelector(".moba-insp-name");
  const idEl = inspector.querySelector(".moba-insp-id");
  const badgesEl = inspector.querySelector(".moba-insp-badges");
  const descEl = inspector.querySelector(".moba-insp-desc");
  const mobsEl = inspector.querySelector(".moba-insp-mobs");

  const renderInspector = (sectionEl) => {
    const info = extractRegionInfo(sectionEl, tooltipEl);
    nameEl.textContent = info.name;
    idEl.textContent = info.id;
    descEl.textContent = info.description;

    if (info.previewBg && info.previewBg !== "none") {
      // Inline !important: the stylesheet's placeholder art is !important too.
      previewEl.style.setProperty("background-image", info.previewBg, "important");
      previewEl.classList.add("has-img");
    } else {
      previewEl.style.removeProperty("background-image");
      previewEl.classList.remove("has-img");
    }

    badgesEl.replaceChildren();
    if (info.isCurrent) {
      const b = document.createElement("span");
      b.className = "moba-insp-badge";
      b.textContent = "Current Location";
      badgesEl.appendChild(b);
    }
    if (info.isDungeon) {
      const b = document.createElement("span");
      b.className = "moba-insp-badge dungeon";
      b.textContent = "Dungeon";
      badgesEl.appendChild(b);
    }
    if (info.levelRange) {
      const b = document.createElement("span");
      b.className = "moba-insp-badge";
      b.textContent = info.levelRange;
      badgesEl.appendChild(b);
    }

    mobsEl.replaceChildren();
    if (info.mobs.length > 0) {
      for (const mob of info.mobs) {
        const chip = document.createElement("div");
        chip.className = "moba-mob-chip";
        const nSpan = document.createElement("span");
        nSpan.textContent = mob.name;
        chip.appendChild(nSpan);
        if (mob.level) {
          const lSpan = document.createElement("span");
          lSpan.className = "moba-mob-lvl";
          lSpan.textContent = mob.level;
          chip.appendChild(lSpan);
        }
        mobsEl.appendChild(chip);
      }
    } else {
      const empty = document.createElement("div");
      empty.className = "moba-mob-chip";
      empty.textContent = info.levelRange ? `Recommended ${info.levelRange}` : "Safe zone / No spawn data";
      mobsEl.appendChild(empty);
    }
  };

  let selectedSection = null;

  // The game loads the preview file after the hover, so it lands after the inspector is drawn.
  const tooltipImg = tooltipEl?.querySelector(".tooltip-img");
  if (tooltipImg && typeof MutationObserver === "function") {
    const previewObs = new MutationObserver(() => {
      const shown = tooltipEl.querySelector(".tooltip-mapid")?.textContent?.trim();
      if (tooltipImg.style.backgroundImage && selectedSection?.id === shown) renderInspector(selectedSection);
    });
    previewObs.observe(tooltipImg, { attributes: true, attributeFilter: ["style"] });
    api?.cleanup?.(() => previewObs.disconnect());
  }

  const selectSection = (sectionEl) => {
    if (!sectionEl) return;
    if (selectedSection && selectedSection !== sectionEl) {
      selectedSection.removeAttribute("data-moba-selected");
    }
    selectedSection = sectionEl;
    sectionEl.setAttribute("data-moba-selected", "1");
    // Trigger native mouseover so #map-tooltip populates preview & map ID
    sectionEl.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    renderInspector(sectionEl);
    requestAnimationFrame(() => {
      if (selectedSection === sectionEl) renderInspector(sectionEl);
    });
  };

  // 3. Zoom / Reset controls
  let zoom = 1;
  const zoomWrap = document.createElement("div");
  zoomWrap.className = "moba-zoom-controls";
  const btnOut = document.createElement("button");
  btnOut.type = "button";
  btnOut.className = "moba-zoom-btn";
  btnOut.setAttribute("aria-label", "Zoom out");
  btnOut.textContent = "−";
  const btnReset = document.createElement("button");
  btnReset.type = "button";
  btnReset.className = "moba-zoom-btn";
  btnReset.setAttribute("aria-label", "Reset zoom");
  btnReset.textContent = "100%";
  const btnIn = document.createElement("button");
  btnIn.type = "button";
  btnIn.className = "moba-zoom-btn";
  btnIn.setAttribute("aria-label", "Zoom in");
  btnIn.textContent = "+";
  zoomWrap.append(btnOut, btnReset, btnIn);
  mapEl.appendChild(zoomWrap);

  const mapContentEl = mapEl.querySelector(".content");

  const applyZoom = (nextZoom) => {
    zoom = clampMapZoom(nextZoom);
    const worldmapEl = getWorldmapEl();
    if (worldmapEl) {
      let fitScale = 1;
      if (mapContentEl && worldmapEl.offsetWidth > 0 && worldmapEl.offsetHeight > 0 && mapContentEl.clientWidth > 0 && mapContentEl.clientHeight > 0) {
        fitScale = Math.min(
          mapContentEl.clientWidth / worldmapEl.offsetWidth,
          mapContentEl.clientHeight / worldmapEl.offsetHeight,
          1,
        );
      }
      worldmapEl.style.setProperty("--moba-map-zoom", String(fitScale * zoom));
    }
    const nextLabel = formatZoomLabel(zoom);
    if (btnReset.textContent !== nextLabel) {
      btnReset.textContent = nextLabel;
    }
  };

  requestAnimationFrame(() => applyZoom(1));
  if (typeof ResizeObserver !== "undefined" && mapContentEl) {
    const ro = new ResizeObserver(() => applyZoom(zoom));
    ro.observe(mapContentEl);
    api?.cleanup?.(() => ro.disconnect());
  }

  listen(btnOut, "click", (e) => {
    e.stopPropagation();
    applyZoom(zoom - 0.25);
  });
  listen(btnIn, "click", (e) => {
    e.stopPropagation();
    applyZoom(zoom + 0.25);
  });
  listen(btnReset, "click", (e) => {
    e.stopPropagation();
    applyZoom(1);
  });

  // 4. Tap-to-inspect region pins (attach on permanent mapEl; capture phase prevents native Navigation popup)
  listen(
    mapEl,
    "click",
    (e) => {
      const section = e.target?.closest?.(".section");
      if (section) {
        e.stopPropagation();
        e.preventDefault();
        selectSection(section);
      }
    },
    { capture: true },
  );

  let syncing = false;
  const obs = new MutationObserver(() => syncMapState());
  const syncMapState = () => {
    if (syncing) return;
    syncing = true;
    try {
      syncToggleStates();
      applyZoom(zoom);
      const worldmapEl = getWorldmapEl();
      if (worldmapEl && (!selectedSection || !selectedSection.isConnected)) {
        const initial = worldmapEl.querySelector(".section.currentmap") || worldmapEl.querySelector(".section");
        if (initial) selectSection(initial);
      }
    } finally {
      syncing = false;
      obs.takeRecords();
    }
  };

  obs.observe(mapEl, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
  api?.cleanup?.(() => obs.disconnect());

  syncMapState();
}
