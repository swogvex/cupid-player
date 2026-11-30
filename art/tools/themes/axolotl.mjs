// Axolotl theme (pastel pink and blue, trans pride). Run: node art/tools/themes/axolotl.mjs
import { writeTheme, writer } from "../kit.mjs";
import { saveThemeBits } from "./axolotl-bits.mjs";
import { saveMascot } from "./axolotl-mascot.mjs";

writeTheme("axolotl", {
  name: "Axolotl",
  order: 8,
  tokens: {
    bg: "#CFE1FA", panel: "#EAF1FF", "panel-2": "#F7F9FF", line: "#B4C6EE", accent: "#E8749F", "accent-hi": "#FFB3D3",
    ink: "#47458A", "ink-soft": "#7177B6", star: "#FFE39A",
  },
  palette: {
    a: "#E8749F", h: "#FFB3D3", d: "#2E2C66", s: "#7C82C0", l: "#B4C6EE", p: "#EAF1FF", q: "#F7F9FF",
    b: "#CFE1FA", y: "#FFE39A", w: "#FFFFFF", t: "#B4C6EE", i: "#47458A", e: "#FFFFFF",
    // axolotl
    m: "#9A4C80", j: "#E98BB5", k: "#F7AECB", o: "#FFD3E4", n: "#FFEDF4", G: "#E2558F", H: "#F78BB8",
    // flag, heart, clouds, pole
    B: "#5BCEFA", P: "#F5A9B8", W: "#FFFFFF", r: "#E95F98", c: "#FFC2DA", f: "#DCE6FB", g: "#EEF3FF", z: "#B49A6A",
  },
});
const out = writer("axolotl");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Axolotl art written to", out.dir);
