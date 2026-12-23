// CSS for the HUD parts of the client's own components (announcements, minimap, buff icons,
// quest tracker, Movement Joystick). Colors come from the HUD tokens in hud-tokens.js, never
// from the Window Theme tokens.

import { PHONE_HUD_SCALE, phoneOnly } from "./phone-layout.js";

export const ANNOUNCE_CSS = `
        :host([data-moba-announce="1"]) #announce:empty,
        :host([data-moba-announce="1"]:empty) { display: none !important; }
        :host([data-moba-announce="1"]) #announce {
          background: var(--moba-hud-announce-bg) !important;
          border-bottom: 1px solid var(--moba-hud-announce-line) !important;
          color: var(--moba-hud-announce-text) !important;
        }
      `;

// Phone: everything is drawn at PHONE_HUD_SCALE (see hud.js). The buff icons go up under the Vitals
// Card, and the quest tracker goes left under them, out of the Skill Orbs' way. It stops above the
// Movement Joystick.
// A little smaller than the rest of the phone HUD, to end above the item slots at 822x320.
const MINIMAP_PHONE_CSS = phoneOnly(`
        :host([data-moba-ui="1"]) { transform: scale(${PHONE_HUD_SCALE * 0.93}) !important; transform-origin: top right !important; }
      `);

const STATUS_ICONS_PHONE_CSS = phoneOnly(`
        :host([data-moba-ui="1"]) {
          top: calc(env(safe-area-inset-top) + 106px) !important;
          transform: scale(${PHONE_HUD_SCALE}) !important;
          transform-origin: top left !important;
        }
      `);

const QUEST_TRACKER_PHONE_CSS = phoneOnly(`
        :host([data-moba-quest-hud="1"]) {
          top: calc(env(safe-area-inset-top) + 152px) !important;
          left: calc(env(safe-area-inset-left) + 12px) !important;
          right: auto !important;
          max-height: min(96px, calc((100dvh - 255px) / ${PHONE_HUD_SCALE})) !important;
          transform: scale(${PHONE_HUD_SCALE}) !important;
          transform-origin: top left !important;
        }
      `);

const JOYSTICK_PHONE_CSS = phoneOnly(`
        #MobileUI[id] #joystickContainer {
          width: calc(96px * ${PHONE_HUD_SCALE} * var(--ro-ui-scale, 1)) !important;
          height: calc(96px * ${PHONE_HUD_SCALE} * var(--ro-ui-scale, 1)) !important;
        }
        #MobileUI[id] #joystickThumb {
          width: calc(48px * ${PHONE_HUD_SCALE}) !important;
          height: calc(48px * ${PHONE_HUD_SCALE}) !important;
        }
      `);

// A line icon as a CSS mask, so the button paints it in the HUD token color.
const minimapIcon = (shape) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`,
  )}")`;

export const MINIMAP_CSS = `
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
          border: 1.5px solid var(--moba-hud-minimap-line) !important;
          background: var(--moba-hud-minimap-bg) !important;
          box-shadow: var(--moba-hud-float-shadow) !important;
          backdrop-filter: var(--moba-blur-md, none) !important;
          transform: scale(clamp(0.86, min(calc(100vw / 1150), calc(100dvh / 660)), 1.12));
          transform-origin: top right;
        }
        /* The map, then one row of buttons drawn like the Toolbar tiles. */
        #MiniMapV2 { position: relative; padding: 4px; font-family: inherit; }
        #MiniMapV2 canvas { display: block; border-radius: 12px; }
        #MiniMapV2 .info_container {
          display: flex !important;
          gap: 3px;
          margin-top: 4px;
        }
        #MiniMapV2 .info_container .coordinates {
          position: absolute;
          left: 50%;
          top: 114px;
          transform: translateX(-50%);
          display: flex;
          gap: 6px;
          padding: 1px 7px;
          border-radius: 999px;
          background: var(--moba-hud-hint-bg);
          color: var(--moba-hud-hint-text) !important;
          text-shadow: none !important;
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          pointer-events: none;
        }
        /* The client's bitmap is an inline background-image, which the shorthand replaces. */
        #MiniMapV2 .info_container ui-button {
          position: relative;
          flex: 1 1 0;
          width: auto !important;
          height: 22px !important;
          box-sizing: border-box;
          border-radius: 8px;
          border: 1px solid var(--moba-hud-tile-line);
          background: var(--moba-hud-tile-bg) !important;
          cursor: pointer;
          touch-action: manipulation;
        }
        #MiniMapV2 .info_container ui-button:active { border-color: var(--moba-hud-tile-active-line); }
        #MiniMapV2 .info_container ui-button::after {
          content: "";
          position: absolute;
          inset: 0;
          background: var(--moba-hud-tile-icon);
          -webkit-mask: var(--moba-minimap-icon) center / 13px 13px no-repeat;
          mask: var(--moba-minimap-icon) center / 13px 13px no-repeat;
        }
        #MiniMapV2 .info_container .object { --moba-minimap-icon: ${minimapIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}; }
        #MiniMapV2 .info_container .plus { --moba-minimap-icon: ${minimapIcon('<path d="M12 5v14M5 12h14"/>')}; }
        #MiniMapV2 .info_container .minus { --moba-minimap-icon: ${minimapIcon('<path d="M5 12h14"/>')}; }
        #MiniMapV2 .info_container .mini { --moba-minimap-icon: ${minimapIcon('<path d="m7 6 5 5 5-5M7 13l5 5 5-5"/>')}; }
        #MiniMapV2 .info_container .viewon { --moba-minimap-icon: ${minimapIcon('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15"/>')}; }
      ` + MINIMAP_PHONE_CSS;

