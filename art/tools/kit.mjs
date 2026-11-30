// Pixel-art kit v2: canvases, masks, lit shapes with selective outlines, tubes, clouds, saving.
// Light always comes from the top-left. A "tone ramp" goes dark -> light.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------- canvas ----------
export const canvas = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
export const clone = (c) => c.map((r) => [...r]);
export const text = (c) => c.map((r) => r.join(""));
export const W = (c) => c[0].length;
export const H = (c) => c.length;
export const put = (c, x, y, ch) => {
  x = Math.round(x);
  y = Math.round(y);
  if (ch && ch !== "." && y >= 0 && y < c.length && x >= 0 && x < c[0].length) c[y][x] = ch;
};
export const get = (c, x, y) => (y >= 0 && y < c.length && x >= 0 && x < c[0].length ? c[y][x] : ".");
/** Stamps rows of text ("." = transparent) at (x, y). */
export function stamp(c, rows, x = 0, y = 0) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && put(c, x + i, y + j, ch)));
  return c;
}
/** Layers stacked bottom to top into a new canvas. */
export function merge(...layers) {
  const out = canvas(W(layers[0]), H(layers[0]));
  for (const l of layers) l.forEach((r, y) => r.forEach((ch, x) => ch !== "." && (out[y][x] = ch)));
  return out;
}
export const mirrorX = (c) => c.map((r) => [...r].reverse());
/** Replaces letters: map {from: to}. */
export const recolor = (c, map) => c.map((r) => r.map((ch) => map[ch] ?? ch));
/** Moves every pixel by (dx, dy). */
export function shift(c, dx, dy) {
  const out = canvas(W(c), H(c));
  c.forEach((r, y) => r.forEach((ch, x) => ch !== "." && put(out, x + dx, y + dy, ch)));
  return out;
}

// ---------- masks ----------
export const ellipse = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
export const circle = (cx, cy, r) => ellipse(cx, cy, r, r);
export const rect = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
export function poly(pts) {
  return (x, y) => {
    let inside = false;
    const px = x + 0.5, py = y + 0.5;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
}
export const union = (...m) => (x, y) => m.some((f) => f(x, y));
export const minus = (a, b) => (x, y) => a(x, y) && !b(x, y);
export const inter = (a, b) => (x, y) => a(x, y) && b(x, y);
/** Heart of size w x h whose top-left is (ox, oy). */
export function heart(ox, oy, w, h) {
  return (x, y) => {
    const u = ((x - ox + 0.5) / w - 0.5) * 2.4, v = (0.6 - (y - oy + 0.5) / h) * 2.45 + 0.1;
    return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
  };
}
/** Points of a cubic bezier. */
export function bezier(p0, p1, p2, p3, n = 40) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [
      u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
      u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1],
    ];
  });
}
/** A tube along points with radius r(t) (0..1): tails, stems, ribbons. */
export function tube(pts, r) {
  const rr = typeof r === "function" ? r : () => r;
  const caps = pts.map(([x, y], i) => [x, y, rr(i / (pts.length - 1))]);
  const mask = (x, y) => caps.some(([cx, cy, R]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= R * R);
  const height = (x, y) => {
    let best = 0;
    for (const [cx, cy, R] of caps) {
      const d = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
      if (d < R * R) best = Math.max(best, Math.sqrt(R * R - d));
    }
    return best;
  };
  return { mask, height, caps };
}

// ---------- height fields ----------
export const dome = (cx, cy, rx, ry, k = 1) => (x, y) => {
  const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
  return d >= 1 ? 0 : Math.sqrt(1 - d) * k * Math.min(rx, ry);
};
/** Soft dome for any mask: height from the distance to the edge. */
export function softHeight(mask, w, h, k = 1) {
  const d = Array.from({ length: h }, () => Array(w).fill(0));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask(x, y)) continue;
      let best = 9;
      for (let yy = y - 8; yy <= y + 8; yy++)
        for (let xx = x - 8; xx <= x + 8; xx++) if (!mask(xx, yy)) best = Math.min(best, Math.hypot(xx - x, yy - y));
      d[y][x] = best;
    }
  return (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Math.sqrt(d[y][x]) * k * 2);
}

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
/** Quantises v (0..1) to a ramp; `dither` is the width of the dithered band between tones (0 = none). */
export function tone(ramp, v, x, y, dither = 0.25) {
  const n = ramp.length, t = Math.min(n - 1, Math.max(0, v * (n - 1) * 0.9999));
  const lo = Math.floor(t);
  let f = t - lo;
  const a = 0.5 - dither / 2, b = 0.5 + dither / 2;
  f = f < a ? 0 : f > b ? 1 : (f - a) / Math.max(dither, 1e-6);
  return ramp[Math.min(n - 1, lo + (f > (BAYER[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))];
}

/**
 * Paints a lit shape.
 *  ramp      dark..light letters (or (x,y) => ramp)
 *  outline   dark outline letter; with selout the lit edge (top/left) uses `ramp[1]` instead
 *  light     direction vector; ambient lifts the darkest side
 *  spec      { at: 0..1, ch } highlight on the brightest spot
 */
export function shade(c, { mask, height, ramp, outline = null, selout = true, dither = 0.25, light = [-0.55, -0.7, 0.55], bias = 0, spec = null, rim = null }) {
  const w = W(c), h = H(c);
  const L = Math.hypot(...light), l = light.map((q) => q / L);
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask(x, y);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask(x, y)) continue;
      const r = typeof ramp === "function" ? ramp(x, y) : ramp;
      const outUp = !inside(x, y - 1), outLeft = !inside(x - 1, y), outDown = !inside(x, y + 1), outRight = !inside(x + 1, y);
      if (outline && (outUp || outLeft || outDown || outRight)) {
        // selective outline: the lit side melts into the fill, the shadow side stays dark
        c[y][x] = selout && (outUp || outLeft) && !outDown && !outRight ? r[Math.min(1, r.length - 1)] : outline;
        continue;
      }
      const gx = (height(x + 1, y) - height(x - 1, y)) / 2, gy = (height(x, y + 1) - height(x, y - 1)) / 2;
      const len = Math.hypot(gx, gy, 1);
      const lit = (-gx * l[0] - gy * l[1] + l[2]) / len;
      let v = Math.min(1, Math.max(0, (lit - 0.15) / 0.85 + bias));
      // bounce light: the bottom-right rim gets a touch lighter so forms read round
      if (rim && (outDown || outRight || !inside(x + 1, y + 1))) v = Math.max(v, rim);
      let ch = tone(r, v, x, y, dither);
      if (spec && v >= spec.at && (!spec.mask || spec.mask(x, y))) ch = spec.ch;
      c[y][x] = ch;
    }
  return c;
}

