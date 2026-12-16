"use client";

/* ════════════════════════════════════════════════════════════════════
   SHARX · Christmas Banner (announcement.js) — v9 "sab code se"
   ────────────────────────────────────────────────────────────────────
   1 Dec - 6 Jan (ya ?xmas=1). KOI IMAGE NAHI — poora scene code se:
     · Per-pixel aasmaan: chaand ki dhundhli roshni, patle baadal, film grain
     · Per-pixel chaand: asli maria ki jagah, craters (Tycho, Copernicus),
       khurdurahat, gole ki golai, chaaron taraf bloom
     · Taare: rang, chamak alag alag, baadal/chaand ki roshni mein chhupte
     · Jungle 3 parton mein, har part ke beech dhundh (door = neela)
       Har spruce: jhuki daaliyon ki parten, har part pe barf, suiyon ka kinara
     · Per-pixel barf ki zameen: drifts/tile, roshni, door dhundh, chaand
       ki seedh mein chamak, khidki aur tree ki garam roshni barf pe
     · Lakdi ke latthon ka cabin (3/4 view): latthon ke gol sire, gaara,
       moti latakti barf wali chhat, kandeel (icicles), patthar ki chimney,
       garam khidkiyaan + darwaza
     · Sajja spruce: garland lights (bloom), kaanch ki baubles, sitara
     · Neeche 3D gifts ka dher (girte NAHI)
     · Vignette + grain (camera jaisa)
   Live (upar canvas): 3 gehraiyon ki barf (bokeh, hawa, jhonke, drag),
   mouse/ungli se barf hatti, chimney ka dhuaan, khidki mein aag ki
   timtimahat, lights/taare timtimaate, barf ke crystal, halke baadal,
   Santa ki sleigh har ~26s chaand ke saamne se.
   Scene ek baar banta hai (naap badle to dobara). Banner screen se bahar /
   tab chhupa / game khula → loop band. Phone pe 30fps. Lite/reduce-motion
   → sirf still scene.
════════════════════════════════════════════════════════════════════ */

import React, { memo, useEffect, useRef, useState } from "react";
import "./announcement.css";

/* ───────── purana (off-season) text ───────── */
const LINES = [
  ["Behind", "the", "scenes,"],
  ["beyond", "expectations."],
  ["The", "next", "chapter", "is", "worth", "the", "wait."],
];
const FULL_TEXT = "Behind the scenes, beyond expectations. The next chapter is worth the wait.";
let wc = 0;
const INDEXED = LINES.map((words) => words.map((word) => ({ word, i: wc++ })));

function isHolidaySeason(date = new Date()) {
  if (typeof window !== "undefined") {
    const f = new URLSearchParams(window.location.search).get("xmas");
    if (f === "1") return true;
    if (f === "0") return false;
  }
  const m = date.getMonth();
  return m === 11 || (m === 0 && date.getDate() <= 6);
}

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ═════════════ GIFT SPRITES ═════════════ */
const GIFT_STYLES = [
  { box: "#B3192A", rib: ["#F3D58A", "#B8862E"], pat: "none", sheen: 0.18 },           // gehra laal + sunehri satin
  { box: "#1D5C3E", rib: ["#D83A3A", "#8C1A1E"], pat: "plaid", sheen: 0.08 },          // hara plaid + laal
  { box: "#B48A5E", rib: ["#F4F1EA", "#BDB6A8"], pat: "kraft", sheen: 0.04, twine: 1 }, // bhoora kraft kaagaz + safed dori
  { box: "#1F3566", rib: ["#E6EBF2", "#9EAAC0"], pat: "snow", sheen: 0.12 },           // neela + chaandi barf ke phool
  { box: "#EFE9DD", rib: ["#C21E2C", "#7E1019"], pat: "stripe", sheen: 0.1 },          // safed + laal dhaariyaan
  { box: "#C79A2E", rib: ["#9E1B26", "#5E0E15"], pat: "foil", sheen: 0.32 },           // sunehri foil
  { box: "#6B1E2E", rib: ["#E9C979", "#A67B2C"], pat: "dots", sheen: 0.1 },            // maroon + sunehri bindi
];

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (k >= 0) {
    r += (255 - r) * k;
    g += (255 - g) * k;
    b += (255 - b) * k;
  } else {
    r *= 1 + k;
    g *= 1 + k;
    b *= 1 + k;
  }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
};

/* ek face (0..W, 0..H) pe kaagaz ka design */
function paperPattern(g, W, H, st, seed) {
  let s = seed;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = st.box;
  g.fillRect(-1, -1, W + 2, H + 2);
  const u = Math.max(W, H);
  if (st.pat === "plaid") {
    g.fillStyle = "rgba(0,0,0,0.22)";
    for (let x = -2; x < W; x += u * 0.28) g.fillRect(x, 0, u * 0.1, H);
    for (let y = -2; y < H; y += u * 0.28) g.fillRect(0, y, W, u * 0.1);
    g.fillStyle = "rgba(200,40,40,0.55)";
    for (let x = u * 0.05; x < W; x += u * 0.28) g.fillRect(x, 0, Math.max(0.8, u * 0.025), H);
    for (let y = u * 0.05; y < H; y += u * 0.28) g.fillRect(0, y, W, Math.max(0.8, u * 0.025));
  } else if (st.pat === "kraft") {
    /* kraft kaagaz ke resho ki halki dhaariyaan */
    for (let i = 0; i < W * H * 0.08; i++) {
      g.fillStyle = R() > 0.5 ? "rgba(255,240,215,0.07)" : "rgba(70,40,15,0.08)";
      g.fillRect(R() * W, R() * H, 1 + R() * 3, 0.6);
    }
  } else if (st.pat === "snow") {
    g.strokeStyle = "rgba(225,232,245,0.55)";
    g.lineWidth = 0.6;
    for (let i = 0; i < (W * H) / 70; i++) {
      const x = R() * W;
      const y = R() * H;
      const r = 1.2 + R() * 1.4;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.stroke();
    }
  } else if (st.pat === "stripe") {
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.strokeStyle = "rgba(190,30,44,0.85)";
    g.lineWidth = Math.max(1.2, u * 0.07);
    for (let i = -H; i < W + H; i += u * 0.2) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + H * 0.8, H);
      g.stroke();
    }
    g.restore();
  } else if (st.pat === "dots") {
    g.fillStyle = "rgba(233,201,121,0.7)";
    const step = Math.max(4, u * 0.16);
    for (let y = step * 0.4, row = 0; y < H; y += step, row++) {
      for (let x = (row % 2 ? step * 0.5 : 0) + step * 0.3; x < W; x += step) {
        g.beginPath();
        g.arc(x, y, Math.max(0.6, u * 0.025), 0, TAU);
        g.fill();
      }
    }
  } else if (st.pat === "foil") {
    /* foil: chamakdaar lehrein */
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, "rgba(255,240,190,0.35)");
    fg.addColorStop(0.35, "rgba(120,80,10,0.25)");
    fg.addColorStop(0.6, "rgba(255,236,170,0.4)");
    fg.addColorStop(1, "rgba(110,70,10,0.3)");
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
  }
  /* kaagaz ki bariki (noise) — bilkul saaf rang nakli lagta hai */
  for (let i = 0; i < W * H * 0.05; i++) {
    g.fillStyle = R() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
    g.fillRect(R() * W, R() * H, 1, 1);
  }
}

/* ribbon ki patti (satin: beech mein chamak) — face ke andar, axis 'v' (khadi) ya 'h' (aadi) */
function ribbonBand(g, W, H, rw, st, dir, at, twine) {
  if (twine) {
    /* dori: do patli lakeerein */
    g.strokeStyle = st.rib[0];
    g.lineWidth = Math.max(0.7, rw * 0.22);
    g.beginPath();
    if (dir === "v") {
      g.moveTo(at - rw * 0.18, 0);
      g.lineTo(at - rw * 0.18, H);
      g.moveTo(at + rw * 0.18, 0);
      g.lineTo(at + rw * 0.18, H);
    } else {
      g.moveTo(0, at - rw * 0.18);
      g.lineTo(W, at - rw * 0.18);
      g.moveTo(0, at + rw * 0.18);
      g.lineTo(W, at + rw * 0.18);
    }
    g.stroke();
    return;
  }
  const gr = dir === "v" ? g.createLinearGradient(at - rw / 2, 0, at + rw / 2, 0) : g.createLinearGradient(0, at - rw / 2, 0, at + rw / 2);
  gr.addColorStop(0, st.rib[1]);
  gr.addColorStop(0.35, st.rib[0]);
  gr.addColorStop(0.5, shade(st.rib[0].startsWith("#") ? st.rib[0] : "#ffffff", 0.35));
  gr.addColorStop(0.65, st.rib[0]);
  gr.addColorStop(1, st.rib[1]);
  g.fillStyle = gr;
  if (dir === "v") g.fillRect(at - rw / 2, 0, rw, H);
  else g.fillRect(0, at - rw / 2, W, rw);
  /* kinare pe patli parchhai (ribbon kaagaz se thoda utha hua) */
  g.fillStyle = "rgba(0,0,0,0.18)";
  if (dir === "v") {
    g.fillRect(at + rw / 2, 0, 0.8, H);
  } else g.fillRect(0, at + rw / 2, W, 0.8);
}

function giftSprite(st, fw, fh, dpr, seed = 7) {
  const D = Math.round(fw * 0.42); // gehrai
  const dx = Math.round(D * 0.62);
  const dy = Math.round(D * 0.42);
  const w = fw + dx;
  const h = fh + dy;
  const bs = Math.max(5, fw * 0.24);
  const pad = Math.ceil(bs * 1.5);
  const cw = w + 8;
  const ch = h + pad + 4;
  const c = makeCanvas(Math.ceil(cw * dpr), Math.ceil(ch * dpr));
  let g = c.getContext("2d");
  g.scale(dpr, dpr);
  /* bow alag canvas pe — taaki barf ki topi ke UPAR dikhe */
  const bc = makeCanvas(Math.ceil(cw * dpr), Math.ceil(ch * dpr));
  const x0 = 4;
  const y0 = pad;
  const rw = Math.max(2.5, fw * 0.12);
  const twine = !!st.twine;

  /* ── saamne ka hissa ── */
  g.save();
  g.translate(x0, y0 + dy);
  g.beginPath();
  g.rect(0, 0, fw, fh);
  g.clip();
  paperPattern(g, fw, fh, st, seed);
  ribbonBand(g, fw, fh, rw, st, "v", fw * 0.5, twine);
  /* roshni: upar thoda ujla, neeche andhera (zameen ke paas ambient occlusion) */
  const fl = g.createLinearGradient(0, 0, 0, fh);
  fl.addColorStop(0, "rgba(255,255,255,0.06)");
  fl.addColorStop(0.7, "rgba(0,0,0,0.08)");
  fl.addColorStop(1, "rgba(0,0,0,0.32)");
  g.fillStyle = fl;
  g.fillRect(0, 0, fw, fh);
  /* chamak (sheen) — kaagaz pe chaand ki tirchi roshni */
  if (st.sheen) {
    const sg = g.createLinearGradient(0, 0, fw, fh * 0.6);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.55, `rgba(255,255,255,${st.sheen})`);
    sg.addColorStop(0.7, "rgba(255,255,255,0)");
    g.fillStyle = sg;
    g.fillRect(0, 0, fw, fh);
  }
  g.restore();

  /* ── bagal ka hissa (daayein, andhera) ── */
  g.save();
  g.transform(dx / D, -dy / D, 0, 1, x0 + fw, y0 + dy);
  g.beginPath();
  g.rect(0, 0, D, fh);
  g.clip();
  paperPattern(g, D, fh, st, seed + 3);
  ribbonBand(g, D, fh, rw * 0.85, st, "v", D * 0.5, twine);
  g.fillStyle = "rgba(4,8,20,0.42)";
  g.fillRect(0, 0, D, fh);
  const sl = g.createLinearGradient(0, 0, 0, fh);
  sl.addColorStop(0, "rgba(0,0,0,0)");
  sl.addColorStop(1, "rgba(0,0,0,0.3)");
  g.fillStyle = sl;
  g.fillRect(0, 0, D, fh);
  g.restore();

  /* ── upar ka hissa (sabse ujla) ── */
  g.save();
  g.transform(1, 0, dx / D, -dy / D, x0, y0 + dy);
  g.beginPath();
  g.rect(0, 0, fw, D);
  g.clip();
  paperPattern(g, fw, D, st, seed + 5);
  ribbonBand(g, fw, D, rw, st, "v", fw * 0.5, twine);
  ribbonBand(g, fw, D, rw * 0.9, st, "h", D * 0.5, twine);
  g.fillStyle = "rgba(255,255,255,0.16)";
  g.fillRect(0, 0, fw, D);
  g.restore();

  /* kinaare: upar-saamne pe roshni pakadti patli lakeer, kone pe andhera */
  g.strokeStyle = "rgba(255,255,255,0.28)";
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(x0 + 0.5, y0 + dy + 0.4);
  g.lineTo(x0 + fw, y0 + dy + 0.4);
  g.lineTo(x0 + fw + dx - 0.4, y0 + 0.5);
  g.stroke();
  g.strokeStyle = "rgba(0,0,0,0.3)";
  g.beginPath();
  g.moveTo(x0 + fw, y0 + dy + 0.5);
  g.lineTo(x0 + fw, y0 + dy + fh);
  g.stroke();

  /* ── bow (upar ke beech mein) ── */
  g = bc.getContext("2d");
  g.scale(dpr, dpr);
  const bx = x0 + fw * 0.5 + dx * 0.5;
  const by = y0 + dy * 0.5;
  if (twine) {
    /* dori ki chhoti gaanth + do loop */
    g.strokeStyle = st.rib[0];
    g.lineWidth = Math.max(0.8, rw * 0.22);
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(bx + d * bs * 0.38, by - bs * 0.18, bs * 0.38, bs * 0.2, d * 0.35, 0, TAU);
      g.stroke();
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + d * bs * 0.3, by + bs * 0.3, bx + d * bs * 0.5, by + bs * 0.55);
      g.stroke();
    }
    g.fillStyle = st.rib[1];
    g.beginPath();
    g.arc(bx, by, Math.max(1, rw * 0.3), 0, TAU);
    g.fill();
    return { c, bc, cw, ch, w, h, pad, ox: x0, fw, fh, dx, dy };
  }
  /* latakte sire (tails) — upar se saamne ki taraf girte hain */
  for (const d of [-1, 1]) {
    const tx = bx + d * bs * 0.15;
    g.beginPath();
    g.moveTo(tx - rw * 0.35, by);
    g.quadraticCurveTo(tx + d * bs * 0.3, by + dy * 0.6, tx + d * bs * 0.55, y0 + dy + bs * 0.55);
    g.lineTo(tx + d * bs * 0.55 + d * rw * 0.25, y0 + dy + bs * 0.38);
    g.lineTo(tx + d * bs * 0.55 + d * rw * 0.75, y0 + dy + bs * 0.62);
    g.quadraticCurveTo(tx + d * bs * 0.45 + rw * 0.4, by + dy * 0.5, tx + rw * 0.35, by);
    g.closePath();
    g.fillStyle = d < 0 ? st.rib[0] : st.rib[1];
    g.fill();
  }
  /* do loop: bahar se ribbon, andar khokhla (andhera) */
  for (const d of [-1, 1]) {
    g.save();
    g.translate(bx, by);
    g.rotate(d * 0.32);
    g.scale(d, 1);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(bs * 0.25, -bs * 0.95, bs * 1.2, -bs * 0.95, bs * 1.05, -bs * 0.2);
    g.bezierCurveTo(bs * 0.95, bs * 0.18, bs * 0.4, bs * 0.15, 0, 0);
    const lg = g.createLinearGradient(0, -bs, bs, 0);
    lg.addColorStop(0, shade(st.rib[0], 0.25));
    lg.addColorStop(0.5, st.rib[0]);
    lg.addColorStop(1, st.rib[1]);
    g.fillStyle = lg;
    g.fill();
    /* loop ka andar ka khokhla hissa */
    g.beginPath();
    g.moveTo(bs * 0.15, -bs * 0.12);
    g.bezierCurveTo(bs * 0.35, -bs * 0.62, bs * 0.95, -bs * 0.6, bs * 0.85, -bs * 0.22);
    g.bezierCurveTo(bs * 0.7, -bs * 0.05, bs * 0.4, -bs * 0.02, bs * 0.15, -bs * 0.12);
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.fill();
    g.restore();
  }
  /* gaanth */
  const kg = g.createRadialGradient(bx - rw * 0.2, by - rw * 0.3, 0, bx, by, rw * 0.7);
  kg.addColorStop(0, shade(st.rib[0], 0.3));
  kg.addColorStop(1, st.rib[1]);
  g.fillStyle = kg;
  g.beginPath();
  g.ellipse(bx, by - rw * 0.1, rw * 0.55, rw * 0.45, 0, 0, TAU);
  g.fill();
  return { c, bc, cw, ch, w, h, pad, ox: x0, fw, fh, dx, dy };
}

