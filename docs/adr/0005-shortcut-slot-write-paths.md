# Two Ways of Writing a Shortcut Slot

Status: accepted (the Shortcut Slots window is not built yet)

## Context

The **Shortcut Slots** window has to fill a slot, clear it, and put a skill in it at a level the player chooses. `ExtensionBridge` gives mods only `shortcut:assign`, which takes no level and has no counterpart for clearing. `ragnarokoffline.app` is read-only to this project.

The client's hidden `ShortCut` component accepts drops, and a mod can dispatch one with its own payload. Read from the client bundle, not yet tried in game: a payload with no id empties the slot and tells the server, and a payload shaped like a drag from the skill list carries a level.

## Decision

- Fill a slot with `shortcut:assign`.
- Dispatch a simulated drop only for what `shortcut:assign` cannot do: clearing a slot, and setting a skill level other than the default.

## Considered Options

- **Simulated drop for every write**: one path instead of two, but the main action would then depend on client internals.
- **`shortcut:assign` only**: no dependence on internals, but no way to clear a slot or choose a level.

## Consequences

- A client update can break clearing and level choice without any error, while filling a slot keeps working.
- A level below the maximum is kept only for skills whose level the game lets the player choose. The client resets any other skill to its learned level when it reloads the slots, so the window offers a level control only for the former.
