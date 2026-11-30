// Sprites shared by every theme (recoloured through the base palette letters).
// Run: node art/tools/shared.mjs   (then pnpm assets:build)
// Base letters only: a accent, h accent light, d ink, s soft ink, l line, p panel, q panel-2,
// b background, y star, w white, t title bar, i icon ink, e frame highlight.
import { canvas, sparkle, writer } from "./kit.mjs";

const out = writer(null);
out.clean();
const icon = (name, rows) => out.save(name, [rows]);

// ---------- icons (hand-drawn) ----------
icon("icon-note", ["...iiiiii", "...iiiiii", "...i....i", "...i....i", "...i....i", ".iii..iii", "iiii.iiii", "iiii.iiii", ".ii...ii."]);
icon("icon-star", ["....i....", "...iii...", "...iii...", "iiiiiiiii", ".iiiiiii.", "..iiiii..", "..iiiii..", ".iii.iii.", ".ii...ii."]);
icon("icon-list", ["ii.iiiiii", "ii.iiiiii", ".........", "ii.iiiii.", "ii.iiiii.", ".........", "ii.iiiiii", "ii.iiiiii", "........."]);
icon("icon-sliders", [".ii......", "iiiiiiiii", ".ii......", ".....ii..", "iiiiiiiii", ".....ii..", "..ii.....", "iiiiiiiii", "..ii....."]);
icon("icon-play", [".i.......", ".iii.....", ".iiiii...", ".iiiiiii.", ".iiiiiiii", ".iiiiiii.", ".iiiii...", ".iii.....", ".i......."]);
icon("icon-pause", Array(9).fill(".iii.iii."));
icon("icon-prev", ["ii.....i.", "ii....ii.", "ii...iii.", "ii..iiii.", "ii.iiiii.", "ii..iiii.", "ii...iii.", "ii....ii.", "ii.....i."]);
icon("icon-next", [".i.....ii", ".ii....ii", ".iii...ii", ".iiii..ii", ".iiiii.ii", ".iiii..ii", ".iii...ii", ".ii....ii", ".i.....ii"]);
icon("icon-shuffle", ["....i..", "ii.iiii", "..i.i..", "...i...", "..i.i..", "ii.iiii", "....i.."]);
icon("icon-repeat", ["....i..", "iiiiii.", "i...i..", "i.....i", "..i...i", ".iiiiii", "..i...."]);
icon("icon-repeat-one", ["....i..", "iiiiii.", "i...i..", "i..a..i", "..i...i", ".iiiiii", "..i...."]);
icon("icon-queue", ["iiiii..", ".......", "iiiii..", "....i..", "iii.ii.", "...iii.", "...ii.."]);
icon("icon-lyrics", ["..iii..", ".iiaii.", ".iiiii.", "..iii..", "...i...", "..iii..", "......."]);
icon("icon-vol-mute", ["...i.....", "..ii.....", "iiii.i.i.", "iiii..i..", "iiii.i.i.", "..ii.....", "...i....."]);
icon("icon-vol-low", ["...i.....", "..ii.....", "iiii.i...", "iiii.i...", "iiii.i...", "..ii.....", "...i....."]);
icon("icon-vol-high", ["...i...i.", "..ii.i..i", "iiii..i.i", "iiii..i.i", "iiii..i.i", "..ii.i..i", "...i...i."]);
icon("icon-back", ["....i..", "...ii..", "..ii...", ".ii....", "..ii...", "...ii..", "....i.."]);
icon("icon-up", [".......", "...i...", "..iii..", ".ii.ii.", "ii...ii", ".......", "......."]);
icon("icon-down", [".......", ".......", "ii...ii", ".ii.ii.", "..iii..", "...i...", "......."]);
icon("icon-remove", [".......", ".i...i.", "..i.i..", "...i...", "..i.i..", ".i...i.", "......."]);
icon("icon-search", [".iii...", "i...i..", "i...i..", "i...i..", ".iiii..", "....ii.", ".....ii"]);
icon("icon-link", ["....ii.", "...i..i", "...i..i", ".iiiii.", "i..i...", "i..i...", ".ii...."]);
icon("icon-download", ["...i...", "...i...", "...i...", ".iiiii.", "..iii..", "...i...", "iiiiiii"]);
icon("win-icon-min", [".......", ".......", ".......", ".......", ".......", "iiiiiii", "......."]);
icon("win-icon-max", ["iiiiiii", "iiiiiii", "i.....i", "i.....i", "i.....i", "i.....i", "iiiiiii"]);
icon("win-icon-close", ["i.....i", "ii...ii", ".ii.ii.", "..iii..", ".ii.ii.", "ii...ii", "i.....i"]);
icon("win-icon-mini", ["iiiiiii", "i.....i", "i.....i", "i..iiii", "i..iiii", "i..iiii", "iiiiiii"]);

