// Lovely mascot: a cupid kitten with tiny wings, asleep on a heart cushion floating on clouds.
import { saveMascot as run } from "./mascot-run.mjs";
import { pinkScene } from "./scenes.mjs";
import { bezier, canvas, clouds, dome, ellipse, heart, poly, put, shade, softHeight, sparkle, stamp, tube, twinkleSize } from "../kit.mjs";

const FUR = ["v", "x", "w"]; // white fur, dark -> light
const PEACH = ["k", "o", "n"]; // ginger patches
const CUSHION = ["a", "h", "c", "g"];
const CLOUD = ["f", "g", "w"];
const WING = ["v", "x", "w"];

/** Scene layout. k scales the kitten, (ox, oy) moves it; everything is in art px. */
export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 2, cushion: [14, 22, 56, 32], lip: 33 },
  compact: { w: 84, h: 32, k: 0.74, ox: 9, oy: -2, cushion: [20, 14, 46, 21], lip: 31, plain: true },
};

const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];

export function back(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const puffs = big
    ? [[6, 46, 7], [14, 42, 7], [23, 47, 6], [62, 46, 6], [71, 42, 7], [79, 47, 6], [10, 52, 8], [74, 52, 8]]
    : [[8, 26, 5], [15, 23, 5], [70, 26, 5], [77, 23, 5], [12, 30, 6], [74, 30, 6]];
  clouds(c, puffs, { ramp: CLOUD, outline: "u", crease: "f", openBottom: true });
  cushion(c, L);
  return c;
}

/** Plump heart pillow with a stitched seam. `from` = first row to paint (the front lip). */
function cushion(c, L, from = 0) {
  const [x, y, w, h] = L.cushion;
  const m = heart(x, y, w, h);
  const tmp = canvas(L.w, L.h);
  shade(tmp, { mask: m, height: softHeight(m, L.w, L.h, 1.3), ramp: CUSHION, outline: "r", dither: 0.15, rim: 0.3, spec: { at: 0.96, ch: "w", mask: (px, py) => px < x + w * 0.38 && py < y + h * 0.4 } });
  const inner = heart(x + 3, y + 3, w - 6, h - 6.2);
  if (!L.plain) for (let py = 0; py < L.h; py++)
    for (let px = 0; px < L.w; px++) if (m(px, py) && !inner(px, py) && inner(px + 1, py + 1) && (px + py) % 3 === 0) tmp[py][px] = "a";
  for (let py = from; py < L.h; py++) for (let px = 0; px < L.w; px++) if (tmp[py][px] !== ".") c[py][px] = tmp[py][px];
}

export function front(L) {
  const c = canvas(L.w, L.h);
  cushion(c, L, Math.round(L.oy + L.lip * L.k));
  const puffs = L.k === 1
    ? [[22, 55, 6], [32, 57, 6], [44, 56, 7], [55, 57, 6], [64, 55, 5]]
    : [[28, 33, 4], [36, 34, 4], [44, 33, 5], [52, 34, 4], [59, 33, 4]];
  clouds(c, puffs, { ramp: CLOUD, outline: "u", crease: "f", openBottom: true });
  return c;
}

/** Body, head, paws and face. b = breath 0..1. */
export function body(L, b) {
  const c = canvas(L.w, L.h);
  const k = L.k, big = k === 1;
  const [bx, by] = P(L, 47, 24 - b * 0.6);
  const brx = 15 * k, bry = (8.6 + b * 0.7) * k;
  const bodyM = ellipse(bx, by, brx, bry);
  const patch = ellipse(...P(L, 52, 19 - b * 0.6), 7 * k, 5 * k);
  shade(c, {
    mask: bodyM, height: dome(bx, by, brx, bry, 1.1), outline: "m", dither: 0.2, rim: 0.35,
    ramp: (x, y) => (patch(x, y) ? PEACH : FUR),
  });
  // head resting on the paws
  const [hx, hy] = P(L, 31, 24 - b * 0.35);
  const hrx = 10.5 * k, hry = 8.8 * k;
  const headM = ellipse(hx, hy, hrx, hry);
  const cap = ellipse(hx - hrx * 0.55, hy - hry * 0.55, hrx * 0.62, hry * 0.55);
  const head = canvas(L.w, L.h);
  shade(head, { mask: headM, height: dome(hx, hy, hrx, hry, 1), outline: "m", dither: 0.2, rim: 0.35, ramp: (x, y) => (cap(x, y) ? PEACH : FUR) });
  // where the head lies against the body the seam is a soft shadow, not a hard line
  head.forEach((r, y) => r.forEach((ch, x) => {
    if (ch === ".") return;
    c[y][x] = ch === "m" && c[y][x] !== "." && c[y][x] !== "m" ? "v" : ch;
  }));
  // paws
  for (const px of [26, 35]) {
    const [cx, cy] = P(L, px, 32.2 - b * 0.2);
    const pm = ellipse(cx, cy, 4 * k, 2.6 * k);
    shade(c, { mask: pm, height: dome(cx, cy, 4 * k, 2.6 * k, 1.2), ramp: FUR, outline: "m", dither: 0.2 });
    if (big) put(c, cx - 0.5, cy + 1, "v");
  }
  // face: closed eyes, nose, blush, mouth
  const ey = Math.round(hy + hry * 0.08), cx = Math.round(hx);
  const ed = Math.round(4.6 * k);
  const eye = (x0) => {
    if (big) [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]].forEach(([dx, dy]) => put(c, x0 + dx, ey + dy, "m"));
    else [[-1, 0], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, x0 + dx, ey + dy, "m"));
  };
  eye(cx - ed);
  eye(cx + ed);
  put(c, cx, ey + (big ? 3 : 2), "a");
  if (big) {
    put(c, cx - 1, ey + 4, "m");
    put(c, cx + 1, ey + 4, "m");
    for (const x of [cx - ed - 2, cx - ed - 1, cx + ed + 1, cx + ed + 2]) put(c, x, ey + 3, "h");
  } else {
    put(c, cx - ed - 1, ey + 2, "h");
    put(c, cx + ed + 1, ey + 2, "h");
  }
  return c;
}

