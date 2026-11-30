// Dragon mascot: a red and gold eastern dragon coiled over clouds, holding a glowing pearl.
// Its body ripples, whiskers drift, the mane flutters and it puffs a little smoke.
import { bezier, canvas, circle, clouds, dome, ellipse, poly, put, shade, softHeight, sparkle, tone, tube, twinkleSize } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";

const SCALE = ["D", "R", "S"];
const GOLD = ["z", "y", "Y"];
const CLOUD = ["Q", "P", "x"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -9 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

export function scene(L) {
  const c = canvas(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(["b", "p", "q", "s"], y / L.h, x, y, 0.85);
  const sun = circle(L.w * 0.68, L.h * 0.34, L.h * 0.22);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (sun(x, y)) c[y][x] = tone(["a", "h", "y"], 1 - y / L.h, x, y, 0.7);
  // mountain silhouettes
  for (let x = 0; x < L.w; x++) {
    const h1 = L.h * 0.62 + Math.sin(x * 0.09) * 5 + Math.sin(x * 0.23) * 2;
    for (let y = Math.round(h1); y < L.h; y++) c[y][x] = y < h1 + 2 ? "s" : "d";
  }
  // a blossom branch from the top-left corner
  for (let i = 0; i < 26; i++) put(c, i, Math.round(2 + i * 0.35 + Math.sin(i * 0.4)), "D");
  for (const [x, y] of [[5, 2], [11, 5], [16, 6], [22, 9], [8, 6], [19, 4]]) {
    put(c, x, y, "c");
    put(c, x + 1, y, "c");
    put(c, x, y + 1, "c");
    put(c, x + 1, y + 1, "x");
  }
  return c;
}

export function back(L) {
  const c = canvas(L.w, L.h);
  const puffs = L.k === 1
    ? [[6, 50, 7], [15, 46, 8], [25, 50, 7], [35, 53, 6], [48, 53, 6], [58, 49, 7], [68, 46, 8], [78, 50, 7]]
    : [[8, 47, 7], [18, 44, 8], [30, 48, 6], [56, 48, 6], [66, 44, 8], [76, 47, 7]];
  clouds(c, puffs.map(([x, y, r]) => [...P(L, x, y), R(L, r)]), { ramp: CLOUD, outline: "s", crease: "Q", dither: 0 });
  // auspicious swirls on the clouds
  for (const [x, y] of [[12, 46], [64, 46]]) for (let a = 0; a < Math.PI * 1.6; a += 0.3) put(c, ...P(L, x + Math.cos(a) * 2, y + Math.sin(a) * 2), "s");
  return c;
}

/** The pearl in front, held by the front claw. */
export function front(L) {
  const c = canvas(L.w, L.h);
  const [px, py] = P(L, 60, 30);
  const pearl = circle(px, py, R(L, 3.2));
  shade(c, { mask: pearl, height: dome(px, py, R(L, 3.2), R(L, 3.2)), ramp: ["h", "y", "Y"], outline: "z", dither: 0, spec: { at: 0.9, ch: "w" } });
  return c;
}

/** The coiled body; b (0..1) sends a ripple along it. */
export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const ph = b * Math.PI * 2;
  const path = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = 22 + t * 50, y = 36 - Math.sin(t * Math.PI * 1.6 + 0.3) * 9 + Math.sin(t * 9 + ph) * 1.1;
    path.push(P(L, x, y));
  }
  const tb = tube(path, (t) => R(L, 4.2 - t * 2.4));
  // belly: the lower side of the tube is gold
  const belly = (x, y) => tb.caps.some(([cx, cy, r]) => y + 0.5 > cy + r * 0.25 && (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r);
  shade(c, { mask: tb.mask, height: tb.height, outline: "d", dither: 0.2, rim: 0.3, ramp: (x, y) => (belly(x, y) ? GOLD : SCALE) });
  // scale pattern and a row of golden spines along the back
  for (let i = 3; i < path.length - 4; i += 3) {
    const [x, y] = path[i], r = R(L, 4.2 - (i / 60) * 2.4);
    put(c, x, y - r * 0.2, "D");
    if (i % 6 === 0) put(c, x, y - r - 0.5, "y");
  }
  // tail flame tuft
  const [tx, ty] = path[path.length - 1];
  for (const [dx, dy, ch] of [[1, 0, "y"], [2, -1, "h"], [2, 1, "h"], [3, 0, "a"]]) put(c, tx + R(L, dx), ty + R(L, dy), ch);
  // head at the start of the body
  const [hx, hy] = P(L, 17, 31 + Math.sin(ph) * 0.5);
  const head = poly([[hx + R(L, 7), hy - R(L, 4)], [hx + R(L, 8), hy + R(L, 4)], [hx - R(L, 2), hy + R(L, 5)], [hx - R(L, 8), hy + R(L, 2.5)], [hx - R(L, 8), hy - R(L, 1)], [hx - R(L, 1), hy - R(L, 5)]]);
  shade(c, { mask: head, height: softHeight(head, L.w, L.h, 1), ramp: SCALE, outline: "d", dither: 0.2, rim: 0.3 });
  // jaw line, eye, nostril
  for (let x = Math.round(hx - R(L, 7)); x < hx + R(L, 3); x++) put(c, x, hy + R(L, 2.6), "D");
  put(c, hx + R(L, 1), hy - R(L, 1.5), "Y");
  put(c, hx + R(L, 2), hy - R(L, 1.5), "d");
  if (big) put(c, hx + R(L, 1.5), hy - R(L, 2.5), "d");
  put(c, hx - R(L, 7), hy, "d");
  // golden antlers
  for (const [dx, h] of [[2, 6], [5, 5]]) {
    for (let i = 0; i < h; i++) put(c, hx + R(L, dx) + i * 0.4, hy - R(L, 4) - i, i === h - 1 ? "Y" : "y");
    put(c, hx + R(L, dx) + 1.5, hy - R(L, 6.5), "y");
  }
  // front claw reaching for the pearl
  const claw = ellipse(...P(L, 57, 33), R(L, 2.2), R(L, 1.4));
  shade(c, { mask: claw, height: () => 1, ramp: GOLD, outline: "d", dither: 0 });
  return c;
}

/** Long whiskers drifting in the wind; s lifts them. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 17, 31);
  for (const [dy, dir] of [[0.5, -1], [2, -0.6]]) {
    const pts = bezier([hx - R(L, 7), hy + R(L, dy)], [hx - R(L, 11), hy + R(L, dy + 2 - s * 3)], [hx - R(L, 14), hy + R(L, dy - 2 + s * 2)], [hx - R(L, 17), hy + R(L, dy + 1 - s * 4 * dir)], 20);
    pts.forEach(([x, y], i) => i % 1 === 0 && put(c, x, y, i > 14 ? "Y" : "y"));
  }
  return c;
}

/** The mane flutters behind the head (f), the eye blinks (t). */
export function ears(L, t, f) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 17, 31);
  for (let i = 0; i < 5; i++) {
    const x = hx + R(L, 6 + i * 2), y = hy - R(L, 3 - i * 0.4);
    const len = R(L, 3 + (i % 2)) + f * 1.5;
    for (let j = 0; j < len; j++) put(c, x + j * 0.6, y - j * 0.5, j > len - 2 ? "h" : "a");
  }
  if (t > 0.5) {
    put(c, hx + R(L, 1), hy - R(L, 1.5), "R");
    put(c, hx + R(L, 2), hy - R(L, 1.5), "R");
  }
  return c;
}

/** Smoke rings from the nostrils. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 10, 30);
  for (const ph of [0, 0.5]) {
    const t = (i / n + ph) % 1;
    if (t > 0.6) continue;
    const x = Math.round(hx - t * R(L, 10)), y = Math.round(hy - t * R(L, 14));
    const r = 1 + Math.round(t * 2.5);
    for (let a = 0; a < Math.PI * 2; a += 0.5) put(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, t < 0.3 ? "x" : "P");
  }
  return c;
}

/** Petals drifting across, and glints. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  for (const [y0, ph] of [[8, 0], [20, 0.4], [14, 0.7]]) {
    const t = (i / n + ph) % 1;
    put(c, Math.round(t * L.w), Math.round(R(L, y0) + L.oy + Math.sin(t * 8) * 2), t % 0.3 < 0.15 ? "c" : "x");
  }
  sparkle(c, ...P(L, 60, 26), twinkleSize((i / n) % 1), "w", "Y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { bodyFrames: 16, scene, back, front, body, tail, ears, hearts, sparks });
