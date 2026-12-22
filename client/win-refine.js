import { PAIR_VARS_CSS, dropInventoryItem } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

const FORGE_BG_URL = new URL("./refine-forge.jpg", import.meta.url).href;

const RF = `:host([data-moba-win="1"][data-moba-split="refine"]) #Refine`;

// The forge scene and the controls stand side by side instead of one over the other, so the Refine
// button is on screen without scrolling. The height of the Window itself is the pair's, not set here.
const REFINE_PHONE_CSS = phoneOnly(`
  ${RF} .titlebar {
    min-height: 34px !important;
    padding: 0 6px 0 34px !important;
  }
  ${RF} .titlebar .moba-close-btn {
    width: 32px !important;
    height: 32px !important;
    min-width: 32px !important;
    min-height: 32px !important;
  }
  ${RF} .panel {
    padding: 8px 10px !important;
    gap: 6px !important;
  }
  ${RF} .image-container {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    grid-auto-rows: min-content !important;
    align-items: start !important;
    gap: 5px 10px !important;
  }
  ${RF} .moba-forge-stage {
    grid-column: 1 !important;
    grid-row: 1 / span 6 !important;
    max-width: none !important;
    height: 168px !important;
  }
  ${RF} :is(.success, .materials, .selected_materials, .moba-refine-bsb-note, .moba-refine-post-row, .refine_button) {
    grid-column: 2 !important;
  }
  ${RF} .success {
    padding: 3px 10px !important;
  }
  ${RF} .materials {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 6px !important;
  }
  ${RF} :is(.mat_overlay, .bsb_overlay) {
    min-height: 40px !important;
    padding: 2px !important;
  }
  ${RF} :is(.selected_mat, .bsb_selected) {
    width: 30px !important;
    height: 30px !important;
  }
  ${RF} .materials .item .icon {
    width: 24px !important;
    height: 24px !important;
  }
  ${RF} .refine_button {
    min-height: 42px !important;
    padding: 0 !important;
  }
  ${RF} :is(.back_button, .refine_cont, .refine_cont.item) {
    min-height: 48px !important;
  }
  ${RF} .footer {
    padding: 4px 10px !important;
  }
  ${RF} .some_notifs {
    min-height: 24px !important;
  }
`);

