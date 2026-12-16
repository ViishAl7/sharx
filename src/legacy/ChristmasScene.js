"use client";

// src/legacy/ChristmasScene.js — SHARX · Christmas Night
//
// One component, one requestAnimationFrame loop, two canvases:
//   1. SNOW   (fixed, full screen)  – depth layers, wind gusts, flutter, bokeh,
//                                     crystals, cursor + scroll interaction
//   2. LIGHTS (top of page)         – verlet-rope string lights with bulbs that
//                                     twinkle, plus hanging glass baubles (pendulums)
//
// Performance rules baked in:
//   • sprites are pre-rendered once (no gradients per frame)
//   • loop stops when tab is hidden or a game is open (body.modal-open)
//   • frame-time governor removes flakes automatically on slow devices
//   • lite devices / reduced-motion get a cheap or static version
//
// URL switches:  ?xmas=0 (off)  ?xmas=1 (force on)  ?lite=1 (test lite mode)

import React, { useEffect, useRef, useState } from "react";
import "./Christmas.css";

const TAU = Math.PI * 2;

/* true = only show Dec 1 – Jan 6. false = always on. */
const SEASON_ONLY = false;

/* ─────────── helpers ─────────── */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function xmasWanted() {
  try {
    const q = new URLSearchParams(window.location.search).get("xmas");
    if (q === "0") return false;
    if (q === "1") return true;
  } catch {}
  if (!SEASON_ONLY) return true;
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
}

/* same rule Home.js uses for html.lite (children's effects run first) */
function detectLite() {
  try {
    const n = navigator;
    const forced = new URLSearchParams(window.location.search).get("lite");
    const lowMem = typeof n.deviceMemory === "number" && n.deviceMemory <= 2;
    const lowCpu =
      typeof n.hardwareConcurrency === "number" && n.hardwareConcurrency <= 4;
    const saveData = Boolean(n.connection?.saveData);
    return forced === "1" || (forced !== "0" && (lowMem || lowCpu || saveData));
  } catch {
    return false;
  }
}

/* Smooth wind: slow base drift + gusts. Pure function of time, so snow and
   lights always feel the SAME wind. Roughly -0.4 … +1.8 */
function windAt(t) {
  const base =
    Math.sin(t * 0.13) * 0.55 +
    Math.sin(t * 0.31 + 1.3) * 0.3 +
    Math.sin(t * 0.77 + 0.4) * 0.12;
  const g = Math.max(0, Math.sin(t * 0.047 + 2.0));
  const gust = g * g * g * (0.9 + 0.5 * Math.sin(t * 1.9));
  return 0.28 + base * 0.55 + gust * 1.1;
}

/* ─────────── sprite factory ─────────── */
function sprite(w, h, sc, draw) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * sc));
  c.height = Math.max(1, Math.round(h * sc));
  const x = c.getContext("2d");
  x.scale(c.width / w, c.height / h);
  draw(x);
  return c;
}

