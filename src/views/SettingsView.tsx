import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CSSProperties, ReactNode } from "react";
import { PixelButton } from "../components/PixelButton";
import { ViewHeader } from "../components/ViewHeader";
import { LANGUAGES, type Language } from "../i18n";
import {
  clearCache,
  getAppVersion,
  getCacheInfo,
  openDonatePage,
  openLogsFolder,
  openMusicFolder,
  scanFolder,
} from "../ipc/commands";
import type { CacheInfo, ScanReport } from "../ipc/types";
import { formatBytes } from "../lib/bytes";
import { spriteInfo } from "../lib/sprites";
import { THEMES } from "../lib/theme";
import { useErrorText } from "../lib/useErrorText";
import { useImportStore } from "../state/importStore";
import { useLibraryStore } from "../state/libraryStore";
import { useSettingsStore } from "../state/settingsStore";
import { useUpdaterStore } from "../state/updaterStore";

const LANGUAGE_NAMES: Record<Language, string> = {
  es: "Español",
  en: "English",
};

type RowProps = {
  label: string;
  hint?: string;
  /** Status or error lines under the hint. */
  extra?: ReactNode;
  children?: ReactNode;
};

function Row({ label, hint, extra, children }: RowProps) {
  return (
    <div className="setting">
      <div className="setting__text">
        <span className="setting__label">{label}</span>
        {hint && <span className="setting__hint">{hint}</span>}
        {extra}
      </div>
      {children && <div className="setting__control">{children}</div>}
    </div>
  );
}

function Switch({ checked, label, onChange }: { checked: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    />
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="settings-card" aria-label={title}>
      <h3 className="section-title">{title}</h3>
      {children}
    </section>
  );
}

