// Mint theme art. Run: node art/tools/themes/mint.mjs  (then pnpm assets:build)
import { writePalette, writer } from "../kit.mjs";
import { saveThemeBits } from "./mint-bits.mjs";
import { saveMascot } from "./mint-mascot.mjs";

writePalette("mint", {
  a: "#4DBE8C", h: "#8BE3B8", d: "#1D5A45", s: "#3A8A68", l: "#8ED3B3", p: "#DDF3E4", q: "#EDF9EB",
  b: "#A9E0C9", y: "#F6D365", w: "#FFFFFF", t: "#8ED3B3", i: "#1D5A45", e: "#FFFFFF",
  // frog
  m: "#1E4A36", j: "#3F8F55", k: "#62B96D", o: "#94D98C", n: "#C6EDB4", x: "#F4FBE8", c: "#F4A3B5",
  // pad, leaves and water
  O: "#1D5238", G: "#2F7D56", H: "#4AA572", I: "#7DCB97", Q: "#4FA9A0", W: "#7FCFC4", V: "#A9E3D9", U: "#D9F5EF",
  // lotus and gold
  D: "#B4567E", r: "#E58AAE", u: "#F6B9D0", g: "#FFE4EF", z: "#C99A3A", Y: "#FFF1B8",
});
const out = writer("mint");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Mint art written to", out.dir);
