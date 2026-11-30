// Classic mascot: a red fox curled asleep on a stack of books, by a flickering candle and a cup of tea.
import { bezier, canvas, dome, ellipse, poly, put, rect, shade, softHeight, sparkle, tube, twinkleSize } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";
import { classicScene } from "./scenes.mjs";

const FUR = ["j", "k", "o", "n"];
const WHITE = ["v", "x"];

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.8, ox: 8.4, oy: -7 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

function book(c, L, x0, y0, x1, y1, cover) {
  const [ax, ay] = P(L, x0, y0), [bx, by] = P(L, x1, y1);
  const m = rect(Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by));
  shade(c, { mask: m, height: () => 1, ramp: cover, outline: "d", dither: 0 });
  // page block on the right side, spine line on the left
  for (let y = Math.round(ay) + 1; y < Math.round(by); y++) {
    for (let x = Math.round(bx) - Math.round(R(L, 3)); x < Math.round(bx); x++) put(c, x, y, (y + x) % 2 ? "P" : "Q");
    put(c, Math.round(ax) + 2, y, cover[0]);
  }
}

export function back(L) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  book(c, L, 20, 44, 66, 51, ["G", "H"]);
  book(c, L, 24, 38, 62, 44, ["R", "S"]);
  // gold title stripe on the spines
  for (const [x, y] of [[23, 47], [27, 41]]) for (let i = 0; i < (big ? 4 : 2); i++) put(c, ...P(L, x, y + i * 0.5), "y");
  // candle on the left
  const [cx, cy] = P(L, 10, 50);
  const wax = rect(Math.round(cx - R(L, 2)), Math.round(cy - R(L, 13)), Math.round(cx + R(L, 2)), Math.round(cy));
  shade(c, { mask: wax, height: (x) => 2 - Math.abs(x - cx), ramp: ["V", "W", "x"], outline: "s", dither: 0 });
  const dish = ellipse(cx, cy + R(L, 1), R(L, 5), R(L, 1.8));
  shade(c, { mask: dish, height: dome(cx, cy + R(L, 1), R(L, 5), R(L, 1.8)), ramp: ["z", "y", "Y"], outline: "d", dither: 0 });
  put(c, cx, cy - R(L, 13) - 1, "d"); // wick
  // tea cup on the right
  const [tx, ty] = P(L, 75, 50);
  const cup = ellipse(tx, ty - R(L, 3), R(L, 5), R(L, 4.2));
  const cupM = (x, y) => cup(x, y) && y >= ty - R(L, 5);
  shade(c, { mask: cupM, height: softHeight(cupM, L.w, L.h, 0.8), ramp: ["u", "C", "x"], outline: "s", dither: 0 });
  for (let x = Math.round(tx - R(L, 4)); x <= Math.round(tx + R(L, 4)); x++) put(c, x, ty - R(L, 5), "a");
  const handle = (x, y) => ellipse(tx + R(L, 5.5), ty - R(L, 3), R(L, 2.2), R(L, 2))(x, y) && !ellipse(tx + R(L, 5.5), ty - R(L, 3), R(L, 1), R(L, 0.9))(x, y);
  shade(c, { mask: handle, height: () => 1, ramp: ["C"], outline: "s", dither: 0 });
  const saucer = ellipse(tx, ty + R(L, 1), R(L, 7), R(L, 1.6));
  shade(c, { mask: saucer, height: dome(tx, ty + R(L, 1), R(L, 7), R(L, 1.6)), ramp: ["u", "C", "x"], outline: "s", dither: 0 });
  return c;
}

/** The fluffy tail wraps around the front of the fox. */
export function front(L) {
  const c = canvas(L.w, L.h);
  const pts = bezier(P(L, 58, 31), P(L, 70, 36), P(L, 54, 44), P(L, 34, 40.5), 40).map(([x, y]) => [x, y]);
  const tb = tube(pts, (t) => R(L, 4.4 - 1.8 * t * t));
  const [ex, ey] = pts[pts.length - 1];
  const d2 = (x, y) => (x + 0.5 - ex) ** 2 + (y + 0.5 - ey) ** 2;
  const tip = (x, y) => d2(x, y) < R(L, 5) ** 2;
  const band = (x, y) => d2(x, y) < R(L, 7.5) ** 2;
  shade(c, { mask: tb.mask, height: tb.height, outline: "m", dither: 0.2, rim: 0.35, ramp: (x, y) => (tip(x, y) ? WHITE : band(x, y) ? ["m", "j", "k"] : FUR) });
  // fluffy tufts along the outer edge
  if (L.k === 1) for (const [x, y] of [[66, 37], [64, 42], [58, 45], [50, 46]]) put(c, ...P(L, x, y), "o");
  return c;
}

