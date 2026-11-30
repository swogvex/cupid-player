// Writes the 7 stacked layers of a mascot, for both variants, with natural timings:
// slow breathing, a rare tail/wing gesture, an occasional ear twitch and drifting particles.
const rest = (n) => Array(n).fill(0);

/** draw = { back, front, body(L, b), tail(L, s), ears(L, t, f), hearts(L, i, n), sparks(L, i, n) } */
export function saveMascot(out, LAYOUTS, draw) {
  for (const [key, L] of Object.entries(LAYOUTS)) {
    const P = `mascot-${key}`;
    out.save(`${P}-back`, [draw.back(L)]);
    out.save(`${P}-front`, [draw.front(L)]);
    // breathing: one slow 3 s cycle (24 frames at 8 fps), eased like a real breath
    const N = 24;
    out.save(`${P}-body`, Array.from({ length: N }, (_, j) => draw.body(L, 0.5 - 0.5 * Math.cos((Math.PI * 2 * j) / N))), { fps: 8 });
    // secondary motion: long rest, one lazy gesture, a small echo (5 s at 12 fps)
    const tf = Array.from({ length: 6 }, (_, j) => draw.tail(L, j / 5));
    out.save(`${P}-tail`, tf, { order: [...rest(24), 1, 2, 3, 4, 5, 5, 5, 4, 3, 2, 1, 0, ...rest(14), 1, 2, 2, 1, ...rest(6)] });
    // ear twitch / flutter (6 s)
    const ef = [draw.ears(L, 0, 0), draw.ears(L, 0, 0.5), draw.ears(L, 0, 1), draw.ears(L, 1, 0), draw.ears(L, 0.5, 0)];
    out.save(`${P}-ears`, ef, { order: [...rest(24), 1, 2, 1, 0, 1, 2, 1, ...rest(20), 3, 4, 0, 3, 0, ...rest(16)] });
    const HN = 48;
    out.save(`${P}-hearts`, Array.from({ length: HN }, (_, j) => draw.hearts(L, j, HN)));
    const SN = 36;
    out.save(`${P}-sparks`, Array.from({ length: SN }, (_, j) => draw.sparks(L, j, SN)));
  }
}
