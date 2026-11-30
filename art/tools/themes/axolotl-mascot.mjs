// Axolotl mascot: a happy pink axolotl on a cloud, hugging a heart and waving a trans pride flag.
// It blinks, its gills wiggle, the flag ripples and little hearts float up.
import { canvas, clouds, dome, ellipse, heart, put, shade, softHeight, sparkle, tone, twinkleSize, union } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";

const SKIN = ["j", "k", "o", "n"];
const CLOUD = ["f", "g", "w"];
const FLAG = ["B", "P", "W", "P", "B"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.66, ox: 14, oy: -2 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

/** Pastel sky with a soft rainbow and far clouds. */
export function scene(L) {
  const c = canvas(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(["b", "l", "p"], 1 - y / L.h, x, y, 0.85);
  ["c", "y", "B", "f"].forEach((ch, i) => {
    const r = L.h * 0.8 - i * 2;
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const d = Math.hypot(x - L.w * 0.5, y - L.h * 0.95);
      if (d < r && d >= r - 2 && y < L.h * 0.9) c[y][x] = ch;
    }
  });
  for (const [x, y] of [[8, 8], [74, 6], [20, 16], [64, 18]]) sparkle(c, x, Math.round(y * L.h / 56), 2, "w", "q");
  return c;
}

export function back(L) {
  const c = canvas(L.w, L.h);
  const puffs = [[16, 46, 7], [26, 43, 8], [38, 47, 8], [50, 44, 8], [62, 46, 7], [70, 49, 6], [30, 51, 7], [54, 51, 7]];
  clouds(c, puffs.map(([x, y, r]) => [...P(L, x, y), R(L, r)]), { ramp: CLOUD, outline: "l", crease: "f", dither: 0 });
  return c;
}

/** The heart it hugs, in front of its little hands. */
export function front(L) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 32, 31);
  const m = heart(hx, hy, R(L, 12), R(L, 11));
  shade(c, { mask: m, height: softHeight(m, L.w, L.h, 1.1), ramp: ["r", "a", "c"], outline: "m", dither: 0, spec: { at: 0.95, ch: "w" } });
  // two little hands holding it
  for (const dx of [0.5, 10.5]) {
    const hm = ellipse(hx + R(L, dx), hy + R(L, 4), R(L, 2), R(L, 1.6));
    shade(c, { mask: hm, height: () => 1, ramp: ["k", "o"], outline: "m", dither: 0 });
  }
  return c;
}

export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const lift = b * 0.8;
  // body and tail curling to the right on the cloud
  const torso = union(ellipse(...P(L, 46, 36 - lift * 0.5), R(L, 13), R(L, 6.5)), ellipse(...P(L, 62, 37), R(L, 7), R(L, 3.6)));
  shade(c, { mask: torso, height: softHeight(torso, L.w, L.h, 1), ramp: SKIN, outline: "m", dither: 0.2, rim: 0.3 });
  // tail fin
  for (let x = Math.round(P(L, 60, 0)[0]); x < P(L, 72, 0)[0]; x++) put(c, x, P(L, 0, 33.5)[1] + Math.sin(x * 0.5) * 0.5, "o");
  // big round head
  const [hx, hy] = P(L, 38, 23 - lift);
  const head = ellipse(hx, hy, R(L, 12.5), R(L, 9.5));
  shade(c, { mask: head, height: dome(hx, hy, R(L, 12.5), R(L, 9.5), 1), ramp: SKIN, outline: "m", dither: 0.2, rim: 0.3, spec: { at: 0.97, ch: "w" } });
  // happy face: dot eyes with a glint, wide smile, blush
  const ey = Math.round(hy + R(L, 0.5));
  for (const sx of [-1, 1]) {
    const ex = Math.round(hx + sx * R(L, 6));
    put(c, ex, ey, "d");
    if (big) {
      put(c, ex + 1, ey, "d");
      put(c, ex, ey + 1, "d");
      put(c, ex + 1, ey + 1, "d");
      put(c, ex, ey, "w");
    }
    put(c, ex + sx * R(L, 2), ey + R(L, 2.5), "H");
    if (big) put(c, ex + sx * R(L, 3), ey + R(L, 2.5), "H");
  }
  for (let dx = -R(L, 3); dx <= R(L, 3); dx++) put(c, hx + dx, ey + R(L, 2.5) + (Math.abs(dx) < R(L, 2) ? 1 : 0), "m");
  return c;
}

/** The pride flag on its pole; s ripples it. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [px, py] = P(L, 60, 12);
  for (let y = 0; y < R(L, 22); y++) put(c, px, py + y, y < 1 ? "y" : "z");
  const fw = Math.round(R(L, 13)), fh = Math.round(R(L, 9));
  for (let x = 1; x <= fw; x++) {
    const wave = Math.round(Math.sin((x / fw) * Math.PI * 1.5 + s * Math.PI * 2) * R(L, 1.2) * (x / fw));
    for (let y = 0; y < fh; y++) {
      const band = FLAG[Math.min(4, Math.floor((y / fh) * 5))];
      put(c, px + x, py + 1 + y + wave, x === fw || y === 0 ? (band === "W" ? "l" : band) : band);
    }
  }
  return c;
}

/** Three feathery gills on each side, fanning out; f lifts them, t wiggles the left ones. */
export function ears(L, t, f) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 38, 23);
  for (const sx of [-1, 1]) {
    const x0 = hx + sx * R(L, 11);
    [-0.7, -0.25, 0.2].forEach((a0, g) => {
      const a = a0 - f * 0.15 + (sx < 0 ? t * 0.2 : 0);
      const y0 = hy - R(L, 3 - g * 2.5);
      for (let i = 0; i < R(L, 7); i++) {
        const x = x0 + sx * Math.cos(a) * i, y = y0 + Math.sin(a) * i;
        put(c, x, y, i % 2 ? "H" : "G");
        if (L.k === 1 && i % 2 === 0 && i > 1) put(c, x, y - 1, "H"); // feathery fringe
      }
    });
  }
  return c;
}

/** Hearts floating up, pink and blue. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const H3 = ["a.a", "aaa", ".a."], B3 = ["B.B", "BBB", ".B."];
  for (const [x0, ph, spr] of [[20, 0, H3], [72, 0.33, B3], [48, 0.66, H3]]) {
    const t = (i / n + ph) % 1;
    if (t > 0.8) continue;
    const x = Math.round(R(L, x0) + L.ox + Math.sin(t * 7) * 1.5), y = Math.round(L.h * 0.5 - t * L.h * 0.45);
    if (L.k === 1 || t < 0.5) spr.forEach((row, j) => [...row].forEach((ch, k2) => ch !== "." && put(c, x + k2, y + j, ch)));
  }
  return c;
}

export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  for (const [x, y, ph] of [[6, 30, 0], [78, 26, 0.4], [30, 4, 0.7], [56, 6, 0.2]]) sparkle(c, ...P(L, x, y), twinkleSize((i / n + ph) % 1), "w", "y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene, back, front, body, tail, ears, hearts, sparks });
