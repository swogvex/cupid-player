// Theme pieces shared by every theme generator. Each theme passes its own drawings:
//   motif(n)      the theme's small symbol on an n x n canvas (n = 5, 7, 9, 11)
//   title(k, n)   frame k of n of the 120 x 22 title composition (see centred() and garland())
//   strip()       seamless 128 x 12 strip behind the title bar
//   cover()       30 x 30 placeholder cover; shine(k, n) optional overlay frames
//   accent        { light, dark } letters used for knob glints
import { canvas, clone, merge, put, sequence, sparkle, stamp, text, twinkleSize } from "../kit.mjs";

const pad = (c, w, h, ox = 0, oy = 0) => {
  const out = canvas(w, h);
  c.forEach((r, y) => r.forEach((ch, x) => ch !== "." && put(out, x + ox, y + oy, ch)));
  return out;
};

export function saveBits(out, cfg) {
  const { motif, title, strip, cover, shine, accent = { light: "w", dark: "r" } } = cfg;

  // Title bar: icon before the app name, side ornaments, centre piece, background strip.
  out.save("heart-8", [pad(motif(7), 8, 7)]);
  const TN = 24;
  out.save("title-heart", Array.from({ length: TN }, (_, k) => title(k, TN)));
  out.save("title-clouds", [strip()]);

  // Divider motif, navigation motif, corner ornament.
  out.save("deco-heart", [motif(9)]);
  out.save("nav-heart", [motif(5)]);
  {
    const c = canvas(7, 7);
    stamp(c, text(motif(5)), 0, 0);
    put(c, 6, 1, accent.light);
    put(c, 1, 6, accent.light);
    put(c, 5, 5, "y");
    out.save("corner-7", [c]);
  }

  // Knobs: music (beats while playing, glows while dragged), download, volume.
  const m11 = motif(11);
  out.save("knob-music", [m11]);
  {
    const drag = clone(m11);
    sparkle(drag, 1, 1, 1, "w");
    sparkle(drag, 9, 0, 1, "y");
    out.save("knob-music-drag", [drag]);
    const small = pad(motif(9), 11, 11, 1, 1);
    // quick double beat, then rest (1 s at 12 fps)
    out.save("knob-music-beat", [m11, small], { order: [0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0] });
  }
  {
    const frames = [0, 1, 2, 1].map((dy) => {
      const c = pad(motif(9), 9, 11, 0, dy);
      return c;
    });
    out.save("knob-download", frames, { fps: 6 });
  }
  {
    const c = pad(motif(7), 9, 9, 0, 2);
    sparkle(c, 7, 1, 2, "w", "y");
    out.save("knob-volume", [c]);
  }

  // Background pattern of the whole window: the motif, faint, scattered on a 48 px tile.
  {
    const c = canvas(48, 48);
    const ghost = text(motif(5).map((r) => r.map((ch) => (ch === "." ? "." : "p"))));
    stamp(c, ghost, 7, 9);
    stamp(c, ghost, 31, 33);
    for (const [x, y] of [[30, 12], [12, 36], [42, 24], [20, 22]]) put(c, x, y, "p");
    out.save("bg-tile", [c]);
  }

  // Cover placeholder and its glint.
  out.save("cover-ph-30", [cover()]);
  if (shine) {
    const N = 16;
    const { frames, order } = sequence(Array.from({ length: N }, (_, k) => [k]), (k) => shine(k, N));
    out.save("cover-shine", frames, { order });
  }
}

export const TITLE_W = 120;

/** Places a 64 x 22 centre piece in the middle of the 120 x 22 title canvas. */
export function centred(piece) {
  const c = canvas(TITLE_W, 22);
  stamp(c, text(piece), (TITLE_W - piece[0].length) >> 1, 0);
  return c;
}

/**
 * A string sagging from `from` to `to` with ornaments hanging from it; they sway with k.
 * items: list of text sprites, used in turn. string: letter of the cord ("" = invisible).
 */
export function garland(c, { from, to, sag = 3, string = "l", items, k, n, every = 9, phase = 0 }) {
  const [x0, y0] = from, [x1, y1] = to;
  const len = Math.abs(x1 - x0);
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag];
  if (string) for (let i = 0; i <= len; i++) put(c, ...at(i / len), string);
  let j = 0;
  for (let d = every / 2; d < len - 2; d += every, j++) {
    const [x, y] = at(d / len);
    const item = items[j % items.length];
    const sway = Math.round(Math.sin((Math.PI * 2 * k) / n + j * 1.3 + phase) * 0.8);
    stamp(c, item, Math.round(x - item[0].length / 2) + sway, Math.round(y) + 1);
  }
  return c;
}

/** Twinkling dots scattered over a canvas of w x h (for title pieces). */
export function twinkles(c, pts, k, n) {
  for (const [x, y, ph] of pts) sparkle(c, x, y, twinkleSize((k / n + ph) % 1), "w", "y");
  return c;
}

export { merge };
