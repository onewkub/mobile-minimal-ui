// Window and Pregame Screen styles take their colors from the Theme tokens. A literal color
// there is a bug in one of the Themes, so it fails here.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const clientDir = new URL("../client/", import.meta.url);

/** Permanent: these may always write literal colors. */
const EXEMPT = Object.freeze({
  "hud.js": "HUD, the same in either Theme",
  "hud-css.js": "HUD parts of the client's own components",
  "theme-tokens.js": "token definitions",
  "icons.js": "artwork",
});

/**
 * Not converted to Theme tokens yet. This list only shrinks: converting a file means deleting
 * its line, and nothing new is ever added.
 */
const PENDING = Object.freeze([
  "char-create.js",
  "char-select.js",
  "fullscreen.js",
  "win-achievement.js",
  "win-cashshop.js",
  "win-chat.js",
  "win-chatroom.js",
  "win-emoticons.js",
  "win-enchant.js",
  "win-grade.js",
  "win-guild.js",
  "win-inv.js",
  "win-item-info.js",
  "win-menu.js",
  "win-npc.js",
  "win-party-friends.js",
  "win-quest.js",
  "win-refine.js",
  "win-rodex.js",
  "win-skills.js",
  "win-trade-bank.js",
  "win-worldmap.js",
]);

const NAMED_COLORS = `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond
  blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson
  cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta
  darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray
  darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick
  floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey
  honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon
  lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink
  lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow
  lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple
  mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue
  mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
  palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue
  purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna
  silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato
  turquoise violet wheat white whitesmoke yellow yellowgreen`.trim().split(/\s+/);

const HEX = /(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
// A literal number inside the function: `rgb(${r}, ...)` is computed, not a palette color.
const COLOR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]/gi;
const NAMED = new RegExp(`(?<![\\w-])(?:${NAMED_COLORS.join("|")})(?![\\w-])`, "gi");
// Named colors only count where a color value goes, so `white-space` or a "Red Potion" do not.
const VALUE_SITES = [
  /(?<![\w-])(?:[\w-]*color|background(?:-image)?|border(?:-(?:top|right|bottom|left))?|outline|box-shadow|text-shadow|fill|stroke|filter)\s*:([^;{}]*)/gi,
  /\.style\.\w+\s*=\s*["'`]([^"'`]*)/g,
  /setProperty\(\s*["'][\w-]+["']\s*,\s*["'`]([^"'`]*)/g,
  /\b(?:fill|stroke|stop-color|fillStyle|strokeStyle)\s*=\s*["'`]([^"'`]*)/g,
];

/** Literal colors in a source file, as `line: color`. Inline images are artwork and ignored. */
function literalColors(source) {
  // Blank out in place so that line numbers stay true.
  const blank = (match) => match.replace(/[^\n]/g, " ");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(["'])data:(?:(?!\1).)*\1/g, blank);
  const found = [];
  const add = (index, color) => found.push(`${code.slice(0, index).split("\n").length}: ${color}`);
  for (const pattern of [HEX, COLOR_FUNCTION]) {
    for (const match of code.matchAll(pattern)) add(match.index, match[0]);
  }
  for (const site of VALUE_SITES) {
    for (const match of code.matchAll(site)) {
      const value = match[1].replace(/--[\w-]+|url\([^)]*\)|\$\{[^}]*\}?/g, blank);
      for (const named of value.matchAll(NAMED)) {
        add(match.index + match[0].length - match[1].length + named.index, named[0]);
      }
    }
  }
  return found;
}

const clientFiles = fs.readdirSync(clientDir).filter((file) => file.endsWith(".js"));
const colorsIn = (file) => literalColors(fs.readFileSync(new URL(file, clientDir), "utf8"));

test("the guard catches literal colors however they are written", () => {
  for (const source of [
    "color: #fff;",
    "background: #0f172a !important;",
    "border: 1px solid rgba(148, 197, 255, 0.34);",
    "color: hsl(210 40% 98%);",
    "color: white !important;",
    "border-bottom: 1px solid red;",
    "background:\n  linear-gradient(90deg, navy, var(--moba-c-titlebar-to));",
    'el.style.setProperty("color", "gold", "important");',
    'el.style.background = "black";',
    '<path fill="white"/>',
    '<span style="color:#fecaca;">',
  ]) {
    assert.equal(literalColors(source).length, 1, source);
  }
});

test("the guard leaves tokens, keywords, selectors and inline images alone", () => {
  for (const source of [
    "color: var(--moba-c-text) !important;",
    "background: transparent; color: inherit; stroke: currentColor;",
    "white-space: nowrap;",
    'button.textContent = "Red Potion";',
    ":host #Bank, #win_msg, #NpcStore { display: none; }",
    'background-image: url("data:image/svg+xml,%3Cpath stroke=\'#ffffff\' fill=\'white\'/%3E");',
    'el.style.setProperty("color", `rgb(${r}, ${g}, ${b})`);',
    'const RGB = /rgba?\\((\\d+),\\s*(\\d+)/;',
    '"&#39;"',
    "/* was #38bdf8 */",
  ]) {
    assert.deepEqual(literalColors(source), [], source);
  }
});

test("no literal color outside the exempt and pending files", () => {
  const offenders = clientFiles
    .filter((file) => !(file in EXEMPT) && !PENDING.includes(file))
    .flatMap((file) => colorsIn(file).map((hit) => `${file}:${hit}`));
  assert.deepEqual(offenders, [], "use a token from client/theme-tokens.js");
});

test("every pending file still needs converting", () => {
  const stale = PENDING.filter((file) => !clientFiles.includes(file) || colorsIn(file).length === 0);
  assert.deepEqual(stale, [], "delete these from PENDING");
});

test("every exempt file exists", () => {
  assert.deepEqual(Object.keys(EXEMPT).filter((file) => !clientFiles.includes(file)), []);
});

const HUD_FILES = ["hud.js", "hud-css.js"];

test("the HUD reads no Theme token, so it looks the same in either Theme", () => {
  for (const file of HUD_FILES) {
    const source = fs.readFileSync(new URL(file, clientDir), "utf8");
    assert.doesNotMatch(source, /--moba-[ct]-/, file);
  }
});

test("only the HUD reads the Glass blur setting directly, so Light Windows never blur", () => {
  const offenders = clientFiles
    .filter((file) => !HUD_FILES.includes(file) && file !== "theme-tokens.js")
    .filter((file) => /var\(\s*--moba-blur-/.test(fs.readFileSync(new URL(file, clientDir), "utf8")));
  assert.deepEqual(offenders, [], "use var(--moba-t-win-blur-*, none)");
});
