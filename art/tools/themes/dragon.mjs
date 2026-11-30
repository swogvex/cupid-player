// Dragon theme (red and gold, lunar festival). Run: node art/tools/themes/dragon.mjs
import { writeTheme, writer } from "../kit.mjs";
import { saveThemeBits } from "./dragon-bits.mjs";
import { saveMascot } from "./dragon-mascot.mjs";

writeTheme("dragon", {
  name: "Dragon",
  order: 6,
  tokens: {
    bg: "#160B09", panel: "#20110E", "panel-2": "#2C1813", line: "#7E3520", accent: "#D13E2C", "accent-hi": "#F08A52",
    ink: "#F6E3C6", "ink-soft": "#D2A27B", star: "#F2C14E",
  },
  palette: {
    a: "#D13E2C", h: "#F08A52", d: "#0C0504", s: "#5E2516", l: "#7E3520", p: "#20110E", q: "#2C1813",
    b: "#160B09", y: "#E9B23E", w: "#FFFFFF", t: "#2C1813", i: "#F6E3C6", e: "#4A2216",
    // dragon scales and gold
    D: "#7A1611", R: "#C2281E", S: "#E8573A", z: "#A86F1C", Y: "#FFE9A6",
    // clouds and blossoms
    Q: "#C9A27C", P: "#E8CFA8", x: "#FFF4E0", c: "#F29AB2",
  },
});
const out = writer("dragon");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Dragon art written to", out.dir);
