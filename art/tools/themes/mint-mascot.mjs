// Mint mascot: a little frog napping on a lily pad, with ripples, bubbles and a lotus.
import { canvas, circle, dome, ellipse, minus, poly, put, shade, softHeight, sparkle, twinkleSize, union } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";
import { mintScene } from "./scenes.mjs";

const SKIN = ["j", "k", "o"];
const BELLY = ["o", "n", "x"];
const PAD = ["G", "H", "I"];
const WATER = ["W", "V", "U"];
const LOTUS = ["r", "u", "g"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -8 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

export function back(L) {
  const c = canvas(L.w, L.h);
  // pond surface
  const [wx, wy] = P(L, 42, 50);
  const pond = ellipse(wx, wy, R(L, 46), R(L, 11));
  shade(c, { mask: pond, height: dome(wx, wy, R(L, 46), R(L, 11), 0.3), ramp: WATER, outline: "Q", dither: 0.5 });
  for (const [x, y, w] of [[14, 49, 6], [64, 52, 7], [30, 55, 5]]) for (let i = 0; i < w; i++) put(c, ...P(L, x + i, y), "U");
  // lily pad with its notch
  const [px, py] = P(L, 42, 45);
  const pad = minus(ellipse(px, py, R(L, 22), R(L, 6.5)), poly([[px, py], [px + R(L, 18), py + R(L, 9)], [px + R(L, 24), py + R(L, 2)]]));
  shade(c, { mask: pad, height: softHeight(pad, L.w, L.h, 0.6), ramp: PAD, outline: "O", dither: 0.2 });
  // veins
  for (let i = 4; i < 20; i += 3) put(c, px - R(L, i), py + R(L, 1), "G");
  return c;
}

export function front(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  // lotus in front, right
  const [lx, ly] = P(L, 70, 46);
  const petals = union(
    ellipse(lx, ly - R(L, 3), R(L, 2.2), R(L, 4)),
    ellipse(lx - R(L, 3.4), ly - R(L, 1.5), R(L, 2.4), R(L, 3.2)),
    ellipse(lx + R(L, 3.4), ly - R(L, 1.5), R(L, 2.4), R(L, 3.2)),
  );
  shade(c, { mask: petals, height: softHeight(petals, L.w, L.h, 0.8), ramp: LOTUS, outline: "D", dither: 0 });
  put(c, lx, ly - R(L, 1), "y");
  // little reeds on the left
  if (big) for (const [x, h] of [[8, 16], [11, 12], [14, 9]]) for (let i = 0; i < h; i++) put(c, x + (i > h - 3 ? 1 : 0), 50 - i, i > h - 5 ? "z" : "G");
  return c;
}

export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [bx, by] = P(L, 41, 35 - b * 0.4);
  const rx = R(L, 12.5), ry = R(L, 8.5 + b * 0.3);
  const eyeL = circle(bx - R(L, 6), by - R(L, 7), R(L, 4.2));
  const eyeR = circle(bx + R(L, 6), by - R(L, 7), R(L, 4.2));
  const shape = union(ellipse(bx, by, rx, ry), eyeL, eyeR);
  // the throat swells a little with every breath
  const belly = ellipse(bx, by + R(L, 3.5), R(L, 7 + b * 0.8), R(L, 4.6 + b * 0.5));
  const h = softHeight(shape, L.w, L.h, 1.1);
  shade(c, { mask: shape, height: h, outline: "m", dither: 0.2, rim: 0.35, ramp: (x, y) => (belly(x, y) ? BELLY : SKIN), spec: { at: 0.96, ch: "x" } });
  // front feet
  for (const sx of [-1, 1]) {
    const [fx, fy] = [bx + sx * R(L, 8.5), by + ry - R(L, 1)];
    const fm = ellipse(fx, fy, R(L, 3.2), R(L, 1.6));
    shade(c, { mask: fm, height: dome(fx, fy, R(L, 3.2), R(L, 1.6)), ramp: SKIN, outline: "m", dither: 0 });
  }
  // closed eyes (arcs on the eye bumps), smile and cheeks
  for (const sx of [-1, 1]) {
    const ex = Math.round(bx + sx * R(L, 6)), ey = Math.round(by - R(L, 6.6));
    if (big) [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
    else [[-1, 0], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
    put(c, bx + sx * R(L, 8.5), by - R(L, 1.5), "c");
    if (big) put(c, bx + sx * R(L, 9.5), by - R(L, 1.5), "c");
  }
  const my = Math.round(by - R(L, 1.6));
  for (let dx = -R(L, 4); dx <= R(L, 4); dx++) put(c, bx + dx, my + (Math.abs(dx) > R(L, 3) ? -1 : 0), "m");
  return c;
}

/** A ripple ring spreading from the pad; s = 0..1 grows and fades it. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  if (s === 0) return c;
  const [cx, cy] = P(L, 42, 50);
  const ring = minus(ellipse(cx, cy, R(L, 24 + s * 14), R(L, 6 + s * 3.5)), ellipse(cx, cy, R(L, 23 + s * 14), R(L, 5.2 + s * 3.5)));
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (ring(x, y) && (x + y) % (s > 0.6 ? 3 : 2) === 0 && y > cy - R(L, 2)) c[y][x] = "U";
  return c;
}

/** Now and then the left eye peeks open (t), then closes again. */
export function ears(L, t) {
  const c = canvas(L.w, L.h);
  if (t < 0.5) return c;
  const [bx, by] = P(L, 41, 35);
  const ex = Math.round(bx - R(L, 6)), ey = Math.round(by - R(L, 7));
  const eye = circle(ex, ey, R(L, 2.6));
  shade(c, { mask: eye, height: () => 1, ramp: ["x"], outline: "m", dither: 0 });
  put(c, ex, ey + (L.k === 1 ? 0 : 0), "m");
  if (L.k === 1) put(c, ex - 1, ey - 1, "w");
  return c;
}

/** Bubbles rising from the water. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const lanes = big ? [[22, 46, 0], [60, 47, 0.45]] : [[26, 30, 0], [58, 30, 0.5]];
  for (const [x0, y0, ph] of lanes) {
    const t = (i / n + ph) % 1;
    if (t > 0.7) continue;
    const y = Math.round(y0 - t * (big ? 30 : 18)), x = Math.round(x0 + Math.sin(t * 9) * 1.5);
    if (big && t < 0.45) {
      put(c, x, y, "U");
      put(c, x + 1, y, "U");
      put(c, x, y + 1, "U");
      put(c, x + 1, y + 1, "V");
      put(c, x, y, "w");
    } else put(c, x, y, "U");
  }
  return c;
}

/** Fireflies blinking and drifting. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const pts = L.k === 1
    ? [[10, 10, 0], [26, 6, 0.3], [62, 8, 0.6], [76, 18, 0.15], [70, 30, 0.8], [18, 26, 0.45]]
    : [[6, 6, 0], [22, 3, 0.4], [64, 4, 0.2], [80, 14, 0.7]];
  for (const [x, y, ph] of pts) {
    const t = (i / n + ph) % 1;
    sparkle(c, x + Math.round(Math.sin(t * 6) * 1), y, twinkleSize(t), "Y", "y");
  }
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene: mintScene, back, front, body, tail, ears, hearts, sparks });
