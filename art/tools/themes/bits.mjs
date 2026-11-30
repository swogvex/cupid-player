// Theme pieces shared by every theme generator. Each theme passes its own drawings:
//   motif(n)      the theme's small symbol on an n x n canvas (n = 5, 7, 9, 11)
//   title(k, n)   frame k of n of the title centre piece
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
  out.save("title-heart-s", [pad(motif(9), 9, 9)]);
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

  // Cover placeholder and its glint.
  out.save("cover-ph-30", [cover()]);
  if (shine) {
    const N = 16;
    const { frames, order } = sequence(Array.from({ length: N }, (_, k) => [k]), (k) => shine(k, N));
    out.save("cover-shine", frames, { order });
  }
}

/** Twinkling dots scattered over a canvas of w x h (for title pieces). */
export function twinkles(c, pts, k, n) {
  for (const [x, y, ph] of pts) sparkle(c, x, y, twinkleSize((k / n + ph) % 1), "w", "y");
  return c;
}

export { merge };
