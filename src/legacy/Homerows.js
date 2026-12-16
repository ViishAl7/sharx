"use client";

// src/legacy/Homerows.js — SHARX · Christmas · RowCard
// Hover preview video · Snowflake hover badge · Gold rank · Fallback image

import React, { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { GAMES_BASE } from "../config";

/* ─────────────────────────────────────────────
   UTILITIES
───────────────────────────────────────────── */
const slugify = (title = "") =>
  String(title)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* Skip preview video for very high feedRank (premium/promoted slots) */
function getPreviewVideoUrl(game) {
  if (!game?.id) return "";
  if (typeof game.feedRank === "number" && game.feedRank >= 100) return "";
  return `${GAMES_BASE.replace(/\/+$/, "")}/preview/${encodeURIComponent(
    game.id
  )}`;
}

const HOVER_DELAY = 300;

/* ─────────────────────────────────────────────
   RANK BADGE — gold "gift tag" style
   Defined at module scope so React reuses the same object reference
   for every rendered card (no per-render allocation).
───────────────────────────────────────────── */
const RANK_STYLE = {
  position: "absolute",
  left: "10px",
  bottom: "10px",
  padding: "3px 8px",
  borderRadius: "100px",
  background: "var(--xmas-gold, #FFD966)",
  color: "var(--ink, #1B2A41)",
  border: "2px solid var(--ink, #1B2A41)",
  boxShadow: "1.5px 1.5px 0 var(--ink, #1B2A41)",
  fontSize: "10px",
  fontWeight: 800,
  fontFamily: "inherit",
  letterSpacing: "0.04em",
  lineHeight: 1.2,
  zIndex: 2,
  pointerEvents: "none",
  whiteSpace: "nowrap",
};

/* ─────────────────────────────────────────────
   ROW CARD
───────────────────────────────────────────── */
export const RowCard = React.memo(function RowCard({
  game,
  index = 0,
  animate = false,
  onNavigate,
}) {
  /* Video fade-in state (image stays visible until video is ready) */
  const [videoReady, setVideoReady] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const hoverTimerRef = useRef(null);
  const videoRef = useRef(null);

  const title = String(game?.title || "Untitled");
  const category = game?.category || "";

  /* ── Preview video URL (memoised) ── */
  const previewSrc = useMemo(() => getPreviewVideoUrl(game), [game]);

  /* ── Fallback SVG (inline data URI) — used if thumb fails to load ── */
  const fallbackSrc = useMemo(() => {
    const safeTitle = title.slice(0, 18).replace(/[<>&"']/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#FFF6D9"/><text x="50%" y="50%" font-family="Arial" font-size="20" fill="#1B2A41" text-anchor="middle" dy=".3em">${safeTitle}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [title]);

  /* ── Image error → swap to fallback SVG ── */
  const handleImageError = useCallback(
    (event) => {
      event.currentTarget.srcset = "";
      event.currentTarget.src = fallbackSrc;
    },
    [fallbackSrc]
  );

  /* ── Click: SPA modal open. Middle-click / ctrl / meta / shift →
         let the browser do its default (new tab, etc.) ── */
  const handleClick = useCallback(
    (event) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      onNavigate?.();
    },
    [onNavigate]
  );

  /* ── Hover → delayed video preview ── */
  const handleMouseEnter = useCallback(() => {
    if (!previewSrc || videoFailed) return;
    hoverTimerRef.current = window.setTimeout(() => {
      setIsHovering(true);
      videoRef.current?.play?.().catch(() => {});
    }, HOVER_DELAY);
  }, [previewSrc, videoFailed]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsHovering(false);
    setVideoReady(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, []);

  const handleVideoError = useCallback(() => {
    setVideoFailed(true);
    setIsHovering(false);
    setVideoReady(false);
  }, []);

  const handleVideoCanPlay = useCallback(() => {
    setVideoReady(true);
  }, []);

  /* ── Derived flags ── */
  const imgSrc = game?.thumb || fallbackSrc;
  const showVideo = isHovering && !!previewSrc && !videoFailed;
  const isAboveFold = index < 2; /* first 2 cards eager-load the image */
  const showRank = animate && index < 12; /* rank badge on first 12 cards */
  const gameUrl =
    game?.id != null ? `/game/${game.id}-${slugify(title)}` : "#";

  /* ── Card body (thumb + meta) ── */
  const body = (
    <div
      className={`row-card${animate ? " card-anim" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="row-card-thumb">
        <Image
          src={imgSrc}
          alt={title}
          fill
          sizes="(max-width: 420px) 30vw, (max-width: 640px) 30vw, (max-width: 900px) 22vw, (max-width: 1200px) 16vw, 13vw"
          loading={isAboveFold ? "eager" : "lazy"}
          priority={isAboveFold}
          quality={70}
          onError={handleImageError}
          className="row-card-img"
          style={{
            objectFit: "cover",
            opacity: showVideo && videoReady ? 0 : 1,
            transition: "opacity 0.2s ease",
          }}
        />

        {showVideo && (
          <video
            ref={videoRef}
            className={`row-card-video${videoReady ? " is-ready" : ""}`}
            src={previewSrc}
            muted
            loop
            playsInline
            autoPlay
            preload="none"
            onCanPlay={handleVideoCanPlay}
            onError={handleVideoError}
          />
        )}

        {/* Gold rank badge — first 12 cards only, on animated lists */}
        {showRank && (
          <span className="row-card-rank" aria-hidden="true" style={RANK_STYLE}>
            #{String(index + 1).padStart(2, "0")}
          </span>
        )}

        {/* Play icon — appears on hover (desktop only) */}
        <div className="row-card-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>

        {/* Category chip — top-left, on hover */}
        {category ? (
          <span className="row-card-chip" aria-hidden="true">
            {category}
          </span>
        ) : null}
      </div>

      <div className="row-card-title">{title}</div>
    </div>
  );

  return (
    <a
      href={gameUrl}
      className="row-card-link"
      onClick={handleClick}
      aria-label={`Play ${title}`}
      draggable={false}
    >
      {body}
    </a>
  );
});

export default RowCard;