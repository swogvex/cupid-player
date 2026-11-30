// Classic pieces: roses, a rose with leaves and gold glints, a gramophone cover.
import { bezier, canvas, circle, dome, ellipse, put, rect, shade, softHeight, sparkle, stamp, tone, tube, union } from "../kit.mjs";
import { saveBits, twinkles } from "./bits.mjs";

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
function title(k, n) {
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

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x++) put(c, x, 9 + Math.round(Math.sin((x / 128) * Math.PI * 6) * 1.5), "G");
  for (let x = 6; x < 128; x += 16) {
    stamp(c, [".S.", "SRS", ".S."], x, 4 + ((x >> 4) % 2) * 2);
    put(c, x + 8, 8, "H");
  }
  return c;
}

/** A gramophone with a brass horn and a rose. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["l", "p", "q"], 1 - y / 30, x, y, 0.8);
  // wooden box
  const box = rect(6, 20, 23, 27);
  shade(c, { mask: box, height: () => 1, ramp: ["d", "s", "a"], outline: "d", dither: 0 });
  for (let x = 7; x < 23; x++) put(c, x, 21, "h");
  // record on top
  const rec = ellipse(14, 19, 7, 1.6);
  shade(c, { mask: rec, height: () => 1, ramp: ["d"], outline: null, dither: 0 });
  put(c, 14, 19, "S");
  // horn: a tube flaring into a round bell
  const neck = tube(bezier([16, 19], [17, 15], [19, 12], [21, 10], 20), (t) => 0.9 + t * 2.4);
  const bell = ellipse(23.5, 8, 5.6, 5.2);
  const horn = union(neck.mask, bell);
  shade(c, { mask: horn, height: softHeight(horn, 30, 30, 1.2), ramp: ["z", "y", "Y"], outline: "d", dither: 0.2, spec: { at: 0.95, ch: "w" } });
  const mouth = ellipse(24.5, 7.2, 3.4, 3.2);
  shade(c, { mask: mouth, height: dome(24.5, 7.2, 3.4, 3.2), ramp: ["d", "z"], outline: null, dither: 0.4, light: [0.6, 0.6, 0.5] });
  // rose on the box
  stamp(c, [".SS.", "SRcS", ".SR.", ".G.."], 4, 16);
  sparkle(c, 6, 5, 2, "w", "y");
  put(c, 11, 9, "y");
  return c;
}

function shine(k, n) {
  const c = canvas(30, 30);
  // a glint runs up the brass horn
  const t = k / n;
  if (t < 0.6) put(c, 21 + t * 10, 16 - t * 18, "w");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "Y", dark: "d" } });
}
