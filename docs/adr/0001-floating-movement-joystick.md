# Floating Movement Joystick in Mobile Minimal UI

Status: accepted

## Context

The base `mobile-ui` mod (in the read-only `ragnarokoffline.app` reference) mounts `#joystickContainer` at a fixed corner offset (`18px` from left/bottom) and binds `PointerJoystick.mjs` directly to `#joystickBase`. On landscape tablets (`1024px–1280px`), a fixed corner position forces the player's left thumb uncomfortably close to the bezel.

## Decision

Implement a floating (dynamic-origin) **Movement Joystick** inside `mobile-minimal-ui` rather than modifying `PointerJoystick.mjs` or keeping a fixed-only inset. When idle, the joystick rests visibly at a reduced opacity at the tablet-tuned **Edge Inset**; touching anywhere inside a bounded bottom-left touch zone centers the joystick under the thumb and returns it to the resting inset on release.

## Considered Options

- **Fixed Comfort Inset only**: Simpler CSS-only override, zero pointer-capture risk, but still requires the thumb to land on a single fixed circle on large tablet screens.
- **Modify `PointerJoystick.mjs` upstream**: Rejected because `ragnarokoffline.app` is a read-only reference and `mobile-minimal-ui` owns its own HUD UX layer.

## Consequences

- `mobile-minimal-ui` must coordinate pointer/touch handoff with `#joystickBase` without breaking `PointerJoystick.mjs` pointer capture or leaking gestures to the game canvas camera/walk handler.
- The bottom-left touch zone must remain bounded (below the Vitals Card, ~32–36% width × ~45% height) so tap-to-walk and camera drag continue to work in the rest of the viewport.
