import { phoneOnly } from "./phone-layout.js";

// A phone is 370px high or less: the Window takes the whole view, its chrome shrinks, and the Skill
// Detail Bar puts its actions right under the skill so they stay visible after a node is selected.
const SKILL_TREE_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="skill"]) {
    top: calc(var(--ro-view-top, 0px) + 4px) !important;
    width: min(960px, calc(var(--ro-view-width, 100vw) - 12px)) !important;
    height: calc(var(--ro-view-height, 100dvh) - 8px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList {
    height: 100% !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="list"] .content,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="list"] .tabs-mini {
    min-height: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar {
    min-height: 30px !important;
    height: 30px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .close {
    width: 24px !important;
    height: 24px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-skill-mode-btn {
    height: 24px !important;
    padding: 0 10px !important;
    margin-right: 6px !important;
    font-size: 11.5px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-skill-tree-shell {
    gap: 4px !important;
    padding: 4px 8px 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-tab {
    height: 28px !important;
    padding: 0 12px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-workspace {
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail {
    width: 236px !important;
    gap: 6px !important;
    padding: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-head {
    order: -2 !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-icon {
    width: 34px !important;
    height: 34px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-name {
    font-size: 13px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-sub {
    margin-top: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-actions {
    order: -1 !important;
    gap: 5px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn {
    height: 32px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-desc {
    flex: 0 0 auto !important;
    padding: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tabs-mini {
    gap: 4px !important;
    padding: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-label-mini {
    min-width: 76px !important;
    height: 30px !important;
    padding: 0 12px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-content-mini {
    top: 38px !important;
    padding: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill {
    min-height: 48px !important;
    padding: 4px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .icon,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .icon {
    width: 34px !important;
    height: 34px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar .moba-quick-slot {
    min-height: 32px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .footer {
    min-height: 32px !important;
    padding: 3px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.reset,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.apply {
    height: 28px !important;
  }
`);

export const SKILL_TREE_CSS = `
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
    width: auto !important;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    margin-left: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right > :not(.moba-skill-mode-btn):not(.close) {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right::before,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar::before,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .left::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .close::before,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right > :not(.moba-skill-mode-btn):not(.close)::before,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar .right > :not(.moba-skill-mode-btn):not(.close)::after {
    display: none !important;
    content: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .view_skill_info,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .titlebar label,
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
    background: var(--moba-c-fill-08) !important;
    background-color: var(--moba-c-fill-08) !important;
    background-image: none !important;
    border: 1px solid var(--moba-c-line-28) !important;
    border-radius: 10px !important;
    color: var(--moba-c-text-soft) !important;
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
    background: var(--moba-c-accent-26) !important;
    border-color: var(--moba-c-accent-line-75) !important;
    color: var(--moba-c-text-selected) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-content-mini {
    display: none !important;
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
    background: var(--moba-c-tree-bg-42) !important;
    border: 1px solid var(--moba-c-line-16) !important;
    border-radius: 12px !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .tab-switch-mini:checked + label + .tab-content-mini {
    display: block !important;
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
    background: linear-gradient(165deg, var(--moba-c-item-top-52), var(--moba-c-item-bottom-72)) !important;
    border: 1px solid var(--moba-c-line-24) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.ro-mobile-selected,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill.ro-mobile-selected {
    background: var(--moba-c-accent-22) !important;
    border-color: var(--moba-c-accent-line-85) !important;
    outline: 2px solid var(--moba-c-accent) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.ro-mobile-selected .selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.selected .selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill td.selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill td.selectable {
    background: transparent !important;
    background-color: transparent !important;
    color: var(--moba-c-text-strong) !important;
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
    background: var(--moba-c-icon-bg-72) !important;
    border: 1px solid var(--moba-c-line-24) !important;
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
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer {
    flex-shrink: 0 !important;
    width: auto !important;
    min-width: 34px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    margin-left: 6px !important;
    padding: 0 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer ui-button.levelup,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer .btn.levelup {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer .moba-list-lvup,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer button,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer ui-button,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer .increase,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer .levelup,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer button,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer ui-button,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer .increase,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer .levelup {
    width: 34px !important;
    min-width: 34px !important;
    max-width: 34px !important;
    height: 32px !important;
    padding: 0 !important;
    margin: 0 !important;
    border-radius: 8px !important;
    border: 1px solid var(--moba-c-accent-75) !important;
    background: linear-gradient(180deg, var(--moba-c-primary-fill-36), var(--moba-c-primary-deep-28)) !important;
    background-image: linear-gradient(180deg, var(--moba-c-primary-fill-36), var(--moba-c-primary-deep-28)) !important;
    color: var(--moba-c-control-text) !important;
    font-size: 15px !important;
    font-weight: 800 !important;
    line-height: 1 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    box-shadow: 0 2px 6px var(--moba-c-lift-40) !important;
    position: relative !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer .btn.levelup:empty::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer button:empty::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer .btn.levelup:empty::after,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer button:empty::after {
    content: "+" !important;
    font-size: 18px !important;
    font-weight: 800 !important;
    line-height: 1 !important;
    color: var(--moba-c-control-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer button:disabled,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer button:disabled {
    opacity: 0.38 !important;
    cursor: default !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer [style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .levelupcontainer [style*="display:none"],
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer [style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .levelupcontainer [style*="display:none"] {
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
    color: var(--moba-c-text-label) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content td.type,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content td.type {
    flex-shrink: 0 !important;
    margin-left: auto !important;
    font-size: 11.5px !important;
    color: var(--moba-c-text-dim) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .footer {
    flex-shrink: 0 !important;
    height: auto !important;
    min-height: 38px !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 6px 14px !important;
    font-weight: 700 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .text,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .footer .text {
    padding: 0 !important;
    margin: 0 !important;
    margin-right: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.reset,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.apply {
    position: static !important;
    inset: auto !important;
    margin: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    height: 32px !important;
    min-width: 68px !important;
    padding: 0 14px !important;
    border-radius: 8px !important;
    border: 1px solid var(--moba-c-line-35) !important;
    background: var(--moba-c-button-bg-slate) !important;
    background-image: none !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.apply {
    background: var(--moba-c-success-fill-28) !important;
    border-color: var(--moba-c-success-line-75) !important;
    color: var(--moba-c-success-button-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.reset:empty::after {
    content: "Reset" !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.apply:empty::after {
    content: "Apply" !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn[style*="display: none"],
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn[style*="display:none"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar {
    flex-shrink: 0 !important;
    align-items: center !important;
    gap: 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar button[data-moba-qs-item="1"] {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar .moba-quick-slot {
    margin-left: auto !important;
    min-height: 39px !important;
    padding: 0 14px !important;
    border-radius: 9px !important;
    font-weight: 600 !important;
    background: linear-gradient(180deg, var(--moba-c-accent-24), var(--moba-c-accent-deep-24)) !important;
    border: 1px solid var(--moba-c-accent-line-52) !important;
    color: var(--moba-c-control-text) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar output {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-desc {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
    padding: 10px !important;
    border-radius: 10px !important;
    background: var(--moba-c-tree-bg-56) !important;
    border: 1px solid var(--moba-c-line-16) !important;
    overflow-y: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-title {
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    color: var(--moba-c-text-accent) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-reqs {
    display: flex !important;
    flex-direction: column !important;
    gap: 3px !important;
    font-size: 11.5px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-req.is-met {
    color: var(--moba-c-text-met) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-req.is-unmet {
    color: var(--moba-c-text-unmet) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-body {
    margin-top: 4px !important;
    font-size: 12px !important;
    line-height: 1.45 !important;
    color: var(--moba-c-text-dim) !important;
    white-space: pre-wrap !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-hint {
    margin-top: 4px !important;
    font-size: 11.5px !important;
    color: var(--moba-c-text-muted) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="tree"] ~ .ro-mobile-toolbar,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="tree"] .ro-mobile-toolbar {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="list"] .moba-skill-tree-shell {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="list"] .content {
    min-height: clamp(320px, 52dvh, 520px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="list"] .tabs-mini {
    min-height: clamp(300px, 48dvh, 500px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2[data-moba-skill-view="tree"] .content {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .contentbig {
    position: absolute !important;
    inset: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
    z-index: -1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-skill-mode-btn {
    height: 28px !important;
    padding: 0 12px !important;
    margin-right: 8px !important;
    border-radius: 999px !important;
    border: 1px solid var(--moba-c-accent-line-55) !important;
    background: var(--moba-c-accent-18) !important;
    color: var(--moba-c-control-text) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-skill-tree-shell {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    padding: 6px 10px 8px !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-tabs {
    flex-shrink: 0 !important;
    display: flex !important;
    flex-wrap: nowrap !important;
    gap: 6px !important;
    overflow-x: auto !important;
    padding-bottom: 2px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-tab {
    flex-shrink: 0 !important;
    height: 36px !important;
    padding: 0 14px !important;
    border-radius: 10px !important;
    border: 1px solid var(--moba-c-line-25) !important;
    background: var(--moba-c-fill-06) !important;
    color: var(--moba-c-text-dim) !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-tab.is-active {
    background: var(--moba-c-accent-24) !important;
    border-color: var(--moba-c-accent-line-80) !important;
    color: var(--moba-c-text-selected) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-workspace {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: row !important;
    gap: 10px !important;
    overflow: hidden !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-canvas-scroll {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    min-height: 0 !important;
    overflow: auto !important;
    -webkit-overflow-scrolling: touch !important;
    touch-action: pan-x pan-y !important;
    background: var(--moba-c-tree-bg-46) !important;
    border: 1px solid var(--moba-c-line-16) !important;
    border-radius: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-canvas {
    position: relative !important;
    margin: 0 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edges {
    position: absolute !important;
    inset: 0 !important;
    pointer-events: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge {
    fill: none !important;
    stroke-width: 2.5px !important;
    stroke-linecap: round !important;
    stroke-linejoin: round !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge.is-locked {
    stroke: var(--moba-c-edge-locked) !important;
    stroke-dasharray: 4 4 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge.is-met {
    stroke: var(--moba-c-accent-72) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge.is-highlighted {
    stroke: var(--moba-c-edge-path) !important;
    stroke-width: 3.5px !important;
    stroke-dasharray: none !important;
    filter: drop-shadow(0 0 6px var(--moba-c-edge-path-glow)) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-nodes {
    position: relative !important;
    width: 100% !important;
    height: 100% !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node {
    position: absolute !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 4px !important;
    border-radius: 12px !important;
    background: var(--moba-t-node-learned-fill) !important;
    border: 1.5px solid var(--moba-c-line-32) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: transform 0.1s ease, border-color 0.15s ease, box-shadow 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-locked {
    opacity: var(--moba-t-node-locked-opacity) !important;
    filter: grayscale(0.75) !important;
    border-style: dashed !important;
    border-color: var(--moba-c-node-locked-line) !important;
    background: var(--moba-t-node-locked-fill) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-unlockable {
    border-color: var(--moba-c-node-unlockable-line) !important;
    background: var(--moba-t-node-unlockable-fill) !important;
    box-shadow: 0 0 12px var(--moba-c-accent-32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-learned {
    border-color: var(--moba-c-node-learned-line) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-maxed {
    border-color: var(--moba-c-node-maxed-line) !important;
    background: var(--moba-t-node-maxed-fill) !important;
    box-shadow: 0 0 10px var(--moba-c-node-maxed-glow) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-selected {
    outline: 2.5px solid var(--moba-c-select-outline) !important;
    transform: scale(1.05) !important;
    z-index: 3 !important;
    opacity: 1 !important;
    filter: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node-icon {
    width: 32px !important;
    height: 32px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    background-size: contain !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node-icon img {
    width: 28px !important;
    height: 28px !important;
    image-rendering: pixelated !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node-lvl {
    margin-top: 2px !important;
    padding: 1px 6px !important;
    border-radius: 999px !important;
    background: var(--moba-c-badge-bg-82) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    line-height: 1.25 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-maxed .moba-st-node-lvl {
    color: var(--moba-c-text-maxed) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node-lock {
    position: absolute !important;
    top: 2px !important;
    right: 3px !important;
    font-size: 10px !important;
    line-height: 1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail {
    width: 268px !important;
    flex-shrink: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 10px !important;
    padding: 12px !important;
    border-radius: 12px !important;
    background: var(--moba-c-detail-bg) !important;
    border: 1px solid var(--moba-c-line-22) !important;
    box-sizing: border-box !important;
    overflow-y: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-empty {
    margin: auto 0 !important;
    text-align: center !important;
    color: var(--moba-c-text-muted) !important;
    font-size: 12.5px !important;
    line-height: 1.45 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-head {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-icon {
    width: 42px !important;
    height: 42px !important;
    flex-shrink: 0 !important;
    border-radius: 10px !important;
    background: var(--moba-c-skill-icon-bg-85) !important;
    border: 1px solid var(--moba-c-line-28) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    background-size: 28px 28px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-icon img {
    width: 30px !important;
    height: 30px !important;
    image-rendering: pixelated !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-meta {
    min-width: 0 !important;
    flex: 1 1 auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-name {
    font-size: 14px !important;
    font-weight: 700 !important;
    color: var(--moba-c-text-strong) !important;
    line-height: 1.25 !important;
    word-break: break-word !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-sub {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: 6px !important;
    margin-top: 4px !important;
    font-size: 11.5px !important;
    color: var(--moba-c-text-label) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill {
    padding: 1px 6px !important;
    border-radius: 6px !important;
    font-size: 10px !important;
    font-weight: 700 !important;
    background: var(--moba-c-state-pill-bg) !important;
    color: var(--moba-c-text-dim) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill.is-unlockable {
    background: var(--moba-c-accent-25) !important;
    color: var(--moba-c-text-accent) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill.is-maxed {
    background: var(--moba-c-maxed-fill-22) !important;
    color: var(--moba-c-text-maxed) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-prereqs {
    display: flex !important;
    flex-direction: column !important;
    gap: 5px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-prereq-chip {
    text-align: left !important;
    padding: 6px 9px !important;
    border-radius: 8px !important;
    border: 1px solid var(--moba-c-warning-line-45) !important;
    background: var(--moba-c-warning-fill-12) !important;
    color: var(--moba-c-text-unmet) !important;
    font-size: 11.5px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-actions {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 7px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn {
    height: 38px !important;
    border-radius: 9px !important;
    border: 1px solid var(--moba-c-line-30) !important;
    background: var(--moba-c-button-bg-slate) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn.is-primary {
    background: var(--moba-c-primary-fill-32) !important;
    border-color: var(--moba-c-accent-80) !important;
    color: var(--moba-c-on-primary) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn.is-active {
    background: var(--moba-c-accent-25) !important;
    border-color: var(--moba-c-accent) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn:disabled {
    opacity: var(--moba-t-button-disabled-opacity) !important;
    cursor: default !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn:disabled {
    color: var(--moba-c-button-disabled-text) !important;
    border-color: var(--moba-c-button-disabled-line) !important;
    background-image: var(--moba-t-disabled-cover, none) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn.is-primary:disabled {
    color: var(--moba-c-primary-disabled-text) !important;
    border-color: var(--moba-c-primary-disabled-line) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-footer-actions {
    margin-left: auto !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-footer-btn {
    height: 32px !important;
    padding: 0 14px !important;
    border-radius: 8px !important;
    border: 1px solid var(--moba-c-line-35) !important;
    background: var(--moba-c-button-bg-slate) !important;
    color: var(--moba-c-text-soft) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-footer-btn.moba-st-apply {
    background: var(--moba-c-success-fill-28) !important;
    border-color: var(--moba-c-success-line-75) !important;
    color: var(--moba-c-success-button-text) !important;
  }
  @media (max-width: 739px), (orientation: portrait) {
    :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-workspace {
      flex-direction: column !important;
    }
    :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail {
      width: 100% !important;
      max-height: 44% !important;
      padding: 10px !important;
      gap: 8px !important;
    }
    :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-actions {
      grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    }
  }
` + SKILL_TREE_PHONE_CSS;
