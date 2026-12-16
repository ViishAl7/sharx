"use client";

/* ════════════════════════════════════════════════════════════════════
   SHARX · ChristmasBG.js — poore Home page ka background, sab code se
   ────────────────────────────────────────────────────────────────────
   Ek fixed canvas, content ke PEECHE (z-index -1). Christmas ki raat:
     · Aasmaan: raat ka gradient, chaand + halo, taare (timtimaate),
       kabhi kabhi tootta taara
     · Door barfile pahaad (chaand ki roshni wali chotiyaan)
     · 3 parat pine jungle — har tree code se: patti-patti, daali pe
       jami barf, tana. Beech mein dhundh jo dheere bahti hai
     · Lakdi ka cabin: chhat pe barf, khidki mein aag ki tim-tim roshni,
       chimney se dhuaan (asli physics: garam hawa upar, hawa se tedha,
       phailta aur fade)
     · Paas ke bade tree hawa mein jhukte hain (spring physics), jhonke
       pe daaliyon se barf ke gucche girte hain (gravity)
     · Ek sajja hua tree: lights (3 pattern), baubles, chamakta sitara
     · Peeche ki barf (gehraai ke liye) — aage wali barf ChristmasFX
       content ke upar girati hai
     · Scroll pe scene bilkul sthir (asli khidki jaisa); desktop pe mouse
       se bahut halki gehraai
   Speed: saari parat ek baar pre-render; har frame mein sirf unhe
   khiskana + barf + dhuaan + lights. Tab chhupa / game khula → band.
   Lite / reduce-motion → ek static frame.
════════════════════════════════════════════════════════════════════ */

import React, { memo, useEffect, useRef } from "react";

/* ───────── helpers ───────── */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* seeded random → har baar same jungle (layout jump nahi) */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

/* ═════════════ REALISTIC PINE (fir) — ek baar draw ═════════════
   g: context, cx: center x, base: zameen y, h: height, w: chaudai
   o.palette: [andhera, beech, roshni], o.snow 0..1, o.detail 0..1,
   o.decor: sajja hua tree ke liye positions bharta hai               */
function drawPine(g, cx, base, h, w, o, R) {
  const [dark, mid, lite] = o.palette;
  const tiers = Math.round(9 + o.detail * 9);
  const top = base - h;
  const trunkH = h * 0.08;

  /* tana */
  if (o.detail > 0.3) {
    const tg = g.createLinearGradient(cx - w * 0.04, 0, cx + w * 0.04, 0);
    tg.addColorStop(0, "#1E120B");
    tg.addColorStop(0.4, "#4A3020");
    tg.addColorStop(1, "#140C07");
    g.fillStyle = tg;
    g.fillRect(cx - w * 0.035, base - trunkH * 1.6, w * 0.07, trunkH * 1.6);
  }

  for (let k = 0; k < tiers; k++) {
    const t = (k + 1) / tiers; // 0 = upar, 1 = neeche
    const ty = top + h * 0.9 * Math.pow(k / tiers, 0.92);
    const th = (h * 0.9) / tiers * 2.1;
    const half = (w / 2) * (0.1 + 0.9 * Math.pow(t, 0.85)) * (0.9 + R() * 0.2);
    const tipY = ty + th;
    const lean = (R() - 0.5) * half * 0.08;

    /* tier shape: jhuki hui daaliyan, daantedaar neeche ka kinara */
    g.beginPath();
    g.moveTo(cx + lean * 0.2, ty);
    g.quadraticCurveTo(cx - half * 0.55, ty + th * 0.45, cx - half + lean, tipY + th * 0.08);
    const teeth = Math.max(4, Math.round(half / 7));
    for (let i = 1; i < teeth; i++) {
      const f = i / teeth;
      const x = cx - half + lean + f * half * 2;
      const sag = Math.sin(f * Math.PI) * th * 0.12;
      const y = tipY - sag + (i % 2 ? th * (0.1 + R() * 0.12) : -th * 0.04);
      g.lineTo(x, y);
    }
    g.lineTo(cx + half + lean, tipY + th * 0.08);
    g.quadraticCurveTo(cx + half * 0.55, ty + th * 0.45, cx + lean * 0.2, ty);
    g.closePath();

    const fg = g.createLinearGradient(cx - half, ty, cx + half, tipY);
    fg.addColorStop(0, lite);
    fg.addColorStop(0.45, mid);
    fg.addColorStop(1, dark);
    g.fillStyle = fg;
    g.fill();

    /* needles (patti-patti) */
    if (o.detail > 0.25) {
      const n = Math.round(half * th * 0.07 * o.detail);
      g.lineWidth = Math.max(0.6, h / 420);
      g.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const fx = R() * 2 - 1;
        const fy = R();
        const x = cx + fx * half * (0.25 + fy * 0.75);
        const y = ty + th * (0.15 + fy * 0.85) - Math.abs(fx) * th * 0.1;
        const len = (2 + R() * 4) * (h / 260);
        const ang = Math.PI / 2 + (fx > 0 ? -0.9 : 0.9) * (0.4 + R() * 0.5);
        const shade = R();
        g.strokeStyle = shade < 0.45 ? dark : shade < 0.85 ? mid : lite;
        g.globalAlpha = 0.5 + R() * 0.5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (fx > 0 ? 1 : -1) * Math.abs(Math.cos(ang)) * len, y + Math.sin(ang) * len);
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    /* jami hui barf — daali ke upar wale hisse pe, gucche (clumps) */
    if (o.snow > 0) {
      /* sirf daali ki upar wali dhalaan pe patli, gucchedaar parat */
      const sh = th * (0.1 + o.snow * 0.14);
      const slopeY = (f) => {
        const d = Math.abs(f * 2 - 1);
        return ty + th * 0.04 + (d < 0.5 ? d * d * 2 : 0.5 + (d - 0.5) * 1.6) * th * 0.62;
      };
      const xs = (f) => cx - half * 0.92 + lean + f * half * 1.84;
      const bumps = Math.max(4, Math.round(half / 8));
      g.beginPath();
      g.moveTo(xs(0), slopeY(0) - 1);
      for (let i = 1; i <= bumps; i++) {
        const f = i / bumps;
        g.lineTo(xs(f), slopeY(f) - 1.5);
      }
      for (let i = bumps; i >= 0; i--) {
        const f = i / bumps;
        const edge = Math.abs(f * 2 - 1) > 0.88 ? 0.35 : 1;
        const y = slopeY(f) + sh * edge * (0.45 + R() * 0.9);
        const fPrev = (i + 0.5) / bumps;
        g.quadraticCurveTo(xs(fPrev), slopeY(fPrev) + sh * edge * 1.35, xs(f), y);
      }
      g.closePath();
      const sg = g.createLinearGradient(0, ty, 0, tipY);
      sg.addColorStop(0, "#FFFFFF");
      sg.addColorStop(0.6, "#E9F1FB");
      sg.addColorStop(1, "#B9CBE3");
      g.fillStyle = sg;
      g.globalAlpha = o.snowAlpha ?? 0.95;
      g.fill();
      g.globalAlpha = 1;

      /* chaand ki taraf (upar-baayein) chamak */
      if (o.detail > 0.5) {
        g.fillStyle = "rgba(255,255,255,0.9)";
        const dots = Math.round(half / 6);
        for (let i = 0; i < dots; i++) {
          const f = R();
          const x = xs(0.5 - f * 0.46);
          const y = slopeY(0.5 - f * 0.46) + R() * 2;
          g.beginPath();
          g.arc(x, y, (0.8 + R() * 1.6) * (h / 300), 0, TAU);
          g.fill();
        }
      }
    }

    /* sajja hua tree: lights + baubles ki jagah record karo */
    if (o.decor && k > 0) {
      const count = Math.round(2 + t * 5);
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count;
        const x = cx - half * 0.82 + f * half * 1.64;
        const y = tipY - Math.sin(f * Math.PI) * th * 0.35 + th * 0.02;
        if (R() < 0.72) o.decor.lights.push({ x, y, c: (i + k) % 5, ph: R() * TAU, sp: 0.8 + R() * 1.6 });
        else o.decor.balls.push({ x, y: y + 3, c: (i * 3 + k) % 4, r: 2.4 + R() * 2 });
      }
    }
  }

  /* baubles pre-render (static) */
  if (o.decor) {
    const BC = [
      ["#FF6B6B", "#B3121B"],
      ["#FFE08A", "#A8740C"],
      ["#7FD8A8", "#0F6B3C"],
      ["#9CC6FF", "#1F4FA0"],
    ];
    const s = h / 300;
    for (const b of o.decor.balls) {
      const r = b.r * s;
      const bg = g.createRadialGradient(b.x - r * 0.35, b.y - r * 0.35, r * 0.1, b.x, b.y, r);
      bg.addColorStop(0, "#FFFFFF");
      bg.addColorStop(0.25, BC[b.c][0]);
      bg.addColorStop(1, BC[b.c][1]);
      g.fillStyle = bg;
      g.beginPath();
      g.arc(b.x, b.y, r, 0, TAU);
      g.fill();
    }
  }
}

