// Dragon pieces: red lanterns, a dragon rippling across the title bar, a pagoda at sunset.
import { canvas, circle, clouds, put, shade, sparkle, stamp, tone, tube } from "../kit.mjs";
import { saveBits, TITLE_W } from "./bits.mjs";

const HAND = {
  5: [".yyy.", "DRSRD", "DSRRD", ".yyy.", "..y.."],
  7: ["..yyy..", ".DRRRD.", "DRSSRRD", "DRSRRRD", ".DRRRD.", "..yyy..", "...y..."],
  9: ["...yyy...", "..DDDDD..", ".DSSRRRD.", "DSSRRRRRD", "DSRRRRRRD", ".DRRRRRD.", "..DDDDD..", "...yyy...", "....y...."],
  11: ["....yyy....", "...DDDDD...", ".DDSSRRRDD.", "DSSSRRRRRRD", "DSSRRRRRRRD", "DSRRRRRRRRD", ".DDRRRRRDD.", "...DDDDD...", "....yyy....", ".....y.....", ".....y....."],
};
const motif = (n) => stamp(canvas(n, n), HAND[n]);

/** A dragon rippling across the bar between swirling clouds, lanterns hanging at the ends. */
function title(k, n) {
  const c = canvas(TITLE_W, 22);
  const ph = (Math.PI * 2 * k) / n;
  clouds(c, [[22, 20, 5], [30, 21, 4], [90, 20, 5], [98, 21, 4], [60, 22, 6]], { ramp: ["Q", "P", "x"], outline: "s", crease: "Q", dither: 0 });
  const path = [];
  for (let i = 0; i <= 70; i++) {
    const t = i / 70;
    path.push([30 + t * 66, 11 + Math.sin(t * Math.PI * 2.2 + ph) * 4]);
  }
  const tb = tube(path, (t) => 3.6 - t * 2);
  const belly = (x, y) => tb.caps.some(([cx, cy, r]) => y + 0.5 > cy + r * 0.3 && (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r);
  shade(c, { mask: tb.mask, height: tb.height, outline: "d", dither: 0.15, ramp: (x, y) => (belly(x, y) ? ["z", "y", "Y"] : ["D", "R", "S"]) });
  for (let i = 4; i < path.length - 2; i += 5) put(c, path[i][0], path[i][1] - 3, "y");
  // head at the left end, facing left, with antlers and a whisker
  const [hx, hy] = path[0];
  const head = circle(hx - 2, hy, 5);
  shade(c, { mask: head, height: () => 1, ramp: ["D", "R", "S"], outline: "d", dither: 0 });
  for (let x = Math.round(hx - 7); x < hx - 2; x++) put(c, x, hy + 1, "R");
  put(c, hx - 7, hy, "d");
  put(c, hx - 2, hy - 1, "Y");
  for (let i = 0; i < 4; i++) put(c, hx - 1 + i * 0.5, hy - 4 - i, "y");
  for (let i = 0; i < 6; i++) put(c, hx - 7 - i, hy + 2 + Math.sin(ph + i * 0.6), "y");
  // flaming pearl ahead of the dragon
  const [pX, pY] = [hx - 13, hy - 2 + Math.sin(ph) * 0.8];
  shade(c, { mask: circle(pX, pY, 2), height: () => 1, ramp: ["h", "Y"], outline: "z", dither: 0 });
  // tail tuft
  const [tx, ty] = path[path.length - 1];
  put(c, tx + 1, ty, "y");
  put(c, tx + 2, ty - 1, "h");
  // lanterns hanging on cords at both ends, swaying a little
  for (const [x, len, p2] of [[4, 2, 0], [13, 6, 1], [TITLE_W - 20, 6, 2], [TITLE_W - 11, 2, 3]]) {
    const sway = Math.round(Math.sin(ph + p2) * 0.7);
    for (let y = 0; y < len; y++) put(c, x + 3, y, "s");
    stamp(c, HAND[7], x + sway, len);
  }
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x++) {
    const y = Math.round(9 + Math.sin(x * 0.2) * 1.5);
    put(c, x, y, "s");
    if (x % 16 === 4) for (let a = 0; a < Math.PI * 1.7; a += 0.4) put(c, x + Math.cos(a) * 2, y - 2 + Math.sin(a) * 2, "s");
  }
  return c;
}

/** A pagoda against the setting sun, with a blossom branch. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["c", "h", "a", "s"], y / 30, x, y, 0.85);
  const sun = circle(19, 12, 5);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) if (sun(x, y)) c[y][x] = y < 10 ? "Y" : "y";
  // hills
  for (let x = 0; x < 30; x++) for (let y = Math.round(21 + Math.sin(x * 0.3) * 1.5); y < 30; y++) c[y][x] = y < 24 ? "s" : "d";
  // pagoda: three roofs
  for (const [y, w] of [[10, 5], [14, 7], [18, 9]]) {
    for (let x = 9 - w; x <= 9 + w; x++) put(c, x, y, "d");
    put(c, 9 - w - 1, y - 1, "d");
    put(c, 9 + w + 1, y - 1, "d");
    for (let x = 9 - w + 2; x <= 9 + w - 2; x++) put(c, x, y + 1, "D");
    for (let x = 9 - w + 2; x <= 9 + w - 2; x++) for (let yy = y + 2; yy < y + 4; yy++) put(c, x, yy, (x + yy) % 3 ? "D" : "y");
  }
  for (let y = 7; y < 10; y++) put(c, 9, y, "d");
  // blossoms
  for (let i = 0; i < 12; i++) put(c, 30 - i, 2 + i * 0.4, "d");
  for (const [x, y] of [[27, 3], [23, 4], [19, 6], [25, 6]]) stamp(c, ["x.", "cx"], x, y);
  sparkle(c, 4, 4, 2, "w", "Y");
  return c;
}

/** Petals drifting over the cover. */
function shine(k, n) {
  const c = canvas(30, 30);
  for (const ph of [0, 0.5]) {
    const t = (k / n + ph) % 1;
    put(c, Math.round(28 - t * 26), Math.round(4 + t * 20 + Math.sin(t * 10)), "x");
  }
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "Y", dark: "D" } });
}
