export const ITEM_INFO_CSS = `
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