export const REFINE_CSS = `
  ${PAIR_VARS_CSS}
  :host([data-moba-win="1"][data-moba-split="refine"]) {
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
  :host([data-moba-win="1"][data-moba-split="refine"][data-moba-paired="solo"]) {
    left: 50% !important;
    transform: translateX(-50%) !important;
    width: min(560px, calc(var(--ro-view-width, 100vw) - 20px)) !important;
  }
  @media (max-width: 660px), ((orientation: portrait) and (max-width: 960px)) {
    :host([data-moba-win="1"][data-moba-split="refine"]:not([data-moba-paired="solo"])) {
      left: var(--moba-pad-x) !important;
      top: calc(var(--moba-vtop) + 8px) !important;
      width: calc(var(--ro-view-width, 100vw) - var(--moba-pad-x) * 2) !important;
      height: calc((var(--ro-view-height, 100dvh) - 22px) * 0.46) !important;
      transform: none !important;
    }
    :host([data-moba-win="1"][data-moba-split="refine"][data-moba-paired="solo"]) {
      top: calc(var(--moba-vtop) + 12px) !important;
      height: min(680px, calc(var(--ro-view-height, 100dvh) - 24px)) !important;
    }
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) .ui-component-root,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine {
    width: 100% !important;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    box-sizing: border-box !important;
    container-type: inline-size !important;
    container-name: refineroot !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar {
    width: 100% !important;
    min-height: clamp(38px, 5.4dvh, 46px) !important;
    height: auto !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 0 8px 0 36px !important;
    box-sizing: border-box !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar > ui-image,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .clear,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .left .base,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar ui-button.close {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .left,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .right {
    float: none !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .text {
    width: auto !important;
    height: auto !important;
    font-size: clamp(14px, 2.8cqi, 16px) !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-strong) !important;
    text-shadow: none !important;
    vertical-align: middle !important;
    line-height: 1.2 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .titlebar .moba-close-btn {
    width: 44px !important;
    height: 44px !important;
    min-width: 44px !important;
    min-height: 44px !important;
    margin: 0 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .panel {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
    height: auto !important;
    width: 100% !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    padding: clamp(8px, 1.8cqi, 14px) !important;
    gap: clamp(8px, 1.2dvh, 12px) !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    background: transparent !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .image-container {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    /* Never squeezed: the panel scrolls rather than let the footer cover it. */
    flex: 1 0 auto !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: clamp(8px, 1.2dvh, 12px) !important;
    background-image: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .success {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    padding: 8px 14px !important;
    box-sizing: border-box !important;
    border-radius: 10px !important;
    background: var(--moba-c-well-72) !important;
    border: 1px solid var(--moba-c-line-24) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: clamp(13px, 2.8cqi, 15.5px) !important;
    font-weight: 700 !important;
    text-align: center !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .success .number {
    color: var(--moba-c-accent) !important;
    font-size: 1.08em !important;
    font-weight: 800 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .materials {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    display: grid !important;
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
    gap: clamp(6px, 1.4cqi, 10px) !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .materials :is(.mat_overlay, .bsb_overlay) ui-image {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .mat_overlay,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_overlay {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    min-height: clamp(54px, 8dvh, 66px) !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 6px 4px !important;
    box-sizing: border-box !important;
    border-radius: 12px !important;
    background: var(--moba-c-fill-06) !important;
    border: 1.5px solid var(--moba-c-line-22) !important;
    cursor: pointer !important;
    transition: border-color 0.15s ease, background 0.15s ease, transform 0.1s ease, opacity 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .mat_overlay:not(:has(.item)),
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_overlay:not(:has(.item)) {
    opacity: 0.32 !important;
    border-style: dashed !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .mat_overlay:active,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_overlay:active {
    transform: scale(0.96) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .mat_overlay.selected {
    border-color: var(--moba-c-accent) !important;
    background: var(--moba-c-accent-22) !important;
    box-shadow: 0 0 14px var(--moba-c-accent-30) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_overlay {
    border-color: var(--moba-c-warning-line-32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_overlay.selected {
    border-color: var(--moba-c-warning) !important;
    background: var(--moba-c-warning-tint-20) !important;
    box-shadow: 0 0 14px var(--moba-c-warning-glow-30) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .materials .item {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 3px !important;
    background: transparent !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .materials .item .icon {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 30px !important;
    height: 30px !important;
    background-size: contain !important;
    background-position: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .mat_count {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: auto !important;
    height: auto !important;
    font-size: clamp(10.5px, 2.2cqi, 12.5px) !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-dim) !important;
    line-height: 1.1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage {
    position: relative !important;
    width: 100% !important;
    max-width: 420px !important;
    height: clamp(170px, calc(100dvh - 510px), 315px) !important;
    flex: 0 0 auto !important;
    border-radius: 16px !important;
    border: 1.5px solid var(--moba-c-line-30) !important;
    /* On Light the Window shows a frame around the dark scene. It takes no layout space. */
    outline: var(--moba-t-scene-outline) !important;
    outline-offset: 3px !important;
    background-color: var(--moba-c-scene-bg) !important;
    background-image: url("${FORGE_BG_URL}") !important;
    background-size: cover !important;
    background-position: center center !important;
    background-repeat: no-repeat !important;
    box-shadow: 0 12px 30px var(--moba-c-scene-drop), inset 0 0 28px var(--moba-c-scene-shade-72) !important;
    overflow: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: flex-end !important;
    padding: 12px !important;
    box-sizing: border-box !important;
    transition: border-color 0.25s ease, box-shadow 0.25s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="process"] {
    border-color: var(--moba-c-scene-process-line) !important;
    box-shadow: 0 0 32px var(--moba-c-scene-process-glow-55), inset 0 0 36px var(--moba-c-scene-process-glow-28) !important;
    animation: moba-anvil-shake 0.45s ease-in-out infinite !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="success"] {
    border-color: var(--moba-c-scene-success-line) !important;
    box-shadow: 0 0 36px var(--moba-c-scene-success-glow-60), inset 0 0 40px var(--moba-c-scene-success-glow-32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="fail"] {
    border-color: var(--moba-c-scene-fail-line) !important;
    box-shadow: 0 0 32px var(--moba-c-scene-fail-glow-55), inset 0 0 36px var(--moba-c-scene-fail-glow-30) !important;
    animation: moba-fail-shake 0.42s ease-out 1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-vfx {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-rune-ring {
    position: absolute;
    left: 50%;
    top: 28%;
    width: 104px;
    height: 104px;
    margin-left: -52px;
    margin-top: -52px;
    border-radius: 999px;
    border: 2px dashed var(--moba-c-scene-ring);
    box-shadow: 0 0 22px var(--moba-c-scene-ring-glow-35), inset 0 0 18px var(--moba-c-scene-ring-glow-25);
    opacity: 0;
    transform: scale(0.75) rotate(0deg);
    transition: opacity 0.2s ease, transform 0.25s ease;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="process"] .moba-rune-ring {
    opacity: 1;
    border-color: var(--moba-c-scene-ring-active);
    animation: moba-rune-spin 1.1s linear infinite;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="success"] .moba-rune-ring {
    opacity: 1;
    border-style: solid;
    border-color: var(--moba-c-scene-success-ring);
    box-shadow: 0 0 34px var(--moba-c-scene-success-ring-glow), inset 0 0 24px var(--moba-c-scene-success-ring-gold);
    animation: moba-rune-spin 4s linear infinite;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-shockwave {
    position: absolute;
    left: 50%;
    top: 28%;
    width: 72px;
    height: 72px;
    margin-left: -36px;
    margin-top: -36px;
    border-radius: 999px;
    opacity: 0;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="process"] .moba-shockwave {
    border: 3px solid var(--moba-c-scene-process-pulse);
    animation: moba-pulse-ring 0.48s ease-out infinite;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="success"] .moba-shockwave {
    border: 4px solid var(--moba-c-scene-success-wave);
    box-shadow: 0 0 32px var(--moba-c-scene-success-ring);
    animation: moba-success-burst 0.85s ease-out forwards;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="fail"] .moba-shockwave {
    border: 3px solid var(--moba-c-scene-fail-wave);
    animation: moba-success-burst 0.65s ease-out forwards;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark {
    position: absolute;
    left: 50%;
    top: 28%;
    width: 6px;
    height: 6px;
    border-radius: 999px;
    opacity: 0;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="process"] .moba-spark {
    background: var(--moba-c-scene-process-spark);
    box-shadow: 0 0 10px var(--moba-c-scene-process-spark-glow);
    animation: moba-spark-rise 0.75s ease-out infinite;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="success"] .moba-spark {
    background: var(--moba-c-scene-success-spark);
    box-shadow: 0 0 12px var(--moba-c-scene-success-ring);
    animation: moba-spark-rise 1.1s ease-out infinite;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="fail"] .moba-spark {
    background: var(--moba-c-scene-fail-spark);
    box-shadow: 0 0 10px var(--moba-c-scene-fail-spark-glow);
    animation: moba-spark-fall 0.8s ease-in forwards;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(3) { --sx: -46px; --sy: -68px; animation-delay: 0s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(4) { --sx: 48px; --sy: -64px; animation-delay: 0.14s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(5) { --sx: -24px; --sy: -86px; animation-delay: 0.28s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(6) { --sx: 26px; --sy: -82px; animation-delay: 0.42s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(7) { --sx: -62px; --sy: -40px; animation-delay: 0.2s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-spark:nth-child(8) { --sx: 60px; --sy: -44px; animation-delay: 0.35s; }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-result-banner {
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%) scale(0.8);
    z-index: 4;
    padding: 6px 16px;
    border-radius: 999px;
    font-size: clamp(12.5px, 2.7cqi, 15px);
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="process"] .moba-result-banner {
    opacity: 1;
    transform: translateX(-50%) scale(1);
    background: linear-gradient(135deg, var(--moba-c-banner-process-from), var(--moba-c-banner-process-to));
    border: 1px solid var(--moba-c-scene-process-badge-line);
    color: var(--moba-c-scene-badge-text);
    box-shadow: 0 0 18px var(--moba-c-scene-process-glow-55);
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="success"] .moba-result-banner {
    opacity: 1;
    background: linear-gradient(135deg, var(--moba-c-banner-success-from), var(--moba-c-banner-success-to));
    border: 1.5px solid var(--moba-c-scene-success-badge-line);
    color: var(--moba-c-scene-badge-text);
    box-shadow: 0 0 24px var(--moba-c-scene-success-badge-glow);
    animation: moba-badge-pop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage[data-moba-phase="fail"] .moba-result-banner {
    opacity: 1;
    background: linear-gradient(135deg, var(--moba-c-banner-fail-from), var(--moba-c-banner-fail-to));
    border: 1.5px solid var(--moba-c-scene-fail-badge-line);
    color: var(--moba-c-scene-badge-text);
    box-shadow: 0 0 22px var(--moba-c-scene-fail-badge-glow);
    animation: moba-badge-pop 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  @keyframes moba-rune-spin {
    0% { transform: scale(1) rotate(0deg); }
    50% { transform: scale(1.08) rotate(180deg); }
    100% { transform: scale(1) rotate(360deg); }
  }
  @keyframes moba-pulse-ring {
    0% { transform: scale(0.7); opacity: 0.95; }
    100% { transform: scale(1.9); opacity: 0; }
  }
  @keyframes moba-success-burst {
    0% { transform: scale(0.6); opacity: 1; }
    100% { transform: scale(2.8); opacity: 0; }
  }
  @keyframes moba-spark-rise {
    0% { transform: translate(0, 0) scale(1); opacity: 1; }
    100% { transform: translate(var(--sx, 20px), var(--sy, -70px)) scale(0.2); opacity: 0; }
  }
  @keyframes moba-spark-fall {
    0% { transform: translate(0, 0) scale(1); opacity: 1; }
    100% { transform: translate(var(--sx, 20px), 56px) scale(0.2); opacity: 0; }
  }
  @keyframes moba-anvil-shake {
    0%, 100% { transform: translate(0, 0); }
    20% { transform: translate(-2px, 2px); }
    40% { transform: translate(2px, -1px); }
    60% { transform: translate(-1px, 2px); }
    80% { transform: translate(2px, 1px); }
  }
  @keyframes moba-fail-shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-7px); }
    40% { transform: translateX(7px); }
    60% { transform: translateX(-5px); }
    80% { transform: translateX(4px); }
  }
  @keyframes moba-badge-pop {
    0% { transform: translateX(-50%) scale(0.55); opacity: 0; }
    70% { transform: translateX(-50%) scale(1.08); opacity: 1; }
    100% { transform: translateX(-50%) scale(1); opacity: 1; }
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-stage::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 30px 14px var(--moba-c-scene-shade-72);
    border-radius: inherit;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-center {
    position: absolute;
    left: 50%;
    top: 28%;
    transform: translate(-50%, -50%);
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    z-index: 3 !important;
    width: 60px !important;
    height: 60px !important;
    border-radius: 999px !important;
    background: var(--moba-c-scene-shade-72) !important;
    border: 2px dashed var(--moba-c-scene-slot-line) !important;
    box-shadow: 0 0 24px var(--moba-c-scene-slot-glow-40) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    backdrop-filter: var(--moba-t-win-blur-sm, none) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine:has(.item) {
    border-style: solid !important;
    border-color: var(--moba-c-scene-slot-line-filled) !important;
    box-shadow: 0 0 28px var(--moba-c-scene-slot-glow-58) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine:not(:has(.item))::before {
    content: "+";
    font-size: 26px;
    font-weight: 700;
    color: var(--moba-c-scene-slot-plus);
    pointer-events: none;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine .item {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    float: none !important;
    width: 36px !important;
    height: 36px !important;
    background: transparent !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine .item .icon {
    width: 36px !important;
    height: 36px !important;
    background-size: contain !important;
    background-position: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-bottom {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 6px 12px;
    border-radius: 12px;
    background: var(--moba-c-scene-shade-78);
    border: 1px solid var(--moba-c-scene-plate-line);
    backdrop-filter: var(--moba-t-win-blur-sm, none);
    max-width: 100%;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-forge-bottom:has(.item_to_refine_name:empty) {
    display: none;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .item_to_refine_name {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: auto !important;
    height: auto !important;
    font-size: clamp(13px, 2.6cqi, 15px) !important;
    font-weight: 700 !important;
    color: var(--moba-c-scene-name) !important;
    text-align: center !important;
    text-shadow: 0 1px 3px var(--moba-c-scene-name-shadow) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-refine-remove {
    display: none;
    min-width: 44px !important;
    min-height: 44px !important;
    padding: 0 14px !important;
    border-radius: 999px !important;
    background: var(--moba-c-scene-remove-bg) !important;
    border: 1px solid var(--moba-c-scene-remove-line) !important;
    color: var(--moba-c-scene-remove-text) !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .image-container:has(.item_to_refine .item) .moba-refine-remove {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .selected_materials {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    right: auto !important;
    width: 100% !important;
    height: auto !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 12px !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .selected_materials:has(.selected_mat:empty):has(.bsb_selected:empty) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .selected_mat,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_selected {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 38px !important;
    height: 38px !important;
    border-radius: 10px !important;
    background: var(--moba-c-well-78) !important;
    border: 1px solid var(--moba-c-line-36) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .selected_mat:empty,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .bsb_selected:empty {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .selected_materials .item {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    float: none !important;
    width: 26px !important;
    height: 26px !important;
    background: transparent !important;
    border: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_button {
    position: relative !important;
    bottom: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    min-height: 56px !important;
    padding: 6px 0 !important;
    flex-shrink: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_button[style*="display: none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_disabled ui-image,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .success_refine_cont_disabled ui-image,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .fail_refine_cont_disabled ui-image {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_disabled {
    position: absolute !important;
    inset: 0 !important;
    width: 100% !important;
    height: 100% !important;
    top: 0 !important;
    left: 0 !important;
    border-radius: 12px !important;
    background: var(--moba-c-disabled-bg-45) !important;
    border: 1px solid var(--moba-c-disabled-line-28) !important;
    opacity: var(--moba-t-disabled-opacity-60) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_enabled {
    position: absolute !important;
    inset: 0 !important;
    width: 100% !important;
    height: 100% !important;
    top: 0 !important;
    left: 0 !important;
    border-radius: 12px !important;
    background: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
    background-image: linear-gradient(135deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
    border: 1px solid var(--moba-c-accent-line-80) !important;
    box-shadow: 0 6px 18px var(--moba-c-primary-glow-35) !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_text {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    color: var(--moba-c-on-primary) !important;
    font-size: 14.5px !important;
    font-weight: 700 !important;
    text-align: center !important;
    text-shadow: 0 1px 2px var(--moba-c-text-shadow-50) !important;
    z-index: 2 !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_zeny {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    text-align: center !important;
    color: var(--moba-c-on-primary-zeny) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    z-index: 2 !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-refine-post-row {
    display: flex;
    gap: 10px;
    width: 100%;
    flex-shrink: 0;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-refine-post-row:has(.back_button[style*="display: none"]):has(.refine_cont[style*="display: none"]) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .back_button {
    position: relative !important;
    bottom: auto !important;
    left: auto !important;
    flex: 1 1 0 !important;
    width: auto !important;
    height: auto !important;
    min-height: 64px !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .back_success,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .back_fail {
    width: 100% !important;
    height: 100% !important;
    border-radius: 12px !important;
    background: linear-gradient(180deg, var(--moba-c-control-top-45), var(--moba-c-control-bottom-70)) !important;
    background-image: linear-gradient(180deg, var(--moba-c-control-top-45), var(--moba-c-control-bottom-70)) !important;
    border: 1px solid var(--moba-c-line-36) !important;
    color: var(--moba-c-text-strong) !important;
    font-size: 14px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .back_success[style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .back_fail[style*="display: none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_cont,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_cont.item {
    position: relative !important;
    bottom: auto !important;
    right: auto !important;
    left: auto !important;
    top: auto !important;
    flex: 1.4 1 0 !important;
    width: auto !important;
    height: auto !important;
    min-height: 64px !important;
    padding: 6px 4px !important;
    box-sizing: border-box !important;
    border-radius: 12px !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_cont[style*="display: none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_cont > ui-button {
    position: absolute !important;
    inset: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .success_refine_cont_enabled,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .fail_refine_cont_enabled {
    width: 100% !important;
    height: 100% !important;
    border-radius: 12px !important;
    background: linear-gradient(135deg, var(--moba-c-again-from), var(--moba-c-again-to)) !important;
    background-image: linear-gradient(135deg, var(--moba-c-again-from), var(--moba-c-again-to)) !important;
    border: 1px solid var(--moba-c-again-line) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .success_refine_cont_disabled,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .fail_refine_cont_disabled {
    width: 100% !important;
    height: 100% !important;
    border-radius: 12px !important;
    background: var(--moba-c-disabled-bg-45) !important;
    border: 1px solid var(--moba-c-disabled-line-28) !important;
    opacity: var(--moba-t-disabled-opacity-55) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_text_cont,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .chance_rate,
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_zeny_cont {
    position: relative !important;
    bottom: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    font-size: 11px !important;
    line-height: 1.2 !important;
    color: var(--moba-c-on-primary) !important;
    text-align: center !important;
    z-index: 2 !important;
    pointer-events: none !important;
  }
  /* The button art is hidden, so on Light the labels of a disabled button need their own ink. */
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_button:has(.refine_enabled[style*="display: none"]) :is(.refine_text, .refine_zeny),
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_cont:has(:is(.success_refine_cont_disabled, .fail_refine_cont_disabled)[style*="display: block"]) :is(.refine_text_cont, .chance_rate, .refine_zeny_cont) {
    color: var(--moba-c-on-disabled) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .refine_button:has(.refine_enabled[style*="display: none"]) .refine_zeny {
    color: var(--moba-c-on-disabled-zeny) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .moba-refine-bsb-note {
    display: none;
    text-align: center;
    color: var(--moba-c-blessing-text);
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine[data-moba-bsb="1"] .image-container:has(.refine_cont:not([style*="display: none"])) .moba-refine-bsb-note {
    display: block;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .footer {
    position: relative !important;
    bottom: auto !important;
    left: auto !important;
    width: 100% !important;
    height: auto !important;
    flex-shrink: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
    padding: 8px 12px !important;
    box-sizing: border-box !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .footer > ui-image {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .some_notifs {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: auto !important;
    flex: 1 1 auto !important;
    height: auto !important;
    min-height: 28px !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .some_notifs[style*="display: none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .notif {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    flex-shrink: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .info_msg {
    position: relative !important;
    top: auto !important;
    left: auto !important;
    width: auto !important;
    height: auto !important;
    font-size: 12px !important;
    line-height: 1.3 !important;
    color: var(--moba-c-text-dim) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .info_msg.red {
    color: var(--moba-c-danger-text-soft) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .info_msg.blue {
    color: var(--moba-c-text-highlight) !important;
  }
  :host([data-moba-win="1"][data-moba-split="refine"]) #Refine .cancel {
    position: relative !important;
    bottom: auto !important;
    right: auto !important;
    margin-left: auto !important;
    width: auto !important;
    min-width: 92px !important;
    height: 44px !important;
    padding: 0 16px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    line-height: 1 !important;
    background: linear-gradient(180deg, var(--moba-c-control-top-38), var(--moba-c-control-bottom-62)) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-34) !important;
    border-radius: 10px !important;
    color: var(--moba-c-control-text-strong) !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
  }
  ${REFINE_PHONE_CSS}
`;