/** Ears (twitch t 0..1) and the little wings (flap f 0..1). */
export function ears(L, t, f) {
  const c = canvas(L.w, L.h);
  const k = L.k;
  const [hx, hy] = P(L, 31, 24);
  const hry = 8.8 * k;
  const headM = ellipse(hx, hy, 10.5 * k, hry);
  for (const side of [-1, 1]) {
    const tw = side < 0 ? t : 0;
    const base1 = [hx + side * 9.4 * k, hy - hry * 0.42];
    const tip = [hx + side * 7.6 * k - tw * 1.2, hy - hry - 4.6 * k + tw * 1.4];
    const base2 = [hx + side * 2.2 * k, hy - hry * 0.92];
    const m = poly([base1, tip, base2]);
    const ear = canvas(L.w, L.h);
    shade(ear, { mask: m, height: softHeight(m, L.w, L.h, 0.7), ramp: PEACH, outline: "m", dither: 0 });
    const inner = poly([
      [base1[0] * 0.65 + tip[0] * 0.2 + base2[0] * 0.15, base1[1] * 0.6 + tip[1] * 0.2 + base2[1] * 0.2],
      [tip[0] * 0.7 + base1[0] * 0.15 + base2[0] * 0.15, tip[1] * 0.62 + base1[1] * 0.19 + base2[1] * 0.19 + 0.8],
      [base2[0] * 0.65 + tip[0] * 0.2 + base1[0] * 0.15, base2[1] * 0.6 + tip[1] * 0.2 + base1[1] * 0.2],
    ]);
    for (let y = 0; y < L.h; y++)
      for (let x = 0; x < L.w; x++) {
        if (ear[y][x] === "." || headM(x, y)) continue; // the head covers the base: no seam on the forehead
        c[y][x] = inner(x, y) && ear[y][x] !== "m" ? "c" : ear[y][x];
      }
  }
  // wings on the back: three feathers, raised by f
  const [wx, wy] = P(L, 50, 15.5);
  const lift = f * 3.2 * k;
  const feathers = [
    [wx + 6 * k, wy - 2 * k - lift, 4.6 * k, 2.3 * k],
    [wx + 3.5 * k, wy + 0.5 * k - lift * 0.6, 4.2 * k, 2.1 * k],
    [wx + 1.5 * k, wy + 2.6 * k - lift * 0.3, 3.4 * k, 1.8 * k],
  ];
  clouds(c, feathers, { ramp: WING, outline: "u", crease: "v", dither: 0 });
  return c;
}

/** Tail curling around the front; s = swish 0..1 lifts the tip. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const k = L.k;
  const p = (x, y) => P(L, x, y);
  const pts = bezier(p(60, 28), p(70, 30), p(68, 38 - s * 3), p(56, 35.5 - s * 5.5), 36);
  const tb = tube(pts, (t) => (2.3 - 0.6 * t) * k);
  const tipWhite = (x, y) => {
    const [ex, ey] = pts[pts.length - 1];
    return (x + 0.5 - ex) ** 2 + (y + 0.5 - ey) ** 2 < (4 * k) ** 2;
  };
  shade(c, { mask: tb.mask, height: tb.height, outline: "m", dither: 0.2, ramp: (x, y) => (tipWhite(x, y) ? FUR : PEACH) });
  return c;
}

/** Hearts drifting up from the cushion, swaying and shrinking. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const H5 = [".r.r.", "rhaar", "raaar", ".rar.", "..r.."], H3 = ["a.a", "aaa", ".a."], H1 = ["h"];
  const lanes = big ? [[10, 30, 0], [72, 24, 0.33], [44, 12, 0.66]] : [[14, 16, 0], [70, 14, 0.5]];
  for (const [x0, y0, ph] of lanes) {
    const t = (i / n + ph) % 1;
    if (t > 0.8) continue;
    const y = y0 - t * (big ? 22 : 9), x = x0 + Math.sin(t * Math.PI * 3) * 1.8;
    const sprite = !big ? (t < 0.5 ? H3 : H1) : t < 0.35 ? H5 : t < 0.65 ? H3 : H1;
    stamp(c, sprite, Math.round(x - sprite[0].length / 2), Math.round(y));
  }
  return c;
}

export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const pts = L.k === 1
    ? [[6, 8, 0], [17, 18, 0.18], [72, 6, 0.42], [80, 22, 0.63], [10, 30, 0.81], [62, 12, 0.29]]
    : [[5, 6, 0], [20, 3, 0.4], [66, 4, 0.2], [80, 12, 0.7]];
  for (const [x, y, ph] of pts) sparkle(c, x, y, twinkleSize((i / n + ph) % 1), "w", "y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene: pinkScene, back, front, body, tail, ears, hearts, sparks });
