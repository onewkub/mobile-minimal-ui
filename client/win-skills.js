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
    background: rgba(8, 13, 25, 0.42) !important;
    border: 1px solid rgba(148, 197, 255, 0.16) !important;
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
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.ro-mobile-selected .selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill.selected .selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .content .skill td.selectable,
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillList .content .skill td.selectable {
    background: transparent !important;
    background-color: transparent !important;
    color: #f8fafc !important;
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
    border: 1px solid rgba(56, 189, 248, 0.75) !important;
    background: linear-gradient(180deg, rgba(14, 165, 233, 0.36), rgba(2, 132, 199, 0.28)) !important;
    background-image: linear-gradient(180deg, rgba(14, 165, 233, 0.36), rgba(2, 132, 199, 0.28)) !important;
    color: #e0f2fe !important;
    font-size: 15px !important;
    font-weight: 800 !important;
    line-height: 1 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    box-shadow: 0 2px 6px rgba(2, 6, 23, 0.4) !important;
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
    color: #e0f2fe !important;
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
    border: 1px solid rgba(148, 197, 255, 0.35) !important;
    background: rgba(30, 41, 59, 0.85) !important;
    background-image: none !important;
    color: #e2e8f0 !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) #SkillListV2 .footer .btn.apply {
    background: rgba(16, 185, 129, 0.28) !important;
    border-color: rgba(52, 211, 153, 0.75) !important;
    color: #d1fae5 !important;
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
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar[data-moba-qs-open="1"] button[data-moba-qs-item="1"] {
    display: inline-flex !important;
    background: linear-gradient(170deg, rgba(20, 29, 48, 0.96), rgba(10, 15, 26, 0.98)) !important;
    border: 1px solid rgba(148, 197, 255, 0.5) !important;
    padding: 0 10px !important;
    font-size: 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar .moba-qs-toggle {
    margin-left: auto !important;
    background: linear-gradient(180deg, rgba(56, 189, 248, 0.24), rgba(14, 116, 144, 0.24)) !important;
    border: 1px solid rgba(125, 211, 252, 0.52) !important;
    color: #e0f2fe !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .ro-mobile-toolbar output {
    display: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-orb-notice {
    padding: 6px 10px !important;
    border-radius: 8px !important;
    background: rgba(16, 185, 129, 0.18) !important;
    border: 1px solid rgba(52, 211, 153, 0.5) !important;
    color: #a7f3d0 !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    text-align: center !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-desc {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
    padding: 10px !important;
    border-radius: 10px !important;
    background: rgba(8, 13, 25, 0.56) !important;
    border: 1px solid rgba(148, 197, 255, 0.16) !important;
    overflow-y: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-title {
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    color: #7dd3fc !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-reqs {
    display: flex !important;
    flex-direction: column !important;
    gap: 3px !important;
    font-size: 11.5px !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-req.is-met {
    color: #86efac !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-req.is-unmet {
    color: #fde68a !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-body {
    margin-top: 4px !important;
    font-size: 12px !important;
    line-height: 1.45 !important;
    color: #cbd5e1 !important;
    white-space: pre-wrap !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-desc-hint {
    margin-top: 4px !important;
    font-size: 11.5px !important;
    color: #94a3b8 !important;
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
    border: 1px solid rgba(125, 211, 252, 0.55) !important;
    background: rgba(56, 189, 248, 0.18) !important;
    color: #e0f2fe !important;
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
    border: 1px solid rgba(148, 197, 255, 0.25) !important;
    background: rgba(255, 255, 255, 0.06) !important;
    color: #cbd5e1 !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-tab.is-active {
    background: rgba(56, 189, 248, 0.24) !important;
    border-color: rgba(125, 211, 252, 0.8) !important;
    color: #ffffff !important;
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
    background: rgba(8, 13, 25, 0.46) !important;
    border: 1px solid rgba(148, 197, 255, 0.16) !important;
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
    stroke: rgba(148, 163, 184, 0.35) !important;
    stroke-dasharray: 4 4 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge.is-met {
    stroke: rgba(56, 189, 248, 0.72) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-edge.is-highlighted {
    stroke: #fbbf24 !important;
    stroke-width: 3.5px !important;
    stroke-dasharray: none !important;
    filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.65)) !important;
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
    background: linear-gradient(165deg, rgba(30, 46, 76, 0.8), rgba(15, 23, 42, 0.92)) !important;
    border: 1.5px solid rgba(148, 197, 255, 0.32) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: transform 0.1s ease, border-color 0.15s ease, box-shadow 0.15s ease !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-locked {
    opacity: 0.56 !important;
    filter: grayscale(0.75) !important;
    border-style: dashed !important;
    border-color: rgba(148, 163, 184, 0.4) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-unlockable {
    border-color: rgba(56, 189, 248, 0.9) !important;
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.32) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-learned {
    border-color: rgba(148, 197, 255, 0.65) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-maxed {
    border-color: rgba(251, 191, 36, 0.9) !important;
    box-shadow: 0 0 10px rgba(251, 191, 36, 0.25) !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-selected {
    outline: 2.5px solid #ffffff !important;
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
    background: rgba(2, 6, 23, 0.82) !important;
    color: #e2e8f0 !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    line-height: 1.25 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-node.is-maxed .moba-st-node-lvl {
    color: #fde68a !important;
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
    background: rgba(15, 23, 42, 0.82) !important;
    border: 1px solid rgba(148, 197, 255, 0.22) !important;
    box-sizing: border-box !important;
    overflow-y: auto !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-detail-empty {
    margin: auto 0 !important;
    text-align: center !important;
    color: #94a3b8 !important;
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
    background: rgba(10, 15, 28, 0.85) !important;
    border: 1px solid rgba(148, 197, 255, 0.28) !important;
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
    color: #f8fafc !important;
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
    color: #93c5fd !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill {
    padding: 1px 6px !important;
    border-radius: 6px !important;
    font-size: 10px !important;
    font-weight: 700 !important;
    background: rgba(148, 163, 184, 0.2) !important;
    color: #cbd5e1 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill.is-unlockable {
    background: rgba(56, 189, 248, 0.25) !important;
    color: #7dd3fc !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-state-pill.is-maxed {
    background: rgba(251, 191, 36, 0.22) !important;
    color: #fde68a !important;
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
    border: 1px solid rgba(251, 191, 36, 0.45) !important;
    background: rgba(251, 191, 36, 0.12) !important;
    color: #fde68a !important;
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
    border: 1px solid rgba(148, 197, 255, 0.3) !important;
    background: rgba(30, 41, 59, 0.85) !important;
    color: #e2e8f0 !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn.is-primary {
    background: rgba(14, 165, 233, 0.32) !important;
    border-color: rgba(56, 189, 248, 0.8) !important;
    color: #ffffff !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn.is-active {
    background: rgba(56, 189, 248, 0.25) !important;
    border-color: #38bdf8 !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-btn:disabled {
    opacity: 0.4 !important;
    cursor: default !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-orb-picker {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: 6px !important;
    padding: 8px !important;
    border-radius: 9px !important;
    background: rgba(2, 6, 23, 0.55) !important;
    border: 1px solid rgba(56, 189, 248, 0.35) !important;
    font-size: 11.5px !important;
    color: #bae6fd !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-orb-btn {
    height: 32px !important;
    min-width: 42px !important;
    border-radius: 8px !important;
    border: 1px solid rgba(125, 211, 252, 0.65) !important;
    background: rgba(56, 189, 248, 0.22) !important;
    color: #ffffff !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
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
    border: 1px solid rgba(148, 197, 255, 0.35) !important;
    background: rgba(30, 41, 59, 0.85) !important;
    color: #e2e8f0 !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
  }
  :host([data-moba-win="1"][data-moba-split="skill"]) .moba-st-footer-btn.moba-st-apply {
    background: rgba(16, 185, 129, 0.28) !important;
    border-color: rgba(52, 211, 153, 0.75) !important;
    color: #d1fae5 !important;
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
`;
