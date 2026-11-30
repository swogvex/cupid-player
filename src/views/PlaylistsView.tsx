import { useMemo, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { convertFileSrc } from "@tauri-apps/api/core";
import { EmptyState } from "../components/EmptyState";
import { Marquee } from "../components/Marquee";
import { PixelButton } from "../components/PixelButton";
import { Sprite } from "../components/Sprite";
import { TrackListHeader } from "../components/TrackListHeader";
import { TrackMenus } from "../components/TrackMenus";
import { ViewHeader } from "../components/ViewHeader";
import { VirtualTrackList } from "../components/VirtualTrackList";
import type { Playlist } from "../ipc/types";
import { tracksOfPlaylist } from "../lib/playlists";
import { useLibraryStore } from "../state/libraryStore";
import { useNavStore } from "../state/navStore";
import { usePlayerStore } from "../state/playerStore";
import { usePlaylistMenuStore } from "../state/playlistMenuStore";

function PlaylistCard({ playlist, onMenu }: { playlist: Playlist; onMenu: (e: MouseEvent<HTMLElement>) => void }) {
  const { t } = useTranslation();
  const openPlaylist = useNavStore((s) => s.openPlaylist);
  const cover = useMemo(() => (playlist.coverPath ? convertFileSrc(playlist.coverPath) : null), [playlist.coverPath]);
  return (
    <button
      type="button"
      className="pl-card"
      data-marquee-host
      onClick={() => openPlaylist(playlist.id)}
      onContextMenu={onMenu}
    >
      <span className="pl-card__cover">{cover && <img src={cover} alt="" loading="lazy" draggable={false} />}</span>
      <Marquee className="pl-card__name" text={playlist.name} />
      <span className="pl-card__meta muted">{t("playlists.tracks", { count: playlist.trackCount })}</span>
    </button>
  );
}

export function PlaylistsView() {
  const { t } = useTranslation();
  const openId = useNavStore((s) => s.openPlaylistId);
  const openPlaylist = useNavStore((s) => s.openPlaylist);
  const playlists = useLibraryStore((s) => s.playlists);
  const tracks = useLibraryStore((s) => s.tracks);
  const members = useLibraryStore((s) => s.members);
  const error = useLibraryStore((s) => s.error);
  const playlist = playlists.find((p) => p.id === openId);
  const openedId = playlist?.id;

  const playlistTracks = useMemo(
    () => (openedId === undefined ? [] : tracksOfPlaylist(tracks, members, openedId)),
    [tracks, members, openedId],
  );

  // Right click: `playlistId` null = the list, otherwise that playlist.
  const openMenu = (e: MouseEvent<HTMLElement>, playlistId: number | null) => {
    e.preventDefault();
    e.stopPropagation();
    usePlaylistMenuStore.getState().openMenu(e.clientX, e.clientY, playlistId);
  };
  const play = () => usePlayerStore.getState().playTracks(playlistTracks);
  const addSongs = (id: number) => usePlaylistMenuStore.getState().openPicker(id);

  const body = playlist ? (
    <section className="view" aria-labelledby="view-playlist" onContextMenu={(e) => openMenu(e, playlist.id)}>
      <ViewHeader
        id="view-playlist"
        icon="icon-star"
        title={<Marquee text={playlist.name} always />}
        sub={t("playlists.tracks", { count: playlistTracks.length })}
        onBack={() => openPlaylist(null)}
      >
        <PixelButton onClick={() => addSongs(playlist.id)}>{t("playlists.addSongs")}</PixelButton>
        <PixelButton className="px-btn--primary-solid" onClick={play} disabled={playlistTracks.length === 0}>
          <Sprite name="icon-play" w={9} h={9} className="btn-glyph" />
          {t("playlistMenu.play")}
        </PixelButton>
      </ViewHeader>
      {error ? (
        <EmptyState title={error} />
      ) : playlistTracks.length === 0 ? (
        <EmptyState title={t("playlists.emptyPlaylist")} text={t("playlists.emptyPlaylistHint")}>
          <PixelButton className="px-btn--primary-solid" onClick={() => addSongs(playlist.id)}>
            {t("playlists.addSongs")}
          </PixelButton>
        </EmptyState>
      ) : (
        <>
          <TrackListHeader />
          <VirtualTrackList
            tracks={playlistTracks}
            playlistId={playlist.id}
            onPlay={(picked) => usePlayerStore.getState().playTracks(playlistTracks, picked.id)}
          />
        </>
      )}
    </section>
  ) : (
    <section className="view" aria-labelledby="view-playlists" onContextMenu={(e) => openMenu(e, null)}>
      <ViewHeader
        id="view-playlists"
        icon="icon-star"
        title={t("playlists.title")}
        sub={t("playlists.count", { count: playlists.length })}
      />
      {error ? (
        <EmptyState title={error} />
      ) : (
        <>
          <div className="pl-grid view__scroll">
            <button
              type="button"
              className="pl-card pl-card--new"
              onClick={() => usePlaylistMenuStore.getState().openName({ mode: "create" })}
            >
              <span className="pl-card__cover pl-card__cover--new" aria-hidden="true">
                +
              </span>
              <span className="pl-card__name">{t("playlists.new")}</span>
              <span className="pl-card__meta muted">{t("playlists.newHint")}</span>
            </button>
            {playlists.map((p) => (
              <PlaylistCard key={p.id} playlist={p} onMenu={(e) => openMenu(e, p.id)} />
            ))}
          </div>
          <p className="view__hint">{t("playlists.hint")}</p>
        </>
      )}
    </section>
  );

  return (
    <>
      {body}
      <TrackMenus />
    </>
  );
}
