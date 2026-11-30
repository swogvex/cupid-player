/**
 * The interface is laid out in normal CSS pixels; only the pixel art is scaled.
 * --s = CSS px per art pixel: about 2, nudged so that one art pixel always covers a whole
 * number of device pixels (crisp at 100 %, 125 %, 150 % ... display scaling).
 */
export function artScale(dpr: number): number {
  const ratio = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  return Math.max(1, Math.round(2 * ratio)) / ratio;
}

export function applyCssScale(): void {
  document.documentElement.style.setProperty("--s", String(artScale(window.devicePixelRatio)));
}

/** Keeps --s in sync when the window moves to a screen with another scaling. Returns a cleanup. */
export function startScaleTracking(): () => void {
  let raf = 0;
  const onResize = () => {
    window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(applyCssScale);
  };
  applyCssScale();
  window.addEventListener("resize", onResize);
  return () => {
    window.cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
  };
}
