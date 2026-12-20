# The HUD Has Its Own Light or Dark Choice

Status: accepted

[ADR 0004](0004-light-theme-for-windows-only.md) kept the **HUD** dark glass because white controls are hard to see over bright maps and large white buttons get in the way during combat. The player asked for a light HUD anyway, so we add a **HUD Theme**, Light or Dark, chosen in the **Settings Hub** separately from the **Theme**. It starts Dark: the Theme starts Light, and one shared setting would have turned every existing player's HUD light on update. Light is translucent white glass with navy text, which lets the game world show through.

## Considered Options

- **One Theme for Windows and HUD**: one setting fewer, but the HUD would change by itself for players who never asked, and nobody could keep light Windows with a dark HUD.
- **An opaque classic look, like Light Windows**: sharper, but hides more of the fight.
- **A periwinkle fill with white text**: stands out best against snow, but does not read as a light HUD.

## Consequences

- HUD colors come from HUD tokens of their own. A literal color in the HUD is a bug in one of the two HUD Themes, and Window styles do not read HUD tokens.
- Some colors are the same in either HUD Theme: the Attack button, the bar fills, everything that aims or cancels a cast, and the announcement bar, whose text colors the server picks for a dark background.
- Over a very bright map the edges of Light HUD controls are told apart mainly by their border and shadow. Dark stays the default for that reason too.
- The **Menu Drawer** and the **Shortcut Slots** Window are Windows: they follow the Theme, not the HUD Theme.
