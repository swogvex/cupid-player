// Classic pieces: roses, a rose with leaves and gold glints, a retro jukebox cover.
import { canvas, circle, dome, ellipse, minus, put, rect, shade, softHeight, sparkle, stamp, union } from "../kit.mjs";
import { centred, garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const PETAL = ["R", "S", "c"];
const LEAF = ["G", "H"];

const HAND = {
  5: [".SSS.", "SRcSR", "SSRSS", ".RSR.", "..G.."],
  7: [".dSSd..".slice(0, 7), "dScSSd.", "dSRcRSd", "dRSRSRd", ".dRRRd.", "..dGd..", "...G..."],
  9: ["..dddd...", ".dScSSd..", "dSRccRSd.", "dScRRcSdd", "dRSccSRd.", ".dRSSRd..", "..dRRd...", "..GdGG...", ".GG.G...."],
  11: ["...ddddd...", "..dSccSSd..", ".dScRRcSSd.", "dSRcSScRSd.", "dScRccRcSdd", "dRScRRcSRd.", ".dRSccSRd..", "..dRRSRd...", "...dRRd.GG.", "..GGdG.GG..", ".GG..G....."],
};

function motif(n) {
  return stamp(canvas(n, n), HAND[n].map((r) => r.padEnd(n, ".").slice(0, n)));
}

/** A rose in bloom with two leaves and buds; gold glints come and go. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  // vine with leaves and buds to both sides
  for (let x = 6; x <= 58; x++) put(c, x, 14 + Math.round(Math.sin(x * 0.35) * 1.4), "G");
  for (const [x, y, d] of [[14, 12, -1], [22, 16, 1], [42, 16, 1], [50, 12, -1]]) {
    const m = ellipse(x, y, 3.4, 1.8);
    shade(c, { mask: m, height: dome(x, y, 3.4, 1.8), ramp: LEAF, outline: "O", dither: 0 });
    put(c, x + d, y, "G");
  }
  for (const [x, y] of [[8, 12], [56, 12]]) stamp(c, [".S.", "SRS", ".G."], x - 1, y - 1);
  // the rose: layered petals spiralling in
  const outer = union(circle(32, 11, 7), ellipse(32, 14, 8.5, 5));
  shade(c, { mask: outer, height: softHeight(outer, 64, 22, 1.1), ramp: PETAL, outline: "d", dither: 0.15, rim: 0.3 });
  for (const [r, ch] of [[5, "R"], [3.6, "S"], [2.2, "R"]]) {
    for (let a = 0; a < Math.PI * 1.6; a += 0.12) put(c, 32 + Math.cos(a + r) * r, 11 + Math.sin(a + r) * r * 0.8, ch);
  }
  put(c, 32, 11, "c");
  put(c, 29, 7, "c");
  twinkles(c, [[20, 4, 0], [44, 3, 0.4], [60, 18, 0.7], [4, 18, 0.2]], k, n);
  return c;
}

/** Centre piece, rosebud vines and gold flourishes at both ends. */
function title(k, n) {
  const c = centred(centrePiece(k, n));
  const items = [[".SS.", "SRcS", ".SR.", "..G."], ["HH", ".G"], [".S.", "SRS", ".G."], ["GH", "H."]];
  garland(c, { from: [34, 15], to: [8, 9], sag: -2, string: "G", items, k, n, every: 6 });
  garland(c, { from: [TITLE_W - 34, 15], to: [TITLE_W - 8, 9], sag: -2, string: "G", items, k, n, every: 6, phase: 1 });
  // gold scroll flourishes
  const scroll = ["..yyy.", ".y...y", "y..y.y", "y.y..y".slice(0, 6), ".y.yy.", "..y..."];
  stamp(c, scroll, 1, 6);
  stamp(c, scroll.map((r) => [...r].reverse().join("")), TITLE_W - 7, 6);
  twinkles(c, [[18, 3, 0.15], [TITLE_W - 18, 4, 0.6], [60, 20, 0.9]], k, n);
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x++) put(c, x, 9 + Math.round(Math.sin((x / 128) * Math.PI * 6) * 1.5), "G");
  for (let x = 6; x < 128; x += 16) {
    stamp(c, [".S.", "SRS", ".S."], x, 4 + ((x >> 4) % 2) * 2);
    put(c, x + 8, 8, "H");
  }
  return c;
}

const ARCH = ["S", "F", "y", "Y"];

/** A retro jukebox: neon arch, a window of records, a chrome grille, on warm wallpaper. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = x % 6 < 3 ? "q" : "p";
  // cabinet: an arch on a box
  const body = union(ellipse(15, 11, 10, 9), rect(5, 11, 24, 27));
  shade(c, { mask: body, height: softHeight(body, 30, 30, 1), ramp: ["d", "s", "a"], outline: "d", dither: 0.2 });
  // neon bands following the arch
  for (const [i, ch] of ARCH.entries()) {
    const ring = minus(ellipse(15, 11, 9 - i, 8 - i), ellipse(15, 11, 8 - i, 7 - i));
    for (let y = 2; y < 13; y++) for (let x = 5; x < 25; x++) if (ring(x, y)) c[y][x] = ch;
  }
  // glass window with records
  const glass = rect(9, 9, 20, 15);
  for (let y = 9; y <= 15; y++) for (let x = 9; x <= 20; x++) if (glass(x, y)) c[y][x] = y === 9 ? "u" : "d";
  for (const x of [11, 15, 19]) {
    stamp(c, [".s.", "sRs", ".s."], x - 1, 11);
  }
  // chrome strip and speaker grille
  for (let x = 6; x <= 23; x++) put(c, x, 17, x % 2 ? "C" : "x");
  for (let y = 19; y <= 25; y += 2) for (let x = 8; x <= 21; x += 2) put(c, x, y, "u");
  for (let x = 7; x <= 22; x++) put(c, x, 27, "C");
  put(c, 6, 28, "d");
  put(c, 23, 28, "d");
  sparkle(c, 3, 4, 2, "w", "y");
  put(c, 27, 6, "y");
  return c;
}

/** The neon of the arch runs through its colours. */
function shine(k, n) {
  const c = canvas(30, 30);
  ARCH.forEach((_, i) => {
    const ch = ARCH[(i + Math.floor((k / n) * 8)) % ARCH.length];
    const ring = minus(ellipse(15, 11, 9 - i, 8 - i), ellipse(15, 11, 8 - i, 7 - i));
    for (let y = 2; y < 13; y++) for (let x = 5; x < 25; x++) if (ring(x, y)) c[y][x] = ch;
  });
  // the window glass catches a moving glint
  const gx = 9 + Math.round((k / n) * 11);
  put(c, gx, 10, "x");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "Y", dark: "d" } });
}
