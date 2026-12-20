# mobile-minimal-ui

Tablet/Mobile MOBA Minimal Frost + Dark Fantasy RPG UI mod for Ragnarok Offline.

## Development & Sync Workflow

- Edit mod files here in `E:\Ro_Offline_Again\moba-minimal-ui\`.
- **Do NOT modify** core application source code in `E:\Ro_Offline_Again\ragnarokoffline.app`.
- Run `.\sync-to-app.ps1` after edits. It runs `node --check` on all `client/*.js` files and copies:
  1. `mod.json`, `client/*` and `data/` (login/loading screen art) -> `%APPDATA%\Ragnarok Offline\state\mods\mobile-minimal-ui\`
  2. `client/*` (flat at root) -> `%APPDATA%\Ragnarok Offline\state\assets\plugins\mobile-minimal-ui\`
- Click **Apply & restart** in the Ragnarok Offline desktop app after syncing (`robrowser-remoteclient` on `:3338` caches files in memory).

## Testing in the Live Game

- This is a test server: the local GM test account may use any GM command when a check needs a specific place, item or character state, including changing class and raising levels (e.g. `@warp`, `@item`, `@refineui`, `@jobchange`, `@blvl`, `@jlvl`).
- Test accounts and the live proxy (`node dev/server.mjs`) are described in `AGENTS.md`; their passwords are in `AGENTS.local.md` at the main checkout (ignored by git).

## Reference Contracts (Read-Only)

- `E:\Ro_Offline_Again\ragnarokoffline.app\patches\client\PregameViews.mjs`
- `E:\Ro_Offline_Again\ragnarokoffline.app\patches\client\ExtensionBridge.mjs`
- `E:\Ro_Offline_Again\ragnarokoffline.app\docs\MODDING.md`

## Agent skills

### Issue tracker

Issues and specs live as GitHub issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at the repo root). See `docs/agents/domain.md`.
