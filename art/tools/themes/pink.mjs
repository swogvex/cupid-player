// Lovely (pink) theme art. Run: node art/tools/themes/pink.mjs  (then pnpm assets:build)
import { writePalette, writer } from "../kit.mjs";
import { saveMascot } from "./pink-mascot.mjs";
import { saveThemeBits } from "./pink-bits.mjs";

export const PALETTE = {
  a: "#E8609A", h: "#FF8CC0", d: "#6B1F4A", s: "#B04A7C", l: "#E8A0B4", p: "#FBD8DF", q: "#FDE6EA",
  b: "#F9CFD8", y: "#F6D365", w: "#FFFFFF", t: "#E8A0B4", i: "#6B1F4A", e: "#FFFFFF",
  // kitten
  m: "#8E4B62", v: "#E7C7D0", x: "#F7E8EC", k: "#E59A78", o: "#F4BD98", n: "#FCDDC4",
  // cushion
  r: "#C9437E", c: "#FFB8D6", D: "#7A2350",
  // clouds and wings
  f: "#F6CBDA", g: "#FDE8EF", u: "#E9A9C0",
  // gold
  z: "#C99A3A", Y: "#FFF1B8",
};

writePalette("pink", PALETTE);
const out = writer("pink");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Lovely art written to", out.dir);
