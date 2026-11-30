import { useTranslation } from "react-i18next";
import { closeWindow, minimizeWindow, toggleMaximizeWindow } from "../ipc/commands";
import { useMiniStore } from "../state/miniStore";
import { AnimSprite } from "./AnimSprite";
import { Sprite } from "./Sprite";

type WinButtonProps = { icon: string; label: string; onClick: () => void; danger?: boolean };

function WinButton({ icon, label, onClick, danger = false }: WinButtonProps) {
  return (
    <button type="button" className={danger ? "win-btn win-btn--close" : "win-btn"} aria-label={label} title={label} onClick={onClick}>
      <Sprite name={icon} w={7} h={7} />
    </button>
  );
}

export function TitleBar() {
  const { t } = useTranslation();
  const toggleMini = useMiniStore((s) => s.toggle);

  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar__clouds" aria-hidden="true" />

      <span className="titlebar__title" data-tauri-drag-region>
        <Sprite name="heart-8" w={8} h={8} />
        {t("app.title")}
      </span>

      <div className="titlebar__center" aria-hidden="true" data-tauri-drag-region>
        <AnimSprite name="twinkle-7" />
        <Sprite name="title-heart-s" />
        <AnimSprite name="twinkle-7" delay={0.5} />
        <AnimSprite name="title-heart" />
        <AnimSprite name="twinkle-7" delay={0.25} />
        <Sprite name="title-heart-s" />
        <AnimSprite name="twinkle-7" delay={0.75} />
      </div>

      <div className="titlebar__buttons">
        <WinButton icon="win-icon-mini" label={t("window.mini")} onClick={() => void toggleMini()} />
        <WinButton icon="win-icon-min" label={t("window.minimize")} onClick={() => void minimizeWindow()} />
        <WinButton icon="win-icon-max" label={t("window.maximize")} onClick={() => void toggleMaximizeWindow()} />
        <WinButton icon="win-icon-close" label={t("window.close")} onClick={() => void closeWindow()} danger />
      </div>
    </header>
  );
}