// Lavender theme art. Run: node art/tools/themes/lavender.mjs  (then pnpm assets:build)
import { writePalette, writer } from "../kit.mjs";
import { saveThemeBits } from "./lavender-bits.mjs";
import { saveMascot } from "./lavender-mascot.mjs";

writePalette("lavender", {
  a: "#8F7FE6", h: "#B7ABF5", d: "#3E2F86", s: "#6E5CC0", l: "#B9B0EE", p: "#E6E2FB", q: "#F3F0FF",
  b: "#D6D1F7", y: "#F6D365", w: "#FFFFFF", t: "#B9B0EE", i: "#3E2F86", e: "#FFFFFF",
  // lamb
  m: "#4E3F8E", v: "#CEC5EE", x: "#EFEBFC", j: "#3F3470", k: "#6A5E9E", K: "#8E84C2", L: "#B0A8DA", c: "#F4B6D3",
  // lavender and grass
  r: "#6447C4", u: "#977CEB", g: "#C9B9FB", G: "#4F8E62", H: "#79BC88", I: "#A6DDB0", O: "#3A6A48",
  // butterfly and gold
  D: "#5B3E8E", o: "#F5A8CB", n: "#FFDCEC", z: "#C99A3A", Y: "#FFF1B8",
});
const out = writer("lavender");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Lavender art written to", out.dir);
