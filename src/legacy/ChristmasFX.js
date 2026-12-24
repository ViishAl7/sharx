"use client";

/* ════════════════════════════════════════════════════════════════════
   SHARX · ChristmasFX — realistic winter physics engine
   ────────────────────────────────────────────────────────────────────
   Ek hi <canvas>, ek hi requestAnimationFrame loop. Sab kuch isi mein:

   ❄  BARF (snowflakes)
      · 4 depth layers: door ki dhool, beech ke flakes, paas ke asli
        6-kone wale crystals (har ek alag design), aur camera ke saamne
        dhundhle "bokeh" flakes
      · Asli physics: gravity → air drag → terminal velocity (bada flake
        tez girta hai), hawa ka field (turbulence + aage badhta hua jhonka),
        flutter (patte ki tarah dolna), 3D tumble (ghoomte waqt patla dikhta hai)
      · Mouse / ungli se hawa: paas se guzro to flakes hatte hain, click/tap
        pe "poof" se udte hain
      · Scroll pe parallax + hawa ka dhakka (paas wale zyada hilte hain)

   🌬  v21 ASLI HAWA: hawa ka grid (har ~28px ek cell) — mouse jahan se guzre
      wahan hawa chalti hai, phailti hai aur dheere thamti hai; flakes uske
      peeche bhanwar mein ghoomte hain (seedha dhakka nahi). Har flake ka drag
      uske size se: chhota jaldi mudta hai, bada der se. Crystal patte ki tarah
      dolta hai (tilt oscillator): jhuka to side mein sarakta + tez girta hai.
   ✋  v21 CLAUDE JAISA: kisi bhi panel ke upar jami barf (ya neeche ki drift)
      pe mouse dabao → barf ka gola uthta hai, kheencho to aur barf judti hai,
      chhodo → gola phenko (gravity + hawa ka drag), takraake bikharta hai aur
      wahin phir jam jaata hai.

   ⛄  BARF JAMNA (accumulation)
      · Har panel ke upar aur screen ke neeche barf asli mein jamti hai
      · Angle-of-repose: dher zyada steep ho to barf khisak ke phail jaati hai
      · Kinaare pe zyada barf → tukda toot ke girta hai, neeche gir ke bikharta hai
      · Tez hawa → upar se barf udti hai (spindrift)
      · Dheere dheere pighalti hai, kabhi kabhi chamakti hai (glint)

   💡  LIGHTS KI LADI (verlet rope physics)
      · Asli rassi simulation: gravity, tanav, hawa se jhoolna, mouse se hilna
      · Kaanch ke bulb + glow, 3 pattern (steady / chase / twinkle) badalte rehte hain
      · Har jod pe makhmali laal ribbon

   🎄  ORNAMENTS (pendulum physics)
      · Kaanch ke baubles: gravity, damping, hawa, mouse se dhakka, scroll se jhool

   ⚡  SPEED
      · Sab sprites pehle se bane (har frame mein gradient nahi banta)
      · 60fps cap, tab chhupa ya game khula (body.modal-open) → loop band
      · Auto quality: phone slow ho to flakes / DPR / detail apne aap kam
      · html.lite → halka version, prefers-reduced-motion → kuch nahi chalta
════════════════════════════════════════════════════════════════════ */

import { memo, useEffect, useRef, useState } from "react";

/* ───────── SEASON (1 Dec - 6 Jan, ?xmas=1 / ?xmas=0) ───────── */
export function isHolidaySeason(date = new Date()) {
  if (typeof window !== "undefined") {
    const forced = new URLSearchParams(window.location.search).get("xmas");
    if (forced === "1") return true;
    if (forced === "0") return false;
  }
  const m = date.getMonth();
  return m === 11 || (m === 0 && date.getDate() <= 6);
}

/* Sirf tareekh se (server + browser dono pe same → hydration safe, koi flash nahi) */
export function seasonByDate(date = new Date()) {
  const m = date.getMonth();
  return m === 11 || (m === 0 && date.getDate() <= 6);
}

/* Shuru se hi tareekh wala jawab (flash nahi); ?xmas=1/0 mount pe lagta hai.
   Sirf barf on/off — page ka design nahi chhedta (v24). */
export function useHolidaySeason() {
  /* v24: sirf batata hai barf chalani hai ya nahi — page ka design nahi badalta */
  const [on, setOn] = useState(seasonByDate);
  useEffect(() => {
    setOn(isHolidaySeason());
  }, []);
  return on;
}

/* Sirf true/false (class nahi chhedta) — logo jaise chhote kaam ke liye */
export function useIsHoliday() {
  const [on, setOn] = useState(seasonByDate);
  useEffect(() => {
    setOn(isHolidaySeason());
  }, []);
  return on;
}

/* ───────── helpers ───────── */
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

/* ═════════════ SPRITES (ek baar bante hain) ═════════════ */

/* Gol naram flake — safed beech, thanda neela kinara + halki parchhai
   (roshan/safed page pe bhi saaf dikhe, andhere pe chamke) */
/* crayon finish: sprite pe wax ke tirchhe resh + kaagaz ke daanon jaise chhote khali dhabbe
   (sirf ek baar sprite banate waqt — har frame pe koi kharcha nahi) */
function crayonize(c, scale) {
  const g = c.getContext("2d");
  const w = c.width;
  const h = c.height;
  let sd = (w * 73 + h * 31) | 1;
  const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.lineCap = "round";
  g.lineWidth = Math.max(0.5, 0.7 * scale);
  const n = Math.max(6, Math.round((w * h) / (14 * scale * scale)));
  for (let i = 0; i < n; i++) {
    const x = rr() * w;
    const y = rr() * h;
    const l = (1.5 + rr() * 3) * scale;
    g.strokeStyle = rr() > 0.55 ? "rgba(127,184,232,0.38)" : "rgba(27,42,65,0.16)";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l * 0.75, y - l * 0.66);
    g.stroke();
  }
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < n * 0.6; i++) {
    g.fillStyle = `rgba(0,0,0,${0.25 + rr() * 0.4})`;
    g.fillRect(rr() * w, rr() * h, Math.max(1, 0.8 * scale), Math.max(1, 0.8 * scale));
  }
  g.restore();
  return c;
}

function spriteDot(r, scale) {
  const R = Math.max(1.2, r * scale);
  const s = Math.ceil(R * 2 + 4);
  const c = makeCanvas(s, s);
  const g = c.getContext("2d");
  const m = s / 2;
  const sh = g.createRadialGradient(m + R * 0.15, m + R * 0.25, 0, m + R * 0.15, m + R * 0.25, R);
  sh.addColorStop(0, "rgba(48,72,116,0.42)");
  sh.addColorStop(1, "rgba(48,72,116,0)");
  g.fillStyle = sh;
  g.beginPath();
  g.arc(m + R * 0.15, m + R * 0.25, R, 0, TAU);
  g.fill();
  const body = g.createRadialGradient(m - R * 0.2, m - R * 0.22, 0, m, m, R * 0.78);
  body.addColorStop(0, "#FFFFFF");
  body.addColorStop(0.6, "#F4F8FE");
  body.addColorStop(1, "#C9D8EE");
  g.fillStyle = body;
  g.beginPath();
  g.arc(m, m, R * 0.74, 0, TAU);
  g.fill();
  g.strokeStyle = "rgba(27,42,65,0.5)"; // navy crayon kinara (sharx ki lakeer)
  g.lineWidth = Math.max(0.7, R * 0.16);
  g.stroke();
  return crayonize(c, scale);
}

