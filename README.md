# mobile-minimal-ui

Tablet / Mobile MOBA-style UI mod for **Ragnarok Offline** (`>=1.8.0`), with a **Light** and a **Dark** Theme.

## Install

### From a release zip

1. Download `mobile-minimal-ui-v<version>.zip` from Releases and **extract it**.
2. In the app, open **Settings → Mods → Add mod from folder…**, choose **A folder…** and pick the extracted `mobile-minimal-ui` folder.
3. Click **Apply & restart**, then open the game again: the mod loads when the game opens.

Choosing the zip itself fails on Windows: the app cannot unpack the Korean names of the login background files. Maintainers build the zip with `.\package-release.ps1`.

### From source

Needs Windows, the [Ragnarok Offline](https://github.com/Flux159/ragnarokoffline.app) app (`>=1.8.0`) and [Node.js](https://nodejs.org/).

1. Clone or download this repository.
2. In its folder, run this from PowerShell:
   ```powershell
   .\sync-to-app.ps1
   ```
3. Click **Apply & restart** in the Ragnarok Offline app, then open the game again: the mod loads when the game opens.

The UI turns on by itself on touch devices; see [Layout Activation](#layout-activation) to force it on or off. The Prontera NPC mods are optional and installed separately: see [mods/README.md](mods/README.md).

## Screenshots

Taken from the dev harness, so every item, skill and map is a stand-in and no Gravity asset is shown. To take them again, run `node dev/capture-screenshots.mjs`.

![Touch HUD with joystick, skill orbs, HP/SP, minimap and Compact Chat Bar](docs/screenshots/hud.png)

| Character Window | Equip + Inventory |
| --- | --- |
| ![Equipment and Status side by side](docs/screenshots/character.png) | ![Equipment and Inventory, Light Theme](docs/screenshots/equip-inventory.png) |

| Dark Theme | Skill Tree |
| --- | --- |
| ![Equipment and Inventory, Dark Theme](docs/screenshots/equip-inventory-dark.png) | ![Skill Tree, Dark Theme](docs/screenshots/skill-tree.png) |

## Features

- **MOBA Touch HUD (`client/hud.js`)**:
  - 8 switchable skill orbs (`F1–F8`) with drag-to-aim ground casting
  - Top-left HP / SP player frame and top-right MiniMap + Buff icons
  - Quick toolbar (`Bag`, `Equip`, `Skills`, `Quest`, `Shop`, `Menu`)
- **NPC names (`client/npc-names.js`)**:
  - Every nearby NPC has a name popup over its head, like a Chat Room's, since a finger cannot hover; tap the popup to talk. An NPC's sign (a waiting room with no seats) is hidden while its name is up; a room that can be joined stays, under the name. Switch it under **Display & Scale → NPC Names**
- **Walk marker (`client/walk-marker.js`)**:
  - A tap on the ground puts a thin ring on the cell the character is walking to, until it gets there
  - While a finger is in use, the client's green corners are hidden (`client/ground-selector.js`): they stay where the finger was on screen, not on the ground
- NPC names and the walk marker rely on the app's test hook (`localStorage.roAgent`, `client/app-hook.js`), which is not part of the mod API, so an app update may bring back hover-only names and drop the marker. Turning the mod off leaves the flag set on that device
- **Redesigned Split-Screen Windows (`client/windows.js`)**:
  - **54% / 46% Split Layout** with top HUD clearance so windows never overlap the HP/SP frame or top-right toolbar
  - **Character Window**: `Equip` and `Status` open side by side; with `Inventory` open beside `Equip`, `Status` stays underneath
  - **Readable Status Panel**: `13.5px` tabular typography, larger `+` upgrade buttons, and compact rows
  - **Clean Context-Aware Inventory Footer**: One `Quick Slot` button (hidden on the `Etc` tab) opens **Shortcut Slots** holding the picked item, and one tap places it in any of the 36 slots; **Assign** in the Skill Tree does the same for a skill
  - Styled modals, item info / card illustration viewer, skill tree, storage, and login screen
- **Custom Pregame Views (`client/char-select.js`, `client/char-create.js`)**:
  - Character selection and character creation screens in either Theme
- **Login & Loading Screens (`data/`)**:
  - AI-generated Prontera login background and 10 Midgard loading screens (1024×768), the same in either Theme and on every device
  - Formerly the separate `custom-screens` mod, which can be switched off in Settings → Mods

## Themes

Pick the **Theme** under **Theme** in the Settings Hub. It changes as soon as you tap it, open Windows included, and is remembered on this device.

- **Light** (default): modelled on the game's classic windows, with opaque white surfaces, a periwinkle title bar and navy text.
- **Dark**: the mod's dark glass look. A Dark choice made earlier stays Dark.

The Theme covers Windows and the login, character selection and character creation screens. The HUD (joystick, action buttons, HP/SP, minimap, toolbar, aim reticle and Compact Chat Bar) stays dark glass in both, so it reads over any map. **Glass Blur** affects only the HUD and Dark.

## Project Structure

```text
mobile-minimal-ui/
├── mod.json            # Mod metadata (name, version, app >=1.8.0, era: any)
├── sync-to-app.ps1     # Syntax-checks client/*.js and copies files to Ragnarok Offline state
├── CLAUDE.md           # Local development notes
├── data/texture/       # Login background and loading screens (keep the Korean folder name as is)
└── client/
    ├── index.js        # Entry point, viewport vars, cursor handling, lifecycle hooks
    ├── hud.js          # MOBA touch HUD & skill orbs
    ├── windows.js      # Window pairing, split layouts, Status/Equip/Inventory styling
    ├── theme.js        # Theme preference and shared Window styles
    ├── theme-tokens.js # Light and Dark color tokens
    ├── icons.js        # Embedded UI icons
    ├── hair-colors.js  # Hair color swatches
    ├── char-select.js  # Character selection view
    └── char-create.js  # Character creation view
```

## Development & Sync Workflow

1. Edit files under `client/` or `data/` in this repository.
2. Run the sync script from PowerShell:
   ```powershell
   .\sync-to-app.ps1
   ```
   This runs `node --check` on every `client/*.js` file and copies the mod to:
   - `%APPDATA%\Ragnarok Offline\state\mods\mobile-minimal-ui\`
   - `%APPDATA%\Ragnarok Offline\state\assets\plugins\mobile-minimal-ui\`

   `data/` goes to the `mods\mobile-minimal-ui\` folder only.
3. Click **Apply & restart** in the Ragnarok Offline desktop app so `robrowser-remoteclient` reloads the updated assets.

## Layout Activation

By default (`mode: "auto"`), the UI activates on touch devices with `min(screen.width, screen.height) <= 900`. You can also force it on or off via `localStorage`:

```js
localStorage.setItem("ragnarok:plugin:mobile-ui:layout", JSON.stringify({ mode: "on" }));
```

## License

Copyright (C) 2026 onewkub

This project is free software under the [GNU General Public License v3.0](LICENSE), with no warranty.

## Credits

- [rAthena](https://github.com/rathena/rathena) (GPL-3.0): the skill data in `client/skill-prereqs.js` and `client/skill-targets.js` is generated from its database files, and scripts under `mods/` include copies and adaptations of its NPC scripts. The original authors are named in the script headers, among them Euphy, Kisuka and TyrNemesis^.
- [roBrowserLegacy](https://github.com/MrAntares/roBrowserLegacy) (GPL-3.0): the game client this mod runs in.
- [Ragnarok Offline](https://github.com/Flux159/ragnarokoffline.app): the desktop app and its mod API.

This is an unofficial fan project, not affiliated with or endorsed by Gravity Co., Ltd. Ragnarok Online and its assets belong to their owners.
