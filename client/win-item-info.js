import { phoneOnly } from "./phone-layout.js";

/** True for a card title with a grade tag, such as "+11 [D] Rabbit Pattern Shirt". */
export function isGradedTitle(title) {
  return /^\s*(\+\d+\s+)?\[[DCBA]\]\s/.test(String(title ?? ""));
}

export function attachGradeFrame(root, api) {
  const mark = () => {
    for (const card of root.querySelectorAll(".ItemInfo, .ItemCompare")) {
      card.classList.toggle("moba-graded", isGradedTitle(card.querySelector(".title")?.textContent));
    }
  };
  mark();
  // The client rewrites the title when the card shows another item.
  const obs = new MutationObserver(mark);
  obs.observe(root, { childList: true, subtree: true, characterData: true });
  api.cleanup(() => obs.disconnect());
}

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
    background: linear-gradient(165deg, var(--moba-c-card-top-60), var(--moba-c-card-bottom-82)) !important;
    background-image: linear-gradient(165deg, var(--moba-c-card-top-60), var(--moba-c-card-bottom-82)) !important;
    border: 1px solid var(--moba-c-line-30) !important;
    box-shadow: inset 0 1px 0 var(--moba-c-glint-18) !important;
  }
  /* The client shows a grade by its card art, which the frost card covers. */
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare).moba-graded .container {
    border: 2px solid var(--moba-c-warning) !important;
    box-shadow: 0 0 14px var(--moba-c-warning-tint-20) !important;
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
    background-color: var(--moba-c-fill-07) !important;
    background-position: center !important;
    background-size: contain !important;
    background-repeat: no-repeat !important;
    border: 1px solid var(--moba-c-line-24) !important;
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
    background: linear-gradient(180deg, var(--moba-c-control-top-42), var(--moba-c-control-bottom-68)) !important;
    border: 1px solid var(--moba-c-line-34) !important;
    color: var(--moba-c-control-text) !important;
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
    border-color: var(--moba-c-accent-line-50) !important;
    box-shadow: 0 4px 14px var(--moba-c-shade-45) !important;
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
    color: var(--moba-c-text-strong) !important;
    text-shadow: 0 1px 3px var(--moba-c-text-shadow-70) !important;
    white-space: normal !important;
    overflow: visible !important;
    border-bottom: 1px solid var(--moba-c-line-22) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .title.damaged {
    color: var(--moba-c-text-damaged) !important;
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
    background: var(--moba-c-close-btn-bg) !important;
    border: 1px solid var(--moba-c-line-40) !important;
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
    color: var(--moba-c-text-soft) !important;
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
    background: var(--moba-c-well-35) !important;
    border-radius: 999px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description::-webkit-scrollbar-thumb {
    background: var(--moba-c-line-36) !important;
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
    border-top: 1px solid var(--moba-c-line-24) !important;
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
    background: var(--moba-c-well-62) !important;
    border: 1px solid var(--moba-c-line-22) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    margin: 0 !important;
    color: var(--moba-c-text-soft) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist {
    background: var(--moba-c-well-62) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-22) !important;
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
    background: var(--moba-c-fill-07) !important;
    border: 1px solid var(--moba-c-line-28) !important;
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
    background: var(--moba-c-badge-bg-92) !important;
    border: 1px solid var(--moba-c-line-30) !important;
    border-radius: 8px !important;
    color: var(--moba-c-text) !important;
    font-size: 11.5px !important;
    height: auto !important;
    padding: 4px 8px !important;
  }
  @container iteminfo (max-width: 340px) {
    .container { grid-template-columns: 64px minmax(0, 1fr) !important; }
  }
` + phoneOnly(`
  /* Item Info and Item Compare side by side keep their halves; the card gives its height to the
     description, which scrolls. */
  :host([data-moba-win="1"][data-moba-split="iteminfo"]),
  :host([data-moba-win="1"][data-moba-split="itemcompare"]) {
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) {
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
    gap: 4px !important;
    padding: 6px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .container {
    padding: 8px !important;
    row-gap: 4px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .description {
    max-height: calc(var(--ro-view-height, 100dvh) - 130px) !important;
    min-height: 60px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .close {
    top: 6px !important;
    right: 6px !important;
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    min-height: 28px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .btn_mounting {
    min-height: 26px !important;
  }
  :host([data-moba-win="1"]) :is(.ItemInfo, .ItemCompare) .cardlist .border {
    min-height: 30px !important;
  }
`);
