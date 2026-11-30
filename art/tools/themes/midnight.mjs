// Midnight theme art. Run: node art/tools/themes/midnight.mjs  (then pnpm assets:build)
import { writePalette, writer } from "../kit.mjs";
import { saveThemeBits } from "./midnight-bits.mjs";
import { saveMascot } from "./midnight-mascot.mjs";

writePalette("midnight", {
  a: "#6C5CE0", h: "#9A8CFF", d: "#0B0920", s: "#3A3290", l: "#4B43A8", p: "#17143A", q: "#221E55",
  b: "#0F0D24", y: "#FFD97A", w: "#FFFFFF", t: "#2A2468", i: "#EDE6FF", e: "#3B3492",
  // owl
  m: "#150F3D", j: "#3B3184", k: "#5D50B2", o: "#8D80DA", n: "#BCB1F2", x: "#E6E0FF",
  // moon and stars
  Z: "#8A5A16", z: "#D9A23A", N: "#FFF2BF",
  // night clouds
  E: "#1A1650", f: "#2E2878", g: "#4740A6", F: "#6E66CC",
});
const out = writer("midnight");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Midnight art written to", out.dir);
