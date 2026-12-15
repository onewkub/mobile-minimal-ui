# Project Instructions

See [CLAUDE.md](./CLAUDE.md) for the full mod development and sync workflow.

## Read-Only Project Reference

- `E:\Ro_Offline_Again\ragnarokoffline.app` is a **read-only project reference**.
- **Do NOT modify, create, delete, or commit any files** inside `E:\Ro_Offline_Again\ragnarokoffline.app` (including `.gitignore`, `CLAUDE.md`, `AGENTS.md`, or any source/docs files).
- Use `ragnarokoffline.app` only for reading contracts, patches, and reference behavior. If CodeGraph is initialized there, keep `.codegraph/` ignored via `.git/info/exclude` rather than modifying the repo's `.gitignore`.

## Git Worktrees

- Always create new Git worktrees inside `.worktrees/` at the repository root (e.g., `.worktrees/<branch-or-task-name>`), never outside the repo or in other directories.
- `.worktrees/` is already listed in `.gitignore`; keep it ignored and never commit worktree directories.
