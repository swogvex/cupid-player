// Terminal pieces: green pixel hearts, a little terminal with a blinking cursor between scrolling
// binary, a monochrome CRT landscape cover.
import { canvas, clouds, put, rect, shade, sparkle, stamp, tone } from "../kit.mjs";
import { saveBits, TITLE_W } from "./bits.mjs";
import { DIGITS } from "./terminal-mascot.mjs";

const HAND = {
  5: [".o.o.", "onooo", "ooooo", ".ooo.", "..o.."],
  7: [".mm.mm.", "mwnmnom", "mnooookm".slice(0, 7), "moooookm".slice(0, 7), ".moookm".slice(0, 7), "..mokm.".slice(0, 7), "...m..."],
  9: [".mmm.mmm.", "mwnnmnnom", "mnnooooom", "mnoooookm", "mooooookm", ".mooookm.", "..moookm.".slice(0, 9), "...mokm..", "....m...."],
  11: ["..mmm.mmm..", ".mwnnmnnom.", "mwnnoooooom", "mnnooooooom", "mnoooooookm", "moooooooookm".slice(0, 11), ".mooooookm.", "..mooookm..", "...moookm..".slice(0, 11), "....mokm...", ".....m....."],
};
const motif = (n) => stamp(canvas(n, n), HAND[n].map((r) => r.padEnd(n, ".").slice(0, n)));

/** A small terminal with a blinking cursor and heart, binary scrolling on both sides. */
function title(k, n) {
  const c = canvas(TITLE_W, 22);
  // binary rows scrolling outwards from the middle
  const bits = "0101 0010 1101 0110 1001 ";
  const shift = Math.floor((k / n) * 8);
  for (const [row, dir] of [[3, -1], [11, 1]])
    for (let i = 0; i < 9; i++) {
      for (const side of [-1, 1]) {
        const ch = bits[(i + shift * (side * dir > 0 ? 1 : 2)) % bits.length];
        if (ch === " ") continue;
        const x = TITLE_W / 2 + side * (24 + i * 4) - (side < 0 ? 3 : 0);
        stamp(c, DIGITS[ch].map((r) => r.replace(/D/g, i < 2 ? "B" : "D")), x, row + (i % 2));
      }
    }
  // the terminal
  const cx = TITLE_W / 2;
  const box = rect(cx - 13, 2, cx + 12, 20);
  shade(c, { mask: box, height: () => 1, ramp: ["j", "k"], outline: "m", dither: 0 });
  for (let y = 4; y < 18; y++) for (let x = cx - 11; x < cx + 11; x++) put(c, x, y, y % 2 ? "S" : "q");
  // "> _" prompt, cursor blinking, and a heart
  stamp(c, ["F..", ".F.", "F.."], cx - 9, 7);
  if (k % 12 < 6) for (let x = cx - 5; x < cx - 1; x++) put(c, x, 9, "F");
  stamp(c, ["F.F", "FFF", ".F."], cx + 4, 7);
  for (let x = cx - 9; x < cx + 9; x += 2) put(c, x, 14, "D");
  return c;
}

function strip() {
  const c = canvas(128, 12);
  for (let x = 0; x < 128; x += 8) stamp(c, DIGITS[(x / 8) % 2].map((r) => r.replace(/D/g, "s")), x, 5);
  return c;
}

/** A green monochrome landscape on a CRT, with scanlines. */
function cover() {
  const c = canvas(30, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) c[y][x] = tone(["b", "q", "s"], 1 - y / 26, x, y, 0.85);
  clouds(c, [[8, 8, 3], [12, 7, 3.5], [16, 8.5, 2.6]], { ramp: ["s", "l", "D"], outline: null, dither: 0.4 });
  for (let x = 0; x < 30; x++) {
    const far = Math.round(17 + Math.sin(x * 0.3) * 2), near = Math.round(22 + Math.sin(x * 0.2 + 2) * 2);
    for (let y = far; y < 30; y++) c[y][x] = y < near ? "j" : tone(["j", "k", "o"], 1 - (y - near) / 8, x, y, 0.6);
  }
  for (let y = 1; y < 30; y += 2) for (let x = 0; x < 30; x++) if (c[y][x] !== "b") c[y][x] = c[y][x] === "o" ? "k" : c[y][x];
  sparkle(c, 24, 5, 2, "w", "B");
  return c;
}

/** A scanline sweeps down the screen. */
function shine(k, n) {
  const c = canvas(30, 30);
  const y = Math.floor((k / n) * 30);
  for (let x = 0; x < 30; x += 1) put(c, x, y, "D");
  return c;
}

export function saveThemeBits(out) {
  saveBits(out, { motif, title, strip, cover, shine, accent: { light: "B", dark: "m" } });
}
