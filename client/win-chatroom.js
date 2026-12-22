import { watchChatColors } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

export const CHATROOM_LIMIT_OPTIONS = [2, 4, 8, 12, 20];

export function normalizeChatRoomLimit(val) {
  const num = Number.parseInt(val, 10);
  if (!Number.isFinite(num)) return 20;
  for (const opt of CHATROOM_LIMIT_OPTIONS) {
    if (num <= opt) return opt;
  }
  return 20;
}

export function validateChatRoomCreate({ title, isPublic = true, password = "" } = {}) {
  const cleanTitle = String(title ?? "").trim();
  if (!cleanTitle) {
    return {
      valid: false,
      title: "",
      isPublic: Boolean(isPublic),
      password: String(password ?? ""),
      error: "Please enter a room title.",
    };
  }
  const pub = Boolean(isPublic);
  const pw = String(password ?? "");
  if (!pub && !pw.trim()) {
    return {
      valid: false,
      title: cleanTitle,
      isPublic: false,
      password: pw,
      error: "Please enter a password for a private room.",
    };
  }
  return {
    valid: true,
    title: cleanTitle,
    isPublic: pub,
    password: pw,
    error: "",
  };
}

export function formatChatRoomCount(count, limit) {
  const cur = Math.max(0, Number.parseInt(count, 10) || 0);
  const max = Math.max(2, Number.parseInt(limit, 10) || 20);
  return `${cur} / ${max}`;
}

// Phone layout (a short landscape screen): see client/phone-layout.js.
const CHAT_ROOM_PHONE_CSS = phoneOnly(`
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]),
  :host([data-moba-win="1"][data-moba-split="chatroom"]) {
    width: min(510px, calc(var(--ro-view-width, 100vw) - 16px)) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) {
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar {
    height: 34px !important;
    min-height: 34px !important;
  }
  :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar .close {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    min-height: 28px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .panel {
    padding: 8px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate table.container {
    border-spacing: 0 6px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate input.title,
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate input.password,
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate select {
    min-height: 34px !important;
    padding: 5px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-chip,
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-privacy-btn {
    min-height: 30px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .footer {
    padding: 6px 12px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .footer .btn {
    min-height: 34px !important;
    min-width: 96px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .panel .content {
    grid-template-columns: minmax(0, 1fr) 140px !important;
    grid-template-rows: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .messages {
    padding: 8px 10px !important;
    border-right: 1px solid var(--moba-c-line-14) !important;
    border-bottom: none !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .members {
    padding: 8px !important;
    gap: 4px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .send {
    padding: 6px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .send input.sendmsg {
    min-height: 34px !important;
    padding: 5px 10px !important;
  }
  :host([data-moba-win="1"][data-moba-split="chatroom"]) .moba-cr-send-btn {
    min-height: 34px !important;
  }
`);