export function SettingsView() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const language = useSettingsStore((s) => s.language);
  const alwaysOnTop = useSettingsStore((s) => s.alwaysOnTop);
  const theme = useSettingsStore((s) => s.theme);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setAlwaysOnTop = useSettingsStore((s) => s.setAlwaysOnTop);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const importing = useImportStore(
    (s) => s.phase === "starting" || s.phase === "running",
  );
  const closeToTray = useSettingsStore((s) => s.closeToTray);
  const setCloseToTray = useSettingsStore((s) => s.setCloseToTray);

  const updPhase = useUpdaterStore((s) => s.phase);
  const updInfo = useUpdaterStore((s) => s.info);
  const updError = useUpdaterStore((s) => s.error);
  const checkForUpdates = useUpdaterStore((s) => s.check);
  const installUpdateNow = useUpdaterStore((s) => s.install);

  const [version, setVersion] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [folderMessage, setFolderMessage] = useState<string | null>(null);
  const [logsMessage, setLogsMessage] = useState<string | null>(null);
  const [donateMessage, setDonateMessage] = useState<string | null>(null);
  const [cache, setCache] = useState<CacheInfo | null>(null);
  const [clearing, setClearing] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void getCacheInfo()
      .then((info) => {
        if (alive) setCache(info);
      })
      .catch(() => undefined);
    void getAppVersion()
      .then((v) => {
        if (alive) setVersion(v);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const describe = (r: ScanReport): string => {
    if (r.found === 0) return t("scan.none");
    const parts = [t("scan.added", { count: r.added })];
    if (r.duplicates > 0)
      parts.push(t("scan.duplicates", { count: r.duplicates }));
    if (r.failed > 0) parts.push(t("scan.failed", { count: r.failed }));
    if (r.truncated) parts.push(t("scan.truncated"));
    return parts.join(" · ");
  };

  const importFolder = async () => {
    setScanning(true);
    setScanMessage(null);
    try {
      const report = await scanFolder();
      if (report) {
        await useLibraryStore.getState().load();
        setScanMessage(describe(report));
      }
    } catch (e) {
      setScanMessage(errorText(e));
    } finally {
      setScanning(false);
    }
  };

  const openFolder = () => {
    setFolderMessage(null);
    void openMusicFolder().catch((e) => setFolderMessage(errorText(e)));
  };

  const openLogs = () => {
    setLogsMessage(null);
    void openLogsFolder().catch((e) => setLogsMessage(errorText(e)));
  };

  const donate = () => {
    setDonateMessage(null);
    void openDonatePage().catch((e) => setDonateMessage(errorText(e)));
  };

  const clear = async () => {
    setClearing(true);
    setCacheMessage(null);
    try {
      const result = await clearCache();
      setCacheMessage(
        result.removed === 0
          ? t("cache.nothing")
          : t("cache.cleared", {
              count: result.removed,
              size: formatBytes(result.freedBytes),
            }),
      );
      setCache(await getCacheInfo());
    } catch (e) {
      setCacheMessage(errorText(e));
    } finally {
      setClearing(false);
    }
  };


  const updBusy = updPhase === "checking" || updPhase === "installing";
  const updReady = (updPhase === "available" || updPhase === "installing") && updInfo;
  const status = (text: string | null, alert = false) =>
    text && (
      <span className={alert ? "setting__status error-text" : "setting__status"} role={alert ? "alert" : "status"}>
        {text}
      </span>
    );

  return (
    <section className="view" aria-labelledby="view-settings">
      <ViewHeader id="view-settings" icon="icon-sliders" title={t("settings.title")} sub={version ? t("updater.version", { version }) : undefined} />

      <div className="view__scroll settings-body">
        <Section title={t("settings.sections.appearance")}>
          <div className="theme-grid" role="group" aria-label={t("settings.theme")}>
            {THEMES.map((th) => {
              const motif = spriteInfo(th.id, "heart-8");
              return (
                <button
                  key={th.id}
                  type="button"
                  className={theme === th.id ? "theme-card is-active" : "theme-card"}
                  aria-pressed={theme === th.id}
                  onClick={() => void setTheme(th.id)}
                  style={{ "--c-bg": th.swatches[0], "--c-accent": th.swatches[1], "--c-ink": th.swatches[2] } as CSSProperties}
                >
                  <span className="theme-card__preview" aria-hidden="true">
                    <i className="theme-card__bar" />
                    <i className="theme-card__line" />
                    <i className="theme-card__line theme-card__line--short" />
                    {motif && (
                      <img
                        className="theme-card__motif"
                        src={`/assets/sprites/${th.id}/heart-8.png`}
                        alt=""
                        draggable={false}
                        style={{ width: `calc(var(--s) * ${motif.w}px)`, height: `calc(var(--s) * ${motif.h}px)` }}
                      />
                    )}
                  </span>
                  <span className="theme-card__name">{th.name}</span>
                </button>
              );
            })}
          </div>
          <Row label={t("settings.language")}>
            <div className="segmented" role="group" aria-label={t("settings.language")}>
              {LANGUAGES.map((lang) => (
                <PixelButton
                  key={lang}
                  active={language === lang}
                  aria-pressed={language === lang}
                  onClick={() => void setLanguage(lang)}
                >
                  {LANGUAGE_NAMES[lang]}
                </PixelButton>
              ))}
            </div>
          </Row>
        </Section>

        <Section title={t("settings.sections.window")}>
          <Row label={t("settings.alwaysOnTop")} hint={t("settings.alwaysOnTopHint")}>
            <Switch checked={alwaysOnTop} label={t("settings.alwaysOnTop")} onChange={(v) => void setAlwaysOnTop(v)} />
          </Row>
          <Row label={t("settings.closeToTray")} hint={t("settings.closeToTrayHint")}>
            <Switch checked={closeToTray} label={t("settings.closeToTray")} onChange={(v) => void setCloseToTray(v)} />
          </Row>
        </Section>

        <Section title={t("settings.sections.library")}>
          <Row label={t("settings.musicFolder")} hint={t("settings.musicFolderHint")} extra={status(folderMessage, true)}>
            <PixelButton onClick={openFolder}>{t("settings.openFolder")}</PixelButton>
          </Row>
          <Row label={t("settings.importFolder")} hint={t("settings.importFolderHint")} extra={status(scanMessage)}>
            <PixelButton disabled={scanning || importing} onClick={() => void importFolder()}>
              {scanning ? t("scan.running") : t("settings.chooseFolder")}
            </PixelButton>
          </Row>
          <Row
            label={t("settings.cache")}
            hint={t("settings.cacheHint")}
            extra={
              <>
                {cache && (
                  <span className="setting__status">
                    {t("cache.summary", { covers: formatBytes(cache.coversBytes), free: formatBytes(cache.reclaimableBytes) })}
                  </span>
                )}
                {status(cacheMessage)}
              </>
            }
          >
            <PixelButton
              disabled={clearing || importing || !cache || cache.reclaimableCount === 0}
              onClick={() => void clear()}
            >
              {t("settings.clearCache")}
            </PixelButton>
          </Row>
        </Section>

        <Section title={t("settings.sections.about")}>
          <Row
            label={t("updater.title")}
            hint={t("updater.hint")}
            extra={
              <>
                {updPhase === "none" && status(t("updater.upToDate"))}
                {updReady && status(t("updater.available", { version: updInfo.version }))}
                {updPhase === "installing" && status(t("updater.installingHint"))}
                {updPhase === "available" && importing && status(t("updater.importBusy"))}
                {updError != null && status(errorText(updError), true)}
              </>
            }
          >
            {updReady ? (
              <PixelButton
                className="px-btn--primary-solid"
                disabled={updPhase === "installing" || importing}
                onClick={() => void installUpdateNow()}
              >
                {updPhase === "installing" ? t("updater.installing") : t("updater.install")}
              </PixelButton>
            ) : (
              <PixelButton disabled={updBusy} onClick={() => void checkForUpdates()}>
                {updPhase === "checking" ? t("updater.checking") : t("updater.check")}
              </PixelButton>
            )}
          </Row>
          <Row label={t("settings.logs")} hint={t("settings.logsHint")} extra={status(logsMessage, true)}>
            <PixelButton onClick={openLogs}>{t("settings.openLogs")}</PixelButton>
          </Row>
          <Row label={t("settings.support")} hint={t("settings.donateHint")} extra={status(donateMessage, true)}>
            <PixelButton className="px-btn--primary-solid" onClick={donate}>
              {t("settings.donate")}
            </PixelButton>
          </Row>
        </Section>
      </div>
    </section>
  );
}
