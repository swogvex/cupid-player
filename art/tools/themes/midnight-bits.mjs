// Midnight pieces: crescent moons, a sleeping star, night clouds, moonlit cover.
import { canvas, circle, clouds, dome, minus, poly, put, shade, softHeight, sparkle, stamp, tone } from "../kit.mjs";
import { centred, garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const MOON = ["z", "y", "N"];
const NIGHT = ["f", "g", "F"];

function crescent(c, cx, cy, r, { outline = "Z" } = {}) {
  const m = minus(circle(cx, cy, r), circle(cx + r * 0.55, cy - r * 0.3, r * 0.82));
  shade(c, { mask: m, height: dome(cx, cy, r, r, 1.1), ramp: MOON, outline, dither: 0, spec: { at: 0.97, ch: "w" } });
}

function motif(n) {
  const c = canvas(n, n);
  if (n === 5) return stamp(c, ["..yyy", ".yN..", "yy...", ".yy..", "..yyy"]);
  crescent(c, n / 2 - 0.3, n / 2, n / 2 - 0.2, { outline: n >= 9 ? "Z" : null });
  if (n >= 9) put(c, n - 2, Math.round(n * 0.62), "N");
  return c;
}

const starPts = (cx, cy, R, r, rot = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });

/** A crescent cradling a sleeping star; a shooting star crosses once per loop. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  const m = minus(circle(29, 11.5, 10), circle(34.5, 8.5, 8.4));
  shade(c, { mask: m, height: dome(29, 11.5, 10, 10, 1.1), ramp: MOON, outline: "Z", dither: 0.15, rim: 0.4, spec: { at: 0.96, ch: "w" } });
  // the star nods while it sleeps
  const bob = Math.sin((Math.PI * 2 * k) / n) * 0.6;
  const sm = poly(starPts(36, 12.5 + bob, 5.6, 2.6, 0.18));
  shade(c, { mask: sm, height: softHeight(sm, 64, 22, 1), ramp: ["z", "y", "N"], outline: "Z", dither: 0, spec: { at: 0.95, ch: "w" } });
  put(c, 34, 13 + Math.round(bob), "Z");
  put(c, 37, 13 + Math.round(bob), "Z");
  put(c, 35, 14 + Math.round(bob), "a");
  // shooting star during the first third
  const t = k / (n / 3);
  if (t < 1) {
    const x = 4 + t * 20, y = 3 + t * 4;
    put(c, x, y, "w");
    for (let i = 1; i <= 5; i++) put(c, x - i, y - i * 0.2, i < 3 ? "N" : "h");
  }
  twinkles(c, [[8, 14, 0.1], [52, 4, 0.45], [58, 15, 0.8], [46, 18, 0.3]], k, n);
  return c;
}

/** Centre piece with hanging stars and moons on threads, night clouds at both ends. */
function title(k, n) {
  const c = centred(centrePiece(k, n));
  const items = [["..y..", ".yNy.", "yNwNy", ".yNy.", "y...y"], ["N"], [".zyy", "zy..", "zy..", ".zyy"], ["N"]];
  garland(c, { from: [36, 4], to: [4, 2], sag: 5, string: "s", items, k, n, every: 6 });
  garland(c, { from: [TITLE_W - 36, 4], to: [TITLE_W - 4, 2], sag: 5, string: "s", items, k, n, every: 6, phase: 2 });
  clouds(c, [[4, 19, 4.5], [11, 20, 4], [TITLE_W - 5, 19, 4.5], [TITLE_W - 12, 20, 4]], { ramp: NIGHT, outline: "E", crease: "f", openBottom: true });
  twinkles(c, [[24, 17, 0.4], [TITLE_W - 24, 16, 0.85], [60, 1, 0.1]], k, n);
  return c;
}

function strip() {
  const c = canvas(128, 12);
  const base = [[6, 11, 5], [16, 9, 6], [28, 11, 5], [40, 10, 6], [52, 12, 5], [63, 9, 6], [74, 11, 5], [86, 10, 6], [98, 12, 5], [109, 9, 6], [120, 11, 5]];
  const circles = [];
  for (const [x, y, r] of base) for (const o of [-128, 0, 128]) circles.push([x + o, y + 1, r]);
  clouds(c, circles, { ramp: NIGHT, outline: "E", crease: "f", openBottom: true });
  for (const [x, y] of [[10, 2], [33, 4], [58, 1], [81, 3], [104, 2], [123, 5]]) put(c, x, y, "h");
  return c;
}

function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["d", "p", "q", "s"], y / 32, x, y, 0.9);
  crescent(c, 11, 11, 7.5);
  for (const [x, y] of [[22, 4], [26, 10], [19, 15], [4, 21], [27, 18]]) put(c, x, y, "N");
  sparkle(c, 23, 7, 2, "w", "y");
  sparkle(c, 5, 5, 2, "w", "y");
  clouds(c, [[2, 27, 5], [9, 25, 5.5], [16, 27, 6], [23, 25, 5.5], [29, 27, 5], [12, 30, 6]], { ramp: NIGHT, outline: "E", crease: "f", openBottom: true });
  return c;
}

/** Stars blink in turn over the cover. */
function shine(k, n) {
  const c = canvas(30, 30);
  const pts = [[22, 4], [26, 10], [19, 15], [4, 21], [27, 18], [14, 3]];
  pts.forEach(([x, y], i) => {
    if (Math.floor((k / n) * pts.length) === i) sparkle(c, x, y, 2, "w", "N");
  });
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "N", dark: "Z" } });
}
