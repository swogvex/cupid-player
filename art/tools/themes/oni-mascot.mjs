// Oni mascot: a floating oni mask between two candles. It hovers and tilts, its eyes flare red,
// the tassels sway, the candles flicker and blossom petals fall.
import { bezier, canvas, circle, ellipse, minus, put, rect, shade, softHeight, sparkle, tone, tube, twinkleSize, union } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";

const FACE = ["u", "x", "w"];
const HORN = ["Q", "P", "x"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.62, ox: 16, oy: -1 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

/** Night sky, a blood moon behind a torii gate, distant lanterns. */
export function scene(L) {
  const c = canvas(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(["d", "b", "p", "q"], y / L.h, x, y, 0.85);
  const moon = circle(L.w * 0.5, L.h * 0.36, L.h * 0.3);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (moon(x, y)) c[y][x] = tone(["M", "N"], 1 - y / L.h, x, y, 0.7);
  // torii: two posts, two beams
  const top = Math.round(L.h * 0.18), mid = Math.round(L.h * 0.3);
  for (let x = Math.round(L.w * 0.2); x <= Math.round(L.w * 0.8); x++) {
    put(c, x, top, "D");
    put(c, x, top + 1, "D");
    if (x > L.w * 0.24 && x < L.w * 0.76) put(c, x, mid, "D");
  }
  put(c, L.w * 0.2 - 1, top - 1, "D");
  put(c, L.w * 0.8 + 1, top - 1, "D");
  for (const x of [Math.round(L.w * 0.28), Math.round(L.w * 0.72)]) for (let y = top; y < L.h; y++) {
    put(c, x, y, "D");
    put(c, x + 1, y, "s");
  }
  for (let x = 0; x < L.w; x++) for (let y = L.h - 4; y < L.h; y++) c[y][x] = "d";
  return c;
}

export function back(L) {
  const c = canvas(L.w, L.h);
  // two candles on little stands
  for (const cx of [14, 70]) {
    const [x, y] = P(L, cx, 52);
    const wax = rect(Math.round(x - R(L, 2)), Math.round(y - R(L, 11)), Math.round(x + R(L, 2)), Math.round(y));
    shade(c, { mask: wax, height: (xx) => 2 - Math.abs(xx - x), ramp: ["V", "W"], outline: "s", dither: 0 });
  }
  return c;
}

/** The lacquered candle dishes, in front of everything. */
export function front(L) {
  const c = canvas(L.w, L.h);
  for (const cx of [14, 70]) {
    const [x, y] = P(L, cx, 52);
    const dish = ellipse(x, y + R(L, 1), R(L, 4.5), R(L, 1.5));
    shade(c, { mask: dish, height: () => 1, ramp: ["D", "R"], outline: "d", dither: 0 });
  }
  return c;
}

function maskParts(L, bob, tilt) {
  const [mx, my] = P(L, 42, 25 + bob);
  return { mx, my, rx: R(L, 12.5), ry: R(L, 14.5), tilt };
}

/** The mask; b (0..1) makes it hover and tilt slightly. */
export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const { mx, my, rx, ry } = maskParts(L, -Math.sin(b * Math.PI) * 1.5, 0);
  // horns first, curving up and out
  for (const sx of [-1, 1]) {
    const pts = bezier([mx + sx * R(L, 6), my - R(L, 10)], [mx + sx * R(L, 9), my - R(L, 16)], [mx + sx * R(L, 13), my - R(L, 19)], [mx + sx * R(L, 12), my - R(L, 24)], 20);
    const tb = tube(pts, (t) => R(L, 2.8 - t * 2.3));
    shade(c, { mask: tb.mask, height: tb.height, ramp: HORN, outline: "d", dither: 0.15 });
  }
  const face = union(ellipse(mx, my, rx, ry), ellipse(mx, my + R(L, 6), rx * 1.05, ry * 0.7));
  shade(c, { mask: face, height: softHeight(face, L.w, L.h, 1.1), ramp: FACE, outline: "d", dither: 0.2, rim: 0.3 });
  // red war paint: forehead flame and cheek stripes
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) put(c, mx + sx * R(L, 7 + i * 0.6), my + R(L, 2 + i), "R");
    for (let i = 0; i < 4; i++) put(c, mx + sx * R(L, 6 + i * 0.6), my + R(L, 1 + i), "R");
  }
  for (let i = 0; i < 5; i++) put(c, mx, my - R(L, 9 - i), i < 2 ? "R" : "r");
  // angry brows and the eyes
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) put(c, mx + sx * R(L, 2 + i), my - R(L, 4.5 - i * 0.5), "d");
    const ex = mx + sx * R(L, 4.5), ey = my - R(L, 1.6);
    const eye = ellipse(ex, ey, R(L, 2.4), R(L, 1.5));
    shade(c, { mask: eye, height: () => 1, ramp: ["y"], outline: "d", dither: 0 });
    put(c, ex, ey, "d");
  }
  // broad nose and the grin with fangs
  put(c, mx - R(L, 1), my + R(L, 2.5), "u");
  put(c, mx + R(L, 1), my + R(L, 2.5), "u");
  const mouth = minus(ellipse(mx, my + R(L, 8), R(L, 7.5), R(L, 4)), ellipse(mx, my + R(L, 5.5), R(L, 7), R(L, 2.6)));
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (mouth(x, y)) c[y][x] = "D";
  for (const sx of [-1, 1]) {
    for (const [dx, h] of [[5, 3], [2, 2]]) for (let i = 0; i < (big ? h : 1); i++) put(c, mx + sx * R(L, dx), my + R(L, 7.2) + i, "w");
  }
  return c;
}

