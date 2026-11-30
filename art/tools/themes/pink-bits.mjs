// Lovely pieces: hearts, winged heart with a halo, cloud strip, vinyl cover.
import { canvas, circle, clouds, dome, ellipse, heart, mirrorX, put, shade, softHeight, sparkle, stamp, tone } from "../kit.mjs";
import { centred, garland, saveBits, TITLE_W, twinkles } from "./bits.mjs";

const CUSHION = ["r", "a", "h", "c"];
const CLOUD = ["f", "g", "w"];

// Small hearts are drawn by hand: at 5-7 px a formula never looks right.
const HAND = {
  5: [".a.a.", "ahaaa", "aaaaa", ".aaa.", "..a.."],
  7: [".DD.DD.", "DwhDhaD", "DhaaaaD", "DaaaarD", ".DaarD.", "..DrD..", "...D..."],
  9: [".DDD.DDD.", "DwhhDhhaD", "DhhaaaaaD", "DhaaaaarD", "DaaaaaarD", ".DaaaarD.", "..DaarD..", "...DrD...", "....D...."],
  11: ["..DDD.DDD..", ".DwhhDhhaD.", "DwhhaaaaaaD", "DhhaaaaaaaD", "DhaaaaaaarD", "DaaaaaaaarD", ".DaaaaaarD.", "..DaaaarD..", "...DaarD...", "....DrD....", ".....D....."],
};

const motif = (n) => stamp(canvas(n, n), HAND[n]);

/** Heart with fluttering angel wings and a golden halo. */
function centrePiece(k, n) {
  const c = canvas(64, 22);
  const flap = Math.sin((Math.PI * 2 * k) / 12); // two flaps per loop
  const wing = canvas(64, 22);
  const lift = -flap * 2.4;
  // two rows of feathers fanning up and out from the heart's shoulder
  clouds(wing, [
    [20, 13 + lift * 0.3, 4.6, 2.8],
    [15, 12 + lift * 0.6, 4.4, 2.6],
    [10, 11.5 + lift * 0.9, 3.8, 2.2],
    [21, 9 + lift * 0.4, 5.2, 3.2],
    [15.5, 7 + lift * 0.8, 5, 3],
    [10, 5.5 + lift * 1.2, 4.4, 2.6],
    [5.5, 5 + lift * 1.5, 3.2, 2],
  ], { ramp: ["v", "x", "w"], outline: "u", crease: "v", dither: 0 });
  stamp(c, wing.map((r) => r.join("")));
  stamp(c, mirrorX(wing).map((r) => r.join("")));
  // halo
  const halo = (x, y) => ellipse(32, 2.6, 7.5, 2.2)(x, y) && !ellipse(32, 2.9, 5.2, 1.1)(x, y);
  shade(c, { mask: halo, height: () => 1, ramp: ["z", "y", "Y"], outline: null, dither: 0 });
  // a glint travels around the halo
  const a = (k / n) * Math.PI * 2;
  put(c, 32 + Math.cos(a) * 6.4, 2.6 + Math.sin(a) * 1.7, "w");
  // heart
  const hm = heart(23, 4.5, 18, 17);
  shade(c, { mask: hm, height: softHeight(hm, 64, 22, 1.2), ramp: CUSHION, outline: "D", dither: 0.15, rim: 0.3, spec: { at: 0.94, ch: "w", mask: (x, y) => x < 31 && y < 11 } });
  twinkles(c, [[3, 15, 0], [60, 4, 0.5], [56, 17, 0.25]], k, n);
  return c;
}

/** Centre piece, garlands of tiny hearts swaying to both sides, cloud puffs at the ends. */
function title(k, n) {
  const c = centred(centrePiece(k, n));
  const items = [[".r.r.", "rhaar", "raaar", ".rar.", "..r.."], ["a.a", "aha", ".a."], ["y"], ["a.a", "aha", ".a."]];
  garland(c, { from: [31, 5], to: [3, 3], sag: 4, string: "l", items, k, n, every: 6 });
  garland(c, { from: [TITLE_W - 31, 5], to: [TITLE_W - 3, 3], sag: 4, string: "l", items, k, n, every: 6, phase: 1.5 });
  clouds(c, [[3, 19, 4], [9, 20, 3.5], [TITLE_W - 4, 19, 4], [TITLE_W - 10, 20, 3.5]], { ramp: CLOUD, outline: "u", crease: "f", openBottom: true });
  twinkles(c, [[22, 16, 0.2], [TITLE_W - 22, 15, 0.7]], k, n);
  return c;
}

/** Faint seamless clouds along the bottom of the title bar. */
function strip() {
  const c = canvas(128, 12);
  const base = [[6, 11, 5], [15, 9, 6], [26, 11, 5], [37, 10, 6], [49, 12, 5], [60, 9, 6], [71, 11, 5], [82, 10, 6], [94, 12, 5], [105, 9, 6], [117, 11, 5]];
  const circles = [];
  for (const [x, y, r] of base) for (const o of [-128, 0, 128]) circles.push([x + o, y + 1, r]);
  clouds(c, circles, { ramp: ["f", "g", "w"], outline: "u", crease: "f", openBottom: true });
  return c;
}

/** Vinyl with a heart label resting on clouds, under a soft pink sky. */
function cover() {
  const c = canvas(30, 30);
  // dithered sky: pale at the top, warmer towards the clouds
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["p", "q", "g"], 1 - y / 26, x, y, 0.9);
  const cx = 15, cy = 13;
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 30; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d > 11.5) continue;
      c[y][x] = d > 10.6 ? "D" : Math.floor(d) % 2 ? "d" : "D";
    }
  // soft gloss on the grooves (top-left)
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 30; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
      if (d > 5.5 && d < 10 && dx < 0 && dy < 0 && Math.abs(dx - dy * 1.1) < 2.2) c[y][x] = "s";
    }
  const label = circle(cx, cy, 4.8);
  shade(c, { mask: label, height: dome(cx, cy, 4.8, 4.8), ramp: CUSHION, outline: "r", dither: 0 });
  stamp(c, [".w.w.", "wwwww", ".www.", "..w.."], 13, 11);
  put(c, cx - 0.5, cy + 3, "D");
  clouds(c, [[1, 27, 5], [7, 24.5, 5.5], [14, 26.5, 6], [21, 24, 5.5], [28, 26, 5.5], [10, 30, 6], [24, 30, 6]], { ramp: CLOUD, outline: "u", crease: "f", openBottom: true });
  sparkle(c, 4, 4, 2, "w", "y");
  sparkle(c, 26, 6, 2, "w", "y");
  put(c, 24, 2, "y");
  return c;
}

/** Two glints sweeping around the grooves. */
function shine(k, n) {
  const c = canvas(30, 30);
  const a0 = (k / n) * Math.PI;
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 30; x++) {
      const dx = x + 0.5 - 15, dy = y + 0.5 - 13, d = Math.hypot(dx, dy);
      if (d < 5.6 || d > 10.4) continue;
      const a = Math.atan2(dy, dx);
      for (const base of [a0, a0 + Math.PI]) {
        const diff = Math.abs(((a - base + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.18) put(c, x, y, d > 8.6 ? "h" : "l");
      }
    }
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "h", dark: "r" } });
}