/* Asli snowflake crystal — 6 bhuja, har variant ki shaakhaayein alag */
function spriteCrystal(r, scale, variant) {
  const R = r * scale;
  const s = Math.ceil(R * 2 + 8);
  const c = makeCanvas(s, s);
  const g = c.getContext("2d");
  const m = s / 2;

  /* peeche halki chamak */
  const glow = g.createRadialGradient(m, m, 0, m, m, R * 1.05);
  glow.addColorStop(0, "rgba(255,255,255,0.55)");
  glow.addColorStop(0.5, "rgba(235,244,255,0.18)");
  glow.addColorStop(1, "rgba(235,244,255,0)");
  g.fillStyle = glow;
  g.beginPath();
  g.arc(m, m, R * 1.05, 0, TAU);
  g.fill();

  const branches = [
    [[0.32, 0.3], [0.55, 0.36], [0.76, 0.24]], // fern dendrite
    [[0.45, 0.42], [0.72, 0.22]], // stellar plate
    [[0.28, 0.2], [0.5, 0.28], [0.68, 0.22], [0.84, 0.12]], // feathery
    [[0.6, 0.34]], // simple star
  ][variant % 4];
  const plate = variant === 1 || variant === 3;

  const arm = (lw, color) => {
    g.strokeStyle = color;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.lineJoin = "round";
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      g.beginPath();
      g.moveTo(m, m);
      g.lineTo(m + ca * R * 0.96, m + sa * R * 0.96);
      for (const [pos, len] of branches) {
        const bx = m + ca * R * pos;
        const by = m + sa * R * pos;
        for (const side of [-1, 1]) {
          const ba = a + side * (Math.PI / 3);
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(ba) * R * len, by + Math.sin(ba) * R * len);
        }
      }
      g.stroke();
    }
    if (plate) {
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k * TAU) / 6 + Math.PI / 6;
        const x = m + Math.cos(a) * R * 0.26;
        const y = m + Math.sin(a) * R * 0.26;
        if (k === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  };

  const lw = Math.max(1, R * 0.11);
  g.save();
  g.translate(0.8 * scale, 1.2 * scale);
  arm(lw + 2.4 * scale, "rgba(52,76,118,0.22)"); // parchhai
  g.restore();
  arm(lw + 1.8 * scale, "rgba(27,42,65,0.55)"); // navy crayon kinara
  arm(lw, "rgba(255,255,255,0.98)"); // safed barf
  arm(Math.max(0.6, lw * 0.35), "rgba(255,255,255,1)");

  /* beech ka hexagon */
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath();
  g.arc(m, m, Math.max(1, R * 0.12), 0, TAU);
  g.fill();
  return crayonize(c, scale);
}

/* Camera ke saamne ka dhundhla flake */
function spriteBokeh(r, scale) {
  const R = r * scale;
  const s = Math.ceil(R * 2 + 2);
  const c = makeCanvas(s, s);
  const g = c.getContext("2d");
  const m = s / 2;
  const grd = g.createRadialGradient(m, m, R * 0.1, m, m, R);
  grd.addColorStop(0, "rgba(255,255,255,0.55)");
  grd.addColorStop(0.7, "rgba(255,255,255,0.32)");
  grd.addColorStop(0.92, "rgba(255,255,255,0.4)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(m, m, R, 0, TAU);
  g.fill();
  return c;
}

/* Bulb ki roshni (glow) — 'lighter' blend se */
function spriteGlow(color, r, scale) {
  const R = r * scale;
  const s = Math.ceil(R * 2);
  const c = makeCanvas(s, s);
  const g = c.getContext("2d");
  const m = s / 2;
  const grd = g.createRadialGradient(m, m, 0, m, m, R);
  grd.addColorStop(0, `rgba(${color},0.95)`);
  grd.addColorStop(0.18, `rgba(${color},0.55)`);
  grd.addColorStop(0.45, `rgba(${color},0.16)`);
  grd.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  return c;
}

/* C9 kaanch ka bulb + hara socket (bulb neeche ki taraf latakta hai) */
function spriteBulb(color, deep, scale) {
  const w = 12 * scale;
  const h = 22 * scale;
  const c = makeCanvas(w + 4, h + 4);
  const g = c.getContext("2d");
  g.translate(2, 2);
  const cx = w / 2;
  /* socket */
  const sock = g.createLinearGradient(0, 0, w, 0);
  sock.addColorStop(0, "#0F2E1F");
  sock.addColorStop(0.45, "#2E6B48");
  sock.addColorStop(1, "#0B2418");
  g.fillStyle = sock;
  g.beginPath();
  g.roundRect
    ? g.roundRect(cx - w * 0.26, 0, w * 0.52, h * 0.3, 2 * scale)
    : g.rect(cx - w * 0.26, 0, w * 0.52, h * 0.3);
  g.fill();
  g.strokeStyle = "rgba(0,0,0,0.25)";
  g.lineWidth = 0.8 * scale;
  for (let i = 1; i < 3; i++) {
    g.beginPath();
    g.moveTo(cx - w * 0.26, h * 0.1 * i);
    g.lineTo(cx + w * 0.26, h * 0.1 * i);
    g.stroke();
  }
  /* glass */
  const top = h * 0.27;
  g.beginPath();
  g.moveTo(cx - w * 0.3, top);
  g.bezierCurveTo(cx - w * 0.62, top + h * 0.28, cx - w * 0.3, h * 0.92, cx, h);
  g.bezierCurveTo(cx + w * 0.3, h * 0.92, cx + w * 0.62, top + h * 0.28, cx + w * 0.3, top);
  g.closePath();
  const glass = g.createRadialGradient(cx - w * 0.15, top + h * 0.25, 0, cx, top + h * 0.35, h * 0.7);
  glass.addColorStop(0, "#FFFFFF");
  glass.addColorStop(0.18, `rgb(${color})`);
  glass.addColorStop(0.75, `rgb(${deep})`);
  glass.addColorStop(1, `rgb(${deep})`);
  g.fillStyle = glass;
  g.fill();
  g.strokeStyle = "rgba(0,0,0,0.28)";
  g.lineWidth = 0.9 * scale;
  g.stroke();
  /* chamak */
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.beginPath();
  g.ellipse(cx - w * 0.17, top + h * 0.22, w * 0.08, h * 0.13, -0.25, 0, TAU);
  g.fill();
  return c;
}

/* Kaanch ka bauble — reflection, specular, sone ki topi */
function spriteBauble(base, light, dark, r, scale) {
  const R = r * scale;
  const s = Math.ceil(R * 2 + 6 * scale);
  const c = makeCanvas(s, s + R * 0.6);
  const g = c.getContext("2d");
  const cx = c.width / 2;
  const cy = R * 0.5 + s / 2;

  /* soft parchhai */
  g.fillStyle = "rgba(10,20,40,0.18)";
  g.beginPath();
  g.ellipse(cx + R * 0.12, cy + R * 0.14, R, R, 0, 0, TAU);
  g.fill();

  const body = g.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.05, cx, cy, R * 1.05);
  body.addColorStop(0, "#FFFFFF");
  body.addColorStop(0.12, light);
  body.addColorStop(0.55, base);
  body.addColorStop(1, dark);
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();

  /* neeche se aati roshni (rim light) */
  const rim = g.createRadialGradient(cx + R * 0.3, cy + R * 0.55, 0, cx + R * 0.3, cy + R * 0.55, R * 0.7);
  rim.addColorStop(0, "rgba(255,240,210,0.45)");
  rim.addColorStop(1, "rgba(255,240,210,0)");
  g.fillStyle = rim;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();

  /* khidki ka reflection */
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  g.fillStyle = "rgba(255,255,255,0.22)";
  g.beginPath();
  g.ellipse(cx - R * 0.35, cy - R * 0.3, R * 0.22, R * 0.36, -0.5, 0, TAU);
  g.fill();
  /* decorative patti (glitter band) */
  g.strokeStyle = "rgba(255,236,170,0.75)";
  g.lineWidth = R * 0.13;
  g.beginPath();
  g.ellipse(cx, cy + R * 0.05, R * 1.02, R * 0.32, 0, 0, Math.PI);
  g.stroke();
  g.fillStyle = "rgba(255,250,220,0.9)";
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    g.beginPath();
    g.arc(cx + Math.cos(a) * R * 1.0, cy + R * 0.05 + Math.sin(a) * R * 0.32, R * 0.035, 0, TAU);
    g.fill();
  }
  g.restore();

  /* specular */
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath();
  g.ellipse(cx - R * 0.38, cy - R * 0.45, R * 0.14, R * 0.08, -0.6, 0, TAU);
  g.fill();

  g.strokeStyle = "rgba(20,24,40,0.35)";
  g.lineWidth = 1.2 * scale;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.stroke();

  /* sone ki topi + loop */
  const capW = R * 0.5;
  const capH = R * 0.32;
  const capY = cy - R - capH * 0.55;
  const gold = g.createLinearGradient(cx - capW / 2, 0, cx + capW / 2, 0);
  gold.addColorStop(0, "#7A5512");
  gold.addColorStop(0.35, "#F8E08E");
  gold.addColorStop(0.6, "#C99A2E");
  gold.addColorStop(1, "#6B4A0E");
  g.fillStyle = gold;
  g.fillRect(cx - capW / 2, capY, capW, capH);
  g.strokeStyle = "rgba(60,40,8,0.6)";
  g.lineWidth = 0.8 * scale;
  g.strokeRect(cx - capW / 2, capY, capW, capH);
  g.strokeStyle = "#B8892A";
  g.lineWidth = 1.6 * scale;
  g.beginPath();
  g.arc(cx, capY - R * 0.1, R * 0.12, 0, TAU);
  g.stroke();

  return { canvas: c, ox: cx, oy: capY - R * 0.2 };
}

