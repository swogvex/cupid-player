import { memo, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { convertFileSrc } from "@tauri-apps/api/core";
import type { Track } from "../ipc/types";
import { formatTime } from "../lib/format";
import { useImportStore } from "../state/importStore";
import { selectCurrent, usePlayerStore } from "../state/playerStore";
import { useTrackMenuStore } from "../state/trackMenuStore";

type TrackRowProps = {
  track: Track;
  /** Called on double click or Enter. Only fires for tracks that have a downloaded file. */
  onPlay?: (track: Track) => void;
  /** Set when the row lives inside a playlist: its menu gains "Remove from playlist". */
  playlistId?: number;
  /** Only used by virtualized lists. */
  style?: CSSProperties;
  rowRef?: Ref<HTMLLIElement>;
  /** Position in the list (0-based) and list size, for the virtualizer and screen readers. */
  index?: number;
  total?: number;
};

/** 30 px cover thumbnail, or the theme's placeholder art when there is none (or it fails to load). */
const Thumb = memo(function Thumb({ path }: { path: string | null }) {
  const [failed, setFailed] = useState(false);
  // Bumped when a cover is replaced: the file keeps its path, so the URL must change.
  const rev = usePlayerStore((s) => s.coverRev);
  return (
    <span className="row__thumb" aria-hidden="true">
      {path && !failed && (
        <img src={`${convertFileSrc(path)}${rev > 0 ? `?v=${rev}` : ""}`} alt="" loading="lazy" draggable={false} onError={() => setFailed(true)} />
      )}
    </span>
  );
});

export function TrackRow({ track, onPlay, playlistId, style, rowRef, index, total }: TrackRowProps) {
  const { t } = useTranslation();
  const label = t(`status.${track.status}`);
  const isCurrent = usePlayerStore((s) => selectCurrent(s)?.id === track.id);
  const importing = useImportStore((s) => s.phase === "starting" || s.phase === "running");
  const playable = track.status === "done" && track.filePath !== null;
  const needsAttention = track.status === "needs_review" || track.status === "failed";
  const retryLabel = `${label} · ${t("row.retry")}`;

  const play = () => {
    if (playable) onPlay?.(track);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === "Enter" && e.target === e.currentTarget) {
      e.preventDefault();
      play();
    }
  };
  // Right click, or the keyboard's menu key / Shift+F10 on a focused row. The event
  // stops here so the view's own menu (empty area) does not open as well.
  const onContextMenu = (e: MouseEvent<HTMLLIElement>) => {
    e.preventDefault();
    e.stopPropagation();
    useTrackMenuStore.getState().openMenu(track.id, e.clientX, e.clientY, playlistId ?? null);
  };

  const className = [
    "row",
    index !== undefined ? "row--virtual" : "",
    playable ? "row--playable" : "",
    isCurrent ? "is-current" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li
      ref={rowRef}
      style={style}
      data-index={index}
      aria-posinset={index !== undefined ? index + 1 : undefined}
      aria-setsize={total}
      className={className}
      tabIndex={playable ? 0 : undefined}
      aria-current={isCurrent ? "true" : undefined}
      onDoubleClick={play}
      onKeyDown={onKeyDown}
      onContextMenu={onContextMenu}
    >
      <span className="row__idx">
        {isCurrent ? (
          <span className="eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : (
          (index ?? 0) + 1
        )}
      </span>
      <Thumb key={track.coverPath ?? ""} path={track.coverPath} />
      <span className="row__main">
        <span className="row__title ellipsis">{track.title}</span>
        <span className="row__artist ellipsis muted">{track.artist}</span>
      </span>
      <span className="row__album ellipsis muted">{track.album ?? ""}</span>
      <span className="row__end">
        {needsAttention && (
          <button
            type="button"
            className="row__flag row__retry"
            title={retryLabel}
            aria-label={retryLabel}
            disabled={importing}
            onClick={() => void useImportStore.getState().retry(track.id)}
          >
            {t("row.retry")}
          </button>
        )}
        {track.status !== "done" && !needsAttention && (
          <span className="row__flag row__flag--busy" role="img" aria-label={label} title={label}>
            <i />
          </span>
        )}
        <span className="row__time">{formatTime(track.durationMs)}</span>
      </span>
    </li>
  );
}