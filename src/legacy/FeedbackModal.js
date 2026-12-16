"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COMMUNITY_API_BASE } from "../config";
import "./Feedback.css";

const CATEGORIES = [
  ["designRating", "Design"],
  ["gamesRating", "Games"],
  ["speedRating", "Speed"],
  ["experienceRating", "Overall experience"],
];

const HINTS = [
  "",
  "Needs a lot of work",
  "Could be better",
  "Pretty good",
  "Really good",
  "Loved it!",
];

const RECOMMEND_OPTIONS = [
  ["yes", "Definitely"],
  ["maybe", "Maybe"],
  ["no", "Not yet"],
];

const MAX_MESSAGE = 1500;
const EXIT_MS = 180;
const REQUEST_TIMEOUT_MS = 15000;

const initialRatings = {
  overallRating: 0,
  designRating: 0,
  gamesRating: 0,
  speedRating: 0,
  experienceRating: 0,
};

const CONFETTI = [
  { x: "-62px", y: "-44px", c: "#ffd966" },
  { x: "58px", y: "-52px", c: "#ff9b8f" },
  { x: "-70px", y: "18px", c: "#e4dcff" },
  { x: "72px", y: "14px", c: "#a8f0d0" },
  { x: "-30px", y: "-70px", c: "#a8f0d0" },
  { x: "34px", y: "-68px", c: "#e4dcff" },
];

/* Snow confetti for the Christmas success screen */
const XMAS_CONFETTI = [
  { x: "-62px", y: "-44px", c: "#ffffff" },
  { x: "58px", y: "-52px", c: "#e8584a" },
  { x: "-70px", y: "18px", c: "#ffd966" },
  { x: "72px", y: "14px", c: "#ffffff" },
  { x: "-30px", y: "-70px", c: "#5fbf8a" },
  { x: "34px", y: "-68px", c: "#ffffff" },
];

/* ───────── Christmas season: 1 Dec to 6 Jan (?xmas=1 forces on, ?xmas=0 off) ───────── */
export function isXmasSeason() {
  if (typeof window === "undefined") return false;
  try {
    const forced = new URLSearchParams(window.location.search).get("xmas");
    if (forced === "1") return true;
    if (forced === "0") return false;
  } catch {
    /* ignore */
  }
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return m === 11 || (m === 0 && d <= 6);
}

/* Season is read after mount so server and browser render the same first frame */
export function useXmas() {
  const [xmas, setXmas] = useState(false);
  useEffect(() => {
    setXmas(isXmasSeason());
  }, []);
  return xmas;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 1.5c.5 4.6 2.4 7.6 6 9 .6.3.6 1.2 0 1.5-3.6 1.4-5.5 4.4-6 9-.5-4.6-2.4-7.6-6-9-.6-.3-.6-1.2 0-1.5 3.6-1.4 5.5-4.4 6-9z" />
    </svg>
  );
}

function SnowflakeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
        <path d="M9.6 4.2L12 6.4l2.4-2.2M9.6 19.8L12 17.6l2.4 2.2M4.6 10.3l3.1.9-.7 3.2M19.4 13.7l-3.1-.9.7-3.2M4.6 13.7l3.1-.9-.7-3.2M19.4 10.3l-3.1.9.7 3.2" />
      </g>
    </svg>
  );
}

/* Crayon snow resting on top of the card, with soft drips */
export function SnowCap({ className = "" }) {
  return (
    <svg
      className={`fb-snowcap ${className}`}
      viewBox="0 0 600 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="fb-snowcap-fill"
        d="M4 30 C2 18 12 10 26 11 C40 2 62 4 74 10 C90 2 116 3 128 11 C146 3 170 4 184 10 C200 1 228 3 242 10 C260 2 284 3 298 11 C314 2 342 3 356 10 C372 2 398 4 412 11 C428 3 454 3 468 10 C484 2 510 4 522 11 C540 4 564 4 576 12 C590 12 598 20 596 30 C590 33 584 31 578 31 C572 31 570 37 564 37 C558 37 556 31 548 31 L470 31 C464 31 462 39 455 39 C448 39 447 31 440 31 L330 31 C324 31 322 36 316 36 C310 36 309 31 302 31 L190 31 C184 31 182 38 175 38 C168 38 167 31 160 31 L70 31 C64 31 62 35 57 35 C52 35 51 31 45 31 L18 31 C12 31 8 33 4 30 Z"
        vectorEffect="non-scaling-stroke"
      />
      <path
        className="fb-snowcap-shade"
        d="M10 27 C60 24 120 29 180 26 C250 23 320 29 400 26 C470 23 540 28 590 26 L590 30 L10 30 Z"
      />
    </svg>
  );
}

