import { useTranslation } from "react-i18next";

/** Column titles above a track list; the grid matches .row in views.css. */
export function TrackListHeader() {
  const { t } = useTranslation();
  return (
    <div className="row row--head" aria-hidden="true">
      <span className="row__idx">#</span>
      <span />
      <span>{t("library.columns.title")}</span>
      <span className="row__album">{t("library.columns.album")}</span>
      <span className="row__end">{t("library.columns.duration")}</span>
    </div>
  );
}
