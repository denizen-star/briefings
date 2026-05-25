import { renderMarkdownBody } from "@/lib/markdown-body";
import { effectiveCaptionMode, type LayoutRow } from "@/lib/storyboard-layouts";
import type { StoryboardTheme } from "@/lib/storyboard-theme";

type VaultStoryboardRowChromeProps = {
  row:      LayoutRow;
  theme:    StoryboardTheme;
  children: React.ReactNode;
};

export default function VaultStoryboardRowChrome({
  row,
  theme,
  children,
}: VaultStoryboardRowChromeProps) {
  const bg          = row.bg ?? theme.page_bg;
  const captionMode = effectiveCaptionMode(row);
  const isTextOnly  = row.pattern === "0-text";

  // Title always shows when set (it's a chapter heading above the row).
  // Description only shows in row-caption mode, or for text-only rows where
  // there are no per-cell captions to conflict with.
  const showTitle = Boolean(row.title);
  const showDesc  = Boolean(row.description) && (captionMode === "row" || isTextOnly);
  const hasRowCopy = showTitle || showDesc;

  return (
    <section
      style={{
        background: bg,
        padding:    "0 0 6px",
      }}
    >
      {/* Chapter title / row description */}
      {hasRowCopy && (
        <div
          style={{
            padding:      "24px 24px 16px",
            maxWidth:     "760px",
          }}
        >
          {showTitle && (
            <h2
              style={{
                fontSize:     "1.0625rem",
                fontWeight:   600,
                color:        theme.title_color,
                lineHeight:   1.25,
                marginBottom: showDesc ? "6px" : 0,
              }}
            >
              {row.title}
            </h2>
          )}
          {showDesc && (
            <div
              style={{
                fontSize:   "0.875rem",
                color:      theme.title_color,
                opacity:    0.65,
                lineHeight: 1.7,
              }}
              dangerouslySetInnerHTML={{
                __html: renderMarkdownBody(row.description!),
              }}
            />
          )}
        </div>
      )}

      {/* Cells */}
      <div style={{ padding: "0 6px" }}>
        {children}
      </div>
    </section>
  );
}
