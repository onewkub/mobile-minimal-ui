// The client's green corners on the cell under the pointer. A finger leaves the pointer at the
// last tap, so the corners would stay there on screen while the camera moves the ground away.
//
// The client draws them, and picks what is under the pointer, only while Mouse.intersect is on;
// its own touch handling turns it off on release. The mod's taps replace that handling, so they
// do the same: on for a press or an aim, off again after. Needs the app's hook (app-hook.js).
export function mountGroundSelector({ api, listen, isTouch, isSelectingTarget }) {
  let hidden = false;
  let presses = 0;
  const modules = () => globalThis.window?.roAgent?.modules;

  /** Lets the client see what is under the pointer again. */
  const show = () => {
    const client = modules();
    // A dialog that froze the game in the meantime keeps it off.
    if (!hidden || !client || client.Session.FreezeUI) return;
    client.Mouse.intersect = true;
    hidden = false;
  };

  /** Safe to call at any time: the client turns it back on after a map load or a dialog. */
  const hide = () => {
    const client = modules();
    if (!client || presses || !isTouch() || isSelectingTarget() || !client.Mouse.intersect) return;
    client.Mouse.intersect = false;
    client.EntityManager.setOverEntity(null);
    hidden = true;
  };

  // A mouse or a pen hovers, and clicks the world through the client's own handlers.
  for (const type of ["pointermove", "pointerdown"]) {
    listen(window, type, (e) => {
      if (e.pointerType !== "touch") show();
    }, { capture: true, passive: true });
  }
  api.cleanup(show);

  return {
    show,
    hide,
    /** A press takes a few frames to land; returns what to call when it has. */
    hold() {
      presses++;
      show();
      return () => {
        presses--;
        hide();
      };
    },
  };
}