/** Tassels; s swings them. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const { mx, my } = maskParts(L, 0, 0);
  for (const sx of [-1, 1]) {
    const x0 = mx + sx * R(L, 12), y0 = my + R(L, 4);
    const sw = s * 2 * sx;
    for (let i = 0; i < R(L, 12); i++) put(c, x0 + sw * (i / 12), y0 + i, i < R(L, 8) ? "R" : "D");
    const knot = circle(x0 + sw * 0.6, y0 + R(L, 6), R(L, 1.6));
    shade(c, { mask: knot, height: () => 1, ramp: ["y"], outline: "z", dither: 0 });
  }
  return c;
}

/** Eyes flare (t) with a red glow. */
export function ears(L, t) {
  const c = canvas(L.w, L.h);
  if (t < 0.5) return c;
  const { mx, my } = maskParts(L, -0.75, 0);
  for (const sx of [-1, 1]) {
    const ex = mx + sx * R(L, 4.5), ey = my - R(L, 1.6);
    put(c, ex, ey, "r");
    put(c, ex - 1, ey, "N");
    put(c, ex + 1, ey, "N");
    sparkle(c, Math.round(ex + sx * 3), Math.round(ey - 2), 1, "r");
  }
  return c;
}

/** Candle flames flickering. */
export function hearts(L, i) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  for (const [cx, ph] of [[14, 0], [70, 2]]) {
    const [x, y] = P(L, cx, 52 - 11);
    const tall = 3 + (((i + ph) * 7) % 3 === 0 ? 1 : 0), sway = Math.round(Math.sin(i * 1.3 + ph) * 0.6);
    for (let k = 0; k < (big ? tall : 2); k++) {
      put(c, x + (k > 1 ? sway : 0), y - 1 - k, k === 0 ? "F" : k === tall - 1 ? "Y" : "F");
      if (big && k === 1) {
        put(c, x - 1, y - 2, "F");
        put(c, x + 1, y - 2, "a");
      }
    }
    if (big && i % 4 < 2) put(c, x, y - 6, "Y");
  }
  return c;
}

/** Blossom petals falling across, and a glint on a horn. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  for (const [x0, ph] of [[10, 0], [30, 0.35], [56, 0.7], [76, 0.15]]) {
    const t = (i / n + ph) % 1;
    put(c, Math.round(x0 + Math.sin(t * 7) * 3), Math.round(t * L.h), t % 0.25 < 0.12 ? "c" : "x");
  }
  sparkle(c, ...P(L, 54, 3), twinkleSize((i / n + 0.3) % 1), "w", "x");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { bodyFrames: 16, scene, back, front, body, tail, ears, hearts, sparks });
