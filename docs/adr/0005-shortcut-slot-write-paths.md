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

The window also has to list the Bag and tell whether a **Shortcut Slot** holds a skill or an item, and mods get neither: they see a component's shadow root, not its data. What it takes from the client's internals instead:

- **Dragged data.** The client hands its own data to whatever is dragged, so the mod dispatches `dragstart` and `dragend` on a Bag item or a filled slot and reads the payload. The client's handlers also record the drag in `window._OBJ_DRAG_`, which its `dragover` handlers read to allow a drop, so the mod puts back the record of a drag the player is making, and reads a slot again only when it shows a change.
- **Bag tabs.** The Bag draws only its open tab, so listing it opens each tab in turn (`mousedown`), reopens the player's and puts back the elements shown before, all within one task so nothing is painted in between. Putting them back keeps the player's selected item.
- **The saved Bag tab.** The Bag highlights no tab until the player taps one, so which tab it opened on is read from the client's saved `InventoryV3` preference in `localStorage`.
- **The drag in progress.** A stack on a tab that is not open changes without a trace in the page, so the Use list is also read again every two seconds. That timed read waits while the client's `window._OBJ_DRAG_` says a drag is under way.

A client update that changes the drag handlers leaves the Use and Equip lists empty and hides the level control.
