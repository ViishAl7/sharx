"use client";

/* ════════════════════════════════════════════════════════════════════
   SHARX · Banner (announcement.js) — v21 "Happy Holidays" crayon
   ────────────────────────────────────────────────────────────────────
   1 Dec - 6 Jan (ya ?xmas=1): navy wax crayon banner, "Happy Holidays"
   + "Merry Christmas", lights ki ladi, aur asli physics wali barf jo
   letters pe jamti hai — Claude ke "Let it snow" jaisa: barf pe haath
   phero to jhadti hai, dabake kheencho to gola banta hai, chhodo to
   phenk do. Koi image / Santa / snowman / ped nahi. Engine:
   ./holiday-engine.js
   Baaki saal: purana "Behind the scenes" banner (bilkul same).
════════════════════════════════════════════════════════════════════ */

import React, { memo, useEffect, useRef, useState } from "react";
import "./announcement.css";
import { startHoliday } from "./holiday-engine";

/* ───────── purana (off-season) text ───────── */
const LINES = [
  ["Behind", "the", "scenes,"],
  ["beyond", "expectations."],
  ["The", "next", "chapter", "is", "worth", "the", "wait."],
];
const FULL_TEXT = "Behind the scenes, beyond expectations. The next chapter is worth the wait.";
let wc = 0;
const INDEXED = LINES.map((words) => words.map((word) => ({ word, i: wc++ })));

const seasonByDate = (date = new Date()) => {
  const m = date.getMonth();
  return m === 11 || (m === 0 && date.getDate() <= 6);
};

function isHolidaySeason(date = new Date()) {
  if (typeof window !== "undefined") {
    const f = new URLSearchParams(window.location.search).get("xmas");
    if (f === "1") return true;
    if (f === "0") return false;
  }
  const m = date.getMonth();
  return m === 11 || (m === 0 && date.getDate() <= 6);
}

/* ═════════════ CHRISTMAS SCENE ═════════════ */
const HolidayScene = memo(function HolidayScene({ hostRef }) {
  const ref = useRef(null);
  const bgRef = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const c = ref.current;
    const bg = bgRef.current;
    const host = hostRef.current;
    if (!c || !bg || !host) return undefined;
    let eng = null;
    /* pehle banner ka navy rang dikhe, phir scene bane (page atke nahi) */
    const id = window.setTimeout(() => {
      eng = startHoliday(c, host, bg, { onReady: () => setReady(true) });
    }, 60);
    return () => {
      clearTimeout(id);
      eng?.stop();
    };
  }, [hostRef]);
  return (
    <>
      <canvas ref={bgRef} className={"shx-ann-xmas-photo" + (ready ? " is-ready" : "")} aria-hidden="true" />
      <canvas ref={ref} className={"shx-ann-xmas-canvas" + (ready ? " is-ready" : "")} aria-hidden="true" />
    </>
  );
});

const AnnouncementBanner = memo(function AnnouncementBanner() {
  const hostRef = useRef(null);
  /* v23: shuru se hi tareekh se (server pe bhi) → purana banner flash nahi hota */
  const [xmas, setXmas] = useState(seasonByDate);
  useEffect(() => {
    setXmas(isHolidaySeason());
  }, []);

  if (xmas) {
    return (
      <section ref={hostRef} className="shx-ann-banner is-xmas" aria-label="Happy Holidays — Merry Christmas from SHARX">
        <h2 className="shx-sr-only">Happy Holidays — Merry Christmas from SHARX</h2>
        <HolidayScene hostRef={hostRef} />
      </section>
    );
  }

  return (
    <section ref={hostRef} className="shx-ann-banner" aria-label="SHARX announcement">
      <span className="shx-ann-banner-sweep" aria-hidden="true" />
      <div className="shx-ann-content">
        <h2 className="shx-ann-banner-text" aria-label={FULL_TEXT}>
          {INDEXED.map((words, li) => (
            <span className="shx-ann-banner-line" key={li} aria-hidden="true">
              {words.map(({ word, i }, wi) => (
                <React.Fragment key={i}>
                  <span className="shx-word" style={{ "--w": i }}>
                    {word}
                  </span>
                  {wi < words.length - 1 && " "}
                </React.Fragment>
              ))}
            </span>
          ))}
        </h2>
      </div>
      <div className="shx-ann-signature" aria-hidden="true">
        See you there.
      </div>
    </section>
  );
});

export default AnnouncementBanner;