/** Fluffy clouds from circles [cx, cy, r, ry?]; creases where puffs overlap. */
export function clouds(c, circles, { ramp, outline, crease = null, dither = 0.2, openBottom = false } = {}) {
  const domes = circles.map(([cx, cy, r, ry]) => dome(cx, cy, r, ry ?? r, 1));
  const masks = circles.map(([cx, cy, r, ry]) => ellipse(cx, cy, r, ry ?? r));
  const hh = H(c);
  const mask = (x, y) => (openBottom && y >= hh) || masks.some((m) => m(x, y));
  const height = (x, y) => Math.max(0, ...domes.map((d) => d(x, y)));
  shade(c, { mask, height, ramp, outline, dither });
  if (crease) {
    const owner = (x, y) => {
      let b = -1, bh = 0;
      domes.forEach((d, i) => {
        const v = d(x, y);
        if (v > bh) (bh = v), (b = i);
      });
      return b;
    };
    for (let y = 1; y < hh - 1; y++)
      for (let x = 1; x < W(c) - 1; x++) {
        if (c[y][x] === "." || c[y][x] === outline) continue;
        const o = owner(x, y), below = c[y + 1][x];
        if (below !== "." && below !== outline && owner(x, y + 1) !== o && height(x, y) > height(x, y + 1)) c[y][x] = crease;
      }
  }
  return c;
}

/** 4-point sparkle of size 1 (dot), 2 (plus) or 3 (long plus). */
export function sparkle(c, x, y, size, core = "w", ray = "y") {
  if (size <= 0) return c;
  put(c, x, y, core);
  if (size >= 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(c, x + dx, y + dy, ray);
  if (size >= 3) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) put(c, x + dx, y + dy, ray);
  return c;
}

/** Twinkle phase 0..1 -> sparkle size, with a long rest so many of them never blink together. */
export const twinkleSize = (t) => (t < 0.55 ? 0 : t < 0.64 ? 1 : t < 0.73 ? 2 : t < 0.86 ? 3 : t < 0.93 ? 2 : 1);

// ---------- output ----------
export function writer(themeId) {
  const dir = themeId ? join(ROOT, "themes", themeId, "sprites") : join(ROOT, "sprites");
  mkdirSync(dir, { recursive: true });
  return {
    dir,
    clean() {
      for (const f of readdirSync(dir)) if (f.endsWith(".txt")) rmSync(join(dir, f));
    },
    /** frames: array of canvases (or text rows). order: playback order. fps: frames per second. */
    save(name, frames, { order = null, fps = 12 } = {}) {
      const rows = frames.map((f) => (typeof f[0] === "string" ? f : text(f)));
      const w = rows[0][0].length, h = rows[0].length;
      rows.forEach((f, i) => {
        if (f.length !== h || f.some((r) => r.length !== w)) throw new Error(`${name}: frame ${i} has a wrong size`);
      });
      let body = rows.map((f) => f.join("\n")).join("\n---\n");
      if (order) body = `# order: ${order.join(" ")}\n` + body;
      if (rows.length > 1 || order) body = `# fps: ${fps}\n` + body;
      writeFileSync(join(dir, `${name}.txt`), body + "\n");
    },
  };
}

/** Unique frames + play order from a timeline of argument tuples. */
export function sequence(timeline, draw) {
  const seen = new Map(), frames = [], order = [];
  for (const args of timeline) {
    const key = JSON.stringify(args);
    if (!seen.has(key)) {
      seen.set(key, frames.length);
      frames.push(text(draw(...args)));
    }
    order.push(seen.get(key));
  }
  return { frames, order };
}

/** Writes a whole theme.json: name, picker order, CSS tokens and sprite palette. */
export function writeTheme(themeId, { name, order, tokens, palette }) {
  const dir = join(ROOT, "themes", themeId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "theme.json"), JSON.stringify({ name, order, sprites: palette, tokens }, null, 2) + "\n");
}

/** Rewrites the "sprites" palette of a theme.json (the CSS tokens stay as they are). */
export function writePalette(themeId, palette) {
  const file = join(ROOT, "themes", themeId, "theme.json");
  const cfg = JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));
  cfg.sprites = palette;
  writeFileSync(file, JSON.stringify(cfg, null, 2) + "\n");
}