/* Layer palettes: door wale dhundh mein neele, paas wale gehre hare */
const PAL_FAR = ["#22324C", "#2C3E5C", "#3A5070"];
const PAL_MID = ["#0F2A24", "#1C4034", "#2F5E4B"];
const PAL_NEAR = ["#06150F", "#123526", "#2B5A43"];

const LIGHT_RGB = ["255,90,80", "255,205,90", "120,230,150", "120,180,255", "255,150,220"];

function glowSprite(rgb, r) {
  const c = makeCanvas(r * 2, r * 2);
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, `rgba(${rgb},1)`);
  grd.addColorStop(0.2, `rgba(${rgb},0.6)`);
  grd.addColorStop(0.5, `rgba(${rgb},0.15)`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
}


function softDot(r, rgb = "255,255,255") {
  const c = makeCanvas(r * 2 + 2, r * 2 + 2);
  const g = c.getContext("2d");
  const m = r + 1;
  const grd = g.createRadialGradient(m, m, 0, m, m, r);
  grd.addColorStop(0, `rgba(${rgb},1)`);
  grd.addColorStop(0.45, `rgba(${rgb},0.85)`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.beginPath();
  g.arc(m, m, r, 0, TAU);
  g.fill();
  return c;
}

/* ───────── lakdi ka cabin ───────── */
function drawCabin(g, x, base, s) {
  const w = 120 * s;
  const h = 62 * s;
  const roofH = 46 * s;
  const left = x - w / 2;
  const top = base - h;
  /* chimney (chhat ke peeche) */
  const chX = left + w * 0.7;
  g.fillStyle = "#3A2A22";
  g.fillRect(chX, top - roofH * 0.95, 13 * s, roofH * 0.9);
  g.fillStyle = "#4C372C";
  g.fillRect(chX - 2 * s, top - roofH * 0.98, 17 * s, 5 * s);
  g.fillStyle = "#F2F6FC";
  g.fillRect(chX - 2 * s, top - roofH * 1.02, 17 * s, 3 * s);
  /* deewar: lakdi ke lathe */
  const wg = g.createLinearGradient(left, 0, left + w, 0);
  wg.addColorStop(0, "#3B2617");
  wg.addColorStop(0.5, "#4A311E");
  wg.addColorStop(1, "#2C1C11");
  g.fillStyle = wg;
  g.fillRect(left, top, w, h);
  g.strokeStyle = "rgba(20,12,6,0.65)";
  g.lineWidth = Math.max(1, s);
  for (let y = top + 7 * s; y < base; y += 7 * s) {
    g.beginPath();
    g.moveTo(left, y);
    g.lineTo(left + w, y);
    g.stroke();
  }
  /* lathon ke sire (kone pe) */
  g.fillStyle = "#6A4A31";
  for (let y = top + 3.5 * s; y < base; y += 7 * s) {
    g.beginPath();
    g.arc(left + 1.5 * s, y, 3.2 * s, 0, TAU);
    g.arc(left + w - 1.5 * s, y, 3.2 * s, 0, TAU);
    g.fill();
  }
  /* darwaza */
  g.fillStyle = "#24160C";
  g.fillRect(left + w * 0.14, base - h * 0.72, w * 0.17, h * 0.72);
  g.fillStyle = "#C9A15E";
  g.beginPath();
  g.arc(left + w * 0.28, base - h * 0.36, 1.4 * s, 0, TAU);
  g.fill();
  /* khidkiyaan (andar ki roshni — tim-tim per-frame glow alag) */
  const wins = [
    [left + w * 0.44, top + h * 0.28, w * 0.16, h * 0.34],
    [left + w * 0.7, top + h * 0.28, w * 0.16, h * 0.34],
  ];
  for (const [wx, wy, ww, wh] of wins) {
    const lg = g.createLinearGradient(0, wy, 0, wy + wh);
    lg.addColorStop(0, "#FFD27A");
    lg.addColorStop(1, "#F29A3A");
    g.fillStyle = lg;
    g.fillRect(wx, wy, ww, wh);
    g.strokeStyle = "#2A1A0E";
    g.lineWidth = 2 * s;
    g.strokeRect(wx, wy, ww, wh);
    g.beginPath();
    g.moveTo(wx + ww / 2, wy);
    g.lineTo(wx + ww / 2, wy + wh);
    g.moveTo(wx, wy + wh / 2);
    g.lineTo(wx + ww, wy + wh / 2);
    g.stroke();
    /* khidki ke neeche barf */
    g.fillStyle = "#EEF4FC";
    g.fillRect(wx - 2 * s, wy + wh, ww + 4 * s, 3 * s);
  }
  /* chhat */
  g.beginPath();
  g.moveTo(left - 10 * s, top + 2 * s);
  g.lineTo(x, top - roofH);
  g.lineTo(left + w + 10 * s, top + 2 * s);
  g.closePath();
  g.fillStyle = "#2A1B12";
  g.fill();
  /* chhat pe moti barf (kinaare se latakti) */
  g.beginPath();
  g.moveTo(left - 13 * s, top + 1 * s);
  g.lineTo(x, top - roofH - 5 * s);
  g.lineTo(left + w + 13 * s, top + 1 * s);
  for (let i = 0; i <= 14; i++) {
    const fx = left + w + 13 * s - (i / 14) * (w + 26 * s);
    const drip = i % 3 === 1 ? 6 * s : 2.5 * s;
    g.lineTo(fx, top + 1 * s + drip);
  }
  g.closePath();
  const rg = g.createLinearGradient(x - w * 0.4, top - roofH, x + w * 0.4, top);
  rg.addColorStop(0, "#FFFFFF");
  rg.addColorStop(0.6, "#E6EEF9");
  rg.addColorStop(1, "#B8C9E2");
  g.fillStyle = rg;
  g.fill();
  /* barf ke kaante (icicles) */
  g.fillStyle = "rgba(220,235,255,0.85)";
  for (let i = 0; i < 12; i++) {
    const fx = left - 6 * s + (i / 11) * (w + 12 * s);
    const len = (3 + ((i * 7) % 5) * 1.6) * s;
    g.beginPath();
    g.moveTo(fx - 1.3 * s, top + 3 * s);
    g.lineTo(fx + 1.3 * s, top + 3 * s);
    g.lineTo(fx, top + 3 * s + len);
    g.closePath();
    g.fill();
  }
  return {
    windows: wins.map(([wx, wy, ww, wh]) => ({ x: wx + ww / 2, y: wy + wh / 2, w: ww, h: wh })),
    chimney: { x: chX + 6.5 * s, y: top - roofH * 1.02 },
    roofLights: { x0: left - 8 * s, x1: left + w + 8 * s, y: top + 5 * s },
  };
}

/* ═════════════ ENGINE ═════════════ */
function startBG(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return () => {};
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const lite = document.documentElement.classList.contains("lite");
  const still = reduced || lite;
  const finePointer = window.matchMedia?.("(pointer: fine)")?.matches;

  const SCROLL_PAD = 110; // scroll parallax ke liye extra zameen
  const MOUSE_PAD = finePointer ? 14 : 0;

  let W = 0;
  let H = 0;
  let DPR = 1;
  let mobile = false;
  let L = {}; // pre-rendered layers
  let trees = [];
  let hero = null;
  let cabin = null;
  let stars = [];
  let flakes = [];
  const smoke = [];
  const clumps = [];
  let shoot = null;
  let shootT = 6;
  let fogStrip = null;
  let aurora = [];
  let lamp = null;
  let moonPos = null;
  let lake = null;
  let glints = [];

  const SPR = {
    glow: LIGHT_RGB.map((c) => glowSprite(c, 22)),
    ice: glowSprite("235,245,255", 14),
    star: glowSprite("255,236,170", 40),
    warm: glowSprite("255,176,80", 60),
    flake: [softDot(2), softDot(3), softDot(5)],
    smoke: softDot(24, "200,208,222"),
  };

  const layerCanvas = (pad) => {
    const c = makeCanvas((W + MOUSE_PAD * 2) * DPR, (H + pad) * DPR);
    const g = c.getContext("2d");
    g.scale(DPR, DPR);
    g.translate(MOUSE_PAD, 0);
    return [c, g];
  };

  const build = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    mobile = W < 760;
    DPR = Math.min(window.devicePixelRatio || 1, lite || mobile ? 1 : 1.5);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const R = rng(20261224);
    const Hx = H + SCROLL_PAD; // layers ki zameen neeche tak
    const ground = (f) => H * f;

    /* ── SKY (sabse peeche, lagbhag sthir) ── */
    {
      const [c, g] = layerCanvas(SCROLL_PAD);
      const sky = g.createLinearGradient(0, 0, 0, Hx);
      sky.addColorStop(0, "#050A17");
      sky.addColorStop(0.35, "#0B1630");
      sky.addColorStop(0.62, "#16284A");
      sky.addColorStop(0.8, "#233A60");
      sky.addColorStop(1, "#2E4670");
      g.fillStyle = sky;
      g.fillRect(-MOUSE_PAD, 0, W + MOUSE_PAD * 2, Hx);
      /* aakashganga ki halki patti */
      g.save();
      g.translate(W * 0.5, H * 0.25);
      g.rotate(-0.35);
      const mw = g.createLinearGradient(0, -H * 0.12, 0, H * 0.12);
      mw.addColorStop(0, "rgba(150,170,220,0)");
      mw.addColorStop(0.5, "rgba(150,170,220,0.07)");
      mw.addColorStop(1, "rgba(150,170,220,0)");
      g.fillStyle = mw;
      g.fillRect(-W, -H * 0.12, W * 2, H * 0.24);
      /* aakashganga: hazaaron baarik taare + halke rangeen baadal */
      const mwN = Math.round((W * H) / (mobile ? 900 : 500));
      for (let i = 0; i < mwN; i++) {
        const x = (R() - 0.5) * W * 2;
        const y = (R() + R() + R() - 1.5) * H * 0.07;
        g.fillStyle = `rgba(225,232,255,${0.08 + R() * 0.32})`;
        g.fillRect(x, y, 0.8, 0.8);
      }
      for (let i = 0; i < 26; i++) {
        const x = (R() - 0.5) * W * 1.8;
        const y = (R() - 0.5) * H * 0.1;
        const r = H * (0.03 + R() * 0.07);
        const cols = ["150,140,230", "120,170,235", "210,150,200", "140,200,230"];
        const cg = g.createRadialGradient(x, y, 0, x, y, r);
        cg.addColorStop(0, `rgba(${cols[i % 4]},0.05)`);
        cg.addColorStop(1, `rgba(${cols[i % 4]},0)`);
        g.fillStyle = cg;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.restore();
      /* kshitij pe halki baingani-firozi roshni (aurora ka asar) */
      const hz = g.createLinearGradient(0, H * 0.42, 0, H * 0.78);
      hz.addColorStop(0, "rgba(120,90,190,0)");
      hz.addColorStop(0.55, "rgba(110,120,210,0.12)");
      hz.addColorStop(1, "rgba(90,190,200,0.1)");
      g.fillStyle = hz;
      g.fillRect(-MOUSE_PAD, H * 0.42, W + MOUSE_PAD * 2, H * 0.36);
      /* taare */
      stars = [];
      const n = Math.round((W * H) / (mobile ? 2600 : 2000));
      for (let i = 0; i < n; i++) {
        const x = R() * W;
        const y = Math.pow(R(), 1.4) * H * 0.62;
        const s = R();
        g.fillStyle = `rgba(${s > 0.9 ? "255,240,215" : "235,242,255"},${0.18 + s * 0.6})`;
        g.beginPath();
        g.arc(x, y, 0.35 + s * 0.95, 0, TAU);
        g.fill();
        if (s > 0.88) stars.push({ x, y, ph: R() * TAU, sp: 0.5 + R() * 1.6, r: 1 + s });
      }
      /* chaand */
      const mx = W * (mobile ? 0.78 : 0.86);
      const my = H * (mobile ? 0.11 : 0.15);
      const mr = Math.max(20, Math.min(W, H) * 0.056);
      moonPos = { x: mx, y: my, r: mr };
      const halo = g.createRadialGradient(mx, my, mr, mx, my, mr * 9);
      halo.addColorStop(0, "rgba(210,225,255,0.28)");
      halo.addColorStop(0.4, "rgba(210,225,255,0.08)");
      halo.addColorStop(1, "rgba(210,225,255,0)");
      g.fillStyle = halo;
      g.fillRect(mx - mr * 9, my - mr * 9, mr * 18, mr * 18);
      /* 22° halo — sardi ki raat mein chaand ke chaaron taraf barf-kanon ka gola */
      const ring = g.createRadialGradient(mx, my, mr * 5.4, mx, my, mr * 6.6);
      ring.addColorStop(0, "rgba(255,200,170,0)");
      ring.addColorStop(0.42, "rgba(255,215,190,0.04)");
      ring.addColorStop(0.55, "rgba(220,235,255,0.06)");
      ring.addColorStop(0.7, "rgba(170,200,255,0.03)");
      ring.addColorStop(1, "rgba(170,200,255,0)");
      g.fillStyle = ring;
      g.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
      const moon = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
      moon.addColorStop(0, "#FFFEF6");
      moon.addColorStop(0.7, "#F0EDDF");
      moon.addColorStop(1, "#D6D3C4");
      g.fillStyle = moon;
      g.beginPath();
      g.arc(mx, my, mr, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(165,160,145,0.24)";
      [[-0.3, -0.1, 0.24], [0.25, 0.22, 0.17], [0.05, -0.4, 0.11], [0.34, -0.22, 0.09], [-0.1, 0.4, 0.08]].forEach(([dx, dy, rr]) => {
        g.beginPath();
        g.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, TAU);
        g.fill();
      });
      L.sky = { c, depth: 0.015, pad: SCROLL_PAD };
    }

    /* ── AURORA (northern lights) — 2 parde, dheere saans lete hain ── */
    aurora = [];
    for (const [cols, y0f, ph] of [[["90,255,180", "60,200,255"], 0.1, 0.4], [["150,120,255", "90,255,200"], 0.16, 2.1]]) {
      const aw = W + 200;
      const ah = H * 0.42;
      const c = makeCanvas(aw * (DPR > 1 ? 1 : 1), ah);
      const g = c.getContext("2d");
      g.globalCompositeOperation = "lighter";
      for (let x = 0; x < aw; x += 2) {
        const y0 = ah * 0.18 + Math.sin(x * 0.0042 + ph) * ah * 0.12 + Math.sin(x * 0.011 + ph * 3) * ah * 0.04;
        const len = ah * (0.28 + 0.22 * (0.5 + 0.5 * Math.sin(x * 0.007 + ph * 2)));
        const a = 0.08 + 0.13 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.019 + ph), 2) + 0.05 * Math.pow(R(), 3);
        const fade = Math.min(1, x / 200, (aw - x) / 200);
        const lg = g.createLinearGradient(0, y0, 0, y0 + len);
        lg.addColorStop(0, `rgba(${cols[1]},0)`);
        lg.addColorStop(0.15, `rgba(${cols[0]},${a * fade})`);
        lg.addColorStop(1, `rgba(${cols[0]},0)`);
        g.strokeStyle = lg;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x, y0);
        g.lineTo(x, y0 + len);
        g.stroke();
      }
      aurora.push({ c, y: H * y0f, w: aw, h: ah, ph });
    }

    /* ── DOOR KE PAHAAD ── */
    {
      const [c, g] = layerCanvas(SCROLL_PAD);
      const peaks = [];
      const base = ground(0.68);
      g.beginPath();
      g.moveTo(-MOUSE_PAD, Hx);
      let x = -MOUSE_PAD;
      while (x < W + MOUSE_PAD + 40) {
        const y = base - (0.06 + R() * 0.16) * H;
        peaks.push([x, y]);
        x += 90 + R() * 160;
      }
      g.lineTo(peaks[0][0], peaks[0][1]);
      for (let i = 1; i < peaks.length; i++) {
        const [px, py] = peaks[i - 1];
        const [qx, qy] = peaks[i];
        const vx = (px + qx) / 2;
        const vy = Math.max(py, qy) + (qx - px) * 0.25;
        g.lineTo(vx, vy);
        g.lineTo(qx, qy);
      }
      g.lineTo(W + MOUSE_PAD, Hx);
      g.closePath();
      const mg = g.createLinearGradient(0, base - H * 0.22, 0, base + H * 0.1);
      mg.addColorStop(0, "#3A4E74");
      mg.addColorStop(1, "#1E2C47");
      g.fillStyle = mg;
      g.fill();
      /* chotiyon pe barf — chaand (daayein) ki taraf roshan */
      for (let i = 1; i < peaks.length; i++) {
        const [qx, qy] = peaks[i];
        const cap = 18 + R() * 26;
        g.beginPath();
        g.moveTo(qx, qy);
        g.lineTo(qx + cap * 1.1, qy + cap * 0.85);
        g.lineTo(qx + cap * 0.5, qy + cap * 0.7);
        g.lineTo(qx + cap * 0.1, qy + cap * 1.0);
        g.lineTo(qx - cap * 0.4, qy + cap * 0.62);
        g.lineTo(qx - cap * 0.95, qy + cap * 0.8);
        g.closePath();
        const sg = g.createLinearGradient(qx - cap, qy, qx + cap, qy + cap);
        sg.addColorStop(0, "rgba(170,190,220,0.75)");
        sg.addColorStop(1, "rgba(235,242,252,0.9)");
        g.fillStyle = sg;
        g.fill();
      }
      /* pahaad ke paas dhundh */
      const fg = g.createLinearGradient(0, base - H * 0.05, 0, base + H * 0.06);
      fg.addColorStop(0, "rgba(120,145,185,0)");
      fg.addColorStop(1, "rgba(120,145,185,0.35)");
      g.fillStyle = fg;
      g.fillRect(-MOUSE_PAD, base - H * 0.05, W + MOUSE_PAD * 2, H * 0.11);
      L.mtn = { c, depth: 0.035, pad: SCROLL_PAD };
    }

    /* ── DOOR KA JUNGLE ── */
    {
      const [c, g] = layerCanvas(SCROLL_PAD);
      const base = ground(0.76);
      g.fillStyle = "#1B2A44";
      g.beginPath();
      g.moveTo(-MOUSE_PAD, Hx);
      for (let x = -MOUSE_PAD; x <= W + MOUSE_PAD; x += 14) g.lineTo(x, base - Math.sin(x * 0.005 + 1) * H * 0.02);
      g.lineTo(W + MOUSE_PAD, Hx);
      g.fill();
      const n = Math.round((W + MOUSE_PAD * 2) / (mobile ? 22 : 17));
      for (let i = 0; i < n; i++) {
        const x = -MOUSE_PAD + (i / n) * (W + MOUSE_PAD * 2) + (R() - 0.5) * 14;
        const h = H * (0.08 + R() * 0.09);
        drawPine(g, x, base + R() * 8, h, h * 0.42, { palette: PAL_FAR, snow: 0.4, snowAlpha: 0.3, detail: 0.12 }, R);
      }
      const fg = g.createLinearGradient(0, base - H * 0.06, 0, base + H * 0.08);
      fg.addColorStop(0, "rgba(140,160,200,0)");
      fg.addColorStop(1, "rgba(150,170,205,0.4)");
      g.fillStyle = fg;
      g.fillRect(-MOUSE_PAD, base - H * 0.06, W + MOUSE_PAD * 2, H * 0.14);
      /* barf ka maidan */
      g.beginPath();
      g.moveTo(-MOUSE_PAD, Hx);
      for (let x = -MOUSE_PAD; x <= W + MOUSE_PAD; x += 12) g.lineTo(x, ground(0.8) - Math.sin(x * 0.004 + 2.2) * H * 0.012);
      g.lineTo(W + MOUSE_PAD, Hx);
      g.closePath();
      const sf = g.createLinearGradient(0, ground(0.78), 0, Hx);
      sf.addColorStop(0, "#9FB3D1");
      sf.addColorStop(1, "#7E93B6");
      g.fillStyle = sf;
      g.fill();
      L.far = { c, depth: 0.07, pad: SCROLL_PAD };
    }

    /* ── BEECH KA JUNGLE + CABIN ── */
    {
      const [c, g] = layerCanvas(SCROLL_PAD);
      const base = ground(0.86);
      const n = Math.round((W + MOUSE_PAD * 2) / (mobile ? 46 : 38));
      const cabinX = W * (mobile ? 0.3 : 0.68);
      const cabinS = clamp(W / 1400, 0.65, 1.15) * (mobile ? 0.8 : 1);
      const cabinGap = 120 * cabinS;
      const backTrees = [];
      for (let i = 0; i < n; i++) {
        const x = -MOUSE_PAD + (i / n) * (W + MOUSE_PAD * 2) + (R() - 0.5) * 26;
        if (Math.abs(x - cabinX) < cabinGap * 0.7) continue;
        const h = H * (0.15 + R() * 0.13);
        backTrees.push([x, base - H * 0.02 + R() * 8, h]);
      }
      for (const [x, b, h] of backTrees) drawPine(g, x, b, h, h * 0.45, { palette: PAL_MID, snow: 0.6, snowAlpha: 0.75, detail: mobile ? 0.4 : 0.55 }, R);
      /* zameen ki barf (lehrati) */
      g.beginPath();
      g.moveTo(-MOUSE_PAD, Hx);
      for (let x = -MOUSE_PAD; x <= W + MOUSE_PAD; x += 10) g.lineTo(x, base - Math.sin(x * 0.006 + 0.7) * H * 0.012 - Math.sin(x * 0.019) * 3);
      g.lineTo(W + MOUSE_PAD, Hx);
      g.closePath();
      const sg = g.createLinearGradient(0, base - 20, 0, Hx);
      sg.addColorStop(0, "#DCE6F4");
      sg.addColorStop(0.25, "#BFCFE6");
      sg.addColorStop(1, "#97ABCB");
      g.fillStyle = sg;
      g.fill();
      /* ── jami hui jheel (frozen lake) — chaand aur aasmaan ka aks ── */
      {
        const lx = W * (mobile ? 0.66 : 0.34);
        const ly = base + H * 0.045;
        const rx = Math.min(W * (mobile ? 0.3 : 0.2), 330);
        const ry = H * 0.032;
        g.save();
        g.beginPath();
        g.ellipse(lx, ly, rx, ry, 0, 0, TAU);
        g.clip();
        const lg = g.createLinearGradient(0, ly - ry, 0, ly + ry);
        lg.addColorStop(0, "#43608E");
        lg.addColorStop(0.45, "#27406A");
        lg.addColorStop(1, "#16274A");
        g.fillStyle = lg;
        g.fillRect(lx - rx, ly - ry, rx * 2, ry * 2);
        /* paar ke pedon ka ulta aks */
        g.fillStyle = "rgba(10,22,40,0.55)";
        for (let x = lx - rx; x < lx + rx; x += 9 + R() * 8) {
          const th = ry * (0.5 + R() * 0.9);
          g.beginPath();
          g.moveTo(x - 5, ly - ry);
          g.lineTo(x, ly - ry + th);
          g.lineTo(x + 5, ly - ry);
          g.fill();
        }
        /* aurora ka halka hara aks */
        const ag = g.createLinearGradient(0, ly - ry, 0, ly + ry);
        ag.addColorStop(0, "rgba(90,255,180,0)");
        ag.addColorStop(0.6, "rgba(90,255,180,0.08)");
        ag.addColorStop(1, "rgba(90,255,180,0)");
        g.fillStyle = ag;
        g.fillRect(lx - rx, ly - ry, rx * 2, ry * 2);
        /* chaand ki roshni ki lakeer */
        const mxr = clamp(moonPos ? moonPos.x : lx, lx - rx * 0.7, lx + rx * 0.7);
        const mg = g.createLinearGradient(mxr - 26, 0, mxr + 26, 0);
        mg.addColorStop(0, "rgba(230,238,255,0)");
        mg.addColorStop(0.5, "rgba(230,238,255,0.35)");
        mg.addColorStop(1, "rgba(230,238,255,0)");
        g.fillStyle = mg;
        g.fillRect(mxr - 26, ly - ry, 52, ry * 2);
        /* barf ki dhool aur barf ki daraarein */
        g.strokeStyle = "rgba(220,235,255,0.22)";
        g.lineWidth = 0.7;
        for (let i = 0; i < 9; i++) {
          let x = lx + (R() - 0.5) * rx * 1.6;
          let y = ly + (R() - 0.5) * ry * 1.2;
          g.beginPath();
          g.moveTo(x, y);
          for (let k = 0; k < 4; k++) {
            x += (R() - 0.3) * 28;
            y += (R() - 0.5) * 5;
            g.lineTo(x, y);
          }
          g.stroke();
        }
        for (let i = 0; i < 7; i++) {
          const x = lx + (R() - 0.5) * rx * 1.7;
          const y = ly + (R() - 0.5) * ry;
          const dg = g.createRadialGradient(x, y, 0, x, y, 40);
          dg.addColorStop(0, "rgba(225,235,250,0.22)");
          dg.addColorStop(1, "rgba(225,235,250,0)");
          g.fillStyle = dg;
          g.beginPath();
          g.ellipse(x, y, 40, 6, 0, 0, TAU);
          g.fill();
        }
        g.restore();
        /* kinare pe barf ka ubhaar */
        g.strokeStyle = "rgba(244,248,255,0.95)";
        g.lineWidth = 2.4;
        g.beginPath();
        g.ellipse(lx, ly, rx, ry, 0, Math.PI * 0.05, Math.PI * 0.95);
        g.stroke();
        g.strokeStyle = "rgba(244,248,255,0.55)";
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(lx, ly, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
        g.stroke();
        lake = { x: lx, y: ly, rx, ry };
      }
      /* lakdi ki baad (fence) — har khambe pe barf ki topi */
      {
        const fx0 = cabinX - 330 * cabinS;
        const fx1 = cabinX - 105 * cabinS;
        const fyb = base + 22 * cabinS;
        const postH = 26 * cabinS;
        g.strokeStyle = "#3A2617";
        g.lineWidth = 3 * cabinS;
        for (const ry of [0.35, 0.72]) {
          g.beginPath();
          g.moveTo(fx0, fyb - postH * ry);
          g.lineTo(fx1, fyb - postH * ry - 6 * cabinS);
          g.stroke();
          g.strokeStyle = "rgba(240,246,255,0.9)";
          g.lineWidth = 1.6 * cabinS;
          g.beginPath();
          g.moveTo(fx0, fyb - postH * ry - 2 * cabinS);
          g.lineTo(fx1, fyb - postH * ry - 8 * cabinS);
          g.stroke();
          g.strokeStyle = "#3A2617";
          g.lineWidth = 3 * cabinS;
        }
        for (let x = fx0; x <= fx1 + 1; x += 28 * cabinS) {
          const yy = fyb - ((x - fx0) / (fx1 - fx0)) * 6 * cabinS;
          g.fillStyle = "#2E1E12";
          g.fillRect(x - 2.5 * cabinS, yy - postH, 5 * cabinS, postH);
          g.fillStyle = "#F4F8FF";
          g.beginPath();
          g.ellipse(x, yy - postH, 4.5 * cabinS, 2.6 * cabinS, 0, Math.PI, 0);
          g.fill();
        }
      }
      /* lantern wala khamba (lamp post) */
      {
        const lx = cabinX - 150 * cabinS;
        const lb = base + 28 * cabinS;
        const lh = 120 * cabinS;
        g.fillStyle = "#151A22";
        g.fillRect(lx - 2.2 * cabinS, lb - lh, 4.4 * cabinS, lh);
        g.fillRect(lx - 6 * cabinS, lb - 6 * cabinS, 12 * cabinS, 6 * cabinS);
        /* lantern */
        const ly = lb - lh - 12 * cabinS;
        g.fillStyle = "#151A22";
        g.beginPath();
        g.moveTo(lx - 9 * cabinS, ly - 8 * cabinS);
        g.lineTo(lx + 9 * cabinS, ly - 8 * cabinS);
        g.lineTo(lx, ly - 17 * cabinS);
        g.closePath();
        g.fill();
        const lg2 = g.createLinearGradient(0, ly - 8 * cabinS, 0, ly + 10 * cabinS);
        lg2.addColorStop(0, "#FFE7B0");
        lg2.addColorStop(1, "#FFB65C");
        g.fillStyle = lg2;
        g.fillRect(lx - 6.5 * cabinS, ly - 8 * cabinS, 13 * cabinS, 18 * cabinS);
        g.strokeStyle = "#151A22";
        g.lineWidth = 1.6 * cabinS;
        g.strokeRect(lx - 6.5 * cabinS, ly - 8 * cabinS, 13 * cabinS, 18 * cabinS);
        g.fillStyle = "#F4F8FF";
        g.beginPath();
        g.ellipse(lx, ly - 16 * cabinS, 7 * cabinS, 2.5 * cabinS, 0, Math.PI, 0);
        g.fill();
        /* zameen pe roshni ka gola */
        const pool = g.createRadialGradient(lx, lb, 2, lx, lb, 90 * cabinS);
        pool.addColorStop(0, "rgba(255,200,120,0.38)");
        pool.addColorStop(1, "rgba(255,200,120,0)");
        g.fillStyle = pool;
        g.beginPath();
        g.ellipse(lx, lb, 95 * cabinS, 26 * cabinS, 0, 0, TAU);
        g.fill();
        lamp = { x: lx, y: ly + 1 * cabinS, s: cabinS, r: 120 * cabinS };
      }
      /* cabin */
      const cb = drawCabin(g, cabinX, base + 4 * cabinS, cabinS);
      /* cabin ki roshni barf pe */
      const wl = g.createRadialGradient(cabinX + 20 * cabinS, base + 10, 4, cabinX + 20 * cabinS, base + 10, 110 * cabinS);
      wl.addColorStop(0, "rgba(255,190,110,0.32)");
      wl.addColorStop(1, "rgba(255,190,110,0)");
      g.fillStyle = wl;
      g.fillRect(cabinX - 140 * cabinS, base - 30, 300 * cabinS, 90 * cabinS);
      /* cabin ke paas 2 chhote tree aage */
      drawPine(g, cabinX - 82 * cabinS, base + 10, H * 0.13, H * 0.06, { palette: PAL_MID, snow: 0.7, snowAlpha: 0.85, detail: 0.6 }, R);
      drawPine(g, cabinX + 86 * cabinS, base + 12, H * 0.1, H * 0.05, { palette: PAL_MID, snow: 0.7, snowAlpha: 0.85, detail: 0.6 }, R);
      /* paaon ke nishaan — darwaze tak */
      g.fillStyle = "rgba(110,130,165,0.35)";
      for (let i = 0; i < 9; i++) {
        const fx = cabinX - 45 * cabinS - i * 14 * cabinS;
        const fy = base + 14 + i * 5;
        g.beginPath();
        g.ellipse(fx + (i % 2 ? 4 : -4), fy, 3.2, 1.6, 0, 0, TAU);
        g.fill();
      }
      cabin = { ...cb, s: cabinS };
      L.mid = { c, depth: 0.12, pad: SCROLL_PAD };
    }

    /* ── DHUNDH KI PATTI (dheere bahti hai) ── */
    {
      fogStrip = makeCanvas(1024, 120);
      const g = fogStrip.getContext("2d");
      for (let i = 0; i < 26; i++) {
        const x = (i / 26) * 1024 + R() * 30;
        const r = 40 + R() * 50;
        const fgr = g.createRadialGradient(x, 60, 0, x, 60, r);
        fgr.addColorStop(0, "rgba(200,212,232,0.16)");
        fgr.addColorStop(1, "rgba(200,212,232,0)");
        g.fillStyle = fgr;
        g.fillRect(x - r, 0, r * 2, 120);
        /* wrap — seamless */
        if (x < r) {
          g.save();
          g.translate(1024, 0);
          g.fillStyle = fgr;
          g.fillRect(x - r, 0, r * 2, 120);
          g.restore();
        }
        if (x > 1024 - r) {
          g.save();
          g.translate(-1024, 0);
          g.fillStyle = fgr;
          g.fillRect(x - r, 0, r * 2, 120);
          g.restore();
        }
      }
    }

    /* ── PAAS KE TREES (alag sprites, jhoolte) ── */
    trees = [];
    hero = null;
    const spots = mobile
      ? [[0.02, 0.42], [0.995, 0.32], [0.9, 0.46, true]]
      : [[0.01, 0.62], [0.075, 0.46], [0.15, 0.32], [0.86, 0.36], [0.995, 0.6], [0.935, 0.66, true]];
    for (const [fx, hf, isHero] of spots) {
      const h = H * hf;
      const w = h * 0.5;
      const sw = Math.ceil(w + 24);
      const sh = Math.ceil(h + 24);
      const spr = makeCanvas(sw * DPR, sh * DPR);
      const g = spr.getContext("2d");
      g.scale(DPR, DPR);
      const decor = isHero ? { lights: [], balls: [] } : null;
      drawPine(g, sw / 2, sh - 4, h, w, { palette: PAL_NEAR, snow: 0.9, snowAlpha: 0.97, detail: mobile ? 0.65 : 1, decor }, R);
      trees.push({ spr, sw, sh, x: W * fx, h, bend: 0, vel: 0, k: 14 + R() * 8, damp: 1.9, mass: 0.5 + hf * 1.6, decor });
      if (isHero) hero = trees[trees.length - 1];
    }

    /* ── AAGE KI BARF KA DHER ── */
    {
      const [c, g] = layerCanvas(SCROLL_PAD);
      g.beginPath();
      g.moveTo(-MOUSE_PAD, Hx);
      for (let x = -MOUSE_PAD; x <= W + MOUSE_PAD; x += 10) {
        const edge = Math.min(1, Math.abs(x / W - 0.5) * 2.4);
        const y = H - 10 - edge * edge * H * 0.05 - Math.sin(x * 0.011 + 0.4) * 6 - Math.sin(x * 0.033) * 2.5;
        g.lineTo(x, y);
      }
      g.lineTo(W + MOUSE_PAD, Hx);
      g.closePath();
      const gg = g.createLinearGradient(0, H - H * 0.07, 0, Hx);
      gg.addColorStop(0, "#F5F9FF");
      gg.addColorStop(0.4, "#DCE7F5");
      gg.addColorStop(1, "#B3C5DF");
      g.fillStyle = gg;
      g.fill();
      for (let i = 0; i < W / 6; i++) {
        g.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.65})`;
        g.fillRect(R() * W, H - 3 - R() * H * 0.04, 1, 1);
      }
      L.front = { c, depth: 0.22, pad: SCROLL_PAD };
      /* zameen pe barf ke kan chamakte hain (chaand ki roshni) */
      glints = [];
      const gn = Math.round(W / (mobile ? 9 : 6));
      for (let i = 0; i < gn; i++) {
        const y = H * (0.87 + Math.pow(R(), 0.8) * 0.13);
        glints.push({ x: R() * W, y, ph: R() * TAU, sp: 0.6 + R() * 1.8, s: 0.5 + R() * 1.1 * ((y - H * 0.85) / (H * 0.15)) });
      }
      if (lake) for (let i = 0; i < 14; i++) glints.push({ x: lake.x + (R() - 0.5) * lake.rx * 1.6, y: lake.y + (R() - 0.5) * lake.ry, ph: R() * TAU, sp: 1 + R() * 2, s: 0.6 + R() * 0.5 });
    }

    /* ── PEECHE KI BARF ── */
    const n = still ? Math.round((W * H) / 9000) : clamp(Math.round((W * H) / 7000), 70, mobile ? 120 : 260);
    flakes = [];
    for (let i = 0; i < n; i++) flakes.push(spawnFlake({}, false));
    smoke.length = 0;
    clumps.length = 0;
  };

  const spawnFlake = (p, top) => {
    p.l = Math.random() < 0.6 ? 0 : 1; // 0: door (mid jungle ke peeche), 1: beech (paas ke tree ke peeche)
    p.r = (p.l ? 1.8 : 1.1) * (0.7 + Math.random() * 0.6);
    p.x = Math.random() * W;
    p.y = top ? -8 - Math.random() * 30 : Math.random() * H;
    p.vt = (p.l ? 30 : 17) * (0.8 + Math.random() * 0.4);
    p.vx = 0;
    p.vy = p.vt;
    p.ph = Math.random() * TAU;
    p.fq = 0.6 + Math.random() * 0.9;
    p.amp = p.l ? 11 : 6;
    p.a = p.l ? 0.85 : 0.5;
    p.stop = H * (p.l ? 0.9 + Math.random() * 0.1 : 0.78 + Math.random() * 0.1);
    return p;
  };

  /* hawa: dheemi lehar + kabhi kabhi jhonka */
  let gust = 0;
  let gustT = 5;
  const windAt = (x, t) => Math.sin(t * 0.27) * 9 + Math.sin(x * 0.008 + t * 0.8) * 5 + gust;

  /* parallax state */
  let sShift = 0;
  let mxT = 0;
  let myT = 0;
  let mx = 0;
  let my = 0;

  const layer = (Lr) => {
    const dx = -MOUSE_PAD + mx * MOUSE_PAD * (Lr.depth / 0.22);
    const dy = -sShift * (Lr.depth / 0.22) + my * 8 * (Lr.depth / 0.22);
    /* poore pixel pe — sub-pixel resample nahi, tez draw */
    ctx.drawImage(Lr.c, Math.round(dx * DPR) / DPR, Math.round(dy * DPR) / DPR, W + MOUSE_PAD * 2, H + Lr.pad);
  };
  const shiftOf = (depth) => ({
    x: mx * MOUSE_PAD * (depth / 0.22),
    y: -sShift * (depth / 0.22) + my * 8 * (depth / 0.22),
  });

  let t = 0;
  const render = (dt) => {
    t += dt;
    gustT -= dt;
    if (gustT <= 0) {
      gust = (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 45);
      gustT = 7 + Math.random() * 9;
    }
    gust *= 1 - Math.min(1, dt * 0.6);
    /* parallax smoothing */
    const targetShift = 0; // scroll pe scene sthir — asli khidki jaisa, kuch nahi hilta
    const k = dt > 0 ? Math.min(1, dt * 6) : 1;
    sShift += (targetShift - sShift) * k;
    mx += (mxT - mx) * k * 0.6;
    my += (myT - my) * k * 0.6;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layer(L.sky);

    /* timtimaate taare */
    const so = shiftOf(L.sky.depth);
    ctx.globalCompositeOperation = "lighter";
    for (const s of stars) {
      const a = 0.2 + 0.8 * Math.max(0, Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a * 0.75;
      const d = s.r * 7;
      ctx.drawImage(SPR.star, s.x + so.x - d / 2, s.y + so.y - d / 2, d, d);
    }
    /* tootta taara */
    shootT -= dt;
    if (!shoot && shootT <= 0 && dt > 0) {
      shoot = { x: W * (0.15 + Math.random() * 0.6), y: H * (0.04 + Math.random() * 0.2), vx: 520 + Math.random() * 260, vy: 170 + Math.random() * 90, life: 1 };
      shootT = 9 + Math.random() * 14;
    }
    if (shoot) {
      shoot.x += shoot.vx * dt;
      shoot.y += shoot.vy * dt;
      shoot.life -= dt * 1.25;
      if (shoot.life <= 0) shoot = null;
      else {
        const tl = 0.14;
        const gr = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * tl, shoot.y - shoot.vy * tl);
        gr.addColorStop(0, `rgba(255,255,255,${shoot.life})`);
        gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = gr;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(shoot.x - shoot.vx * tl, shoot.y - shoot.vy * tl);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    /* aurora: dheere saans + halka khisakna */
    ctx.globalCompositeOperation = "lighter";
    for (const a of aurora) {
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.22 + a.ph);
      const ax = -100 + Math.sin(t * 0.045 + a.ph) * 60 + so.x;
      ctx.drawImage(a.c, ax, a.y + so.y + Math.sin(t * 0.13 + a.ph) * 6, a.w, a.h);
      /* doosri parat thodi khiski hui → parde ki lehar (shimmer); phone pe nahi */
      if (mobile) continue;
      ctx.globalAlpha *= 0.45 + 0.35 * Math.sin(t * 0.7 + a.ph * 2);
      ctx.drawImage(a.c, ax + 40 + Math.sin(t * 0.09) * 50, a.y + so.y - 4, a.w, a.h * 1.06);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    layer(L.mtn);
    layer(L.far);

    /* barf physics (update) */
    if (dt > 0) {
      for (const p of flakes) {
        p.ph += p.fq * dt;
        const ax = windAt(p.x, t) * (p.l ? 0.9 : 0.55) + Math.sin(p.ph) * p.amp;
        const kk = Math.min(1, (p.l ? 1.5 : 2.1) * dt);
        p.vx += (ax - p.vx) * kk;
        p.vy += (p.vt - p.vy) * kk;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -10) p.x += W + 20;
        else if (p.x > W + 10) p.x -= W + 20;
        if (p.y > p.stop) spawnFlake(p, true);
      }
    }
    const drawFl = (lv) => {
      for (const p of flakes) {
        if (p.l !== lv) continue;
        const d = p.r * 2.4;
        ctx.globalAlpha = p.a;
        ctx.drawImage(SPR.flake[lv], p.x - d / 2, p.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };
    drawFl(0);

    /* bahti dhundh (mid jungle ke peeche) */
    const fy = H * 0.74 + shiftOf(0.09).y;
    const fo = ((t * 9) % 1024 + 1024) % 1024;
    ctx.globalAlpha = 0.9;
    for (let x = -fo; x < W; x += 1024) ctx.drawImage(fogStrip, x, fy, 1024, H * 0.12);
    ctx.globalAlpha = 1;

    layer(L.mid);

    /* cabin: khidki mein aag ki tim-tim + chimney ka dhuaan */
    if (cabin) {
      const co = shiftOf(L.mid.depth);
      ctx.globalCompositeOperation = "lighter";
      const flick = 0.75 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.1) * 0.06 + Math.sin(t * 2.1) * 0.08;
      for (const w of cabin.windows) {
        ctx.globalAlpha = 0.55 * flick;
        const d = w.w * 5;
        ctx.drawImage(SPR.warm, w.x + co.x - d / 2, w.y + co.y - d / 2, d, d);
      }
      /* chhat ki lights */
      const rl = cabin.roofLights;
      const cnt = 9;
      for (let i = 0; i < cnt; i++) {
        const x = rl.x0 + (i / (cnt - 1)) * (rl.x1 - rl.x0) + co.x;
        const y = rl.y + Math.sin((i / (cnt - 1)) * Math.PI) * 4 * cabin.s + co.y;
        ctx.globalAlpha = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.2 + i * 1.3));
        const d = 16 * cabin.s;
        ctx.drawImage(SPR.glow[i % 5], x - d / 2, y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      /* dhuaan: garam hawa upar (buoyancy), hawa se tedha, phailta + fade */
      if (dt > 0 && smoke.length < (mobile ? 22 : 40) && Math.random() < dt * 9) {
        smoke.push({ x: cabin.chimney.x, y: cabin.chimney.y, vx: 0, vy: -14, r: 4 * cabin.s, life: 1, rot: Math.random() * TAU });
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        if (dt > 0) {
          s.vy -= 6 * dt; // buoyancy
          s.vy *= 1 - 0.35 * dt;
          s.vx += (windAt(s.x, t) * 0.55 - s.vx) * Math.min(1, dt * 0.9);
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.r += 7 * dt * cabin.s;
          s.life -= dt * 0.16;
        }
        if (s.life <= 0) {
          smoke.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, s.life * 1.6) * 0.32;
        const d = s.r * 2.2;
        ctx.drawImage(SPR.smoke, s.x + co.x - d / 2, s.y + co.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }

    drawFl(1);

    /* lantern: tim-tim roshni + uske ghere mein girti barf chamakti hai */
    if (lamp) {
      const lo = shiftOf(L.mid.depth);
      const lx = lamp.x + lo.x;
      const ly = lamp.y + lo.y;
      ctx.globalCompositeOperation = "lighter";
      const fl = 0.85 + Math.sin(t * 9.1) * 0.05 + Math.sin(t * 3.7) * 0.06;
      ctx.globalAlpha = 0.7 * fl;
      const d = 150 * lamp.s;
      ctx.drawImage(SPR.warm, lx - d / 2, ly - d / 2, d, d);
      const R2 = lamp.r * lamp.r;
      for (const p of flakes) {
        const dx = p.x - lx;
        const dy = p.y - ly;
        const dd = dx * dx + dy * dy;
        if (dd > R2) continue;
        const k = 1 - Math.sqrt(dd) / lamp.r;
        ctx.globalAlpha = k * 0.9 * fl;
        const sz = p.r * 7;
        ctx.drawImage(SPR.warm, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    /* paas ke trees: spring physics (base pinned, upar zyada jhukte) */
    const to = shiftOf(0.17);
    const baseY = H + 4 + to.y;
    for (const tr of trees) {
      if (dt > 0) {
        const force = (windAt(tr.x, t) * 0.0021) / tr.mass;
        const acc = -tr.k * tr.bend - tr.damp * tr.vel + force * tr.k;
        tr.vel += acc * dt;
        tr.bend = clamp(tr.bend + tr.vel * dt, -0.1, 0.1);
        if (Math.abs(tr.vel) > 0.045 && Math.random() < 0.1 && clumps.length < 30) {
          const hy = 0.2 + Math.random() * 0.6;
          clumps.push({
            x: tr.x + to.x + (Math.random() - 0.5) * tr.h * 0.38 * hy + tr.bend * tr.h * (1 - hy),
            y: baseY - tr.h * (1 - hy),
            vx: windAt(tr.x, t) * 0.35,
            vy: 0,
            r: 1.4 + Math.random() * 2.2,
          });
        }
      }
      const sh = tr.bend;
      ctx.setTransform(DPR, 0, -sh * DPR, DPR, (tr.x + to.x - tr.sw / 2 + sh * tr.sh) * DPR, (baseY - tr.sh) * DPR);
      ctx.drawImage(tr.spr, 0, 0, tr.sw, tr.sh);
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    /* sajja hua tree */
    if (hero) {
      const ox = hero.x + to.x - hero.sw / 2;
      const oy = baseY - hero.sh;
      const sh = hero.bend;
      const mode = Math.floor(t / 10) % 3;
      ctx.globalCompositeOperation = "lighter";
      let i = 0;
      for (const Lt of hero.decor.lights) {
        const y = oy + Lt.y;
        const x = ox + Lt.x - sh * (y - baseY);
        let kk;
        if (mode === 0) kk = 0.75 + Math.sin(t * Lt.sp + Lt.ph) * 0.2;
        else if (mode === 1) kk = 0.25 + 0.75 * Math.max(0, Math.sin(t * 3.5 - i * 0.45));
        else kk = 0.2 + 0.8 * Math.pow(Math.max(0, Math.sin(t * Lt.sp * 2 + Lt.ph)), 3);
        i++;
        const d = 24 * (0.6 + kk * 0.6);
        ctx.globalAlpha = kk;
        ctx.drawImage(SPR.glow[Lt.c], x - d / 2, y - d / 2, d, d);
      }
      const sy = oy + (hero.sh - 4 - hero.h) - 2;
      const sx = ox + hero.sw / 2 - sh * (sy - baseY);
      const pulse = 0.85 + Math.sin(t * 1.6) * 0.15;
      ctx.globalAlpha = 0.9;
      const sd = 80 * pulse;
      ctx.drawImage(SPR.star, sx - sd / 2, sy - sd / 2, sd, sd);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#FFE7A3";
      ctx.strokeStyle = "#B8862A";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const a = -Math.PI / 2 + (j * Math.PI) / 5;
        const rr = j % 2 ? 4 : 9;
        const px = sx + Math.cos(a) * rr;
        const py = sy + Math.sin(a) * rr;
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    /* daaliyon se girte barf ke gucche (gravity) */
    for (let i = clumps.length - 1; i >= 0; i--) {
      const b = clumps[i];
      if (dt > 0) {
        b.vy += 560 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      if (b.y > H - 8) {
        clumps.splice(i, 1);
        continue;
      }
      const d = b.r * 2.6;
      ctx.drawImage(SPR.flake[2], b.x - d / 2, b.y - d / 2, d, d);
    }

    layer(L.front);

    /* barf ki chamak (tez timtimahat — asli barf jaisi) */
    ctx.globalCompositeOperation = "lighter";
    for (const gl of glints) {
      const k = Math.pow(Math.max(0, Math.sin(t * gl.sp + gl.ph)), 12);
      if (k < 0.04) continue;
      ctx.globalAlpha = k;
      const d = 9 * gl.s * (0.6 + k * 0.6);
      ctx.drawImage(SPR.ice, gl.x - d / 2, gl.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* ── loop ── */
  let raf = 0;
  let running = false;
  let last = 0;
  let lastDraw = 0;
  let minGap = mobileGap();
  let slowFrames = 0;
  function mobileGap() {
    return window.innerWidth < 760 ? 32 : 15.5; // phone pe 30fps (background hai, battery bachao)
  }
  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - lastDraw < minGap) return;
    lastDraw = now;
    let dt = (now - last) / 1000;
    /* device dheema ho (lagatar >24ms) to apne aap 30fps — atakna nahi */
    if (minGap < 20) {
      slowFrames = dt > 0.024 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames > 90) minGap = 32;
    }
    last = now;
    if (dt > 0.05) dt = 0.05;
    render(dt);
  };
  const shouldRun = () => !still && !document.hidden && !document.body.classList.contains("modal-open");
  const sync = () => {
    if (shouldRun()) {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const onMove = (e) => {
    mxT = (e.clientX / W - 0.5) * -1;
    myT = (e.clientY / H - 0.5) * -1;
  };
  let lastW = 0;
  let lastH = 0;
  let rt = 0;
  const onResize = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      /* mobile URL bar chhupne pe chhota height badlav → rebuild nahi */
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      build();
      render(0);
    }, 160);
  };

  build();
  lastW = W;
  lastH = H;
  render(0.016);

  window.addEventListener("resize", onResize);
  if (finePointer && !still) window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", sync);
  const mo = new MutationObserver(sync);
  mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  sync();

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(rt);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", sync);
    mo.disconnect();
  };
}

const ChristmasBG = memo(function ChristmasBG() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return undefined;
    let stop = null;
    /* pehle frame pe hi sky dikhe — scene build bhi turant (≈100ms, ek baar) */
    const id = window.requestAnimationFrame(() => {
      stop = startBG(c);
      c.classList.add("is-ready");
    });
    return () => {
      cancelAnimationFrame(id);
      stop?.();
    };
  }, []);
  return <canvas ref={ref} className="xbg-canvas" aria-hidden="true" />;
});

export default ChristmasBG;
export { startBG, drawCabin, drawPine, rng, makeCanvas, glowSprite, PAL_FAR, PAL_MID, PAL_NEAR, LIGHT_RGB };