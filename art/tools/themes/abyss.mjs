// Abyss theme (sunken ruins). Run: node art/tools/themes/abyss.mjs  (then pnpm assets:build)
import { writeTheme, writer } from "../kit.mjs";
import { saveThemeBits } from "./abyss-bits.mjs";
import { saveMascot } from "./abyss-mascot.mjs";

writeTheme("abyss", {
  name: "Abyss",
  order: 5,
  tokens: {
    bg: "#081719", panel: "#0F2427", "panel-2": "#163235", line: "#2E5D5A", accent: "#36B394", "accent-hi": "#7BE6C6",
    ink: "#D5F2E9", "ink-soft": "#84BDAF", star: "#C6F06A",
  },
  palette: {
    a: "#36B394", h: "#7BE6C6", d: "#041012", s: "#25504D", l: "#2E5D5A", p: "#0F2427", q: "#163235",
    b: "#081719", y: "#C6F06A", w: "#FFFFFF", t: "#163235", i: "#D5F2E9", e: "#2A5450",
    // the little elder one
    m: "#0B261E", j: "#2B6A4D", k: "#4C9467", o: "#7CC087", n: "#B6E2A9", Y: "#E9FF9C",
    // headphones
    C: "#3A3F55", D: "#5E6585", F: "#1A1C29",
    // stone, kelp, bubbles, parchment
    O: "#0D2224", G: "#21403D", H: "#335D57", I: "#4D7E75", W: "#2A7653", V: "#4CA169", U: "#A3EBDD", Q: "#8E7E58", P: "#B9A577",
  },
});
const out = writer("abyss");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Abyss art written to", out.dir);
