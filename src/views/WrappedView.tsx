import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../components/EmptyState";
import { PixelButton } from "../components/PixelButton";
import { Sprite } from "../components/Sprite";
import { ViewHeader } from "../components/ViewHeader";
import { getWrapped, listStatMonths } from "../ipc/commands";
import type { Wrapped } from "../ipc/types";
import { buildSlides, clampSlide, wrappedYears } from "../lib/wrapped";
import { Slide } from "./wrappedSlides";
import { useNavStore } from "../state/navStore";
import "../styles/wrapped.css";

const KNOWN_ERRORS = new Set(["stats.bad_year", "stats.db"]);

export function WrappedView() {
  const { t, i18n } = useTranslation();
  const closeWrapped = useNavStore((s) => s.closeWrapped);
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [years, setYears] = useState<number[]>(() => [currentYear]);
  const [data, setData] = useState<Wrapped | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const locale = i18n.resolvedLanguage ?? i18n.language;

  // Years with listening, for the year selector.
  useEffect(() => {
    let cancelled = false;
    listStatMonths()
      .then((listed) => {
        if (!cancelled) setYears(wrappedYears(listed, currentYear));
      })
      .catch(() => {
        // The selector keeps just the current year; the error surfaces in getWrapped if real.
      });
    return () => {
      cancelled = true;
    };
  }, [currentYear]);

  useEffect(() => {
    let cancelled = false;
    getWrapped(year)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setErrorCode(null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setErrorCode(typeof e === "string" ? e : "unknown");
      });
    return () => {
      cancelled = true;
    };
  }, [year]);

  // Focus the view so the arrow keys work right away.
  useEffect(() => {
    rootRef.current?.focus();
  }, []);

  // Do not show the previous year's numbers while the new year loads.
  const shown = data !== null && data.year === year ? data : null;
  const slides = shown ? buildSlides(shown) : [];
  const current = clampSlide(index, slides.length);
  const empty = shown !== null && slides.length === 0;

  const step = (delta: number) => setIndex((i) => clampSlide(i + delta, slides.length));

  const position = years.indexOf(year);
  const olderYear = position >= 0 ? years[position + 1] : undefined;
  const newerYear = position > 0 ? years[position - 1] : undefined;
  const goYear = (target: number | undefined) => {
    if (target === undefined) return;
    setYear(target);
    setIndex(0);
  };

  // The arrows also seek inside the song globally: here they only move the slides.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const kind = slides[current];
  // Stories advance on their own (the segment fill is a CSS animation), except with reduced motion.
  const auto = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <section
      ref={rootRef}
      className="view wrapped"
      aria-labelledby="view-wrapped"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <ViewHeader id="view-wrapped" icon="deco-heart" title={t("wrapped.title")} sub={String(year)} onBack={closeWrapped}>
        <div className="stepper" role="group" aria-label={t("wrapped.year")}>
          <PixelButton
            variant="mini"
            onClick={() => goYear(olderYear)}
            disabled={olderYear === undefined}
            aria-label={t("wrapped.prevYear")}
          >
            <Sprite name="icon-back" w={7} h={7} />
          </PixelButton>
          <PixelButton
            variant="mini"
            onClick={() => goYear(newerYear)}
            disabled={newerYear === undefined}
            aria-label={t("wrapped.nextYear")}
          >
            <Sprite name="icon-back" w={7} h={7} className="px-flip" />
          </PixelButton>
        </div>
      </ViewHeader>
      {errorCode !== null && (
        <p className="error-text">{t(KNOWN_ERRORS.has(errorCode) ? `errors.${errorCode}` : "errors.unknown")}</p>
      )}
      {empty && <EmptyState title={t("wrapped.emptyTitle")} text={t("wrapped.empty", { year })} />}
      {shown !== null && kind !== undefined && (
        <div className="wr-stage" data-slide={kind}>
          <div className="wr-segments">
            {slides.map((k, i) => (
              <button
                key={k}
                type="button"
                className={i < current ? "wr-seg is-done" : i === current ? "wr-seg is-current" : "wr-seg"}
                aria-current={i === current}
                aria-label={t("wrapped.slide", { n: i + 1, total: slides.length })}
                onClick={() => setIndex(i)}
              >
                <i
                  className="wr-seg__fill"
                  onAnimationEnd={auto && i === current && current < slides.length - 1 ? () => step(1) : undefined}
                />
              </button>
            ))}
          </div>
          <div
            key={`${year}-${kind}`}
            className="wr-slide"
            aria-live="polite"
            aria-label={t("wrapped.slide", { n: current + 1, total: slides.length })}
          >
            <Slide kind={kind} data={shown} locale={locale} onReplay={() => setIndex(0)} />
          </div>
          <PixelButton
            variant="ctl"
            className="wr-nav wr-nav--prev"
            onClick={() => step(-1)}
            disabled={current === 0}
            aria-label={t("wrapped.prev")}
          >
            <Sprite name="icon-back" w={7} h={7} />
          </PixelButton>
          <PixelButton
            variant="ctl"
            className="wr-nav wr-nav--next"
            onClick={() => step(1)}
            disabled={current === slides.length - 1}
            aria-label={t("wrapped.next")}
          >
            <Sprite name="icon-back" w={7} h={7} className="px-flip" />
          </PixelButton>
        </div>
      )}
    </section>
  );
}
