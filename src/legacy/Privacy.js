"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDown, ArrowLeft, Shield, Database,
  Cookie, Fingerprint, BookOpen, ArrowUp
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/* ─── Accordion Item ─── */
function AccordionItem({ item, index, openIndex, setOpen }) {
  const isOpen = openIndex === index;
  const bodyRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (bodyRef.current) setHeight(isOpen ? bodyRef.current.scrollHeight : 0);
  }, [isOpen]);

  return (
    <div className={`acc ${isOpen ? "acc-open" : ""}`} onClick={() => setOpen(isOpen ? null : index)}>
      <div className="acc-q">
        <span>{item.q}</span>
        <div className={`acc-chevron ${isOpen ? "flipped" : ""}`}>
          <ChevronDown size={15} />
        </div>
      </div>
      <div className="acc-body" style={{ height }}>
        <div ref={bodyRef} className="acc-a">{item.a}</div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SOCIAL "COMING SOON" MODAL
════════════════════════════════════════════════════════════ */
const SOCIAL_INFO = {
  instagram: {
    label: "Instagram",
    tagline: "Sneak peeks, behind-the-scenes & more 📸",
    message: "We're getting things ready! Our Instagram page will be launching soon. Stay tuned for exciting updates and be among the first to follow us!",
    gradient: "linear-gradient(135deg, #f58529, #dd2a7b, #8134af, #515bd4)",
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
      </svg>
    ),
  },
  youtube: {
    label: "YouTube",
    tagline: "Tutorials, gameplay & fun videos 🎬",
    message: "Our channel is in the works! We're gearing up to bring you awesome videos soon. Subscribe as soon as we're live and never miss an upload!",
    gradient: "linear-gradient(135deg, #ff0000, #cc0000)",
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
};

function SocialComingSoonModal({ platform, onClose }) {
  const info = SOCIAL_INFO[platform];

  useEffect(() => {
    const onEsc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  if (!info) return null;

  const handleBgClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="scs-bg" onClick={handleBgClick}>
      <style>{`
        @keyframes scsIn { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes scsFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scsPulse { 0%,100% { opacity: 1; } 50% { opacity: .3; } }
        .scs-bg {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          animation: scsFade .2s ease;
        }
        .scs-card {
          width: 100%; max-width: 360px;
          background: #fff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.35);
          animation: scsIn .25s cubic-bezier(.2,.9,.3,1.2);
        }
        .scs-head { padding: 28px 20px 22px; text-align: center; position: relative; }
        .scs-close {
          position: absolute; top: 10px; right: 12px;
          background: rgba(255,255,255,0.25);
          border: none; color: #fff;
          width: 28px; height: 28px; border-radius: 50%;
          cursor: pointer; font-size: 15px; line-height: 1;
          display: flex; align-items: center; justify-content: center;
        }
        .scs-close:hover { background: rgba(255,255,255,0.4); }
        .scs-icon-wrap {
          width: 56px; height: 56px; border-radius: 50%;
          background: rgba(255,255,255,0.22);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 12px;
        }
        .scs-title { color: #fff; font-size: 17px; font-weight: 700; margin: 0; }
        .scs-body { padding: 20px 22px 24px; text-align: center; }
        .scs-text { color: #475569; font-size: 14px; line-height: 1.6; margin: 0; }
        .scs-tagline { color: #0f172a; font-size: 14px; font-weight: 700; margin: 0 0 8px; }
        .scs-tag {
          margin-top: 14px; display: inline-flex; align-items: center; gap: 6px;
          font-size: 12px; color: #94a3b8; font-weight: 600;
          letter-spacing: .3px; text-transform: uppercase;
        }
        .scs-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; animation: scsPulse 1.4s ease infinite; }
        .scs-btn {
          margin-top: 18px; width: 100%; border: none; border-radius: 10px;
          background: #0f172a; color: #fff; font-size: 14px; font-weight: 600;
          padding: 11px 0; cursor: pointer;
        }
        .scs-btn:hover { background: #1e293b; }
      `}</style>
      <div className="scs-card">
        <div className="scs-head" style={{ background: info.gradient }}>
          <button className="scs-close" onClick={onClose} aria-label="Close">✕</button>
          <div className="scs-icon-wrap">{info.icon}</div>
          <p className="scs-title">{info.label}</p>
        </div>
        <div className="scs-body">
          {info.tagline && <p className="scs-tagline">{info.tagline}</p>}
          <p className="scs-text">{info.message}</p>
          <div className="scs-tag">
            <span className="scs-dot" />
            Launching soon
          </div>
          <button className="scs-btn" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  );
}

export default function Privacy() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState(0);
  const [openData, setOpenData] = useState(null);
  const [openCookie, setOpenCookie] = useState(null);
  const [openRights, setOpenRights] = useState(null);
  const [seenSections, setSeenSections] = useState(new Set([0]));
  const [socialModal, setSocialModal] = useState(null);
  const containerRef = useRef();
  const sectionRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    const observers = [];
    sectionRefs.forEach((ref, i) => {
      if (!ref.current) return;
      const obs = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            setActiveSection(i);
            setSeenSections(prev => { const n = new Set(prev); n.add(i); return n; });
          }
        }),
        { threshold: 0.25 }
      );
      obs.observe(ref.current);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, []);

  const goTo = (i) => {
    if (!sectionRefs[i]?.current) return;
    sectionRefs[i].current.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(i);
    setSeenSections(prev => { const n = new Set(prev); n.add(i); return n; });
  };

  const handleSocialClick = (platform) => setSocialModal(platform);
  const handleCloseSocialModal = () => setSocialModal(null);

  const dataItems = [
    { q: "Account information", a: "When you sign up, we collect your name and email address. If you use Google Sign-In, we receive your name and email from Google." },
    { q: "Device & technical data", a: "We log basic technical data like your browser type and IP address only to keep the platform secure." },
    { q: "Support messages", a: "Any messages you send through the contact form are stored so we can reply to you." },
  ];

  const cookieItems = [
    { q: "Essential cookies", a: "These are required for login sessions. They store your authentication token so you stay logged in. You cannot opt out without losing access to your account." },
    { q: "How to manage cookies", a: "You can clear all cookies through your browser settings at any time. Clearing essential cookies will log you out of Sharx." },
  ];

  const rightsItems = [
    { q: "Access your data", a: "You can request a copy of your personal data by emailing us at support@sharx.in." },
    { q: "Correct your data", a: "You can update your name directly in your profile. For other corrections, email us at support@sharx.in." },
    { q: "Delete your account", a: "To delete your account, email us at support@sharx.in and we will remove your data." },
    { q: "Children under 13", a: "Sharx is not intended for children under 13. If you believe a child has signed up, contact us at support@sharx.in." },
    { q: "Security", a: "We protect your data with HTTPS encryption, bcrypt password hashing, and JWT authentication tokens." },
    { q: "Changes to this policy", a: "We may update this policy from time to time. Last updated: Sept 2026." },
    { q: "Contact us", a: "Any privacy questions? Email us at support@sharx.in." },
  ];

  const quickCards = [
    { icon: <Database size={22} />, label: "Why we use your data", color: "#0ea5e9", i: 1 },
    { icon: <Cookie size={22} />, label: "How we use cookies", color: "#8b5cf6", i: 2 },
    { icon: <Fingerprint size={22} />, label: "Your privacy rights", color: "#f97316", i: 3 },
    { icon: <BookOpen size={22} />, label: "Our website rules", color: "#10b981", i: 3 },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Comfortaa:ital,wght@0,300..700;1,300..700&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        /* FIX: this was ".body { ... }" before — a class selector that
           matches nothing, since no element on this page has
           class="body". It needs to be the bare element selector
           "body" to actually reach the real <body> tag and set the
           page-wide font fallback. Comfortaa's real supported weight
           range is 300–700 (its variable axis doesn't go to 800/900 —
           font-weight requests above 700 render as browser-synthesized
           bold, which is normal, not a bug). */
        body {
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
        }

        .prv-root {
          height: 100vh;overflow-y: auto;overflow-x: hidden;
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          background: linear-gradient(135deg, #f5f7fa 0%, #e8edf2 100%);
          scroll-behavior: smooth;
        }
        .prv-root { scrollbar-width: thin; scrollbar-color: #CBD5E1 transparent; -webkit-font-smoothing: antialiased; }
        .prv-root::-webkit-scrollbar { width: 5px; }
        .prv-root::-webkit-scrollbar-track { background: transparent; }
        .prv-root::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 10px; }
        .prv-root::-webkit-scrollbar-thumb:hover { background: #94A3B8; }

        /* ── Crystals ── */
        .crystals-layer { position: fixed;inset: 0;pointer-events: none;z-index: 0;overflow: hidden; }
        .crystal { position: absolute; color: rgba(124, 58, 237, 0.12); }

        @keyframes floatLock {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-15px) rotate(5deg); }
          66% { transform: translateY(10px) rotate(-5deg); }
        }
        @keyframes floatShield {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(12px) rotate(-4deg); }
          66% { transform: translateY(-8px) rotate(6deg); }
        }

        .lock-crystal  { animation: floatLock   14s ease-in-out infinite; }
        .shield-crystal{ animation: floatShield  16s ease-in-out infinite; }
        .lock-1  { width: 55px; height: 65px; top: 15%; left: 5%; }
        .lock-2  { width: 40px; height: 48px; bottom: 20%; right: 8%; animation-delay: 3s; }
        .shield-1{ width: 65px; height: 75px; top: 30%; right: 6%; }
        .shield-2{ width: 50px; height: 58px; bottom: 35%; left: 7%; animation-delay: 4s; }

        @media (max-width: 768px) {
          .lock-1, .shield-1 { display: none; }
          .lock-2, .shield-2 { opacity: 0.5; }
        }

        /* ══════════════════════════════════════════════════════════════
           NAVBAR — real Apple-style Liquid Glass
           Layered like actual glass: a diagonal sheen gradient (light
           catching the surface at an angle) sits UNDER the tint as a
           second background layer — background layers always paint
           behind element content, so nothing needs extra z-index
           juggling. A bright 1px inset highlight along the top edge is
           the "rim light" a glass edge shows when lit from above; a
           soft inset shadow along the bottom gives the material a sense
           of thickness. The drop shadow is tinted navy instead of pure
           black so it reads as colored light bouncing off the page,
           not a generic UI shadow.
        ══════════════════════════════════════════════════════════════ */
        .nav-outer {
          display: flex;justify-content: center;
          position: fixed;top: 20px;left: 0;right: 0;
          z-index: 999;padding: 0 24px;
        }
        .nav-wrap {
          width: 100%;max-width: 1100px;
          height: 56px;
          padding: 0 28px;
          background:
            linear-gradient(120deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0.05) 100%),
            rgba(255,255,255,0.38);
          backdrop-filter: blur(28px) saturate(220%);
          -webkit-backdrop-filter: blur(28px) saturate(220%);
          border-radius: 80px;
          border: 1px solid rgba(255,255,255,0.55);
          box-shadow:
            0 12px 40px rgba(26, 46, 68, 0.10),
            0 1px 0 rgba(255,255,255,0.9) inset,
            0 -14px 26px rgba(26, 46, 68, 0.04) inset;
          transition: background 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1), border-color 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1), box-shadow 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1);
          display: flex;align-items: center;justify-content: space-between;gap: 24px;
        }
        .nav-wrap:hover {
          background:
            linear-gradient(120deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.22) 45%, rgba(255,255,255,0.08) 100%),
            rgba(255,255,255,0.5);
          border-color: rgba(255,255,255,0.75);
          box-shadow:
            0 16px 48px rgba(26, 46, 68, 0.13),
            0 1px 0 rgba(255,255,255,0.95) inset,
            0 -14px 28px rgba(26, 46, 68, 0.05) inset;
        }

        .nav-left { display: flex;align-items: center;gap: 6px; }

        .nav-logo {
          height: 40px;
          overflow: hidden;
          display: flex;align-items: center;
          flex-shrink: 0;
        }
        .nav-logo img {
          height: 90px;
          width: auto;
          object-fit: contain;
          display: block;
        }

        .nav-label {
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          font-size: 18px;font-weight: 800;
          color: #1a2e44;letter-spacing: -0.02em;
          user-select: none;
        }

        /* Nested inside the already-glass .nav-wrap — deliberately NOT
           given its own backdrop-filter. Stacking two blurred layers
           directly on top of each other (glass-on-glass) muddies the
           effect and costs extra render time for no visible gain; the
           parent's blur already does the work, this just needs a flat
           tint that reads clearly against it. */
        .nav-right { display: flex;align-items: center;gap: 8px; }
        .nav-btn {
          height: 36px;padding: 0 16px;border: none;border-radius: 999px;
          display: flex;align-items: center;gap: 6px;
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          color: #1a2e44;background: rgba(26,46,68,0.07);
          cursor: pointer;transition: background 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1), transform 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
        }
        .nav-btn:hover { background: rgba(26,46,68,0.14);transform: translateY(-1px); }

        @media (max-width: 768px) {
          .nav-outer { top: 16px; padding: 0 16px; }
          .nav-wrap { height: 48px; padding: 0 18px; }
          .nav-logo { height: 34px; }
          .nav-logo img { height: 75px; }
          .nav-label { font-size: 16px; }
          .nav-btn { height: 32px; padding: 0 12px; font-size: 11px; }
          .nav-left { gap: 4px; }
        }
        @media (max-width: 480px) {
          .nav-outer { top: 12px; padding: 0 12px; }
          .nav-wrap { height: 42px; padding: 0 14px; gap: 12px; }
          .nav-logo { height: 28px; }
          .nav-logo img { height: 62px; }
          .nav-label { font-size: 14px; }
          .nav-btn { height: 28px; padding: 0 10px; font-size: 10px; gap: 4px; }
          .nav-left { gap: 3px; }
        }

        /* ── Side Dots ── */
        .nav-dots {
          position: fixed;right: 20px;top: 50%;
          transform: translateY(-50%);z-index: 500;
          display: flex;flex-direction: column;gap: 10px;
        }
        .nav-dot { width: 8px;height: 8px;border-radius: 50%;background: rgba(26,46,68,0.25);cursor: pointer;transition: background 0.2s ease, transform 0.2s ease; }
        .nav-dot:hover { background: rgba(26,46,68,0.5); }
        .nav-dot.active { background: #1a2e44;transform: scale(1.6); }

        @media (max-width: 768px) { .nav-dots { right: 12px;gap: 8px; } .nav-dot { width: 6px;height: 6px; } }
        @media (max-width: 480px) { .nav-dots { display: none; } }

        /* ── Sections ── */
        .section { min-height: 100vh;width: 100%;position: relative;display: flex;align-items: center;justify-content: center;padding: 100px 0 80px; }
        .wrap { position: relative;z-index: 10;width: 100%;max-width: 1200px;margin: 0 auto;padding: 0 48px; }

        @media (max-width: 1024px) { .wrap { padding: 0 32px; } }
        @media (max-width: 768px)  { .section { padding: 80px 0 60px; } .wrap { padding: 0 24px; } }
        @media (max-width: 560px)  { .section { padding: 70px 0 50px; } .wrap { padding: 0 16px; } }

        /* ── Animations ── */
        @keyframes fadeUp   { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:none; } }

        /* ── Hero ── */
        .hero-inner { text-align: center;max-width: 800px;margin: 0 auto; }
        .hero-title, .hero-btn, .quick-grid, .two-col { opacity: 0; }
        .seen .hero-title  { animation: fadeUp  0.55s ease forwards 0.00s; }
        .seen .hero-btn    { animation: fadeUp  0.55s ease forwards 0.10s; }
        .seen .quick-grid  { animation: fadeUp  0.55s ease forwards 0.20s; }
        .seen .two-col     { animation: fadeUp  0.50s ease forwards 0.00s; }

        .hero-title {
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          font-size: clamp(32px, 6vw, 72px);font-weight: 800;color: #1a2e44;line-height: 1.1;margin-bottom: 40px;
        }
        .hero-btn {
          display: inline-flex;align-items: center;gap: 10px;
          padding: 12px 28px;background: #1a2e44;color: #fff;
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          font-size: 15px;font-weight: 600;
          border-radius: 50px;border: none;cursor: pointer;
          box-shadow: 0 6px 20px rgba(26,46,68,0.2);transition: all 0.3s ease;
        }
        .hero-btn:hover { transform: translateY(-3px);box-shadow: 0 12px 28px rgba(26,46,68,0.28); }
        @media (max-width: 480px) { .hero-btn { padding: 10px 20px;font-size: 13px;gap: 8px; } }

        /* ══════════════════════════════════════════════════════════════
           QUICK CARDS — Liquid Glass, same recipe as the navbar: a
           diagonal sheen layer, a bright top rim, a soft inset shadow
           for thickness, and a colored ambient drop shadow. Scales up
           on hover for the same "surface catching more light" feel.
        ══════════════════════════════════════════════════════════════ */
        .quick-grid { display: grid;grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));gap: 16px;margin-top: 60px; }
        .quick-card {
          background:
            linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.08) 100%),
            rgba(255,255,255,0.42);
          backdrop-filter: blur(20px) saturate(200%);
          -webkit-backdrop-filter: blur(20px) saturate(200%);
          border: 1px solid rgba(255,255,255,0.6);
          border-radius: 20px;
          padding: 24px 16px;text-align: center;cursor: pointer;
          box-shadow:
            0 6px 20px rgba(26, 46, 68, 0.06),
            0 1px 0 rgba(255,255,255,0.85) inset,
            0 -10px 18px rgba(26, 46, 68, 0.03) inset;
          transition: background 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1), transform 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1), box-shadow 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1);
        }
        .quick-card:hover {
          background:
            linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0.16) 100%),
            rgba(255,255,255,0.65);
          transform: translateY(-6px);
          box-shadow:
            0 20px 40px rgba(26, 46, 68, 0.12),
            0 1px 0 rgba(255,255,255,0.95) inset,
            0 -10px 18px rgba(26, 46, 68, 0.04) inset;
        }
        .quick-card-icon { width: 48px;height: 48px;border-radius: 16px;display: flex;align-items: center;justify-content: center;margin: 0 auto 14px;transition: transform 0.3s ease; }
        .quick-card:hover .quick-card-icon { transform: scale(1.08) rotate(-3deg); }
        .quick-card h3 { font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;font-size: 13px;font-weight: 700;color: #1a2e44;line-height: 1.4; }

        @media (max-width: 640px) {
          .quick-grid { gap: 12px;margin-top: 40px;grid-template-columns: repeat(2, 1fr); }
          .quick-card { padding: 18px 12px; }
          .quick-card-icon { width: 42px;height: 42px; }
          .quick-card h3 { font-size: 11px; }
        }
        @media (max-width: 380px) { .quick-grid { gap: 10px; } .quick-card { padding: 14px 10px; } }

        /* ── Two Column Layout ── */
        .two-col { display: grid;grid-template-columns: 280px 1fr;gap: 56px;align-items: start; }
        .col-sticky { position: sticky;top: 100px; }
        /* ══════════════════════════════════════════════════════════
           .section-tag — small pill label, given a LIGHT glass touch
           (subtle blur, thin bright border) rather than the full
           navbar/card treatment, since at this size a heavy sheen
           would look busy rather than premium.
        ══════════════════════════════════════════════════════════ */
        .section-tag {
          display: inline-flex;align-items: center;gap: 8px;padding: 5px 14px;
          background:
            linear-gradient(120deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.05) 100%),
            rgba(26,46,68,0.06);
          backdrop-filter: blur(6px) saturate(180%);
          -webkit-backdrop-filter: blur(6px) saturate(180%);
          border: 1px solid rgba(255,255,255,0.35);
          border-radius: 100px;font-size: 11px;font-weight: 700;color: #1a2e44;text-transform: uppercase;margin-bottom: 16px;
        }
        .col-num { font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;font-weight: 800;font-size: 70px;color: rgba(26,46,68,0.05);line-height: 0.9;margin-bottom: -8px; }
        .col-title { font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;font-size: clamp(24px, 4vw, 40px);font-weight: 800;color: #1a2e44;line-height: 1.15;margin-bottom: 14px; }
        .col-desc { font-size: 14px;color: rgba(26,46,68,0.6);line-height: 1.7;margin-bottom: 24px; }
        /* .back-top-btn — glass at rest, solid navy on hover/press.
           Apple's own Liquid Glass controls often firm up into a more
           solid tint the moment they're actively engaged; keeping that
           same at-rest-glass / active-solid split here. */
        .back-top-btn {
          display: inline-flex;align-items: center;gap: 8px;padding: 9px 24px;
          background: rgba(255,255,255,0.28);
          backdrop-filter: blur(10px) saturate(200%);
          -webkit-backdrop-filter: blur(10px) saturate(200%);
          border: 1.5px solid rgba(26,46,68,0.15);
          border-radius: 100px;
          font-family: var(--font-comfortaa), 'Comfortaa', sans-serif;
          font-size: 13px;font-weight: 600;color: #1a2e44;cursor: pointer;
          transition: background 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1), color 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1), border-color 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1), transform 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1), box-shadow 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
        }
        .back-top-btn:hover {
          background: #1a2e44;color: #fff;border-color: #1a2e44;
          backdrop-filter: none; -webkit-backdrop-filter: none;
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(26,46,68,0.25);
        }

        @media (max-width: 900px) {
          .two-col { grid-template-columns: 1fr;gap: 32px; }
          .col-sticky { position: static;text-align: center; }
          .col-num { font-size: 60px; }
          .col-title br { display: none; }
          .section-tag { margin: 0 auto 16px; }
        }
        @media (max-width: 480px) {
          .col-num { font-size: 45px; }
          .col-title { font-size: 26px; }
          .col-desc { font-size: 13px; }
          .back-top-btn { padding: 7px 18px;font-size: 12px; }
        }

        /* ══════════════════════════════════════════════════════════════
           ACCORDION — same Liquid Glass recipe as the cards above:
           diagonal sheen, bright top rim, colored ambient shadow. The
           "open" state gets the brightest, most opaque glass of the
           three states (rest / hover / open) so an expanded item reads
           as the one currently catching the most light — a small but
           real depth cue instead of a flat color-swap.
        ══════════════════════════════════════════════════════════════ */
        .acc {
          background:
            linear-gradient(120deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.06) 100%),
            rgba(255,255,255,0.4);
          backdrop-filter: blur(18px) saturate(200%);
          -webkit-backdrop-filter: blur(18px) saturate(200%);
          border: 1px solid rgba(255,255,255,0.55);
          border-radius: 40px;margin-bottom: 12px;cursor: pointer;
          box-shadow:
            0 4px 16px rgba(26, 46, 68, 0.05),
            0 1px 0 rgba(255,255,255,0.75) inset;
          transition: background 0.32s cubic-bezier(0.2, 0.9, 0.4, 1.1), box-shadow 0.32s cubic-bezier(0.2, 0.9, 0.4, 1.1);
          overflow: hidden;
        }
        .acc:hover {
          background:
            linear-gradient(120deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.1) 100%),
            rgba(255,255,255,0.55);
          box-shadow:
            0 10px 28px rgba(26, 46, 68, 0.08),
            0 1px 0 rgba(255,255,255,0.85) inset;
        }
        .acc.acc-open {
          background:
            linear-gradient(120deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0.22) 100%),
            rgba(255,255,255,0.82);
          box-shadow:
            0 14px 34px rgba(26, 46, 68, 0.10),
            0 1px 0 rgba(255,255,255,0.95) inset;
        }
        .acc-q { display: flex;align-items: center;justify-content: space-between;padding: 16px 20px;gap: 12px; }
        .acc-q span { font-size: clamp(13px, 4vw, 15px);font-weight: 600;color: #1a2e44;line-height: 1.4; }
        .acc-chevron { width: 28px;height: 28px;border-radius: 50%;display: flex;align-items: center;justify-content: center;background: rgba(26,46,68,0.08);color: #1a2e44;transition: transform 0.35s ease, background 0.25s;flex-shrink: 0; }
        .acc-chevron.flipped { transform: rotate(-180deg);background: #1a2e44;color: #fff; }
        .acc-body { height: 0;overflow: hidden;transition: height 0.38s ease; }
        .acc-a { padding: 13px 20px 18px;font-size: clamp(12px, 3.5vw, 14px);color: rgba(26,46,68,0.65);line-height: 1.65;border-top: 1px solid rgba(0,0,0,0.05); }

        @media (max-width: 480px) {
          .acc-q { padding: 12px 16px; }
          .acc-chevron { width: 24px;height: 24px; }
          .acc-chevron svg { width: 12px; }
          .acc-a { padding: 10px 16px 14px; }
        }

        /* ══════════════════════════════════════════════════════════════
   FOOTER — Poki-Style 3D Low-Poly Crystal Fold
   Matches Home.js's footer structure exactly (shark-tank hover animation,
   water wave, bubbles, droplets, splash rings, AND the top wavy
   "footer-crystal-top" banner) — recolored throughout from Home.js's
   ocean-blue (#0A6FBF / #6FC6F5 / #00C6FF etc.) to this page's own
   navy (#1a2e44) / purple (#7c3aed) palette, so the footer reads as
   part of THIS page rather than a blue patch dropped into a purple page.
   The footer body itself sits on flat opaque white, so it deliberately
   is NOT given the glass treatment above — blurring a flat white
   background produces no visible effect, so glass only applies to
   surfaces sitting over the colorful gradient + floating crystals.
══════════════════════════════════════════════════════════════ */
.site-footer {
  --sx-sky: #a78bfa;          /* light purple, was a light blue */
  --sx-deep: #1a2e44;         /* navy — matches Privacy page headings/nav */
  --sx-deep-rgb: 26, 46, 68;  /* rgb() triplet of --sx-deep, for rgba() use */
  --sx-accent: #7c3aed;       /* Privacy page's crystal purple, for glows */

  position: relative;
  margin-top: 140px;
  width: 100%;
}

.footer-crystal-top {
  position: relative;
  width: 100%;
  height: 90px;
  margin-bottom: -2px;
  overflow: hidden;
  z-index: 2;
  pointer-events: none;
}

.crystal-poly-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.footer-body {
  background: #FFFFFF;
  border-top: none;
  position: relative;
}

.footer-content { max-width: 1100px; margin: 0 auto; padding: 0 40px 48px; position: relative; z-index: 1; }
.footer-main { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 36px 0 32px; gap: 28px; text-align: center; }
.footer-logo { display: flex; align-items: center; justify-content: center; height: 34px; overflow: hidden; cursor: pointer; transition: transform .35s cubic-bezier(.2,.9,.4,1.1); }
.footer-logo img { height: 76px; width: auto; display: block; object-fit: contain; transition: filter .35s cubic-bezier(.2,.9,.4,1.1); }
.footer-logo:hover { transform: scale(1.05); }
.footer-logo:hover img { filter: drop-shadow(0 4px 10px rgba(124, 58, 237, 0.25)); }

.shark-tank { position: relative; display: flex; align-items: center; justify-content: center; height: 60px; overflow: visible; cursor: pointer; }
.shark-tank .footer-logo { position: relative; z-index: 4; }
.shark-reflection {
  position: absolute; top: 56%; left: 50%; transform: translateX(-50%) scaleY(-1);
  width: 50px; height: 30px; overflow: hidden; opacity: 0; z-index: 1;
  filter: blur(1px) brightness(.7); pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.5), transparent);
  mask-image: linear-gradient(to bottom, rgba(0,0,0,.5), transparent);
  transition: opacity .35s ease;
}
.shark-reflection img { height: 76px; width: auto; display: block; margin: 0 auto; }
.shark-tank:hover .shark-reflection { opacity: 1; }
.shark-tank:hover .shark-reflection img { animation: sharkSwim 1.1s ease-in-out infinite; }

.water-wrap {
  position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%);
  width: 110px; height: 24px; overflow: hidden; border-radius: 0 0 55px 55px;
  opacity: 0; transition: opacity .3s ease; z-index: 2; pointer-events: none;
}
.shark-tank:hover .water-wrap { opacity: 1; }
.wave-svg { position: absolute; top: 0; left: 0; width: 170%; height: 100%; }
.wave-back { fill: var(--sx-sky); opacity: .55; animation: waveScroll 5s linear infinite; }
.wave-front { fill: var(--sx-deep); opacity: .9; animation: waveScroll 3.2s linear infinite reverse; }
.foam-line { position: absolute; top: 1px; left: -10%; width: 120%; height: 3px; background: rgba(255,255,255,.8); border-radius: 100px; filter: blur(1.5px); animation: waveScroll 3.2s linear infinite reverse; }

