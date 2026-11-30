import { useEffect, type ComponentType, type ReactNode } from "react";
import { MiniPlayer } from "./components/MiniPlayer";
import { PixelPanel } from "./components/PixelPanel";
import { PlayerBar } from "./components/PlayerBar";
import { Sidebar } from "./components/Sidebar";
import { TitleBar } from "./components/TitleBar";
import { initAudio } from "./audio/init";
import { startTrayBridge } from "./audio/trayBridge";
import { startScaleTracking } from "./lib/scale";
import { startVisibilityTracking } from "./lib/visibility";
import { useLibraryStore } from "./state/libraryStore";
import { useMiniStore } from "./state/miniStore";
import { useNavStore, type View } from "./state/navStore";
import { usePlayerStore } from "./state/playerStore";
import { useSettingsStore } from "./state/settingsStore";
import { LibraryView } from "./views/LibraryView";
import { LyricsView } from "./views/LyricsView";
import { PlaylistsView } from "./views/PlaylistsView";
import { QueueView } from "./views/QueueView";
import { SettingsView } from "./views/SettingsView";
import { StatsView } from "./views/StatsView";
import { WrappedView } from "./views/WrappedView";

const VIEWS: Record<View, ComponentType> = {
  library: LibraryView,
  playlists: PlaylistsView,
  stats: StatsView,
  settings: SettingsView,
};

export default function App() {
  const init = useSettingsStore((s) => s.init);
  const language = useSettingsStore((s) => s.language);
  const view = useNavStore((s) => s.view);
  const lyricsOpen = useNavStore((s) => s.lyricsOpen);
  const wrappedOpen = useNavStore((s) => s.wrappedOpen);
  const openPlaylistId = useNavStore((s) => s.openPlaylistId);
  const playing = usePlayerStore((s) => s.playing);
  const mini = useMiniStore((s) => s.mini);
  const ActiveView = VIEWS[view];

  useEffect(() => initAudio(), []);

  useEffect(() => startTrayBridge(), []);

  useEffect(() => {
    void init();
    const stopScale = startScaleTracking();
    const stopVisibility = startVisibilityTracking();
    return () => {
      stopScale();
      stopVisibility();
    };
  }, [init]);

  useEffect(() => {
    void useLibraryStore.getState().load();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // CSS reacts to playback (equalizer of the current row, knob glow, mascot).
  useEffect(() => {
    document.documentElement.dataset.playing = String(playing);
  }, [playing]);

  if (mini) return <MiniPlayer />;

  // Lyrics win over the Wrapped; closing them returns to it.
  let content: ReactNode = <ActiveView />;
  let panelView: string = view;
  if (lyricsOpen) {
    content = <LyricsView />;
    panelView = "lyrics";
  } else if (wrappedOpen) {
    content = <WrappedView />;
    panelView = "wrapped";
  }

  return (
    <div className="app">
      <TitleBar />
      <div className="shell">
        <Sidebar />
        <PixelPanel className="content-panel" deco data-view={panelView}>
          {/* The key replays the entrance animation on every view change. */}
          <div key={`${panelView}-${openPlaylistId ?? ""}`} className="content-panel__view">
            {content}
          </div>
        </PixelPanel>
        <PlayerBar />
      </div>
      <QueueView />
    </div>
  );
}
