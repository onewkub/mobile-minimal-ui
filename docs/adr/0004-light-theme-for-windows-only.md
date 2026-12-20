# Light Theme for Windows and Pregame Screens, Not the HUD

Status: accepted. The part that keeps the HUD dark in every case is superseded by [ADR 0005](0005-hud-has-its-own-light-or-dark-choice.md).

The mod's dark glass look did not match the game's own white windows with periwinkle title bars, so we add a **Light** Theme modelled on those classic windows and keep **Dark** as a choice in the **Settings Hub**, with Light as the default. The Theme applies to **Windows** and **Pregame Screens** only: the **HUD** stays dark glass in both, because white controls are hard to see over bright maps and large white buttons get in the way during combat.

## Considered Options

- **Replace Dark with Light**: less to maintain, but no way back. Both options require moving the hardcoded colors into shared tokens, so keeping Dark adds little.
- **A light HUD as well**: consistent, but loses contrast against the game world.
- **Light frosted glass or parchment palettes**: further from the game's own look than the classic window style.
- **Reuse the game's window bitmaps**: the title bar is only 17px tall and blurs when scaled up on a tablet, so the classic look is redrawn in CSS.

## Consequences

- Colors in Windows and Pregame Screens come from Theme tokens. A literal color there is a bug in one of the two Themes.
- The adjustment that lightens the game's dark text for dark surfaces applies to the Dark Theme only; Light shows the game's own text colors, with one exception below.
- The exception: chat lines, and server colors picked for a dark background (such as the green of a Grade result), are darkened on Light so that they read on white. Switching to Dark gives them their own colors back.
- Light Windows are opaque, so the Glass blur setting affects only the HUD and the Dark Theme.
- The Refine forge art stays dark, framed as a scene inside a light Window.
