# MOBA Minimal UI

A mobile and tablet HUD overlay mod for Ragnarok Offline that provides MOBA-style touch controls and streamlined windows.

## Language

**Movement Joystick**:
The left-hand directional thumb control used to move the character.
_Avoid_: Left controller, D-pad, left pad

**Action Cluster**:
The right-hand group of combat and utility controls including Attack, Skill Orbs, Item Slots, Talk, Loot, and Row Switcher.
_Avoid_: Right controller, skill pad, right pad

**Edge Inset**:
The distance between a HUD control group and the viewport edges, inclusive of device safe-area insets.
_Avoid_: Margin, padding, offset

**Skill Orb**:
A circular skill shortcut button (`F1`–`F4`) inside the **Action Cluster** that supports tap-to-cast and press-and-drag aiming.
_Avoid_: Skill button, ability slot

**Aim Reticle**:
The on-screen targeting ring and tether line controlled by dragging a **Skill Orb** to place ground AoE skills or pick a specific target.
_Avoid_: Crosshair, cursor overlay

**Skill Tree**:
The visual node-and-connector graph of a job's skills showing prerequisite paths and skill progression states (Locked, Unlockable, Learned, Maxed).
_Avoid_: Skill grid, skill panel, flat skill list

**Skill Node**:
An individual skill tile within the Skill Tree displaying its icon, current/max level, and unlock state, which can be tapped to select and inspect.
_Avoid_: Skill card, skill row, skill cell

**Skill Detail Bar**:
The contextual panel (side-docked in landscape, bottom-docked in portrait) showing the selected Skill Node's name, missing prerequisites, level-up control, info trigger, and active skill actions.
_Avoid_: Skill footer, bottom sheet, info popup