export function body(L, b) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [bx, by] = P(L, 46, 32 - b * 0.5);
  const brx = R(L, 14), bry = R(L, 7.5 + b * 0.6);
  shade(c, { mask: ellipse(bx, by, brx, bry), height: dome(bx, by, brx, bry, 1.1), ramp: FUR, outline: "m", dither: 0.2, rim: 0.35 });
  // head resting on the books, muzzle pointing left
  const [hx, hy] = P(L, 30, 32 - b * 0.3);
  const head = poly([
    [hx + R(L, 7), hy - R(L, 6)],
    [hx + R(L, 8.5), hy + R(L, 3)],
    [hx + R(L, 2), hy + R(L, 6)],
    [hx - R(L, 9), hy + R(L, 3.2)],
    [hx - R(L, 6), hy - R(L, 2)],
    [hx - R(L, 1), hy - R(L, 6)],
  ]);
  const cheek = (x, y) => y > hy + R(L, 0.8) && x < hx + R(L, 5);
  const tmp = canvas(L.w, L.h);
  shade(tmp, { mask: head, height: softHeight(head, L.w, L.h, 1), outline: "m", dither: 0.2, rim: 0.3, ramp: (x, y) => (cheek(x, y) ? WHITE : FUR) });
  tmp.forEach((r, y) => r.forEach((ch, x) => ch !== "." && (c[y][x] = ch === "m" && c[y][x] !== "." && c[y][x] !== "m" ? "j" : ch)));
  // white chest ruff under the chin and dark "sock" paws
  const ruff = ellipse(hx + R(L, 6), hy + R(L, 5), R(L, 4.5), R(L, 3));
  shade(c, { mask: ruff, height: dome(hx + R(L, 6), hy + R(L, 5), R(L, 4.5), R(L, 3)), ramp: WHITE, outline: "v", dither: 0 });
  for (const px of [-5, 1]) {
    const pm = ellipse(hx + R(L, px), hy + R(L, 6.6), R(L, 2.1), R(L, 1.2));
    shade(c, { mask: pm, height: dome(hx + R(L, px), hy + R(L, 6.6), R(L, 2.1), R(L, 1.2)), ramp: ["j", "k"], outline: "m", dither: 0 });
  }
  // nose, sleeping eye, whisker dots
  put(c, hx - R(L, 9) + 0.5, hy + R(L, 2.6), "m");
  const ex = Math.round(hx - R(L, 1)), ey = Math.round(hy - R(L, 0.4));
  if (big) [[-2, 0], [-1, 1], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
  else [[-1, 0], [0, 1], [1, 0]].forEach(([dx, dy]) => put(c, ex + dx, ey + dy, "m"));
  if (big) put(c, hx - R(L, 4), hy + R(L, 3.4), "v");
  return c;
}

/** The tail tip flicks (the tail itself is in front; here only a small lift of the tip). */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  if (s === 0) return c;
  const [ex, ey] = P(L, 34, 40.5 - s * 2.2);
  const m = ellipse(ex, ey, R(L, 3), R(L, 2.4));
  shade(c, { mask: m, height: dome(ex, ey, R(L, 3), R(L, 2.4)), ramp: WHITE, outline: "m", dither: 0 });
  return c;
}

/** Pointed ears; t flicks the front one. */
export function ears(L, t) {
  const c = canvas(L.w, L.h);
  const [hx, hy] = P(L, 30, 32);
  const ear = (bx, tipDx, tw) =>
    poly([
      [hx + R(L, bx - 2.6), hy - R(L, 4.6)],
      [hx + R(L, bx + tipDx) - tw, hy - R(L, 12) + tw * 1.4],
      [hx + R(L, bx + 2.8), hy - R(L, 5.6)],
    ]);
  for (const [bx, dx, tw] of [[0.5, -1, t], [5, 1.5, 0]]) {
    const m = ear(bx, dx, tw);
    shade(c, { mask: m, height: softHeight(m, L.w, L.h, 0.7), ramp: (x, y) => (y < hy - R(L, 9) ? ["m", "j"] : FUR), outline: "m", dither: 0 });
  }
  // inner ear (front ear only, it faces us)
  if (L.k >= 0.8) for (let i = 0; i < 3; i++) put(c, hx + R(L, 5), hy - R(L, 6.5) - i, "n");
  // now and then the fox peeks with one eye open
  if (t > 0.5) {
    const ex = Math.round(hx - R(L, 1)), ey = Math.round(hy - R(L, 0.6));
    for (const [dx, dy, ch] of [[-1, 0, "m"], [0, 0, "m"], [1, 0, "m"], [0, -1, "Y"]]) put(c, ex + dx, ey + dy, ch);
  }
  return c;
}

/** Candle flame flicker and the steam of the tea. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [cx, cy] = P(L, 10, 50 - 13);
  const sway = Math.round(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.9) * 0.5);
  const tall = 3 + ((i * 7) % 3 === 0 ? 1 : 0);
  for (let k = 0; k < (big ? tall : 2); k++) {
    const y = Math.round(cy - 1 - k), x = Math.round(cx + (k > 1 ? sway : 0));
    put(c, x, y, k === 0 ? "z" : k === tall - 1 ? "Y" : "F");
    if (big && k === 1) {
      put(c, x - 1, y, "F");
      put(c, x + 1, y, "z");
    }
  }
  // steam: two wisps curling up from the cup
  const [tx, ty] = P(L, 75, 44);
  for (const ph of [0, 0.5]) {
    const t = (i / n + ph) % 1;
    for (let k = 0; k < (big ? 4 : 2); k++) {
      const tt = t - k * 0.05;
      if (tt < 0 || tt > 0.75) continue;
      put(c, tx + Math.sin(tt * 10 + ph * 6) * 1.6, ty - tt * (big ? 18 : 10), "U");
    }
  }
  return c;
}

/** Golden dust motes drifting in the candle light. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  const pts = L.k === 1
    ? [[16, 20, 0], [22, 10, 0.3], [58, 12, 0.55], [70, 24, 0.8], [40, 8, 0.15], [8, 30, 0.65]]
    : [[8, 8, 0], [24, 4, 0.4], [62, 6, 0.2], [78, 14, 0.7]];
  for (const [x, y, ph] of pts) sparkle(c, x, y + Math.round(Math.sin(((i / n + ph) % 1) * 6)), twinkleSize((i / n + ph) % 1), "Y", "y");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { scene: classicScene, back, front, body, tail, ears, hearts, sparks });