/* ═════════════ SLEIGH + REINDEER (chaand ke saamne asli silhouette) ═════════════ */
/* taang: jaangh moti, neeche patli, khur — do jodon wali */
function limb(g, hx, hy, a1, a2, l1, l2, w1, w2) {
  const kx = hx + Math.sin(a1) * l1;
  const ky = hy + Math.cos(a1) * l1;
  const fx = kx + Math.sin(a1 + a2) * l2;
  const fy = ky + Math.cos(a1 + a2) * l2;
  /* upar ka hissa: patla hota hua chaukor */
  const nx = Math.cos(a1);
  const ny = -Math.sin(a1);
  g.beginPath();
  g.moveTo(hx + nx * w1, hy + ny * w1);
  g.lineTo(kx + nx * w2, ky + ny * w2);
  g.lineTo(kx - nx * w2, ky - ny * w2);
  g.lineTo(hx - nx * w1, hy - ny * w1);
  g.closePath();
  g.fill();
  g.lineWidth = w2 * 1.5;
  g.beginPath();
  g.moveTo(kx, ky);
  g.lineTo(fx, fy);
  g.stroke();
  /* khur */
  g.beginPath();
  g.ellipse(fx, fy, w2 * 1.1, w2 * 0.8, a1 + a2, 0, TAU);
  g.fill();
}

function drawReindeer(g, x, y, s, phase, col) {
  /* flying gallop: aage ki taangein aage failti, peeche ki peeche; badan saans ke saath upar-neeche */
  const c = Math.sin(phase);
  const c2 = Math.sin(phase + 0.5);
  const bob = Math.cos(phase) * 1.1 * s;
  const pitch = Math.sin(phase) * 0.04;
  g.save();
  g.translate(x, y + bob);
  g.rotate(pitch);
  g.scale(s, s);
  g.fillStyle = col;
  g.strokeStyle = col;
  g.lineCap = "round";
  g.lineJoin = "round";
  /* badan: gehri chhaati, peeth ki lakeer, kamar, pichhla hissa */
  g.beginPath();
  g.moveTo(11, -1);
  g.bezierCurveTo(11.5, -5, 9, -7, 6, -7.2);
  g.bezierCurveTo(1, -7.6, -6, -7.4, -10, -6.6);
  g.bezierCurveTo(-13.5, -6, -15, -3, -14.2, 0.5);
  g.bezierCurveTo(-13.6, 3, -11, 3.8, -8, 3.2);
  g.bezierCurveTo(-3, 2.2, 3, 2.6, 6, 3.8);
  g.bezierCurveTo(9, 4.2, 10.8, 2, 11, -1);
  g.fill();
  /* gardan + sir (thodi nukeeli thuthni) */
  g.beginPath();
  g.moveTo(5, -6.5);
  g.bezierCurveTo(8, -10, 11, -13.5, 13.5, -16.4);
  g.bezierCurveTo(15, -18, 17.6, -17.8, 19, -16.6);
  g.bezierCurveTo(20.5, -15.6, 22.5, -14.8, 23.6, -13.6);
  g.bezierCurveTo(24.2, -12.8, 23.6, -11.8, 22.4, -11.7);
  g.bezierCurveTo(20.5, -11.6, 18.6, -12, 17, -12.2);
  g.bezierCurveTo(15, -10.6, 12.6, -6.5, 11, -1);
  g.closePath();
  g.fill();
  /* kaan */
  g.beginPath();
  g.moveTo(15.6, -17);
  g.quadraticCurveTo(12.8, -19.6, 11.6, -18.8);
  g.quadraticCurveTo(13.2, -17.4, 15.2, -16.2);
  g.fill();
  /* seeng: peeche mudi hui mukhya daal + aage ki taraf nikli shaakhaayein */
  const antler = (ox, oy, k) => {
    g.lineWidth = 1.15 * k;
    g.beginPath();
    g.moveTo(16.6 + ox, -17.6 + oy);
    g.bezierCurveTo(15.6 + ox, -22 + oy, 12.5 + ox, -25.5 + oy, 8.5 + ox, -27.5 + oy);
    g.stroke();
    g.lineWidth = 0.8 * k;
    g.beginPath();
    g.moveTo(16 + ox, -20.4 + oy);
    g.quadraticCurveTo(17.8 + ox, -21.4 + oy, 19 + ox, -23.6 + oy);
    g.moveTo(14.2 + ox, -23.6 + oy);
    g.quadraticCurveTo(15.4 + ox, -26 + oy, 15.6 + ox, -28.4 + oy);
    g.moveTo(11.6 + ox, -25.9 + oy);
    g.quadraticCurveTo(12 + ox, -28.4 + oy, 11.4 + ox, -30.4 + oy);
    g.moveTo(9.6 + ox, -27 + oy);
    g.lineTo(7.4 + ox, -29.4 + oy);
    g.stroke();
  };
  antler(0, 0, 1);
  antler(1.6, 0.6, 0.9);
  /* chhoti poonchh */
  g.beginPath();
  g.moveTo(-13.8, -5);
  g.quadraticCurveTo(-16.5, -6.5, -16.2, -4);
  g.quadraticCurveTo(-15.4, -3.2, -13.9, -3.4);
  g.fill();
  /* taangein: aage ki jodi aur peeche ki jodi, ek doosre se thodi alag chaal */
  limb(g, 7.5, 1.5, 0.95 + 0.75 * c, -1.6 - 0.9 * c, 6.5, 7, 1.9, 0.75);
  limb(g, 5.5, 2, 0.85 + 0.75 * c2, -1.5 - 0.9 * c2, 6.5, 7, 1.8, 0.7);
  limb(g, -10.5, 1, -0.85 - 0.7 * c, 1.1 + 0.6 * c, 7, 7.5, 2.6, 0.75);
  limb(g, -12, 1.2, -0.75 - 0.7 * c2, 1 + 0.6 * c2, 7, 7.5, 2.4, 0.7);
  g.restore();
}

function drawSleigh(g, x, y, s, t, col, rudolph) {
  /* 4 jodi reindeer aage, sleigh peeche */
  const gap = 36 * s;
  const front = x + gap * 4 + 34 * s;
  const hand = { x: x + 15 * s, y: y - 21 * s };
  g.lineCap = "round";
  g.lineJoin = "round";
  /* harness: sab reindeer ek lambi rassi se jude */
  g.strokeStyle = col;
  g.lineWidth = 0.8 * s;
  const deer = [];
  for (let i = 0; i < 4; i++) {
    const rx = x + 56 * s + i * gap;
    const ry = y - 6 * s + Math.sin(t * 2 + i * 0.6) * 2.6 * s;
    deer.push([rx, ry, t * 9.5 + i * 0.85]);
  }
  g.beginPath();
  g.moveTo(x + 34 * s, y - 2 * s);
  for (const [rx, ry] of deer) g.lineTo(rx + 9 * s, ry - 1 * s);
  g.stroke();
  /* lagaam: Santa ke haath se pehli jodi tak, halki jhool */
  g.beginPath();
  g.moveTo(hand.x, hand.y);
  const [r0x, r0y] = deer[0];
  g.quadraticCurveTo((hand.x + r0x) / 2, Math.max(hand.y, r0y) + 5 * s, r0x + 16 * s, r0y - 13 * s);
  g.stroke();
  /* peeche wali jodi (thodi chhoti, thodi door) */
  for (const [rx, ry, ph] of deer) drawReindeer(g, rx + 5 * s, ry - 3.5 * s, s * 0.93, ph + 1.1, col);
  for (const [rx, ry, ph] of deer) drawReindeer(g, rx, ry, s, ph, col);
  if (rudolph) {
    const [rx, ry, ph] = deer[3];
    const bob = Math.cos(ph) * 1.1 * s;
    rudolph(rx + 23.8 * s, ry + bob - 12.6 * s);
  }
  g.fillStyle = col;
  g.strokeStyle = col;
  /* bora (sack): goal-matol, andar rakhe dabbon ke kone ubhre hue */
  g.save();
  g.translate(-7 * s, 2 * s);
  g.beginPath();
  g.moveTo(x - 25 * s, y - 14 * s);
  g.bezierCurveTo(x - 33 * s, y - 22 * s, x - 31 * s, y - 34 * s, x - 22 * s, y - 37 * s);
  g.lineTo(x - 19 * s, y - 41 * s);
  g.lineTo(x - 15 * s, y - 37.5 * s);
  g.bezierCurveTo(x - 7 * s, y - 36 * s, x - 5 * s, y - 24 * s, x - 9 * s, y - 13 * s);
  g.closePath();
  g.fill();
  g.save();
  g.translate(x - 21 * s, y - 37 * s);
  g.rotate(-0.4);
  g.fillRect(-3 * s, -6 * s, 6 * s, 5 * s);
  g.restore();
  g.save();
  g.translate(x - 12 * s, y - 35 * s);
  g.rotate(0.3);
  g.fillRect(-2.5 * s, -5 * s, 5 * s, 4.5 * s);
  g.restore();
  g.restore();

  /* Santa: bhaari badan, haath aage lagaam pakde, topi peeche latki, daadhi aage */
  g.beginPath();
  g.moveTo(x - 6 * s, y - 10 * s);
  g.bezierCurveTo(x - 9 * s, y - 20 * s, x - 6 * s, y - 29 * s, x + 2 * s, y - 30 * s);
  g.bezierCurveTo(x + 9 * s, y - 30.5 * s, x + 12 * s, y - 24 * s, x + 11 * s, y - 16 * s);
  g.lineTo(x + 10 * s, y - 10 * s);
  g.closePath();
  g.fill();
  /* baazu */
  g.lineWidth = 3.6 * s;
  g.beginPath();
  g.moveTo(x + 5 * s, y - 25 * s);
  g.quadraticCurveTo(x + 11 * s, y - 25 * s, hand.x, hand.y);
  g.stroke();
  g.beginPath();
  g.arc(hand.x + 0.5 * s, hand.y, 2 * s, 0, TAU);
  g.fill();
  /* sir */
  g.beginPath();
  g.arc(x + 4 * s, y - 33 * s, 4.6 * s, 0, TAU);
  g.fill();
  /* daadhi */
  g.beginPath();
  g.moveTo(x + 6 * s, y - 33 * s);
  g.bezierCurveTo(x + 11 * s, y - 31 * s, x + 10.5 * s, y - 25 * s, x + 7 * s, y - 23.5 * s);
  g.lineTo(x + 5 * s, y - 28 * s);
  g.closePath();
  g.fill();
  /* naak */
  g.beginPath();
  g.arc(x + 8.6 * s, y - 33.6 * s, 1.2 * s, 0, TAU);
  g.fill();
  /* topi: lambi naram topi, peeche kandhe tak latki, hawa mein hilti */
  const flap = Math.sin(t * 6) * 0.9 * s;
  g.beginPath();
  g.moveTo(x - 0.8 * s, y - 35.5 * s);
  g.bezierCurveTo(x + 1.5 * s, y - 43 * s, x - 6 * s, y - 45 * s, x - 10 * s, y - 39 * s + flap);
  g.bezierCurveTo(x - 11.5 * s, y - 36 * s + flap, x - 12 * s, y - 33 * s + flap, x - 11 * s, y - 31.5 * s + flap);
  g.bezierCurveTo(x - 9.5 * s, y - 34 * s, x - 7 * s, y - 38 * s, x - 3 * s, y - 38.5 * s);
  g.bezierCurveTo(x + 1 * s, y - 39 * s, x + 4 * s, y - 37.5 * s, x + 8.8 * s, y - 36 * s);
  g.closePath();
  g.fill();
  /* topi ka mota kinara (fur brim) */
  g.beginPath();
  g.ellipse(x + 3.6 * s, y - 36.3 * s, 5 * s, 1.5 * s, -0.12, 0, TAU);
  g.fill();
  /* pom-pom */
  g.beginPath();
  g.arc(x - 11 * s, y - 30.8 * s + flap, 2 * s, 0, TAU);
  g.fill();
  /* sleigh ka dhaancha: peeche oonchi gol peeth, beech mein seat, aage upar mud ke gol ghoom (scroll) */
  g.beginPath();
  g.moveTo(x - 30 * s, y - 24 * s);
  g.bezierCurveTo(x - 36 * s, y - 20 * s, x - 35 * s, y - 2 * s, x - 24 * s, y + 3 * s);
  g.lineTo(x + 14 * s, y + 3 * s);
  g.bezierCurveTo(x + 26 * s, y + 3 * s, x + 31 * s, y - 6 * s, x + 31 * s, y - 15 * s);
  g.bezierCurveTo(x + 31 * s, y - 21 * s, x + 25 * s, y - 22 * s, x + 23.5 * s, y - 17.5 * s);
  g.bezierCurveTo(x + 22.5 * s, y - 14.5 * s, x + 26 * s, y - 13.5 * s, x + 26.5 * s, y - 16 * s);
  g.bezierCurveTo(x + 25 * s, y - 10 * s, x + 20 * s, y - 9 * s, x + 12 * s, y - 9 * s);
  g.lineTo(x - 18 * s, y - 9 * s);
  g.bezierCurveTo(x - 22 * s, y - 9 * s, x - 22 * s, y - 20 * s, x - 26 * s, y - 23 * s);
  g.closePath();
  g.fill();
  /* runner: patli lohe ki patti, aage upar mud ke chhota ghumaav */
  g.lineWidth = 1.5 * s;
  g.beginPath();
  g.moveTo(x - 32 * s, y + 10 * s);
  g.lineTo(x + 26 * s, y + 10 * s);
  g.bezierCurveTo(x + 36 * s, y + 10 * s, x + 39 * s, y + 2 * s, x + 35 * s, y - 2 * s);
  g.bezierCurveTo(x + 32 * s, y - 4.5 * s, x + 29.5 * s, y - 0.5 * s, x + 32.5 * s, y + 1 * s);
  g.moveTo(x - 32 * s, y + 10 * s);
  g.quadraticCurveTo(x - 36 * s, y + 9.5 * s, x - 35 * s, y + 6.5 * s);
  g.stroke();
  g.lineWidth = 1.2 * s;
  g.beginPath();
  for (const sx of [-21, -4, 13]) {
    g.moveTo(x + sx * s, y + 3 * s);
    g.lineTo(x + (sx + 1.5) * s, y + 10 * s);
  }
  g.stroke();
  return { front, back: x - 35 * s, sackX: x - 25 * s, sackY: y - 26 * s, runnerY: y + 10 * s };
}

/* ═════════════ PROCEDURAL SCENE — sab kuch code se, koi image nahi ═════════════
   Ek baar banta hai (resize pe dobara), phir live layer upar chalti hai.
   Asli jaisa dikhne ke liye: per-pixel aasmaan + baadal, per-pixel chaand (maria, craters,
   golai), dhundh ki parton mein jungle (door = neela/dhundhla), per-pixel barf ki zameen
   (tile, roshni, khidki/tree ki garam roshni barf pe), lakdi ke latthon wala cabin,
   sajja spruce tree, 3D gifts, vignette + film grain. */

const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function makeNoise(seed) {
  let s = seed;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const p = new Uint16Array(512);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const v = new Float32Array(256);
  for (let i = 0; i < 256; i++) v[i] = R();
  const n2 = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const w = yf * yf * (3 - 2 * yf);
    const X = xi & 255;
    const Y = yi & 255;
    const a = v[p[X + p[Y]]];
    const b = v[p[X + 1 + p[Y]]];
    const c = v[p[X + p[Y + 1]]];
    const d = v[p[X + 1 + p[Y + 1]]];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  const fbm = (x, y, o = 4) => {
    let a = 0.5;
    let f = 1;
    let sum = 0;
    let norm = 0;
    for (let i = 0; i < o; i++) {
      sum += a * n2(x * f + i * 17.3, y * f - i * 9.1);
      norm += a;
      f *= 2.03;
      a *= 0.5;
    }
    return sum / norm;
  };
  return { n2, fbm, R };
}

const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/* ── asli spruce: neeche jhuki daaliyon ki parten, har part pe barf, sui jaisa khurdura kinara ──
   Parten neeche se upar banti hain, taaki upar ki jhuki daal neeche wali ki barf ke aage aaye. */
