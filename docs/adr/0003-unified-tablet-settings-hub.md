# Unified Tablet Settings Hub

Status: accepted

## Context

In the base client and `mobile-ui` mod, configuration and system exit actions are fragmented across seven separate windows and dialogs:
- `Escape` (Game Options)
- `Graphics` (Basic & Advanced tabs)
- `Sound` (Audio Settings)
- `ShortCuts` (Keyboard shortcut bindings)
- `UIScale` (UI Scale sliders)
- `mobile-ui` Display `<dialog>` (`Phone layout`, `Control size`)
- `mobile-ui` Controls `<dialog>` (Movement keybinds & touch options)

On tablet (`1180x820`), opening `Graphics`, `Sound`, or `ShortCuts` from `Escape` spawns classic white/blue-titlebar popups **behind** the `Game Options` modal, with clipped buttons and overflowing close labels.

## Decision

Consolidate all seven configuration and system surfaces into a single **Settings Hub** modal with a left-side tab rail (`System`, `Graphics`, `Audio`, `Game`, `Display & Scale`, `Controls`, `Shortcuts`) rather than styling and positioning seven independent popups. Destructive exit actions (`Log Out`) are separated visually and guarded with an inline confirmation step.

## Considered Options

- **Style each native popup independently**: Preserves 1:1 desktop window parity, but retains awkward nested modal stacking (`Escape` -> sub-window) and inconsistent control ergonomics on touchscreens.
- **Keep `mobile-ui` `<dialog>`s separate from roBrowser settings**: Simpler hook surface, but forces players to hunt between `Menu -> Display`, `Menu -> Controls`, and `Menu -> Game options -> UI Scale` for layout and input tweaks.

## Consequences

- `mobile-minimal-ui` intercepts `Escape`, `Display`, `Controls`, and settings sub-window triggers to route into the **Settings Hub** and select the matching tab.
- Native roBrowser settings controls must be bridged (read/write/apply) cleanly behind the unified tab views without breaking underlying preference persistence.
- The `Game` tab has no native window behind it: it holds the client's slash commands (such as `/aura`) and runs them through the chat box.