.splash-rings { position: absolute; bottom: 18px; left: 50%; width: 0; height: 0; z-index: 3; pointer-events: none; }
.ring { position: absolute; top: 0; left: 0; width: 8px; height: 8px; margin: -4px; border: 1.5px solid rgba(167, 139, 250, .9); border-radius: 50%; transform: translate(-50%,-50%) scale(0); opacity: 0; }
.shark-tank:hover .ring { animation: ringPop .65s ease-out forwards; }
.shark-tank:hover .ring.r2 { animation-delay: .08s; }
.shark-tank:hover .ring.r3 { animation-delay: .16s; }

.droplets { position: absolute; bottom: 20px; left: 50%; width: 0; height: 0; z-index: 5; pointer-events: none; }
.drop { position: absolute; top: 0; left: 0; width: 3px; height: 3px; border-radius: 50%; background: #ddd6fe; opacity: 0; }
.shark-tank:hover .drop { animation: dropFly .5s ease-out forwards; }
.shark-tank:hover .drop.d1 { --dx: -13px; --dy: -15px; }
.shark-tank:hover .drop.d2 { --dx: -4px; --dy: -19px; animation-delay: .05s; }
.shark-tank:hover .drop.d3 { --dx: 5px; --dy: -18px; animation-delay: .1s; }
.shark-tank:hover .drop.d4 { --dx: 14px; --dy: -14px; animation-delay: .05s; }

.bubble { position: absolute; bottom: 10px; width: 4px; height: 4px; background: rgba(255,255,255,.85); border-radius: 50%; opacity: 0; z-index: 3; pointer-events: none; }
.bubble.b1 { left: 30% } .bubble.b2 { left: 44% } .bubble.b3 { left: 57% } .bubble.b4 { left: 70% }
.shark-tank:hover .bubble { animation: bubbleRise 2s ease-in infinite; }
.shark-tank:hover .bubble.b2 { animation-delay: .4s; }
.shark-tank:hover .bubble.b3 { animation-delay: .85s; }
.shark-tank:hover .bubble.b4 { animation-delay: 1.25s; }
.shark-tank:hover .footer-logo img { animation: sharkSwim 1.1s ease-in-out infinite; transform-origin: 50% 70%; }

.footer-socials { display: flex; gap: 6px; padding: 6px; border-radius: 100px; background: #FFFFFF; border: 1px solid rgba(226, 232, 240, 0.8); }
.social-icon {
  display: flex; align-items: center; justify-content: center; width: 40px; height: 40px;
  border-radius: 50%; background: transparent; cursor: pointer; border: none;
  transition: background .3s cubic-bezier(.2,.9,.4,1.1), transform .3s cubic-bezier(.2,.9,.4,1.1), box-shadow .3s cubic-bezier(.2,.9,.4,1.1);
}
.social-icon svg { width: 17px; height: 17px; fill: #1a2e44; transition: fill .3s cubic-bezier(.2,.9,.4,1.1); }
.social-icon:hover { background: #000000; transform: translateY(-4px) scale(1.12) rotate(5deg); box-shadow: 0 6px 16px rgba(var(--sx-deep-rgb), .35); }
.social-icon:hover svg { fill: #fff; }
.social-icon:nth-child(1) { animation: softBounce .5s ease .2s both; }
.social-icon:nth-child(2) { animation: softBounce .5s ease .3s both; }

.footer-links { display: flex; justify-content: center; gap: 60px; padding: 36px 0 0; flex-wrap: wrap; }
.footer-col { text-align: center; }
.footer-col-title { font-family: var(--font-comfortaa), 'Comfortaa', sans-serif; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 2px; color: #64748B; margin: 0 0 10px 0; }
.footer-col-links { display: flex; justify-content: center; align-items: center; gap: 24px; flex-wrap: wrap; }
.footer-link { display: inline-block; font-family: var(--font-comfortaa), 'Comfortaa', sans-serif; font-size: 13px; font-weight: 700; color: #475569; text-decoration: none; cursor: pointer; transition: color .2s ease; position: relative; }
.footer-link:hover { color: #0F172A; text-decoration: underline; }
.footer-bottom { padding-top: 28px; display: flex; align-items: center; justify-content: center; text-align: center; }
.footer-copyright { font-family: var(--font-comfortaa), 'Comfortaa', sans-serif; font-size: 12px; font-weight: 700; color: #64748B; letter-spacing: .3px; transition: color .2s ease; }
.footer-copyright:hover { color: #0F172A; }

@media (max-width: 768px) {
  .footer-crystal-top { height: 60px; }
}

@keyframes sharkSwim {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  25% { transform: translateX(-2px) rotate(-2deg); }
  75% { transform: translateX(2px) rotate(2deg); }
}
@keyframes waveScroll {
  from { transform: translateX(0); }
  to { transform: translateX(-41%); }
}
@keyframes ringPop {
  0% { transform: translate(-50%, -50%) scale(0); opacity: .8; }
  100% { transform: translate(-50%, -50%) scale(4); opacity: 0; }
}
@keyframes dropFly {
  0% { transform: translate(0, 0); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)); opacity: 0; }
}
@keyframes bubbleRise {
  0% { transform: translateY(0) scale(.6); opacity: 0; }
  15% { opacity: .9; }
  100% { transform: translateY(-42px) scale(1); opacity: 0; }
}
@keyframes softBounce {
  0% { transform: translateY(6px); opacity: 0; }
  60% { transform: translateY(-2px); opacity: 1; }
  100% { transform: translateY(0); opacity: 1; }
}
      `}</style>

      <div className="prv-root" ref={containerRef}>

        {/* Crystals */}
        <div className="crystals-layer">
          <svg className="crystal lock-crystal lock-1" viewBox="0 0 60 70" fill="none">
            <rect x="8" y="30" width="44" height="32" rx="6" stroke="#7c3aed" strokeWidth="2.5" fill="none"/>
            <path d="M18 30V20a12 12 0 0 1 24 0v10" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            <circle cx="30" cy="46" r="4" fill="#7c3aed" fillOpacity="0.3"/>
          </svg>
          <svg className="crystal lock-crystal lock-2" viewBox="0 0 60 70" fill="none">
            <rect x="8" y="30" width="44" height="32" rx="6" stroke="#7c3aed" strokeWidth="2.5" fill="none"/>
            <path d="M18 30V20a12 12 0 0 1 24 0v10" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            <circle cx="30" cy="46" r="4" fill="#7c3aed" fillOpacity="0.3"/>
          </svg>
          <svg className="crystal shield-crystal shield-1" viewBox="0 0 80 90" fill="none">
            <path d="M40 5L8 18v24c0 20 13.6 38.8 32 44 18.4-5.2 32-24 32-44V18L40 5z" stroke="#7c3aed" strokeWidth="2.5" fill="none"/>
          </svg>
          <svg className="crystal shield-crystal shield-2" viewBox="0 0 80 90" fill="none">
            <path d="M40 5L8 18v24c0 20 13.6 38.8 32 44 18.4-5.2 32-24 32-44V18L40 5z" stroke="#7c3aed" strokeWidth="2.5" fill="none"/>
          </svg>
        </div>

        {/* ── Navbar ── */}
        <div className="nav-outer">
          <div className="nav-wrap">
            <div className="nav-left">
              <div className="nav-logo" onClick={() => router.push("/")}>
                <img src="/sharx-logo-christmas.webp" alt="Sharx" />
              </div>
              <span className="nav-label">Privacy</span>
            </div>
            <div className="nav-right">
              <button className="nav-btn" onClick={() => router.back()}>
                <ArrowLeft size={12} strokeWidth={2.5} /> Back
              </button>
            </div>
          </div>
        </div>

        {/* Dots */}
        <div className="nav-dots">
          {[0,1,2,3].map(i => (
            <div key={i} className={`nav-dot ${activeSection === i ? "active" : ""}`} onClick={() => goTo(i)} />
          ))}
        </div>

        {/* SECTION 1 — Hero */}
        <div className={`section ${seenSections.has(0) ? "seen" : ""}`} ref={sectionRefs[0]}>
          <div className="wrap">
            <div className="hero-inner">
              <h1 className="hero-title">Your privacy<br />matters here.</h1>
              <button className="hero-btn" onClick={() => goTo(1)}>
                Let's roll! <ChevronDown size={16} />
              </button>
              <div className="quick-grid">
                {quickCards.map(({ icon, label, color, i }) => (
                  <div key={label} className="quick-card" onClick={() => goTo(i)}>
                    <div className="quick-card-icon" style={{ background: `${color}10`, color }}>{icon}</div>
                    <h3>{label}</h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2 — Data */}
        <div className={`section ${seenSections.has(1) ? "seen" : ""}`} ref={sectionRefs[1]}>
          <div className="wrap">
            <div className="two-col">
              <div className="col-sticky">
                <div className="col-num">01</div>
                <div className="section-tag"><Database size={12} /> Data we collect</div>
                <h2 className="col-title">Why we use<br />your data.</h2>
                <p className="col-desc">We collect only what's necessary to give you a secure, personalised gaming experience — nothing extra.</p>
              </div>
              <div>
                {dataItems.map((item, i) => (
                  <AccordionItem key={i} item={item} index={i} openIndex={openData} setOpen={setOpenData} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3 — Cookies */}
        <div className={`section ${seenSections.has(2) ? "seen" : ""}`} ref={sectionRefs[2]}>
          <div className="wrap">
            <div className="two-col">
              <div className="col-sticky">
                <div className="col-num">02</div>
                <div className="section-tag"><Cookie size={12} /> Cookies & localStorage</div>
                <h2 className="col-title">How we use<br />cookies.</h2>
                <p className="col-desc">Minimal tracking only. We use cookies for what the platform needs to work and improve — that's it.</p>
              </div>
              <div>
                {cookieItems.map((item, i) => (
                  <AccordionItem key={i} item={item} index={i} openIndex={openCookie} setOpen={setOpenCookie} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4 — Rights */}
        <div className={`section ${seenSections.has(3) ? "seen" : ""}`} ref={sectionRefs[3]}>
          <div className="wrap">
            <div className="two-col">
              <div className="col-sticky">
                <div className="col-num">03</div>
                <div className="section-tag"><Shield size={12} /> Your rights</div>
                <h2 className="col-title">Your privacy<br />rights.</h2>
                <p className="col-desc">You own your data completely. Here's what you can do with it and how we protect it.</p>
                <button className="back-top-btn" onClick={() => goTo(0)}>
                  <ArrowUp size={13} /> Back to top
                </button>
              </div>
              <div>
                {rightsItems.map((item, i) => (
                  <AccordionItem key={i} item={item} index={i} openIndex={openRights} setOpen={setOpenRights} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer className="site-footer">
          <div className="footer-crystal-top" aria-hidden="true">
            <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="crystal-poly-svg">
              {/* Deep background purple 3D facet — was #00C6FF */}
              <polygon points="0,45 320,5 560,60 1440,20 1440,90 0,90" fill="#7c3aed" opacity="0.75" />
              {/* Bright lavender accent fold — was #00E5FF */}
              <polygon points="320,5 560,60 420,90" fill="#a78bfa" opacity="0.6" />
              {/* Darker navy shadow facet on peak fold — was #0A6FBF */}
              <polygon points="0,65 320,5 420,90" fill="#1a2e44" opacity="0.25" />
              {/* Front main white 3D low-poly crystal shape — unchanged */}
              <polygon points="0,70 300,18 440,82 1440,25 1440,90 0,90" fill="#FFFFFF" />
              {/* Subtle white facet shade — unchanged */}
              <polygon points="300,18 440,82 300,82" fill="#F1F5F9" opacity="0.6" />
            </svg>
          </div>

          <div className="footer-body">
            <div className="footer-content">
              <div className="footer-main">

                <div className="shark-tank" onClick={() => router.push("/")}>
                  <div className="footer-logo">
                    <img src="/sharx-logo-christmas.webp" alt="Sharx" draggable={false} />
                  </div>
                  <div className="shark-reflection">
                    <img src="/sharx-logo-christmas.webp" alt="" draggable={false} />
                  </div>
                  <div className="water-wrap">
                    <svg className="wave-svg" viewBox="0 0 200 24" preserveAspectRatio="none">
                      <path className="wave-back" d="M0,12 Q25,2 50,12 T100,12 T150,12 T200,12 L200,24 L0,24 Z" />
                      <path className="wave-front" d="M0,16 Q25,8 50,16 T100,16 T150,16 T200,16 L200,24 L0,24 Z" />
                    </svg>
                    <div className="foam-line" />
                  </div>
                  <div className="splash-rings">
                    <div className="ring r1" />
                    <div className="ring r2" />
                    <div className="ring r3" />
                  </div>
                  <div className="droplets">
                    <div className="drop d1" />
                    <div className="drop d2" />
                    <div className="drop d3" />
                    <div className="drop d4" />
                  </div>
                  <div className="bubble b1" />
                  <div className="bubble b2" />
                  <div className="bubble b3" />
                  <div className="bubble b4" />
                </div>

                <div className="footer-socials">
                  <div className="social-icon" onClick={() => handleSocialClick("instagram")} title="Instagram">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                    </svg>
                  </div>
                  <div className="social-icon" onClick={() => handleSocialClick("youtube")} title="YouTube">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="footer-links">
                <div className="footer-col">
                  <p className="footer-col-title">Company</p>
                  <div className="footer-col-links">
                    <Link href="/inside" className="footer-link">About Us</Link>
                    <Link href="/hello" className="footer-link">Contact</Link>
                    <Link href="/trust" className="footer-link">Privacy Policy</Link>
                    <Link href="/terms" className="footer-link">
                      Terms of Service
                    </Link>
                  </div>
                </div>
              </div>

              <div className="footer-bottom">
                <span className="footer-copyright">© {new Date().getFullYear()} Sharx. All rights reserved.</span>
              </div>
            </div>
          </div>
        </footer>

        {socialModal && (
          <SocialComingSoonModal
            platform={socialModal}
            onClose={handleCloseSocialModal}
          />
        )}

      </div>
    </>
  );
}