function drawSpruce(g, x, base, h, o) {
  const R = o.R;
  const fog = o.fog || 0;
  const FOG = o.fogCol || [70, 92, 130];
  const dark = mixc(o.dark || [10, 26, 30], FOG, fog);
  const mid = mixc(o.mid || [24, 50, 50], FOG, fog);
  const sLit = mixc(o.snowLit || [226, 234, 247], FOG, fog * 0.85);
  const sSh = mixc(o.snowSh || [128, 150, 188], FOG, fog * 0.85);
  const L = o.light || 1; // roshni kis taraf se: +1 daayein, -1 baayein
  const wB = h * (o.wr || 0.36) * (0.9 + R() * 0.2);
  const detail = o.detail ?? 1;
  const n = Math.round(clamp(h / (detail > 0.5 ? 6 : 10), 5, 34));
  const snowAmt = o.snow ?? 0.8;
  const lean = (R() - 0.5) * h * 0.02;
  /* tana (sirf neeche thoda dikhta) */
  g.fillStyle = rgb(mixc([30, 20, 16], FOG, fog));
  g.fillRect(x - h * 0.016, base - h * 0.08, h * 0.032, h * 0.08);
  const tiers = [];
  for (let i = 0; i < n; i++) {
    const f = (i + 1) / n;
    const yT = base - h + Math.pow(i / n, 1.05) * h * 0.93;
    const th = (h * 0.93) / n;
    const hw = (wB / 2) * (0.1 + 0.9 * Math.pow(f, 0.92)) * (0.82 + R() * 0.32);
    tiers.push({ yT, th, hw, cx: x + lean * (1 - f), asym: (R() - 0.5) * 0.25 });
  }
  for (let i = n - 1; i >= 0; i--) {
    const { yT, th, hw, cx, asym } = tiers[i];
    const lw = hw * (1 + asym);
    const rw = hw * (1 - asym);
    const droop = th * (0.9 + R() * 0.5);
    const ay = yT - th * 0.25;
    const ly = yT + droop;
    const ry = yT + droop * (0.9 + R() * 0.2);
    /* daaliyaan (jhuki hui) */
    const gr = g.createLinearGradient(cx - lw, 0, cx + rw, 0);
    gr.addColorStop(L > 0 ? 0 : 1, rgb(dark));
    gr.addColorStop(L > 0 ? 1 : 0, rgb(mid));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(cx, ay);
    g.quadraticCurveTo(cx - lw * 0.55, yT + th * 0.1, cx - lw, ly);
    /* neeche ka kinara: suiyon ke gucche (khurdura) */
    const steps = Math.max(4, Math.round((lw + rw) / (detail > 0.5 ? 3 : 7)));
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const px = cx - lw + (lw + rw) * t;
      const sag = Math.sin(t * Math.PI) * th * 0.55;
      const base0 = mix(ly, ry, t) + th * 0.45 - sag * 0.6;
      g.lineTo(px, base0 + (R() - 0.3) * th * 0.45 * detail);
    }
    g.lineTo(cx + rw, ry);
    g.quadraticCurveTo(cx + rw * 0.55, yT + th * 0.1, cx, ay);
    g.closePath();
    g.fill();
    if (detail > 0.5) {
      /* suiyon ki halki lakeerein */
      g.strokeStyle = rgb(mixc(mid, [70, 100, 95], 0.25), 0.35);
      g.lineWidth = 0.6;
      g.beginPath();
      for (let k = 0; k < (lw + rw) / 4; k++) {
        const t = R();
        const px = cx - lw + (lw + rw) * t;
        const py = mix(ly, ry, t) + th * 0.2 - Math.sin(t * Math.PI) * th * 0.5;
        g.moveTo(px, py);
        g.lineTo(px + (t - 0.5) * 3, py + 2 + R() * 2);
      }
      g.stroke();
    }
    /* barf: upar ki satah pe moti, gol-matol; roshni wali taraf ujli */
    if (snowAmt > 0) {
      const sg = g.createLinearGradient(cx - lw, 0, cx + rw, 0);
      sg.addColorStop(L > 0 ? 0 : 1, rgb(sSh));
      sg.addColorStop(0.5, rgb(mixc(sSh, sLit, 0.55)));
      sg.addColorStop(L > 0 ? 1 : 0, rgb(sLit));
      g.fillStyle = sg;
      const tk = th * 0.42 * snowAmt;
      for (const side of [-1, 1]) {
        const w = side < 0 ? lw : rw;
        const ey = side < 0 ? ly : ry;
        g.beginPath();
        const segs = Math.max(3, Math.round(w / (detail > 0.5 ? 5 : 9)));
        const pts = [];
        for (let k = 0; k <= segs; k++) {
          const t = 0.18 + (k / segs) * 0.8;
          const px = cx + side * w * t;
          const py = mix(ay, ey, Math.pow(t, 1.25)) + th * 0.08;
          pts.push([px, py]);
        }
        g.moveTo(pts[0][0], pts[0][1]);
        for (let k = 0; k < pts.length; k++) {
          const [px, py] = pts[k];
          const bump = tk * (0.6 + R() * 0.7) * (1 - Math.abs(k / segs - 0.55));
          g.lineTo(px, py - bump);
        }
        /* neeche: barf ka niche wala kinara (latakta) */
        for (let k = pts.length - 1; k >= 0; k--) {
          const [px, py] = pts[k];
          g.lineTo(px, py + tk * (0.25 + R() * 0.45));
        }
        g.closePath();
        g.fill();
      }
    }
  }
  return tiers;
}

/* ── Cabin v10: asli 3D geometry (perspective projection), har cheez sahi jagah ──
   Ghar ko metre mein 3D mein banaya hai (8m × 5.6m, deewar 2.7m) aur camera se project
   kiya hai, isliye latthe, chhat, khidkiyaan sab sahi perspective mein milte hain.
   Details: goal latthe + gaara + kone pe ek-ke-upar-ek latthon ke sire, chhat pe moti barf
   ki slab (kinare pe latakti), kandeel, patthar ki chimney, khidki gehri (reveal), parde,
   pala (frost), sill pe barf, darwaze pe wreath, lantern, lakdi ka dher, seedhiyaan,
   deewar ke saath barf ka dher, chhat ke neeche parchhai, barf pe ghar ki parchhai aur
   khidkiyon ki garam roshni. */
