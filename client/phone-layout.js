// The one media condition for the phone layout: a short landscape screen. The tablet the mod is
// tuned on is 777px high, so it can never match, and every phone rule lives only under it.
// A Xiaomi 15 in landscape is 822x370 CSS px, 320 when the browser toolbar takes some height.
// The width limit keeps a short but wide window (a tablet in split screen) on the tablet layout.
export const PHONE_MEDIA = "(max-height: 500px) and (max-width: 960px) and (orientation: landscape)";

// Wraps CSS rules so they apply only on a phone.
export const phoneOnly = (rules) => `@media ${PHONE_MEDIA} {${rules}}`;

// How big the whole HUD is drawn on a phone, against the tablet's size.
export const PHONE_HUD_SCALE = 0.8;