export function buildChatRoomCss(icons) {
  return `
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]),
    :host([data-moba-win="1"][data-moba-split="chatroom"]) {
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 4250 !important;
      border-radius: 16px !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) {
      width: min(510px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: auto !important;
      max-height: calc(var(--ro-view-height, 100dvh) - 64px) !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) {
      width: min(510px, calc(var(--ro-view-width, 100vw) - 24px)) !important;
      height: min(495px, calc(var(--ro-view-height, 100dvh) - 64px)) !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate,
    :host([data-moba-win="1"][data-moba-split="chatroom"]) .ui-component-root,
    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      border-radius: 16px !important;
      background:
        radial-gradient(circle at 50% 0%, var(--moba-c-accent-12), transparent 55%),
        linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96)) !important;
      border: 1.5px solid var(--moba-c-line-34) !important;
      color: var(--moba-c-text) !important;
      backdrop-filter: var(--moba-t-win-blur-lg, none) !important;
    }

    /* Titlebar */
    :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar {
      position: relative !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 12px 0 40px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      background-color: var(--moba-c-titlebar-dense-base) !important;
      background-image: var(--moba-t-chatroom-title-image), var(--moba-t-titlebar-dense-fill) !important;
      background-repeat: no-repeat, no-repeat !important;
      background-size: 18px 18px, 100% 100% !important;
      background-position: 14px center, 0 0 !important;
      border-bottom: 1px solid var(--moba-c-line-18) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar .clear {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar .left {
      float: none !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      color: var(--moba-c-titlebar-text) !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }

    :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar .right {
      float: none !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
    }

    :host([data-moba-win="1"][data-moba-split^="chatroom"]) :is(#ChatRoomCreate, #ChatRoom) .titlebar .close {
      width: 34px !important;
      height: 34px !important;
      min-width: 34px !important;
      min-height: 34px !important;
      border-radius: 999px !important;
      background-color: var(--moba-c-close-btn-bg-08) !important;
      background-image: ${icons?.close ? `url("${icons.close}")` : "none"} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 15px 15px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      cursor: pointer !important;
      margin: 0 !important;
      font-size: 0 !important;
    }

    /* ChatRoomCreate Form */
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .panel {
      padding: 16px !important;
      background: transparent !important;
      border: none !important;
      overflow-y: auto !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate table.container {
      width: 100% !important;
      border-collapse: separate !important;
      border-spacing: 0 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate td.head,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate span.head {
      font-size: 12px !important;
      font-weight: 700 !important;
      color: var(--moba-c-text-info) !important;
      white-space: nowrap !important;
      padding-right: 10px !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate input.title,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate input.password,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate select {
      width: 100% !important;
      min-height: 40px !important;
      padding: 8px 12px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      background: var(--moba-c-field-bg-88) !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 13px !important;
      box-sizing: border-box !important;
      outline: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate select.limit,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate td.mode > span {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-limit-chips {
      display: flex !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-chip,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-privacy-btn {
      min-height: 36px !important;
      padding: 0 12px !important;
      border-radius: 999px !important;
      border: 1px solid var(--moba-c-line-30) !important;
      background: var(--moba-c-cell-bg-70) !important;
      color: var(--moba-c-text-dim) !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-chip.active,
    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) .moba-cr-privacy-btn.locked {
      background: var(--moba-c-accent-24) !important;
      border-color: var(--moba-c-accent) !important;
      color: var(--moba-c-text-selected) !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .footer {
      position: relative !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      padding: 12px 16px !important;
      display: flex !important;
      justify-content: flex-end !important;
      gap: 10px !important;
      background: var(--moba-c-footer-bg-65) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      border-top: 1px solid var(--moba-c-line-16) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .footer .btn {
      position: static !important;
      min-height: 40px !important;
      min-width: 104px !important;
      padding: 0 16px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-line-34) !important;
      background: var(--moba-c-button-bg-78) !important;
      background-image: none !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom-create"]) #ChatRoomCreate .footer .btn.ok {
      background: linear-gradient(180deg, var(--moba-c-action-from-34), var(--moba-c-action-to-55)) !important;
      border-color: var(--moba-c-accent) !important;
      color: var(--moba-c-on-primary) !important;
    }

    /* Active ChatRoom */
    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .panel {
      position: relative !important;
      inset: auto !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      display: flex !important;
      flex-direction: column !important;
      background: transparent !important;
      border: none !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .panel .content {
      position: relative !important;
      inset: auto !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
      height: auto !important;
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) 160px !important;
      background: transparent !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .panel .content .clear {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .messages {
      position: relative !important;
      inset: auto !important;
      float: none !important;
      width: 100% !important;
      height: 100% !important;
      padding: 12px 14px !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      border-right: 1px solid var(--moba-c-line-14) !important;
      color: var(--moba-c-text) !important;
      font-size: 13px !important;
      line-height: 1.45 !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .members {
      position: relative !important;
      inset: auto !important;
      float: none !important;
      width: 100% !important;
      height: 100% !important;
      padding: 10px !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      background: var(--moba-c-rail-bg-45) !important;
      color: var(--moba-c-text-soft) !important;
      font-size: 12.5px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 6px !important;
      box-sizing: border-box !important;
    }

    /* The game colors the room owner a dark teal. */
    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .members .owner {
      color: var(--moba-c-text-highlight) !important;
      font-weight: 700 !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .send {
      position: relative !important;
      inset: auto !important;
      flex-shrink: 0 !important;
      width: 100% !important;
      height: auto !important;
      padding: 10px 12px !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      background: var(--moba-c-footer-bg-65) !important;
      background-image: var(--moba-t-footerbar-image, none) !important;
      border-top: 1px solid var(--moba-c-line-14) !important;
      box-sizing: border-box !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .send input.sendmsg {
      position: static !important;
      flex: 1 1 auto !important;
      width: auto !important;
      min-height: 40px !important;
      padding: 8px 12px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-line-28) !important;
      background: var(--moba-c-field-bg-88) !important;
      color: var(--moba-c-text-strong) !important;
      font-size: 13px !important;
      box-sizing: border-box !important;
      outline: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .send .extend {
      display: none !important;
    }

    :host([data-moba-win="1"][data-moba-split="chatroom"]) .moba-cr-send-btn {
      min-height: 40px !important;
      padding: 0 16px !important;
      border-radius: 10px !important;
      border: 1px solid var(--moba-c-accent) !important;
      background: linear-gradient(180deg, var(--moba-c-action-from-34), var(--moba-c-action-to-55)) !important;
      color: var(--moba-c-on-primary) !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      flex-shrink: 0 !important;
    }

    @media (max-width: 720px), (max-height: 540px) {
      :host([data-moba-win="1"][data-moba-split="chatroom-create"]),
      :host([data-moba-win="1"][data-moba-split="chatroom"]) {
        width: calc(var(--ro-view-width, 100vw) - 16px) !important;
        max-height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="chatroom"]) {
        height: calc(var(--ro-view-height, 100dvh) - 24px) !important;
      }
      :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .panel .content {
        grid-template-columns: 1fr !important;
        grid-template-rows: minmax(0, 1fr) 120px !important;
      }
      :host([data-moba-win="1"][data-moba-split="chatroom"]) #ChatRoom .messages {
        border-right: none !important;
        border-bottom: 1px solid var(--moba-c-line-14) !important;
      }
    }
  ` + CHAT_ROOM_PHONE_CSS;
}

