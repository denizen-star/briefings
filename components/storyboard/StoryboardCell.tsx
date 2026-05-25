"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import VideoSlide from "@/components/ui/VideoSlide";
import { useCommentDrawer } from "@/components/vault/VaultShell";
import { storyboardRevealTransition } from "@/lib/storyboard-motion";
import { SB_MEDIA_RADIUS, SB_ROW_BAND_HEIGHT } from "@/lib/storyboard-layouts";
import { isVideo } from "@/lib/design";

export type StoryboardCellProps = {
  cellIndex:      number;
  staggerIndex:   number;
  projectId:      number;
  token:          string;
  assetId:        number | null;
  filePath:       string | null;
  altText?:       string | null;
  title?:         string | null;
  description?:   string | null;
  showCaption:    boolean;
  titleColor:     string;
  commentsAllowed: boolean;
  flexWeight?:    number;
  heightCss?:     string;
};

export default function StoryboardCell({
  cellIndex,
  staggerIndex,
  projectId,
  token,
  assetId,
  filePath,
  altText,
  title,
  description,
  showCaption,
  titleColor,
  commentsAllowed,
  flexWeight,
  heightCss,
}: StoryboardCellProps) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const { openComments } = useCommentDrawer();

  const cellHeight = heightCss ?? SB_ROW_BAND_HEIGHT;
  const hasAsset   = Boolean(assetId);
  const videoSrc   = hasAsset && filePath && isVideo(filePath)
    ? `/api/asset/${assetId}/video?token=${encodeURIComponent(token)}`
    : null;
  const imgSrc     = hasAsset && !videoSrc
    ? `/api/asset/${assetId}/image?token=${encodeURIComponent(token)}`
    : null;
  const posterSrc  = videoSrc && assetId
    ? `/api/asset/${assetId}/thumb?token=${encodeURIComponent(token)}`
    : undefined;

  const hasCaption = showCaption && Boolean(title || description);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 6 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={storyboardRevealTransition(staggerIndex, false)}
      style={{
        position: "relative",
        flex:     flexWeight != null ? `${flexWeight} ${flexWeight} 0` : "1 1 0",
        minWidth: 0,
      }}
    >
      {/* Media */}
      <div
        style={{
          position:     "relative",
          height:       cellHeight,
          background:   "var(--color-surface)",
          borderRadius: SB_MEDIA_RADIUS,
          overflow:     "hidden",
        }}
      >
        {videoSrc ? (
          <VideoSlide src={videoSrc} poster={posterSrc} />
        ) : imgSrc ? (
          <img
            src={imgSrc}
            alt={altText ?? title ?? ""}
            style={{
              position:  "absolute",
              inset:     0,
              width:     "100%",
              height:    "100%",
              objectFit: "cover",
            }}
            loading="lazy"
          />
        ) : (
          <div
            style={{
              position:   "absolute",
              inset:      0,
              background: "var(--color-surface-raised)",
            }}
          />
        )}

        {/* Caption overlay — shown when asset exists */}
        {hasCaption && hasAsset && (
          <div
            style={{
              position:   "absolute",
              left:       0,
              right:      0,
              bottom:     0,
              padding:    "32px 12px 12px",
              background: "linear-gradient(transparent, rgba(0,0,0,0.5))",
            }}
          >
            {title && (
              <p
                style={{
                  fontSize:   "0.8125rem",
                  fontWeight: 600,
                  color:      "#fff",
                  margin:     0,
                  lineHeight: 1.3,
                }}
              >
                {title}
              </p>
            )}
            {description && (
              <p
                style={{
                  fontSize:   "0.75rem",
                  color:      "rgba(255,255,255,0.8)",
                  margin:     "2px 0 0",
                  lineHeight: 1.4,
                }}
              >
                {description}
              </p>
            )}
          </div>
        )}

        {/* Comment button */}
        {commentsAllowed && (
          <button
            onClick={() =>
              openComments({ type: "cell", projectId, cellIndex })
            }
            title="Comments"
            style={{
              position:       "absolute",
              top:            "10px",
              right:          "10px",
              width:          "28px",
              height:         "28px",
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              borderRadius:   "50%",
              background:     "rgba(255,255,255,0.88)",
              border:         "none",
              cursor:         "pointer",
              opacity:        0.75,
              transition:     "opacity 0.15s",
            }}
          >
            <svg
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 .894-.506c2.687-.034 5.13-1.094 6.5-2.75.955-1.15 1.53-2.65 1.53-4.368 0-3.51-2.957-6.42-7.25-6.42C6.957 3.368 2.25 7.25 2.25 12.76Z"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Below-image caption — shown when no asset */}
      {hasCaption && !hasAsset && (
        <div style={{ padding: "8px 2px 0" }}>
          {title && (
            <p
              style={{
                fontSize:   "0.8125rem",
                fontWeight: 600,
                color:      titleColor,
                margin:     0,
              }}
            >
              {title}
            </p>
          )}
          {description && (
            <p
              style={{
                fontSize:   "0.75rem",
                color:      titleColor,
                opacity:    0.6,
                margin:     "2px 0 0",
                lineHeight: 1.4,
              }}
            >
              {description}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