export const STATUS_ICONS_CSS = `
        :host([data-moba-ui="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 160px) !important;
          left: calc(env(safe-area-inset-left) + 12px) !important;
          right: auto !important;
          bottom: auto !important;
          width: auto !important;
          max-width: clamp(206px, 24vw, 248px) !important;
          z-index: 1420 !important;
          pointer-events: auto !important;
        }
        #StatusIcons, #StatusIcons table, #StatusIcons tbody, #StatusIcons tr {
          position: static !important;
          display: flex !important;
          flex-wrap: wrap !important;
          justify-content: flex-start !important;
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
          background: var(--moba-hud-buff-bg) !important;
          border: 1px solid var(--moba-hud-buff-line) !important;
          overflow: hidden !important;
        }
        #StatusIcons canvas, #StatusIcons img {
          width: 20px !important;
          height: 20px !important;
          object-fit: contain !important;
        }
      ` + STATUS_ICONS_PHONE_CSS;

export const QUEST_TRACKER_CSS = `
        :host([data-moba-quest-hud="1"]) {
          display: block !important;
          position: fixed !important;
          top: calc(env(safe-area-inset-top) + 158px) !important;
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
          border: 1px solid var(--moba-hud-quest-line) !important;
          background: var(--moba-hud-quest-bg) !important;
          box-shadow: var(--moba-hud-quest-shadow) !important;
          backdrop-filter: var(--moba-blur-md, none) !important;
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
          text-shadow: var(--moba-hud-quest-text-shadow) !important;
        }
        #QuestWindow .quest-window-li {
          list-style: none !important;
          margin-top: 6px !important;
        }
        #QuestWindow .quest-window-li:first-child {
          margin-top: 0 !important;
        }
        #QuestWindow .quest-window-li-title {
          color: var(--moba-hud-quest-title) !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          line-height: 1.25 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        #QuestWindow .quest-window-li-summary {
          color: var(--moba-hud-quest-summary) !important;
          font-size: 10px !important;
          line-height: 1.25 !important;
          word-break: break-word !important;
        }
        #QuestWindow .quest-window-li-monster {
          font-size: 9.5px !important;
          color: var(--moba-hud-quest-monster) !important;
          line-height: 1.25 !important;
        }
        #QuestWindow .quest-window-li-monster ul {
          list-style: none !important;
          margin: 2px 0 0 !important;
          padding-left: 10px !important;
        }
      ` + QUEST_TRACKER_PHONE_CSS;

export const buildJoystickCss = (edgeX, edgeY) => `
        #MobileUI[id] #joystickContainer {
          left: calc(env(safe-area-inset-left) + ${edgeX}) !important;
          bottom: calc(env(safe-area-inset-bottom) + ${edgeY}) !important;
          width: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
          height: calc(clamp(96px, 16vmin, 126px) * var(--ro-ui-scale, 1)) !important;
          opacity: 0.56 !important;
          pointer-events: none !important;
          transition: opacity 0.14s ease !important;
        }
        #MobileUI[id] #joystickContainer[data-moba-joy-active="1"] {
          left: var(--moba-joy-x, 50%) !important;
          top: var(--moba-joy-y, 50%) !important;
          bottom: auto !important;
          transform: translate(-50%, -50%) !important;
          opacity: 1 !important;
          transition: none !important;
        }
        #MobileUI[id] #joystickBase {
          pointer-events: none !important;
          border: 1.5px solid var(--moba-hud-joy-line) !important;
          background: var(--moba-hud-joy-bg) !important;
          box-shadow: var(--moba-hud-joy-shadow) !important;
          backdrop-filter: var(--moba-blur-md, none) !important;
        }
        #MobileUI[id] #joystickThumb {
          width: 48px !important;
          height: 48px !important;
          background: var(--moba-hud-joy-thumb-bg) !important;
          border: 2px solid var(--moba-hud-joy-thumb-line) !important;
          box-shadow: var(--moba-hud-joy-thumb-shadow) !important;
        }
      ` + JOYSTICK_PHONE_CSS;
