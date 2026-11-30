// Abyss mascot: a chibi Cthulhu with headphones, sitting on a rune block in sunken ruins,
// nodding to the music. Face tentacles sway, little wings flutter, bubbles rise.
import { bezier, canvas, dome, ellipse, poly, put, rect, shade, softHeight, sparkle, tone, tube, twinkleSize, union } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";

const SKIN = ["j", "k", "o", "n"];
const STONE = ["G", "H", "I"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -8 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

/** Deep water, rays of light from above, ruined columns and kelp. */
export function scene(L) {
  const c = canvas(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(["d", "b", "p", "q"], 1 - y / L.h, x, y, 0.85);
  // light rays
  for (const [x0, w] of [[18, 3], [44, 4], [66, 3]])
    for (let y = 0; y < L.h; y++) for (let x = 0; x < w; x++) if ((x + y) % 3 === 0) put(c, x0 + x + y * 0.25, y, "q");
  // broken columns in the distance
  for (const [x, h, w] of [[6, 30, 6], [26, 22, 5], [58, 26, 5], [74, 34, 6]]) {
    const top = L.h - Math.round(h * L.h / 56);
    for (let y = top; y < L.h; y++) for (let i = 0; i < w; i++) c[y][x + i] = i === 0 ? "O" : i === w - 1 ? "G" : (y + i) % 5 ? "s" : "G";
    for (let i = -1; i <= w; i++) put(c, x + i, top, "H");
  }
  // kelp on the sea floor
  for (const x of [3, 14, 36, 50, 69, 81]) for (let i = 0; i < 12; i++) put(c, x + Math.round(Math.sin(i * 0.7 + x) * 1), L.h - 1 - i, i % 2 ? "W" : "V");
  return c;
}

export function back(L) {
  const c = canvas(L.w, L.h);
  // the rune block he sits on
  const [x0, y0] = P(L, 26, 41), [x1, y1] = P(L, 58, 54);
  const m = rect(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1));
  shade(c, { mask: m, height: (x, y) => (y < y0 + 2 ? 2 : 1), ramp: STONE, outline: "O", dither: 0.3 });
  for (let y = Math.round(y0) + 1; y < y1; y += 3) for (let x = Math.round(x0) + 1; x < x1; x++) if ((x * 3 + y) % 7 === 0) put(c, x, y, "G");
  return c;
}

/** Glowing runes on the block. */
export function front(L) {
  const c = canvas(L.w, L.h);
  const [rx, ry] = P(L, 36, 46);
  const rune = ["h.h", ".h.", "hhh"];
  for (const dx of [0, 6, 12]) rune.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && put(c, rx + R(L, dx) + i, ry + j, "h")));
  return c;
}

