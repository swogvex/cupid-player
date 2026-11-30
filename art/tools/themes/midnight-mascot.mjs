// Midnight mascot: a round little owl asleep inside a crescent moon, with drifting Zz and stars.
import { canvas, circle, clouds, dome, ellipse, minus, poly, put, shade, softHeight, sparkle, stamp, twinkleSize, union } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";
import { midnightScene } from "./scenes.mjs";

const FEATHER = ["j", "k", "o", "n"];
const FACE = ["o", "n", "x"];
const MOON = ["z", "y", "N"];
const NIGHT = ["f", "g", "F"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -6.5 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

export function back(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const puffs = big
    ? [[8, 40, 6], [16, 37, 6], [24, 41, 5], [64, 39, 5], [72, 36, 6], [80, 40, 6]]
    : [[8, 26, 4], [14, 24, 4], [70, 24, 4], [77, 26, 4]];
  clouds(c, puffs, { ramp: NIGHT, outline: "E", crease: "f", dither: 0.2 });
  return c;
}

/** The crescent (horns up) sits in front of the owl's lower body. */
export function front(L) {
  const c = canvas(L.w, L.h);
  const [cx, cy] = P(L, 42, 30);
  const outer = circle(cx, cy, R(L, 22));
  const cut = circle(cx + R(L, 1), cy - R(L, 8.5), R(L, 21));
  const m = minus(outer, cut);
  shade(c, { mask: m, height: dome(cx, cy, R(L, 22), R(L, 22), 1.1), ramp: MOON, outline: "Z", dither: 0.2, rim: 0.4, spec: { at: 0.96, ch: "w" } });
  // craters
  for (const [x, y, r] of [[30, 46, 1.6], [48, 49, 1.3], [57, 42, 1.1]]) {
    const [px, py] = P(L, x, y);
    const cm = circle(px, py, R(L, r));
    for (let yy = 0; yy < L.h; yy++) for (let xx = 0; xx < L.w; xx++) if (cm(xx, yy) && c[yy][xx] !== "." && c[yy][xx] !== "Z") c[yy][xx] = "z";
  }
  return c;
}

export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [bx, by] = P(L, 42, 28 - b * 0.5);
  const rx = R(L, 11.5 + b * 0.3), ry = R(L, 13 + b * 0.4);
  const bodyM = ellipse(bx, by, rx, ry);
  const belly = ellipse(bx, by + R(L, 5), rx * 0.62, ry * 0.55);
  shade(c, { mask: bodyM, height: dome(bx, by, rx, ry, 1.1), outline: "m", dither: 0.2, rim: 0.4, ramp: (x, y) => (belly(x, y) ? FACE : FEATHER) });
  // chevron feather marks on the belly
  if (big)
    for (const [dx, dy] of [[-3, 2], [0, 3], [3, 2], [-2, 6], [1.5, 7], [-0.5, 10], [3.5, 9.5]]) {
      put(c, bx + dx - 1, by + dy, "o");
      put(c, bx + dx + 1, by + dy, "o");
      put(c, bx + dx, by + dy + 1, "o");
    }
  // face disk: two overlapping circles
  const fy = by - R(L, 5.2);
  const face = union(circle(bx - R(L, 4.6), fy, R(L, 5.2)), circle(bx + R(L, 4.6), fy, R(L, 5.2)));
  shade(c, { mask: face, height: softHeight(face, L.w, L.h, 0.8), ramp: FACE, outline: "k", dither: 0.1, selout: true });
  // sleeping eyes and the beak
  const ey = Math.round(fy + R(L, 0.6));
  for (const sx of [-1, 1]) {
    const ex = Math.round(bx + sx * R(L, 4.4));
    if (big) [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
    else [[-1, 0], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
  }
  const bkx = Math.round(bx), bky = Math.round(fy + R(L, 2.6));
  put(c, bkx, bky, "y");
  put(c, bkx, bky + 1, "z");
  if (big) put(c, bkx - 1, bky, "N");
  // feet gripping the moon
  for (const sx of [-1, 1]) {
    const [fx, fy2] = [bx + sx * R(L, 4), by + ry - R(L, 0.5)];
    put(c, fx - 1, fy2, "z");
    put(c, fx, fy2, "y");
    put(c, fx + 1, fy2, "z");
  }
  return c;
}

/** Folded wings; s 0..1 ruffles them outwards. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [bx, by] = P(L, 42, 28);
  for (const sx of [-1, 1]) {
    const cx = bx + sx * R(L, 9.5 + s * 1.2), cy = by + R(L, 3 - s * 0.6);
    const m = ellipse(cx, cy, R(L, 4.2), R(L, 8));
    shade(c, { mask: m, height: dome(cx, cy, R(L, 4.2), R(L, 8), 1.2), ramp: ["j", "k", "o"], outline: "m", dither: 0.2 });
    if (L.k === 1) for (let i = 0; i < 3; i++) put(c, cx + sx * 0.5, cy + 2 + i * 2, "j"); // feather lines
  }
  return c;
}

/** Ear tufts: t twitches the left one. */
export function ears(L, t) {
  const c = canvas(L.w, L.h);
  const [bx, by] = P(L, 42, 28);
  const head = ellipse(bx, by, R(L, 11.5), R(L, 13));
  for (const sx of [-1, 1]) {
    const tw = sx < 0 ? t : 0;
    const a = [bx + sx * R(L, 3), by - R(L, 11.6)];
    const tip = [bx + sx * R(L, 8.6) - tw * 1, by - R(L, 17.5) + tw * 1.2];
    const z = [bx + sx * R(L, 9), by - R(L, 9)];
    const m = poly([a, tip, z]);
    const ear = canvas(L.w, L.h);
    shade(ear, { mask: m, height: softHeight(m, L.w, L.h, 0.6), ramp: ["j", "k", "o"], outline: "m", dither: 0 });
    ear.forEach((r, y) => r.forEach((ch, x) => ch !== "." && !head(x, y) && (c[y][x] = ch)));
  }
  return c;
}

/** Zz drifting up and to the right, fading as they go. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const Z4 = ["NNNN", "..N.", ".N..", "NNNN"], Z3 = ["NNN", "..N", ".N.", "NNN"], Z2 = ["N"];
  const [x0, y0] = P(L, 55, 14);
  for (const ph of [0, 0.5]) {
    const t = (i / n + ph) % 1;
    if (t > 0.85) continue;
    const g = big ? (t < 0.3 ? Z4 : t < 0.6 ? Z3 : Z2) : t < 0.5 ? Z3 : Z2;
    stamp(c, g, Math.round(x0 + t * (big ? 14 : 8)), Math.round(y0 - t * (big ? 12 : 8)));
  }
  return c;
}

export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const pts = L.k === 1
    ? [[6, 8, 0], [18, 18, 0.2], [24, 5, 0.55], [66, 6, 0.35], [78, 20, 0.75], [72, 30, 0.1], [10, 28, 0.9]]
    : [[5, 6, 0], [22, 3, 0.4], [64, 5, 0.2], [80, 14, 0.7], [11, 16, 0.85]];
  for (const [x, y, ph] of pts) sparkle(c, x, y, twinkleSize((i / n + ph) % 1), "w", "y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene: midnightScene, back, front, body, tail, ears, hearts, sparks });
