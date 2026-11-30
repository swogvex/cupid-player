// Terminal mascot: a little spider bot with a CRT head. It bounces, taps its legs like typing,
// changes faces on its screen and lets binary digits float up from its heart antenna,
// in front of falling green code.
import { canvas, ellipse, put, rect, shade, sparkle, stamp, twinkleSize } from "../kit.mjs";
import { saveMascot as run } from "./mascot-run.mjs";

const SHELL = ["j", "k", "o"];
export const DIGITS = {
  0: ["DDD", "D.D", "D.D", "D.D", "DDD"],
  1: [".D.", "DD.", ".D.", ".D.", "DDD"],
};

export const LAYOUTS = {
  full: { w: 84, h: 56, k: 1, ox: 0, oy: 0 },
  compact: { w: 84, h: 36, k: 0.62, ox: 16, oy: -1 },
};
const P = (L, x, y) => [L.ox + x * L.k, L.oy + y * L.k];
const R = (L, r) => r * L.k;

/** Falling code: columns of 0/1 at different speeds, with a bright head. */
export function scene(L) {
  const N = 12;
  const frames = Array.from({ length: N }, (_, f) => {
    const c = canvas(L.w, L.h);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = "b";
    for (let col = 0; col * 5 < L.w; col++) {
      const speed = 1 + (col * 7) % 3, phase = (col * 13) % L.h;
      const head = (f * speed * 6 + phase) % (L.h + 18);
      for (let g = 0; g < 3; g++) {
        const y = head - g * 6;
        if (y < -5 || y >= L.h) continue;
        const glyph = DIGITS[(col + g + Math.floor(head / 6)) % 2];
        glyph.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && put(c, col * 5 + i, y + j, g === 0 ? "B" : g === 1 ? "D" : "s")));
      }
    }
    return c;
  });
  return { frames, fps: 6 };
}

export function back(L) {
  const c = canvas(L.w, L.h);
  // a little keyboard under its front legs
  const [kx, ky] = P(L, 24, 47);
  const kb = rect(Math.round(kx), Math.round(ky), Math.round(kx + R(L, 36)), Math.round(ky + R(L, 6)));
  shade(c, { mask: kb, height: () => 1, ramp: ["j", "k"], outline: "m", dither: 0 });
  for (let x = Math.round(kx) + 2; x < kx + R(L, 35); x += 3) for (let y = Math.round(ky) + 2; y < ky + R(L, 5); y += 2) put(c, x, y, "o");
  return c;
}

/** Head and body; b makes it bounce. */
export function body(L, b) {
  const c = canvas(L.w, L.h);
  const up = Math.sin(b * Math.PI) * 1.5;
  // round body
  const [bx, by] = P(L, 42, 38 - up);
  const bm = ellipse(bx, by, R(L, 9), R(L, 5.5));
  shade(c, { mask: bm, height: () => 1.5, ramp: SHELL, outline: "m", dither: 0.3 });
  // CRT head
  const [hx, hy] = P(L, 42, 23 - up);
  const head = rect(Math.round(hx - R(L, 12)), Math.round(hy - R(L, 9)), Math.round(hx + R(L, 12)), Math.round(hy + R(L, 9)));
  shade(c, { mask: head, height: (x, y) => 2 - Math.abs(x - hx) / 14 - Math.abs(y - hy) / 11, ramp: SHELL, outline: "m", dither: 0.2 });
  const screen = rect(Math.round(hx - R(L, 9)), Math.round(hy - R(L, 6.5)), Math.round(hx + R(L, 9)), Math.round(hy + R(L, 6.5)));
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (screen(x, y)) c[y][x] = y % 2 ? "S" : "q";
  // antenna
  for (let i = 1; i < R(L, 6); i++) put(c, hx, hy - R(L, 9) - i, "k");
  return c;
}

/** Legs: three on each side; s lifts the front pair as if typing. */
export function tail(L, s) {
  const c = canvas(L.w, L.h);
  const [bx, by] = P(L, 42, 38);
  for (const sx of [-1, 1])
    [0, 1, 2].forEach((g) => {
      const lift = g === 0 ? s * 2 : g === 2 ? (1 - s) * 1 : 0;
      const kneeX = bx + sx * R(L, 12 + g * 3), kneeY = by - R(L, 4 - g * 2) - lift;
      const footX = bx + sx * R(L, 15 + g * 4), footY = by + R(L, 8) - lift;
      for (let t = 0; t <= 1; t += 0.1) put(c, bx + sx * R(L, 7) + (kneeX - bx - sx * R(L, 7)) * t, by + (kneeY - by) * t, "k");
      for (let t = 0; t <= 1; t += 0.1) put(c, kneeX + (footX - kneeX) * t, kneeY + (footY - kneeY) * t, "j");
      put(c, footX, footY, "o");
    });
  return c;
}

/** Screen face: smile by default, blink (t), heart eyes (f). */
export function ears(L, t, f) {
  const c = canvas(L.w, L.h);
  const big = L.k === 1;
  const [hx, hy] = P(L, 42, 23);
  for (const sx of [-1, 1]) {
    const ex = Math.round(hx + sx * R(L, 4)), ey = Math.round(hy - R(L, 2));
    if (f > 0.5) stamp(c, big ? ["F.F", "FFF", ".F."] : ["F"], ex - (big ? 1 : 0), ey - 1);
    else if (t > 0.5) for (let i = -1; i <= 1; i++) put(c, ex + i, ey, "F");
    else for (const [dx, dy] of big ? [[-1, 0], [0, -1], [1, 0]] : [[0, 0]]) put(c, ex + dx, ey + dy, "F");
  }
  for (let dx = -R(L, 3); dx <= R(L, 3); dx++) put(c, hx + dx, hy + R(L, 3) + (Math.abs(dx) > R(L, 2) ? -1 : 0), "F");
  // heart on the antenna, blinking
  const [ax, ay] = [hx, hy - R(L, 15)];
  stamp(c, big ? ["F.F", "FFF", ".F."] : ["F"], Math.round(ax) - (big ? 1 : 0), Math.round(ay) - 1);
  return c;
}

/** Binary digits floating up from the antenna. */
export function hearts(L, i, n) {
  const c = canvas(L.w, L.h);
  const [ax, ay] = P(L, 42, 6);
  for (const [dx, ph] of [[-8, 0], [7, 0.5]]) {
    const t = (i / n + ph) % 1;
    if (t > 0.75 || L.k < 1) continue;
    stamp(c, DIGITS[Math.floor(t * 4) % 2].map((r) => r.replace(/D/g, t < 0.4 ? "B" : "D")), Math.round(ax + dx), Math.round(ay - t * 6 + 6));
  }
  return c;
}

/** A blinking cursor on the keyboard and glints. */
export function sparks(L, i, n) {
  const c = canvas(L.w, L.h);
  if (i % 12 < 6) {
    const [x, y] = P(L, 62, 44);
    for (let k = 0; k < 3; k++) put(c, x + k, y, "B");
  }
  for (const [x, y, ph] of [[8, 10, 0], [76, 14, 0.5]]) sparkle(c, ...P(L, x, y), twinkleSize((i / n + ph) % 1), "w", "B");
  return c;
}

export const saveMascot = (out) => run(out, LAYOUTS, { bodyFrames: 8, scene, back, body, tail, ears, hearts, sparks });
