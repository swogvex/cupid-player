import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { PixelButton } from "./PixelButton";
import { Sprite } from "./Sprite";

type ViewHeaderProps = {
  /** id of the <h2>, referenced by the view's aria-labelledby. */
  id: string;
  title: ReactNode;
  /** Sprite shown in the accent badge (ignored when onBack is set). */
  icon: string;
  sub?: ReactNode;
  /** Shows a back button instead of the icon badge. */
  onBack?: () => void;
  children?: ReactNode;
};

/** Title row shared by every view: icon badge (or back button), title + subtitle, actions on the right. */
export function ViewHeader({ id, title, icon, sub, onBack, children }: ViewHeaderProps) {
  const { t } = useTranslation();
  return (
    <header className="view__head">
      <div className="view__heading" data-marquee-host>
        {onBack ? (
          <PixelButton variant="ctl" aria-label={t("common.back")} onClick={onBack}>
            <Sprite name="icon-back" w={7} h={7} />
          </PixelButton>
        ) : (
          <span className="view__icon" aria-hidden="true">
            <Sprite name={icon} />
          </span>
        )}
        <div className="view__titles">
          <h2 id={id} className="view__title ellipsis">
            {title}
          </h2>
          {sub !== undefined && <span className="view__sub ellipsis">{sub}</span>}
        </div>
      </div>
      {children && <div className="view__actions">{children}</div>}
    </header>
  );
}
