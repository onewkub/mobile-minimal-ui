# Tablet Camera Drag and Skill Orb Targeting

Status: accepted

## Context

`moba-minimal-ui` runs as a sandboxed client mod against a read-only `ragnarokoffline.app` / roBrowser runtime. Two tablet UX gaps arise from upstream behavior:

1. `Controls/Mobile.js` only triggers `Camera.rotate` on a strict two-finger parallel swipe (`touches.length > 1` with matching finger deltas) and disables it when `visualViewport.scale > 1.01`, making camera rotation unreliable on tablets.
2. `ExtensionBridge` does not expose `EntityManager` mob lists or `SkillTargetSelection.TYPE` flags directly to mods, while `SkillTargetSelection` only auto-casts non-ground skills when `Session.TouchTargeting` is enabled and a `focusEntity` is already locked.

## Decision

- **Tablet Camera Drag**: Intercept single-finger pointer drags (`>= 10px` movement) on the empty game canvas outside HUD zones and translate horizontal delta into `api.actions.rotateCamera(degrees)` calls, leaving short taps (`< 10px`) for tap-to-walk/interact and multi-touch gestures for pinch-zoom.
- **Skill Orb Auto-Target & Aiming**: Enable `TouchTargeting` on HUD mount (`api.actions.perform("target")` if inactive) so single-target skills cast immediately on the locked target. On a quick tap of a Skill Orb (`F1`–`F4`) when no `state.target` is locked, trigger `api.actions.perform("attack")` to lock the nearest mob into `focusEntity` before executing the shortcut; on a press-and-drag (`> 14px`), enter `SkillTargetSelection` and drive the **Aim Reticle** with a tether line from screen center for manual single-target or AoE ground placement.

## Consequences

- Camera rotation on tablets is yaw-only (matching `api.actions.rotateCamera` indoor/outdoor limits); pitch remains controlled via upstream gestures if unzoomed.
- Quick-tapping an offensive Skill Orb with no target locks the nearest mob first, which briefly queues an attack/approach before the skill packet overrides it; buffs or heals without a target should be dragged or cast after selecting an ally.
