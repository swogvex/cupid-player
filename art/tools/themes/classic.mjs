// Classic theme art. Run: node art/tools/themes/classic.mjs  (then pnpm assets:build)
import { writePalette, writer } from "../kit.mjs";
import { saveThemeBits } from "./classic-bits.mjs";
import { saveMascot } from "./classic-mascot.mjs";

writePalette("classic", {
  a: "#9A5A46", h: "#D79A82", d: "#5A3328", s: "#8B5A48", l: "#C79A84", p: "#F4E3D3", q: "#FAF0E4",
  b: "#EAD2C2", y: "#E8B84A", w: "#FFFFFF", t: "#6B4034", i: "#5A3328", e: "#FFFAF2",
  // fox
  m: "#4A2418", j: "#A9492A", k: "#D06C38", o: "#EE9A57", n: "#F8C78C", v: "#E5D3C2", x: "#FBF4EA",
  // books, candle, cup
  G: "#5E7A4C", H: "#86A66D", O: "#3E5232", R: "#8E3634", S: "#C0605A", c: "#E9A29A", P: "#F6EBD4", Q: "#E0CBA8",
  V: "#D7C29C", W: "#F2E4C4", z: "#C27E36", Y: "#FFF0B8", F: "#FFAE45", u: "#CFC1B2", C: "#ECE4DA", U: "#E9DED2",
});
const out = writer("classic");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Classic art written to", out.dir);