/* A hanging string of crayon fairy lights */
const BULBS = ["#e8584a", "#ffd966", "#5fbf8a", "#7aa7ff", "#e8584a", "#ffd966", "#5fbf8a", "#7aa7ff", "#e8584a"];

function FairyLights() {
  return (
    <div className="fb-lights" aria-hidden="true">
      <svg className="fb-lights-wire" viewBox="0 0 100 10" preserveAspectRatio="none" focusable="false">
        <path
          d="M0 2 Q 5.5 9 11 3.2 T 22 3.2 T 33 3.2 T 44 3.2 T 55 3.2 T 66 3.2 T 77 3.2 T 88 3.2 T 100 2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((c, i) => (
        <i
          key={i}
          className="fb-bulb"
          style={{ "--c": c, "--x": `${5.5 + i * 11}%`, "--d": `${(i * 0.37) % 1.6}s` }}
        />
      ))}
    </div>
  );
}

/* Gentle snowfall behind the card. Opacity/transform only, 30fps on phones,
   stops when the tab is hidden, never runs with reduced motion or lite mode. */
function SnowField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    if (prefersReducedMotion()) return undefined;
    if (document.documentElement.classList.contains("lite")) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const mobile = window.matchMedia?.("(max-width: 640px)").matches;
    const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    const frameGap = mobile ? 1000 / 30 : 1000 / 60;

    /* soft round flake, drawn once */
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const sg = sprite.getContext("2d");
    const grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 32, 32);

    let W = 0;
    let H = 0;
    let flakes = [];
    const spawn = (anyY) => {
      const z = Math.random();
      return {
        x: Math.random() * W,
        y: anyY ? Math.random() * H : -10,
        r: 1 + z * z * 3.6,
        vy: 18 + z * 46,
        sway: 6 + Math.random() * 16,
        ph: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random() * 1.1,
        a: 0.35 + z * 0.6,
      };
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      const target = Math.round(Math.min(mobile ? 70 : 150, (W * H) / 9000));
      while (flakes.length < target) flakes.push(spawn(true));
      flakes.length = target;
    };
    resize();

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let t = 0;

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const dtRaw = now - last;
      last = now;
      acc += dtRaw;
      if (acc < frameGap) return;
      const dt = Math.min(acc, 50) / 1000;
      acc = 0;
      t += dt;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * dt;
        const x = f.x + Math.sin(t * f.sp + f.ph) * f.sway;
        if (f.y > H + 10) Object.assign(f, spawn(false));
        ctx.globalAlpha = f.a;
        const s = f.r * 2.4;
        ctx.drawImage(sprite, x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="fb-snowfield" aria-hidden="true" />;
}

