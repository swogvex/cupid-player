// Abyss pieces: eldritch eyes, a sunken temple with tentacles, kelp, a rune tablet cover.
import { bezier, canvas, dome, ellipse, put, rect, shade, sparkle, stamp, tone, tube } from "../kit.mjs";
import { saveBits, TITLE_W, twinkles } from "./bits.mjs";

const HAND = {
  5: [".mmm.", "myhym", "mhdhm", "myhym", ".mmm."],
  7: ["..mmm..", ".myyym.", "myhwhym", "myhdhym", "myhhhym", ".myyym.", "..mmm.."],
  9: ["...mmm...", ".mmyyymm.", "myywhhyym", "myhhdhhym", "myhhdhhym", "myhhdhhym", "myyhhhyym", ".mmyyymm.", "...mmm..."],
  11: ["....mmm....", "..mmyyymm..", ".myywhhyym.", "myywhdhhyym", "myhhhdhhhym", "myhhhdhhhym", "myhhhdhhhym", "myyhhdhhyym", ".myyhhhyym.", "..mmyyymm..", "....mmm...."],
};
const motif = (n) => stamp(canvas(n, n), HAND[n]);

function tentacle(c, x0, y0, side, k, n, len = 12) {
  const wave = Math.sin((Math.PI * 2 * k) / n + side) * 1.5;
  const pts = bezier([x0, y0], [x0 + side * 3, y0 - len * 0.4], [x0 + side * (6 + wave), y0 - len * 0.8], [x0 + side * (4 + wave), y0 - len], 24);
  const tb = tube(pts, (t) => 2.2 - t * 1.6);
  shade(c, { mask: tb.mask, height: tb.height, ramp: ["j", "k", "o"], outline: "m", dither: 0 });
  for (let i = 4; i < pts.length - 4; i += 5) put(c, pts[i][0] - side, pts[i][1], "n"); // suckers
}

/** Sunken temple: a glowing doorway between two pillars, tentacles curling up at both sides. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  const glow = 0.5 + 0.5 * Math.sin((Math.PI * 2 * k) / n);
  // stepped roof and pillars
  const temple = rect(22, 6, 41, 21);
  shade(c, { mask: temple, height: () => 1, ramp: ["G", "H", "I"], outline: "O", dither: 0 });
  for (let x = 20; x <= 43; x++) put(c, x, 6, "I");
  for (let x = 24; x <= 39; x++) put(c, x, 4, "H");
  for (let x = 28; x <= 35; x++) put(c, x, 2, "H");
  for (const x of [24, 38]) for (let y = 7; y < 21; y++) put(c, x, y, y % 3 ? "G" : "O");
  // the doorway glows in a slow pulse
  const door = ellipse(31.5, 15, 4, 7);
  for (let y = 9; y < 21; y++) for (let x = 27; x < 37; x++) if (door(x, y)) c[y][x] = tone(["a", "h", "Y"], glow * (1 - Math.abs(x - 31.5) / 5), x, y, 0.6);
  tentacle(c, 17, 21, -1, k, n);
  tentacle(c, 46, 21, 1, k, n);
  twinkles(c, [[8, 6, 0.1], [56, 8, 0.6]], k, n);
  return c;
}

/** A skyline of sunken ruins across the whole bar, windows flickering, the temple in the middle. */
function title(k, n) {
  const c = canvas(TITLE_W, 22);
  const towers = [[1, 9, 5], [7, 13, 4], [12, 7, 6], [19, 15, 3], [23, 10, 5], [29, 12, 4], [34, 8, 4], [82, 9, 4], [87, 13, 4], [92, 8, 5], [98, 15, 3], [102, 10, 6], [109, 13, 4], [114, 7, 6]];
  for (const [x, h, w] of towers) {
    const top = 22 - h;
    for (let y = top; y < 22; y++) for (let i = 0; i < w; i++) put(c, x + i, y, i === 0 ? "O" : y === top ? "I" : i === w - 1 ? "G" : "H");
    // a pointed roof on the taller ones
    if (h > 11) for (let i = 1; i < w - 1; i++) put(c, x + i, top - 1, "I");
    // windows: some flicker with k
    for (let y = top + 2; y < 20; y += 3)
      for (let i = 1; i < w - 1; i += 2) {
        const lit = (x * 7 + y * 3 + i + Math.floor((k / n) * 6)) % 5 === 0;
        put(c, x + i, y, lit ? "Y" : "O");
      }
  }
  const piece = centrePiece(k, n);
  piece.forEach((row, y) => row.forEach((ch, x) => ch !== "." && put(c, x + 28, y, ch)));
  // kelp swaying in front of the ruins, bubbles rising
  for (const x of [5, 17, 27, 90, 100, 112]) {
    const sw = Math.sin((Math.PI * 2 * k) / n + x) * 0.8;
    for (let i = 0; i < 7; i++) put(c, x + Math.round(sw * (i / 7)), 21 - i, i % 2 ? "W" : "V");
  }
  for (const [x, ph] of [[10, 0], [44, 0.4], [76, 0.7], [106, 0.2]]) {
    const t = (k / n + ph) % 1;
    put(c, x + Math.round(Math.sin(t * 9)), Math.round(20 - t * 20), "U");
  }
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x += 6) {
    const h = 4 + ((x * 11) % 7);
    for (let i = 0; i < h; i++) put(c, x + Math.round(Math.sin(i * 0.8 + x) * 0.8), 11 - i, i % 2 ? "W" : "V");
  }
  for (const [x, y] of [[9, 3], [40, 5], [71, 2], [102, 4]]) put(c, x, y, "U");
  return c;
}

/** A carved rune tablet in deep water. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["d", "b", "p", "q"], 1 - y / 30, x, y, 0.85);
  const tab = rect(6, 5, 23, 25);
  shade(c, { mask: tab, height: (x, y) => 2 - Math.abs(x - 14.5) / 9 - Math.abs(y - 15) / 12, ramp: ["Q", "P", "o"], outline: "m", dither: 0.4 });
  // elder sign: a five-pointed star in a circle, carved
  for (let a = 0; a < Math.PI * 2; a += 0.08) put(c, 14.5 + Math.cos(a) * 6, 15 + Math.sin(a) * 6, "m");
  const pts = Array.from({ length: 5 }, (_, i) => [14.5 + Math.cos(-Math.PI / 2 + (i * 4 * Math.PI) / 5) * 5.5, 15 + Math.sin(-Math.PI / 2 + (i * 4 * Math.PI) / 5) * 5.5]);
  for (let i = 0; i < 5; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % 5];
    for (let t = 0; t <= 1; t += 0.05) put(c, ax + (bx - ax) * t, ay + (by - ay) * t, "m");
  }
  for (const x of [2, 26]) for (let i = 0; i < 10; i++) put(c, x + Math.round(Math.sin(i) * 0.8), 29 - i, i % 2 ? "W" : "V");
  sparkle(c, 25, 4, 2, "w", "h");
  return c;
}

/** The carved sign glows in a slow pulse. */
function shine(k, n) {
  const c = canvas(30, 30);
  if (Math.sin((Math.PI * 2 * k) / n) < 0.2) return c;
  for (let a = 0; a < Math.PI * 2; a += 0.08) put(c, 14.5 + Math.cos(a) * 6, 15 + Math.sin(a) * 6, "h");
  put(c, 14.5, 15, "Y");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "h", dark: "m" } });
}