/* Makhmali laal ribbon (ladi ke jod pe) */
function spriteBow(scale) {
  const w = 46 * scale;
  const h = 40 * scale;
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  const cx = w / 2;
  const cy = 12 * scale;
  const red = g.createLinearGradient(0, 0, 0, h);
  red.addColorStop(0, "#F0504A");
  red.addColorStop(0.6, "#B3201C");
  red.addColorStop(1, "#7E1210");
  g.fillStyle = red;
  g.strokeStyle = "rgba(70,8,8,0.55)";
  g.lineWidth = 1 * scale;
  /* poonchh (tails) */
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx, cy);
    g.quadraticCurveTo(cx + side * 6 * scale, cy + 14 * scale, cx + side * 9 * scale, h - 2 * scale);
    g.lineTo(cx + side * 4 * scale, h - 7 * scale);
    g.lineTo(cx + side * 1 * scale, h - 3 * scale);
    g.quadraticCurveTo(cx + side * 1 * scale, cy + 12 * scale, cx, cy);
    g.fill();
    g.stroke();
  }
  /* loops */
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx, cy);
    g.bezierCurveTo(cx + side * 10 * scale, cy - 12 * scale, cx + side * 24 * scale, cy - 6 * scale, cx + side * 18 * scale, cy + 6 * scale);
    g.bezierCurveTo(cx + side * 14 * scale, cy + 10 * scale, cx + side * 6 * scale, cy + 4 * scale, cx, cy);
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(255,200,190,0.45)";
    g.beginPath();
    g.moveTo(cx + side * 4 * scale, cy - 2 * scale);
    g.quadraticCurveTo(cx + side * 12 * scale, cy - 8 * scale, cx + side * 18 * scale, cy - 2 * scale);
    g.stroke();
    g.strokeStyle = "rgba(70,8,8,0.55)";
  }
  /* gaanth */
  g.fillStyle = "#C42520";
  g.beginPath();
  g.ellipse(cx, cy, 4.5 * scale, 5 * scale, 0, 0, TAU);
  g.fill();
  g.stroke();
  return c;
}

/* Chhota chamakta tara (barf pe glint) */
function spriteGlint(scale) {
  const s = Math.ceil(14 * scale);
  const c = makeCanvas(s, s);
  const g = c.getContext("2d");
  const m = s / 2;
  const grd = g.createRadialGradient(m, m, 0, m, m, m);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(220,240,255,0.6)");
  grd.addColorStop(1, "rgba(220,240,255,0)");
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(m, 0);
  g.quadraticCurveTo(m, m, s, m);
  g.quadraticCurveTo(m, m, m, s);
  g.quadraticCurveTo(m, m, 0, m);
  g.quadraticCurveTo(m, m, m, 0);
  g.fill();
  return c;
}

