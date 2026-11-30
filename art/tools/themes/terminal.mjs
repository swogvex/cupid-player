// Terminal theme (green on black). Run: node art/tools/themes/terminal.mjs
import { writeTheme, writer } from "../kit.mjs";
import { saveThemeBits } from "./terminal-bits.mjs";
import { saveMascot } from "./terminal-mascot.mjs";

writeTheme("terminal", {
  name: "Terminal",
  order: 9,
  tokens: {
    bg: "#020A05", panel: "#04120A", "panel-2": "#071C0F", line: "#1F6E37", accent: "#2BD965", "accent-hi": "#8CFFAE",
    ink: "#B9FFCB", "ink-soft": "#5EC07A", star: "#D8FFE2",
  },
  palette: {
    a: "#2BD965", h: "#8CFFAE", d: "#010603", s: "#0F3D1F", l: "#1F6E37", p: "#04120A", q: "#071C0F",
    b: "#020A05", y: "#D8FFE2", w: "#EFFFF3", t: "#071C0F", i: "#B9FFCB", e: "#164A28",
    // the bot
    m: "#0A2E17", j: "#145C2E", k: "#1F8A44", o: "#2FC25E", n: "#7CF5A2", S: "#03150A", F: "#45FF7E",
    // code rain
    D: "#1C7A3D", B: "#6BFF9A",
  },
});
const out = writer("terminal");
out.clean();
saveMascot(out);
saveThemeBits(out);
console.log("Terminal art written to", out.dir);
