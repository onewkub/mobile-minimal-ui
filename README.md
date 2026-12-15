# moba-minimal-ui

Tablet / Mobile **Minimal Frost + Dark Fantasy RPG** UI mod for **Ragnarok Offline** (`>=1.8.0`).

## Features

- **MOBA Touch HUD (`client/hud.js`)**:
  - 8 switchable skill orbs (`F1–F8`) with drag-to-aim ground casting
  - Top-left HP / SP player frame and top-right MiniMap + Buff icons
  - Quick toolbar (`Bag`, `Equip`, `Skills`, `Quest`, `Shop`, `Menu`)
- **Redesigned Split-Screen Windows (`client/windows.js`)**:
  - **54% / 46% Split Layout** with top HUD clearance so windows never overlap the HP/SP frame or top-right toolbar
  - **Live Character + Stat View**: Open `Equip` (53% top-left) + `Status` (47% bottom-left) + `Inventory` (right) simultaneously to see Base Stats and Combat Stats update live while swapping gear
  - **Readable Status Panel**: `13.5px` tabular typography, larger `+` upgrade buttons, and compact rows
  - **Clean Context-Aware Inventory Footer**: Collapses `Set F1–F4` into a single `Quick Slot ▾` popover on `Use` / `Fav` tabs and hides it on `Eqp` / `Etc` tabs
  - Styled modals, item info / card illustration viewer, skill tree, storage, and login screen
- **Custom Pregame Views (`client/char-select.js`, `client/char-create.js`)**:
  - Minimal Frost character selection and character creation screens

## Project Structure

```text
moba-minimal-ui/
├── mod.json            # Mod metadata (name, version, app >=1.8.0, era: any)
├── sync-to-app.ps1     # Syntax-checks client/*.js and copies files to Ragnarok Offline state
├── CLAUDE.md           # Local development notes
└── client/
    ├── index.js        # Entry point, viewport vars, cursor handling, lifecycle hooks
    ├── hud.js          # MOBA touch HUD & skill orbs
    ├── windows.js      # Window pairing, split layouts, Status/Equip/Inventory styling
    ├── theme.js        # Shared Frost theme tokens & styles
    ├── icons.js        # Embedded UI icons
    ├── char-select.js  # Character selection view
    └── char-create.js  # Character creation view
```

## Development & Sync Workflow

1. Edit files under `client/` in this repository.
2. Run the sync script from PowerShell:
   ```powershell
   .\sync-to-app.ps1
   ```
   This runs `node --check` on every `client/*.js` file and copies the mod to:
   - `%APPDATA%\Ragnarok Offline\state\mods\moba-minimal-ui\`
   - `%APPDATA%\Ragnarok Offline\state\assets\plugins\moba-minimal-ui\`
3. Click **Apply & restart** in the Ragnarok Offline desktop app so `robrowser-remoteclient` reloads the updated assets.

## Layout Activation

By default (`mode: "auto"`), the UI activates on touch devices with `min(screen.width, screen.height) <= 900`. You can also force it on or off via `localStorage`:

```js
localStorage.setItem("ragnarok:plugin:mobile-ui:layout", JSON.stringify({ mode: "on" }));
```