function drawCabinReal(g, cx, base, Wc, R, N) {
  const L = 8.0; // lambi deewar (x)
  const D = 5.6; // gable wali deewar (z)
  const HW = 2.7; // deewar ki oonchai
  const HR = 2.25; // ridge kitna upar
  const OV = 0.55; // chhat ka overhang (eave)
  const OG = 0.45; // gable ki taraf overhang
  const ST = 0.32; // barf ki motai
  const LOG = HW / 9; // ek latthe ki motai
  const E = 0.28; // kone pe latthe kitne bahar
  const yaw = (38 * Math.PI) / 180;
  const pitch = (5 * Math.PI) / 180;
  const EYE = 3.9;
  const DIST = 22;
  const cY = Math.cos(yaw);
  const sY = Math.sin(yaw);
  const cP = Math.cos(pitch);
  const sP = Math.sin(pitch);
  const f = 1000;
  const raw = (x, y, z) => {
    const lx = x - L / 2;
    const lz = z - D / 2;
    const X = lx * cY - lz * sY;
    const Z = lx * sY + lz * cY + DIST;
    const Y = y - EYE;
    const y2 = Y * cP + Z * sP;
    const z2 = Z * cP - Y * sP;
    return [(f * X) / z2, (-f * y2) / z2];
  };
  /* poore ghar ka dabba nikal ke banner mein fit karo */
  const probe = [
    [-OG, HW - OV * 0.8, -OV], [L + OG, HW - OV * 0.8, -OV], [-OG, HW + HR + ST, D / 2], [L + OG, HW + HR + ST, D / 2],
    [-E, 0, -E], [L + E, 0, -E], [-E, 0, D + E], [-OG, HW - OV * 0.8, D + OV],
  ];
  let minX = 1e9;
  let maxX = -1e9;
  let maxY = -1e9;
  for (const p of probe) {
    const [a, b] = raw(...p);
    minX = Math.min(minX, a);
    maxX = Math.max(maxX, a);
    maxY = Math.max(maxY, b);
  }
  const sc = Wc / (maxX - minX);
  const ox = cx - ((minX + maxX) / 2) * sc;
  const oy = base - raw(0, 0, 0)[1] * sc;
  const P = (x, y, z) => {
    const [a, b] = raw(x, y, z);
    return [ox + a * sc, oy + b * sc];
  };
  const M = sc * (f / DIST); // ek metre ≈ itne px (paas wale kone pe)
  const poly = (pts, fill) => {
    g.beginPath();
    pts.forEach(([x, y, z], i) => {
      const [a, b] = P(x, y, z);
      if (i) g.lineTo(a, b);
      else g.moveTo(a, b);
    });
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
  };
  const out = { windows: [], chimney: null, spills: [] };
  const gableX = 0; // saamne wala gable (baayein)
  const ridgeY = HW + HR;
  const roofY = (z) => (z <= D / 2 ? HW + (HR * (z + 0)) / (D / 2) : HW + (HR * (D - z)) / (D / 2));
  const slope = HR / (D / 2);

  /* ── 1) barf pe ghar ki parchhai (chaand peeche-baayein se, parchhai aage-daayein) ── */
  g.save();
  if ("filter" in g) g.filter = `blur(${Math.max(2, M * 0.25)}px)`;
  poly([[-0.2, 0, -0.1], [L + 0.4, 0, -0.1], [L + 1.6, 0, -1.8], [0.9, 0, -1.8]], "rgba(28,44,84,0.32)");
  g.restore();

  /* ── 1b) darwaze se nikalte qadmon ke nishaan barf mein ── */
  for (let k = 0; k < 11; k++) {
    const x = -0.75 - k * 0.42;
    const z = 1.32 + Math.sin(k * 0.7) * 0.25 + (k % 2 ? 0.14 : -0.14);
    const [a, b] = P(x, 0, z);
    const [c] = P(x, 0, z + 0.13);
    const rw = Math.abs(c - a) + M * 0.02;
    const rh = rw * 0.45;
    const fg = g.createLinearGradient(a, b - rh, a, b + rh);
    fg.addColorStop(0, "rgba(70,90,145,0.75)");
    fg.addColorStop(1, "rgba(235,242,255,0.5)");
    g.fillStyle = fg;
    g.beginPath();
    g.ellipse(a, b, rw, rh, -0.15, 0, TAU);
    g.fill();
  }
  /* ── 2) deewarein: latthe ── */
  const logStrip = (axis, i, from, to, lit, fixed) => {
    /* axis 'x': lambi deewar z=fixed;  axis 'z': gable deewar x=fixed */
    const y0 = i * LOG;
    const y1 = y0 + LOG;
    const A = axis === "x" ? (u, y) => [u, y, fixed] : (u, y) => [fixed, y, u];
    const [tx0, ty0] = P(...A((from + to) / 2, y1));
    const [bx0, by0] = P(...A((from + to) / 2, y0));
    const gr = g.createLinearGradient(tx0, ty0, bx0, by0);
    const k = lit;
    gr.addColorStop(0, "rgb(18,10,6)");
    gr.addColorStop(0.1, `rgb(${70 + 80 * k},${42 + 50 * k},${22 + 26 * k})`);
    gr.addColorStop(0.38, `rgb(${84 + 84 * k},${52 + 52 * k},${28 + 26 * k})`);
    gr.addColorStop(0.75, `rgb(${46 + 40 * k},${27 + 22 * k},${14 + 10 * k})`);
    gr.addColorStop(1, "rgb(16,9,5)");
    poly([A(from, y1), A(to, y1), A(to, y0), A(from, y0)], gr);
    /* har latthe ka rang thoda alag (asli lakdi jaisa) */
    const tv = 0.8 + R() * 0.35;
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const len = hi - lo;
    const seg = (u1, v1, u2, v2) => {
      const [a, b] = P(...A(clamp(u1, lo, hi), v1));
      const [c, d] = P(...A(clamp(u2, lo, hi), v2));
      g.moveTo(a, b);
      g.lineTo(c, d);
    };
    g.save();
    poly([A(from, y1), A(to, y1), A(to, y0), A(from, y0)]);
    g.clip();
    /* tone patch: latthe pe halke-gehre hisse */
    for (let j = 0; j < len * 1.5; j++) {
      const u = lo + R() * len;
      const [px, py] = P(...A(u, y0 + LOG * 0.5));
      const rr = M * (0.3 + R() * 0.6);
      const pg = g.createRadialGradient(px, py, 0, px, py, rr);
      pg.addColorStop(0, R() > 0.5 ? `rgba(${(150 * tv) | 0},${(100 * tv) | 0},${(60 * tv) | 0},0.16)` : "rgba(10,5,2,0.22)");
      pg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = pg;
      g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    /* chhaal ki baarik resha-lakeerein: gehri aur ujli dono */
    g.lineWidth = Math.max(0.35, M * 0.008);
    for (const [col, cnt] of [["rgba(14,7,3,0.38)", 16], [`rgba(${(210 * tv) | 0},${(160 * tv) | 0},${(110 * tv) | 0},${0.1 + k * 0.12})`, 7]]) {
      g.strokeStyle = col;
      g.beginPath();
      for (let j = 0; j < len * cnt; j++) {
        const u = lo + R() * len;
        const v = y0 + LOG * (0.12 + R() * 0.76);
        const l = 0.08 + R() * 0.45;
        seg(u, v, u + l, v + (R() - 0.5) * 0.015);
      }
      g.stroke();
    }
    /* darar (check): lambi patli phatan */
    g.strokeStyle = "rgba(8,4,2,0.6)";
    g.lineWidth = Math.max(0.5, M * 0.012);
    g.beginPath();
    for (let j = 0; j < 1 + len * 0.25; j++) {
      let u = lo + R() * len;
      let v = y0 + LOG * (0.35 + R() * 0.35);
      const [a, b] = P(...A(u, v));
      g.moveTo(a, b);
      const steps = 4 + ((R() * 5) | 0);
      for (let q = 0; q < steps; q++) {
        u += 0.12 + R() * 0.15;
        v += (R() - 0.5) * 0.02;
        if (u > hi) break;
        const [c, d] = P(...A(u, v));
        g.lineTo(c, d);
      }
    }
    g.stroke();
    /* gaanth (knot) */
    for (let j = 0; j < len * 0.12; j++) {
      const u = lo + 0.2 + R() * (len - 0.4);
      const [px, py] = P(...A(u, y0 + LOG * (0.35 + R() * 0.3)));
      const rr = M * LOG * (0.1 + R() * 0.08);
      g.fillStyle = `rgba(${(110 * tv) | 0},${(72 * tv) | 0},${(40 * tv) | 0},0.45)`;
      g.beginPath();
      g.ellipse(px, py, rr * 2.4, rr * 0.9, 0, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(20,10,4,0.6)";
      g.beginPath();
      g.ellipse(px, py, rr * 0.9, rr * 0.4, 0, 0, TAU);
      g.fill();
    }
    /* upar ki golai pe chaand ki roshni */
    g.strokeStyle = `rgba(${170 + 60 * k},${150 + 50 * k},${140 + 50 * k},${0.08 + k * 0.22})`;
    g.lineWidth = Math.max(0.6, M * 0.02);
    g.beginPath();
    seg(lo, y0 + LOG * 0.8, hi, y0 + LOG * 0.8);
    g.stroke();
    g.restore();
    /* gaara (chinking) — latthon ke beech, thoda khurdura */
    g.strokeStyle = `rgba(${120 + 50 * k},${108 + 40 * k},${92 + 30 * k},0.75)`;
    g.lineWidth = Math.max(0.7, M * 0.028);
    g.beginPath();
    seg(lo, y0 + 0.006, hi, y0 + 0.006);
    g.stroke();
    g.fillStyle = "rgba(40,30,22,0.5)";
    for (let j = 0; j < len * 10; j++) {
      const [px, py] = P(...A(lo + R() * len, y0 + 0.006));
      g.fillRect(px, py - 0.5, 1, 1);
    }
    /* hawa se latthe ke upar chipki barf (gable pe zyada) */
    if (i > 0 && i < 9) {
      const cover = axis === "z" ? 0.32 : 0.1;
      g.fillStyle = "rgba(232,238,252,0.85)";
      for (let u = lo; u < hi; u += 0.18 + R() * 0.25) {
        if (R() > cover) continue;
        const l = 0.1 + R() * 0.45;
        const t = 0.012 + R() * 0.02;
        g.beginPath();
        const [a, b] = P(...A(u, y1 + t * 0.2));
        const [c, d] = P(...A(Math.min(u + l, hi), y1 + t * 0.2));
        const [e2, f2] = P(...A(Math.min(u + l * 0.8, hi), y1 - t));
        const [g2, h2] = P(...A(u + l * 0.15, y1 - t));
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.lineTo(e2, f2);
        g.lineTo(g2, h2);
        g.closePath();
        g.fill();
      }
    }
  };
  const logEnd = (cx3, cy3, cz3, plane, lit) => {
    /* latthe ka gol sira, 3D ellipse */
    const r = LOG * 0.54;
    const pts = [];
    for (let a = 0; a < 18; a++) {
      const t = (a / 18) * TAU;
      pts.push(plane === "x" ? [cx3, cy3 + Math.cos(t) * r, cz3 + Math.sin(t) * r] : [cx3 + Math.sin(t) * r, cy3 + Math.cos(t) * r, cz3]);
    }
    const [mx, my] = P(cx3, cy3, cz3);
    const rr = r * M;
    const eg = g.createRadialGradient(mx - rr * 0.25, my - rr * 0.3, 0, mx, my, rr * 1.1);
    eg.addColorStop(0, `rgb(${168 + 40 * lit},${122 + 30 * lit},${78 + 20 * lit})`);
    eg.addColorStop(0.65, `rgb(${120 + 30 * lit},${82 + 20 * lit},${48 + 12 * lit})`);
    eg.addColorStop(1, "rgb(52,30,14)");
    poly(pts, eg);
    /* chhaal ka gehra kinara, saalon ke chhalle, phatan, aur upar barf */
    const ring = (q, wob) => {
      g.beginPath();
      pts.forEach((p, i) => {
        const w = 1 + (wob ? Math.sin(i * 1.7 + cy3 * 9) * wob : 0);
        const [a, b] = P(plane === "x" ? p[0] : cx3 + (p[0] - cx3) * q * w, cy3 + (p[1] - cy3) * q * w, plane === "x" ? cz3 + (p[2] - cz3) * q * w : p[2]);
        if (i) g.lineTo(a, b);
        else g.moveTo(a, b);
      });
      g.closePath();
    };
    g.strokeStyle = "rgba(36,20,8,0.9)";
    g.lineWidth = Math.max(0.8, rr * 0.16);
    ring(0.93, 0);
    g.stroke();
    g.strokeStyle = "rgba(96,60,28,0.5)";
    g.lineWidth = Math.max(0.35, M * 0.006);
    for (const q of [0.18, 0.34, 0.5, 0.64, 0.77]) {
      ring(q, 0.06);
      g.stroke();
    }
    g.strokeStyle = "rgba(30,15,6,0.75)";
    g.lineWidth = Math.max(0.5, rr * 0.06);
    g.beginPath();
    for (let c = 0; c < 2; c++) {
      const ang = R() * TAU;
      g.moveTo(mx + Math.cos(ang) * rr * 0.1, my + Math.sin(ang) * rr * 0.1);
      g.lineTo(mx + Math.cos(ang) * rr * (0.55 + R() * 0.35), my + Math.sin(ang) * rr * (0.55 + R() * 0.35));
    }
    g.stroke();
    /* sire pe barf ki chhoti topi */
    g.fillStyle = "rgba(236,242,255,0.95)";
    g.beginPath();
    g.ellipse(mx, my - rr * 0.82, rr * 0.75, rr * 0.22, 0, Math.PI, 0);
    g.fill();
  };
  const LIT_G = 0.55; // gable: chaand ki taraf
  const LIT_S = 0.24; // lambi deewar: chaand ke ulti taraf
  /* lambi deewar (z = 0) */
  for (let i = 0; i < 9; i++) logStrip("x", i, i % 2 ? 0 : -E, L + E * 0.7, LIT_S, 0);
  /* gable deewar (x = 0) — latthe gable ke tikone mein bhi */
  for (let i = 0; i < 9; i++) logStrip("z", i, i % 2 ? -E : 0, D + E * 0.7, LIT_G, gableX);
  g.save();
  poly([[0, HW - 0.01, -0.01], [0, ridgeY, D / 2], [0, HW - 0.01, D + 0.01]]);
  g.clip();
  for (let i = 9; i < 9 + Math.ceil(HR / LOG) + 1; i++) logStrip("z", i, 0, D, LIT_G * 0.9, gableX);
  g.restore();
  /* kone pe latthon ke sire (ek row lambi deewar ka, agli gable ka) */
  for (let i = 0; i < 9; i++) {
    if (i % 2) logEnd(-0.001, i * LOG + LOG / 2, -E, "z", LIT_S + 0.1);
    else logEnd(-E, i * LOG + LOG / 2, -0.001, "x", LIT_G);
  }
  /* chhat ke neeche wali parchhai (ambient occlusion) */
  {
    const [ax, ay] = P(L / 2, HW, 0);
    const [bx, by] = P(L / 2, HW - 0.9, 0);
    const ao = g.createLinearGradient(ax, ay, bx, by);
    ao.addColorStop(0, "rgba(8,6,14,0.7)");
    ao.addColorStop(1, "rgba(8,6,14,0)");
    poly([[-E, HW, 0], [L + E, HW, 0], [L + E, HW - 0.9, 0], [-E, HW - 0.9, 0]], ao);
  }

  /* ── 3) khidkiyaan (gehri, parde, pala, sill pe barf) ── */
  const windowOn = (wall, u0, v0, w, h, curtain, xtree) => {
    const at = wall === "x" ? (u, v, d = 0) => [u, v, -d] : (u, v, d = 0) => [-d, v, u];
    const fr = 0.09; // chaukhat ki chaudai
    /* chaukhat (bahar nikli hui) */
    const trim = `rgb(${wall === "x" ? 70 : 96},${wall === "x" ? 46 : 64},${wall === "x" ? 28 : 40})`;
    poly([at(u0 - fr, v0 - fr, 0.05), at(u0 + w + fr, v0 - fr, 0.05), at(u0 + w + fr, v0 + h + fr, 0.05), at(u0 - fr, v0 + h + fr, 0.05)], trim);
    /* andar ki gehrai (reveal) */
    poly([at(u0, v0, 0.05), at(u0 + w, v0, 0.05), at(u0 + w, v0 + h, 0.05), at(u0, v0 + h, 0.05)], "rgb(34,20,10)");
    /* sheesha (andar dhansa hua) */
    const [gx, gy] = P(...at(u0 + w * 0.5, v0 + h * 0.45, -0.12));
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * M * 0.75);
    gr.addColorStop(0, "rgb(255,232,168)");
    gr.addColorStop(0.45, "rgb(250,180,90)");
    gr.addColorStop(1, "rgb(180,92,34)");
    poly([at(u0 + 0.04, v0 + 0.04, -0.12), at(u0 + w - 0.04, v0 + 0.04, -0.12), at(u0 + w - 0.04, v0 + h - 0.04, -0.12), at(u0 + 0.04, v0 + h - 0.04, -0.12)], gr);
    /* andar: kamre ki deewar pe lamp ki roshni + furniture ki parchhai */
    poly([at(u0 + 0.04, v0 + 0.04, -0.12), at(u0 + w - 0.04, v0 + 0.04, -0.12), at(u0 + w - 0.04, v0 + h * 0.28, -0.12), at(u0 + 0.04, v0 + h * 0.3, -0.12)], "rgba(110,46,14,0.4)");
    if (xtree) {
      /* andar ek chhota sajja hua Christmas ped dikhta hai */
      const tu = u0 + w * 0.62;
      const tb = v0 + 0.05;
      const th = h * 0.62;
      poly([at(tu - w * 0.2, tb, -0.13), at(tu + w * 0.2, tb, -0.13), at(tu, tb + th, -0.13)], "rgb(30,66,36)");
      for (let q = 0; q < 9; q++) {
        const tt = R();
        const [a, b] = P(...at(tu + (R() - 0.5) * w * 0.36 * (1 - tt), tb + th * tt * 0.9, -0.13));
        g.fillStyle = ["rgb(255,220,120)", "rgb(255,90,80)", "rgb(120,200,255)"][q % 3];
        g.fillRect(a - 0.8, b - 0.8, 1.6, 1.6);
      }
    }
    if (curtain) {
      /* parde: dono taraf, silwatein */
      for (const side of [0, 1]) {
        const cu0 = side ? u0 + w * 0.78 : u0 + 0.04;
        const cw = w * 0.18;
        const cg = g.createLinearGradient(...P(...at(cu0, v0 + h / 2, -0.11)), ...P(...at(cu0 + cw, v0 + h / 2, -0.11)));
        for (let k = 0; k <= 4; k++) cg.addColorStop(k / 4, k % 2 ? "rgb(150,34,30)" : "rgb(106,20,22)");
        poly([at(cu0, v0 + h - 0.04, -0.11), at(cu0 + cw, v0 + h - 0.04, -0.11), at(cu0 + cw * (side ? 1 : 0.7), v0 + h * 0.55, -0.11), at(cu0 + cw * (side ? 0.3 : 1), v0 + 0.04, -0.11), at(cu0, v0 + 0.04, -0.11)], cg);
      }
    }
    /* beech ki lakdi (mullions) — sheeshe ke plane pe */
    g.strokeStyle = "rgb(46,26,12)";
    g.lineWidth = Math.max(1, M * 0.05);
    g.beginPath();
    let [a, b] = P(...at(u0 + w / 2, v0, -0.1));
    let [c, d] = P(...at(u0 + w / 2, v0 + h, -0.1));
    g.moveTo(a, b);
    g.lineTo(c, d);
    [a, b] = P(...at(u0, v0 + h * 0.52, -0.1));
    [c, d] = P(...at(u0 + w, v0 + h * 0.52, -0.1));
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
    /* pala (frost) — kono pe safed dhundh */
    for (const [fu, fv] of [[u0 + 0.06, v0 + 0.06], [u0 + w - 0.06, v0 + 0.06]]) {
      const [px, py] = P(...at(fu, fv, -0.1));
      const rr = Math.min(w, h) * M * 0.38;
      const fg = g.createRadialGradient(px, py, 0, px, py, rr);
      fg.addColorStop(0, "rgba(235,242,255,0.75)");
      fg.addColorStop(1, "rgba(235,242,255,0)");
      g.fillStyle = fg;
      g.save();
      poly([at(u0, v0, -0.1), at(u0 + w, v0, -0.1), at(u0 + w, v0 + h, -0.1), at(u0, v0 + h, -0.1)]);
      g.clip();
      g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      g.restore();
    }
    /* sill + us pe barf */
    poly([at(u0 - fr * 1.6, v0 - fr, 0.14), at(u0 + w + fr * 1.6, v0 - fr, 0.14), at(u0 + w + fr * 1.6, v0 - fr - 0.07, 0.14), at(u0 - fr * 1.6, v0 - fr - 0.07, 0.14)], "rgb(58,36,20)");
    const sn = [];
    for (let k = 0; k <= 8; k++) {
      const u = u0 - fr * 1.6 + ((w + fr * 3.2) * k) / 8;
      sn.push(at(u, v0 - fr + 0.05 + Math.sin((k / 8) * Math.PI) * 0.05 + R() * 0.02, 0.14));
    }
    sn.push(at(u0 + w + fr * 1.6, v0 - fr - 0.02, 0.16), at(u0 - fr * 1.6, v0 - fr - 0.02, 0.16));
    poly(sn, "rgb(226,234,248)");
    const [wx, wy] = P(...at(u0 + w / 2, v0 + h / 2, 0));
    out.windows.push({ x: wx, y: wy, r: Math.max(w, h) * M * 0.6 });
    /* barf pe garam roshni ka tukda (khidki ke saamne zameen pe) */
    if (wall === "x") {
      g.save();
      g.globalCompositeOperation = "lighter";
      if ("filter" in g) g.filter = `blur(${Math.max(2, M * 0.3)}px)`;
      poly([[u0, 0.02, -0.25], [u0 + w, 0.02, -0.25], [u0 + w + 0.5, 0.02, -2.4], [u0 - 0.5, 0.02, -2.4]], "rgba(255,150,60,0.22)");
      g.restore();
    }
  };
  /* lambi deewar pe teen khidkiyaan */
  windowOn("x", 1.2, 0.95, 1.05, 1.15, true);
  windowOn("x", 3.6, 0.95, 1.05, 1.15, true, true);
  windowOn("x", 5.9, 0.95, 1.05, 1.15, false);
  /* gable: darwaza + khidki + upar chhoti khidki */
  {
    const dz0 = 0.85;
    const dw = 0.95;
    const dh = 2.0;
    poly([[0.04, 0, dz0 - 0.1], [0.04, 0, dz0 + dw + 0.1], [0.04, dh + 0.1, dz0 + dw + 0.1], [0.04, dh + 0.1, dz0 - 0.1]], "rgb(88,58,34)");
    const [dx0, dy0] = P(-0.02, dh / 2, dz0);
    const [dx1, dy1] = P(-0.02, dh / 2, dz0 + dw);
    const dg = g.createLinearGradient(dx0, dy0, dx1, dy1);
    dg.addColorStop(0, "rgb(104,62,30)");
    dg.addColorStop(1, "rgb(78,46,22)");
    poly([[-0.02, 0, dz0], [-0.02, 0, dz0 + dw], [-0.02, dh, dz0 + dw], [-0.02, dh, dz0]], dg);
    g.strokeStyle = "rgba(34,18,8,0.65)";
    g.lineWidth = Math.max(0.6, M * 0.015);
    for (let k = 1; k < 5; k++) {
      const [a, b] = P(-0.02, 0, dz0 + (dw * k) / 5);
      const [c, d] = P(-0.02, dh, dz0 + (dw * k) / 5);
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    }
    /* Z-brace */
    g.strokeStyle = "rgba(40,22,10,0.8)";
    g.lineWidth = Math.max(1, M * 0.06);
    g.beginPath();
    for (const [y, z] of [[0.35, dz0 + 0.06], [0.35, dz0 + dw - 0.06], [dh - 0.35, dz0 + 0.06], [dh - 0.35, dz0 + dw - 0.06]]) {
      const [a, b] = P(-0.02, y, z);
      g.lineTo(a, b);
    }
    g.stroke();
    /* lohe ke kabze (strap hinges) + kile */
    for (const hy0 of [0.32, dh - 0.38]) {
      g.fillStyle = "rgb(22,20,20)";
      poly([[-0.03, hy0 + 0.04, dz0 - 0.02], [-0.03, hy0 + 0.04, dz0 + dw * 0.62], [-0.03, hy0 - 0.02, dz0 + dw * 0.66], [-0.03, hy0 - 0.04, dz0 - 0.02]], "rgb(22,20,20)");
      for (let q = 0; q < 4; q++) {
        const [a, b] = P(-0.04, hy0, dz0 + 0.06 + q * dw * 0.17);
        g.fillStyle = "rgba(150,150,150,0.7)";
        g.fillRect(a - 0.6, b - 0.6, 1.2, 1.2);
      }
    }
    /* darwaze ki chaukhat ke upar barf */
    poly([[-0.1, dh + 0.12, dz0 - 0.14], [-0.1, dh + 0.12, dz0 + dw + 0.14], [-0.1, dh + 0.2, dz0 + dw + 0.1], [-0.1, dh + 0.21, dz0 - 0.1]], "rgb(228,236,250)");
    /* darwaze ka handle */
    const [hx, hy] = P(-0.05, 1.0, dz0 + dw - 0.13);
    g.fillStyle = "rgb(200,170,100)";
    g.beginPath();
    g.arc(hx, hy, Math.max(1, M * 0.035), 0, TAU);
    g.fill();
    /* wreath (hara chhalla, laal ber, bow) */
    const wcY = 1.5;
    const wcZ = dz0 + dw / 2;
    const wr = 0.27;
    for (let k = 0; k < 26; k++) {
      const t = (k / 26) * TAU;
      const [a, b] = P(-0.06, wcY + Math.cos(t) * wr, wcZ + Math.sin(t) * wr);
      const rr = M * (0.07 + R() * 0.03);
      g.fillStyle = k % 3 ? "rgb(30,78,44)" : "rgb(46,104,58)";
      g.beginPath();
      g.ellipse(a, b, rr, rr * 0.8, t, 0, TAU);
      g.fill();
    }
    for (let k = 0; k < 7; k++) {
      const t = R() * TAU;
      const [a, b] = P(-0.08, wcY + Math.cos(t) * wr, wcZ + Math.sin(t) * wr);
      g.fillStyle = "rgb(196,30,34)";
      g.beginPath();
      g.arc(a, b, Math.max(0.8, M * 0.03), 0, TAU);
      g.fill();
    }
    const [bwx, bwy] = P(-0.08, wcY - wr, wcZ);
    g.fillStyle = "rgb(186,26,32)";
    const bs = M * 0.1;
    g.beginPath();
    g.moveTo(bwx, bwy);
    g.lineTo(bwx - bs, bwy - bs * 0.6);
    g.lineTo(bwx - bs, bwy + bs * 0.6);
    g.closePath();
    g.moveTo(bwx, bwy);
    g.lineTo(bwx + bs, bwy - bs * 0.6);
    g.lineTo(bwx + bs, bwy + bs * 0.6);
    g.closePath();
    g.moveTo(bwx, bwy);
    g.lineTo(bwx - bs * 0.5, bwy + bs * 1.6);
    g.lineTo(bwx - bs * 0.15, bwy + bs * 1.6);
    g.closePath();
    g.moveTo(bwx, bwy);
    g.lineTo(bwx + bs * 0.5, bwy + bs * 1.6);
    g.lineTo(bwx + bs * 0.15, bwy + bs * 1.6);
    g.closePath();
    g.fill();
    /* lantern (darwaze ke bagal), garam roshni */
    const lz = dz0 + dw + 0.32;
    const [lx, ly] = P(-0.12, 1.85, lz);
    const ls = M * 0.12;
    g.fillStyle = "rgb(30,26,24)";
    g.fillRect(lx - ls * 0.06, ly - ls * 1.4, ls * 0.12, ls * 0.5);
    g.fillRect(lx - ls * 0.6, ly - ls * 0.95, ls * 1.2, ls * 0.25);
    const lg = g.createLinearGradient(lx, ly - ls * 0.7, lx, ly + ls * 0.7);
    lg.addColorStop(0, "rgb(255,236,170)");
    lg.addColorStop(1, "rgb(255,170,70)");
    g.fillStyle = lg;
    g.fillRect(lx - ls * 0.45, ly - ls * 0.7, ls * 0.9, ls * 1.2);
    g.strokeStyle = "rgb(30,26,24)";
    g.lineWidth = Math.max(0.7, ls * 0.12);
    g.strokeRect(lx - ls * 0.45, ly - ls * 0.7, ls * 0.9, ls * 1.2);
    g.fillStyle = "rgb(30,26,24)";
    g.fillRect(lx - ls * 0.55, ly + ls * 0.5, ls * 1.1, ls * 0.2);
    g.save();
    g.globalCompositeOperation = "lighter";
    const lgl = g.createRadialGradient(lx, ly, 0, lx, ly, ls * 7);
    lgl.addColorStop(0, "rgba(255,190,100,0.45)");
    lgl.addColorStop(0.3, "rgba(255,160,70,0.14)");
    lgl.addColorStop(1, "rgba(255,140,50,0)");
    g.fillStyle = lgl;
    g.fillRect(lx - ls * 7, ly - ls * 7, ls * 14, ls * 14);
    g.restore();
    out.windows.push({ x: lx, y: ly, r: ls * 2 });
    windowOn("z", 2.9, 0.95, 1.0, 1.1, true);
    windowOn("z", D / 2 - 0.4, HW + 0.35, 0.8, 0.75, false);
  }

  /* ── 4) lakdi ka dher (lambi deewar ke saath, daayein) ── */
  {
    const fz = -0.4;
    const u0 = L - 1.75;
    const u1 = L - 0.25;
    const rows = 4;
    const rr = 0.13;
    for (let r = 0; r < rows; r++) {
      const cols = Math.floor((u1 - u0) / (rr * 2)) - (r % 2);
      for (let c = 0; c < cols; c++) {
        const u = u0 + rr + (r % 2) * rr + c * rr * 2 + (R() - 0.5) * 0.03;
        const y = rr + r * rr * 1.72;
        const [mx, my] = P(u, y, fz);
        const pr = rr * M * (0.9 + R() * 0.18);
        const lg = g.createRadialGradient(mx - pr * 0.2, my - pr * 0.25, 0, mx, my, pr);
        const tone = 0.8 + R() * 0.4;
        lg.addColorStop(0, `rgb(${196 * tone},${150 * tone},${98 * tone})`);
        lg.addColorStop(0.75, `rgb(${150 * tone},${104 * tone},${60 * tone})`);
        lg.addColorStop(1, "rgb(50,30,14)");
        g.fillStyle = lg;
        g.beginPath();
        g.ellipse(mx, my, pr * 0.92, pr, 0, 0, TAU);
        g.fill();
        g.strokeStyle = "rgba(90,56,26,0.5)";
        g.lineWidth = 0.5;
        g.beginPath();
        g.ellipse(mx, my, pr * 0.45, pr * 0.5, 0, 0, TAU);
        g.stroke();
      }
    }
    /* dher pe barf */
    const top = rr + (rows - 1) * rr * 1.72 + rr;
    const pts = [];
    for (let k = 0; k <= 10; k++) pts.push([u0 + ((u1 - u0) * k) / 10, top + 0.04 + Math.sin((k / 10) * Math.PI) * 0.1 + R() * 0.04, fz]);
    pts.push([u1 + 0.05, top - 0.08, fz], [u0 - 0.05, top - 0.08, fz]);
    poly(pts, "rgb(220,228,246)");
  }

  /* ── 5) chhat: barf ki slab ── */
  const rz0 = -OV;
  const ry0 = HW - OV * slope;
  /* door wale gable overhang ke neeche ki lakdi (soffit) — yahan se ab ped nahi dikhenge */
  poly([[-OG, ridgeY, D / 2], [0.02, ridgeY - 0.02, D / 2], [0.02, HW - 0.02, D + 0.02], [0.02, ry0, D + OV], [-OG, ry0, D + OV]], "rgb(26,16,9)");
  g.strokeStyle = "rgba(70,44,24,0.8)";
  g.lineWidth = Math.max(0.6, M * 0.03);
  g.beginPath();
  for (let k = 1; k < 6; k++) {
    const z = mix(D / 2, D + OV, k / 6);
    const y = mix(ridgeY, ry0, k / 6) - 0.02;
    const [a, b] = P(-OG, y, z);
    const [c, d] = P(0, y, z);
    g.moveTo(a, b);
    g.lineTo(c, d);
  }
  g.stroke();
  /* chhat ke kinare ki lakdi (fascia) — gable aur eave dono */
  poly([[-OG, ry0, rz0], [L + OG, ry0, rz0], [L + OG, ry0 - 0.2, rz0], [-OG, ry0 - 0.2, rz0]], "rgb(36,22,12)");
  poly([[-OG, ry0, rz0], [-OG, ridgeY, D / 2], [-OG, ridgeY - 0.22, D / 2], [-OG, ry0 - 0.22, rz0]], "rgb(56,34,18)");
  poly([[-OG, ridgeY, D / 2], [-OG, HW - OV * slope, D + OV], [-OG, HW - OV * slope - 0.22, D + OV], [-OG, ridgeY - 0.22, D / 2]], "rgb(48,30,16)");
  /* paas wali chhat ki barf ki upari satah — ridge pe chaand ki roshni, neeche neeli */
  {
    const [ax, ay] = P(L / 2, ridgeY + ST, D / 2);
    const [bx, by] = P(L / 2, ry0 + ST, rz0);
    const sg = g.createLinearGradient(ax, ay, bx, by);
    sg.addColorStop(0, "rgb(236,242,252)");
    sg.addColorStop(0.55, "rgb(198,212,238)");
    sg.addColorStop(1, "rgb(172,190,224)");
    poly([[-OG - 0.04, ridgeY + ST, D / 2], [L + OG + 0.04, ridgeY + ST, D / 2], [L + OG + 0.04, ry0 + ST, rz0], [-OG - 0.04, ry0 + ST, rz0]], sg);
    /* barf mein halki lehrein / hawa ke nishaan */
    g.save();
    poly([[-OG, ridgeY + ST, D / 2], [L + OG, ridgeY + ST, D / 2], [L + OG, ry0 + ST, rz0], [-OG, ry0 + ST, rz0]]);
    g.clip();
    for (let k = 0; k < 60; k++) {
      const u = -OG + R() * (L + OG * 2);
      const t = R();
      const z = mix(D / 2, rz0, t);
      const y = mix(ridgeY, ry0, t) + ST;
      const [px, py] = P(u, y, z);
      const rr = M * (0.25 + R() * 0.6);
      const bg = g.createRadialGradient(px, py, 0, px, py, rr);
      bg.addColorStop(0, R() > 0.35 ? "rgba(255,255,255,0.1)" : "rgba(120,140,185,0.06)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = bg;
      g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    g.restore();
    /* barf ki satah ki baarik banawat: daane, hawa ki lehrein, chamakte kan */
    {
      const tex = document.createElement("canvas");
      tex.width = tex.height = 96;
      const tg = tex.getContext("2d");
      for (let k = 0; k < 900; k++) {
        const v = R();
        tg.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.15 + R() * 0.25})` : `rgba(90,110,160,${0.08 + R() * 0.15})`;
        tg.fillRect(R() * 96, R() * 96, 1 + R() * 1.5, 1);
      }
      const roofPoly = [[-OG, ridgeY + ST, D / 2], [L + OG, ridgeY + ST, D / 2], [L + OG, ry0 + ST, rz0], [-OG, ry0 + ST, rz0]];
      g.save();
      poly(roofPoly);
      g.clip();
      g.fillStyle = g.createPattern(tex, "repeat");
      g.globalAlpha = 0.55;
      g.fill();
      g.globalAlpha = 1;
      /* chaand mein chamakte barf ke kan */
      for (let k = 0; k < 120; k++) {
        const t = R();
        const [px, py] = P(-OG + R() * (L + OG * 2), mix(ridgeY, ry0, t) + ST, mix(D / 2, rz0, t));
        g.fillStyle = `rgba(255,255,255,${0.5 + R() * 0.5})`;
        g.fillRect(px, py, 1, 1);
      }
      g.restore();
    }
    /* chaand baayein-peeche: baayein hissa thoda ujla, daayein thoda neela */
    {
      const [lx0, ly0] = P(-OG, ridgeY, D / 4);
      const [lx1, ly1] = P(L + OG, ridgeY, D / 4);
      const lg2 = g.createLinearGradient(lx0, ly0, lx1, ly1);
      lg2.addColorStop(0, "rgba(255,255,255,0.12)");
      lg2.addColorStop(0.6, "rgba(255,255,255,0)");
      lg2.addColorStop(1, "rgba(60,80,130,0.12)");
      poly([[-OG - 0.04, ridgeY + ST, D / 2], [L + OG + 0.04, ridgeY + ST, D / 2], [L + OG + 0.04, ry0 + ST, rz0], [-OG - 0.04, ry0 + ST, rz0]], lg2);
    }
    /* ridge pe chamakti lakeer */
    g.strokeStyle = "rgba(250,252,255,0.85)";
    g.lineWidth = Math.max(1, M * 0.05);
    g.beginPath();
    let [a, b] = P(-OG, ridgeY + ST, D / 2);
    let [c, d] = P(L + OG, ridgeY + ST, D / 2);
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }
  /* gable kinare pe barf ki motai (cross-section), thoda gol */
  {
    const band = (z0, y0, z1, y1) => {
      const [ax, ay] = P(-OG, y0, z0);
      const [bx, by] = P(-OG, y0 + ST, z0);
      const gg = g.createLinearGradient(bx, by, ax, ay);
      gg.addColorStop(0, "rgb(246,249,255)");
      gg.addColorStop(1, "rgb(206,218,242)");
      const pts = [[-OG - 0.05, y0 + ST, z0], [-OG - 0.05, y1 + ST, z1]];
      const n = 9;
      for (let k = n; k >= 0; k--) {
        const t = k / n;
        pts.push([-OG - 0.05, mix(y0, y1, t) - 0.02 - (k % 2 ? R() * 0.07 : 0), mix(z0, z1, t)]);
      }
      poly(pts, gg);
    };
    band(rz0, ry0, D / 2, ridgeY);
    band(D / 2, ridgeY, D + OV, ry0);
  }
  /* eave pe latakti barf (lip) + kandeel */
  {
    const pts = [[-OG - 0.05, ry0 + ST, rz0], [L + OG + 0.04, ry0 + ST, rz0]];
    const n = 22;
    for (let k = n; k >= 0; k--) {
      const u = -OG + ((L + OG * 2) * k) / n;
      pts.push([u, ry0 - 0.05 - (0.04 + R() * 0.16) * (k % 2 ? 1 : 0.4), rz0 - 0.03]);
    }
    const [ax, ay] = P(L / 2, ry0 + ST, rz0);
    const [bx, by] = P(L / 2, ry0 - 0.2, rz0);
    const lg = g.createLinearGradient(ax, ay, bx, by);
    lg.addColorStop(0, "rgb(214,226,246)");
    lg.addColorStop(1, "rgb(160,178,216)");
    poly(pts, lg);
    for (let k = 0; k < 30; k++) {
      const u = -OG + 0.1 + R() * (L + OG * 2 - 0.2);
      const len = 0.08 + Math.pow(R(), 2) * 0.55;
      const [a, b] = P(u, ry0 - 0.06, rz0 - 0.03);
      const [, d] = P(u, ry0 - 0.06 - len, rz0 - 0.03);
      const w = Math.max(0.8, M * 0.03);
      const ig = g.createLinearGradient(a, b, a, d);
      ig.addColorStop(0, "rgba(225,238,255,0.95)");
      ig.addColorStop(1, "rgba(200,222,255,0.35)");
      g.fillStyle = ig;
      g.beginPath();
      g.moveTo(a - w, b);
      g.lineTo(a + w, b);
      g.lineTo(a + w * 0.1, d);
      g.closePath();
      g.fill();
    }
  }

  /* ── 5b) chhat ke kinare pe Christmas ki rangeen batti (C9 bulbs), latakti taar ke saath ── */
  {
    const cols = [[255, 70, 60], [60, 210, 110], [255, 190, 60], [80, 150, 255], [255, 120, 200]];
    const string = (pts3) => {
      /* taar: har do hook ke beech jhool (catenary) */
      const bulbs = [];
      g.strokeStyle = "rgba(14,18,14,0.9)";
      g.lineWidth = Math.max(0.6, M * 0.014);
      g.beginPath();
      for (let k = 0; k < pts3.length - 1; k++) {
        const A0 = pts3[k];
        const A1 = pts3[k + 1];
        for (let q = 0; q <= 8; q++) {
          const t = q / 8;
          const sag = Math.sin(t * Math.PI) * 0.09;
          const pt = [mix(A0[0], A1[0], t), mix(A0[1], A1[1], t) - sag, mix(A0[2], A1[2], t)];
          const [a, b] = P(...pt);
          if (k === 0 && q === 0) g.moveTo(a, b);
          else g.lineTo(a, b);
          if (q === 4) bulbs.push(pt);
        }
      }
      g.stroke();
      bulbs.forEach((pt, i) => {
        const c = cols[i % cols.length];
        const [bx, by] = P(pt[0], pt[1] - 0.015, pt[2]);
        const br = Math.max(1.3, M * 0.062);
        g.save();
        g.globalCompositeOperation = "lighter";
        const gl = g.createRadialGradient(bx, by + br, 0, bx, by + br, br * 7);
        gl.addColorStop(0, rgb(c, 0.5));
        gl.addColorStop(0.35, rgb(c, 0.12));
        gl.addColorStop(1, rgb(c, 0));
        g.fillStyle = gl;
        g.fillRect(bx - br * 7, by - br * 6, br * 14, br * 14);
        g.restore();
        g.fillStyle = "rgb(30,34,30)";
        g.fillRect(bx - br * 0.45, by - br * 0.5, br * 0.9, br * 0.7);
        const bg2 = g.createRadialGradient(bx - br * 0.25, by + br * 0.7, 0, bx, by + br, br * 1.2);
        bg2.addColorStop(0, "rgba(255,255,240,1)");
        bg2.addColorStop(0.45, rgb(c));
        bg2.addColorStop(1, rgb(mixc(c, [0, 0, 0], 0.45)));
        g.fillStyle = bg2;
        g.beginPath();
        g.ellipse(bx, by + br, br * 0.62, br * 1.05, 0, 0, TAU);
        g.fill();
        out.windows.push({ x: bx, y: by + br, r: br * 2.2 });
      });
    };
    const eave = [];
    for (let u = -OG + 0.15; u <= L + OG - 0.1; u += 0.62) eave.push([u, ry0 - 0.3, rz0 - 0.06]);
    string(eave);
    const rake = [];
    for (let t = 0.03; t <= 0.97; t += 0.12) rake.push([-OG - 0.06, mix(ry0, ridgeY, t) - 0.26, mix(rz0, D / 2, t)]);
    string(rake);
  }

  /* ── 6) chimney: patthar, chhat ke upar, do dikhti satah + barf ki topi ── */
  {
    const c0 = L * 0.7;
    const cw = 0.75;
    const zf = D / 2 - 0.95;
    const zb = zf + cw;
    const top = ridgeY + 0.95;
    const yBase = roofY(zf) - 0.1;
    const stones = (face) => {
      /* face 'z': saamne (z = zf), 'x': baayein (x = c0) */
      const A = face === "z" ? (u, v) => [c0 + u, v, zf] : (u, v) => [c0, v, zf + u];
      g.save();
      poly([A(0, yBase), A(cw, yBase), A(cw, top), A(0, top)], face === "z" ? "rgb(30,28,30)" : "rgb(44,42,44)");
      g.clip();
      /* asli patthar: alag alag naap ke, gol-kone wale, beech mein gaara */
      let v = yBase;
      while (v < top) {
        const rh = 0.13 + R() * 0.1;
        let u = -R() * 0.15;
        while (u < cw) {
          const sw2 = 0.14 + R() * 0.22;
          const c = 70 + R() * 55 + (face === "x" ? 24 : 0);
          const warm = R() * 12;
          const g0 = 0.018;
          const pts = [];
          const corners = [[u + g0, v + g0], [u + sw2 - g0, v + g0], [u + sw2 - g0, v + rh - g0], [u + g0, v + rh - g0]];
          for (let k = 0; k < 4; k++) {
            const [cu, cv] = corners[k];
            const [nu, nv] = corners[(k + 1) % 4];
            pts.push(A(cu + (nu - cu) * 0.15 + (R() - 0.5) * 0.02, cv + (nv - cv) * 0.15 + (R() - 0.5) * 0.02));
            pts.push(A(cu + (nu - cu) * 0.85 + (R() - 0.5) * 0.02, cv + (nv - cv) * 0.85 + (R() - 0.5) * 0.02));
          }
          const [px0, py0] = P(...A(u + sw2 / 2, v + rh));
          const [px1, py1] = P(...A(u + sw2 / 2, v));
          const sg2 = g.createLinearGradient(px0, py0, px1, py1);
          sg2.addColorStop(0, `rgb(${c + 18 + warm},${c + 14},${c + 10})`);
          sg2.addColorStop(1, `rgb(${c - 14 + warm},${c - 17},${c - 20})`);
          poly(pts, sg2);
          u += sw2;
        }
        v += rh;
      }
      g.restore();
    };
    stones("x");
    stones("z");
    /* upar ka cap */
    poly([[c0 - 0.06, top, zf - 0.06], [c0 + cw + 0.06, top, zf - 0.06], [c0 + cw + 0.06, top, zb + 0.06], [c0 - 0.06, top, zb + 0.06]], "rgb(40,38,40)");
    const capPts = [];
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * Math.PI;
      capPts.push([c0 + cw / 2 - Math.cos(t) * (cw / 2 + 0.08), top + 0.05 + Math.sin(t) * 0.16, zf - 0.07]);
    }
    poly(capPts, "rgb(236,242,252)");
    /* chimney ke neeche barf ka dher */
    const pile = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      pile.push([c0 - 0.25 + (cw + 0.5) * t, yBase + 0.12 + Math.sin(t * Math.PI) * 0.2 + R() * 0.04, zf - 0.08]);
    }
    pile.push([c0 + cw + 0.25, yBase - 0.05, zf - 0.08], [c0 - 0.25, yBase - 0.05, zf - 0.08]);
    poly(pile, "rgb(224,232,248)");
    const [tx, ty] = P(c0 + cw / 2, top + 0.15, zf + cw / 2);
    out.chimney = { x: tx, y: ty };
  }

  /* ── 7) deewar ke saath barf ka dher (dono deewarein) ── */
  {
    /* naram dher: deewar ke saath gol-matol barf ke gucche, kinare zameen mein ghul jaate */
    const drift = (axis, from, to) => {
      const at = (u, h, d) => (axis === "x" ? [u, h, -d] : [-d, h, u]);
      const n = Math.round(Math.abs(to - from) * 3);
      const lit = axis === "x" ? [200, 212, 238] : [226, 234, 250];
      for (let k = 0; k <= n; k++) {
        const u = from + ((to - from) * k) / n + (R() - 0.5) * 0.15;
        const h = 0.1 + N.fbm(u * 0.45 + (axis === "x" ? 0 : 40), 5, 3) * 0.3;
        const [px, py] = P(...at(u, h * 0.45, 0.28));
        const rx = M * (0.45 + R() * 0.35);
        const ry = M * (0.16 + h * 0.4);
        const bg = g.createRadialGradient(px, py - ry * 0.3, 0, px, py, rx);
        bg.addColorStop(0, rgb(lit, 0.95));
        bg.addColorStop(0.55, rgb(mixc(lit, [176, 192, 224], 0.5), 0.75));
        bg.addColorStop(1, rgb([176, 192, 224], 0));
        g.fillStyle = bg;
        g.beginPath();
        g.ellipse(px, py, rx, ry, 0, 0, TAU);
        g.fill();
      }
    };
    drift("z", D + E, 2.15);
    drift("z", 0.62, -0.3);
    drift("x", -0.3, L - 1.85);
    drift("x", L - 0.2, L + E + 0.2);
  }
  /* ── 8) darwaze ke paas barf mein gada hua bel-cha (shovel) ── */
  {
    const [h0x, h0y] = P(-0.2, 1.25, 0.42);
    const [h1x, h1y] = P(-0.42, 0.25, 0.5);
    g.strokeStyle = "rgb(120,80,40)";
    g.lineWidth = Math.max(1, M * 0.045);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(h0x, h0y);
    g.lineTo(h1x, h1y);
    g.stroke();
    g.strokeStyle = "rgb(30,26,24)";
    g.lineWidth = Math.max(1, M * 0.06);
    g.beginPath();
    g.moveTo(h0x - M * 0.06, h0y);
    g.lineTo(h0x + M * 0.06, h0y);
    g.stroke();
    g.lineCap = "butt";
    const bl = [[-0.33, 0.32, 0.36], [-0.33, 0.32, 0.64], [-0.5, -0.02, 0.66], [-0.5, -0.02, 0.34]];
    poly(bl, "rgb(70,76,84)");
    const [sx, sy] = P(-0.48, 0.04, 0.5);
    g.fillStyle = "rgba(226,234,250,0.95)";
    g.beginPath();
    g.ellipse(sx, sy, M * 0.22, M * 0.08, 0, 0, TAU);
    g.fill();
  }
  out.box = { x0: P(-OG, 0, 0)[0], x1: P(L + OG, 0, 0)[0], base };
  return out;
}

/* ── chamakti kaanch ki bauble ── */
function bauble(g, x, y, r, col) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  gr.addColorStop(0, rgb(mixc(col, [255, 255, 255], 0.6)));
  gr.addColorStop(0.35, rgb(col));
  gr.addColorStop(0.85, rgb(mixc(col, [0, 0, 0], 0.65)));
  gr.addColorStop(1, rgb(mixc(col, [255, 220, 160], 0.3)));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.beginPath();
  g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.18, r * 0.11, -0.6, 0, TAU);
  g.fill();
  g.fillStyle = "rgb(190,160,90)";
  g.fillRect(x - r * 0.22, y - r * 1.12, r * 0.44, r * 0.25);
}

function buildScene(W, H, DPR, mobile) {
  const N = makeNoise(9173);
  const R = N.R;
  const portrait = W / H < 1.5;
  const c = makeCanvas(Math.round(W * DPR), Math.round(H * DPR));
  const g = c.getContext("2d");
  g.scale(DPR, DPR);
  const S = {};
  const moonR = Math.min(H * 0.17, W * (portrait ? 0.09 : 0.06));
  const moon = { x: W * 0.5, y: H * (portrait ? 0.22 : 0.25), r: moonR };
  const gTop = H * (portrait ? 0.74 : 0.72);
  S.moon = moon;
  S.groundY = gTop;

  /* ── 1) aasmaan + chaand ki dhundhli roshni + patle baadal (per-pixel, CSS resolution) ── */
  const sky = makeCanvas(W, H);
  const sg = sky.getContext("2d");
  const id = sg.createImageData(W, H);
  const d = id.data;
  const cloudA = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const br = [mix(3, 34, Math.pow(v, 1.5)), mix(10, 64, Math.pow(v, 1.3)), mix(32, 122, Math.pow(v, 1.1))];
    for (let x = 0; x < W; x++) {
      const dx = (x - moon.x) / moonR;
      const dy = (y - moon.y) / moonR;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const glow = 0.9 / Math.pow(Math.max(1, dist), 1.7) + 0.18 * Math.exp(-dist / 7);
      let r = br[0] + glow * 120;
      let gg = br[1] + glow * 150;
      let b = br[2] + glow * 190;
      /* baadal: lambe patle, chaand ke paas roshan */
      const band = smooth(0.08, 0.2, v) * (1 - smooth(0.5, 0.66, v));
      if (band > 0) {
        const n = N.fbm(x * 0.0036 + 3, y * 0.013, 5);
        const ca = smooth(0.5, 0.78, n) * band * 0.55;
        if (ca > 0.002) {
          const lit = 40 + glow * 260;
          r = mix(r, lit * 0.86, ca);
          gg = mix(gg, lit * 0.92, ca);
          b = mix(b, lit * 1.05 + 25, ca);
          cloudA[y * W + x] = ca;
        }
      }
      const gn = (R() - 0.5) * 3;
      const i = (y * W + x) * 4;
      d[i] = r + gn;
      d[i + 1] = gg + gn;
      d[i + 2] = b + gn;
      d[i + 3] = 255;
    }
  }
  sg.putImageData(id, 0, 0);
  g.drawImage(sky, 0, 0, W, H);

  /* taare: zyaadatar dhundhle, kuch chamakdaar, halka rang; baadal aur chaand ki roshni mein chhupte */
  S.stars = [];
  const ns = Math.round((W * H) / 520);
  for (let i = 0; i < ns; i++) {
    const x = R() * W;
    const y = Math.pow(R(), 1.3) * gTop * 0.85;
    const md = Math.hypot(x - moon.x, y - moon.y) / moonR;
    if (md < 2.2) continue;
    const m = Math.pow(R(), 5);
    let a = (0.12 + m * 0.88) * smooth(2.2, 6, md) * (1 - (cloudA[(y | 0) * W + (x | 0)] || 0) * 1.6);
    if (a <= 0.03) continue;
    const tint = R();
    const col = tint < 0.2 ? [255, 226, 196] : tint < 0.45 ? [206, 222, 255] : [245, 248, 255];
    g.fillStyle = rgb(col, a);
    g.beginPath();
    g.arc(x, y, 0.35 + m * 1.05, 0, TAU);
    g.fill();
    if (m > 0.45) {
      const gl = g.createRadialGradient(x, y, 0, x, y, 3 + m * 4);
      gl.addColorStop(0, rgb(col, a * 0.35));
      gl.addColorStop(1, rgb(col, 0));
      g.fillStyle = gl;
      g.fillRect(x - 8, y - 8, 16, 16);
      S.stars.push({ x, y });
    }
  }

  /* ── 2) chaand: per-pixel (asli maria ki jagah, craters, khurdurahat, kinare ka andhera) ── */
  {
    const MARIA = [
      [-0.55, 0.02, 0.3, 0.5, 0.8], [-0.28, -0.38, 0.3, 0.26, 1], [0.17, -0.37, 0.17, 0.16, 1],
      [0.33, -0.06, 0.22, 0.18, 1], [0.68, -0.27, 0.1, 0.13, 1.1], [0.58, 0.16, 0.13, 0.16, 0.85],
      [0.41, 0.31, 0.09, 0.09, 0.85], [-0.17, 0.4, 0.2, 0.15, 0.8], [-0.5, 0.45, 0.09, 0.09, 0.9],
      [0.0, -0.7, 0.46, 0.07, 0.7], [0.03, -0.19, 0.1, 0.07, 0.8],
    ];
    const craters = [];
    for (let i = 0; i < 46; i++) {
      const a = R() * TAU;
      const rr = Math.sqrt(R()) * 0.9;
      craters.push([Math.cos(a) * rr, Math.sin(a) * rr, 0.012 + Math.pow(R(), 3) * 0.07]);
    }
    craters.push([-0.1, 0.72, 0.045, 1]); // Tycho
    craters.push([-0.22, 0.02, 0.04, 1]); // Copernicus
    const mpx = Math.ceil(moonR * DPR) * 2 + 2;
    const mc = makeCanvas(mpx, mpx);
    const mg = mc.getContext("2d");
    const md = mg.createImageData(mpx, mpx);
    const dd = md.data;
    const half = mpx / 2;
    const rpx = moonR * DPR;
    for (let py = 0; py < mpx; py++) {
      for (let px = 0; px < mpx; px++) {
        const nx = (px + 0.5 - half) / rpx;
        const ny = (py + 0.5 - half) / rpx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.02) continue;
        const nz = Math.sqrt(Math.max(0, 1 - r2));
        /* gole pe texture: kinare pe dabi hui (sphere mapping) */
        const sx = nx * (1.15 - 0.15 * nz);
        const sy = ny * (1.15 - 0.15 * nz);
        /* domain warp: maria ke kinare tedhe-medhe, aapas mein jude (asli chaand jaise) */
        const wx = sx + (N.fbm(sx * 2.2 + 5, sy * 2.2, 4) - 0.5) * 0.42;
        const wy = sy + (N.fbm(sx * 2.2, sy * 2.2 + 9, 4) - 0.5) * 0.42;
        let keep = 1;
        for (const [ux, uy, rx, ry, k] of MARIA) {
          const ex = (wx - ux) / (rx * 1.15);
          const ey = (wy - uy) / (ry * 1.15);
          const e = ex * ex + ey * ey;
          keep *= 1 - k * 0.85 * (1 - smooth(0.15, 1.3, e));
        }
        const mare = (1 - keep) * (0.75 + N.fbm(sx * 9, sy * 9, 3) * 0.5);
        let alb = 0.86 - mare * 0.3 + (N.fbm(sx * 14, sy * 14, 4) - 0.5) * 0.12 + (N.fbm(sx * 40, sy * 40, 2) - 0.5) * 0.05;
        for (const [cx, cy, cr, bright] of craters) {
          const dx = sx - cx;
          const dy = sy - cy;
          const dd2 = Math.sqrt(dx * dx + dy * dy) / cr;
          if (dd2 > 2.4) continue;
          if (bright) alb += 0.18 * Math.exp(-dd2 * dd2 * 1.4) + 0.05 * Math.exp(-dd2 * 0.6);
          else {
            const rim = Math.exp(-Math.pow((dd2 - 1) * 4, 2));
            const bowl = dd2 < 1 ? -0.08 * (1 - dd2) : 0;
            const side = (dx * -0.7 + dy * -0.7) / (cr * dd2 + 1e-6);
            alb += rim * 0.08 * (0.5 + side * 0.5) + bowl;
          }
        }
        const shadeK = 0.74 + 0.26 * Math.pow(nz, 0.6);
        const L = clamp(alb * shadeK, 0, 1.05);
        const aa = clamp((1.0 - Math.sqrt(r2)) * rpx + 0.5, 0, 1);
        const i = (py * mpx + px) * 4;
        dd[i] = 246 * L + 6;
        dd[i + 1] = 246 * L + 6;
        dd[i + 2] = 242 * L + 8;
        dd[i + 3] = 255 * aa;
      }
    }
    mg.putImageData(md, 0, 0);
    g.drawImage(mc, moon.x - mpx / 2 / DPR, moon.y - mpx / 2 / DPR, mpx / DPR, mpx / DPR);
    /* bloom: chaand ke chaaron taraf chamak */
    g.globalCompositeOperation = "lighter";
    const bl = g.createRadialGradient(moon.x, moon.y, moonR * 0.95, moon.x, moon.y, moonR * 1.9);
    bl.addColorStop(0, "rgba(255,250,235,0.22)");
    bl.addColorStop(0.3, "rgba(220,232,255,0.1)");
    bl.addColorStop(1, "rgba(200,220,255,0)");
    g.fillStyle = bl;
    g.fillRect(moon.x - moonR * 2, moon.y - moonR * 2, moonR * 4, moonR * 4);
    g.globalCompositeOperation = "source-over";
  }

  /* ── 3) jungle: door se paas, har part ke beech dhundh ── */
  const FOG = [78, 100, 140];
  const lightFor = (x) => (x < moon.x ? 1 : -1);
  /* sabse door: dhundhle pahaad pe chhote ped */
  g.fillStyle = rgb([34, 50, 82]);
  g.beginPath();
  g.moveTo(0, gTop);
  for (let x = 0; x <= W; x += 6) g.lineTo(x, gTop - H * 0.1 - N.fbm(x * 0.004, 1.3, 3) * H * 0.12);
  g.lineTo(W, gTop);
  g.closePath();
  g.fill();
  const rows = portrait
    ? [{ n: W / 9, top: [0.07, 0.12], fog: 0.78, det: 0, base: 0.005 }, { n: W / 16, top: [0.13, 0.22], fog: 0.55, det: 0, base: 0.015 }, { n: W / 30, top: [0.2, 0.34], fog: 0.3, det: 1, base: 0.03 }]
    : [{ n: W / 10, top: [0.12, 0.2], fog: 0.78, det: 0, base: 0.005 }, { n: W / 18, top: [0.2, 0.32], fog: 0.55, det: 0, base: 0.015 }, { n: W / 34, top: [0.3, 0.5], fog: 0.3, det: 1, base: 0.03 }];
  for (const row of rows) {
    const cnt = Math.round(row.n);
    const list = [];
    for (let i = 0; i < cnt; i++) {
      const x = (i + (R() - 0.5) * 1.6) * (W / cnt);
      const cl = N.n2(x * 0.01, row.fog * 10); // jhund: kahin ghane-oonche, kahin chhote
      let h = H * mix(row.top[0], row.top[1], Math.pow(R(), 1.3) * 0.7 + cl * 0.5);
      const base = gTop + H * row.base + R() * H * 0.018;
      /* chaand ke saamne ped nahi */
      if (Math.abs(x - moon.x) < moonR * 1.4) h = Math.min(h, base - (moon.y + moonR + 6));
      if (h < 8) continue;
      list.push([x, base, h]);
    }
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, base, h] of list) drawSpruce(g, x, base, h, { R, fog: row.fog, fogCol: FOG, detail: row.det, light: lightFor(x), snow: 0.85, wr: 0.3 + R() * 0.14 });
    /* is part ke neeche dhundh */
    const fg = g.createLinearGradient(0, gTop - H * 0.12, 0, gTop + H * 0.04);
    fg.addColorStop(0, rgb(FOG, 0));
    fg.addColorStop(1, rgb(FOG, 0.38));
    g.fillStyle = fg;
    g.fillRect(0, gTop - H * 0.12, W, H * 0.16);
  }

  /* ── 4) barf ki zameen: per-pixel tile (drifts), roshni, door ka dhundh, garam roshni ── */
  const lights = []; // garam roshni jo barf pe padti hai (cabin + tree)
  const cabCx = W * (portrait ? 0.74 : 0.785);
  const cabBase = H * (portrait ? 0.81 : 0.8);
  const cabW = W * (portrait ? 0.42 : 0.25);
  const treeX = W * (portrait ? 0.25 : 0.14);
  const treeBase = H * (portrait ? 0.9 : 0.88);
  const treeH = H * (portrait ? 0.5 : 0.78);
  lights.push({ x: cabCx, y: cabBase + cabW * 0.07, rx: cabW * 0.55, ry: cabW * 0.09, k: 0.28 });
  lights.push({ x: treeX, y: treeBase + 2, rx: treeH * 0.3, ry: treeH * 0.05, k: 0.25 });
  {
    const gy0 = Math.floor(gTop - 6);
    const gh = H - gy0;
    const gc = makeCanvas(W, gh);
    const gctx = gc.getContext("2d");
    const im = gctx.createImageData(W, gh);
    const p = im.data;
    const hf = (x, y) => {
      const dep = clamp((y - gTop) / (H - gTop), 0, 1);
      const sc = 0.25 + dep * 1.2; // paas ke tile bade
      return N.fbm((x - W / 2) * 0.0028 / sc + 11, (y - gTop) * 0.011 / (0.25 + dep * 1.6), 4) * (5 + dep * 26);
    };
    for (let yy = 0; yy < gh; yy++) {
      const y = gy0 + yy;
      for (let x = 0; x < W; x++) {
        const edge = gTop - N.fbm(x * 0.012, 7.7, 3) * 10 + 4;
        if (y < edge - 3) continue;
        const dep = clamp((y - gTop) / (H - gTop), 0, 1);
        const h0 = hf(x, y);
        const hx = hf(x + 1.5, y) - hf(x - 1.5, y);
        const hy = hf(x, y + 1.5) - h0;
        /* chaand peeche-upar hai: jo dhalaan upar ki taraf mudi, wo roshan */
        let s = 0.6 - hy * 0.55 + hx * 0.12 * (x < moon.x ? 1 : -1);
        s = clamp(s, 0, 1);
        const far = 1 - dep;
        let r = mix(70, 222, s);
        let gg = mix(92, 232, s);
        let b = mix(138, 250, s);
        /* door ki barf neeli aur dhundhli */
        r = mix(r, 120, far * 0.45);
        gg = mix(gg, 140, far * 0.45);
        b = mix(b, 184, far * 0.45);
        /* chaand ki seedh mein halki chamak (path) */
        const path = Math.exp(-Math.pow((x - moon.x) / (W * 0.16), 2)) * 0.12 * (0.4 + far);
        r += path * 255;
        gg += path * 255;
        b += path * 255;
        /* garam roshni (khidki, tree) */
        for (const l of lights) {
          const ex = (x - l.x) / l.rx;
          const ey = (y - l.y) / l.ry;
          const w = l.k * Math.exp(-(ex * ex + ey * ey));
          r += w * 255;
          gg += w * 140;
          b += w * 40;
        }
        const gn = (R() - 0.5) * 7;
        /* kabhi kabhi crystal ki chamak */
        const sp = R() > 0.9975 ? 70 : 0;
        const i = (yy * W + x) * 4;
        p[i] = r + gn + sp;
        p[i + 1] = gg + gn + sp;
        p[i + 2] = b + gn + sp;
        p[i + 3] = 255 * clamp((y - (edge - 3)) / 6, 0, 1);
      }
    }
    gctx.putImageData(im, 0, 0);
    g.drawImage(gc, 0, gy0, W, gh);
  }

  /* ── 6) cabin ── */
  const cab = drawCabinReal(g, cabCx, cabBase, cabW, R, N);
  S.windows = cab.windows;
  S.chimney = cab.chimney;

  /* ── 6b) kinaaron pe bade paas ke ped ── */
  const near = portrait ? [[-0.02, 0.62, 0.96], [1.03, 0.58, 0.95]] : [[-0.01, 0.98, 0.9], [0.045, 0.7, 0.86], [0.995, 0.95, 0.92], [0.955, 0.74, 0.87]];
  for (const [u, hh, bv] of near) {
    drawSpruce(g, u * W, H * bv, H * hh, { R, fog: 0.05, detail: 1, light: lightFor(u * W), snow: 1, wr: 0.4 });
  }

  /* ── 7) sajja Christmas tree ── */
  const tiers = drawSpruce(g, treeX, treeBase, treeH, {
    R,
    fog: 0,
    detail: 1,
    light: 1,
    snow: 0.75,
    wr: 0.42,
    dark: [12, 34, 26],
    mid: [32, 70, 48],
  });
  S.treeLights = [];
  {
    /* garland ki lights: tree ke saamne wale hisse pe ghumaavdaar lakeeron mein */
    const strands = 7;
    for (let sIdx = 0; sIdx < strands; sIdx++) {
      for (let k = 0; k < 16; k++) {
        const t = k / 16;
        const ang = t * TAU * 1.1 + sIdx * 0.9;
        const cosA = Math.cos(ang);
        if (cosA < -0.1) continue;
        const yy = treeBase - treeH * 0.95 + (sIdx / strands) * treeH * 0.85 + t * (treeH * 0.85) / strands;
        const ti = tiers.find((q) => q.yT > yy) || tiers[tiers.length - 1];
        const hw = ti.hw * 0.9;
        const xx = treeX + Math.sin(ang) * hw;
        S.treeLights.push({ x: xx, y: yy + ti.th * 0.5, z: cosA });
      }
    }
    g.globalCompositeOperation = "lighter";
    const tg = g.createRadialGradient(treeX, treeBase - treeH * 0.45, 0, treeX, treeBase - treeH * 0.45, treeH * 0.6);
    tg.addColorStop(0, "rgba(255,170,80,0.08)");
    tg.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = tg;
    g.fillRect(treeX - treeH * 0.6, treeBase - treeH * 1.05, treeH * 1.2, treeH * 1.1);
    for (const l of S.treeLights) {
      const r = 2.5 + l.z * 3;
      const lg = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
      lg.addColorStop(0, "rgba(255,236,190,0.8)");
      lg.addColorStop(0.3, "rgba(255,190,100,0.3)");
      lg.addColorStop(1, "rgba(255,150,60,0)");
      g.fillStyle = lg;
      g.fillRect(l.x - r, l.y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    for (const l of S.treeLights) {
      g.fillStyle = "rgb(255,246,220)";
      g.beginPath();
      g.arc(l.x, l.y, 0.8 + l.z * 0.5, 0, TAU);
      g.fill();
    }
    /* baubles */
    const COLS = [[176, 18, 30], [196, 150, 52], [190, 196, 206], [120, 16, 40], [20, 70, 140]];
    const nb = portrait ? 16 : 24;
    for (let i = 0; i < nb; i++) {
      const ti = tiers[2 + Math.floor(R() * (tiers.length - 3))];
      const ang = (R() - 0.5) * 2.2;
      const bx = treeX + Math.sin(ang) * ti.hw * 0.78;
      const by = ti.yT + ti.th * (0.9 + R() * 0.5);
      bauble(g, bx, by, Math.max(2.2, treeH * (0.014 + R() * 0.008)), COLS[i % COLS.length]);
    }
    /* sitara */
    const sx = treeX;
    const sy = treeBase - treeH - treeH * 0.02;
    const sr = treeH * 0.04;
    g.globalCompositeOperation = "lighter";
    const sgl = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2);
    sgl.addColorStop(0, "rgba(255,230,160,0.45)");
    sgl.addColorStop(1, "rgba(255,200,100,0)");
    g.fillStyle = sgl;
    g.fillRect(sx - sr * 3.5, sy - sr * 3.5, sr * 7, sr * 7);
    g.globalCompositeOperation = "source-over";
    const stg = g.createLinearGradient(sx - sr, sy - sr, sx + sr, sy + sr);
    stg.addColorStop(0, "#FFF1B8");
    stg.addColorStop(0.5, "#E2B24A");
    stg.addColorStop(1, "#9A6A1C");
    g.fillStyle = stg;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? sr * 0.42 : sr;
      g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
    S.star = { x: sx, y: sy, r: sr };
  }

  /* ── 8) tree ke neeche gifts (asli 3D dabbe, thodi barf, parchhai, tree ki garam roshni) ── */
  {
    const gs = clamp(treeH / 250, 0.85, 1.6);
    const SIZES = [[30, 22], [22, 30], [40, 15], [26, 25], [34, 24], [19, 16], [28, 34], [24, 18]];
    const spr = SIZES.map(([fw, fh], i) => giftSprite(GIFT_STYLES[i % GIFT_STYLES.length], Math.round(fw * gs), Math.round(fh * gs), DPR, 11 + i * 17));
    const pile = portrait
      ? [[6, -34, 7], [1, 6, 8], [3, 40, 6], [0, -50, 0], [4, -14, 0], [2, 22, 0], [5, 52, 0]]
      : [[6, -40, 7], [1, 2, 8], [3, 44, 6], [0, -62, 0], [4, -22, 0], [2, 24, 0], [5, 64, 0]];
    const placed = [];
    for (const [i, dx, lift] of pile) {
      const sp = spr[i];
      const x = treeX + dx * gs;
      const yb = treeBase + 3 - lift * gs;
      /* parchhai */
      g.fillStyle = "rgba(10,20,38,0.45)";
      g.beginPath();
      g.ellipse(x + sp.dx * 0.25, yb, sp.w / 2 + 3, 2.5 + sp.dy * 0.25, 0, 0, TAU);
      g.fill();
      const left = x - sp.w / 2;
      const top = yb - sp.h;
      g.drawImage(sp.c, left - sp.ox, top - sp.pad, sp.cw, sp.ch);
      /* barf ki patli topi */
      const sh = 1 + R() * 1.6;
      const { fw, dx: ddx, dy } = sp;
      g.fillStyle = "#EEF3FC";
      g.beginPath();
      g.moveTo(left - 0.4, top + dy + 0.5);
      g.quadraticCurveTo(left, top + dy * 0.4 - sh * 0.7, left + ddx + 1, top - sh * 0.7);
      g.lineTo(left + sp.w - 1, top - sh * 0.5);
      g.quadraticCurveTo(left + sp.w + 0.6, top, left + fw + 0.4, top + dy + 0.4);
      g.quadraticCurveTo(left + fw * 0.6, top + dy + sh * 0.9, left + fw * 0.3, top + dy + sh * 0.3);
      g.quadraticCurveTo(left + fw * 0.1, top + dy + sh * 0.7, left - 0.4, top + dy + 0.5);
      g.closePath();
      g.fill();
      g.drawImage(sp.bc, left - sp.ox, top - sp.pad, sp.cw, sp.ch);
      placed.push([left, top, sp.w, sp.h]);
    }
    /* tree ki lights ki garam roshni gifts pe */
    g.globalCompositeOperation = "lighter";
    const wg = g.createRadialGradient(treeX, treeBase - treeH * 0.1, 0, treeX, treeBase - treeH * 0.1, treeH * 0.35);
    wg.addColorStop(0, "rgba(255,170,90,0.14)");
    wg.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = wg;
    g.fillRect(treeX - treeH * 0.35, treeBase - treeH * 0.45, treeH * 0.7, treeH * 0.5);
    g.globalCompositeOperation = "source-over";
  }

  /* ── 9) saamne ki dhundhli barf ki lehar (camera ke bahut paas — out of focus) ── */
  {
    g.save();
    if ("filter" in g) g.filter = `blur(${Math.max(1.5, H * 0.006)}px)`;
    const fy = H * 0.965;
    const fgr = g.createLinearGradient(0, fy - H * 0.05, 0, H);
    fgr.addColorStop(0, "rgb(196,210,234)");
    fgr.addColorStop(1, "rgb(150,168,204)");
    g.fillStyle = fgr;
    g.beginPath();
    g.moveTo(-10, H + 10);
    for (let x = -10; x <= W + 10; x += 8) g.lineTo(x, fy - N.fbm(x * 0.006, 4.4, 3) * H * 0.07);
    g.lineTo(W + 10, H + 10);
    g.closePath();
    g.fill();
    g.restore();
  }

  /* ── 10) vignette + film grain (camera jaisa) ── */
  const vg = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.hypot(W, H) * 0.62);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(2,6,16,0.42)");
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  {
    const gz = 128;
    const nc = makeCanvas(gz, gz);
    const ng = nc.getContext("2d");
    const nd = ng.createImageData(gz, gz);
    for (let i = 0; i < gz * gz; i++) {
      const v = 128 + (R() - 0.5) * 70;
      nd.data[i * 4] = nd.data[i * 4 + 1] = nd.data[i * 4 + 2] = v;
      nd.data[i * 4 + 3] = 14;
    }
    ng.putImageData(nd, 0, 0);
    const pat = g.createPattern(nc, "repeat");
    if (pat) {
      g.fillStyle = pat;
      g.fillRect(0, 0, W, H);
    }
  }
  S.canvas = c;
  return S;
}

const makeCanvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w | 0);
  c.height = Math.max(1, h | 0);
  return c;
};

/* naram gol roshni ka sprite */
function softSprite(r, stops) {
  const c = makeCanvas(r * 2, r * 2);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
}

/* baadal ka sprite: bahut saare naram dhabbe — asli baadal ki tarah bikhre kinare */
function cloudSprite(w, h, seed) {
  let s = seed;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = makeCanvas(w, h);
  const g = c.getContext("2d");
  for (let i = 0; i < 70; i++) {
    const t = R();
    const x = w * (0.08 + t * 0.84);
    const y = h * (0.5 + (R() - 0.5) * 0.5 * Math.sin(t * Math.PI));
    const r = h * (0.12 + R() * 0.3) * Math.sin(0.25 + t * 2.6);
    if (r <= 1) continue;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(190,205,230,0.11)");
    gr.addColorStop(1, "rgba(190,205,230,0)");
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

function startScene(canvas, host, bgCanvas, onReady) {
  const ctx = canvas.getContext("2d");
  const html = document.documentElement;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || html.classList.contains("lite");
  const mobile = window.matchMedia?.("(max-width: 768px), (pointer: coarse)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2);
  const FRAME = mobile ? 1000 / 30 : 0;

  let W = 0;
  let H = 0;
  let SC = null; // bana hua scene
  let moon = { x: 0, y: 0, r: 1 };
  let groundY = 0;
  let treeLights = [];
  let skyStars = [];
  let windows = [];
  let chimney = { x: 0, y: 0 };
  let flakes = [];
  let smoke = [];
  let glints = [];
  let clouds = [];
  let sleighT = 6; // pehli udaan 6s baad
  const CYCLE = 26;
  const FLIGHT = 9;
  let gust = 0;
  let gustTarget = 0;
  let gustTimer = 0;
  const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0 };

  /* sprites (ek baar) */
  const SPR = {
    flake: softSprite(16, [[0, "rgba(255,255,255,1)"], [0.35, "rgba(250,252,255,0.85)"], [1, "rgba(240,246,255,0)"]]),
    bokeh: softSprite(32, [[0, "rgba(235,242,255,0.55)"], [0.55, "rgba(230,238,255,0.35)"], [0.8, "rgba(230,238,255,0.12)"], [1, "rgba(230,238,255,0)"]]),
    warm: softSprite(32, [[0, "rgba(255,214,140,0.9)"], [0.25, "rgba(255,180,90,0.45)"], [1, "rgba(255,150,60,0)"]]),
    fire: softSprite(48, [[0, "rgba(255,170,70,0.5)"], [0.4, "rgba(255,130,40,0.18)"], [1, "rgba(255,110,30,0)"]]),
    cold: softSprite(16, [[0, "rgba(235,244,255,1)"], [0.3, "rgba(210,228,255,0.5)"], [1, "rgba(200,220,255,0)"]]),
    smoke: softSprite(32, [[0, "rgba(176,186,204,0.32)"], [0.6, "rgba(160,172,194,0.14)"], [1, "rgba(150,160,185,0)"]]),
    red: softSprite(16, [[0, "rgba(255,90,70,1)"], [0.3, "rgba(255,50,40,0.6)"], [1, "rgba(255,30,30,0)"]]),
  };


  function newFlake(spawnTop) {
    /* z: gehrai — door ke chhote/dheeme, paas ke bade/tez, sabse paas ke dhundhle (bokeh) */
    const z = Math.pow(Math.random(), 1.6);
    const near = z > 0.86;
    const k = Math.min(1.6, Math.max(0.7, W / 1200));
    return {
      x: Math.random() * (W + 120) - 60,
      y: spawnTop ? -10 - Math.random() * 40 : Math.random() * H,
      z,
      r: near ? (5 + Math.random() * 6) * k : (0.5 + z * 2.4 + Math.random() * 0.5) * k,
      vy: 0,
      vx: 0,
      sw: Math.random() * TAU, // jhool ka phase
      sf: 0.6 + Math.random() * 1.4, // jhool ki speed
      sa: 6 + Math.random() * 18, // jhool kitna
      rot: Math.random() * TAU, // ghoomna (patla flake kabhi chauda kabhi patla dikhe)
      rs: (Math.random() - 0.5) * 3,
      land: groundY + (z * (H - groundY) * 1.25) + Math.random() * 8, // gehrai ke hisaab se kahan zameen pe girega
      dead: 0,
      near,
      a: near ? 0.35 + Math.random() * 0.25 : 0.45 + z * 0.5,
    };
  }

  let builtW = 0;
  let builtH = 0;
  function layout() {
    const r = host.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    /* poora scene code se banao (sirf naap badalne pe dobara) */
    if (W !== builtW || H !== builtH) {
      builtW = W;
      builtH = H;
      SC = buildScene(W, H, DPR, mobile);
      if (bgCanvas) {
        bgCanvas.width = SC.canvas.width;
        bgCanvas.height = SC.canvas.height;
        bgCanvas.getContext("2d").drawImage(SC.canvas, 0, 0);
        SC.canvas = null;
      }
      onReady?.();
    }
    moon = SC.moon;
    groundY = SC.groundY;
    chimney = SC.chimney;
    windows = SC.windows.map((w) => ({ x: w.x, y: w.y, k: 1, r: w.r, f: Math.random() * 10, n: 0.6 }));
    treeLights = SC.treeLights.filter((_, i) => i % 2 === 0).map((l) => ({ x: l.x, y: l.y, ph: Math.random() * TAU, sp: 0.5 + Math.random() * 2.2, big: l.z > 0.7 }));
    skyStars = SC.stars.slice(0, mobile ? 14 : 30).map((p) => ({ x: p.x, y: p.y, ph: Math.random() * TAU, sp: 0.8 + Math.random() * 2.5 }));
    /* barf: kitni — area ke hisaab se */
    const n = reduce ? 0 : Math.round(Math.min(mobile ? 170 : 420, Math.max(70, (W * H) / (mobile ? 1500 : 1900))));
    flakes = [];
    for (let i = 0; i < n; i++) flakes.push(newFlake(false));
    glints = [];
    const gn = mobile ? 28 : 60;
    for (let i = 0; i < gn; i++) {
      const y = groundY + Math.pow(Math.random(), 0.8) * (H - groundY);
      glints.push({ x: Math.random() * W, y, ph: Math.random() * TAU, sp: 0.4 + Math.random() * 1.2, s: 0.6 + ((y - groundY) / Math.max(1, H - groundY)) * 1.4 });
    }
    clouds = [];
    const cw = Math.max(260, moon.r * 6);
    for (let i = 0; i < 0; i++) {
      clouds.push({ spr: cloudSprite(Math.round(cw), Math.round(cw * 0.22), 19 + i * 71), x: Math.random() * (W + cw) - cw, y: moon.y + (i - 1) * moon.r * 0.9 + (Math.random() - 0.5) * moon.r * 0.5, v: 3 + Math.random() * 4, w: cw, h: cw * 0.22 });
    }
  }

  /* hawa: dheere badalte jhonke + upar-neeche alag (turbulence) */
  const windAt = (x, y, t) => gust + Math.sin(t * 0.35 + y * 0.004) * 8 + Math.sin(t * 1.3 + x * 0.006) * 4;

  function step(dt, t) {
    gustTimer -= dt;
    if (gustTimer <= 0) {
      gustTarget = Math.random() < 0.3 ? (Math.random() - 0.3) * 70 : (Math.random() - 0.4) * 22;
      gustTimer = 3 + Math.random() * 6;
    }
    gust += (gustTarget - gust) * Math.min(1, dt * 0.6);
    ptr.t = Math.max(0, ptr.t - dt);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (f.dead > 0) {
        /* zameen pe gira — wahin ruk ke pighal ke ghul jaata hai */
        f.dead -= dt;
        if (f.dead <= 0) flakes[i] = newFlake(true);
        continue;
      }
      /* terminal velocity: hawa ka drag — bada/paas wala tez dikhta (parallax) */
      const term = 16 + f.z * 52;
      f.vy += (term - f.vy) * Math.min(1, dt * 1.8);
      const w = windAt(f.x, f.y, t) * (0.35 + f.z * 0.9);
      f.vx += (w - f.vx) * Math.min(1, dt * (0.8 + f.z));
      /* mouse/ungli ki hawa */
      if (ptr.t > 0) {
        const dx = f.x - ptr.x;
        const dy = f.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 12000) {
          const k = (1 - d2 / 12000) * ptr.t * (0.4 + f.z);
          f.vx += ptr.vx * k * dt * 4;
          f.vy += ptr.vy * k * dt * 4;
        }
      }
      f.sw += f.sf * dt;
      f.rot += f.rs * dt;
      f.x += (f.vx + Math.sin(f.sw) * f.sa * (0.4 + f.z)) * dt;
      f.y += f.vy * dt;
      if (f.x < -70) f.x += W + 140;
      else if (f.x > W + 70) f.x -= W + 140;
      if (f.y >= f.land) {
        if (f.near || f.land > H) {
          flakes[i] = newFlake(true);
        } else {
          f.y = f.land;
          f.dead = 0.6 + Math.random() * 1.2;
          f.dl = f.dead;
        }
      }
    }

    /* chimney ka dhuaan: garam hawa upar uthti, phailti, hawa se mudti */
    if (Math.random() < dt * (mobile ? 5 : 8)) {
      smoke.push({ x: chimney.x + (Math.random() - 0.5) * 3, y: chimney.y, vx: 0, vy: -(10 + Math.random() * 8), r: (3 + Math.random() * 2) * (mobile ? 0.6 : 1), life: 0, max: (5 + Math.random() * 3) * (mobile ? 0.7 : 1), rot: Math.random() * TAU });
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i];
      s.life += dt;
      if (s.life > s.max) {
        smoke.splice(i, 1);
        continue;
      }
      s.vx += (windAt(s.x, s.y, t) * 0.35 - 3 - s.vx) * dt * 0.5;
      s.vy *= 1 - dt * 0.08;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += dt * (5 + s.life * 1.5) * (mobile ? 0.45 : 1);
    }
    for (const c of clouds) {
      c.x += (c.v + gust * 0.05) * dt;
      if (c.x > W + 20) c.x = -c.w - 20;
    }
    for (const wdw of windows) {
      /* aag ki timtimahat: random walk, kabhi kabhi tez jhapak */
      wdw.n += (Math.random() - 0.5) * dt * 6;
      wdw.n += (0.6 - wdw.n) * dt * 2;
      wdw.n = clamp(wdw.n, 0.25, 1);
    }
  }

  function draw(t) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* aasmaan ke taare timtimaate (photo ke asli taaron ki jagah) */
    ctx.globalCompositeOperation = "lighter";
    for (const s of skyStars) {
      const k = Math.max(0, Math.sin(t * s.sp + s.ph));
      if (k < 0.4) continue;
      ctx.globalAlpha = (k - 0.4) * 0.9;
      ctx.drawImage(SPR.cold, s.x - 4, s.y - 4, 8, 8);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    /* baadal chaand ke saamne se */
    for (const c of clouds) ctx.drawImage(c.spr, c.x, c.y - c.h / 2, c.w, c.h);

    /* Santa ki sleigh — chaand ke saamne gehri silhouette (koi gift nahi girta) */
    sleighT += 1 / 60;
    const ft = sleighT % CYCLE;
    if (ft < FLIGHT && !reduce) {
      const p = ft / FLIGHT;
      const s = clamp(moon.r / 62, 0.42, 1.05);
      const span = W + 520 * s;
      const x = -300 * s + p * span;
      const y = moon.y + moon.r * 0.15 - Math.sin(p * Math.PI) * moon.r * 0.5 + Math.sin(t * 2.1) * 2 * s;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.cos(p * Math.PI) * 0.06);
      /* door hai — chaand ke saamne ke bahar halki dhundh (atmosphere) */
      const dm = Math.hypot(x + 60 * s - moon.x, y - moon.y);
      ctx.globalAlpha = dm < moon.r * 1.3 ? 0.95 : 0.6;
      drawSleigh(ctx, 0, 0, s, t, "#060A14", (rx, ry) => {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.6 + Math.sin(t * 6) * 0.25;
        ctx.drawImage(SPR.red, rx - 6 * s - 3, ry - 6 * s - 3, 12 * s + 6, 12 * s + 6);
        ctx.globalCompositeOperation = "source-over";
      });
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* chimney ka dhuaan */
    for (const s of smoke) {
      const k = s.life / s.max;
      ctx.globalAlpha = Math.min(1, s.life * 2) * (1 - k) * 0.9;
      ctx.drawImage(SPR.smoke, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    ctx.globalAlpha = 1;

    /* khidkiyon mein aag ki timtimahat + barf pe garam roshni */
    ctx.globalCompositeOperation = "lighter";
    for (const wdw of windows) {
      const wr = wdw.r * 1.6;
      ctx.globalAlpha = 0.3 * wdw.k * wdw.n;
      ctx.drawImage(SPR.fire, wdw.x - wr, wdw.y - wr, wr * 2, wr * 2);
    }
    /* tree ki lights: alag alag lay mein timtimati (asli fairy lights jaisi) */
    for (const l of treeLights) {
      const k = 0.5 + 0.5 * Math.sin(t * l.sp + l.ph);
      ctx.globalAlpha = 0.15 + k * 0.55;
      const r = (l.big ? 9 : 6) * (0.8 + k * 0.4);
      ctx.drawImage(SPR.warm, l.x - r, l.y - r, r * 2, r * 2);
    }
    /* zameen ki barf ke crystal: kabhi kabhi chamakte hain */
    for (const g of glints) {
      const k = Math.sin(t * g.sp + g.ph);
      if (k < 0.82) continue;
      const a = (k - 0.82) / 0.18;
      ctx.globalAlpha = a * 0.85;
      const r = 2.5 * g.s;
      ctx.drawImage(SPR.cold, g.x - r, g.y - r, r * 2, r * 2);
      ctx.fillStyle = `rgba(235,245,255,${a * 0.5})`;
      ctx.fillRect(g.x - r * 1.6, g.y - 0.35, r * 3.2, 0.7);
      ctx.fillRect(g.x - 0.35, g.y - r * 1.6, 0.7, r * 3.2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    /* barf: door se paas — chaand ke paas wale flakes peeche se roshan (backlight) */
    for (const f of flakes) {
      let a = f.a;
      if (f.dead > 0) a *= f.dead / f.dl;
      const dm = Math.hypot(f.x - moon.x, f.y - moon.y);
      if (dm < moon.r * 2.5) a = Math.min(1, a * (1 + (1 - dm / (moon.r * 2.5)) * 0.8));
      ctx.globalAlpha = a;
      if (f.near) {
        ctx.drawImage(SPR.bokeh, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      } else {
        /* patla flake ghoomte hue chauda-patla dikhta hai */
        const sx = f.r * (0.65 + 0.35 * Math.abs(Math.cos(f.rot)));
        const d = f.r * 2.2;
        ctx.drawImage(SPR.flake, f.x - sx * 1.1, f.y - f.r * 1.1, sx * 2.2, d);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ── loop ── */
  let raf = 0;
  let last = 0;
  let acc = 0;
  let visible = true;
  let running = false;
  let t = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (!last) last = now;
    let dt = (now - last) / 1000;
    if (FRAME) {
      acc += now - last;
      last = now;
      if (acc < FRAME) return;
      dt = acc / 1000;
      acc = 0;
    } else last = now;
    dt = Math.min(dt, 0.05);
    if (document.body.classList.contains("modal-open")) return;
    t += dt;
    step(dt, t);
    sleighT += dt - 1 / 60;
    draw(t);
  };
  const start = () => {
    if (running || reduce) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  layout();
  draw(0);

  const io = new IntersectionObserver((es) => {
    visible = es[0]?.isIntersecting;
    if (visible && !document.hidden) start();
    else stop();
  });
  io.observe(host);
  const onVis = () => (document.hidden || !visible ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  let rt = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      layout();
      draw(t);
    }, 120);
  });
  ro.observe(host);
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (ptr.x > -9000) {
      ptr.vx = clamp((x - ptr.x) * 6, -500, 500);
      ptr.vy = clamp((y - ptr.y) * 6, -500, 500);
    }
    ptr.x = x;
    ptr.y = y;
    ptr.t = 1;
  };
  const onLeave = () => {
    ptr.x = -9999;
  };
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave);
  if (typeof globalThis !== "undefined") globalThis.__xm = { get flakes() { return flakes; } };

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    clearTimeout(rt);
    document.removeEventListener("visibilitychange", onVis);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
  };
}

/* ═════════════ COMPONENTS ═════════════ */
const XmasScene = memo(function XmasScene({ hostRef }) {
  const ref = useRef(null);
  const bgRef = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const c = ref.current;
    const host = hostRef.current;
    if (!c || !host) return undefined;
    let stop = null;
    /* pehle banner ka rang dikhe, phir scene bane (page atke nahi) */
    const id = window.setTimeout(() => {
      stop = startScene(c, host, bgRef.current, () => setReady(true));
    }, 60);
    return () => {
      clearTimeout(id);
      stop?.();
    };
  }, [hostRef]);
  return (
    <>
      <canvas ref={bgRef} className={"shx-ann-xmas-photo" + (ready ? " is-ready" : "")} aria-hidden="true" />
      <canvas ref={ref} className="shx-ann-xmas-canvas" aria-hidden="true" />
    </>
  );
});

const AnnouncementBanner = memo(function AnnouncementBanner() {
  const hostRef = useRef(null);
  const [xmas, setXmas] = useState(false);
  useEffect(() => {
    setXmas(isHolidaySeason());
  }, []);

  if (xmas) {
    return (
      <section ref={hostRef} className="shx-ann-banner is-xmas" aria-label="SHARX Christmas — Santa ki sleigh aur gifts">
        <XmasScene hostRef={hostRef} />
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