// Lavender mascot: a fluffy lamb asleep among lavender, a butterfly fluttering, petals falling.
import { canvas, clouds, dome, ellipse, put, shade, sparkle, stamp, twinkleSize } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";
import { lavenderScene } from "./scenes.mjs";

const WOOL = ["v", "x", "w"];
const FACE = ["k", "K", "L"];
const GRASS = ["G", "H", "I"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -8 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

/** One lavender sprig: a thin stem and a spike of tiny florets, darker at the bottom. */
function sprig(c, x, y, h, lean = 0) {
  for (let i = 0; i < h; i++) put(c, x + Math.round(lean * i / h), y - i, i < h * 0.45 ? "G" : "H");
  const top = Math.round(h * 0.45);
  for (let i = top; i < h; i++) {
    const xx = x + Math.round(lean * i / h), yy = y - i;
    const ch = i > h - 2 ? "g" : i % 2 ? "u" : "r";
    put(c, xx - (i % 2 ? 1 : 0), yy, ch);
    put(c, xx + (i % 2 ? 0 : 1), yy, i % 3 === 0 ? "g" : "u");
  }
}

export function back(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  // a soft hill
  const [hx, hy] = P(L, 42, 62);
  const hill = ellipse(hx, hy, R(L, 52), R(L, 18));
  shade(c, { mask: hill, height: dome(hx, hy, R(L, 52), R(L, 18), 0.4), ramp: GRASS, outline: "O", dither: 0.3 });
  const stems = big
    ? [[6, 48, 20, -2], [11, 47, 24, 1], [16, 49, 17, 2], [68, 47, 22, -1], [74, 48, 25, 2], [79, 49, 18, 1]]
    : [[8, 32, 13, -1], [13, 31, 15, 1], [71, 31, 15, -1], [76, 32, 13, 1]];
  for (const [x, y, h, lean] of stems) sprig(c, x, y, h, lean);
  return c;
}

export function front(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const stems = big ? [[22, 56, 12, 1], [26, 56, 9, -1], [61, 56, 11, -1], [65, 56, 13, 1]] : [[27, 36, 8, 1], [60, 36, 8, -1]];
  for (const [x, y, h, lean] of stems) sprig(c, x, y, h, lean);
  // grass tufts along the bottom
  for (let x = 0; x < L.w; x += 3) put(c, x + ((x * 7) % 2), L.h - 1 - ((x * 5) % 3 === 0 ? 1 : 0), x % 2 ? "H" : "I");
  return c;
}

export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const lift = b * 0.7;
  // wool: a cloud of puffs, higher in the middle
  const wool = [[40, 34, 8], [48, 32, 8.5], [56, 34, 7.5], [36, 39, 7], [46, 40, 8], [57, 40, 7], [62, 37, 5.5]].map(([x, y, r]) => {
    const [px, py] = P(L, x, y - lift * (y < 36 ? 1 : 0.5));
    return [px, py, R(L, r + b * 0.25)];
  });
  clouds(c, wool, { ramp: WOOL, outline: "m", crease: "v", dither: 0.15 });
  // head resting on the wool, with a woolly fringe
  const [hx, hy] = P(L, 29, 38 - lift * 0.4);
  const head = ellipse(hx, hy, R(L, 6.6), R(L, 5.8));
  shade(c, { mask: head, height: dome(hx, hy, R(L, 6.6), R(L, 5.8), 1), ramp: FACE, outline: "m", dither: 0.15, rim: 0.3 });
  clouds(c, [[hx - R(L, 3), hy - R(L, 5), R(L, 3)], [hx + R(L, 0.5), hy - R(L, 6), R(L, 3.2)], [hx + R(L, 3.8), hy - R(L, 4.6), R(L, 2.8)]], { ramp: WOOL, outline: "m", crease: "v", dither: 0 });
  // sleeping eyes, nose, blush
  const ey = Math.round(hy + R(L, 0.4));
  for (const sx of [-1, 1]) {
    const ex = Math.round(hx + sx * R(L, 2.6));
    if (big) [[-1, 0], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "x"));
    else put(c, ex, ey, "x");
    put(c, ex + sx * (big ? 1 : 0), ey + (big ? 3 : 2), "c");
  }
  put(c, hx - 0.5, hy + R(L, 3.6), "c");
  return c;
}

/** Little wool tail; s wiggles it. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [tx, ty] = P(L, 67 + s * 1.2, 33 - s * 1.5);
  clouds(c, [[tx, ty, R(L, 3)]], { ramp: WOOL, outline: "m", dither: 0 });
  return c;
}

/** Floppy ears hanging from the head; t lifts the left one. */
export function ears(L, t) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 29, 38);
  for (const sx of [-1, 1]) {
    const lift = sx < 0 ? t : 0;
    // droopy: hanging down and outwards from the top of the head
    const cx = hx + sx * R(L, 6.4), cy = hy - R(L, 0.4 + lift * 1.6);
    const m = ellipse(cx, cy, R(L, 2.2), R(L, 3));
    shade(c, { mask: m, height: dome(cx, cy, R(L, 2.2), R(L, 3), 1), ramp: FACE, outline: "m", dither: 0 });
    if (L.k === 1) put(c, cx, cy, "c");
  }
  return c;
}

/** A butterfly flutters along a lazy figure-eight; wings open and close every other frame. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const t = (i / n) * Math.PI * 2;
  const [x0, y0] = P(L, 46, 14);
  const x = Math.round(x0 + Math.sin(t) * R(L, 20)), y = Math.round(y0 + Math.sin(t * 2) * R(L, 4));
  const open = i % 4 < 2;
  const flyRight = Math.cos(t) > 0;
  const sprite = open ? ["oD.Do", "noDon", ".oDo."] : ["..D..", ".nDn.", "..D.."];
  stamp(c, flyRight ? sprite : sprite.map((r) => [...r].reverse().join("")), x - 2, y - 1);
  return c;
}

/** Petals drift down and a few sparkles twinkle. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const lanes = big ? [[12, 0], [30, 0.3], [58, 0.6], [74, 0.15], [44, 0.8]] : [[16, 0], [40, 0.4], [68, 0.7]];
  for (const [x0, ph] of lanes) {
    const t = (i / n + ph) % 1;
    const y = Math.round(t * (L.h - 6)), x = Math.round(x0 + Math.sin(t * Math.PI * 4) * 2);
    put(c, x, y, t % 0.2 < 0.1 ? "g" : "u");
  }
  const pts = big ? [[4, 6, 0.1], [80, 9, 0.6], [24, 4, 0.35]] : [[5, 4, 0.1], [79, 6, 0.6]];
  for (const [x, y, ph] of pts) sparkle(c, x, y, twinkleSize((i / n + ph) % 1), "w", "y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene: lavenderScene, back, front, body, tail, ears, hearts, sparks });