// The client hides the item name and the Refine button while the server works.
function isRefineRunning(root) {
  const hidden = (sel) => root.querySelector(sel)?.style.display === "none";
  return Boolean(
    root.querySelector("#Refine .item_to_refine .item") &&
      hidden("#Refine .item_to_refine_name") &&
      hidden("#Refine .refine_button"),
  );
}

export function placeInRefine(comp, index) {
  const root = comp?.root;
  if (!root || isRefineRunning(root)) return;
  dropInventoryItem(root.querySelector("#Refine .item_to_refine"), index);
}

// Material counts read "owned/required".
function isUsableMaterial(overlay) {
  const [, owned, required] = overlay.querySelector(".mat_count")?.textContent.match(/(\d+)\s*\/\s*(\d+)/) || [];
  return Number(required) > 0 && Number(owned) >= Number(required);
}

/**
 * Picks the only usable material and keeps the client's memory of Blacksmith's
 * Blessing in step with what the window shows. The client remembers a Blessing
 * after it is unticked, after Back and on the next item; only removing the item
 * forgets it, so the mod removes and places the same item again.
 */
function createRefineAssistant(root, listen) {
  const $ = (sel) => root.querySelector(sel);
  let placed = null;
  let firstMaterial = null;
  let blessingRemembered = false;
  let materialToRestore = "";

  // The client copies the material into its own box on selection. Picked this
  // early, the icon may still be loading, so the copy would stay blank.
  const copyIconWhenLoaded = (source, tries) => {
    const copy = $("#Refine .selected_mat .icon");
    if (!copy || copy.style.backgroundImage) return;
    if (source.style.backgroundImage) copy.style.backgroundImage = source.style.backgroundImage;
    else if (tries > 0) setTimeout(() => copyIconWhenLoaded(source, tries - 1), 100);
  };
  const pick = (overlay) => {
    const icon = overlay?.querySelector(".icon");
    if (!icon) return;
    icon.click();
    copyIconWhenLoaded(icon, 30);
  };
  const selected = () => $("#Refine .mat_overlay.selected");
  const blessingShown = () => Boolean($("#Refine .bsb_overlay.selected"));

  const forgetBlessing = () => {
    const item = $("#Refine .item_to_refine .item");
    if (!item) return;
    blessingRemembered = false;
    materialToRestore = selected()?.querySelector(".item")?.getAttribute("data-index") || "";
    const index = Number(item.getAttribute("data-index"));
    item.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    dropInventoryItem($("#Refine .item_to_refine"), index);
  };

  // A new set of materials: first placement, another item, or Back.
  const onMaterials = () => {
    if (blessingRemembered && !blessingShown()) {
      forgetBlessing();
      return;
    }
    const restore = materialToRestore;
    materialToRestore = "";
    if (selected()) return;
    const enabled = $("#Refine .refine_enabled");
    if (enabled) enabled.style.display = "none";
    const usable = [...root.querySelectorAll("#Refine .mat_overlay")].filter(isUsableMaterial);
    const restored = usable.find((o) => o.querySelector(".item")?.getAttribute("data-index") === restore);
    pick(restored || (usable.length === 1 ? usable[0] : null));
  };

  for (const slot of root.querySelectorAll("#Refine .bsb_overlay")) {
    listen(slot, "click", (e) => {
      if (!e.target.closest(".icon")) return;
      if (slot.classList.contains("selected")) blessingRemembered = true;
      else if (blessingRemembered) forgetBlessing();
      $("#Refine").dataset.mobaBsb = blessingRemembered ? "1" : "0";
    });
  }

  return function settle() {
    const item = $("#Refine .item_to_refine .item");
    if (!item) {
      // Removing the item makes the client forget the Blessing.
      placed = null;
      blessingRemembered = false;
      // The client also leaves Refine looking ready with nothing to refine.
      const enabled = $("#Refine .refine_enabled");
      if (enabled && enabled.style.display !== "none") enabled.style.display = "none";
    } else if (item !== placed) {
      placed = item;
      // A tap on the result screen starts over with the new item.
      const back = $("#Refine .back_button");
      if (back && back.style.display !== "none" && !isRefineRunning(root)) back.click();
    }
    $("#Refine").dataset.mobaBsb = blessingRemembered ? "1" : "0";

    const material = $("#Refine .material_0 .item");
    if (item && material?.querySelector(".mat_count") && material !== firstMaterial) {
      firstMaterial = material;
      onMaterials();
    }
  };
}

