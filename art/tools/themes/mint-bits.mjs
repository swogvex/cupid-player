// Mint pieces: four-leaf clovers, a clover with a sliding dew drop, a meadow cover.
import { canvas, clouds, dome, ellipse, heart, put, shade, softHeight, sparkle, stamp, tone } from "../kit.mjs";
import { centred, garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const LEAF = ["G", "H", "I"];

/** Four heart-shaped leaves, each turned so its tip points at the centre. */
function clover(c, cx, cy, r) {
  const leaf = heart(0, 0, 1, 1);
  const leaves = [0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 2 + Math.PI / 4; // diagonal leaves
    const ca = Math.cos(a), sa = Math.sin(a), size = r * 1.05;
    return (x, y) => {
      // local frame: v runs from the centre outwards, u across the leaf
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const v = dx * ca + dy * sa, u = -dx * sa + dy * ca;
      return leaf((u / size + 0.5) - 0.5, (1 - v / size) - 0.5);
    };
  });
  // each leaf keeps its own outline, so the four read as separate leaves
  for (const m of leaves) shade(c, { mask: m, height: softHeight(m, c[0].length, c.length, 0.9), ramp: LEAF, outline: "O", dither: 0, spec: { at: 0.96, ch: "x" } });
  put(c, cx - 0.5, cy - 0.5, "G");
}

const HAND = {
  5: [".H.H.", "HIHIH", ".HGH.", "HIHIH", ".H.H."],
  7: [".OO.OO.", "OIHOHHO", "OHHGHHO", ".OGGGO.", "OHHGHHO", "OHHOHGO", ".OO.OO."],
  9: [".OO...OO.", "OIHO.OHHO", "OHHHOHHGO", ".OHHGHGO.", "...GGG...", ".OHHGHGO.", "OHHHOHGGO", "OHGO.OGGO", ".OO...OO."],
  11: [".OOO...OOO.", "OIHHO.OHHHO", "OHHHHOHHHGO", "OHHHHGHHGGO", ".OOHHGHGOO.", "....GGG....", ".OOHHGHGOO.", "OHHHHGHHGGO", "OHHHHOHHGGO", "OHHGO.OHGGO", ".OOO...OOO."],
};

const motif = (n) => stamp(canvas(n, n), HAND[n]);

/** A clover with two sprouting leaves; a dew drop slides down a leaf and glints. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  // stem and side leaves
  for (let y = 12; y < 22; y++) put(c, 32 + (y > 17 ? 1 : 0), y, "G");
  for (const sx of [-1, 1]) {
    const lm = ellipse(32 + sx * 9, 16, 7, 2.6);
    shade(c, { mask: lm, height: dome(32 + sx * 9, 16, 7, 2.6), ramp: LEAF, outline: "O", dither: 0 });
    for (let i = 3; i < 13; i++) put(c, 32 + sx * i, 16, "G");
  }
  clover(c, 32, 9, 9);
  // dew drop: slides along the right leaf, glints, falls back
  const t = (k / n) % 1;
  const dx = Math.round(36 + t * 8), dy = 15 - (t < 0.5 ? 0 : 0);
  put(c, dx, dy, "U");
  put(c, dx, dy - 1, t > 0.4 && t < 0.6 ? "w" : "V");
  twinkles(c, [[8, 6, 0], [56, 5, 0.5], [14, 18, 0.7], [50, 19, 0.25]], k, n);
  // tiny white flowers
  for (const [x, y] of [[18, 12], [46, 12]]) stamp(c, [".x.", "xyx", ".x."], x - 1, y - 1);
  return c;
}

/** Centre piece, leafy vines with daisies, and a ladybug strolling along the left vine. */
function title(k, n) {
  const c = centred(centrePiece(k, n));
  const items = [["IIH", ".HG"], [".x.x.", "xxyxx", ".x.x."], ["HII", "GH."], [".x.", "xyx", ".x."]];
  garland(c, { from: [33, 16], to: [2, 12], sag: -3, string: "G", items, k, n, every: 6 });
  garland(c, { from: [TITLE_W - 33, 16], to: [TITLE_W - 2, 12], sag: -3, string: "G", items, k, n, every: 6, phase: 1.2 });
  // ladybug walking along the vine and back
  const t = Math.abs(((k / n) * 2) % 2 - 1), x = Math.round(30 - t * 24), y = Math.round(16 - (30 - x) * (4 / 31) - Math.sin(((30 - x) / 31) * Math.PI) * -3) - 2;
  stamp(c, [".m.", "rmr", "rrr"], x - 1, y - 1);
  twinkles(c, [[16, 4, 0.2], [TITLE_W - 16, 3, 0.65]], k, n);
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 1; x < 128; x += 4) {
    const h = 3 + ((x * 13) % 6);
    for (let i = 0; i < h; i++) put(c, x + (i > h * 0.6 ? ((x >> 2) % 2 ? 1 : -1) : 0), 11 - i, i < h / 2 ? "G" : "H");
  }
  for (const x of [9, 37, 66, 95, 118]) stamp(c, [".x.", "xyx", ".x."], x, 3);
  return c;
}

function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["U", "V", "x"], 1 - y / 18, x, y, 0.9);
  clouds(c, [[7, 8, 3.2], [11, 7, 3.6], [15, 8.5, 2.8]], { ramp: ["U", "x", "w"], outline: "V", dither: 0 });
  // rolling hills
  const far = (x, y) => y > 17 + Math.sin(x * 0.25) * 1.5;
  const near = (x, y) => y > 21 + Math.sin(x * 0.18 + 2) * 2;
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 30; x++) {
      if (near(x, y)) c[y][x] = tone(LEAF, 0.7 - (y - 21) / 14, x, y, 0.6);
      else if (far(x, y)) c[y][x] = (x + y) % 5 ? "I" : "H";
    }
  for (const [x, y] of [[4, 25], [9, 27], [15, 24], [21, 27], [26, 25], [12, 20], [23, 19]]) stamp(c, [".x.", "xyx", ".x."], x - 1, y - 1);
  sparkle(c, 25, 4, 2, "w", "y");
  return c;
}

function shine(k, n) {
  const c = canvas(30, 30);
  const pts = [[4, 25], [9, 27], [15, 24], [21, 27], [26, 25]];
  const i = Math.floor((k / n) * pts.length);
  sparkle(c, pts[i][0], pts[i][1] - 2, 1, "w", "y");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "I", dark: "O" } });
}
