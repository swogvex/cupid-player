/** Track rows in the library and playlists (CSS px, see .row in views.css). */
export const ROW_HEIGHT = 40;
/** Rows of the "add songs" picker (see .pick in dialogs.css). */
export const PICK_ROW_HEIGHT = 34;

export const estimateRowHeight = (): number => ROW_HEIGHT;
export const estimatePickRowHeight = (): number => PICK_ROW_HEIGHT;
