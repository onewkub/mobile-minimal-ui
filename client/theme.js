// Dark Fantasy Glass base theme for native roBrowser windows

export const WIN_RE =
  /^(WinLogin|CharSelect|CharCreate|Inventory|Equipment|WinStats|SkillList|Quest(?!Window)|QuestHelper|NpcStore|VendingShop|Storage|CashShop|NpcBox|NpcMenu|Escape|GraphicsOption|SoundOption|ShortCutOption|WinPopup|WinPrompt|WinMSG|WinError|InputBox|SkillDescription|ItemInfo|ItemSelection|ItemCompare|PartyFriends|Refine|WorldMap|Guild(?:Companion)?|Achievement|ChatRoom(?:Create)?)/i;

export const MODAL_RE =
  /^Win(Popup|Prompt|MSG|Error|Wait)|^InputBox|^Escape|^ItemInfo|^ItemCompare/i;

export const COLOR_FIX_RE =
  /^(NpcBox|NpcMenu|Quest(?!Window)|QuestHelper|SkillDescription|ItemInfo|ItemCompare)/i;

export const HOLD_INFO_RE =
  /^(Inventory|Equipment|Storage|NpcStore|VendingShop|SkillList|CashShop)/i;

export function buildDarkSurfaceCss(icons) {
  return `
    :host([data-moba-win="1"]) {
      top: calc(var(--ro-view-top, 0px) + clamp(54px, 11dvh, 112px)) !important;
      max-height: calc(var(--ro-view-height, 100dvh) - clamp(64px, 13dvh, 128px)) !important;
      border-radius: clamp(12px, 1.6vmin, 18px) !important;
      box-shadow: 0 22px 55px rgba(4, 8, 18, 0.78), 0 0 24px rgba(56, 189, 248, 0.12) !important;
      color: #f1f5f9 !important;
      touch-action: pan-x pan-y !important;
      overscroll-behavior: contain !important;
    }
    :host([data-moba-win="1"]) :is(.content, .middle, .panel, .scroll-host, .description, .quest-right-panel, .list, .container) {
      touch-action: pan-x pan-y !important;
      overscroll-behavior: contain !important;
      -webkit-overflow-scrolling: touch !important;
    }
    :host([data-moba-win="1"]) #win_popup,
    :host([data-moba-win="1"]) #win_msg,
    :host([data-moba-win="1"]) #win_prompt,
    :host([data-moba-win="1"]) #inputbox,
    :host([data-moba-win="1"]) #inputbox .border,
    :host([data-moba-win="1"]) #Storage,
    :host([data-moba-win="1"]) #CashShop,
    :host([data-moba-win="1"]) #NpcStore > div,
    :host([data-moba-win="1"]) #Escape,
    :host([data-moba-win="1"]) #WinLogin,
    :host([data-moba-win="1"]) #CharSelectV4,
    :host([data-moba-win="1"]) #charcreate_v4,
    :host([data-moba-win="1"]) #InventoryV3,
    :host([data-moba-win="1"]) #EquipmentV4,
    :host([data-moba-win="1"]) #WinStats,
    :host([data-moba-win="1"]) #SkillList,
    :host([data-moba-win="1"]) #SkillListV2,
    :host([data-moba-win="1"]) #Quest,
    :host([data-moba-win="1"]) #QuestInfo,
    :host([data-moba-win="1"]) #NpcBox,
    :host([data-moba-win="1"]) #NpcMenu,
    :host([data-moba-win="1"]) #SkillDescription,
    :host([data-moba-win="1"]) #ItemInfo,
    :host([data-moba-win="1"]) .ItemInfo,
    :host([data-moba-win="1"]) #ItemCompare,
    :host([data-moba-win="1"]) .ItemCompare,
    :host([data-moba-win="1"]) #PartyFriends,
    :host([data-moba-win="1"]) #Guild,
    :host([data-moba-win="1"]) #GuildCompanion,
    :host([data-moba-win="1"]) #ChatRoomCreate,
    :host([data-moba-win="1"]) #ChatRoom,
    :host([data-moba-win="1"]) #Refine,
    :host([data-moba-win="1"]) #WorldMap {
      background:
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12), transparent 55%),
        linear-gradient(170deg, rgba(20, 29, 48, 0.94), rgba(10, 14, 24, 0.96)) !important;
      background-color: rgba(12, 18, 32, 0.95) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.34) !important;
      border-radius: 16px !important;
      color: #f1f5f9 !important;
      backdrop-filter: blur(16px) !important;
      box-shadow:
        inset 0 1px 0 rgba(224, 242, 254, 0.25),
        inset 0 0 0 1px rgba(15, 23, 42, 0.7) !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab-manager,
    :host([data-moba-win="1"]) #EquipmentV4 .tabs {
      background: rgba(12, 18, 32, 0.85) !important;
      background-image: none !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.22) !important;
      display: flex !important;
      gap: 4px !important;
      padding: 6px !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a {
      background: rgba(255, 255, 255, 0.08) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.25) !important;
      border-radius: 8px !important;
      color: #e2e8f0 !important;
      text-decoration: none !important;
      text-align: center !important;
      font-weight: 600 !important;
    }
    :host([data-moba-win="1"]) #EquipmentV4 .tab.selected a,
    :host([data-moba-win="1"]) #EquipmentV4 .tab.active a,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a.selected,
    :host([data-moba-win="1"]) #EquipmentV4 .tab a.active {
      background: linear-gradient(180deg, rgba(56, 189, 248, 0.34), rgba(14, 116, 144, 0.28)) !important;
      border-color: rgba(125, 211, 252, 0.78) !important;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(224, 242, 254, 0.35) !important;
      color: #ffffff !important;
    }
    :host([data-moba-win="1"]) .titlebar,
    :host([data-moba-win="1"]) .footer,
    :host([data-moba-win="1"]) #NpcStore .titlebar,
    :host([data-moba-win="1"]) #NpcStore .footer,
    :host([data-moba-win="1"]) #Storage .titlebar,
    :host([data-moba-win="1"]) #Storage .footer,
    :host([data-moba-win="1"]) #Quest .titlebar,
    :host([data-moba-win="1"]) #Quest .quest-top-panel,
    :host([data-moba-win="1"]) #Quest .quest-bottom-panel,
    :host([data-moba-win="1"]) #WinStats .titlebar,
    :host([data-moba-win="1"]) #WinStats .footer,
    :host([data-moba-win="1"]) .ro-mobile-toolbar,
    :host([data-moba-win="1"]) #CharSelectV4 .btns,
    :host([data-moba-win="1"]) .panel-header {
      box-sizing: border-box !important;
      background: linear-gradient(90deg, rgba(30, 48, 82, 0.72), rgba(19, 30, 52, 0.82)) !important;
      background-color: rgba(24, 38, 64, 0.78) !important;
      background-image: none !important;
      border-bottom: 1px solid rgba(148, 197, 255, 0.24) !important;
      border-top: 1px solid rgba(148, 197, 255, 0.18) !important;
      color: #e0f2fe !important;
      letter-spacing: 0.02em !important;
    }
    :host([data-moba-win="1"]) #NpcStore .titlebar .text,
    :host([data-moba-win="1"]) #NpcStore .footer .total,
    :host([data-moba-win="1"]) #NpcStore .selectall {
      color: #f8fafc !important;
    }
    :host([data-moba-win="1"]) #NpcStore {
      background: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) .titlebar {
      overflow: hidden !important;
      min-height: clamp(36px, 5.4dvh, 44px) !important;
      height: auto !important;
      padding-right: 6px !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .titlebar .close,
    :host([data-moba-win="1"]) #EquipmentV4 .titlebar .close,
    :host([data-moba-win="1"]) #SkillListV2 .titlebar .close,
    :host([data-moba-win="1"]) #Storage .titlebar .close,
    :host([data-moba-win="1"]) #WinStats .titlebar .close,
    :host([data-moba-win="1"]) .titlebar .close {
      width: clamp(28px, 4.4dvh, 34px) !important;
      min-width: clamp(28px, 4.4dvh, 34px) !important;
      max-width: clamp(28px, 4.4dvh, 34px) !important;
      height: clamp(28px, 4.4dvh, 34px) !important;
      min-height: clamp(28px, 4.4dvh, 34px) !important;
      max-height: clamp(28px, 4.4dvh, 34px) !important;
      aspect-ratio: 1 / 1 !important;
      padding: 0 !important;
      margin-left: auto !important;
      margin-right: 4px !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.12) !important;
      border: 1px solid rgba(148, 197, 255, 0.36) !important;
      font-size: 0 !important;
      line-height: 0 !important;
      color: transparent !important;
      flex-shrink: 0 !important;
      position: relative !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-win="1"]) .titlebar .close::after {
      content: "";
      width: 18px;
      height: 18px;
      background-image: url("${icons.close}");
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
    }
    :host([data-moba-win="1"]),
    :host([data-moba-win="1"]) * {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(148, 197, 255, 0.45) rgba(15, 23, 42, 0.25) !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare)::-webkit-scrollbar,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar {
      width: 6px !important;
      height: 6px !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:start,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:end,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:single-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:double-button,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-button:vertical:decrement,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button:vertical:increment,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-button:vertical:decrement {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      background: transparent !important;
      background-image: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-track,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-track-piece,
    :host([data-moba-win="1"]) ::-webkit-scrollbar-corner,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-track,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-track-piece,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-corner {
      background: rgba(15, 23, 42, 0.25) !important;
      background-image: none !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) ::-webkit-scrollbar-thumb,
    :host([data-moba-win="1"]) :is(#WinStats, #InventoryV3, #EquipmentV4, #SkillList, #SkillListV2, #Quest, #NpcStore, #VendingShop, #Storage, #NpcBox, #NpcMenu, #PartyFriends, #ItemInfo, #ItemCompare) :is(*, .panel, .content, .container, .scroll-host, .list)::-webkit-scrollbar-thumb {
      background: rgba(148, 197, 255, 0.42) !important;
      background-image: none !important;
      border: none !important;
      border-radius: 999px !important;
    }
    :host([data-moba-win="1"]) .ro-custom-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
      pointer-events: none !important;
    }
    :host([data-moba-win="1"]) .titlebar .text,
    :host([data-moba-win="1"]) .text,
    :host([data-moba-win="1"]) label,
    :host([data-moba-win="1"]) p,
    :host([data-moba-win="1"]) td,
    :host([data-moba-win="1"]) th,
    :host([data-moba-win="1"]) a,
    :host([data-moba-win="1"]) .name,
    :host([data-moba-win="1"]) .amount,
    :host([data-moba-win="1"]) #charcreate_v4 .human_title,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_title,
    :host([data-moba-win="1"]) #charcreate_v4 .human_desc,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_desc,
    :host([data-moba-win="1"]) option {
      color: #f1f5f9 !important;
    }
    :host([data-moba-win="1"]) option {
      background-color: #0f172a !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .content,
    :host([data-moba-win="1"]) #Storage .content,
    :host([data-moba-win="1"]) #NpcStore .content,
    :host([data-moba-win="1"]) .content,
    :host([data-moba-win="1"]) .quest-right-panel,
    :host([data-moba-win="1"]) .tabs,
    :host([data-moba-win="1"]) .container,
    :host([data-moba-win="1"]) .panel,
    :host([data-moba-win="1"]) #charcreate_v4 .human_label,
    :host([data-moba-win="1"]) #charcreate_v4 .doram_label {
      background: rgba(255, 255, 255, 0.06) !important;
      background-color: rgba(255, 255, 255, 0.06) !important;
      border: 1px solid rgba(255, 255, 255, 0.16) !important;
      border-radius: 12px !important;
      padding: 10px !important;
      min-height: 86px !important;
      color: #e2e8f0 !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .male_button,
    :host([data-moba-win="1"]) #charcreate_v4 .female_button {
      background: rgba(255, 255, 255, 0.1) !important;
      background-color: rgba(255, 255, 255, 0.1) !important;
      border: 1px solid rgba(255, 255, 255, 0.24) !important;
      border-radius: 10px !important;
      color: #f8fafc !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 input:checked + label {
      outline: 2px solid #38bdf8 !important;
      background: rgba(56, 189, 248, 0.18) !important;
      border-color: rgba(125, 211, 252, 0.65) !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .hair_style_title,
    :host([data-moba-win="1"]) #charcreate_v4 .hair_color_title,
    :host([data-moba-win="1"]) #charcreate_v4 .title {
      color: #f8fafc !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .hstyle_button,
    :host([data-moba-win="1"]) #charcreate_v4 .hcolor_button {
      border: 1px solid rgba(255, 255, 255, 0.25) !important;
      border-radius: 8px !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 .btns {
      background: rgba(12, 17, 26, 0.94) !important;
      border-top: 1px solid rgba(255, 255, 255, 0.14) !important;
      padding: 10px 0 4px !important;
    }
    :host([data-moba-win="1"]) #charcreate_v4 #char_name {
      background: rgba(255, 255, 255, 0.09) !important;
      border: 1px solid rgba(255, 255, 255, 0.26) !important;
      border-radius: 10px !important;
      color: #f8fafc !important;
      font-size: 16px !important;
    }
    :host([data-moba-win="1"]) #InventoryV3 .content .item,
    :host([data-moba-win="1"]) #Storage .content .item,
    :host([data-moba-win="1"]) .item,
    :host([data-moba-win="1"]) .skill,
    :host([data-moba-win="1"]) .quest-item {
      border-color: rgba(255, 255, 255, 0.12) !important;
      background: rgba(255, 255, 255, 0.05) !important;
      border-radius: 8px !important;
      color: #f1f5f9 !important;
    }
    :host([data-moba-win="1"]) #WinLogin .btn,
    :host([data-moba-win="1"]) #Escape .container button,
    :host([data-moba-win="1"]) .ro-mobile-button,
    :host([data-moba-win="1"]) ui-button[aria-label],
    :host([data-moba-win="1"]) button[data-mobile-label],
    :host([data-moba-win="1"]) .tabs button,
    :host([data-moba-win="1"]) #Quest .quest-menu-item,
    :host([data-moba-win="1"]) #SkillListV2 .tab-label-mini,
    :host([data-moba-win="1"]) #NpcStore .footer .btn,
    :host([data-moba-win="1"]) .footer .btn,
    :host([data-moba-win="1"]) #NpcBox .btn,
    :host([data-moba-win="1"]) #NpcMenu .btn,
    :host([data-moba-win="1"]) #win_popup .btn,
    :host([data-moba-win="1"]) #CharSelectV4 .btns .btn,
    :host([data-moba-win="1"]) #charcreate_v4 .btns .btn {
      min-height: clamp(32px, 5dvh, 42px) !important;
      padding: clamp(4px, 0.8dvh, 8px) clamp(8px, 1.2vw, 14px) !important;
      font-size: clamp(11.5px, 1.5vmin, 13.5px) !important;
      line-height: 1.2 !important;
      background: linear-gradient(180deg, rgba(56, 82, 128, 0.38), rgba(24, 36, 62, 0.62)) !important;
      background-color: rgba(30, 46, 78, 0.55) !important;
      border: 1px solid rgba(148, 197, 255, 0.34) !important;
      border-radius: 10px !important;
      color: #f0f9ff !important;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.2), 0 2px 6px rgba(0, 0, 0, 0.35) !important;
      transition: background 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) #WinLogin .connect {
      background: linear-gradient(135deg, #0ea5e9, #2563eb) !important;
      border: 1px solid rgba(125, 211, 252, 0.65) !important;
      border-radius: 10px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      box-shadow: 0 6px 18px rgba(14, 165, 233, 0.35) !important;
    }
    :host([data-moba-win="1"]) button:active,
    :host([data-moba-win="1"]) .ro-mobile-button:active,
    :host([data-moba-win="1"]) ui-button[aria-label]:active {
      background: rgba(255, 255, 255, 0.24) !important;
      transform: scale(0.97) !important;
    }
    :host([data-moba-win="1"]) .ro-mobile-selected {
      outline: 2px solid #38bdf8 !important;
      background: rgba(56, 189, 248, 0.2) !important;
    }
    :host([data-moba-win="1"]) #NpcMenu :is(.selected, .active, [aria-selected="true"]) {
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.34), rgba(37, 99, 235, 0.24)) !important;
      background-color: rgba(56, 189, 248, 0.28) !important;
      border: 1px solid rgba(125, 211, 252, 0.65) !important;
      border-radius: 8px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox] {
      -webkit-appearance: none !important;
      appearance: none !important;
      position: relative !important;
      display: inline-block !important;
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      min-height: 20px !important;
      max-width: 20px !important;
      max-height: 20px !important;
      padding: 0 !important;
      margin: 0 !important;
      flex-shrink: 0 !important;
      border-radius: 6px !important;
      background-color: rgba(10, 16, 30, 0.86) !important;
      border: 1.5px solid rgba(148, 197, 255, 0.44) !important;
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6) !important;
      cursor: pointer !important;
      vertical-align: middle !important;
      overflow: hidden !important;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox]::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 4.5px;
      opacity: 0;
      transform: scale(0.65);
      transition: opacity 0.14s ease, transform 0.14s ease;
      background-image:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.3L6.6 11.4L12.6 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"),
        linear-gradient(135deg, #38bdf8, #0284c7);
      background-size: 14px 14px, 100% 100%;
      background-position: center, 0 0;
      background-repeat: no-repeat, no-repeat;
      pointer-events: none;
    }
    :host([data-moba-win="1"]) input[type=checkbox]:checked {
      border-color: rgba(186, 230, 253, 0.92) !important;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.42) !important;
    }
    :host([data-moba-win="1"]) input[type=checkbox]:checked::after {
      opacity: 1;
      transform: scale(1);
    }
    :host([data-moba-win="1"]) input[type=checkbox]:active {
      transform: scale(0.92) !important;
    }
    :host([data-moba-win="1"]) #NpcStore [data-moba-cb="1"],
    :host([data-moba-win="1"]) [data-moba-cb="1"] {
      position: relative !important;
      display: inline-block;
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      min-height: 20px !important;
      max-width: 20px !important;
      max-height: 20px !important;
      padding: 0 !important;
      margin: 0 !important;
      transform: none !important;
      flex-shrink: 0 !important;
      border-radius: 6px !important;
      background-color: rgba(10, 16, 30, 0.86) !important;
      background-size: 0 0 !important;
      background-repeat: no-repeat !important;
      border: 1.5px solid rgba(148, 197, 255, 0.44) !important;
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6) !important;
      cursor: pointer !important;
      vertical-align: middle !important;
      overflow: hidden !important;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][style*="display: none"],
    :host([data-moba-win="1"]) [data-moba-cb="1"][style*="display:none"] {
      display: none !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"]:active {
      transform: scale(0.92) !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"]::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 4.5px;
      opacity: 0;
      transform: scale(0.65);
      transition: opacity 0.14s ease, transform 0.14s ease;
      background-image:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.3L6.6 11.4L12.6 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"),
        linear-gradient(135deg, #38bdf8, #0284c7);
      background-size: 14px 14px, 100% 100%;
      background-position: center, 0 0;
      background-repeat: no-repeat, no-repeat;
      pointer-events: none;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][data-moba-checked="1"] {
      border-color: rgba(186, 230, 253, 0.92) !important;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.42) !important;
    }
    :host([data-moba-win="1"]) [data-moba-cb="1"][data-moba-checked="1"]::after {
      opacity: 1;
      transform: scale(1);
    }
    :host([data-moba-win="1"]) #WinLogin input.user,
    :host([data-moba-win="1"]) #WinLogin input.pass,
    :host([data-moba-win="1"]) input[type=text],
    :host([data-moba-win="1"]) input[type=password],
    :host([data-moba-win="1"]) input[type=number],
    :host([data-moba-win="1"]) textarea,
    :host([data-moba-win="1"]) select {
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      border-radius: 10px !important;
      color: #f8fafc !important;
      caret-color: #38bdf8 !important;
    }
    :host([data-moba-win="1"]) input::placeholder,
    :host([data-moba-win="1"]) textarea::placeholder {
      color: #94a3b8 !important;
      opacity: 1 !important;
    }
    :host([data-moba-win="1"]) input:focus,
    :host([data-moba-win="1"]) textarea:focus,
    :host([data-moba-win="1"]) select:focus {
      outline: none !important;
      border-color: rgba(56, 189, 248, 0.75) !important;
      box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .content,
    :host([data-moba-win="1"]) #NpcMenu .content {
      font-size: 15.5px !important;
      line-height: 1.6 !important;
      padding: 14px 16px !important;
      color: #f1f5f9 !important;
      border-radius: 12px !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btns,
    :host([data-moba-win="1"]) #NpcBox .footer,
    :host([data-moba-win="1"]) #NpcBox .bottom,
    :host([data-moba-win="1"]) #NpcMenu .btns,
    :host([data-moba-win="1"]) #NpcMenu .footer,
    :host([data-moba-win="1"]) #NpcMenu .bottom {
      display: flex !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 10px !important;
      width: 100% !important;
      padding: 12px 2px 2px !important;
      background: transparent !important;
      background-image: none !important;
      border: none !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #NpcMenu .container:has(> .btn) {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 10px !important;
    }
    :host([data-moba-win="1"]) #NpcMenu .container:has(> .btn) > :not(.btn) {
      flex: 1 0 100% !important;
      width: 100% !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn,
    :host([data-moba-win="1"]) #NpcMenu .btn {
      position: static !important;
      min-width: 96px !important;
      min-height: 40px !important;
      padding: 8px 18px !important;
      margin: 0 !important;
      font-size: 14px !important;
      font-weight: 600 !important;
      letter-spacing: 0.01em !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn.cancel,
    :host([data-moba-win="1"]) #NpcMenu .btn.cancel,
    :host([data-moba-win="1"]) #NpcMenu .btn:first-child:not(:last-child) {
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
      color: #cbd5e1 !important;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn.next,
    :host([data-moba-win="1"]) #NpcBox .btn.ok,
    :host([data-moba-win="1"]) #NpcBox .btn:last-child:not(.cancel),
    :host([data-moba-win="1"]) #NpcMenu .btn.ok,
    :host([data-moba-win="1"]) #NpcMenu .btn:last-child:not(.cancel) {
      background: linear-gradient(135deg, #0ea5e9, #2563eb) !important;
      background-color: #0ea5e9 !important;
      border: 1px solid rgba(125, 211, 252, 0.8) !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      box-shadow: 0 4px 14px rgba(14, 165, 233, 0.36), inset 0 1px 0 rgba(224, 242, 254, 0.38) !important;
    }
    :host([data-moba-win="1"]) #NpcBox .btn:active,
    :host([data-moba-win="1"]) #NpcMenu .btn:active,
    :host([data-moba-win="1"]) #NpcStore .footer .btn:active {
      transform: scale(0.96) !important;
      filter: brightness(1.1) !important;
    }
    :host([data-moba-win="1"]) #NpcStore {
      gap: 10px !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 8px 10px !important;
      padding: 8px 12px !important;
      background: rgba(15, 23, 42, 0.55) !important;
      border-top: 1px solid rgba(148, 197, 255, 0.18) !important;
      border-bottom: none !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer > * {
      position: static !important;
      margin: 0 !important;
    }
    :host([data-moba-win="1"]) #NpcStore .selectall {
      margin: 0 !important;
      vertical-align: middle !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .total {
      order: 0 !important;
      width: auto !important;
      margin-right: auto !important;
      font-size: 14px !important;
      font-weight: 700 !important;
      color: #fde047 !important;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn {
      position: static !important;
      min-width: 88px !important;
      min-height: 38px !important;
      padding: 7px 16px !important;
      margin: 0 !important;
      font-size: 13.5px !important;
      font-weight: 600 !important;
      border-radius: 10px !important;
      cursor: pointer !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn:first-of-type {
      order: 2 !important;
      background: linear-gradient(135deg, #0ea5e9, #2563eb) !important;
      background-color: #0ea5e9 !important;
      border: 1px solid rgba(125, 211, 252, 0.8) !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      box-shadow: 0 4px 14px rgba(14, 165, 233, 0.36), inset 0 1px 0 rgba(224, 242, 254, 0.38) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .footer .btn:last-of-type:not(:first-of-type) {
      order: 1 !important;
      background: rgba(255, 255, 255, 0.08) !important;
      background-color: rgba(255, 255, 255, 0.08) !important;
      border: 1px solid rgba(148, 197, 255, 0.28) !important;
      color: #cbd5e1 !important;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
    }
    :host([data-moba-win="1"]) #NpcStore .ro-mobile-toolbar {
      display: flex !important;
      justify-content: flex-end !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      padding: 6px 12px 10px !important;
      background: transparent !important;
      background-color: transparent !important;
      border: none !important;
    }
    :host([data-moba-win="1"]) #NpcStore .ro-mobile-toolbar .ro-mobile-button {
      min-height: 36px !important;
      padding: 6px 14px !important;
      font-size: 13px !important;
    }
    :host([data-moba-win="1"]) #ItemInfo {
      padding: 12px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .container,
    :host([data-moba-win="1"]) #ItemInfo .description,
    :host([data-moba-win="1"]) #ItemInfo .cardlist {
      background: rgba(0, 0, 0, 0.28) !important;
      background-color: rgba(0, 0, 0, 0.28) !important;
      background-image: none !important;
      border: 1px solid rgba(148, 197, 255, 0.2) !important;
      border-radius: 10px !important;
      color: #f1f5f9 !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .title {
      color: #f8fafc !important;
      font-weight: 700 !important;
      padding-right: 40px !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .close {
      position: absolute !important;
      top: 10px !important;
      right: 10px !important;
      width: 32px !important;
      height: 32px !important;
      min-width: 32px !important;
      min-height: 32px !important;
      border-radius: 999px !important;
      font-size: 0 !important;
      padding: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    :host([data-moba-win="1"]) #ItemInfo .close::after {
      content: "✕";
      font-size: 14px;
      font-weight: 700;
      color: #f8fafc;
    }
    :host([data-moba-win="1"]) .ro-mobile-title {
      color: #f8fafc !important;
      font-weight: 700 !important;
    }
    :host([data-moba-win="1"]) #NpcBox:empty,
    :host([data-moba-win="1"]) #NpcMenu:empty,
    :host([data-moba-win="1"]) #SkillDescription:empty {
      display: none !important;
    }
  `;
}
