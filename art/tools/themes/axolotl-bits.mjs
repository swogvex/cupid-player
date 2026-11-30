// Axolotl pieces: pastel hearts, an axolotl peeking over a cloud with two little pride flags,
// heart garlands, a pastel rainbow cover.
import { canvas, clouds, dome, ellipse, put, shade, sparkle, stamp, tone } from "../kit.mjs";
import { garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const FLAG = ["B", "P", "W", "P", "B"];
const HAND = {
  5: [".a.B.", "aaBBB", "aaBBB", ".aBB.", "..B.."],
  7: [".mm.mm.", "mwamBBm", "maaBBBm", "maaBBBm", ".maBBm.", "..mBm..", "...m..."],
  9: [".mmm.mmm.", "mwaamBBBm", "maaaBBBBm", "maaaBBBBm", "maaaBBBBm", ".maaBBBm.", "..maBBm..", "...mBm...", "....m...."],
  11: ["..mmm.mmm..", ".mwaamBBBm.", "mwaaaBBBBBm", "maaaaBBBBBm", "maaaaBBBBBm", "maaaaBBBBBm", ".maaaBBBBm.", "..maaBBBm..", "...maBBm...", "....mBm....", ".....m....."],
};
const motif = (n) => stamp(canvas(n, n), HAND[n]);

function flag(c, x, y, k, n, phase) {
  for (let i = 0; i < 9; i++) put(c, x, y + i, i === 0 ? "y" : "z");
  for (let fx = 1; fx <= 7; fx++) {
    const wave = Math.round(Math.sin((fx / 7) * Math.PI * 1.4 + (Math.PI * 2 * k) / n + phase) * 0.8 * (fx / 7));
    for (let fy = 0; fy < 5; fy++) put(c, x + fx, y + 1 + fy + wave, FLAG[fy]);
  }
}

/** The axolotl peeks over a cloud, a flag on each side, hearts around. */
function title(k, n) {
  const c = canvas(TITLE_W, 22);
  const cx = TITLE_W / 2;
  const bob = Math.round(Math.sin((Math.PI * 2 * k) / n) * 0.8);
  // head and gills
  const head = ellipse(cx, 8 + bob, 9, 7);
  shade(c, { mask: head, height: dome(cx, 8 + bob, 9, 7), ramp: ["j", "k", "o", "n"], outline: "m", dither: 0.2, spec: { at: 0.97, ch: "w" } });
  for (const sx of [-1, 1])
    [-0.6, -0.1, 0.35].forEach((a, g) => {
      for (let i = 0; i < 5; i++) put(c, cx + sx * (8.5 + Math.cos(a) * i), 6 + bob - g * 2 + Math.sin(a) * i, i % 2 ? "H" : "G");
    });
  for (const sx of [-1, 1]) {
    put(c, cx + sx * 4, 8 + bob, "d");
    put(c, cx + sx * 5.5, 10 + bob, "H");
  }
  for (let dx = -2; dx <= 2; dx++) put(c, cx + dx, 10 + bob + (Math.abs(dx) < 2 ? 1 : 0), "m");
  // the cloud it peeks over
  clouds(c, [[cx - 12, 21, 5], [cx - 5, 19, 5.5], [cx + 4, 19, 5.5], [cx + 12, 21, 5], [cx, 23, 6]], { ramp: ["f", "g", "w"], outline: "l", crease: "f", openBottom: true });
  flag(c, cx - 26, 3, k, n, 0);
  flag(c, cx + 18, 3, k, n, 1.5);
  const items = [["a.a", "aaa", ".a."], ["y"], ["B.B", "BBB", ".B."], ["w"]];
  garland(c, { from: [cx - 30, 4], to: [3, 2], sag: 4, string: "l", items, k, n, every: 6 });
  garland(c, { from: [cx + 30, 4], to: [TITLE_W - 3, 2], sag: 4, string: "l", items, k, n, every: 6, phase: 1 });
  clouds(c, [[3, 19, 4], [10, 20, 3.5], [TITLE_W - 4, 19, 4], [TITLE_W - 11, 20, 3.5]], { ramp: ["f", "g", "w"], outline: "l", crease: "f", openBottom: true });
  twinkles(c, [[22, 15, 0.1], [TITLE_W - 22, 14, 0.6]], k, n);
  return c;
}

function strip() {
  const c = canvas(128, 12);
  const base = [[6, 11, 5], [16, 9, 6], [28, 11, 5], [40, 10, 6], [52, 12, 5], [63, 9, 6], [74, 11, 5], [86, 10, 6], [98, 12, 5], [109, 9, 6], [120, 11, 5]];
  const circles = [];
  for (const [x, y, r] of base) for (const o of [-128, 0, 128]) circles.push([x + o, y + 1, r]);
  clouds(c, circles, { ramp: ["f", "g", "w"], outline: "l", crease: "f", openBottom: true });
  return c;
}

/** A pastel rainbow over clouds. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["b", "l", "q"], 1 - y / 30, x, y, 0.85);
  ["c", "a", "y", "B", "l"].forEach((ch, i) => {
    for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) {
      const d = Math.hypot(x - 15, y - 26);
      if (d < 17 - i * 2 && d >= 15 - i * 2) c[y][x] = ch;
    }
  });
  clouds(c, [[2, 26, 5], [8, 24, 5], [22, 24, 5], [28, 26, 5], [15, 30, 6]], { ramp: ["f", "g", "w"], outline: "l", crease: "f", openBottom: true });
  sparkle(c, 5, 5, 2, "w", "y");
  sparkle(c, 25, 7, 2, "w", "y");
  return c;
}

function shine(k, n) {
  const c = canvas(30, 30);
  const pts = [[5, 5], [25, 7], [15, 3], [9, 13]];
  const [x, y] = pts[Math.floor((k / n) * pts.length)];
  sparkle(c, x, y, 2, "w", "y");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "w", dark: "m" } });
}
