// CSS for the HUD parts of the client's own components (announcements, minimap, buff icons,
// quest tracker, Movement Joystick). The HUD looks the same in either Theme, so these colors
// stay literal: do not move them to Theme tokens.

export const ANNOUNCE_CSS = `
        :host([data-moba-announce="1"]) #announce:empty,
        :host([data-moba-announce="1"]:empty) { display: none !important; }
        :host([data-moba-announce="1"]) #announce {
          background: rgba(15, 23, 42, 0.72) !important;
          border-bottom: 1px solid rgba(191, 219, 254, 0.25) !important;
          color: #f8fafc !important;
        }
      `;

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
          border: 1.5px solid rgba(191, 219, 254, 0.38) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.86), rgba(15, 23, 42, 0.76)) !important;
          box-shadow: 0 8px 24px rgba(8, 13, 24, 0.42) !important;
          backdrop-filter: var(--moba-blur-md, none) !important;
          transform: scale(clamp(0.86, min(calc(100vw / 1150), calc(100dvh / 660)), 1.12));
          transform-origin: top right;
        }
      `;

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
          border: 1px solid rgba(191, 219, 254, 0.3) !important;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.84), rgba(15, 23, 42, 0.76)) !important;
          box-shadow: 0 6px 18px rgba(8, 13, 24, 0.38) !important;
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
          border: 1.5px solid rgba(191, 219, 254, 0.44) !important;
          background: rgba(15, 23, 42, 0.62) !important;
          box-shadow: 0 6px 20px rgba(8, 13, 24, 0.4), inset 0 0 14px rgba(147, 197, 253, 0.12) !important;
          backdrop-filter: var(--moba-blur-md, none) !important;
        }
        #MobileUI[id] #joystickThumb {
          width: 48px !important;
          height: 48px !important;
          background: radial-gradient(circle at 35% 35%, #e0f2fe 0%, #93c5fd 55%, #3b82f6 100%) !important;
          border: 2px solid #ffffff !important;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.52) !important;
        }
      `;
