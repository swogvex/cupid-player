// Backdrops behind the mascots. The app fades their edges (see .mascot__layer--scene), so they
// can fill the whole canvas. All use palette letters of their own theme.
import { canvas, circle, clouds, minus, put, rect, sparkle, tone } from "../kit.mjs";

/** Vertical dithered gradient over the canvas: ramp from top to bottom. */
export function sky(L, ramp, until = 1) {
  const c = canvas(L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(ramp, Math.min(1, y / (L.h * until)), x, y, 0.85);
  return c;
}

/** Soft rainbow arc (letters outer -> inner) centred at (cx, cy). */
export function rainbow(c, cx, cy, r, bands) {
  bands.forEach((ch, i) => {
    const ring = minus(circle(cx, cy, r - i), circle(cx, cy, r - i - 1));
    for (let y = 0; y < c.length; y++) for (let x = 0; x < c[0].length; x++) if (ring(x, y) && y < cy) c[y][x] = ch;
  });
}

/** A few faint stars (or sparkles) at fixed spots. */
export function starfield(c, pts, ch = "N") {
  for (const [x, y, big] of pts) big ? sparkle(c, x, y, 2, "w", ch) : put(c, x, y, ch);
}

export function pinkScene(L) {
  const c = sky(L, ["b", "p", "q"]);
  rainbow(c, L.w / 2, L.h * 0.85, L.h * 0.72, ["a", "h", "y", "Y", "c"]);
  clouds(c, [[10, L.h * 0.55, 6], [18, L.h * 0.5, 5], [L.w - 12, L.h * 0.5, 6], [L.w - 20, L.h * 0.56, 5]], { ramp: ["f", "g", "w"], outline: "u", dither: 0 });
  return c;
}

export function midnightScene(L) {
  const c = sky(L, ["d", "b", "p", "q"]);
  const [mx, my] = [L.w * 0.5, L.h * 0.5];
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      const d = Math.hypot((x - mx) / 1.2, y - my);
      if (d < L.h * 0.45 && (x + y) % 2 === 0) c[y][x] = d < L.h * 0.3 ? "s" : "q";
    }
  starfield(c, [[6, 5, 1], [20, 12], [30, 4], [55, 7], [70, 3, 1], [78, 14], [12, 20], [64, 18]].map(([x, y, b]) => [x, Math.round(y * L.h / 56), b]));
  return c;
}

export function lavenderScene(L) {
  const c = sky(L, ["n", "c", "q"], 0.7);
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      const hill = L.h * 0.62 + Math.sin(x * 0.12) * 3;
      if (y > hill) c[y][x] = (Math.floor(x / 3) + Math.floor(y / 2)) % 3 === 0 ? "u" : y > hill + 6 ? "H" : "I";
    }
  const sun = circle(L.w * 0.7, L.h * 0.45, L.h * 0.12);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (sun(x, y) && c[y][x] !== "u") c[y][x] = "Y";
  return c;
}

export function mintScene(L) {
  const c = sky(L, ["V", "U", "x"], 0.6);
  // distant trees: rounded crowns along the horizon
  const crowns = [];
  for (let x = 2; x < L.w; x += 9) crowns.push([x, L.h * 0.55 + ((x * 7) % 3), 5 + ((x * 3) % 3)]);
  clouds(c, crowns, { ramp: ["G", "H", "I"], outline: "O", dither: 0.3 });
  for (let y = Math.round(L.h * 0.62); y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = tone(["Q", "W", "V"], 1 - (y - L.h * 0.62) / (L.h * 0.38), x, y, 0.8);
  return c;
}

export function classicScene(L) {
  const c = canvas(L.w, L.h);
  // striped wallpaper with tiny roses
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) c[y][x] = x % 8 < 4 ? "q" : "p";
  for (let y = 4; y < L.h; y += 10) for (let x = 2; x < L.w; x += 8) put(c, x + ((y / 10) % 2) * 4, y, "c");
  // window with the moon, on the right
  const win = rect(Math.round(L.w * 0.62), Math.round(L.h * 0.08), Math.round(L.w * 0.88), Math.round(L.h * 0.5));
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      if (!win(x, y)) continue;
      const edge = !win(x - 1, y) || !win(x + 1, y) || !win(x, y - 1) || !win(x, y + 1);
      c[y][x] = edge ? "d" : x === Math.round(L.w * 0.75) || y === Math.round(L.h * 0.29) ? "s" : tone(["t", "s"], y / L.h, x, y, 0.8);
    }
  const moon = minus(circle(L.w * 0.7, L.h * 0.18, 3), circle(L.w * 0.7 + 1.5, L.h * 0.16, 2.6));
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (moon(x, y)) c[y][x] = "Y";
  // a shelf of books on the left
  const shelfY = Math.round(L.h * 0.3);
  for (let x = 2; x < Math.round(L.w * 0.42); x++) put(c, x, shelfY, "d");
  const spines = ["R", "G", "S", "H", "R", "Q", "G", "S"];
  let x = 3;
  for (const [i, ch] of spines.entries()) {
    const h = 6 + ((i * 5) % 3);
    for (let w = 0; w < 3; w++) for (let k = 1; k <= h; k++) put(c, x + w, shelfY - k, w === 0 ? "d" : ch);
    x += 4;
  }
  return c;
}
