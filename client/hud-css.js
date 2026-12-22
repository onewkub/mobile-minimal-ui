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
const MINIMAP_PHONE_CSS = phoneOnly(`
        :host([data-moba-ui="1"]) { transform: scale(${PHONE_HUD_SCALE}) !important; transform-origin: top right !important; }
      `);

const STATUS_ICONS_PHONE_CSS = phoneOnly(`
        :host([data-moba-ui="1"]) {
          top: calc(env(safe-area-inset-top) + 122px) !important;
          transform: scale(${PHONE_HUD_SCALE}) !important;
          transform-origin: top left !important;
        }
      `);

const QUEST_TRACKER_PHONE_CSS = phoneOnly(`
        :host([data-moba-quest-hud="1"]) {
          top: calc(env(safe-area-inset-top) + 168px) !important;
          left: calc(env(safe-area-inset-left) + 12px) !important;
          right: auto !important;
          max-height: min(96px, calc((100dvh - 271px) / ${PHONE_HUD_SCALE})) !important;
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
        /* The client draws these for its dark minimap: white figures and pale icons. */
        #MiniMapV2 .info_container .coordinates {
          color: var(--moba-hud-minimap-coord) !important;
          text-shadow: var(--moba-hud-minimap-coord-shadow) !important;
        }
        #MiniMapV2 .info_container ui-button {
          filter: var(--moba-hud-minimap-button-filter) !important;
        }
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
