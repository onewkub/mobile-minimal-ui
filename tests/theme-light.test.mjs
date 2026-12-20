// The Light Theme, seen through the theme module: what applying it puts on the document root.
import test from "node:test";
import assert from "node:assert/strict";
import { activeTheme, applyGlassBlurPref, applyTheme, chooseTheme, readThemePref } from "../client/theme.js";
import { buildChatCss } from "../client/win-chat.js";
import { buildCashShopCss } from "../client/win-cashshop.js";
import { buildSecondaryDialogsCss } from "../client/theme.js";

/** Applies a Theme to a fake document root and returns the properties it set. */
function applied(theme) {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  applyTheme(theme);
  delete globalThis.document;
  return vars;
}

/** `#rrggbb` or `rgb()/rgba()` as [r, g, b, a]. */
function parseColor(value) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  assert.ok(rgb, `not a plain color: ${value}`);
  const [r, g, b, a = 1] = rgb[1].split(",").map(Number);
  return [r, g, b, a];
}

const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];

function luminance([r, g, b]) {
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Color stops of a flat color or a gradient token. */
const stops = (value) => value.match(/#[0-9a-f]{6}|rgba?\([^)]+\)/gi);

/** Solid backgrounds a Window, its title bar, footer and panels are made of. */
const SURFACES = [
  "window-base", "dialog-bg", "controls-dialog-bg", "footer-solid-bg",
  "surface-top-94", "surface-top-96", "surface-top-97", "surface-top-98",
  "surface-bottom-96", "surface-bottom-98", "surface-bottom-99",
  "footerbar-base", "tabbar-bg", "rail-bg", "toolbar-bg",
  // Social Windows
  "popover-bg", "surface-top-95", "surface-bottom-97", "chat-panel-bg", "chatlog-bg", "composer-bg",
  "footer-bg-55", "footer-bg-65", "action-bar-bg", "rail-bg-35", "rail-bg-42", "rail-bg-45",
];

const TITLEBAR = ["titlebar-base", "titlebar-from", "titlebar-to", "titlebar-icon-from", "titlebar-icon-to", "titlebar-image", "titlebar-fill", "titlebar-icon-fill", "titlebar-solid-fill", "chat-header-bg"];

/** Translucent or solid tints that sit on a surface and carry ordinary text. */
const PANELS = [
  "cell-bg", "inset-bg", "skin-bg", "segment-bg", "option-bg",
  "fill-05", "fill-06", "fill-08", "fill-09", "fill-10", "fill-12",
  "well-25", "well-35", "well-42", "well-55", "well-62", "well-70", "well-72", "well-88", "well-92",
  // Social Windows
  "tab-idle-bg", "cell-bg-70", "card-bg", "cell-selected", "emote-cell-bg", "pill-bg",
  "field-bg-85", "field-bg-88", "button-bg-60", "button-bg-78",
];

const BODY_TEXT = ["text", "text-strong", "text-soft", "text-dim", "text-muted", "text-info", "text-label"];

// NPC and commerce Windows (#54).
SURFACES.push(
  "surface-top-95", "surface-bottom-97", "rail-bg-38", "rail-bg-42", "rail-bg-45", "cart-bg",
  "dialogue-bg", "footer-bg-75", "locked-bg",
);
PANELS.push(
  "cell-bg-55", "cell-bg-65", "cell-bg-72", "card-bg-62", "card-bg-65", "card-bg-68", "card-bg-72",
  "icon-bg-75", "icon-bg-85", "input-bg-72", "input-bg-85", "input-bg-86", "input-bg-88", "input-bg-90",
  "well-65", "well-75",
);
TITLEBAR.push("titlebar-base-85", "titlebar-base-88", "header-fill-78", "header-fill-80", "header-fill-85", "store-header-image");

const ACTION_FILLS = [
  "action-from-34", "action-from-42", "action-from-48", "action-from-50",
  "action-to-32", "action-to-38", "action-to-48", "action-to-50", "action-image",
];
const COMMERCE_PAIRS = [
  ["text-bright", [...SURFACES, ...PANELS]],
  ["accent-icon", ["window-base", "card-bg-68", "card-bg-72", "cart-bg", "header-badge-fill"]],
  ["text-zeny", ["cell-bg-72", "well-65", "zeny-badge-fill"]],
  ["text-dim", ["neutral-badge-fill"]],
  ["text-selected", ["accent-45"]],
  ["control-text", ["accent-14", "accent-20", "accent-22", "accent-45", "icon-bg-85", "card-bg-72"]],
  // Also the white close icon, which needs a solid backing.
  ["on-primary", [...ACTION_FILLS, "close-btn-bg", "close-btn-bg-08", "close-btn-bg-10"]],
  ["warning", ["input-bg-88", "card-bg-72"]],
  ["warning-text", ["withdraw-from", "withdraw-to"]],
  ["danger-text", ["danger-fill-55", "danger-fill-72", "danger-chip-bg"]],
  ["danger-text-soft", ["window-base", "cart-bg", "danger-tint-14", "danger-tint-18"]],
  ["on-danger", ["toast-danger-bg"]],
  ["success-text-soft", ["window-base", "success-fill-18"]],
  ["attach-badge-text", ["window-base", "attach-badge-fill", "icon-bg-85"]],
];

/** [text token, backgrounds it appears on]. */
const PAIRS = [
  ...BODY_TEXT.map((text) => [text, [...SURFACES, ...PANELS]]),
  ["text-slot-empty", ["well-42", "window-base"]],
  ["text-zeny", ["window-base", "footerbar-base", "well-55"]],
  ["success-text", ["window-base", "cell-bg", "footerbar-base"]],
  ["danger-text", ["window-base", "danger-fill-32", "danger-fill-42", "danger-fill-hover"]],
  ["warning", ["window-base", "cell-bg"]],
  ["warning-text", ["warning-fill"]],
  ["buying-text", ["window-base", "footerbar-base"]],
  ["titlebar-text", TITLEBAR],
  // Window titles take the body text color, and the Settings Hub header has a subtitle.
  ["text", TITLEBAR],
  ["titlebar-subtitle", TITLEBAR],
  ["footerbar-text", ["footerbar-base", "footerbar-image"]],
  ["control-text", ["control-base", "control-top-42", "control-bottom-68", "button-bg-72"]],
  ["control-text-strong", ["control-base", "control-top-36", "control-top-38", "control-bottom-60", "control-bottom-62", "button-bg-72"]],
  ["text-soft", ["button-bg-65", "button-bg-70", "close-bg"]],
  ["text-selected", ["accent-18", "accent-20", "accent-24", "accent-28", "accent-32", "accent-34", "accent-deep-28", "accent-deep-42", "accent-deep-55"]],
  ["on-primary", ["primary-from", "primary-to"]],
  ["disabled-text", ["disabled-fill"]],
  // Inventory, item info and Skill Tree
  ...["text", "text-label", "text-damaged", "text-accent"].map((text) => [text, ["grid-bg", "item-top-48", "item-bottom-68", "card-top-60", "card-bottom-82", "detail-bg"]]),
  ["text", ["item-top-52", "item-bottom-72", "badge-bg-84", "badge-bg-92", "node-locked-fill", "node-unlockable-fill", "node-learned-fill", "node-maxed-fill"]],
  ["text-soft", ["badge-bg-82", "button-bg-slate", "detail-bg", "tree-bg-42"]],
  ["text-dim", ["state-pill-bg", "tree-bg-56"]],
  ["text-muted", ["detail-bg", "tree-bg-46", "tree-bg-56"]],
  ["text-info", ["picker-bg"]],
  ["text-accent", ["accent-25", "tree-bg-56"]],
  ["text-maxed", ["badge-bg-82", "maxed-fill-22"]],
  ["text-met", ["tree-bg-56", "detail-bg"]],
  ["text-unmet", ["tree-bg-56", "warning-fill-12"]],
  ["success-soft-text", ["notice-fill-18"]],
  ["success-button-text", ["success-fill-28"]],
  ["on-primary", ["primary-fill-32"]],
  ["control-text", ["primary-fill-36", "primary-deep-28", "accent-24", "accent-deep-24", "accent-18"]],
  ["text-selected", ["accent-26", "accent-22"]],
  ["button-disabled-text", ["disabled-cover"]],
  ["primary-disabled-text", ["disabled-cover"]],
  // Refine, Grade Enhancement and Enchant.
  ["text-strong", TITLEBAR],
  ["accent", ["well-72"]],
  ["blessing-text", ["window-base"]],
  ["danger-text-soft", ["footerbar-base", "footerbar-image"]],
  ["text-highlight", ["footerbar-base", "footerbar-image"]],
  ["on-primary", ["again-from", "again-to"]],
  ["on-primary-zeny", ["primary-from", "primary-to"]],
  ["on-disabled", ["disabled-bg-45"]],
  ["on-disabled-zeny", ["disabled-bg-45"]],
  ["text-soft", ["notice-bg"]],
  ["server-good", ["notice-bg"]],
  ["danger-text-soft", ["notice-bg", "window-base", "fill-06", "accent-22"]],
  ["downgrade-text", ["fill-06", "accent-22"]],
  ["text-highlight", ["window-base"]],
  ["text-info-90", ["window-base"]],
  ["text-cost", ["window-base"]],
  ["text-strong", ["control-bg-50"]],
  ["grade-close-glyph", ["close-btn-bg"]],
  ["disabled-label", ["disabled-solid-bg"]],
  ["tab-disabled-text", ["tab-disabled-fill"]],
  ["text-entry-sub", ["list-bg"]],
  ["text-strong", ["list-bg", "socket-bg", "control-bg-55", "fill-07", "accent-25"]],
  ["text-dim", ["socket-bg", "window-base"]],
  ["on-primary", ["danger-toast-bg"]],
  ["on-danger-solid", ["danger-solid"]],
  // The enchant result card and the reset prompt.
  ...["text", "text-strong", "text-info", "text-muted", "danger-text-soft", "success-title"].map((text) => [text, ["prompt-bg", "prompt-bg-end"]]),
  // Social Windows
  ["text-placeholder", ["field-bg-85", "field-bg-88"]],
  ["online-text", ["card-bg", "cell-selected"]],
  ["accent-icon", ["card-bg", "cell-selected", "action-bar-bg"]],
  ["warning-soft-text", ["warning-fill-22"]],
  ["pager-disabled-text", ["pager-disabled-bg"]],
  ["close-x-text", ["close-btn-bg-10", "close-x-hover"]],
  ["on-primary", ["action-from-34", "action-from-42", "action-to-42", "action-to-55", "action-to-68"]],
  ["danger-text", ["danger-tint-18"]],
  ...COMMERCE_PAIRS,
  // The banner on the Refine forge: at work, succeeded, failed.
  ["scene-badge-text", ["banner-process-from", "banner-process-to", "banner-success-from", "banner-success-to", "banner-fail-from", "banner-fail-to"]],
];

// Menu destinations (#56): Menu Drawer, Quest windows, World Map, Achievements.
const MENU_PANELS = ["recess-bg", "card-bg", "inspector-bg", "rail-bg-42", "tabbar-bg-65", "tile-top", "tile-bottom", "tile-hover-bottom"];
PAIRS.push(
  ...BODY_TEXT.map((text) => [text, MENU_PANELS]),
  ["text", ["map-sea-top", "map-sea-mid", "map-sea-bottom", "preview-scrim-top", "preview-scrim-bottom", "tile-gold-bottom", "tile-gold-hover-bottom", "gold-fill-28"]],
  ["text-strong", ["overlay-btn-top", "overlay-btn-bottom", "preview-scrim-bottom"]],
  ["text-label", ["preview-scrim-bottom"]],
  ["text-dim", ["toggle-bg-72", "side-tab-bg", "gold-fill-16"]],
  ["text-soft", ["filter-bg", "well-72"]],
  ["text-muted", ["well-72"]],
  ["text-faint", ["recess-bg", "window-base"]],
  ["text-gold", ["window-base", "recess-bg", "fill-05", "accent-14"]],
  ["text-accent", ["card-bg", "window-base"]],
  ["gold-text", ["window-base", "gold-fill-16", "gold-fill-18", "tile-gold-bottom", "tile-gold-hover-bottom"]],
  ["badge-text", ["badge-bg"]],
  ["danger-text", ["badge-danger-bg"]],
  ["success-text", ["fill-06"]],
  ["titlebar-text", ["drawer-titlebar-bg", "titlebar-dense-base", "titlebar-dense-from", "titlebar-dense-to"]],
  ["close-glyph", ["close-btn-bg-08"]],
  ["on-primary", ["claim-bg"]],
);

const property = (name) => (/^((titlebar|footerbar)(-icon|-solid)?-(image|fill)|(tab-)?disabled-fill|disabled-cover|node-[a-z]+-fill|header-fill-\d+|action-image|store-header-image)$/.test(name) ? `--moba-t-${name}` : `--moba-c-${name}`);

test("applying the Light Theme puts opaque white Windows and navy text on the root", () => {
  const vars = applied("light");
  assert.equal(vars.get("--moba-c-window-base"), "#ffffff");
  const [r, g, b] = parseColor(vars.get("--moba-c-text"));
  assert.ok(b > r && b > g && luminance([r, g, b]) < 0.05, "text should be navy");
});

test("Light and Dark define exactly the same set of tokens", () => {
  assert.deepEqual([...applied("light").keys()].sort(), [...applied("dark").keys()].sort());
});

test("switching Theme replaces every token", () => {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  applyTheme("light");
  applyTheme("dark");
  delete globalThis.document;
  assert.deepEqual(vars, applied("dark"));
});

test("Light Window surfaces are opaque", () => {
  const vars = applied("light");
  for (const name of [...SURFACES, "titlebar-base"]) {
    assert.equal(parseColor(vars.get(property(name)))[3], 1, name);
  }
});

test("on Light a disabled button does not look like an enabled one", () => {
  const vars = applied("light");
  assert.notEqual(vars.get("--moba-c-disabled-text"), vars.get("--moba-c-control-text-strong"));
  assert.ok(vars.get("--moba-t-disabled-fill"));
});

test("Light text and surface pairs meet 4.5:1", () => {
  const vars = applied("light");
  const white = parseColor(vars.get("--moba-c-window-base"));
  const failures = [];
  for (const [text, backgrounds] of PAIRS) {
    const ink = parseColor(vars.get(property(text)));
    for (const background of backgrounds) {
      for (const stop of stops(vars.get(property(background)))) {
        const bg = over(parseColor(stop), white);
        const ratio = contrast(over(ink, bg), bg);
        if (ratio < 4.5) failures.push(`${text} on ${background}: ${ratio.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test("on Light chat lines lose the game's black text shadow; Dark keeps it", () => {
  assert.equal(applied("light").get("--moba-t-chat-line-shadow"), "none");
  assert.equal(applied("dark").get("--moba-t-chat-line-shadow"), "1px 1px 0 #000000");
  assert.match(buildChatCss({}), /#chatbox \.content \{[^}]*text-shadow: var\(--moba-t-chat-line-shadow\) !important/);
});

test("on Light the Cash Shop cart title loses the game's black text shadow; Dark keeps it", () => {
  assert.equal(applied("light").get("--moba-t-cart-title-shadow"), "none");
  assert.equal(applied("dark").get("--moba-t-cart-title-shadow"), "2px 2px 0 #000000");
  assert.match(buildCashShopCss({}), /\.panel-cart-header-title \{[^}]*text-shadow: var\(--moba-t-cart-title-shadow\) !important/);
});

test("choosing a Theme applies it at once and is what the next session reads", () => {
  const stored = new Map();
  globalThis.localStorage = {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  };
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };

  chooseTheme("light");
  assert.equal(vars.get("--moba-c-window-base"), "#ffffff");
  assert.equal(activeTheme(), "light");
  assert.equal(readThemePref(), "light");

  chooseTheme("dark");
  assert.equal(vars.get("--moba-c-window-base"), "rgba(12, 18, 32, 0.95)");
  assert.equal(activeTheme(), "dark");
  assert.equal(readThemePref(), "dark");

  delete globalThis.document;
  delete globalThis.localStorage;
});

test("Glass blur reaches the HUD in both Themes, and Windows only in Dark", () => {
  const vars = new Map();
  globalThis.document = {
    documentElement: { style: { setProperty: (name, value) => vars.set(name, value) } },
  };
  applyGlassBlurPref(true);

  applyTheme("light");
  assert.equal(vars.get("--moba-blur-md"), "blur(10px)", "HUD keeps the player's choice");
  for (const size of ["sm", "md", "lg"]) assert.equal(vars.get(`--moba-t-win-blur-${size}`), "none");

  applyTheme("dark");
  for (const size of ["sm", "md", "lg"]) {
    assert.equal(vars.get(`--moba-t-win-blur-${size}`), `var(--moba-blur-${size}, none)`);
  }
  delete globalThis.document;
});

test("the Refine forge stays a dark scene on Light, with a frame around it", () => {
  const light = applied("light");
  const dark = applied("dark");
  const scene = [...dark.keys()].filter((name) => name.startsWith("--moba-c-scene-"));
  // The drop shadow falls on the Window, so it is the only part of the scene that changes.
  for (const name of scene.filter((n) => n !== "--moba-c-scene-drop")) assert.equal(light.get(name), dark.get(name), name);
  assert.equal(dark.get("--moba-t-scene-outline"), "none");
  assert.notEqual(light.get("--moba-t-scene-outline"), "none");

  const art = parseColor(light.get("--moba-c-scene-bg"));
  const plate = over(parseColor(light.get("--moba-c-scene-shade-78")), art);
  for (const label of ["scene-name", "scene-remove-text"]) {
    const ratio = contrast(parseColor(light.get(`--moba-c-${label}`)), plate);
    assert.ok(ratio >= 4.5, `${label}: ${ratio.toFixed(2)}`);
  }
});

/** The stroke color of an inline icon held in a token. */
const stroke = (value) => `#${value.match(/stroke='%23([0-9a-f]{6})'/i)[1]}`;

test("on Light the quest eye and achievement trophy icons stand out from what they sit on", () => {
  const vars = applied("light");
  const white = parseColor(vars.get("--moba-c-window-base"));
  for (const [icon, background] of [
    ["--moba-t-quest-eye-image", "--moba-c-accent-14"],
    ["--moba-t-achievement-trophy-image", "--moba-c-titlebar-dense-base"],
  ]) {
    const bg = over(parseColor(vars.get(background)), white);
    const ratio = contrast(parseColor(stroke(vars.get(icon))), bg);
    assert.ok(ratio >= 3, `${icon}: ${ratio.toFixed(2)}`);
  }
});

test("on Light a map marker is ringed in a color that shows on pale map art", () => {
  const vars = applied("light");
  const paleArt = parseColor("#d8cfae");
  const ring = over(parseColor(vars.get("--moba-c-map-marker-glow")), paleArt);
  assert.ok(contrast(ring, paleArt) >= 3);
});

test("the stall setup Window names its buttons and keeps the stall name out of the title bar", () => {
  const css = buildSecondaryDialogsCss();

  assert.match(css, /#vending input\.shopname \{\s*position: static !important/);
  // The Buying Store's footer is hidden by the client on a stall and must not take room.
  assert.match(css, /#vending \.footer\[style\*="display: none"\] \{\s*display: none !important/);
  assert.match(css, /ui-button\.sell::after \{\s*content: "OK"/);
  assert.match(css, /ui-button\.cancel::after \{\s*content: "Cancel"/);
});