/** Body and head; b (0..1) is the nod to the beat. */
export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const nod = Math.sin(b * Math.PI) * 1.2;
  // round little body sitting on the block
  const [bx, by] = P(L, 42, 36);
  const bm = ellipse(bx, by, R(L, 9), R(L, 6.5));
  shade(c, { mask: bm, height: dome(bx, by, R(L, 9), R(L, 6.5)), ramp: SKIN, outline: "m", dither: 0.2, rim: 0.35 });
  // stubby arms and feet
  for (const sx of [-1, 1]) {
    const am = ellipse(bx + sx * R(L, 8.5), by + R(L, 1), R(L, 2.4), R(L, 3.4));
    shade(c, { mask: am, height: dome(bx + sx * R(L, 8.5), by + R(L, 1), R(L, 2.4), R(L, 3.4)), ramp: SKIN, outline: "m", dither: 0 });
  }
  // the big head bobs to the beat
  const [hx, hy] = P(L, 42, 23 + nod);
  const head = union(ellipse(hx, hy, R(L, 11), R(L, 9.5)), ellipse(hx, hy + R(L, 4), R(L, 9), R(L, 6)));
  shade(c, { mask: head, height: softHeight(head, L.w, L.h, 1.1), ramp: SKIN, outline: "m", dither: 0.2, rim: 0.35, spec: { at: 0.96, ch: "n" } });
  // happy closed eyes (curved up) and glowing cheeks
  const ey = Math.round(hy - R(L, 0.5));
  for (const sx of [-1, 1]) {
    const ex = Math.round(hx + sx * R(L, 4.6));
    if (big) [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
    else [[-1, 1], [0, 0], [1, 1]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
    put(c, ex + sx, ey + (big ? 3 : 2), "Y");
  }
  // headphones: band over the head and two cups
  const band = (x, y) => ellipse(hx, hy - R(L, 1), R(L, 12.5), R(L, 11))(x, y) && !ellipse(hx, hy - R(L, 1), R(L, 11.2), R(L, 9.8))(x, y) && y < hy - R(L, 2);
  shade(c, { mask: band, height: () => 1, ramp: ["C", "D"], outline: null, dither: 0 });
  for (const sx of [-1, 1]) {
    const cx = hx + sx * R(L, 11), cy = hy + R(L, 1);
    const cup = ellipse(cx, cy, R(L, 3), R(L, 4));
    shade(c, { mask: cup, height: dome(cx, cy, R(L, 3), R(L, 4)), ramp: ["F", "C", "D"], outline: "m", dither: 0 });
    put(c, cx, cy, "h");
  }
  return c;
}

/** Face tentacles; s (0..1) curls them. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 42, 28);
  for (const [dx, len, dir] of [[-4.5, 7, -1], [-1.5, 8, -0.4], [1.5, 8, 0.4], [4.5, 7, 1]]) {
    const curl = (0.6 + s) * dir;
    const pts = bezier([hx + R(L, dx), hy], [hx + R(L, dx), hy + R(L, len * 0.5)], [hx + R(L, dx + curl * 2), hy + R(L, len * 0.8)], [hx + R(L, dx + curl * 3), hy + R(L, len)], 16);
    const tb = tube(pts, (t) => R(L, 1.5 - t * 0.8));
    shade(c, { mask: tb.mask, height: tb.height, ramp: ["k", "o"], outline: "m", dither: 0 });
  }
  return c;
}

/** Little bat wings behind the head; f flutters them (t = ear twitch, unused here). */
export function ears(L, t, f) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 42, 22);
  const lift = f * 2.5;
  for (const sx of [-1, 1]) {
    const pts = [
      [hx + sx * R(L, 9), hy + R(L, 4)],
      [hx + sx * R(L, 19), hy - R(L, 6 + lift)],
      [hx + sx * R(L, 20), hy + R(L, 1 - lift * 0.5)],
      [hx + sx * R(L, 16), hy + R(L, 2)],
      [hx + sx * R(L, 14), hy + R(L, 6)],
    ];
    const m = poly(pts);
    const wing = canvas(L.w, L.h);
    shade(wing, { mask: m, height: softHeight(m, L.w, L.h, 0.6), ramp: ["j", "k"], outline: "m", dither: 0 });
    const head = ellipse(hx, hy + R(L, 1), R(L, 11), R(L, 9.5));
    wing.forEach((r, y) => r.forEach((ch, x) => ch !== "." && !head(x, y) && (c[y][x] = ch)));
  }
  return c;
}

/** Bubbles rising and wobbling, popping near the top. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const lanes = big ? [[20, 0], [60, 0.33], [70, 0.7], [12, 0.55]] : [[22, 0], [62, 0.5]];
  for (const [x0, ph] of lanes) {
    const t = (i / n + ph) % 1;
    const y = Math.round(L.h - 6 - t * (L.h - 4)), x = Math.round(x0 + Math.sin(t * 12) * 1.2);
    if (t > 0.9) continue;
    const size = big && t > 0.3 ? 2 : 1;
    if (size === 2) {
      put(c, x, y, "U");
      put(c, x + 1, y, "U");
      put(c, x, y + 1, "U");
      put(c, x + 1, y + 1, "h");
      put(c, x, y, "w");
    } else put(c, x, y, "U");
  }
  return c;
}

/** Music notes drifting from the headphones, and glints. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [hx, hy] = P(L, 42, 22);
  for (const [sx, ph] of [[-1, 0], [1, 0.5]]) {
    const t = (i / n + ph) % 1;
    if (t > 0.7) continue;
    const x = Math.round(hx + sx * R(L, 15 + t * 10)), y = Math.round(hy - t * R(L, 14));
    for (const [dx, dy] of big ? [[0, 0], [1, 0], [0, -1], [0, -2], [1, -3]] : [[0, 0], [0, -1]]) put(c, x + dx, y + dy, "Y");
  }
  for (const [x, y, ph] of big ? [[8, 8, 0.2], [76, 12, 0.7]] : [[6, 6, 0.3]]) sparkle(c, x, y, twinkleSize((i / n + ph) % 1), "w", "h");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { bodyFrames: 8, scene, back, front, body, tail, ears, hearts, sparks });
