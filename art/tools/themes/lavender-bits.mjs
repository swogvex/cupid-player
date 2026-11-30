// Lavender pieces: flowers, a butterfly between sprigs, a lavender field at sunset.
import { canvas, circle, dome, ellipse, put, shade, softHeight, sparkle, stamp, tone, union } from "../kit.mjs";
import { centred, garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const PETAL = ["r", "u", "g"];
const WING = ["o", "n", "w"];

/** Flower: petals around a golden centre. */
function flower(c, cx, cy, r) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    return ellipse(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.5, r * 0.5);
  });
  const m = union(...petals);
  shade(c, { mask: m, height: softHeight(m, c[0].length, c.length, 0.8), ramp: PETAL, outline: "D", dither: 0 });
  const core = circle(cx, cy, r * 0.28);
  shade(c, { mask: core, height: dome(cx, cy, r * 0.28, r * 0.28), ramp: ["z", "y", "Y"], outline: null, dither: 0 });
}

function motif(n) {
  if (n === 5) return stamp(canvas(5, 5), ["..u..", ".uuu.", "uuyuu", ".uuu.", "..u.."]);
  const c = canvas(n, n);
  flower(c, n / 2, n / 2, n / 2);
  return c;
}

/** Florets along a curved sprig from (x0, y0) to (x1, y1). */
function sprigLine(c, x0, y0, x1, y1, bend) {
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * bend;
    put(c, x, y, t < 0.4 ? "G" : "H");
    if (t > 0.35 && i % 2 === 0) {
      put(c, x, y - 1, i % 4 === 0 ? "u" : "r");
      put(c, x + 0.5, y + 1, "u");
      if (t > 0.85) put(c, x, y - 1, "g");
    }
  }
}

/** A butterfly between two lavender sprigs; it opens and closes its wings. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  sprigLine(c, 27, 16, 4, 12, 3);
  sprigLine(c, 37, 16, 60, 12, 3);
  const open = 0.55 + 0.45 * Math.cos((Math.PI * 2 * k) / 12);
  for (const sx of [-1, 1]) {
    // wings hinge on the body: each ellipse touches the centre line
    const urx = 2.2 + 3.6 * open, lrx = 1.6 + 2.4 * open;
    const up = ellipse(32 + sx * (urx + 0.6), 7.5, urx, 4.6);
    const low = ellipse(32 + sx * (lrx + 0.6), 14.2, lrx, 2.9);
    const m = union(up, low);
    shade(c, { mask: m, height: softHeight(m, 64, 22, 0.9), ramp: WING, outline: "D", dither: 0, spec: { at: 0.95, ch: "w" } });
    if (open > 0.5) put(c, 32 + sx * (urx + 1), 7, "u");
  }
  for (let y = 5; y <= 16; y++) put(c, 32, y, y < 7 ? "m" : "j");
  put(c, 31, 3, "j");
  put(c, 33, 3, "j");
  twinkles(c, [[14, 4, 0], [50, 5, 0.5], [44, 19, 0.25]], k, n);
  return c;
}

/** Centre piece with flowering vines to both sides and lavender sprigs at the ends. */
function title(k, n) {
  const c = centred(centrePiece(k, n));
  const items = [[".u.u.", "uuyuu", ".uuu.", "..G.."], ["HI", ".G"], [".g.g.", "ggygg", ".ggg.", "..G.."], ["IH", "G."]];
  garland(c, { from: [32, 15], to: [3, 6], sag: -2, string: "H", items, k, n, every: 6 });
  garland(c, { from: [TITLE_W - 32, 15], to: [TITLE_W - 3, 6], sag: -2, string: "H", items, k, n, every: 6, phase: 1 });
  for (const x of [5, 8, TITLE_W - 9, TITLE_W - 6]) for (let i = 0; i < 9; i++) put(c, x + (i > 5 ? 1 : 0), 21 - i, i < 4 ? "G" : i % 2 ? "u" : "r");
  twinkles(c, [[20, 3, 0.3], [TITLE_W - 20, 4, 0.8]], k, n);
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 2; x < 128; x += 9) {
    const h = 5 + ((x * 7) % 5);
    for (let i = 0; i < h; i++) put(c, x + (i > h / 2 ? 1 : 0), 11 - i, i < h / 2 ? "H" : i % 2 ? "u" : "g");
  }
  return c;
}

function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["c", "n", "q"], 1 - y / 16, x, y, 0.9);
  const sun = circle(21, 11, 4);
  shade(c, { mask: sun, height: () => 1, ramp: ["y", "Y"], outline: null, dither: 0 });
  // rows of lavender radiating from a vanishing point on the horizon
  for (let y = 15; y < 30; y++)
    for (let x = 0; x < 30; x++) {
      const a = Math.atan2(y - 13, x - 15);
      const band = Math.floor(a * 9);
      c[y][x] = band % 2 ? (y < 18 ? "u" : (x + y) % 2 ? "u" : "r") : y < 19 ? "H" : "G";
    }
  for (let x = 0; x < 30; x++) c[15][x] = "H";
  sparkle(c, 6, 5, 2, "w", "y");
  put(c, 12, 3, "w");
  return c;
}

/** Light catches the field: a soft glint drifting over the rows. */
function shine(k, n) {
  const c = canvas(30, 30);
  const x = Math.round((k / n) * 34) - 2;
  for (let y = 16; y < 30; y += 2) put(c, x + (y % 4 === 0 ? 1 : 0), y, "g");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "g", dark: "D" } });
}
