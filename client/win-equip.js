import { PAIR_VARS_CSS } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

// Header, tabs and footer shrink so the slot grid gets the height; it scrolls when it must.
const EQUIP_PHONE_CSS = phoneOnly(`
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab-manager {
      gap: 3px !important;
      padding: 3px 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a {
      min-height: 26px !important;
      padding: 2px 3px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .panel {
      padding: 4px 6px !important;
      gap: 4px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#general, #costume):not(.hide) tbody {
      grid-template-rows: repeat(5, minmax(38px, 1fr)) !important;
      gap: 4px 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item {
      padding: 2px 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .attachment-controls {
      min-height: 26px !important;
      padding: 2px 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer {
      min-height: 28px !important;
      padding: 3px 8px !important;
      gap: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer :is(.switch_equip, .remove_equip) {
      height: 26px !important;
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 .titlebar {
      min-height: 30px !important;
      height: 30px !important;
    }
`);

export function buildEquipCss(icons) {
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
      /* A long name such as Damage Control takes a second line instead of being cut. */
      white-space: normal !important;
      line-height: 1.15 !important;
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
    /* The client cuts a long tab name itself and keeps the whole one on the element: lay the
       whole name over the cut one, on two lines. */
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a span.truncated[data-full-text] {
      position: relative !important;
      visibility: hidden !important;
      overflow: visible !important;
      min-height: 2.3em;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .tab a span.truncated[data-full-text]::after {
      content: attr(data-full-text);
      visibility: visible;
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* The client draws these two as tiny bitmaps: make them buttons a finger can hit. */
    :host([data-moba-win="1"][data-moba-split="equip"]) .attachment-control :is(.removeOption, .cartitems) {
      width: auto !important;
      height: 30px !important;
      padding: 0 12px !important;
      background-image: none !important;
      background-color: var(--moba-c-well-92) !important;
      border: 1px solid var(--moba-c-line-34) !important;
      border-radius: 8px !important;
      color: var(--moba-c-text) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) .attachment-control .removeOption::after { content: "Remove"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) .attachment-control .cartitems::after { content: "Open"; }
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
      min-height: min-content !important;
      flex: 1 0 auto !important;
      background-image: radial-gradient(circle at 50% 48%, var(--moba-c-accent-16), var(--moba-c-well-20) 44%, transparent 66%) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#general, #costume):not(.hide) tbody {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) minmax(68px, 24%) minmax(0, 1fr) !important;
      grid-template-rows: repeat(5, minmax(44px, 1fr)) !important;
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
      background: var(--moba-c-well-42) !important;
      border: 1px dashed var(--moba-c-line-18) !important;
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
      color: var(--moba-c-text-slot-empty);
      pointer-events: none;
      text-align: center;
      padding: 2px 6px;
    }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.head_top, .costume_head_top) { --moba-slot: "Head Top"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.head_mid, .costume_head_mid) { --moba-slot: "Head Mid"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.head_bottom, .costume_head_bottom) { --moba-slot: "Head Low"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.armor, .shadow_armor) { --moba-slot: "Armor"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.weapon, .shadow_weapon) { --moba-slot: "Weapon"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.shield, .shadow_shield) { --moba-slot: "Shield"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.garment, .shadow_garment) { --moba-slot: "Garment"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.shoes, .shadow_shoes) { --moba-slot: "Shoes"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.accessory1, .shadow_accessory1) { --moba-slot: "Accessory L"; }
    :host([data-moba-split="equip"]) #EquipmentV4 :is(.accessory2, .shadow_accessory2) { --moba-slot: "Accessory R"; }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 :is(.col1, .col3):not(:has(.item))::before {
      content: var(--moba-slot) "\\A Empty";
      white-space: pre-line !important;
      line-height: 1.35 !important;
    }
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
      filter: drop-shadow(0 8px 16px var(--moba-c-shade-55)) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item {
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      padding: clamp(4px, 1cqi, 8px) clamp(6px, 1.6cqi, 12px) !important;
      border-radius: clamp(8px, 2cqi, 12px) !important;
      gap: clamp(6px, 1.5cqi, 10px) !important;
      background: linear-gradient(165deg, var(--moba-c-slot-top), var(--moba-c-well-72)) !important;
      border: 1px solid var(--moba-c-line-28) !important;
      box-shadow: inset 0 1px 0 var(--moba-c-glint-14) !important;
      display: flex !important;
      align-items: center !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item .itemName {
      display: flex !important;
      flex-direction: column !important;
      justify-content: center !important;
      align-items: flex-start !important;
      width: 100% !important;
      min-width: 0 !important;
      gap: 1px !important;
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
      font-size: clamp(11.5px, 2.35cqi, 13.5px) !important;
      line-height: 1.25 !important;
      text-shadow: 0 1px 2px var(--moba-c-text-shadow-75) !important;
      word-break: break-word !important;
      white-space: normal !important;
      overflow: hidden !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .item .itemName::after {
      content: var(--moba-slot);
      color: var(--moba-c-text-muted);
      font-size: 11px;
      font-weight: 500;
    }
    /* Title and Damage Font fill the side instead of shrinking to their content. */
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#title, #damageskin):not(.hide),
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 table.content:is(#title, #damageskin):not(.hide) :is(tbody, tr, td) {
      display: block !important;
      width: 100% !important;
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
      background: var(--moba-c-well-72) !important;
      border: 1px solid var(--moba-c-line-22) !important;
      border-radius: 12px !important;
      padding: 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option {
      min-height: 36px !important;
      display: flex !important;
      align-items: center !important;
      padding: 6px 10px !important;
      border-radius: 8px !important;
      color: var(--moba-c-text-soft) !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option.selected,
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .title-option:hover {
      background: var(--moba-c-accent-24) !important;
      border-color: var(--moba-c-accent-line-60) !important;
      color: var(--moba-c-text-selected) !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .damageskin-selector {
      width: 100% !important;
      display: grid !important;
      grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)) !important;
      gap: 10px !important;
      padding: 10px !important;
      box-sizing: border-box !important;
      background: var(--moba-c-well-72) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-22) !important;
      border-radius: 12px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-wrapper {
      width: 100% !important;
      padding: 8px 6px !important;
      border-radius: 10px !important;
      background: var(--moba-c-fill-05) !important;
      border: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
      gap: 6px !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 #damageskin .skin-option {
      width: 100% !important;
      height: 82px !important;
      border-radius: 8px !important;
      background-color: var(--moba-c-skin-bg) !important;
      background-image: none !important;
      border: 1px solid var(--moba-c-line-28) !important;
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
      color: var(--moba-c-text) !important;
      text-shadow: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .attachment-controls {
      height: auto !important;
      min-height: 32px !important;
      background-image: none !important;
      background: var(--moba-c-well-55) !important;
      border: 1px solid var(--moba-c-line-20) !important;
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
      background: linear-gradient(180deg, var(--moba-c-control-top-42), var(--moba-c-control-bottom-68)) !important;
      border: 1px solid var(--moba-c-line-34) !important;
      color: var(--moba-c-control-text) !important;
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
      border-top: 1px solid var(--moba-c-line-16) !important;
      background: var(--moba-c-toolbar-bg) !important;
    }

    /* The frame is its own column: client window above, nothing hanging outside it. */
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 {
      flex: 1 1 0 !important;
      min-height: 0 !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"]) #EquipmentV4 .footer .ro-mobile-toolbar {
      display: flex !important;
      flex-wrap: nowrap !important;
      padding: 0 !important;
      gap: 6px !important;
      background: transparent !important;
      border: none !important;
      position: static !important;
    }
    :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="character"]) {
      left: var(--moba-char-left) !important;
      top: var(--moba-char-top) !important;
      width: calc(var(--moba-char-w) / 2) !important;
      height: var(--moba-char-h) !important;
      /* Above a Storage or Refine pair that was open first. */
      z-index: 4210 !important;
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 {
      border-radius: 16px 0 0 16px !important;
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 .titlebar .close {
      display: none !important;
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 .titlebar .text {
      font-size: 0 !important;
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 .titlebar .text::after {
      content: "Character";
      font-size: 16px;
      font-weight: var(--moba-t-title-weight, 400);
    }
    :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 .titlebar {
      min-height: 44px !important;
      height: 44px !important;
    }
    @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
      :host([data-moba-win="1"][data-moba-split="equip"][data-moba-paired="character"]) {
        left: var(--moba-pad-x) !important;
        top: calc(var(--moba-vtop) + 72px) !important;
        width: var(--moba-pair-w) !important;
        height: calc((var(--ro-view-height, 100dvh) - 80px) * 0.55) !important;
      }
      :host([data-moba-split="equip"][data-moba-paired="character"]) #EquipmentV4 {
        border-radius: 16px 16px 0 0 !important;
      }
    }
  ` + EQUIP_PHONE_CSS;
}

/** Puts mobile-ui's Unequip / Info buttons in the footer row, inside the frame. */
export function attachEquipActionRow(root, api) {
  const dock = () => {
    const toolbar = root.querySelector(".ro-item-actions");
    const footer = root.querySelector("#EquipmentV4 .footer");
    if (toolbar && footer && toolbar.parentElement !== footer) footer.prepend(toolbar);
  };
  dock();
  // mobile-ui builds a new toolbar on every map change, so keep watching.
  const obs = new MutationObserver(dock);
  obs.observe(root, { childList: true, subtree: true });
  api.cleanup(() => obs.disconnect());
}
