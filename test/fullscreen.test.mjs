import test from "node:test";
import assert from "node:assert/strict";
import { canUseFullscreen, getFullscreenElement, toggleFullscreen } from "../client/fullscreen.js";

test("canUseFullscreen detects standard and webkit fullscreen support", () => {
  assert.equal(canUseFullscreen(null), false);
  assert.equal(canUseFullscreen({ documentElement: {} }), false);
  assert.equal(
    canUseFullscreen({ fullscreenEnabled: false, documentElement: { requestFullscreen() {} } }),
    false,
  );
  assert.equal(
    canUseFullscreen({ fullscreenEnabled: true, documentElement: { requestFullscreen() {} } }),
    true,
  );
  assert.equal(
    canUseFullscreen({ webkitFullscreenEnabled: true, documentElement: { webkitRequestFullscreen() {} } }),
    true,
  );
});

test("getFullscreenElement and toggleFullscreen handle enter and exit", async () => {
  let activeEl = null;
  let requestedOpts = null;
  let exited = false;
  const doc = {
    get fullscreenElement() {
      return activeEl;
    },
    documentElement: {
      async requestFullscreen(opts) {
        requestedOpts = opts;
        activeEl = doc.documentElement;
      },
    },
    async exitFullscreen() {
      exited = true;
      activeEl = null;
    },
  };

  assert.equal(getFullscreenElement(doc), null);
  assert.equal(await toggleFullscreen(doc), true);
  assert.deepEqual(requestedOpts, { navigationUI: "hide" });
  assert.equal(getFullscreenElement(doc), doc.documentElement);

  assert.equal(await toggleFullscreen(doc), true);
  assert.equal(exited, true);
  assert.equal(getFullscreenElement(doc), null);
});