/* barf ka gola (crayon kinara) */
function spriteBall(scale) {
  const S = Math.ceil(64 * scale);
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  const r = S / 2 - 3 * scale;
  const gr = g.createRadialGradient(S * 0.4, S * 0.36, r * 0.1, S / 2, S / 2, r);
  gr.addColorStop(0, "#FFFFFF");
  gr.addColorStop(0.6, "#F1F6FD");
  gr.addColorStop(1, "#BCCDE6");
  g.fillStyle = gr;
  g.beginPath();
  for (let k = 0; k <= 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const rr = r * (0.94 + Math.sin(k * 2.3) * 0.04 + Math.cos(k * 1.7) * 0.03);
    g.lineTo(S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(27,42,65,0.75)";
  g.lineWidth = 2 * scale;
  g.stroke();
  return c;
}

/* ═════════════ CONFIG ═════════════ */
const LAYERS = [
  /* far dust */ { rMin: 1.2, rMax: 2.2, vt: [20, 32], drag: 2.4, wind: 0.45, par: 0.25, alpha: 0.7, land: 0, kind: "dot" },
  /* mid */ { rMin: 2.4, rMax: 4, vt: [38, 58], drag: 1.7, wind: 0.75, par: 0.6, alpha: 0.95, land: 0.6, kind: "dot" },
  /* near */ { rMin: 6, rMax: 11, vt: [58, 92], drag: 1.15, wind: 1, par: 1, alpha: 0.96, land: 0.7, kind: "crystal" },
  /* bokeh */ { rMin: 16, rMax: 30, vt: [95, 125], drag: 0.9, wind: 1.2, par: 1.7, alpha: 0.16, land: 0, kind: "bokeh" },
];

const BULB_COLORS = [
  ["255,72,64", "150,18,16"], // laal
  ["255,196,64", "170,104,8"], // sona
  ["70,214,120", "12,110,52"], // hara
  ["80,160,255", "16,70,170"], // neela
  ["255,120,200", "160,30,110"], // gulabi
  ["255,236,190", "190,150,80"], // warm white
];

const BAUBLES = [
  ["#D7262B", "#FF8A84", "#5E0709"], // laal
  ["#D9A42E", "#FFF0B8", "#6B4A0E"], // sona
  ["#1F7A4C", "#8FE3B5", "#06301C"], // emerald
  ["#2F6FD6", "#A9D0FF", "#0B2A63"], // neela
  ["#8A3FD1", "#D9B8FF", "#33105C"], // jamuni
];

const PANEL_SELECTOR = ".section-panel";
/* lights ki ladi + latakte baubles: false = band (sirf barf, saaf look) */
const DECOR = false;

/* ═════════════ ENGINE ═════════════ */
function startEngine(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const root = document.documentElement;
  const lite =
    root.classList.contains("lite") ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2);

  let level = lite ? 2 : 0; // 0 = full, 3 = sabse halka
  const touch = window.matchMedia?.("(pointer: coarse)")?.matches;
  let DPR = 1;
  let W = 0;
  let H = 0;
  let mobile = false;

  /* sprites */
  let SP = null;
  const buildSprites = () => {
    const sc = Math.min(2, Math.max(1, DPR)); // sprite quality
    SP = {
      sc,
      dot: [1, 1.6, 2.4, 3.2, 4].map((r) => spriteDot(r, sc)),
      crystal: [0, 1, 2, 3, 4, 5, 6, 7].map((v) => spriteCrystal(11, sc, v)),
      bokeh: spriteBokeh(30, sc),
      glow: BULB_COLORS.map(([c]) => spriteGlow(c, 26, sc)),
      bulb: BULB_COLORS.map(([c, d]) => spriteBulb(c, d, sc)),
      bauble: BAUBLES.map(([b, l, d]) => spriteBauble(b, l, d, 17, sc)),
      bow: spriteBow(sc),
      glint: spriteGlint(sc),
      ball: spriteBall(sc),
    };
  };

  /* ───── flakes ───── */
  let flakes = [];
  const targetCount = () => {
    const base = clamp(Math.floor((W * H) / 5400), 100, 360); // v6: ghani, sundar barf
    const f = [1, 0.7, 0.45, 0.28][level];
    return Math.max(30, Math.floor(base * f * (mobile ? 0.7 : 1)));
  };
  const pickLayer = () => {
    const r = Math.random();
    if (level <= 1 && !mobile && r > 0.985) return 3;
    return r < 0.5 ? 0 : r < 0.82 ? 1 : 2;
  };
  const spawn = (p, top) => {
    const L = LAYERS[p.l];
    p.r = rand(L.rMin, L.rMax) * (mobile && p.l === 2 ? 0.85 : 1);
    p.x = rand(-20, W + 20);
    p.y = top ? rand(-80, -10) : rand(-20, H);
    p.vt = rand(L.vt[0], L.vt[1]) * (0.85 + p.r / (L.rMax * 4));
    p.vx = 0;
    p.vy = top ? p.vt * 0.4 : p.vt;
    p.ph = rand(0, TAU);
    p.fq = rand(0.6, 1.4) * (p.l === 2 ? 1 : 1.3);
    p.amp = rand(8, 22) * (p.l === 2 ? 1.2 : 0.7);
    p.rot = rand(0, TAU);
    p.rv = rand(-0.8, 0.8);
    p.land = Math.random() < L.land;
    p.v = (Math.random() * 8) | 0;
    p.py = p.y;
    const sz = (p.r - L.rMin) / (L.rMax - L.rMin + 1e-6);
    p.k = L.drag * (1.3 - sz * 0.55); // bada flake → hawa ka asar der se
    p.tl = rand(-0.6, 0.6); // crystal ka jhukaav
    p.tw = 0;
    p.om = rand(2.2, 3.6);
  };
  const syncFlakes = () => {
    const n = targetCount();
    while (flakes.length < n) {
      const p = { l: pickLayer() };
      spawn(p, false);
      flakes.push(p);
    }
    if (flakes.length > n) flakes.length = n;
  };

  /* ───── wind field (turbulence + chalta hua jhonka) ───── */
  let gustX = -1;
  let gustPower = 0;
  let nextGust = rand(5, 10);
  const windAt = (x, y, t) => {
    const base = Math.sin(t * 0.23) * 12 + Math.sin(t * 0.61 + 1.7) * 6;
    const turb =
      Math.sin(x * 0.0041 + t * 1.1) * 8 +
      Math.sin(y * 0.0057 - t * 0.83) * 5 +
      Math.sin((x - y) * 0.0021 + t * 1.6) * 3;
    let gust = 0;
    if (gustPower > 0) {
      /* jhonka screen ke aar-paar chalta hai (front) */
      const d = (x - gustX) / (W * 0.35);
      if (d < 0.2 && d > -1.2) gust = gustPower * Math.exp(-d * d * 2.2);
    }
    return base + turb + gust;
  };

  /* ───── hawa ka grid (screen coords) ───── */
  const AC = 28;
  let agw = 0;
  let agh = 0;
  let AVX = null;
  let AVY = null;
  let TVX = null;
  let TVY = null;
  let aX = 0;
  let aY = 0;
  const buildAir = () => {
    agw = Math.ceil(W / AC) + 2;
    agh = Math.ceil(H / AC) + 2;
    AVX = new Float32Array(agw * agh);
    AVY = new Float32Array(agw * agh);
    TVX = new Float32Array(agw * agh);
    TVY = new Float32Array(agw * agh);
  };
  const airAt = (x, y) => {
    let fx = x / AC;
    let fy = y / AC;
    if (fx < 0) fx = 0;
    if (fy < 0) fy = 0;
    if (fx > agw - 1.01) fx = agw - 1.01;
    if (fy > agh - 1.01) fy = agh - 1.01;
    const ix = fx | 0;
    const iy = fy | 0;
    const tx = fx - ix;
    const ty = fy - iy;
    const i = iy * agw + ix;
    aX = (AVX[i] * (1 - tx) + AVX[i + 1] * tx) * (1 - ty) + (AVX[i + agw] * (1 - tx) + AVX[i + agw + 1] * tx) * ty;
    aY = (AVY[i] * (1 - tx) + AVY[i + 1] * tx) * (1 - ty) + (AVY[i + agw] * (1 - tx) + AVY[i + agw + 1] * tx) * ty;
  };
  const airPush = (x, y, vx, vy, rad, radial) => {
    if (!AVX) return;
    const x0 = Math.max(0, Math.floor((x - rad) / AC));
    const x1 = Math.min(agw - 1, Math.ceil((x + rad) / AC));
    const y0 = Math.max(0, Math.floor((y - rad) / AC));
    const y1 = Math.min(agh - 1, Math.ceil((y + rad) / AC));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const dx = gx * AC - x;
        const dy = gy * AC - y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > rad) continue;
        const f = (1 - d / rad) ** 2;
        const i = gy * agw + gx;
        if (radial) {
          const dd = d || 1;
          AVX[i] += (dx / dd) * vx * f;
          AVY[i] += (dy / dd) * vx * f - vy * f;
        } else {
          AVX[i] += vx * f;
          AVY[i] += vy * f;
        }
      }
    }
  };
  const stepAir = (dt) => {
    const decay = Math.exp(-dt * 1.4);
    for (let y = 1; y < agh - 1; y++) {
      for (let x = 1; x < agw - 1; x++) {
        const i = y * agw + x;
        TVX[i] = ((AVX[i] * 4 + AVX[i - 1] + AVX[i + 1] + AVX[i - agw] + AVX[i + agw]) / 8) * decay;
        TVY[i] = ((AVY[i] * 4 + AVY[i - 1] + AVY[i + 1] + AVY[i - agw] + AVY[i + agw]) / 8) * decay;
      }
    }
    let t = AVX;
    AVX = TVX;
    TVX = t;
    t = AVY;
    AVY = TVY;
    TVY = t;
  };

  /* ───── pointer (mouse / ungli) ───── */
  const ptr = { x: -9999, y: -9999, lx: -9999, ly: -9999, vx: 0, vy: 0, t: 0, burst: 0, bx: 0, by: 0 };
  const held = { on: false, amt: 0 };
  const balls = [];
  const onMove = (e) => {
    const now = performance.now();
    const dt = Math.max(8, now - ptr.t) / 1000;
    if (ptr.t && now - ptr.t < 120) {
      ptr.vx = ptr.vx * 0.6 + ((e.clientX - ptr.x) / dt) * 0.4;
      ptr.vy = ptr.vy * 0.6 + ((e.clientY - ptr.y) / dt) * 0.4;
    } else {
      ptr.vx = 0;
      ptr.vy = 0;
    }
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = now;
  };
  const onDown = (e) => {
    if (!touch && e.pointerType === "mouse" && e.button === 0 && tryScoop(e)) return;
    ptr.burst = 1;
    ptr.bx = e.clientX;
    ptr.by = e.clientY;
  };
  /* barf ka gola uthana (sirf mouse; button/link pe nahi) */
  const surfacesAt = (x, y, pad) => {
    const out = [];
    const sy = window.scrollY;
    const gi = Math.floor((x - ground.left) / ground.cw);
    if (gi >= 0 && gi < ground.n && y > H - ground.h[gi] - pad) out.push([ground, H, gi]);
    for (const s of panels.values()) {
      const top = s.docTop - sy;
      if (top < -20 || top > H + 20 || x < s.left || x > s.left + s.w) continue;
      const ci = Math.floor((x - s.left) / s.cw);
      if (y > top - s.h[ci] - pad && y < top + 6) out.push([s, top, ci]);
    }
    return out;
  };
  const scoopAt = (x, y, pad, rad, want) => {
    let got = 0;
    for (const [s, , ci] of surfacesAt(x, y, pad)) {
      const r = Math.max(1, Math.round(rad / s.cw));
      for (let k = Math.max(0, ci - r); k <= Math.min(s.n - 1, ci + r); k++) {
        const floor = s === ground ? 2.5 : 1.2;
        const take = Math.max(0, (s.h[k] - floor) * 0.8);
        if (take <= 0) continue;
        s.h[k] -= take;
        got += take;
        s.dirty = true;
        if (got >= want) return got;
      }
    }
    return got;
  };
  const tryScoop = (e) => {
    if (e.target?.closest?.("a,button,input,textarea,select,label,[role='button'],[contenteditable]")) return false;
    onMove(e);
    const got = scoopAt(e.clientX, e.clientY, 14, 16, 90);
    if (got < 3) return false;
    held.on = true;
    held.amt = got;
    root.classList.add("xfx-grabbing");
    return true;
  };
  const ballR = (amt) => Math.min(18, 3.5 + Math.sqrt(amt) * 1.5);
  const onUp = () => {
    if (!held.on) return;
    held.on = false;
    root.classList.remove("xfx-grabbing");
    const fresh = performance.now() - ptr.t < 110;
    balls.push({
      x: ptr.x,
      y: ptr.y,
      vx: fresh ? clamp(ptr.vx, -1800, 1800) : 0,
      vy: fresh ? clamp(ptr.vy, -1800, 1800) : 0,
      amt: held.amt,
      r: ballR(held.amt),
      spin: 0,
    });
    held.amt = 0;
  };

  /* ───── scroll ───── */
  let lastScroll = window.scrollY;
  let scrollAcc = 0;
  let scrollVel = 0;
  const onScroll = () => {
    const y = window.scrollY;
    scrollAcc += y - lastScroll;
    lastScroll = y;
  };

  /* ═══ SURFACES (barf jamne wali jagah) ═══ */
  const CELL = 7;
  let ground = null;
  const panels = new Map(); // element → surface
  const makeSurface = (width, maxH, seed) => {
    const n = Math.max(4, Math.round(width / CELL));
    const h = new Float32Array(n);
    for (let i = 0; i < n; i++) h[i] = seed * (0.6 + Math.random() * 0.8);
    return { n, h, tmp: new Float32Array(n), maxH, cw: width / n, w: width };
  };
  const resample = (s, width) => {
    const n = Math.max(4, Math.round(width / CELL));
    if (n === s.n) {
      s.cw = width / n;
      s.w = width;
      return;
    }
    const h = new Float32Array(n);
    for (let i = 0; i < n; i++) h[i] = s.h[Math.min(s.n - 1, Math.floor((i * s.n) / n))];
    s.n = n;
    s.h = h;
    s.tmp = new Float32Array(n);
    s.cw = width / n;
    s.w = width;
  };

  let measureQueued = 0;
  const measure = () => {
    measureQueued = 0;
    const els = document.querySelectorAll(PANEL_SELECTOR);
    const sy = window.scrollY;
    const seen = new Set();
    const panelMax = mobile ? 10 : 15;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 30) return;
      const radius = r.width < 700 ? 20 : 24;
      const left = r.left + radius * 0.6;
      const width = r.width - radius * 1.2;
      let s = panels.get(el);
      if (!s) {
        s = makeSurface(width, panelMax, 2.4);
        panels.set(el, s);
      } else resample(s, width);
      s.left = left;
      s.docTop = r.top + sy + 1;
      s.maxH = panelMax;
      /* barf ka dher panel ke ANDAR ek chhota canvas hai → scroll pe panel ke saath
         chipka rehta hai (koi lag/hilna nahi) */
      const ph = panelMax + 13; // +7: kinare se latakti barf (cornice) ke liye
      if (!s.cv) {
        s.cv = document.createElement("canvas");
        s.cv.className = "xfx-pile";
        s.cv.setAttribute("aria-hidden", "true");
        s.cx = s.cv.getContext("2d");
        el.appendChild(s.cv);
        el.classList.add("has-pile");
        s.dirty = true;
      }
      const cwPx = Math.ceil(width * DPR);
      if (s.cv.width !== cwPx || s.cv.height !== Math.ceil(ph * DPR)) {
        s.cv.width = cwPx;
        s.cv.height = Math.ceil(ph * DPR);
        s.cv.style.width = width + "px";
        s.cv.style.height = ph + "px";
        s.cv.style.left = radius * 0.6 + "px";
        s.cv.style.top = -(panelMax + 4) + "px";
        s.dirty = true;
      }
      seen.add(el);
    });
    panels.forEach((sf, el) => {
      if (!seen.has(el)) {
        sf.cv?.remove();
        el.classList.remove("has-pile");
        panels.delete(el);
      }
    });
  };
  const queueMeasure = () => {
    if (measureQueued) return;
    measureQueued = window.setTimeout(measure, 160);
  };

  /* ═══ CLUMPS + SPINDRIFT (tukde aur udti barf) ═══ */
  const bits = []; // {x,y,vx,vy,r,life,kind}
  const MAX_BITS = 60;
  const addBit = (x, y, vx, vy, r, kind) => {
    if (bits.length >= MAX_BITS) return;
    bits.push({ x, y, vx, vy, r, life: 1, kind });
  };

  const glints = []; // {x, y, life, s}

  /* ═══ GARLAND (verlet rope) ═══ */
  let ropes = [];
  let anchors = [];
  const buildGarland = () => {
    ropes = [];
    const swags = W < 700 ? 2 : W < 1200 ? 3 : 4;
    anchors = [];
    for (let i = 0; i <= swags; i++) anchors.push({ x: (W * i) / swags, y: -3 });
    const N = W < 700 ? 11 : 15;
    for (let s = 0; s < swags; s++) {
      const a = anchors[s];
      const b = anchors[s + 1];
      const span = b.x - a.x;
      const seg = (span / (N - 1)) * (W < 700 ? 1.07 : 1.06);
      const pts = [];
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const x = a.x + span * t;
        const y = a.y + Math.sin(t * Math.PI) * span * 0.12;
        pts.push({ x, y, px: x, py: y, pin: i === 0 || i === N - 1 });
      }
      const bulbs = [];
      for (let i = 1; i < N - 1; i++) {
        bulbs.push({ i, c: (s * 3 + i) % BULB_COLORS.length, ph: rand(0, TAU), sp: rand(0.8, 1.6) });
      }
      ropes.push({ pts, seg, bulbs });
    }
  };

  const stepRope = (rope, dt, t) => {
    const g = 1400;
    const iters = level >= 2 ? 3 : 6;
    const pts = rope.pts;
    const dt2 = dt * dt;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.pin) continue;
      const vx = (p.x - p.px) * 0.982;
      const vy = (p.y - p.py) * 0.982;
      p.px = p.x;
      p.py = p.y;
      const w = windAt(p.x, 40, t) * 3.2;
      let fx = w;
      let fy = g;
      /* mouse se dhakka */
      const dx = p.x - ptr.x;
      const dy = p.y - (ptr.y + window.scrollY);
      const d2 = dx * dx + dy * dy;
      if (d2 < 3600 && performance.now() - ptr.t < 140) {
        const f = 1 - Math.sqrt(d2) / 60;
        fx += ptr.vx * 18 * f;
        fy += ptr.vy * 18 * f;
      }
      p.x += vx + fx * dt2;
      p.y += vy + fy * dt2;
    }
    const seg = rope.seg;
    for (let k = 0; k < iters; k++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
        const diff = (d - seg) / d;
        const ox = dx * 0.5 * diff;
        const oy = dy * 0.5 * diff;
        if (!a.pin) {
          a.x += ox;
          a.y += oy;
        }
        if (!b.pin) {
          b.x -= ox;
          b.y -= oy;
        }
      }
    }
  };

  /* ═══ ORNAMENTS (pendulum) ═══ */
  let orns = [];
  const buildOrnaments = () => {
    orns = [];
    if (W < 760) return;
    const inner = anchors.slice(1, -1);
    const spots = inner.length ? inner : [{ x: W / 2, y: -3 }];
    spots.forEach((a, i) => {
      orns.push({ ax: a.x, ay: 4, L: 70 + ((i * 37) % 3) * 22, th: rand(-0.2, 0.2), w: 0, b: i % BAUBLES.length, s: 0.9 + ((i * 13) % 3) * 0.12 });
      if (W > 1300) {
        orns.push({ ax: a.x + 34, ay: 4, L: 44 + (i % 2) * 18, th: rand(-0.2, 0.2), w: 0, b: (i + 2) % BAUBLES.length, s: 0.72 });
      }
    });
  };
  const stepOrn = (o, dt, t) => {
    const g = 1200;
    const bx = o.ax + Math.sin(o.th) * o.L;
    const by = o.ay + Math.cos(o.th) * o.L;
    let torque = -(g / o.L) * Math.sin(o.th) - 1.1 * o.w;
    torque += (windAt(bx, by, t) * 0.9) / o.L;
    const dx = bx - ptr.x;
    const dy = by - (ptr.y + window.scrollY);
    if (dx * dx + dy * dy < 2500 && performance.now() - ptr.t < 140) {
      torque += (ptr.vx * 0.9) / o.L;
    }
    o.w += torque * dt;
    o.th += o.w * dt;
    o.th = clamp(o.th, -1.1, 1.1);
  };

  /* ═══ sizing ═══ */
  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    mobile = W < 700;
    const want = Math.min(window.devicePixelRatio || 1, level >= 2 ? 1 : 1.25); // v23: halka
    const dprChanged = want !== DPR || !SP;
    DPR = want;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (dprChanged) buildSprites();
    if (!ground) ground = makeSurface(W + 20, mobile ? 22 : 34, 8);
    else resample(ground, W + 20);
    ground.maxH = mobile ? 22 : 34;
    ground.left = -10;
    syncFlakes();
    buildAir();
    buildGarland();
    buildOrnaments();
    measure();
  };

  /* ═══ deposit + surface physics ═══ */
  const deposit = (s, x, amt) => {
    const i = Math.floor((x - s.left) / s.cw);
    if (i < 0 || i >= s.n) return false;
    /* gol kinaaron pe kam jamti hai */
    const edge = Math.min(i, s.n - 1 - i);
    const cap = s.maxH * (edge < 3 ? 0.45 + edge * 0.18 : 1);
    const h = s.h;
    h[i] = Math.min(cap, h[i] + amt * 0.5);
    if (i > 0) h[i - 1] = Math.min(cap, h[i - 1] + amt * 0.25);
    if (i < s.n - 1) h[i + 1] = Math.min(cap, h[i + 1] + amt * 0.25);
    return true;
  };

  const settle = (s, screenTop, isGround, gustNow) => {
    const h = s.h;
    const n = s.n;
    const maxStep = s.cw * 0.62; // angle of repose ≈ 32°
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n - 1; i++) {
        const d = h[i] - h[i + 1];
        if (d > maxStep) {
          const m = (d - maxStep) * 0.25;
          h[i] -= m;
          h[i + 1] += m;
        } else if (d < -maxStep) {
          const m = (-d - maxStep) * 0.25;
          h[i] += m;
          h[i + 1] -= m;
        }
      }
    }
    /* pighalna (dusting kabhi khatam nahi) */
    const floor = isGround ? 3 : 1.6;
    for (let i = 0; i < n; i++) if (h[i] > floor) h[i] -= (h[i] - floor) * 0.0007;

    if (screenTop < -40 || screenTop > H + 40) return;

    /* kinaare se tukda tootna */
    if (!isGround) {
      for (const i of [0, n - 1]) {
        if (h[i] > s.maxH * 0.42 && Math.random() < 0.06) {
          const take = h[i] * 0.55;
          h[i] -= take;
          const x = s.left + (i + 0.5) * s.cw;
          addBit(x + (i === 0 ? -3 : 3), screenTop - 2, (i === 0 ? -1 : 1) * rand(10, 30), rand(-10, 10), clamp(take * 0.9, 2.5, 6), "clump");
        }
      }
    }
    /* tez hawa → upar se barf udna (spindrift) */
    if (gustNow > 45 && level <= 1 && Math.random() < 0.5) {
      const i = (Math.random() * n) | 0;
      if (h[i] > 3) {
        h[i] -= 0.25;
        addBit(s.left + i * s.cw, screenTop - h[i], gustNow * 0.6, rand(-30, -8), rand(0.8, 1.8), "drift");
      }
    }
    /* chamak (glint) */
    if (isGround && level <= 1 && Math.random() < 0.08 && glints.length < 10) {
      const i = (Math.random() * n) | 0;
      if (h[i] > 2.5) glints.push({ x: s.left + (i + 0.5) * s.cw, top: s, i, life: 1, sc: rand(0.6, 1.1), g: isGround });
    }
  };

  /* smooth barf ka dher draw */
  const drawSurface = (s, baseY, c = ctx, x0 = s.left) => {
    const h = s.h;
    const n = s.n;
    const cw = s.cw;
    const ctx = c;
    ctx.beginPath();
    ctx.moveTo(x0, baseY + 2);
    ctx.lineTo(x0, baseY - h[0] * 0.6);
    let px = x0;
    let py = baseY - h[0];
    for (let i = 1; i < n; i++) {
      const x = x0 + (i + 0.5) * cw;
      const y = baseY - h[i];
      ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    const xe = x0 + s.w;
    ctx.quadraticCurveTo(px, py, xe, baseY - h[n - 1] * 0.6);
    ctx.lineTo(xe, baseY + 2);
    ctx.closePath();
  };

  /* panel ka dher: upar gol dher + kinare se thodi latakti barf (cornice) + naram parchhai */
  const drawPile = (s, c, base) => {
    const h = s.h;
    const n = s.n;
    const cw = s.cw;
    if (!s.dr || s.dr.length !== n) {
      s.dr = new Float32Array(n);
      for (let i = 0; i < n; i++) s.dr[i] = 0.5 + Math.random();
    }
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, s.w + 2, base + 12);
    /* panel ke upar padti parchhai */
    c.fillStyle = "rgba(60,90,140,0.10)";
    c.beginPath();
    c.moveTo(0, base);
    for (let i = 0; i < n; i++) {
      const lip = Math.min(5, h[i] * 0.22) * s.dr[i];
      c.lineTo((i + 0.5) * cw, base + 1.5 + lip + 2);
    }
    c.lineTo(s.w, base);
    c.closePath();
    c.fill();
    /* dher + latakta hona (ek hi shape) */
    c.beginPath();
    c.moveTo(0, base - h[0] * 0.55);
    let px = 0;
    let py = base - h[0] * 0.55;
    for (let i = 1; i < n; i++) {
      const x = (i + 0.5) * cw;
      const y = base - h[i];
      c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    c.quadraticCurveTo(px, py, s.w, base - h[n - 1] * 0.55);
    /* neeche: gol lehar jaise barf kinare se latki ho */
    let lx = s.w;
    let ly = base + 1;
    for (let i = n - 1; i >= 0; i--) {
      const x = (i + 0.5) * cw;
      const lip = Math.min(5, h[i] * 0.22) * s.dr[i];
      const y = base + 1 + lip;
      c.quadraticCurveTo(lx, ly, (lx + x) / 2, (ly + y) / 2);
      lx = x;
      ly = y;
    }
    c.quadraticCurveTo(lx, ly, 0, base + 1);
    c.closePath();
    if (!s.fill) {
      s.fill = c.createLinearGradient(0, base - s.maxH, 0, base + 6);
      s.fill.addColorStop(0, "#FFFFFF");
      s.fill.addColorStop(0.55, "#F4F8FE");
      s.fill.addColorStop(0.85, "#DCE6F4");
      s.fill.addColorStop(1, "#C9D8EC");
    }
    c.fillStyle = s.fill;
    c.fill();
    /* sirf upar ki kinari pe halki neeli line (barf ka kinara dikhe, cream pe bhi) */
    c.beginPath();
    c.moveTo(0, base - h[0] * 0.55);
    px = 0;
    py = base - h[0] * 0.55;
    for (let i = 1; i < n; i++) {
      const x = (i + 0.5) * cw;
      const y = base - h[i];
      c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    c.quadraticCurveTo(px, py, s.w, base - h[n - 1] * 0.55);
    c.strokeStyle = "rgba(96,124,168,0.5)";
    c.lineWidth = 1;
    c.stroke();
    /* upar chandni jaisi safed chamak */
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.lineWidth = 0.8;
    c.translate(0, 1.2);
    c.stroke();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
  };

  let snowFill = null;
  const fillFor = (topY, botY) => {
    const g = ctx.createLinearGradient(0, topY, 0, botY);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.5, "#F1F6FD");
    g.addColorStop(1, "#C4D5EB");
    return g;
  };

  /* ═══ main loop ═══ */
  let raf = 0;
  let running = false;
  let lastT = 0;
  let lastDraw = 0;
  let simT = 0;
  let frameNo = 0;
  let workAvg = 4;
  let goodFor = 0;

  const drawFlake = (p, L) => {
    if (L.kind === "dot") {
      const spr = SP.dot[clamp(Math.round(p.r) - 1, 0, 4)];
      const d = p.r * 2.7;
      ctx.drawImage(spr, p.x - d / 2, p.y - d / 2, d, d);
    } else if (L.kind === "crystal") {
      const spr = SP.crystal[p.v];
      const d = p.r * 2.2;
      /* 3D tumble: ghoomte hue patla hota hai */
      const sx = level >= 2 ? 1 : 0.3 + 0.7 * Math.abs(Math.cos(p.tl * 1.3));
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      ctx.setTransform(c * sx * DPR, s * sx * DPR, -s * DPR, c * DPR, p.x * DPR, p.y * DPR);
      ctx.drawImage(spr, -d / 2, -d / 2, d, d);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    } else {
      const d = p.r * 2;
      ctx.drawImage(SP.bokeh, p.x - p.r, p.y - p.r, d, d);
    }
  };

  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    /* 60fps cap (120Hz screen pe battery bachao) */
    if (now - lastDraw < 15.5) return;
    lastDraw = now;
    const t0 = performance.now();
    let dt = (now - lastT) / 1000;
    lastT = now;
    if (dt > 0.05) dt = 0.05;
    if (dt <= 0) return;
    simT += dt;
    frameNo++;

    /* gust schedule */
    nextGust -= dt;
    if (nextGust <= 0 && gustPower <= 0) {
      gustPower = rand(50, 95) * (Math.random() < 0.5 ? -1 : 1);
      gustX = gustPower > 0 ? -W * 0.3 : W * 1.3;
      nextGust = rand(7, 14);
    }
    if (gustPower !== 0) {
      gustX += (gustPower > 0 ? 1 : -1) * W * 0.45 * dt;
      if (gustX > W * 1.6 || gustX < -W * 0.6) gustPower = 0;
    }
    const gustNow = Math.abs(gustPower) > 0 ? Math.abs(windAt(W / 2, H / 2, simT)) : 0;

    /* scroll → parallax + hawa */
    const sDelta = scrollAcc;
    scrollAcc = 0;
    scrollVel = scrollVel * 0.85 + (sDelta / dt) * 0.15 * 0.016;
    const sy = window.scrollY;

    const ptrActive = now - ptr.t < 140;
    const pvx = ptr.vx;
    const pvy = ptr.vy;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* ── 0. hawa: mouse ka raasta hawa chalata hai, click = poof ── */
    if (ptrActive && ptr.lx > -9000) {
      const dx = ptr.x - ptr.lx;
      const dy = ptr.y - ptr.ly;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 18));
      for (let s = 1; s <= steps; s++) {
        const x = ptr.lx + (dx * s) / steps;
        const y = ptr.ly + (dy * s) / steps;
        airPush(x, y, pvx * 0.1, pvy * 0.1, 80, false);
        if (held.on) {
          const got = scoopAt(x, y, 10, 12, 140 - held.amt);
          held.amt = Math.min(140, held.amt + got);
        }
      }
    }
    ptr.lx = ptr.x;
    ptr.ly = ptr.y;
    if (ptr.burst) {
      airPush(ptr.bx, ptr.by, 560, 140, 170, true);
      ptr.burst = 0;
    }
    stepAir(dt);

    /* ── 1. flakes update ── */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      const L = LAYERS[p.l];
      p.py = p.y;
      p.ph += p.fq * dt;
      airAt(p.x, p.y);
      let flutter = 0;
      let ax = windAt(p.x, p.y, simT) * L.wind + aX * L.wind;
      let ay = p.vt + aY * L.wind;
      if (L.kind === "crystal") {
        /* patte ki tarah dolna: jhuka → side mein sarakna + tez girna */
        p.tw += (-p.om * p.om * p.tl - 1.0 * p.tw + (Math.random() - 0.5) * 16 + aX * 0.02) * dt;
        p.tl = clamp(p.tl + p.tw * dt, -1.3, 1.3);
        flutter = Math.sin(p.tl) * p.vt * 0.85;
        ay *= 1 + 0.32 * Math.abs(Math.sin(p.tl));
      } else {
        flutter = Math.sin(p.ph) * p.amp;
        ay += Math.cos(p.ph * 2) * p.vt * 0.08;
      }
      ax += flutter;
      /* drag: hawa ke saath relative velocity → flake ka size tay karta hai kitni jaldi */
      const k = Math.min(1, p.k * dt);
      p.vx += (ax - p.vx) * k;
      p.vy += (ay - p.vy) * k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += (p.rv + (L.kind === "crystal" ? p.tw * 0.25 : flutter * 0.01)) * dt;

      if (p.x < -40) p.x += W + 80;
      else if (p.x > W + 40) p.x -= W + 80;
      if (p.y > H + 30 || p.y < -260) {
        spawn(p, true);
        continue;
      }

      /* landing */
      if (p.land && p.vy > 0) {
        const gi = Math.floor((p.x - ground.left) / ground.cw);
        if (gi >= 0 && gi < ground.n && p.y + p.r * 0.4 >= H - ground.h[gi]) {
          deposit(ground, p.x, p.r * p.r * 0.09);
          spawn(p, true);
          continue;
        }
        let landed = false;
        for (const s of panels.values()) {
          const top = s.docTop - sy;
          if (top < 0 || top > H) continue;
          if (p.x < s.left || p.x > s.left + s.w) continue;
          const ci = Math.floor((p.x - s.left) / s.cw);
          const surf = top - s.h[ci];
          if (p.py <= surf && p.y >= surf - 1) {
            deposit(s, p.x, p.r * p.r * 0.17);
            landed = true;
            break;
          }
        }
        if (landed) {
          spawn(p, true);
          continue;
        }
      }
    }

    /* ── 2. far + mid flakes draw (peeche) ── */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      if (p.l > 1) continue;
      ctx.globalAlpha = LAYERS[p.l].alpha;
      drawFlake(p, LAYERS[p.l]);
    }
    ctx.globalAlpha = 1;

    /* ── 3. surfaces ── */
    const doSettle = frameNo % 6 === 0;
    if (doSettle) settle(ground, H, true, gustNow);
    for (const s of panels.values()) {
      const top = s.docTop - sy;
      if (top < -40 || top > H + 40) continue; // screen se bahar → kuch nahi
      if (doSettle) {
        settle(s, top, false, gustNow);
        /* v23: dher dheere badalta hai → har 3rd settle pe hi dobara bano (≈3 baar/sec) */
        if (frameNo % 18 === 0) s.dirty = true;
      }
      /* mouse dher pe se dheere guzre → barf side mein khisakti hai (Claude jaisa
         saaf raasta banta hai, phir girti barf use dheere dheere bhar deti hai) */
      const pAge = now - ptr.t;
      const pSpeed = Math.abs(ptr.vx) + Math.abs(ptr.vy);
      if (!held.on && pAge < 90 && pSpeed > 15 && pSpeed <= 250 && ptr.x > s.left && ptr.x < s.left + s.w) {
        const ci = Math.floor((ptr.x - s.left) / s.cw);
        const surf = top - s.h[ci];
        if (ptr.y > surf - 6 && ptr.y < top + 4) {
          const dir = ptr.vx >= 0 ? 1 : -1;
          for (let k = Math.max(0, ci - 1); k <= Math.min(s.n - 1, ci + 1); k++) {
            const take = Math.max(0, s.h[k] - 0.6) * 0.3;
            if (take < 0.05) continue;
            s.h[k] -= take;
            const a = Math.min(s.n - 1, Math.max(0, k + dir * 3));
            const b2 = Math.min(s.n - 1, Math.max(0, k - dir * 3));
            s.h[a] = Math.min(s.maxH, s.h[a] + take * 0.55);
            s.h[b2] = Math.min(s.maxH, s.h[b2] + take * 0.3);
            if (Math.random() < 0.25) addBit(s.left + (k + 0.5) * s.cw, top - s.h[k] - 2, ptr.vx * 0.3 + rand(-15, 15), -rand(20, 60), rand(0.8, 1.6), "puff");
          }
          s.dirty = true;
        }
      }
      /* mouse/ungli dher pe se tezi se guzre → barf jhad ke udti hai */
      if (!held.on && pAge < 90 && pSpeed > 250 && ptr.x > s.left && ptr.x < s.left + s.w) {
        const ci = Math.floor((ptr.x - s.left) / s.cw);
        const surf = top - s.h[ci];
        if (ptr.y > surf - 10 && ptr.y < top + 6) {
          for (let k = Math.max(0, ci - 2); k <= Math.min(s.n - 1, ci + 2); k++) {
            const take = s.h[k] * 0.45;
            if (take < 0.4) continue;
            s.h[k] -= take;
            addBit(s.left + (k + 0.5) * s.cw, top - s.h[k] - 2, ptr.vx * 0.35 + rand(-25, 25), Math.min(-40, ptr.vy * 0.2) - rand(30, 90), clamp(take * 0.7, 1.5, 4.5), "clump");
          }
          s.dirty = true;
        }
      }
      if (s.dirty && s.cx) {
        s.dirty = false;
        drawPile(s, s.cx, s.maxH + 4);
      }
    }
    drawSurface(ground, H);
    if (!snowFill || frameNo % 120 === 1) snowFill = fillFor(H - ground.maxH, H);
    ctx.fillStyle = snowFill;
    ctx.fill();
    ctx.strokeStyle = "rgba(96,124,168,0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    /* glints */
    if (glints.length) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = glints.length - 1; i >= 0; i--) {
        const gl = glints[i];
        gl.life -= dt * 1.6;
        if (gl.life <= 0) {
          glints.splice(i, 1);
          continue;
        }
        const top = gl.g ? H : gl.top.docTop - sy;
        const y = top - gl.top.h[Math.min(gl.i, gl.top.n - 1)] + 1;
        const a = Math.sin(gl.life * Math.PI);
        const d = 12 * gl.sc * (0.6 + a * 0.6);
        ctx.globalAlpha = a;
        ctx.drawImage(SP.glint, gl.x - d / 2, y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    /* ── 4. clumps + spindrift ── */
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      if (b.kind === "clump") {
        b.vy += 900 * dt;
        b.vx *= 0.99;
      } else if (b.kind === "drift") {
        b.vx += (windAt(b.x, b.y, simT) - b.vx) * dt * 2;
        b.vy += (12 - b.vy) * dt;
        b.life -= dt * 0.7;
      } else {
        b.vy += 300 * dt;
        b.life -= dt * 1.4;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt - sDelta;
      if (b.kind === "clump") {
        const gi = Math.floor((b.x - ground.left) / ground.cw);
        if (b.y >= H - (ground.h[gi] || 0)) {
          deposit(ground, b.x, b.r * 1.2);
          for (let k = 0; k < 5; k++) addBit(b.x, b.y - 2, rand(-60, 60), rand(-140, -40), rand(0.8, 1.6), "puff");
          bits.splice(i, 1);
          continue;
        }
      }
      if (b.life <= 0 || b.y > H + 20 || b.x < -30 || b.x > W + 30) {
        bits.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.kind === "clump" ? 1 : b.life * 0.9;
      const spr = SP.dot[Math.min(4, Math.max(0, Math.round(b.r) - 1))];
      const d = b.r * 2.4;
      ctx.drawImage(spr, b.x - d / 2, b.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;

    /* ── 4b. phenke hue barf ke gole ── */
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      airAt(b.x, b.y);
      b.vy += 1350 * dt;
      const sp = Math.hypot(b.vx, b.vy);
      const drag = 1 + 0.0011 * sp * dt * (14 / b.r);
      b.vx = (b.vx + aX * dt * 2) / drag;
      b.vy /= drag;
      const py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt - sDelta;
      b.spin += b.vx * dt * 0.05;
      let hit = null;
      const gi = Math.floor((b.x - ground.left) / ground.cw);
      if (b.y + b.r * 0.5 >= H - (ground.h[gi] || 0)) hit = [ground, gi, H - (ground.h[gi] || 0)];
      else if (b.x < b.r || b.x > W - b.r) hit = [null, 0, b.y];
      else if (b.vy > 0) {
        for (const s of panels.values()) {
          const top = s.docTop - sy;
          if (top < 0 || top > H || b.x < s.left || b.x > s.left + s.w) continue;
          const ci = Math.floor((b.x - s.left) / s.cw);
          const surf = top - s.h[ci];
          if (py + b.r * 0.5 <= surf + 2 && b.y + b.r * 0.5 >= surf) {
            hit = [s, ci, surf];
            break;
          }
        }
      }
      if (hit) {
        const [s, , hy] = hit;
        /* bikhar ke: aadhi barf wahin jam jaati hai, baaki tukde udte hain */
        if (s) {
          deposit(s, b.x, b.amt * 0.35);
          deposit(s, b.x - s.cw * 2, b.amt * 0.12);
          deposit(s, b.x + s.cw * 2, b.amt * 0.12);
          s.dirty = true;
        }
        const n = Math.min(24, 6 + b.amt * 0.4);
        for (let k = 0; k < n; k++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
          const v = rand(60, 280);
          bits.length < MAX_BITS + 30 && bits.push({ x: b.x, y: hy - 2, vx: Math.cos(a) * v + b.vx * 0.1, vy: Math.sin(a) * v, r: rand(1.2, 3.4), life: 1, kind: k % 3 ? "puff" : "clump" });
        }
        airPush(b.x, hy, 380, 60, 100, true);
        balls.splice(i, 1);
        continue;
      }
      if (b.y > H + 40) {
        balls.splice(i, 1);
        continue;
      }
      const d = b.r * 2.2;
      const c = Math.cos(b.spin);
      const sn = Math.sin(b.spin);
      ctx.setTransform(c * DPR, sn * DPR, -sn * DPR, c * DPR, b.x * DPR, b.y * DPR);
      ctx.drawImage(SP.ball, -d / 2, -d / 2, d, d);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    if (held.on && ptr.x > -9000) {
      const d = ballR(held.amt) * 2.2;
      ctx.drawImage(SP.ball, ptr.x - d / 2, ptr.y - d / 2, d, d);
    }

    /* ── 5. garland + ornaments: v21 mein band (Claude jaisa saaf look — sirf barf) ── */
    const atTop = DECOR && sy < 260;
    if (atTop) {
      for (const rope of ropes) stepRope(rope, dt, simT);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const rope of ropes) {
        const pts = rope.pts;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y - sy);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y - sy, mx, my - sy);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y - sy);
        ctx.strokeStyle = "#163B28";
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.strokeStyle = "rgba(140,200,160,0.35)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      /* lights pattern: 0 steady, 1 chase, 2 twinkle */
      const mode = Math.floor(simT / 12) % 3;
      ctx.globalCompositeOperation = "lighter";
      let bi = 0;
      const glowPass = level <= 2;
      for (const rope of ropes) {
        for (const b of rope.bulbs) {
          const p = rope.pts[b.i];
          let k;
          if (mode === 0) k = 0.8 + Math.sin(simT * b.sp + b.ph) * 0.12;
          else if (mode === 1) k = 0.35 + 0.65 * Math.max(0, Math.sin(simT * 4 - bi * 0.55));
          else k = 0.3 + 0.7 * Math.max(0, Math.sin(simT * b.sp * 2.3 + b.ph)) ** 3;
          b.k = k;
          bi++;
          if (!glowPass) continue;
          const d = 52 * (0.65 + k * 0.5);
          ctx.globalAlpha = k * 0.85;
          ctx.drawImage(SP.glow[b.c], p.x - d / 2, p.y - sy + 12 - d / 2, d, d);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      const bw = 12;
      const bh = 22;
      for (const rope of ropes) {
        const pts = rope.pts;
        for (const b of rope.bulbs) {
          const p = pts[b.i];
          const q = pts[b.i + 1];
          const ang = Math.atan2(q.y - p.y, q.x - p.x) * 0.35;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          ctx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, p.x * DPR, (p.y - sy) * DPR);
          ctx.globalAlpha = 0.72 + (b.k || 0.8) * 0.28;
          ctx.drawImage(SP.bulb[b.c], -bw / 2 - 2 / SP.sc, -2, bw + 4 / SP.sc, bh + 4 / SP.sc);
        }
      }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalAlpha = 1;

      /* ── 6. ornaments ── */
      for (const o of orns) {
        stepOrn(o, dt, simT);
        const ex = o.ax + Math.sin(o.th) * o.L;
        const ey = o.ay + Math.cos(o.th) * o.L - sy;
        ctx.strokeStyle = "rgba(200,170,90,0.9)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(o.ax, o.ay - sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        const spr = SP.bauble[o.b];
        const sc = (o.s * 1) / SP.sc;
        const c = Math.cos(-o.th) * sc;
        const s = Math.sin(-o.th) * sc;
        ctx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, ex * DPR, ey * DPR);
        ctx.drawImage(spr.canvas, -spr.ox, -spr.oy);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      }

      /* ribbons on anchors */
      for (let i = 0; i < anchors.length; i++) {
        const a = anchors[i];
        const bwid = SP.bow.width / SP.sc;
        const bhei = SP.bow.height / SP.sc;
        if (W < 700 && (i === 0 || i === anchors.length - 1)) continue;
        ctx.drawImage(SP.bow, a.x - bwid / 2, a.y - sy - 6, bwid, bhei);
      }
    }

    /* ── 7. near crystals + bokeh (aage) ── */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      if (p.l < 2) continue;
      ctx.globalAlpha = LAYERS[p.l].alpha;
      drawFlake(p, LAYERS[p.l]);
    }
    ctx.globalAlpha = 1;

    /* ── auto quality ── */
    const work = performance.now() - t0;
    workAvg = workAvg * 0.95 + work * 0.05;
    if (frameNo % 90 === 0) {
      if (workAvg > 8.5 && level < 3) {
        level++;
        goodFor = 0;
        resize();
      } else if (workAvg < 3.2 && level > (lite ? 2 : 0)) {
        goodFor++;
        if (goodFor > 6) {
          level--;
          goodFor = 0;
          resize();
        }
      } else goodFor = 0;
    }
  };

  const start = () => {
    if (running) return;
    running = true;
    lastT = performance.now();
    lastDraw = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const shouldRun = () => !document.hidden && !document.body.classList.contains("modal-open");
  const sync = () => {
    if (shouldRun()) {
      canvas.style.visibility = "visible";
      start();
    } else {
      stop();
      canvas.style.visibility = "hidden";
    }
  };

  /* setup */
  resize();
  let resizeT = 0;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(resize, 140);
  };
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  const onTouch = (e) => e.touches[0] && onMove(e.touches[0]);
  if (!touch) window.addEventListener("pointermove", onMove, { passive: true });
  else window.addEventListener("touchmove", onTouch, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });
  document.addEventListener("visibilitychange", sync);
  const mo = new MutationObserver(sync);
  mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  let ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(queueMeasure);
    const pc = document.querySelector(".page-content") || document.body;
    ro.observe(pc);
  }
  const remeasure = window.setInterval(() => running && queueMeasure(), 2500);
  sync();

  return () => {
    stop();
    clearTimeout(resizeT);
    clearTimeout(measureQueued);
    clearInterval(remeasure);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    root.classList.remove("xfx-grabbing");
    document.removeEventListener("visibilitychange", sync);
    mo.disconnect();
    ro?.disconnect();
    panels.forEach((sf, el) => {
      sf.cv?.remove();
      el.classList.remove("has-pile");
    });
  };
}

/* ═════════════ COMPONENT ═════════════ */
const ChristmasFX = memo(function ChristmasFX() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    let stop = null;
    /* first paint ke baad shuru (page load fast rahe) */
    const boot = () => {
      stop = startEngine(canvas);
    };
    let id;
    if ("requestIdleCallback" in window) id = window.requestIdleCallback(boot, { timeout: 900 });
    else id = window.setTimeout(boot, 250);
    return () => {
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(id);
      clearTimeout(id);
      stop?.();
    };
  }, []);
  return <canvas ref={ref} className="xfx-canvas" aria-hidden="true" />;
});

export default ChristmasFX;