// ---------- sparkles ----------
{
  const sizes = [0, 1, 2, 3, 2, 1, 0, 0];
  out.save("twinkle-7", sizes.map((s) => sparkle(canvas(7, 7), 3, 3, s, "w", "y")), { fps: 8 });
  const small = [0, 1, 2, 1, 0];
  out.save("twinkle-5", small.map((s) => sparkle(canvas(5, 5), 2, 2, Math.min(s, 2), "w", "y")), { fps: 8 });
}

// ---------- pixel frames (9-slice) ----------
/**
 * Rounded frame of size n with corner radius r. `ring(d, edge)` picks the letter for a pixel at
 * distance d (0 = outer edge) on edge "top" | "bottom" | "side". The stretched middle rows/columns
 * use the straight distance, so the strips stay uniform when CSS stretches them.
 */
function frame(n, r, ring, h = n) {
  const w = n;
  const c = canvas(w, h);
  const inCorner = (x, y) => (x < r || x >= w - r) && (y < r || y >= h - r);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let d;
      if (inCorner(x, y)) {
        const cx = x < r ? r - 0.5 : w - r - 0.5, cy = y < r ? r - 0.5 : h - r - 0.5;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > r - 0.25) continue;
        d = Math.floor(r - 0.25 - dist);
      } else d = Math.min(x, y, w - 1 - x, h - 1 - y);
      const edge = y < h / 2 && y <= x && y <= w - 1 - x ? "top" : y >= h / 2 && h - 1 - y <= x && h - 1 - y <= w - 1 - x ? "bottom" : "side";
      const ch = ring(d, edge, x, y);
      if (ch) c[y][x] = ch;
    }
  return c;
}
// Panels: soft outline, a white highlight inside the top edge, a shaded bottom edge.
out.save("frame-panel", [frame(12, 4, (d, e) => (d === 0 ? "s" : d === 1 ? (e === "bottom" ? "l" : "e") : d === 2 ? "q" : "p"))]);
// Cards inside panels: lighter, one pixel thinner.
out.save("frame-card", [frame(10, 3, (d, e) => (d === 0 ? "l" : d === 1 ? (e === "bottom" ? "p" : "e") : "q"))]);
// Buttons (filled): normal, hover, on (accent), and the input field.
out.save("frame-btn", [frame(8, 3, (d, e) => (d === 0 ? "s" : d === 1 ? (e === "top" ? "e" : e === "bottom" ? "l" : "q") : "q"))]);
out.save("frame-btn-hover", [frame(8, 3, (d, e) => (d === 0 ? "s" : d === 1 ? (e === "top" ? "e" : e === "bottom" ? "l" : "p") : "p"))]);
out.save("frame-btn-on", [frame(8, 3, (d, e) => (d === 0 ? "d" : d === 1 ? (e === "top" ? "h" : e === "bottom" ? "s" : "a") : "a"))]);
out.save("frame-input", [frame(8, 3, (d, e) => (d === 0 ? "l" : d === 1 && e === "top" ? "l" : "q"))]);
out.save("frame-input-focus", [frame(8, 3, (d, e) => (d === 0 ? "a" : d === 1 && e === "top" ? "l" : "q"))]);

// Round buttons (fixed size, not stretched).
const disc = (n, ring) => frame(n, n / 2, ring);
out.save("btn-round", [disc(16, (d, e) => (d === 0 ? "s" : d === 1 ? (e === "top" ? "e" : e === "bottom" ? "l" : "q") : "q"))]);
out.save("btn-round-hover", [disc(16, (d, e) => (d === 0 ? "s" : d === 1 ? (e === "top" ? "e" : e === "bottom" ? "l" : "p") : "p"))]);
out.save("btn-round-lg", [disc(18, (d, e) => (d === 0 ? "d" : d === 1 ? (e === "top" ? "h" : e === "bottom" ? "s" : "a") : d === 2 && e === "top" ? "h" : "a"))]);
out.save("btn-ghost", [disc(14, (d) => (d === 0 ? "l" : "q"))]);

// Progress bars: 5 px tall tubes stretched horizontally (slice 3 on the sides).
out.save("bar-track", [["..sss..", ".sllls.", "sllllls", ".sllls.", "..sss.."]]);
out.save("bar-fill", [["..sss..", ".shhhs.", "saaaaas", ".saaas.", "..sss.."]]);

// Switch: track off / on and the knob.
{
  const track = (fill, hi) => frame(20, 5, (d, e) => (d === 0 ? "s" : d === 1 && e === "top" ? hi : fill), 10);
  out.save("switch-off", [track("l", "s")]);
  out.save("switch-on", [track("a", "h")]);
  out.save("switch-knob", [disc(8, (d, e) => (d === 0 ? "s" : e === "bottom" && d === 1 ? "q" : "w"))]);
}

console.log("shared sprites written to", out.dir);
