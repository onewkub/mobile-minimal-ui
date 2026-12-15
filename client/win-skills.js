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
