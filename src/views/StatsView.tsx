import { useEffect, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Marquee } from "../components/Marquee";
import { PixelButton } from "../components/PixelButton";
import { Sprite } from "../components/Sprite";
import { ViewHeader } from "../components/ViewHeader";
import { getStats, listStatMonths } from "../ipc/commands";
import type { MonthStats } from "../ipc/types";
import { currentMonthKey, formatListened, mergeMonths, monthLabel } from "../lib/stats";
import { isDecember } from "../lib/wrapped";
import { useNavStore } from "../state/navStore";

/** The open month is re-read this often so the numbers move while music plays. */
const REFRESH_MS = 15_000;
const KNOWN_ERRORS = new Set(["stats.bad_month", "stats.db"]);
const DASH = "—";

export function StatsView() {
  const { t, i18n } = useTranslation();
  const openWrapped = useNavStore((s) => s.openWrapped);
  const [monthKey, setMonthKey] = useState(() => currentMonthKey());
  const [months, setMonths] = useState<string[]>(() => [currentMonthKey()]);
  const [stats, setStats] = useState<MonthStats | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [listed, data] = await Promise.all([listStatMonths(), getStats(monthKey)]);
        if (cancelled) return;
        setMonths(mergeMonths(listed, currentMonthKey()));
        setStats(data);
        setErrorCode(null);
      } catch (e) {
        if (!cancelled) setErrorCode(typeof e === "string" ? e : "unknown");
      }
    };
    void load();
    // Closed months never change: only the current one is polled.
    const timer =
      monthKey === currentMonthKey() ? window.setInterval(() => void load(), REFRESH_MS) : undefined;
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [monthKey]);

  // Do not show the previous month's numbers while the new month loads.
  const data = stats !== null && stats.monthKey === monthKey ? stats : null;
  const noListening = data !== null && data.topTracks.length === 0;

  const index = months.indexOf(monthKey);
  const older = index >= 0 ? months[index + 1] : undefined;
  const newer = index > 0 ? months[index - 1] : undefined;
  const goOlder = () => {
    if (older) setMonthKey(older);
  };
  const goNewer = () => {
    if (newer) setMonthKey(newer);
  };

  let minutesText = DASH;
  if (data !== null) {
    minutesText = data.minutes === 0 && data.topTracks.length > 0 ? "<1" : String(data.minutes);
  }
  const topArtist = data?.topArtists[0]?.artist ?? DASH;
  const topSong = data?.topTracks[0]?.title ?? DASH;
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const thisYear = new Date().getFullYear();
  const december = isDecember();

  const maxSeconds = data?.topTracks[0]?.seconds ?? 1;

  return (
    <section className="view" aria-labelledby="view-stats">
      <ViewHeader id="view-stats" icon="icon-list" title={t("stats.title")} sub={monthLabel(monthKey, locale)}>
        <div className="stepper" role="group" aria-label={t("stats.month")}>
          <PixelButton variant="mini" onClick={goOlder} disabled={!older} aria-label={t("stats.prevMonth")}>
            <Sprite name="icon-back" w={7} h={7} />
          </PixelButton>
          <PixelButton variant="mini" onClick={goNewer} disabled={!newer} aria-label={t("stats.nextMonth")}>
            <Sprite name="icon-back" w={7} h={7} className="px-flip" />
          </PixelButton>
        </div>
      </ViewHeader>
      {errorCode !== null && (
        <p className="error-text">{t(KNOWN_ERRORS.has(errorCode) ? `errors.${errorCode}` : "errors.unknown")}</p>
      )}
      <div className="view__scroll stats-body">
        <div className="stats">
          <div className="stat stat--hero">
            <span className="stat__label">{t("stats.minutes")}</span>
            <strong className="stat__value">{minutesText}</strong>
          </div>
          <div className="stat" data-marquee-host>
            <span className="stat__label">{t("stats.topArtist")}</span>
            <Marquee className="stat__value stat__value--text" text={topArtist} />
          </div>
          <div className="stat" data-marquee-host>
            <span className="stat__label">{t("stats.topSong")}</span>
            <Marquee className="stat__value stat__value--text" text={topSong} />
          </div>
        </div>

        <button
          type="button"
          className={december ? "wrapped-cta wrapped-cta--hot" : "wrapped-cta"}
          onClick={openWrapped}
        >
          <Sprite name="deco-heart" className="wrapped-cta__art" />
          <span className="wrapped-cta__text">
            <strong>{t(december ? "stats.wrappedDecember" : "stats.wrapped", { year: thisYear })}</strong>
            <span>{t("stats.wrappedHint")}</span>
          </span>
          <Sprite name="icon-back" w={7} h={7} className="px-flip wrapped-cta__go" />
        </button>

        <h3 className="section-title">{t("stats.topSongs")}</h3>
        {noListening ? (
          <p className="muted">{t("stats.emptyMonth")}</p>
        ) : (
          <ol className="rank">
            {data?.topTracks.map((s, i) => (
              <li
                key={`${i}-${s.title}-${s.artist}`}
                className="rank__row"
                title={t("stats.plays", { count: s.plays })}
                style={{ "--w": Math.max(0.04, s.seconds / maxSeconds), "--i": i } as CSSProperties}
              >
                <span className="rank__pos">{i + 1}</span>
                <span className="rank__main">
                  <span className="ellipsis">{s.title}</span>
                  <span className="ellipsis muted">{s.artist}</span>
                </span>
                <span className="rank__time">{formatListened(s.seconds)}</span>
                <i className="rank__bar" aria-hidden="true" />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
