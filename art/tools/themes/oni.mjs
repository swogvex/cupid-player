// Oni theme (black and red, shrine at night). Run: node art/tools/themes/oni.mjs
import { writeTheme, writer } from "../kit.mjs";
import { saveThemeBits } from "./oni-bits.mjs";
import { saveMascot } from "./oni-mascot.mjs";

writeTheme("oni", {
  name: "Oni",
  order: 7,
  tokens: {
    bg: "#0D0909", panel: "#161010", "panel-2": "#211515", line: "#6A2022", accent: "#C8272D", "accent-hi": "#EF5A5E",
    ink: "#F4E6E1", "ink-soft": "#C59792", star: "#F7D9D9",
  },
  palette: {
    a: "#C8272D", h: "#EF5A5E", d: "#070404", s: "#4A1416", l: "#6A2022", p: "#161010", q: "#211515",
    b: "#0D0909", y: "#E9B44C", w: "#FFFFFF", t: "#211515", i: "#F4E6E1", e: "#3D1A1A",
    // mask, horns, paint
    u: "#CFC3B8", x: "#EDE5DC", R: "#B5141C", r: "#FF5A4E", D: "#5A0B0E", P: "#D9C9A6", Q: "#A8936A", z: "#8A5E1E",
    // candles, moon, petals
    W: "#EADFCB", V: "#BFAF93", F: "#FF9A3C", Y: "#FFE7A0", M: "#8E171B", N: "#C9302C", c: "#F2A7B6",
  },
});
const out = writer("oni");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Oni art written to", out.dir);