/* ─────────── SNOW sprites ─────────── */
function buildSnowSprites() {
  const soft = sprite(64, 64, 1.5, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.3, "rgba(255,255,255,0.6)");
    g.addColorStop(0.65, "rgba(228,240,255,0.2)");
    g.addColorStop(1, "rgba(228,240,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });

  /* white core + faint cool rim so flakes stay visible on white panels */
  const crisp = sprite(64, 64, 1.5, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(255,255,255,0.97)");
    g.addColorStop(0.68, "rgba(214,230,252,0.8)");
    g.addColorStop(0.86, "rgba(160,190,232,0.28)");
    g.addColorStop(1, "rgba(160,190,232,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });

  const crystal = sprite(64, 64, 1.5, (x) => {
    x.translate(32, 32);
    x.lineCap = "round";
    const arms = (wid, col) => {
      x.strokeStyle = col;
      x.lineWidth = wid;
      for (let i = 0; i < 6; i += 1) {
        x.save();
        x.rotate((i * Math.PI) / 3);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(0, -27);
        for (const [p, l] of [
          [-11, 8],
          [-19, 5.5],
        ]) {
          x.moveTo(0, p);
          x.lineTo(-l * 0.8, p - l * 0.8);
          x.moveTo(0, p);
          x.lineTo(l * 0.8, p - l * 0.8);
        }
        x.stroke();
        x.restore();
      }
    };
    arms(5, "rgba(150,185,232,0.55)");
    arms(2.6, "rgba(255,255,255,1)");
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 7);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, 7, 0, TAU);
    x.fill();
  });

  return { soft, crisp, crystal };
}

/* ─────────── LIGHTS sprites ─────────── */
const BULB_COLORS = [
  [255, 59, 59], // red
  [255, 196, 64], // gold
  [54, 214, 112], // green
  [64, 146, 255], // blue
  [255, 128, 40], // orange
  [255, 98, 196], // pink
];

const BAUBLES = [
  { l: "#ffb3b3", m: "#d1233a", d: "#5e0a18" }, // ruby
  { l: "#fff3b8", m: "#e5b53b", d: "#6e4a0a" }, // gold
  { l: "#b4dcff", m: "#2f78d4", d: "#0f2f66" }, // sapphire
  { l: "#c9f5d6", m: "#27a35b", d: "#0b4a29" }, // emerald
  { l: "#f3f6fb", m: "#b9c4d3", d: "#566277" }, // silver
];

const BZ_SCALE = 0.62;
const GLOW = 74;

function makeBulb(c, lit, sc) {
  return sprite(18, 34, sc, (x) => {
    /* socket */
    const sg = x.createLinearGradient(5, 0, 13, 0);
    sg.addColorStop(0, "#06180f");
    sg.addColorStop(0.45, "#2f7a52");
    sg.addColorStop(1, "#06180f");
    x.fillStyle = sg;
    x.fillRect(5.6, 0, 6.8, 7.2);
    x.fillStyle = "rgba(0,0,0,0.35)";
    x.fillRect(5.6, 2.2, 6.8, 0.7);
    x.fillRect(5.6, 4.4, 6.8, 0.7);

    /* glass */
    const path = () => {
      x.beginPath();
      x.moveTo(6.2, 7.2);
      x.bezierCurveTo(3.6, 11.5, 2.4, 17, 5, 23);
      x.bezierCurveTo(6.4, 26.5, 7.6, 29.6, 9, 29.9);
      x.bezierCurveTo(10.4, 29.6, 11.6, 26.5, 13, 23);
      x.bezierCurveTo(15.6, 17, 14.4, 11.5, 11.8, 7.2);
      x.closePath();
    };
    const g = x.createRadialGradient(9, 18.5, 0.5, 9, 19, 13);
    if (lit) {
      g.addColorStop(0, rgb(mixc(c, [255, 255, 255], 0.78)));
      g.addColorStop(0.35, rgb(mixc(c, [255, 255, 255], 0.3)));
      g.addColorStop(0.75, rgb(c));
      g.addColorStop(1, rgb(mixc(c, [0, 0, 0], 0.35)));
    } else {
      g.addColorStop(0, rgb(mixc(c, [0, 0, 0], 0.42)));
      g.addColorStop(1, rgb(mixc(c, [0, 0, 0], 0.74)));
    }
    path();
    x.fillStyle = g;
    x.fill();
    x.lineWidth = 0.7;
    x.strokeStyle = lit ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.18)";
    x.stroke();

    /* metal collar */
    x.fillStyle = "#aeb9c4";
    x.fillRect(5.2, 6.4, 7.6, 1.5);

    /* specular + rim light */
    x.save();
    x.translate(6.6, 14);
    x.rotate(-0.18);
    x.fillStyle = `rgba(255,255,255,${lit ? 0.85 : 0.5})`;
    x.beginPath();
    x.ellipse(0, 0, 1.3, 3.6, 0, 0, TAU);
    x.fill();
    x.restore();
    x.fillStyle = `rgba(255,255,255,${lit ? 0.25 : 0.1})`;
    x.beginPath();
    x.ellipse(11.4, 23, 0.9, 2.4, 0.25, 0, TAU);
    x.fill();
  });
}

function buildBulbSprites(dpr) {
  return BULB_COLORS.map((c) => ({
    dim: makeBulb(c, false, dpr),
    lit: makeBulb(c, true, dpr),
  }));
}

