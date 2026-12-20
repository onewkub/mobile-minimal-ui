# Tablet Camera Drag and Skill Orb Targeting

Status: accepted

## Context

`mobile-minimal-ui` runs as a sandboxed client mod against a read-only `ragnarokoffline.app` / roBrowser runtime. Two tablet UX gaps arise from upstream behavior:

1. `Controls/Mobile.js` only triggers `Camera.rotate` on a strict two-finger parallel swipe (`touches.length > 1` with matching finger deltas) and disables it when `visualViewport.scale > 1.01`, making camera rotation unreliable on tablets.
2. `ExtensionBridge` does not expose `EntityManager` mob lists or `SkillTargetSelection.TYPE` flags directly to mods, while `SkillTargetSelection` only auto-casts non-ground skills when `Session.TouchTargeting` is enabled and a `focusEntity` is already locked.

## Decision

- **Tablet Camera Drag**: Intercept single-finger pointer drags (`>= 10px` movement) on the empty game canvas outside HUD zones and translate horizontal delta into `api.actions.rotateCamera(degrees)` calls, leaving short taps (`< 10px`) for tap-to-walk/interact and multi-touch gestures for pinch-zoom.
- **Skill Orb Auto-Target & Aiming**: Enable `TouchTargeting` on HUD mount so single-target skills cast immediately on the locked target. A quick tap picks the target from the skill's type (`client/skill-targets.js`, generated from the server's `skill_db.yml`): an attack skill with no living monster focused locks the nearest one; a support skill goes on a focused ally and otherwise on the caster; a support skill that cannot go on its caster waits for a tap; self skills and item slots are used as they are; a ground skill does nothing on a tap but show "Drag to place", because the client would otherwise wait for a tap on the ground. A press-and-drag (`> 14px`) enters `SkillTargetSelection` and drives the **Aim Reticle** with a tether line from screen center for manual single-target or AoE ground placement.
- **Canvas presses**: the client resolves the cell and actor under the pointer while drawing a frame, so the HUD moves the pointer, waits for a frame, then presses.

## Consequences

- Camera rotation on tablets is yaw-only (matching `api.actions.rotateCamera` indoor/outdoor limits); pitch remains controlled via upstream gestures if unzoomed.
- Quick-tapping an offensive Skill Orb with no target focuses the nearest mob by flipping auto targeting twice, and sends no attack: an attack walked casters into melee. If that mob is out of skill range, the client still walks into range.
- Offensive use of a support skill, such as Heal on the undead, needs a drag onto the monster.
- Casting a support skill on the caster presses the canvas where the camera keeps the character, because `ExtensionBridge` offers no self-target call.
- A skill the table does not know (a server's own skill) is used as it is, with no auto-lock.
