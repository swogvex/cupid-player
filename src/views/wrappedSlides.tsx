import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { AnimSprite } from "../components/AnimSprite";
import { Marquee } from "../components/Marquee";
import { PixelButton } from "../components/PixelButton";
import { Sprite } from "../components/Sprite";
import type { Wrapped } from "../ipc/types";
import { hasSprite } from "../lib/sprites";
import { formatListened } from "../lib/stats";
import { useCountUp } from "../lib/useCountUp";
import { monthName, yearMonths, type SlideKind } from "../lib/wrapped";
import { useSettingsStore } from "../state/settingsStore";

type SlideProps = {
  kind: SlideKind;
  data: Wrapped;
  locale: string;
  onReplay: () => void;
};

/** The theme's title centre piece (or its small motif), big and floating. */
function Hero() {
  const theme = useSettingsStore((s) => s.theme);
  return (
    <span className="wr-hero" aria-hidden="true">
      {hasSprite(theme, "title-heart") ? <AnimSprite name="title-heart" /> : <Sprite name="deco-heart" />}
    </span>
  );
}

function Count({ value, locale }: { value: number; locale: string }) {
  const shown = useCountUp(value);
  return <strong className="wr-big wr-big--num">{new Intl.NumberFormat(locale).format(shown)}</strong>;
}

/** Twelve bars, one per month; the busiest one is highlighted. */
function MonthChart({ data, locale }: { data: Wrapped; locale: string }) {
  const months = yearMonths(data);
  const max = Math.max(1, ...months.map((m) => m.minutes));
  return (
    <div className="wr-chart" aria-hidden="true">
      {months.map((m, i) => (
        <span
          key={m.monthKey}
          className={m.monthKey === data.topMonth?.monthKey ? "wr-chart__col is-top" : "wr-chart__col"}
          style={{ "--h": m.minutes / max, "--i": i } as CSSProperties}
        >
          <i className="wr-chart__bar" />
          <span className="wr-chart__label">{monthName(m.monthKey, locale).slice(0, 1)}</span>
        </span>
      ))}
    </div>
  );
}

type RankItem = { key: string; title: string; sub?: string; seconds: number };

function Ranking({ items }: { items: RankItem[] }) {
  const max = Math.max(1, ...items.map((it) => it.seconds));
  return (
    <ol className="wr-rank">
      {items.map((it, i) => (
        <li
          key={it.key}
          className="wr-rank__row"
          data-marquee-host
          style={{ "--w": Math.max(0.08, it.seconds / max), "--i": i } as CSSProperties}
        >
          <span className="wr-rank__pos">{i + 1}</span>
          <span className="wr-rank__main">
            <Marquee text={it.title} />
            {it.sub && <Marquee className="muted" text={it.sub} />}
          </span>
          <span className="wr-rank__time">{formatListened(it.seconds)}</span>
          <i className="wr-rank__bar" aria-hidden="true" />
        </li>
      ))}
    </ol>
  );
}

export function Slide({ kind, data, locale, onReplay }: SlideProps) {
  const { t } = useTranslation();
  const artist = data.topArtists[0];
  const song = data.topTracks[0];

  switch (kind) {
    case "intro":
      return (
        <>
          <Hero />
          <span className="wr-kicker">{t("wrapped.introKicker")}</span>
          <strong className="wr-big">{t("wrapped.introTitle", { year: data.year })}</strong>
          <span className="wr-note">{t("wrapped.hint")}</span>
        </>
      );
    case "minutes":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.minutesLabel")}</span>
          <Count value={data.minutes} locale={locale} />
          {data.minutes >= 60 && <span className="wr-note">{formatListened(data.minutes * 60)}</span>}
          <MonthChart data={data} locale={locale} />
        </>
      );
    case "artist":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.artistLabel")}</span>
          <span className="wr-medal" aria-hidden="true">
            {(artist?.artist ?? "?").slice(0, 1).toLocaleUpperCase(locale)}
          </span>
          <Marquee text={artist?.artist ?? ""} always className="wr-big" />
          <span className="wr-note">{formatListened(artist?.seconds ?? 0)}</span>
        </>
      );
    case "song":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.songLabel")}</span>
          <span className="wr-disc" aria-hidden="true">
            <Sprite name="cover-ph-30" />
          </span>
          <Marquee text={song?.title ?? ""} always className="wr-big" />
          <Marquee text={song?.artist ?? ""} always className="wr-sub" />
          <span className="wr-note">
            {formatListened(song?.seconds ?? 0)} · {t("stats.plays", { count: song?.plays ?? 0 })}
          </span>
        </>
      );
    case "month":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.monthLabel")}</span>
          <strong className="wr-big">{monthName(data.topMonth?.monthKey ?? "", locale)}</strong>
          <span className="wr-note">{formatListened((data.topMonth?.minutes ?? 0) * 60)}</span>
          <MonthChart data={data} locale={locale} />
        </>
      );
    case "artists":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.topArtists")}</span>
          <Ranking items={data.topArtists.map((a, i) => ({ key: `${i}-${a.artist}`, title: a.artist, seconds: a.seconds }))} />
        </>
      );
    case "songs":
      return (
        <>
          <span className="wr-kicker">{t("wrapped.topSongs")}</span>
          <Ranking
            items={data.topTracks.map((s, i) => ({
              key: `${i}-${s.title}-${s.artist}`,
              title: s.title,
              sub: s.artist,
              seconds: s.seconds,
            }))}
          />
        </>
      );
    case "outro":
      return (
        <>
          <Hero />
          <strong className="wr-big">{t("wrapped.outroTitle", { year: data.year })}</strong>
          <span className="wr-note">{t("wrapped.outroText")}</span>
          <PixelButton className="px-btn--primary-solid" onClick={onReplay}>
            {t("wrapped.replay")}
          </PixelButton>
        </>
      );
  }
}
