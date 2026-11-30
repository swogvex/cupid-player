// Writes the 7 stacked layers of a mascot, for both variants, with natural timings:
// slow breathing, a rare tail/wing gesture, an occasional ear twitch and drifting particles.
const rest = (n) => Array(n).fill(0);

/** draw = { scene?, back, front, body(L, b), tail(L, s), ears(L, t, f), hearts(L, i, n), sparks(L, i, n) }
 *  scene: optional backdrop, as one canvas or an animated { frames, order, fps }.
 *  front: optional foreground layer.
 *  bodyFrames: frames of the body cycle at 8 fps (24 = a slow 3 s breath; 8 = a 1 s beat). */
export function saveMascot(out, LAYOUTS, draw) {
  for (const [key, L] of Object.entries(LAYOUTS)) {
    const P = `mascot-${key}`;
    if (draw.scene) {
      const sc = draw.scene(L);
      if (Array.isArray(sc)) out.save(`${P}-scene`, [sc]);
      else out.save(`${P}-scene`, sc.frames, { order: sc.order, fps: sc.fps ?? 8 });
    }
    out.save(`${P}-back`, [draw.back(L)]);
    if (draw.front) out.save(`${P}-front`, [draw.front(L)]);
    // body cycle, eased like a real breath (or a nod to the beat)
    const N = draw.bodyFrames ?? 24;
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