function StarRating({
  label,
  value,
  onChange,
  required = false,
  showHint = false,
  invalid = false,
  errorText = "",
  field,
  className = "",
  style,
}) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  const handleKeyDown = (event) => {
    let next = null;

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = Math.min(5, value + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = Math.max(1, (value || 1) - 1);
    } else if (event.key === "Home") {
      next = 1;
    } else if (event.key === "End") {
      next = 5;
    }

    if (next === null) return;

    event.preventDefault();
    onChange(next);
    event.currentTarget.parentElement
      .querySelectorAll("button")
      [next - 1]?.focus();
  };

  return (
    <fieldset
      className={`feedback-rating ${invalid ? "is-invalid" : ""} ${className}`}
      style={style}
      data-field={field}
    >
      <legend>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </legend>

      <div
        className="feedback-stars"
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isActive = star <= value;
          const isPreview = !isActive && star <= hover;

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} out of 5 stars`}
              tabIndex={value === star || (!value && star === 1) ? 0 : -1}
              className={
                isActive ? "is-active" : isPreview ? "is-preview" : ""
              }
              onClick={() => onChange(star)}
              onKeyDown={handleKeyDown}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHover(star);
              }}
            >
              <StarIcon />
            </button>
          );
        })}

        {showHint && display > 0 && (
          <span key={display} className="feedback-star-hint" aria-hidden="true">
            {HINTS[display]}
          </span>
        )}
      </div>

      {errorText && (
        <p className="feedback-field-error" role="alert">
          {errorText}
        </p>
      )}
    </fieldset>
  );
}

function FeedbackDialog({ onClose, onSubmitted }) {
  const [ratings, setRatings] = useState(initialRatings);
  const [recommendation, setRecommendation] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorTick, setErrorTick] = useState(0);
  const [invalid, setInvalid] = useState("");
  const [success, setSuccess] = useState(false);
  const [closing, setClosing] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [canScroll, setCanScroll] = useState({ top: false, bottom: false });
  /* The dialog only mounts in the browser, so the season can be read right away */
  const [xmas] = useState(isXmasSeason);

  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeTimer = useRef(null);
  const nudgeTimer = useRef(null);
  const failTimer = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const isDirty =
    Object.values(ratings).some(Boolean) ||
    Boolean(recommendation) ||
    message.trim().length > 0;

  /* Smooth exit, then tell the parent to unmount us */
  const requestClose = useCallback(() => {
    if (loading || closing) return;

    setClosing(true);

    closeTimer.current = setTimeout(
      () => onCloseRef.current?.(),
      prefersReducedMotion() ? 0 : EXIT_MS
    );
  }, [loading, closing]);

  /* Show a soft fade at the edges while there is more to scroll */
  const updateScrollCue = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 8;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 8;

    setCanScroll((current) =>
      current.top === top && current.bottom === bottom
        ? current
        : { top, bottom }
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    updateScrollCue();

    if (typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(updateScrollCue);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);

    return () => observer.disconnect();
  }, [updateScrollCue, success]);

  /* Focus, scroll lock and cleanup */
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    dialogRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      clearTimeout(closeTimer.current);
      clearTimeout(nudgeTimer.current);
      clearTimeout(failTimer.current);
      abortRef.current?.abort();

      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  /* Escape closes the dialog */
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") requestClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [requestClose]);

  /* Keep Tab inside the dialog */
  const trapFocus = (event) => {
    if (event.key !== "Tab") return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = dialog.querySelectorAll(
      'button:not([disabled]):not([tabindex="-1"]), textarea:not([tabindex="-1"])'
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const fail = (text, field = "") => {
    setError(text);
    setInvalid(field);
    setErrorTick((tick) => tick + 1);

    /* Bring the problem into view, whatever the scroll position */
    clearTimeout(failTimer.current);
    failTimer.current = setTimeout(() => {
      const target = field
        ? dialogRef.current?.querySelector(`[data-field="${field}"]`)
        : dialogRef.current?.querySelector(".feedback-error");

      target?.scrollIntoView({
        block: "center",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }, 60);
  };

  const clearFail = () => {
    setError("");
    setInvalid("");
  };

  const updateRating = (key, value) => {
    setRatings((current) => ({ ...current, [key]: value }));
    if (key === "overallRating" && invalid === "overall") clearFail();
  };

  const chooseRecommendation = (value) => {
    setRecommendation(value);
    if (invalid === "recommend") clearFail();
  };

  const handleBackdrop = (event) => {
    if (event.target !== event.currentTarget || loading) return;

    /* Don't throw away typed feedback on a stray click */
    if (success || !isDirty) {
      requestClose();
      return;
    }

    setNudge(true);
    clearTimeout(nudgeTimer.current);
    nudgeTimer.current = setTimeout(() => setNudge(false), 450);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    if (!ratings.overallRating) {
      fail("Please select your overall rating.", "overall");
      return;
    }

    if (!recommendation) {
      fail("Please select your recommendation.", "recommend");
      return;
    }

    clearFail();
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${COMMUNITY_API_BASE}/api/v1/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          ...ratings,
          recommendation,
          message: message.trim(),
          website,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Unable to submit feedback.");
      }

      setSuccess(true);
      onSubmitted?.();
    } catch (err) {
      if (err.name === "AbortError") {
        fail("That took too long. Please try again.");
      } else if (err instanceof TypeError) {
        fail("Can't reach SHARX right now. Check your connection.");
      } else {
        fail(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const reveal = (index) => ({ "--i": index });

  return (
    <div
      className={`feedback-overlay ${closing ? "is-closing" : ""} ${xmas ? "is-xmas" : ""}`}
      onMouseDown={handleBackdrop}
    >
      {xmas && <SnowField />}
      <section
        ref={dialogRef}
        className={`feedback-modal ${nudge ? "is-nudge" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        tabIndex={-1}
        onKeyDown={trapFocus}
      >
        {xmas && <SnowCap />}
        {xmas && <FairyLights />}

        <button
          className="feedback-close"
          type="button"
          onClick={requestClose}
          disabled={loading}
          aria-label="Close feedback"
        >
          ×
        </button>

        <div
          ref={scrollRef}
          className="feedback-scroll"
          onScroll={updateScrollCue}
        >
          {success ? (
            <div className="feedback-success" role="status">
              <div className="feedback-success-visual">
                {(xmas ? XMAS_CONFETTI : CONFETTI).map((piece, index) => (
                  <i
                    key={index}
                    className="feedback-confetti"
                    style={{
                      "--x": piece.x,
                      "--y": piece.y,
                      "--c": piece.c,
                    }}
                  />
                ))}
                <div className="feedback-success-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
                  </svg>
                </div>
              </div>

              <span className="feedback-success-tag">Feedback submitted</span>
              <h2 id="feedback-title">Thank you!</h2>
              <p>
                Your feedback was received successfully. It helps us make
                SHARX better, one day at a time.
              </p>
              {xmas && <p className="feedback-xmas-wish">Merry Christmas from SHARX!</p>}
              <button type="button" onClick={requestClose}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <p className="feedback-notice fb-reveal" style={reveal(0)}>
                <span className="feedback-notice-icon">
                  {xmas ? <SnowflakeIcon /> : <SparkIcon />}
                </span>
                {xmas
                  ? "Merry Christmas! You can now share your feedback with us."
                  : "You can now share your feedback with us."}
              </p>

              <span className="feedback-eyebrow fb-reveal" style={reveal(1)}>
                Your voice matters
              </span>

              <h2 id="feedback-title" className="fb-reveal" style={reveal(2)}>
                Help us improve SHARX.
              </h2>

              <p className="feedback-description fb-reveal" style={reveal(3)}>
                Tell us about your experience. Every response counts.
              </p>

              <StarRating
                label="How would you rate SHARX overall?"
                value={ratings.overallRating}
                onChange={(value) => updateRating("overallRating", value)}
                required
                showHint
                invalid={invalid === "overall"}
                errorText={invalid === "overall" ? error : ""}
                field="overall"
                className="fb-reveal"
                style={reveal(4)}
              />

              <div className="feedback-category-grid fb-reveal" style={reveal(5)}>
                {CATEGORIES.map(([key, label]) => (
                  <StarRating
                    key={key}
                    label={label}
                    value={ratings[key]}
                    onChange={(value) => updateRating(key, value)}
                  />
                ))}
              </div>

              <fieldset
                className={`feedback-recommend fb-reveal ${
                  invalid === "recommend" ? "is-invalid" : ""
                }`}
                style={reveal(6)}
                data-field="recommend"
              >
                <legend>Would you recommend SHARX to a friend?</legend>
                <div className="feedback-options" role="radiogroup">
                  {RECOMMEND_OPTIONS.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={recommendation === value}
                      className={recommendation === value ? "is-selected" : ""}
                      onClick={() => chooseRecommendation(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {invalid === "recommend" && error && (
                  <p className="feedback-field-error" role="alert">
                    {error}
                  </p>
                )}
              </fieldset>

              <label className="feedback-message fb-reveal" style={reveal(7)}>
                Anything you'd like us to know? <span>(Optional)</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={MAX_MESSAGE}
                  placeholder="Share your thoughts..."
                  rows={4}
                />
                <small
                  className={message.length > MAX_MESSAGE - 150 ? "is-near" : ""}
                >
                  {message.length}/{MAX_MESSAGE}
                </small>
              </label>

              <div className="feedback-honeypot" aria-hidden="true">
                <label>
                  Website
                  <input
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </label>
              </div>

              {error && !invalid && (
                <p key={errorTick} className="feedback-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="feedback-submit fb-reveal"
                style={reveal(8)}
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="feedback-spinner" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  "Send feedback"
                )}
              </button>

              <p className="feedback-privacy fb-reveal" style={reveal(9)}>
                Your feedback is handled securely.
              </p>
            </form>
          )}
        </div>

        <div
          className={`feedback-fade is-top ${canScroll.top ? "is-visible" : ""}`}
          aria-hidden="true"
        />
        <div
          className={`feedback-fade ${canScroll.bottom ? "is-visible" : ""}`}
          aria-hidden="true"
        />
      </section>
    </div>
  );
}

/* Small confirmation toast, shown by the page after the popup closes */
export function FeedbackToast() {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className={`feedback-toast ${isXmasSeason() ? "is-xmas" : ""}`} role="status" aria-live="polite">
      {isXmasSeason() && <SnowCap className="is-small" />}
      <div className="feedback-toast-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <div>
        <strong>Feedback submitted</strong>
        <span>Thank you for helping us improve SHARX.</span>
      </div>
    </div>,
    document.body
  );
}

export default function FeedbackModal({ open, onClose, onSubmitted }) {
  if (!open || typeof document === "undefined") return null;

  /* Remounting on every open resets the form automatically */
  return createPortal(
    <FeedbackDialog onClose={onClose} onSubmitted={onSubmitted} />,
    document.body
  );
}