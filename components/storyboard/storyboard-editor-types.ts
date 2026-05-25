/** Asset row from /api/admin/assets response. */
export type AssetRow = {
  id:         number;
  project_id: number;
  alt_text:   string | null;
  caption:    string | null;
  width:      number | null;
  height:     number | null;
};

/** Per-cell content state held in the layout editor. */
export type CellState = {
  asset_id:    number | null;
  title:       string | null;
  description: string | null;
};