function buildGlowSprites(dpr) {
  return BULB_COLORS.map((c) =>
    sprite(64, 64, dpr * 1.1, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, rgb(c, 0.8));
      g.addColorStop(0.2, rgb(c, 0.38));
      g.addColorStop(0.5, rgb(c, 0.1));
      g.addColorStop(1, rgb(c, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    })
  );
}

function buildBaubleSprites(dpr) {
  return BAUBLES.map((p) =>
    sprite(34, 36, dpr * BZ_SCALE, (x) => {
      /* hook loop + gold cap */
      x.strokeStyle = "#d7b95a";
      x.lineWidth = 1;
      x.beginPath();
      x.arc(17, 1.6, 1.8, 0, TAU);
      x.stroke();
      const cg = x.createLinearGradient(12, 0, 22, 0);
      cg.addColorStop(0, "#a8842a");
      cg.addColorStop(0.4, "#f6df8a");
      cg.addColorStop(1, "#8a6a1c");
      x.fillStyle = cg;
      x.fillRect(12.5, 2.6, 9, 4.4);

      /* ball */
      const g = x.createRadialGradient(12, 15, 1, 17.5, 21, 17);
      g.addColorStop(0, p.l);
      g.addColorStop(0.45, p.m);
      g.addColorStop(1, p.d);
      x.fillStyle = g;
      x.beginPath();
      x.arc(17, 21, 14.6, 0, TAU);
      x.fill();

      const rg = x.createRadialGradient(24, 28, 0, 24, 28, 10);
      rg.addColorStop(0, "rgba(255,255,255,0.28)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = rg;
      x.beginPath();
      x.arc(17, 21, 14.6, 0, TAU);
      x.fill();

      /* glitter band */
      x.save();
      x.beginPath();
      x.arc(17, 21, 14.6, 0, TAU);
      x.clip();
      x.strokeStyle = "rgba(255,255,255,0.22)";
      x.lineWidth = 2.2;
      x.beginPath();
      x.ellipse(17, 22, 16, 6, -0.25, 0, TAU);
      x.stroke();
      x.restore();

      /* window reflection + sparkle */
      x.save();
      x.translate(11.5, 14.5);
      x.rotate(-0.7);
      x.fillStyle = "rgba(255,255,255,0.92)";
      x.beginPath();
      x.ellipse(0, 0, 3.6, 2.1, 0, 0, TAU);
      x.fill();
      x.restore();
      x.fillStyle = "rgba(255,255,255,0.4)";
      x.beginPath();
      x.arc(21.5, 27.5, 1.2, 0, TAU);
      x.fill();
    })
  );
}

/* ─────────── bulb twinkle programs ─────────── */
const SLOT = 11;
const BLEND = 1.4;

function pattern(m, i, t) {
  switch (m) {
    case 0:
      return 0.8 + 0.2 * Math.sin(t * 1.9 + i * 1.7); // shimmer
    case 1: {
      const w = (Math.sin(t * 3.2 - i * 0.75) + 1) / 2; // chase
      return 0.28 + 0.72 * w * w;
    }
    case 2: {
      const s = Math.sin(t * 1.7); // alternate fade
      return 0.3 + 0.7 * (i & 1 ? 0.5 + 0.5 * s : 0.5 - 0.5 * s);
    }
    default: {
      const s = Math.max(0, Math.sin(t * 4.6 + i * i * 2.7)); // sparkle
      return 0.5 + 0.5 * s ** 6;
    }
  }
}

function bulbBright(i, t) {
  const slot = Math.floor(t / SLOT);
  const f = clamp((t - slot * SLOT - (SLOT - BLEND)) / BLEND, 0, 1);
  const a = pattern(slot % 4, i, t);
  return f > 0 ? a + (pattern((slot + 1) % 4, i, t) - a) * f : a;
}

/* ═══════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════ */
export default function ChristmasScene() {
  const snowRef = useRef(null);
  const lightsRef = useRef(null);
  const [on, setOn] = useState(false);

  /* decide on the client only (no hydration mismatch) + tag <html> */
  useEffect(() => {
    if (!xmasWanted()) return undefined;
    document.documentElement.classList.add("xmas");
    setOn(true);
    return () => {
      document.documentElement.classList.remove("xmas");
    };
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    const snowCanvas = snowRef.current;
    const lightCanvas = lightsRef.current;
    if (!snowCanvas || !lightCanvas) return undefined;

    const sctx = snowCanvas.getContext("2d");
    const lctx = lightCanvas.getContext("2d");
    if (!sctx || !lctx) return undefined;

    const reduce = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    );
    const lite = detectLite();
    const animated = !reduce;
    const snowOn = animated;
    const lightsAnimated = animated && !lite;

    const ldpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2);
    const sdpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);

    const snowSpr = buildSnowSprites();
    const bulbSpr = buildBulbSprites(ldpr);
    const glowSpr = buildGlowSprites(ldpr);
    const baubleSpr = buildBaubleSprites(ldpr);

    /* ───────── state ───────── */
    let snowW = 0;
    let snowH = 0;
    let lw = 0;
    let lh = 0;
    let quality = 1;
    let clock = 0;
    let last = 0;
    let acc = 0;
    let raf = 0;
    let running = false;
    let ema = 16;
    let slow = 0;
    let lastScroll = window.scrollY || 0;
    let lights = null;
    const flakes = [];
    const ptr = { x: -999, y: -999, vx: 0, vy: 0, speed: 0, t: 0 };

    /* ═══════════ SNOW ═══════════ */
    const makeFlake = (initial) => {
      const z = Math.pow(Math.random(), 1.35); // most flakes are far away
      const r = 0.9 + z * z * 4.3;
      const kind = lite
        ? z < 0.2
          ? 0
          : 1
        : z > 0.82
        ? 0 // bokeh (out of focus, close to camera)
        : z < 0.2
        ? 0 // far dust
        : r > 3 && Math.random() < 0.4
        ? 2 // crystal
        : 1;
      const vt = (24 + z * z * 118) * rand(0.88, 1.12);
      return {
        x: Math.random() * snowW,
        y: initial ? Math.random() * snowH : -20 - Math.random() * 40,
        z,
        r,
        kind,
        vx: 0,
        vy: vt,
        vt,
        phase: rand(0, TAU),
        freq: rand(0.7, 1.9) * (1.3 - z * 0.55),
        amp: rand(7, 20) * (0.5 + z),
        k: rand(1.1, 2.1),
        rot: rand(0, TAU),
        rotV: rand(-0.7, 0.7),
        a:
          kind === 0
            ? z > 0.5
              ? rand(0.28, 0.42)
              : rand(0.45, 0.65)
            : rand(0.72, 1),
      };
    };

    const trimFlakes = (target) => {
      while (flakes.length > target) {
        flakes.splice((Math.random() * flakes.length) | 0, 1);
      }
    };

    const sizeSnow = () => {
      const w = snowCanvas.clientWidth;
      const h = snowCanvas.clientHeight;
      if (!w || !h || (w === snowW && h === snowH)) return;
      snowW = w;
      snowH = h;
      snowCanvas.width = Math.round(w * sdpr);
      snowCanvas.height = Math.round(h * sdpr);
      sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      const target = Math.round(
        clamp(
          Math.round((w * h) / (lite ? 26000 : 9500)),
          lite ? 28 : 60,
          lite ? 56 : 230
        ) * quality
      );
      while (flakes.length < target) flakes.push(makeFlake(true));
      trimFlakes(target);
      flakes.sort((a, b) => a.z - b.z); // far → near
    };

    const stepSnow = (dt, t, sd) => {
      const wind = windAt(t) * (lite ? 38 : 56);
      const R = 130;
      const R2 = R * R;
      const pActive = ptr.speed > 20;
      const sp = Math.min(1, ptr.speed / 600);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += f.freq * dt;
        const c = Math.cos(f.phase);

        /* horizontal: drift toward wind + flutter. vertical: gravity relaxes
           to terminal velocity, slightly slower at the swing extremes */
        const tx = wind * (0.35 + f.z * 0.95) + c * f.amp;
        f.vx += (tx - f.vx) * (1 - Math.exp(-f.k * dt));
        const ty = f.vt * (0.88 + 0.12 * c * c);
        f.vy += (ty - f.vy) * (1 - Math.exp(-2 * dt));

        if (pActive) {
          const dx = f.x - ptr.x;
          const dy = f.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) + 0.01;
            const s = 1 - d / R;
            const k = s * s * (0.4 + f.z * 0.9) * dt * 9;
            f.vx += (ptr.vx * 0.45 + (dx / d) * 140 * sp) * k;
            f.vy += (ptr.vy * 0.3 + (dy / d) * 100 * sp) * k;
            if (f.vy < -300) f.vy = -300;
            else if (f.vy > 500) f.vy = 500;
            if (f.vx < -600) f.vx = -600;
            else if (f.vx > 600) f.vx = 600;
          }
        }

        f.x += f.vx * dt;
        f.y += f.vy * dt - sd * (0.08 + 0.5 * f.z); // scroll parallax
        f.rot += f.rotV * dt;

        if (f.y > snowH + 24) {
          f.y = -24 - Math.random() * 30;
          f.x = rand(-0.1, 1.1) * snowW;
          f.vx = 0;
        } else if (f.y < -90) {
          f.y = snowH + 20;
          f.x = Math.random() * snowW;
        }
        if (f.x > snowW + 40) f.x -= snowW + 80;
        else if (f.x < -40) f.x += snowW + 80;
      }
    };

    const drawSnow = () => {
      sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      sctx.clearRect(0, 0, snowW, snowH);
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        if (f.x < -30 || f.x > snowW + 30 || f.y < -30 || f.y > snowH + 30) {
          continue;
        }
        sctx.globalAlpha = f.a;
        if (f.kind === 2) {
          const d = f.r * 4.6;
          const cs = Math.cos(f.rot) * sdpr;
          const sn = Math.sin(f.rot) * sdpr;
          sctx.setTransform(cs, sn, -sn, cs, f.x * sdpr, f.y * sdpr);
          sctx.drawImage(snowSpr.crystal, -d / 2, -d / 2, d, d);
          sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
        } else if (f.kind === 1) {
          const d = f.r * 2.3;
          sctx.drawImage(snowSpr.crisp, f.x - d / 2, f.y - d / 2, d, d);
        } else {
          const d = f.r * (f.z > 0.5 ? 3.8 : 2.8);
          sctx.drawImage(snowSpr.soft, f.x - d / 2, f.y - d / 2, d, d);
        }
      }
      sctx.globalAlpha = 1;
    };

    /* ═══════════ LIGHTS ═══════════ */
    const H = 1 / 60;
    const H2 = H * H;
    const G = 1700;
    const DAMP = 0.986;
    const ITER = 8;

    const buildLights = () => {
      const mobile = lw < 620;
      const target = mobile ? 150 : lw < 1100 ? 215 : 250;
      const segs = Math.max(2, Math.round(lw / target));
      const span = lw / segs;
      const depth = span * 0.15;
      const n = Math.max(7, Math.round((span * 1.06) / 29) + 1);
      const swags = [];
      const bulbs = [];
      const baubles = [];
      let gi = 0;

      for (let s = 0; s < segs; s += 1) {
        const x0 = s * span;
        const y0 = 5 + (s % 2) * 1.5;
        const y1 = 5 + ((s + 1) % 2) * 1.5;
        const pts = [];
        let total = 0;
        for (let k = 0; k < n; k += 1) {
          const u = k / (n - 1);
          const x = x0 + span * u;
          const y = y0 + (y1 - y0) * u + depth * 4 * u * (1 - u);
          const kickV = k > 0 && k < n - 1 ? rand(-1.6, 1.6) : 0; // swing on load
          pts.push({
            x,
            y,
            px: x - kickV,
            py: y,
            pin: k === 0 || k === n - 1,
            seed: rand(0, TAU),
          });
          if (k > 0) total += Math.hypot(x - pts[k - 1].x, y - pts[k - 1].y);
        }
        const swag = { pts, rest: total / (n - 1) };
        swags.push(swag);

        const mid = Math.floor(n / 2);
        const hasBauble = !mobile || s % 2 === 1;
        if (hasBauble) {
          const a = pts[mid];
          const len = rand(15, 21);
          baubles.push({
            swag,
            idx: mid,
            len,
            x: a.x,
            y: a.y + len,
            px: a.x,
            py: a.y + len,
            pal: (s * 2) % BAUBLES.length,
            sc: rand(0.9, 1.05),
          });
        }
        for (let k = 1; k < n - 1; k += 1) {
          if (hasBauble && k === mid) continue;
          const g = gi;
          gi += 1;
          bulbs.push({
            swag,
            k,
            g,
            ci: g % BULB_COLORS.length,
            x: 0,
            y: 0,
            ang: 0,
            cx: 0,
            cy: 0,
            b: 1,
          });
        }
      }
      lights = { swags, bulbs, baubles };
    };

    const solve = () => {
      const { swags, baubles } = lights;
      for (let it = 0; it < ITER; it += 1) {
        for (let s = 0; s < swags.length; s += 1) {
          const { pts, rest } = swags[s];
          for (let k = 0; k < pts.length - 1; k += 1) {
            const a = pts[k];
            const b = pts[k + 1];
            const wa = a.pin ? 0 : 1;
            const wb = b.pin ? 0 : 1;
            const sum = wa + wb;
            if (!sum) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 1e-4;
            const c = (d - rest) / d / sum;
            a.x += dx * c * wa;
            a.y += dy * c * wa;
            b.x -= dx * c * wb;
            b.y -= dy * c * wb;
          }
        }
        /* bauble = rigid pendulum rod; the wire feels a bit of its weight */
        for (let i = 0; i < baubles.length; i += 1) {
          const bz = baubles[i];
          const a = bz.swag.pts[bz.idx];
          const dx = bz.x - a.x;
          const dy = bz.y - a.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1e-4;
          const c = (d - bz.len) / d;
          a.x += dx * c * 0.1;
          a.y += dy * c * 0.1;
          bz.x -= dx * c * 0.9;
          bz.y -= dy * c * 0.9;
        }
      }
    };

    const stepLights = (t) => {
      const w = windAt(t);
      const { swags, baubles } = lights;
      for (let s = 0; s < swags.length; s += 1) {
        const pts = swags[s].pts;
        for (let i = 1; i < pts.length - 1; i += 1) {
          const p = pts[i];
          const vx = (p.x - p.px) * DAMP;
          const vy = (p.y - p.py) * DAMP;
          p.px = p.x;
          p.py = p.y;
          const ax = (w * 130 + Math.sin(t * 1.6 + p.seed + i * 0.8) * 22) * H2;
          p.x += vx + ax;
          p.y += vy + G * H2;
        }
      }
      for (let i = 0; i < baubles.length; i += 1) {
        const bz = baubles[i];
        const vx = (bz.x - bz.px) * 0.992;
        const vy = (bz.y - bz.py) * 0.992;
        bz.px = bz.x;
        bz.py = bz.y;
        bz.x += vx + (w * 150 + Math.sin(t * 1.3 + bz.len) * 20) * H2;
        bz.y += vy + G * H2;
      }
      solve();
    };

    const applyPointer = (dt) => {
      if (ptr.speed < 20 || !lights) return;
      const r = lightCanvas.getBoundingClientRect();
      const px = ptr.x - r.left;
      const py = ptr.y - r.top;
      if (py < -80 || py > lh + 80) return;
      const R = 84;
      const R2 = R * R;
      const sp = Math.min(1, ptr.speed / 600);
      const push = (p) => {
        const dx = p.x - px;
        const dy = p.y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 >= R2) return;
        const d = Math.sqrt(d2) + 0.01;
        const s = 1 - d / R;
        const k = s * s * dt;
        p.x += (ptr.vx * 0.35 + (dx / d) * sp * 140) * k;
        p.y += (ptr.vy * 0.25 + (dy / d) * sp * 100) * k;
      };
      for (const sw of lights.swags) {
        for (let i = 1; i < sw.pts.length - 1; i += 1) push(sw.pts[i]);
      }
      for (const bz of lights.baubles) push(bz);
    };

    const drawLights = (t) => {
      if (!lights) return;
      const bs = lw < 620 ? 0.84 : 1;
      lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      lctx.globalAlpha = 1;
      lctx.globalCompositeOperation = "source-over";
      lctx.clearRect(0, 0, lw, lh);
      lctx.lineCap = "round";
      lctx.lineJoin = "round";

      /* wire */
      for (const sw of lights.swags) {
        const p = sw.pts;
        lctx.beginPath();
        lctx.moveTo(p[0].x, p[0].y);
        for (let i = 1; i < p.length - 1; i += 1) {
          const mx = (p[i].x + p[i + 1].x) / 2;
          const my = (p[i].y + p[i + 1].y) / 2;
          lctx.quadraticCurveTo(p[i].x, p[i].y, mx, my);
        }
        lctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
        lctx.strokeStyle = "#0a2517";
        lctx.lineWidth = 2.6;
        lctx.stroke();
        lctx.strokeStyle = "#2f8a5c";
        lctx.lineWidth = 1.15;
        lctx.stroke();
      }

      /* hooks */
      lctx.fillStyle = "#c3cdd8";
      lctx.strokeStyle = "#4a5666";
      lctx.lineWidth = 1;
      for (const sw of lights.swags) {
        const a = sw.pts[0];
        lctx.beginPath();
        lctx.arc(a.x, a.y, 2.2, 0, TAU);
        lctx.fill();
        lctx.stroke();
      }
      {
        const lastSw = lights.swags[lights.swags.length - 1];
        const e = lastSw.pts[lastSw.pts.length - 1];
        lctx.beginPath();
        lctx.arc(e.x, e.y, 2.2, 0, TAU);
        lctx.fill();
        lctx.stroke();
      }

      /* bulb placement: hang from the wire, mostly pulled down by gravity */
      for (const b of lights.bulbs) {
        const p = b.swag.pts;
        const a = p[b.k - 1];
        const c = p[b.k + 1];
        const q = p[b.k];
        let tx = c.x - a.x;
        let ty = c.y - a.y;
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl;
        ty /= tl;
        let nx = -ty;
        let ny = tx;
        if (ny < 0) {
          nx = -nx;
          ny = -ny;
        }
        let dx = nx * 0.35;
        let dy = ny * 0.35 + 0.65;
        const dl = Math.hypot(dx, dy) || 1;
        dx /= dl;
        dy /= dl;
        b.x = q.x;
        b.y = q.y;
        b.ang = Math.atan2(-dx, dy);
        b.cx = q.x + dx * 17 * bs;
        b.cy = q.y + dy * 17 * bs;
        b.b = bulbBright(b.g, t);
      }

      /* bauble strings */
      lctx.strokeStyle = "rgba(240,222,160,0.9)";
      lctx.lineWidth = 0.9;
      for (const bz of lights.baubles) {
        const a = bz.swag.pts[bz.idx];
        lctx.beginPath();
        lctx.moveTo(a.x, a.y);
        lctx.lineTo(bz.x, bz.y);
        lctx.stroke();
      }

      /* bulbs: dark glass underneath, lit glass on top (fades with brightness) */
      for (const b of lights.bulbs) {
        const sp = bulbSpr[b.ci];
        const cs = Math.cos(b.ang) * bs * ldpr;
        const sn = Math.sin(b.ang) * bs * ldpr;
        lctx.setTransform(cs, sn, -sn, cs, b.x * ldpr, b.y * ldpr);
        lctx.globalAlpha = 1;
        lctx.drawImage(sp.dim, -9, -1, 18, 34);
        lctx.globalAlpha = b.b;
        lctx.drawImage(sp.lit, -9, -1, 18, 34);
      }

      /* baubles */
      lctx.globalAlpha = 1;
      for (const bz of lights.baubles) {
        const a = bz.swag.pts[bz.idx];
        const ang = Math.atan2(-(bz.x - a.x), bz.y - a.y);
        const s = BZ_SCALE * bz.sc * bs;
        const cs = Math.cos(ang) * s * ldpr;
        const sn = Math.sin(ang) * s * ldpr;
        lctx.setTransform(cs, sn, -sn, cs, bz.x * ldpr, bz.y * ldpr);
        lctx.drawImage(baubleSpr[bz.pal], -17, 0, 34, 36);
      }

      /* glow (additive) */
      lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      lctx.globalCompositeOperation = "lighter";
      const gs = GLOW * bs;
      for (const b of lights.bulbs) {
        lctx.globalAlpha = Math.min(1, b.b * 0.9);
        lctx.drawImage(glowSpr[b.ci], b.cx - gs / 2, b.cy - gs / 2, gs, gs);
      }
      lctx.globalCompositeOperation = "source-over";
      lctx.globalAlpha = 1;
    };

    const sizeLights = () => {
      const w = lightCanvas.clientWidth;
      const h = lightCanvas.clientHeight;
      if (!w || !h || (Math.abs(w - lw) < 2 && h === lh)) return;
      lw = w;
      lh = h;
      lightCanvas.width = Math.round(w * ldpr);
      lightCanvas.height = Math.round(h * ldpr);
      buildLights();
      if (!lightsAnimated) {
        for (let i = 0; i < 220; i += 1) stepLights(0); // let it settle & sag
        drawLights(0);
      }
    };

    /* ═══════════ LOOP ═══════════ */
    const canRun = () =>
      !document.hidden && !document.body.classList.contains("modal-open");

    const frame = (now) => {
      raf = 0;
      if (!canRun()) {
        running = false;
        return;
      }
      let dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      if (dt > 0.1) dt = 1 / 60;
      dt = Math.min(dt, 0.05);
      clock += dt;

      /* quality governor: weak device → fewer flakes, automatically */
      ema += (dt * 1000 - ema) * 0.05;
      if (ema > 26 && flakes.length > 40) {
        slow += 1;
        if (slow > 40) {
          slow = 0;
          quality *= 0.8;
          trimFlakes(Math.max(36, Math.round(flakes.length * 0.8)));
        }
      } else if (slow > 0) {
        slow -= 1;
      }

      const sy = window.scrollY || 0;
      const sd = clamp(sy - lastScroll, -160, 160);
      lastScroll = sy;

      const dec = Math.exp(-dt * 4);
      ptr.vx *= dec;
      ptr.vy *= dec;
      ptr.speed *= dec;

      if (snowOn) {
        stepSnow(dt, clock, sd);
        drawSnow();
      }

      if (lightsAnimated && lights && sy < lh + 40) {
        acc += dt;
        let n = 0;
        while (acc >= H && n < 3) {
          stepLights(clock);
          acc -= H;
          n += 1;
        }
        if (acc > H * 3) acc = 0;
        applyPointer(dt);
        drawLights(clock);
      }

      raf = window.requestAnimationFrame(frame);
    };

    const kick = () => {
      if (running || !canRun()) return;
      if (!snowOn && !lightsAnimated) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(frame);
    };

    /* ═══════════ events ═══════════ */
    const onMove = (e) => {
      const now = e.timeStamp;
      const dt = Math.max(4, now - ptr.t) / 1000;
      if (ptr.t && dt < 0.15) {
        ptr.vx += ((e.clientX - ptr.x) / dt - ptr.vx) * 0.35;
        ptr.vy += ((e.clientY - ptr.y) / dt - ptr.vy) * 0.35;
        ptr.speed = Math.min(2500, Math.hypot(ptr.vx, ptr.vy));
      }
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.t = now;
    };
    const onLeave = () => {
      ptr.speed = 0;
      ptr.vx = 0;
      ptr.vy = 0;
      ptr.x = -999;
      ptr.y = -999;
    };

    const ro = new ResizeObserver(() => {
      sizeSnow();
      sizeLights();
    });
    ro.observe(snowCanvas);
    ro.observe(lightCanvas);
    sizeSnow();
    sizeLights();

    const mo = new MutationObserver(kick);
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", kick);
    if (animated) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    kick();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      running = false;
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [on]);

  if (!on) return null;

  return (
    <>
      <canvas ref={snowRef} className="xmas-snow" aria-hidden="true" />
      <div className="xmas-lights" aria-hidden="true">
        <canvas ref={lightsRef} />
      </div>
      <div className="xmas-frost" aria-hidden="true" />
    </>
  );
}