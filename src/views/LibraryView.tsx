import { useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../components/EmptyState";
import { PixelInput } from "../components/PixelInput";
import { Sprite } from "../components/Sprite";
import { TrackMenus } from "../components/TrackMenus";
import { TrackListHeader } from "../components/TrackListHeader";
import { ViewHeader } from "../components/ViewHeader";
import { VirtualTrackList } from "../components/VirtualTrackList";
import { filterTracks } from "../lib/search";
import { useLibraryStore } from "../state/libraryStore";
import { usePlayerStore } from "../state/playerStore";

export function LibraryView() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const tracks = useLibraryStore((s) => s.tracks);
  const error = useLibraryStore((s) => s.error);

  const visibleTracks = useMemo(() => filterTracks(tracks, deferredQuery), [tracks, deferredQuery]);

  let body;
  if (error) body = <EmptyState title={error} />;
  else if (tracks.length === 0) body = <EmptyState title={t("library.empty")} text={t("library.emptyHint")} />;
  else if (visibleTracks.length === 0) body = <EmptyState title={t("library.noResults")} text={t("library.noResultsHint")} />;
  else
    body = (
      <>
        <TrackListHeader />
        <VirtualTrackList
          tracks={visibleTracks}
          resetKey={deferredQuery}
          onPlay={(picked) => usePlayerStore.getState().playTracks(visibleTracks, picked.id)}
        />
      </>
    );

  return (
    <section className="view" aria-labelledby="view-library">
      <ViewHeader
        id="view-library"
        icon="icon-note"
        title={t("library.title")}
        sub={t("library.count", { count: tracks.length })}
      >
        <label className="input-icon view__search">
          <Sprite name="icon-search" w={7} h={7} />
          <PixelInput
            type="search"
            placeholder={t("library.search")}
            aria-label={t("library.search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
      </ViewHeader>
      {body}
      <TrackMenus />
    </section>
  );
}
