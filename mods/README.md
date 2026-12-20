# Server mods

Ragnarok Offline server mods. They are separate from the UI mod at the root of this repo, and `sync-to-app.ps1` does not copy them.

| Mod | Contents |
| --- | --- |
| `prontera-hub` | Prontera row y=188: Prontera Services (reset, Cash Point exchange, platinum skills), Kafra, Buff & Heal; hides entity signboards |
| `prontera-shops` | Shop NPCs at x=147 and x=164, Cash Shop window entries, Shop Street, a fixed Card Remover |

## Install

1. Copy both folders to `%APPDATA%\Ragnarok Offline\state\mods\`.
2. In Settings → Mods, turn them on and turn off the mods they replace: `prontera-zone-labels`, `prontera-buffer`, `prontera-save`, `cash-exchange`, `platinum-skills`, `cosmetic-quest-shop`, `prontera-item-mall`, `essential-cash-shop`, `ocp-cash-shop`, `ocp-class3-shop`, `ep-weapons-hub`.
3. Apply & restart.

## Script functions need `callfunc`

The app loads mod scripts before rAthena's `Global_Functions.txt`, so a direct `F_Name(...)` call fails to parse and the NPC does not appear. Use `callfunc("F_Name", ...)`. Only a full restart proves a script fix.

`friendlier-refine` is not kept here. It needs the same change in `npc/suhnbi.txt` and `renewal/npc/holink.txt`, and an update of that mod may undo it:

```
F_getpositionname(.@indices[.@i])   ->   callfunc("F_getpositionname", .@indices[.@i])
```