export function attachChatRoomCreateEnhancer(root, _api, listen) {
  if (!root || root.dataset?.mobaCrCreateBound === "1") return;
  if (root.dataset) root.dataset.mobaCrCreateBound = "1";

  const okBtn = root.querySelector(".footer .btn.ok");
  if (okBtn && !okBtn.textContent.trim()) okBtn.textContent = "Create Chat Room";
  const cancelBtn = root.querySelector(".footer .btn.cancel");
  if (cancelBtn && !cancelBtn.textContent.trim()) cancelBtn.textContent = "Cancel";

  const limitSelect = root.querySelector("select.limit");
  if (limitSelect && !root.querySelector(".moba-cr-limit-chips")) {
    const chips = document.createElement("div");
    chips.className = "moba-cr-limit-chips";
    const syncChips = () => {
      const current = String(normalizeChatRoomLimit(limitSelect.value));
      chips.querySelectorAll(".moba-cr-chip").forEach((b) => {
        b.classList.toggle("active", b.dataset.limit === current);
      });
    };
    for (const opt of CHATROOM_LIMIT_OPTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "moba-cr-chip";
      btn.dataset.limit = String(opt);
      btn.textContent = String(opt);
      listen(btn, "click", () => {
        limitSelect.value = String(opt);
        limitSelect.dispatchEvent(new Event("change", { bubbles: true }));
        syncChips();
      });
      chips.appendChild(btn);
    }
    limitSelect.parentNode?.insertBefore(chips, limitSelect.nextSibling);
    syncChips();
  }

  const pubRadio = root.querySelector('input[name="public"][value="1"]');
  const privRadio = root.querySelector('input[name="public"][value="0"]');
  const passInput = root.querySelector("input.password");
  const modeCell = root.querySelector("td.mode");
  if (modeCell && pubRadio && privRadio && !modeCell.querySelector(".moba-cr-privacy-btn")) {
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "moba-cr-privacy-btn";
    const syncPrivacy = () => {
      const isPrivate = Boolean(privRadio.checked);
      toggleBtn.classList.toggle("locked", isPrivate);
      toggleBtn.textContent = isPrivate ? "🔒 Password" : "🔓 Public";
      if (passInput) {
        passInput.style.display = isPrivate ? "" : "none";
      }
    };
    listen(toggleBtn, "click", () => {
      const nextPrivate = !privRadio.checked;
      privRadio.checked = nextPrivate;
      pubRadio.checked = !nextPrivate;
      privRadio.dispatchEvent(new Event("change", { bubbles: true }));
      syncPrivacy();
      if (nextPrivate) passInput?.focus();
    });
    modeCell.insertBefore(toggleBtn, modeCell.firstChild);
    syncPrivacy();
  }
}

export function attachChatRoomEnhancer(root, api, listen) {
  if (!root || root.dataset?.mobaCrBound === "1") return;
  if (root.dataset) root.dataset.mobaCrBound = "1";

  const stopChatColors = watchChatColors(root);
  api?.cleanup?.(stopChatColors);

  const sendRow = root.querySelector(".send");
  const sendInput = root.querySelector("input.sendmsg");
  if (sendRow && sendInput && !sendRow.querySelector(".moba-cr-send-btn")) {
    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "moba-cr-send-btn";
    sendBtn.textContent = "Send";
    listen(sendBtn, "click", () => {
      if (!sendInput.value.trim()) return;
      sendInput.dispatchEvent(
        // composed: the client listens on the window, outside this shadow root.
        new KeyboardEvent("keydown", { key: "Enter", code: "Enter", which: 13, keyCode: 13, bubbles: true, composed: true }),
      );
      sendInput.focus();
    });
    sendRow.appendChild(sendBtn);
  }
}
