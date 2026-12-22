// The login Window the mod lays out on top of mobile-ui's: one centered card. The tablet rules come
// first; the phone rules (see phone-layout.js) close the sheet.
import { phoneOnly } from "./phone-layout.js";

const LOGIN_PHONE_CSS = phoneOnly(`
  /* A wider card on a short screen: the title on top, the two fields side by side, then the
     buttons. The card never grows past the visible area, so the on-screen keyboard (which
     shrinks it) scrolls the card instead of covering a field. */
  :host([data-moba-win="1"]) {
    width: min(540px, calc(var(--ro-view-width, 100vw) - 28px)) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  :host([data-moba-win="1"]) #WinLogin {
    padding: 10px 16px !important;
  }
  :host([data-moba-win="1"]) #WinLogin .win_login {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 8px !important;
  }
  :host([data-moba-win="1"]) .ro-mobile-title {
    grid-column: 1 / -1 !important;
    font-size: 18px !important;
    margin: 0 !important;
  }
  :host([data-moba-win="1"]) #WinLogin input.user,
  :host([data-moba-win="1"]) #WinLogin input.pass {
    grid-column: auto !important;
    grid-row: auto !important;
    min-height: 40px !important;
    padding: 8px 12px !important;
  }
  :host([data-moba-win="1"]) #WinLogin .connect {
    grid-column: 1 / -1 !important;
    grid-row: auto !important;
    min-height: 40px !important;
    padding: 8px 16px !important;
    margin-top: 0 !important;
  }
  :host([data-moba-win="1"]) #WinLogin .btn:not(.connect) {
    grid-row: auto !important;
    min-height: 38px !important;
    padding: 6px 12px !important;
  }
  :host([data-moba-win="1"]) #WinLogin .signup { grid-column: 1 !important; }
  :host([data-moba-win="1"]) #WinLogin .replay { grid-column: 2 !important; }
  /* With the keyboard open there is room for the fields and the Log in button only. */
  @media (max-height: 260px) {
    :host([data-moba-win="1"]) .ro-mobile-title { display: none !important; }
    :host([data-moba-win="1"]) #WinLogin { padding: 8px 14px !important; }
  }
`);

export const LOGIN_CSS = `
:host([data-moba-win="1"]) {
  position: fixed !important;
  left: 50% !important;
  top: calc(var(--ro-view-top, 0px) + (var(--ro-view-height, 100dvh) / 2)) !important;
  transform: translate(-50%, -50%) !important;
  width: min(420px, calc(var(--ro-view-width, 100vw) - 28px)) !important;
  height: auto !important;
  max-height: calc(var(--ro-view-height, 100dvh) - 28px) !important;
  overflow-y: auto !important;
  touch-action: pan-y !important;
  overscroll-behavior: contain !important;
  -webkit-overflow-scrolling: touch !important;
  overflow-x: hidden !important;
}
:host([data-moba-win="1"]) #WinLogin {
  position: relative !important;
  inset: auto !important;
  width: 100% !important;
  height: auto !important;
  padding: clamp(18px, 3vmin, 26px) !important;
  border-radius: clamp(16px, 2vmin, 22px) !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  gap: clamp(10px, 1.5vmin, 14px) !important;
}
:host([data-moba-win="1"]) #WinLogin ui-image {
  display: none !important;
}
:host([data-moba-win="1"]) #WinLogin .win_login {
  position: relative !important;
  inset: auto !important;
  width: 100% !important;
  height: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: clamp(10px, 1.5vmin, 14px) !important;
}
:host([data-moba-win="1"]) #WinLogin input.user,
:host([data-moba-win="1"]) #WinLogin input.pass,
:host([data-moba-win="1"]) #WinLogin .btn {
  position: static !important;
  inset: auto !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
:host([data-moba-win="1"]) .ro-mobile-title {
  font-size: clamp(21px, 2.8vmin, 26px) !important;
  line-height: 1.25 !important;
  text-align: center !important;
  margin: 0 0 6px !important;
  letter-spacing: 0.01em !important;
}
:host([data-moba-win="1"]) #WinLogin input.user,
:host([data-moba-win="1"]) #WinLogin input.pass {
  min-height: 48px !important;
  padding: 12px 14px !important;
  font-size: 16px !important;
  border-radius: 12px !important;
}
:host([data-moba-win="1"]) #WinLogin .connect {
  min-height: 48px !important;
  height: auto !important;
  padding: 12px 16px !important;
  font-size: 16px !important;
  border-radius: 12px !important;
  margin-top: 2px !important;
}
:host([data-moba-win="1"]) #WinLogin .btn:not(.connect) {
  min-height: 44px !important;
  height: auto !important;
  padding: 10px 14px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
}
@media (max-height: 480px) {
  :host([data-moba-win="1"]) #WinLogin {
    padding: 14px 18px !important;
  }
  :host([data-moba-win="1"]) #WinLogin .win_login {
    gap: 8px !important;
  }
  :host([data-moba-win="1"]) .ro-mobile-title {
    font-size: 20px !important;
    margin: 0 0 2px !important;
  }
  :host([data-moba-win="1"]) #WinLogin input.user,
  :host([data-moba-win="1"]) #WinLogin input.pass,
  :host([data-moba-win="1"]) #WinLogin .connect {
    min-height: 44px !important;
    padding: 10px 12px !important;
  }
}
` + LOGIN_PHONE_CSS;
