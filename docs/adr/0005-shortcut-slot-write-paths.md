# Two Ways of Writing a Shortcut Slot

Status: accepted

## Context

The **Shortcut Slots** window has to fill a slot, clear it, and put a skill in it at a level the player chooses. `ExtensionBridge` gives mods only `shortcut:assign`, which takes no level and has no counterpart for clearing. `ragnarokoffline.app` is read-only to this project.

The client's hidden `ShortCut` component accepts drops, and a mod can dispatch one with its own payload. A payload with no id empties the slot and tells the server, and a payload shaped like a drag from the skill list carries a level.

## Decision

- Fill a slot with `shortcut:assign`.
- Dispatch a simulated drop only for what `shortcut:assign` cannot do: clearing a slot, and setting a skill level other than the default.

## Considered Options

- **Simulated drop for every write**: one path instead of two, but the main action would then depend on client internals.
- **`shortcut:assign` only**: no dependence on internals, but no way to clear a slot or choose a level.

## Consequences

- A client update can break clearing and level choice without any error, while filling a slot keeps working.
- A level below the maximum is kept only for skills whose level the game lets the player choose. The client resets any other skill to its learned level when it reloads the slots, so the window offers a level control only for the former.

## Reading what the bridge does not give

The window also has to list the Bag and tell a skill slot from an item slot, and mods get neither: they see a component's shadow root, not its data. The client does hand its own data to whatever is dragged, so the mod dispatches `dragstart` and `dragend` on a Bag item or a filled slot and reads the payload. The Bag draws only its open tab, so listing it opens each tab in turn (`mousedown`) and reopens the player's, within one task so nothing is painted in between.

A client update that changes these handlers leaves the Use and Equip lists empty and hides the level control.
