# Mobile Minimal UI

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

**Phone layout**:
The arrangement the **HUD** and **Windows** take on a short landscape screen (the Xiaomi 15 is 822x370 CSS px, 320 with a browser toolbar). It applies through one media condition, `PHONE_MEDIA` in `client/phone-layout.js`, which can never match the tablet. The whole **HUD** is drawn at 80% of the tablet size (`PHONE_HUD_SCALE`).
_Avoid_: Mobile layout (the mod's Auto / On / Off layout preference decides whether the mod runs at all)

**Skill Orb**:
A circular skill shortcut button (`F1`–`F4`) inside the **Action Cluster** that supports tap-to-cast and press-and-drag aiming.
_Avoid_: Skill button, ability slot

**Shortcut Slot**:
One of the 36 places that can each hold a skill or an item for quick use.
_Avoid_: hotbar, quick slot, skill slot. The one allowed use of "quick slot" is the label of the `Quick Slot` button, which the spec names: it opens the **Shortcut Slots** window holding the selected skill or item.

**Shortcut Row**:
A set of nine **Shortcut Slots** (`F1`–`F9`). There are four, and the **HUD** shows one at a time.
_Avoid_: hotbar page, skill bar

**Shortcut Slots**:
The **Window** that shows all four **Shortcut Rows**, where the player fills and clears each **Shortcut Slot**.
_Avoid_: Shortcuts (the **Settings Hub** tab for keyboard bindings), hotbar editor, assign window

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

**Cash Shop**:
The in-game premium storefront window where players browse categorized items, manage a purchase cart, and buy items using **Cash Points** and **Free Points**.
_Avoid_: Cash Store, Mall, Item Mall

**Cash Points**:
The primary paid currency spent in the **Cash Shop**.
_Avoid_: Premium points, CP, real money points

**Free Points**:
The secondary promotional currency that can be applied toward **Cash Shop** purchases alongside or instead of **Cash Points**.
_Avoid_: Kafra Points, KP, bonus points

**Menu Drawer**:
The secondary navigation popover opened from the HUD `Menu` button, presenting a touch-friendly tile grid of non-combat windows and system entry points.
_Avoid_: Menu list, hamburger menu, main menu

**Settings Hub**:
The unified tabbed configuration window that consolidates system exit actions, graphics, audio, the client's in-game command toggles (such as `/aura`), display & UI scale, movement controls, and keyboard shortcuts.
_Avoid_: Escape menu, Game Options popup, Options dialog

**World Map**:
The framed interactive map modal displaying Midgard regions, dungeon connections, optional monster spawn overlays, and a touch-friendly region inspector.
_Avoid_: Fullscreen map, Midgard overlay

**Party & Friends**:
The social window with dedicated Friends and Party views, member status rows, and touch-friendly social actions.
_Avoid_: Friend/Party window, PartyFriends

**Expanded Chat**:
The full chat history and channel-composer drawer opened from the HUD chat preview or **Menu Drawer**.
_Avoid_: ChatBox, chat popup

**Emoticon Picker**:
The compact floating grid popover (`Alt+L`) for sending character emoticons with large touch tiles and optional auto-close on tap.
_Avoid_: Emoticon window, emoji popup

**Guild**:
The centered HUD-safe tablet modal (`Alt+G`) for managing guild info, members, positions, skills, expulsion, and notices.
_Avoid_: Guild panel, Alt+G window

**Achievements**:
The centered HUD-safe tablet modal (`Alt+K`) displaying achievement categories, progress bars, reward badges, and title/reward actions.
_Avoid_: Achievement window, Alt+K popup

**Chat Room**:
The tablet modal (`Alt+C`) for creating a player chat room (`ChatRoomCreate`) or participating in an active room (`ChatRoom`).
_Avoid_: Pub, chatroom dialog

**NPC Dialogue**:
The center-safe RPG dialogue card (`NpcBox`) and full-width pill choice sheet (`NpcMenu`) rendered above the bottom HUD controls.
_Avoid_: NPC popup, dialog box

**NPC Store**:
The tablet shop window (`NpcStore`) for buying from or selling to NPCs using touch quantity steppers and a cart summary.
_Avoid_: Shop window, NPC vendor

**Trade**:
The two-panel player-to-player exchange window (`Deal`) showing Your Offer and Partner Offer with Zeny quick-amount chips and lock/confirm controls.
_Avoid_: Deal window, trade popup

**Bank**:
The centered Zeny deposit and withdrawal window (`Bank`) with balance display and quick-amount chips. Opened from the Menu Drawer or the bag, which also shows carried Zeny.
_Avoid_: Kafra Bank, bank dialog

**Mail (RODEX)**:
The split-pane mail window (`Rodex`) with Inbox/Reader tabs, item and Zeny attachment claiming, and a Compose view.
_Avoid_: Rodex popup, mail box

**Character Window**:
The single window opened from the player card, holding **Equipment** and **Status** side by side.
_Avoid_: triple dock, stacked windows

**Equipment**:
The items the character is currently wearing, and the slots that hold them.
_Avoid_: gear window, inventory

**Status**:
The character's base attributes, the points available to raise them, and the combat values derived from them.
_Avoid_: stats popup

**Refine**:
Raising an item's plus level by spending materials and Zeny, with a chance of failure.
_Avoid_: upgrade, forge

**Enchant**:
Adding or changing the bonus effects held in an item's slots. Does not change its plus level.
_Avoid_: card compounding, refine

**Grade Enhancement**:
Raising an item's grade (D, C, B, A).
_Avoid_: enchant, refine

**Theme**:
The player's chosen color appearance, Light or Dark, for every **Window** and **Pregame Screen**. It does not change the **HUD**, which has its own **HUD Theme**.
_Avoid_: skin, color mode

**HUD Theme**:
The player's chosen color appearance, Light or Dark, for the **HUD**. It is a separate choice from the **Theme**, and either can be Light while the other is Dark.
_Avoid_: HUD skin, HUD mode

**HUD**:
The controls and readouts that float over the game world during play, such as the **Movement Joystick**, the **Action Cluster** and the HP/SP frame. Its colors follow the **HUD Theme**, not the **Theme**.
_Avoid_: overlay, game UI

**Window**:
A panel the player opens over the game world and closes again, such as the **Character Window**, the **Settings Hub** or an **NPC Dialogue**.
_Avoid_: modal, popup

**Pregame Screen**:
A screen shown before entering the game world: login, character selection and character creation.
_Avoid_: auth screen, title screen
