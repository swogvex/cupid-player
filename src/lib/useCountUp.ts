import { useEffect, useState } from "react";

const reducedMotion = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts from 0 up to `target` with an ease-out curve (instant with reduced motion). */
export function useCountUp(target: number, durationMs = 1400): number {
  const [value, setValue] = useState(0);
  const instant = reducedMotion();

  useEffect(() => {
    if (instant) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, instant]);

  return instant ? target : value;
}