export function attachRefineEnhancer(root, api, listen) {
  const titleRight = root.querySelector("#Refine .titlebar .right");
  const origClose = root.querySelector("#Refine .titlebar ui-button.close");
  if (titleRight && origClose && !titleRight.querySelector(".moba-close-btn")) {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "close moba-close-btn";
    closeBtn.setAttribute("aria-label", "Close");
    listen(closeBtn, "click", () => origClose.click());
    titleRight.appendChild(closeBtn);
  }

  const container = root.querySelector("#Refine .image-container");
  if (!container || container.dataset.mobaRefineInit === "1") return;
  container.dataset.mobaRefineInit = "1";

  const stage = document.createElement("div");
  stage.className = "moba-forge-stage";

  const vfx = document.createElement("div");
  vfx.className = "moba-forge-vfx";
  vfx.innerHTML =
    '<div class="moba-rune-ring"></div>' +
    '<div class="moba-shockwave"></div>' +
    '<div class="moba-spark"></div>' +
    '<div class="moba-spark"></div>' +
    '<div class="moba-spark"></div>' +
    '<div class="moba-spark"></div>' +
    '<div class="moba-spark"></div>' +
    '<div class="moba-spark"></div>';
  stage.appendChild(vfx);

  const resultBanner = document.createElement("div");
  resultBanner.className = "moba-result-banner";
  stage.appendChild(resultBanner);

  const stageCenter = document.createElement("div");
  stageCenter.className = "moba-forge-center";
  stage.appendChild(stageCenter);

  const stageBottom = document.createElement("div");
  stageBottom.className = "moba-forge-bottom";
  stage.appendChild(stageBottom);

  const selectedMats = container.querySelector(".selected_materials");
  const itemSlot = container.querySelector(".item_to_refine");
  const itemName = container.querySelector(".item_to_refine_name");
  if (itemSlot) {
    container.insertBefore(stage, itemSlot);
    stageCenter.appendChild(itemSlot);
    listen(stage, "dragover", (e) => {
      if (e.target === itemSlot || itemSlot.contains(e.target)) return;
      e.preventDefault();
    });
    listen(stage, "drop", (e) => {
      if (e.target === itemSlot || itemSlot.contains(e.target)) return;
      e.preventDefault();
      const payload = e.dataTransfer?.getData?.("Text") || (window._OBJ_DRAG_ ? JSON.stringify(window._OBJ_DRAG_) : "");
      if (!payload) return;
      const dropEv = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(dropEv, "dataTransfer", {
        value: { getData: () => payload },
      });
      itemSlot.dispatchEvent(dropEv);
    });
    if (root.host) {
      listen(root.host, "dragover", (e) => e.preventDefault());
      listen(root.host, "drop", (e) => {
        if (e.composedPath().includes(itemSlot)) return;
        e.preventDefault();
        const payload = e.dataTransfer?.getData?.("Text") || (window._OBJ_DRAG_ ? JSON.stringify(window._OBJ_DRAG_) : "");
        if (!payload) return;
        const dropEv = new Event("drop", { bubbles: true, cancelable: true });
        Object.defineProperty(dropEv, "dataTransfer", {
          value: { getData: () => payload },
        });
        itemSlot.dispatchEvent(dropEv);
      });
    }
  }
  if (itemName) {
    stageBottom.appendChild(itemName);
  }

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "moba-refine-remove";
  removeBtn.textContent = "Remove Item";
  listen(removeBtn, "click", () => {
    const placed = itemSlot?.querySelector(".item");
    if (placed) {
      placed.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    }
  });
  stageBottom.appendChild(removeBtn);

  if (selectedMats) {
    stage.insertAdjacentElement("afterend", selectedMats);
  }

  const backBtn = container.querySelector(".back_button");
  const contBtn = container.querySelector(".refine_cont");
  if (backBtn && contBtn) {
    const postRow = document.createElement("div");
    postRow.className = "moba-refine-post-row";
    container.insertBefore(postRow, backBtn);
    postRow.appendChild(backBtn);
    postRow.appendChild(contBtn);

    const bsbNote = document.createElement("div");
    bsbNote.className = "moba-refine-bsb-note";
    bsbNote.textContent = "Blacksmith's Blessing will be used";
    container.insertBefore(bsbNote, postRow);
  }

  const cancelBtn = root.querySelector("#Refine .cancel");
  if (cancelBtn && !cancelBtn.textContent.trim()) {
    cancelBtn.textContent = "Cancel";
  }

  for (const slot of root.querySelectorAll("#Refine .mat_overlay, #Refine .bsb_overlay")) {
    listen(slot, "click", (e) => {
      if (e.target.closest(".icon")) return;
      slot.querySelector(".icon")?.click();
    });
  }

  const settle = createRefineAssistant(root, listen);
  let lastPhase = "";
  const syncStagePhase = () => {
    const refineBtn = container.querySelector(".refine_button");
    const contEl = container.querySelector(".refine_cont");
    const backSuccess = container.querySelector(".back_success");
    const backFail = container.querySelector(".back_fail");
    const isContVisible = contEl && contEl.style.display !== "none";

    let nextPhase = "";
    if (isContVisible && backSuccess && backSuccess.style.display !== "none") {
      nextPhase = "success";
    } else if (isContVisible && backFail && backFail.style.display !== "none") {
      nextPhase = "fail";
    } else if (refineBtn && refineBtn.style.display === "none" && itemSlot?.querySelector(".item")) {
      nextPhase = "process";
    }

    if (nextPhase === lastPhase) return;
    lastPhase = nextPhase;

    if (nextPhase) {
      stage.setAttribute("data-moba-phase", nextPhase);
      resultBanner.textContent =
        nextPhase === "success"
          ? "✦ Upgrade Success!"
          : nextPhase === "fail"
            ? "✕ Upgrade Failed"
            : "⚒ Forging...";
    } else {
      stage.removeAttribute("data-moba-phase");
      resultBanner.textContent = "";
    }
  };
  const sync = () => {
    settle();
    syncStagePhase();
  };
  sync();
  const obs = new MutationObserver(sync);
  obs.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  api.cleanup(() => obs.disconnect());
}
