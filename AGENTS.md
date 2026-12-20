# Project Instructions

See [CLAUDE.md](./CLAUDE.md) for the full mod development and sync workflow.

## Read-Only Project Reference

- `E:\Ro_Offline_Again\ragnarokoffline.app` is a **read-only project reference**.
- **Do NOT modify, create, delete, or commit any files** inside `E:\Ro_Offline_Again\ragnarokoffline.app` (including `.gitignore`, `CLAUDE.md`, `AGENTS.md`, or any source/docs files).
- Use `ragnarokoffline.app` only for reading contracts, patches, and reference behavior. If CodeGraph is initialized there, keep `.codegraph/` ignored via `.git/info/exclude` rather than modifying the repo's `.gitignore`.

## Git Worktrees

- Always create new Git worktrees inside `.worktrees/` at the repository root (e.g., `.worktrees/<branch-or-task-name>`), never outside the repo or in other directories.
- `.worktrees/` is already listed in `.gitignore`; keep it ignored and never commit worktree directories.

## Live Game Proxy (`dev/server.mjs`)

- `dev/server.mjs` is a local live-reload dev proxy and UI harness server (`node dev/server.mjs`).
- Listens on `http://127.0.0.1:4173/` (override with `PORT`) and proxies HTTP + WebSocket game traffic to Ragnarok Offline at `http://127.0.0.1:3338` (override with `TARGET`).
- Intercepts `/mobile-minimal-ui/*` requests and serves them live from `./client/` with `Cache-Control: no-store`, allowing instant UI testing in the browser without running `sync-to-app.ps1` + **Apply & restart** on every edit.
- Also serves `/dev/*` and `/client/*` directly (including the standalone UI harness at `http://127.0.0.1:4173/dev/harness.html`).

## Verification Before Handoff

- Before reporting any UI change as complete for the user to check, **verify it visually** in a real browser (using `dev/server.mjs` + `http://127.0.0.1:4173/dev/harness.html`, adding/updating mock components in `dev/harness.html` if needed) in addition to running `.\sync-to-app.ps1` (`node --check`).
- **Live Game E2E Verification**: When Ragnarok Offline (`127.0.0.1:3338`) is running, you can also test directly against the live game at `http://127.0.0.1:4173/` via the `browser` subagent using the local test account (`onew`, character `Leonard`) or local GM test account (`ragnarok`), or the second GM test account (`mobagm2`) when a check needs two players. Reloading the browser tab (`F5`) immediately serves updated `./client/` files through `dev/server.mjs` without needing **Apply & restart**.
- **Test account passwords**: kept in `E:\Ro_Offline_Again\moba-minimal-ui\AGENTS.local.md`, which git ignores, so a new worktree does not have its own copy: read it at that path. Never write a password into a tracked file, an issue or a pull request.
- Inspect the rendered result and **attach or link the verification screenshot** in your response so the user can see that the layout and behavior were verified.
