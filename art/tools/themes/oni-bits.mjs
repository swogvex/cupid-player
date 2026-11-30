// Oni pieces: torii gates, a small oni mask on a shimenawa rope, a torii under the blood moon.
import { canvas, circle, ellipse, minus, put, shade, softHeight, sparkle, stamp, tone, union } from "../kit.mjs";
import { garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const HAND = {
  5: ["RRRRR", ".D.D.", "RRRRR", ".D.D.", ".D.D."],
  7: ["RRRRRRR", "D.R.R.D", "..R.R..", "RRRRRRR", "..D.D..", "..D.D..", "..D.D.."],
  9: ["DRRRRRRRD", "RRRRRRRRR", "..D...D..", "RRRRRRRRR", "..R...R..", "..R...R..", "..R...R..", "..D...D..", "..D...D.."],
  11: ["DRRRRRRRRRD", "RRRRRRRRRRR", "...D...D...", "..RRRRRRR..", "..rR...Rr..", "...R...R...", "...R...R...", "...R...R...", "...D...D...", "...D...D...", "..DDD.DDD.."],
};
const motif = (n) => stamp(canvas(n, n), HAND[n]);

/** A small oni mask glaring between ropes; its eyes flare now and then. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  const mx = 32, my = 12;
  for (const sx of [-1, 1])
    for (let i = 0; i < 6; i++) {
      put(c, mx + sx * (4 + i * 0.7), my - 6 - i, i > 4 ? "x" : "P");
      put(c, mx + sx * (5 + i * 0.7), my - 6 - i, i > 4 ? "x" : "Q");
    }
  const face = union(ellipse(mx, my, 7.5, 8), ellipse(mx, my + 3, 7.8, 5.5));
  shade(c, { mask: face, height: softHeight(face, 64, 22, 1), ramp: ["u", "x", "w"], outline: "d", dither: 0.2 });
  const flare = Math.floor((k / n) * 4) === 2;
  for (const sx of [-1, 1]) {
    // slanted eye: dark slit with a gold (or flaring red) iris
    for (let i = 0; i < 4; i++) put(c, mx + sx * (1 + i), my - 1 + (i > 1 ? -1 : 0), "d");
    put(c, mx + sx * 2.5, my, flare ? "r" : "y");
    put(c, mx + sx * 3.5, my, "d");
    // heavy brow
    for (let i = 0; i < 5; i++) put(c, mx + sx * (1 + i), my - 3 - i * 0.6, "d");
    // war paint on the cheeks
    for (let i = 0; i < 3; i++) {
      put(c, mx + sx * (4 + i * 0.5), my + 2 + i, "R");
      put(c, mx + sx * (5 + i * 0.5), my + 2 + i, "R");
    }
  }
  put(c, mx, my - 5, "R");
  put(c, mx, my - 4, "R");
  const mouth = minus(ellipse(mx, my + 6, 5, 2.6), ellipse(mx, my + 4.2, 4.6, 1.5));
  for (let y = 0; y < 22; y++) for (let x = 0; x < 64; x++) if (mouth(x, y)) c[y][x] = "d";
  for (const dx of [-3, 3]) {
    put(c, mx + dx, my + 5, "w");
    put(c, mx + dx, my + 6, "w");
  }
  twinkles(c, [[14, 4, 0.2], [50, 3, 0.7]], k, n);
  return c;
}

/** Shimenawa ropes with paper streamers swaying, lanterns at both ends, a red moon behind. */
function title(k, n) {
  const c = canvas(TITLE_W, 22);
  const moon = circle(94, 9, 7);
  for (let y = 0; y < 22; y++) for (let x = 0; x < TITLE_W; x++) if (moon(x, y)) c[y][x] = tone(["M", "N"], 1 - y / 22, x, y, 0.6);
  const piece = centrePiece(k, n);
  piece.forEach((row, y) => row.forEach((ch, x) => ch !== "." && put(c, x + 28, y, ch)));
  const shide = [["w", "x", ".w", ".x", "w"], ["P"], ["x", "w", "x.", "w."]];
  garland(c, { from: [52, 5], to: [8, 3], sag: 4, string: "P", items: shide, k, n, every: 7 });
  garland(c, { from: [68, 5], to: [TITLE_W - 8, 3], sag: 4, string: "P", items: shide, k, n, every: 7, phase: 1.5 });
  for (const x of [2, TITLE_W - 6]) {
    for (let y = 0; y < 3; y++) put(c, x + 2, y, "s");
    stamp(c, ["DRRD", "RrrR", "RrrR", "DRRD", ".yy."], x, 3);
  }
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x++) {
    const y = Math.round(10 - (x % 32 < 16 ? (x % 16) / 4 : 4 - (x % 16) / 4));
    if (x % 2 === 0) put(c, x, y, "s");
  }
  for (const x of [12, 44, 76, 108]) stamp(c, ["c.", ".c"], x, 3);
  return c;
}

/** A torii under the blood moon, petals in the air. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["d", "b", "q", "s"], y / 30, x, y, 0.85);
  const moon = circle(15, 11, 8);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) if (moon(x, y)) c[y][x] = tone(["M", "N"], 1 - y / 22, x, y, 0.7);
  // the gate in black silhouette against the moon
  stamp(c, HAND[11].map((r) => r.replace(/[A-Za-z]/g, "d")), 9, 12);
  for (let x = 0; x < 30; x++) for (let y = 24; y < 30; y++) c[y][x] = y === 24 ? "s" : "d";
  for (const [x, y] of [[4, 6], [24, 4], [26, 18], [5, 19]]) stamp(c, ["c.", "xc"], x, y);
  sparkle(c, 3, 3, 1, "w");
  return c;
}

/** Petals drifting down over the cover. */
function shine(k, n) {
  const c = canvas(30, 30);
  for (const ph of [0, 0.5]) {
    const t = (k / n + ph) % 1;
    put(c, Math.round(6 + t * 18 + Math.sin(t * 9) * 2), Math.round(t * 24), "c");
  }
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "r", dark: "D" } });
}
