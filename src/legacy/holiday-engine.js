/* ════════════════════════════════════════════════════════════════════
   SHARX · Holiday Banner engine (v21) — "Happy Holidays" crayon + asli barf
   ────────────────────────────────────────────────────────────────────
   KOI IMAGE NAHI, koi Santa / snowman / ped nahi. Sab code se:

   🖍  CRAYON LOOK
      · Navy wax ki parat (tirchhe crayon strokes) jisme kaagaz ke daane
        (paper tooth) jhaankte hain, kinaron pe halka vignette
      · Sunehri crayon ka dohra frame + kono pe barf ke phool
      · Bada "Merry Christmas" — cream crayon (Playfair), andar sunehri
        hatching, terracotta 3D parchhai, navy kinara, wax ke chhed
      · Neeche patli sunehri "HAPPY HOLIDAYS" (Cinzel, khuli spacing) —
        dono taraf sunehri lakeer, heera aur holly ki tehni
      · Peeche crayon ke taare timtimaate, sunehri chamak

   ❄  ASLI BARF PHYSICS
      · 4 gehraiyan: door ki dhool, beech ke flakes, paas ke 6-kone crystal,
        camera ke saamne dhundhle bokeh
      · Har flake: gravity → hawa ka drag (chhota flake hawa ke saath jaldi
        mudta hai, bada der se) → terminal velocity
      · Crystal patte ki tarah dolta hai (tilt oscillator): jhuka to side mein
        sarakta hai aur tez girta hai, 3D mein ghoomta dikhta hai
      · Hawa = turbulence + aage badhta jhonka + HAWA KA GRID: mouse jahan se
        guzre wahan hawa ka bhanwar banta hai, flakes uske peeche ghoomte hain
      · Barf LETTERS PE JAMTI HAI (asli daano ka simulation, 3px ka grid):
        dher banta hai, zyada steep ho to khisakta hai, kinare se girke neeche
        jaata hai, neeche zameen pe drift banti hai
      · Claude jaisa: mouse se barf pe tezi se haath phero → jhad jaati hai;
        dabake kheencho → barf ka gola banta hai (jitni barf uthao utna bada),
        chhodo → phenk do (gravity + hawa ka drag), takraake bikharta hai aur
        wahin dobara jam jaata hai. Phone pe tap = hawa ka "poof"
      · Tez jhonke mein upar se barf udti hai (spindrift), zyada ho to dheere
        pighalti hai

   💡  LIGHTS KI LADI — verlet rassi: gravity, hawa, mouse se jhoolti hai

   ⚡  Banner screen se bahar / tab chhupa / game khula → loop band.
      Phone pe 30fps. html.lite ya reduce-motion → sirf ek sundar still.
════════════════════════════════════════════════════════════════════ */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mk(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/* ── rang (brand: navy #1B2A41, gold #C5A56A, cream) ── */
const NAVY = "#1B2A41";
const INK = "#0E1726";
const GOLD = "#C5A56A";
const CREAM = "#F6E7C1";
const TERRA = "#E0694F";
const TERRA_D = "#8E2F25";
const BULBS = [
  ["#FF5A47", "#B8261B"],
  ["#FFD166", "#C28A1E"],
  ["#5BD18B", "#1F7A47"],
  ["#6FB2FF", "#2A5FB0"],
  ["#FF8FB8", "#B8457A"],
];

/* ─────────── fonts (Google Fonts se, na mile to Georgia) ─────────── */
export const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,900&family=Cinzel:wght@700&display=swap";
let fontsP = null;
export function loadHolidayFonts() {
  if (fontsP) return fontsP;
  fontsP = new Promise((res) => {
    const done = () => res();
    const to = setTimeout(done, 2200);
    const loadFaces = () =>
      Promise.all([
        document.fonts.load('italic 900 80px "Playfair Display"'),
        document.fonts.load('700 40px "Cinzel"'),
      ])
        .catch(() => {})
        .then(() => {
          clearTimeout(to);
          done();
        });
    try {
      if (!document.fonts) return done();
      let l = document.querySelector("link[data-shx-xfont]");
      if (!l) {
        l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = FONT_CSS;
        l.dataset.shxXfont = "1";
        l.onload = loadFaces;
        l.onerror = done;
        document.head.appendChild(l);
      } else loadFaces();
    } catch (e) {
      done();
    }
  });
  return fontsP;
}
const F_TITLE = (px) => `italic 900 ${px}px "Playfair Display", "Didot", "Bodoni 72", Georgia, serif`;
const F_CAPS = (px) => `700 ${px}px "Cinzel", "Trajan Pro", "Times New Roman", serif`;

/* ═════════════ SPRITES ═════════════ */
function spriteDot(r, sc) {
  const s = Math.ceil(r * 3 * sc) + 2;
  const c = mk(s, s);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.42, "rgba(255,255,255,0.95)");
  gr.addColorStop(0.62, "rgba(240,246,255,0.45)");
  gr.addColorStop(1, "rgba(240,246,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return c;
}

function spriteCrystal(sc, seed) {
  const R = rng(seed * 131 + 7);
  const S = Math.ceil(30 * sc);
  const c = mk(S, S);
  const g = c.getContext("2d");
  g.translate(S / 2, S / 2);
  g.scale(sc, sc);
  const arm = 12.5;
  const br = [0.35 + R() * 0.15, 0.6 + R() * 0.12, 0.82];
  const bl = [0.42 + R() * 0.2, 0.32 + R() * 0.15, 0.2];
  const path = () => {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      g.moveTo(0, 0);
      g.lineTo(ca * arm, sa * arm);
      for (let j = 0; j < 3; j++) {
        const d = arm * br[j];
        const l = arm * bl[j];
        const px = ca * d;
        const py = sa * d;
        for (const sgn of [-1, 1]) {
          const b = a + sgn * 1.0;
          g.moveTo(px, py);
          g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l);
        }
      }
    }
  };
  g.lineCap = "round";
  path();
  g.strokeStyle = "rgba(120,150,200,0.55)"; // crayon jaisa halka neela kinara
  g.lineWidth = 2.6;
  g.stroke();
  path();
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 1.25;
  g.stroke();
  g.fillStyle = "#FFFFFF";
  g.beginPath();
  g.arc(0, 0, 1.8, 0, TAU);
  g.fill();
  return c;
}

function spriteBokeh(sc) {
  const s = Math.ceil(64 * sc);
  const c = mk(s, s);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.55, "rgba(255,255,255,0.4)");
  gr.addColorStop(0.8, "rgba(255,255,255,0.18)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return c;
}

function spriteGlow(col, sc) {
  const s = Math.ceil(70 * sc);
  const c = mk(s, s);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, col + "AA");
  gr.addColorStop(0.3, col + "44");
  gr.addColorStop(1, col + "00");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return c;
}

/* crayon bulb: sunehri topi + kaanch, navy kinara, chamak */
function spriteBulb([col, deep], sc) {
  const w = 16;
  const h = 26;
  const c = mk(w * sc, h * sc);
  const g = c.getContext("2d");
  g.scale(sc, sc);
  const glass = () => {
    g.beginPath();
    g.moveTo(w / 2, 7);
    g.bezierCurveTo(w - 1.2, 9, w - 1, 17, w / 2, h - 1.5);
    g.bezierCurveTo(1, 17, 1.2, 9, w / 2, 7);
    g.closePath();
  };
  glass();
  const gr = g.createLinearGradient(0, 7, 0, h);
  gr.addColorStop(0, col);
  gr.addColorStop(1, deep);
  g.fillStyle = gr;
  g.fill();
  g.save();
  glass();
  g.clip();
  g.strokeStyle = "rgba(255,255,255,0.22)";
  g.lineWidth = 1;
  for (let y = 4; y < h + 10; y += 3) {
    g.beginPath();
    g.moveTo(-2, y);
    g.lineTo(w + 2, y - 7);
    g.stroke();
  }
  g.restore();
  glass();
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.stroke();
  g.fillStyle = "rgba(255,255,255,0.8)";
  g.beginPath();
  g.ellipse(w * 0.36, 13, 1.6, 3.6, -0.3, 0, TAU);
  g.fill();
  g.fillStyle = GOLD;
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.beginPath();
  g.roundRect ? g.roundRect(w / 2 - 3.6, 1.5, 7.2, 6.5, 1.5) : g.rect(w / 2 - 3.6, 1.5, 7.2, 6.5);
  g.fill();
  g.stroke();
  return c;
}

/* crayon ka 5-kone taara (thoda tedha, haath se bana) */
function spriteStar(sc, seed, col) {
  const R = rng(seed);
  const S = Math.ceil(26 * sc);
  const c = mk(S, S);
  const g = c.getContext("2d");
  g.translate(S / 2, S / 2);
  g.scale(sc, sc);
  g.rotate(R() * 0.6 - 0.3);
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const r = (k % 2 ? 4.4 : 10.5) * (0.92 + R() * 0.16);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = "rgba(14,23,38,0.8)";
  g.lineWidth = 1.3;
  g.lineJoin = "round";
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-2, -5);
  g.lineTo(0, -8);
  g.stroke();
  return c;
}

/* 4-kone chamak */
function spriteSparkle(sc) {
  const S = Math.ceil(40 * sc);
  const c = mk(S, S);
  const g = c.getContext("2d");
  g.translate(S / 2, S / 2);
  g.scale(sc, sc);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 18);
  gr.addColorStop(0, "rgba(255,240,200,0.9)");
  gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr;
  g.fillRect(-20, -20, 40, 40);
  g.fillStyle = "#FFF6DA";
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const r = k % 2 ? 2.2 : 14;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  return c;
}

/* barf ka gola (haath mein) */
function spriteBall(sc) {
  const S = Math.ceil(64 * sc);
  const c = mk(S, S);
  const g = c.getContext("2d");
  const r = S / 2 - 3 * sc;
  const gr = g.createRadialGradient(S * 0.4, S * 0.36, r * 0.1, S / 2, S / 2, r);
  gr.addColorStop(0, "#FFFFFF");
  gr.addColorStop(0.6, "#F1F6FD");
  gr.addColorStop(1, "#BCCDE6");
  g.fillStyle = gr;
  g.beginPath();
  for (let k = 0; k <= 24; k++) {
    const a = (k / 24) * TAU;
    const rr = r * (0.94 + Math.sin(k * 2.3) * 0.04 + Math.cos(k * 1.7) * 0.03);
    g.lineTo(S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(14,23,38,0.75)";
  g.lineWidth = 2 * sc;
  g.stroke();
  const R = rng(77);
  g.fillStyle = "rgba(150,175,215,0.5)";
  for (let k = 0; k < 40; k++) {
    const a = R() * TAU;
    const d = Math.sqrt(R()) * r * 0.85;
    g.fillRect(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 1.4 * sc, 1.4 * sc);
  }
  return c;
}

/* ═════════════ STATIC ART (ek baar banta hai) ═════════════ */

/* paper tooth: chhote daane jahan wax nahi chadha */
function toothTile(sc, seed, col, density) {
  const S = 192;
  const c = mk(S, S);
  const g = c.getContext("2d");
  const R = rng(seed);
  g.fillStyle = col;
  const n = Math.floor(S * S * density);
  for (let i = 0; i < n; i++) {
    const x = R() * S;
    const y = R() * S;
    g.globalAlpha = 0.25 + R() * 0.75;
    g.fillRect(x, y, 0.6 + R() * 1.6, 0.5 + R() * 0.9);
  }
  g.globalAlpha = 1;
  return c;
}

function wobblyRect(g, x, y, w, h, R, amp) {
  g.beginPath();
  const pts = [];
  const step = 26;
  for (let t = 0; t <= w; t += step) pts.push([x + t, y + (R() - 0.5) * amp]);
  for (let t = 0; t <= h; t += step) pts.push([x + w + (R() - 0.5) * amp, y + t]);
  for (let t = w; t >= 0; t -= step) pts.push([x + t, y + h + (R() - 0.5) * amp]);
  for (let t = h; t >= 0; t -= step) pts.push([x + (R() - 0.5) * amp, y + t]);
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
}

/* crayon snowflake doodle (frame ke kono pe) */
function doodleFlake(g, x, y, r, col) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = col;
  g.lineCap = "round";
  g.lineWidth = 1.6;
  for (let k = 0; k < 6; k++) {
    g.rotate(TAU / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(r, 0);
    g.moveTo(r * 0.55, 0);
    g.lineTo(r * 0.8, -r * 0.22);
    g.moveTo(r * 0.55, 0);
    g.lineTo(r * 0.8, r * 0.22);
    g.stroke();
  }
  g.restore();
}

function buildBackground(W, H, DPR, mobile, layout) {
  const c = mk(W * DPR, H * DPR);
  const g = c.getContext("2d");
  g.scale(DPR, DPR);
  const R = rng(9911);
  /* 1. navy wax ki base */
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#15233A");
  base.addColorStop(0.55, NAVY);
  base.addColorStop(1, "#24375A");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  /* 2. tirchhe crayon strokes (wax ki parat) */
  const shades = ["#26395C", "#132037", "#1F3152", "#2C4166", "#182842"];
  const n = Math.floor((W * H) / (mobile ? 700 : 900));
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = R() * (W + 80) - 40;
    const y = R() * (H + 40) - 20;
    const a = -0.42 + (R() - 0.5) * 0.25;
    const L = 30 + R() * 110;
    g.strokeStyle = shades[(R() * shades.length) | 0];
    g.globalAlpha = 0.1 + R() * 0.16;
    g.lineWidth = 3 + R() * 8;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (R() - 0.5) * 6, y + Math.sin(a) * L * 0.5 + (R() - 0.5) * 6, x + Math.cos(a) * L, y + Math.sin(a) * L);
    g.stroke();
  }
  g.globalAlpha = 1;
  /* 3. title ke peeche garam sunehri roshni */
  const gl = g.createRadialGradient(W / 2, layout.glowY, 0, W / 2, layout.glowY, Math.max(W, H) * 0.55);
  gl.addColorStop(0, "rgba(197,165,106,0.22)");
  gl.addColorStop(0.45, "rgba(224,105,79,0.07)");
  gl.addColorStop(1, "rgba(197,165,106,0)");
  g.fillStyle = gl;
  g.fillRect(0, 0, W, H);
  /* 3b. door ki dhundhli roshniyan (bokeh) — garam sona, laal, hara */
  const bok = ["255,200,110", "255,200,110", "255,120,95", "255,230,170"];
  const nb = mobile ? 12 : 20;
  for (let i = 0; i < nb; i++) {
    const x = R() * W;
    const y = H * 0.15 + R() * H * 0.75;
    const r = (mobile ? 10 : 14) + R() * (mobile ? 22 : 34);
    const c = bok[(R() * bok.length) | 0];
    const a = 0.035 + R() * 0.055;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${c},${a})`);
    gr.addColorStop(0.7, `rgba(${c},${a * 0.8})`);
    gr.addColorStop(0.92, `rgba(${c},${a * 1.3})`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  /* 4. paper tooth (crayon ke beech kaagaz jhaankta hai) */
  const tt = toothTile(1, 41, "#E9DFC6", 0.05);
  const pat = g.createPattern(tt, "repeat");
  g.save();
  g.rotate(-0.4);
  g.globalAlpha = 0.16;
  g.fillStyle = pat;
  g.fillRect(-W, -H, W * 3, H * 3);
  g.restore();
  g.globalAlpha = 1;
  /* 5. vignette */
  const vg = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, "rgba(5,10,20,0)");
  vg.addColorStop(1, "rgba(5,10,20,0.5)");
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  /* 6. sunehri crayon frame (dohra) + kono pe barf ke phool */
  const ins = mobile ? 9 : 12;
  g.lineJoin = "round";
  for (let k = 0; k < 2; k++) {
    wobblyRect(g, ins, ins, W - ins * 2, H - ins * 2, R, 1.6);
    g.strokeStyle = k ? "rgba(255,236,190,0.35)" : GOLD;
    g.lineWidth = k ? 0.9 : 2.2;
    g.globalAlpha = 0.9;
    g.stroke();
  }
  const i2 = ins + (mobile ? 6 : 7);
  wobblyRect(g, i2, i2, W - i2 * 2, H - i2 * 2, R, 1.2);
  g.strokeStyle = "rgba(197,165,106,0.55)";
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
  const fr = mobile ? 9 : 12;
  for (const [x, y] of [
    [i2 + 2, i2 + 2],
    [W - i2 - 2, i2 + 2],
    [i2 + 2, H - i2 - 2],
    [W - i2 - 2, H - i2 - 2],
  ]) {
    g.fillStyle = NAVY;
    g.beginPath();
    g.arc(x, y, fr + 3, 0, TAU);
    g.fill();
    doodleFlake(g, x, y, fr, GOLD);
  }
  return c;
}

/* ── holly ki tehni (crayon) ── */
function drawHolly(g, x, y, s, flip, R) {
  g.save();
  g.translate(x, y);
  g.scale(flip ? -s : s, s);
  const leaf = (ang, len) => {
    g.save();
    g.rotate(ang);
    g.beginPath();
    g.moveTo(0, 0);
    const n = 3;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      g.quadraticCurveTo(len * (t - 0.5 / n), -9 - (k % 2 ? 2 : 0), len * t, -5 * Math.sin(t * Math.PI) - 1);
    }
    for (let k = n; k >= 0; k--) {
      const t = k / n;
      g.quadraticCurveTo(len * (t + 0.5 / n), 9 + (k % 2 ? 2 : 0), len * t, 5 * Math.sin(t * Math.PI) + 1);
    }
    g.closePath();
    const gr = g.createLinearGradient(0, -8, 0, 8);
    gr.addColorStop(0, "#3FA463");
    gr.addColorStop(1, "#1C6B3E");
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    g.strokeStyle = "rgba(200,240,200,0.55)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(3, 0);
    g.lineTo(len - 4, 0);
    g.stroke();
    /* crayon hatch */
    g.save();
    g.clip();
    g.strokeStyle = "rgba(10,60,30,0.35)";
    g.lineWidth = 0.9;
    for (let k = -10; k < len + 10; k += 3.2) {
      g.beginPath();
      g.moveTo(k, 10);
      g.lineTo(k + 8, -10);
      g.stroke();
    }
    g.restore();
    g.restore();
  };
  leaf(-0.35, 30);
  leaf(0.45, 26);
  leaf(-1.15, 22);
  const berry = (bx, by) => {
    const gr = g.createRadialGradient(bx - 1.5, by - 1.5, 0.5, bx, by, 5);
    gr.addColorStop(0, "#FF7A6A");
    gr.addColorStop(1, "#B01E1E");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(bx, by, 4.6, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath();
    g.arc(bx - 1.5, by - 1.6, 1.1, 0, TAU);
    g.fill();
  };
  berry(-2, -4);
  berry(5, -6);
  berry(2, 2);
  g.restore();
}

/* ── likhai ki naap (caps line mein letter-spacing haath se) ── */
const CAPS_TRACK = 0.34; // em
function capsWidth(measure, size, text) {
  let w = 0;
  for (const ch of text) w += measure(F_CAPS(size), ch);
  return w + size * CAPS_TRACK * (text.length - 1);
}
function itemWidth(measure, it) {
  if (it.kind === "caps") return capsWidth(measure, it.size, it.text);
  return measure(F_TITLE(it.size), it.text);
}
/* text ko center pe, har letter alag (tracking ke saath) */
function eachChar(g, it, fn) {
  if (it.kind !== "caps") {
    g.textAlign = "center";
    fn(it.text, it.x);
    return;
  }
  g.textAlign = "left";
  const tr = it.size * CAPS_TRACK;
  let w = 0;
  for (const ch of it.text) w += g.measureText(ch).width;
  w += tr * (it.text.length - 1);
  let x = it.x - w / 2;
  for (const ch of it.text) {
    fn(ch, x);
    x += g.measureText(ch).width + tr;
  }
}
const fontOf = (it) => (it.kind === "caps" ? F_CAPS(it.size) : F_TITLE(it.size));

/* layout: bada "Merry Christmas" (Playfair), neeche patli sunehri
   "HAPPY HOLIDAYS" (Cinzel, khuli spacing) — dono taraf sunehri lakeer + holly */
function computeLayout(W, H, mobile, measure) {
  const L = { items: [] };
  const top = H * (mobile ? 0.17 : 0.2); // upar lights ke liye jagah
  const usable = H - top - H * 0.1;
  const fitCaps = (cs) => {
    const need = capsWidth(measure, cs, "HAPPY HOLIDAYS") + cs * (mobile ? 11.5 : 9) + (mobile ? 60 : 80);
    return need > W ? cs * (W / need) : cs;
  };
  if (!mobile) {
    let ts = Math.min(H * 0.32, W * 0.11);
    const tw = measure(F_TITLE(ts), "Merry Christmas");
    if (tw > W * 0.82) ts *= (W * 0.82) / tw;
    const cs = fitCaps(ts * 0.27);
    const blockH = ts * 0.8 + cs * 2.6;
    const y0 = top + (usable - blockH) / 2;
    const tb = y0 + ts * 0.8;
    L.items.push({ kind: "title", text: "Merry Christmas", size: ts, x: W / 2, y: tb });
    L.items.push({ kind: "caps", text: "HAPPY HOLIDAYS", size: cs, x: W / 2, y: tb + ts * 0.28 + cs * 1.55 });
    L.glowY = tb - ts * 0.3;
  } else {
    let ts = Math.min(W * 0.21, usable * 0.3);
    const tw = measure(F_TITLE(ts), "Christmas");
    if (tw > W * 0.84) ts *= (W * 0.84) / tw;
    const cs = fitCaps(ts * 0.3);
    const blockH = ts * 0.8 * 2 + ts * 0.15 + cs * 2.8;
    const y0 = top + (usable - blockH) / 2;
    const b1 = y0 + ts * 0.8;
    const b2 = b1 + ts * 0.98;
    L.items.push({ kind: "title", text: "Merry", size: ts, x: W / 2, y: b1 });
    L.items.push({ kind: "title", text: "Christmas", size: ts, x: W / 2, y: b2 });
    L.items.push({ kind: "caps", text: "HAPPY HOLIDAYS", size: cs, x: W / 2, y: b2 + ts * 0.3 + cs * 1.6 });
    L.glowY = (b1 + b2) / 2 - ts * 0.3;
  }
  return L;
}

/* crayon lettering → {art (DPR), mask (1x alpha)} */
function buildLettering(W, H, DPR, mobile, layout) {
  const art = mk(W * DPR, H * DPR);
  const ag = art.getContext("2d");
  ag.scale(DPR, DPR);
  const mask = mk(W, H);
  const mg = mask.getContext("2d");
  const R = rng(5150);
  const tooth = toothTile(1, 73, "#000", 0.09);
  for (const it of layout.items) {
    const isT = it.kind === "title";
    const font = fontOf(it);
    const s = it.size;
    /* fill layer (shading sirf letter ke andar) */
    const lay = mk(W * DPR, H * DPR);
    const lg = lay.getContext("2d");
    lg.scale(DPR, DPR);
    lg.font = font;
    lg.textBaseline = "alphabetic";
    const capH = isT ? s * 0.8 : s * 0.72;
    const fill = lg.createLinearGradient(0, it.y - capH, 0, it.y + s * 0.1);
    /* sone ki panni (gold foil): roshni ki patti beech mein, neeche gehra sona */
    fill.addColorStop(0, "#FFF8DC");
    fill.addColorStop(0.18, "#FCE7A6");
    fill.addColorStop(0.42, "#E9BF62");
    fill.addColorStop(0.52, "#FFF1C2");
    fill.addColorStop(0.62, "#E2B254");
    fill.addColorStop(0.85, "#B98431");
    fill.addColorStop(1, "#8E6022");
    lg.fillStyle = fill;
    eachChar(lg, it, (ch, x) => lg.fillText(ch, x, it.y));
    lg.globalCompositeOperation = "source-atop";
    /* crayon hatching: neeche ghana sunehri, upar safed chamak */
    lg.lineCap = "round";
    const step = isT ? 3.4 : 2.6;
    for (let x = it.x - W * 0.5; x < it.x + W * 0.5; x += step) {
      const j = (R() - 0.5) * 1.5;
      lg.strokeStyle = isT ? "rgba(150,100,30,0.32)" : "rgba(120,80,25,0.32)";
      lg.lineWidth = isT ? 1 + R() * 0.9 : 0.7 + R() * 0.5;
      lg.beginPath();
      lg.moveTo(x + j, it.y + s * 0.12);
      lg.lineTo(x + j + capH * 0.28, it.y - capH * 0.4 - R() * capH * 0.12);
      lg.stroke();
      if (R() < 0.6) {
        lg.strokeStyle = "rgba(255,255,255,0.42)";
        lg.lineWidth = isT ? 0.8 + R() * 0.7 : 0.6;
        lg.beginPath();
        lg.moveTo(x + j, it.y - capH * 0.55);
        lg.lineTo(x + j + capH * 0.2, it.y - capH * 0.98);
        lg.stroke();
      }
    }
    /* chamakti panni: chhote safed daane */
    lg.fillStyle = "rgba(255,255,255,0.85)";
    const tw0 = W;
    const nGl = Math.floor((isT ? 0.9 : 0.5) * tw0);
    for (let k = 0; k < nGl; k++) {
      const gx = it.x - tw0 / 2 + R() * tw0;
      const gy = it.y - capH * 1.05 + R() * capH * 1.3;
      const r = R() < 0.9 ? 0.6 : 1.2;
      lg.globalAlpha = 0.35 + R() * 0.6;
      lg.fillRect(gx, gy, r, r);
    }
    lg.globalAlpha = 1;
    /* andar ki patli roshni ki lakeer (upar-baayein kinare pe) */
    lg.strokeStyle = "rgba(255,252,235,0.9)";
    lg.lineWidth = Math.max(1, s * (isT ? 0.014 : 0.03));
    lg.lineJoin = "round";
    eachChar(lg, it, (ch, x) => lg.strokeText(ch, x - s * 0.012, it.y - s * 0.016));
    /* wax ke chhed (paper tooth) */
    lg.globalCompositeOperation = "destination-out";
    lg.globalAlpha = isT ? 0.3 : 0.2;
    lg.fillStyle = lg.createPattern(tooth, "repeat");
    lg.fillRect(0, 0, W, H);
    lg.globalAlpha = 1;
    lg.globalCompositeOperation = "source-over";

    /* art: 3D parchhai → navy kinara → fill layer */
    ag.font = font;
    ag.textBaseline = "alphabetic";
    ag.lineJoin = "round";
    /* garam sunehri chamak letters ke peeche */
    ag.save();
    ag.shadowColor = isT ? "rgba(255,196,98,0.55)" : "rgba(255,196,98,0.35)";
    ag.shadowBlur = s * (isT ? 0.35 : 0.5);
    ag.fillStyle = "rgba(255,196,98,0.25)";
    eachChar(ag, it, (ch, x) => ag.fillText(ch, x, it.y));
    ag.restore();
    /* 3D: gehre laal (title) / navy (caps) ki parten — paas wali roshan, door wali gehri */
    const off = isT ? s * 0.06 : s * 0.08;
    const steps = isT ? 7 : 4;
    ag.lineWidth = s * (isT ? 0.07 : 0.08);
    for (let k = steps; k >= 1; k--) {
      const t = k / steps;
      const dx = off * t;
      const col = isT
        ? `rgb(${Math.round(150 - t * 70)},${Math.round(42 - t * 22)},${Math.round(34 - t * 16)})`
        : `rgb(${Math.round(30 - t * 18)},${Math.round(42 - t * 24)},${Math.round(62 - t * 30)})`;
      ag.fillStyle = col;
      ag.strokeStyle = col;
      eachChar(ag, it, (ch, x) => {
        ag.strokeText(ch, x + dx, it.y + dx * 1.15);
        ag.fillText(ch, x + dx, it.y + dx * 1.15);
      });
    }
    ag.strokeStyle = INK;
    ag.lineWidth = s * (isT ? 0.065 : 0.075);
    eachChar(ag, it, (ch, x) => ag.strokeText(ch, x + 0.6, it.y + 0.4));
    ag.lineWidth = s * (isT ? 0.05 : 0.055);
    eachChar(ag, it, (ch, x) => ag.strokeText(ch, x - 0.5, it.y - 0.3));
    ag.drawImage(lay, 0, 0, W, H);
    /* mask (barf ispe jamegi) */
    mg.font = font;
    mg.textBaseline = "alphabetic";
    mg.lineJoin = "round";
    mg.fillStyle = "#000";
    mg.strokeStyle = "#000";
    mg.lineWidth = s * (isT ? 0.06 : 0.07);
    eachChar(mg, it, (ch, x) => {
      mg.fillText(ch, x, it.y);
      mg.strokeText(ch, x, it.y);
    });
  }
  /* "HAPPY HOLIDAYS" ke dono taraf: sunehri crayon lakeer → chhota taara → holly */
  const cap = layout.items[layout.items.length - 1];
  ag.font = F_CAPS(cap.size);
  const cw = capsWidth((f, t) => {
    ag.font = f;
    return ag.measureText(t).width;
  }, cap.size, cap.text);
  const cy = cap.y - cap.size * 0.36;
  const gap = cap.size * 0.9;
  const len = cap.size * (mobile ? 2.2 : 3.2);
  const hs = cap.size / (mobile ? 22 : 24);
  for (const sgn of [-1, 1]) {
    const x0 = cap.x + sgn * (cw / 2 + gap);
    const x1 = x0 + sgn * len;
    ag.lineCap = "round";
    for (const [w, col, dy] of [
      [3.2, "rgba(11,19,32,0.9)", 0.8],
      [1.8, GOLD, 0],
      [0.7, "rgba(255,240,200,0.7)", -0.5],
    ]) {
      ag.strokeStyle = col;
      ag.lineWidth = w;
      ag.beginPath();
      ag.moveTo(x0, cy + dy);
      ag.quadraticCurveTo((x0 + x1) / 2, cy + dy + (R() - 0.5) * 1.4, x1, cy + dy);
      ag.stroke();
    }
    /* beech mein chhota heera */
    const dxm = x0 + sgn * len * 0.5;
    ag.fillStyle = GOLD;
    ag.strokeStyle = INK;
    ag.lineWidth = 1.2;
    ag.beginPath();
    const dsz = cap.size * 0.16 + 1.5;
    ag.moveTo(dxm, cy - dsz);
    ag.lineTo(dxm + dsz * 0.75, cy);
    ag.lineTo(dxm, cy + dsz);
    ag.lineTo(dxm - dsz * 0.75, cy);
    ag.closePath();
    ag.fill();
    ag.stroke();
    /* bahar ke sire pe holly */
    for (const g of [ag, mg]) drawHolly(g, x1 + sgn * 4 * hs, cy - 2 * hs, hs, sgn < 0, R);
  }
  return { art, mask };
}

/* ═════════════ ENGINE ═════════════ */
export function startHoliday(canvas, host, bgCanvas, opts = {}) {
  const onReady = opts.onReady || (() => {});
  const still =
    opts.still ||
    document.documentElement.classList.contains("lite") ||
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ctx = canvas.getContext("2d");
  const bctx = bgCanvas.getContext("2d");
  let W = 0;
  let H = 0;
  let DPR = 1;
  let mobile = false;
  let SP = null;
  let art = null;
  let layout = null;

  /* ── barf ka grid ── */
  const CS = 3;
  const SUB = 2; // barf ki image grid se 2x baarik (chikne kinare)
  let gw = 0;
  let gh = 0;
  let solid = null; // letters + zameen
  let snow = null;
  let snowCv = null;
  let snowG = null;
  let snowImg = null;
  let snowU32 = null;
  let snowDirty = true;
  let caActive = 120;
  let snowCount = 0;
  let maxSnow = 0;
  let subRow = 1e9; // "Merry Christmas" wali patli likhai pe kam barf

  /* ── hawa ka grid ── */
  const AC = 22;
  let agw = 0;
  let agh = 0;
  let AVX = null;
  let AVY = null;
  let TVX = null;
  let TVY = null;
  let aX = 0;
  let aY = 0;

  /* ── particles ── */
  let flakes = [];
  const grains = []; // jhadi / bikhri barf (land karke grid mein mil jaati hai)
  const puffs = []; // dhundh
  const balls = []; // phenke hue gole
  let stars = [];
  let sparks = [];

  /* ── lights ── */
  let ropes = [];

  const LAYERS = [
    { kind: "dot", rMin: 0.7, rMax: 1.4, vt: [20, 34], k: 2.8, wind: 0.7, air: 0.6, alpha: 0.5, land: false },
    { kind: "dot", rMin: 1.5, rMax: 2.6, vt: [36, 58], k: 2.0, wind: 0.9, air: 0.85, alpha: 0.88, land: true },
    { kind: "crystal", rMin: 3.6, rMax: 6, vt: [48, 78], k: 1.25, wind: 1, air: 1, alpha: 0.96, land: true },
    { kind: "bokeh", rMin: 10, rMax: 18, vt: [70, 105], k: 0.9, wind: 1.25, air: 1.2, alpha: 0.28, land: false },
  ];

  const measureCtx = mk(4, 4).getContext("2d");
  const measure = (font, txt) => {
    measureCtx.font = font;
    return measureCtx.measureText(txt).width;
  };

  const buildSprites = () => {
    const sc = Math.min(2, Math.max(1, DPR));
    SP = {
      sc,
      dot: [1, 1.8, 2.8].map((r) => spriteDot(r, sc)),
      crystal: [0, 1, 2, 3, 4, 5].map((v) => spriteCrystal(sc, v + 1)),
      bokeh: spriteBokeh(sc),
      glow: BULBS.map(([c]) => spriteGlow(c, sc)),
      bulb: BULBS.map((b) => spriteBulb(b, sc)),
      star: [0, 1, 2, 3].map((k) => spriteStar(sc, 30 + k, k % 2 ? "#E9CF95" : GOLD)),
      sparkle: spriteSparkle(sc),
      ball: spriteBall(sc),
    };
  };

  /* ── grid helpers ── */
  const isFree = (i) => !solid[i] && !snow[i];
  const depthBelow = (i, max) => {
    let d = 0;
    let j = i + gw;
    while (d <= max && j < gw * gh && snow[j]) {
      d++;
      j += gw;
    }
    return d;
  };
  const putSnow = (gx, gy, maxD) => {
    if (gx < 1 || gx >= gw - 1 || gy < 0 || gy >= gh - 1) return false;
    let i = gy * gw + gx;
    /* andar ghus gaya → upar khaali jagah dhoondho */
    let up = 0;
    while (!isFree(i) && up < 4 && i - gw >= 0) {
      i -= gw;
      up++;
    }
    if (!isFree(i)) return false;
    const b = i + gw;
    if (isFree(b)) return false; // neeche sahara nahi
    if (depthBelow(i, maxD) >= maxD) return false;
    snow[i] = 1;
    snowCount++;
    snowDirty = true;
    caActive = 90;
    return true;
  };
  const takeSnow = (cx, cy, r, max) => {
    let got = 0;
    const r2 = r * r;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(gh - 2, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(gw - 1, Math.ceil(cx + r)); x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy > r2) continue;
        const i = y * gw + x;
        if (snow[i]) {
          snow[i] = 0;
          snowCount--;
          got++;
          if (got >= max) {
            snowDirty = true;
            caActive = 90;
            return got;
          }
        }
      }
    }
    if (got) {
      snowDirty = true;
      caActive = 90;
    }
    return got;
  };

  const buildGrid = () => {
    gw = Math.ceil(W / CS);
    gh = Math.ceil(H / CS);
    solid = new Uint8Array(gw * gh);
    snow = new Uint8Array(gw * gh);
    const md = layout.maskCv.getContext("2d").getImageData(0, 0, W, H).data;
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const px = Math.min(W - 1, x * CS + 1);
        const py = Math.min(H - 1, y * CS + 1);
        if (md[(py * W + px) * 4 + 3] > 110) solid[y * gw + x] = 1;
      }
    }
    for (let x = 0; x < gw; x++) solid[(gh - 1) * gw + x] = 1; // zameen
    /* shuru mein thodi barf pehle se jami (pehli nazar mein hi sundar) */
    const R = rng(2024);
    snowCount = 0;
    const sub = layout.items[layout.items.length - 1];
    subRow = Math.floor((sub.y - sub.size * 1.05) / CS);
    for (let x = 1; x < gw - 1; x++) {
      for (let y = 1; y < gh - 1; y++) {
        const i = y * gw + x;
        if (solid[i] && !solid[i - gw]) {
          const d = y > subRow ? 1 : Math.max(1, Math.round(1.4 + Math.sin(x * 0.21) * 0.8 + Math.sin(x * 0.07 + 2) * 0.6 + R() * 0.7));
          for (let k = 1; k <= d; k++) {
            const j = i - k * gw;
            if (j < 0 || solid[j]) break;
            snow[j] = 1;
            snowCount++;
          }
        }
      }
      /* neeche zameen ki drift */
      const dh = Math.round((mobile ? 4 : 5) + Math.sin(x * 0.045) * 2 + Math.sin(x * 0.13 + 1) * 1.2 + R() * 0.7);
      for (let k = 1; k <= dh; k++) {
        const j = (gh - 1 - k) * gw + x;
        if (!solid[j] && !snow[j]) {
          snow[j] = 1;
          snowCount++;
        }
      }
    }

    snowCv = mk(gw * SUB, gh * SUB);
    snowG = snowCv.getContext("2d");
    snowImg = snowG.createImageData(gw * SUB, gh * SUB);
    snowU32 = new Uint32Array(snowImg.data.buffer);
    snowDirty = true;
    caActive = 120;
  };

  /* barf ke daane: neeche khaali → giro, tirchha khaali → khisko (cohesion ke saath) */
  let caFlip = 0;
  const stepCA = () => {
    if (caActive <= 0) return;
    caActive--;
    caFlip ^= 1;
    let moved = false;
    for (let y = gh - 2; y >= 0; y--) {
      const row = y * gw;
      const ltr = (y + caFlip) & 1;
      for (let xi = 1; xi < gw - 1; xi++) {
        const x = ltr ? xi : gw - 1 - xi;
        const i = row + x;
        if (!snow[i]) continue;
        const b = i + gw;
        if (isFree(b)) {
          /* hawa mein latka → girta tukda ban jaata hai */
          snow[i] = 0;
          if (y + 2 < gh && isFree(b + gw)) {
            snowCount--;
            spawnGrain(x * CS + CS / 2, y * CS + CS / 2, rand(-12, 12), rand(10, 40));
          } else snow[b] = 1;
          moved = true;
          continue;
        }
        /* akela nukila daana (spike) → side mein baith jaata hai (sateh chikni) */
        if (y > 0 && !snow[i - gw] && isFree(i - 1) && isFree(i + 1) && Math.random() < 0.2) {
          const d = Math.random() < 0.5 ? -1 : 1;
          if (!isFree(b + d)) {
            snow[i] = 0;
            snow[i + d] = 1;
            moved = true;
            continue;
          }
        }
        if (Math.random() < 0.6) {
          const d = Math.random() < 0.5 ? -1 : 1;
          for (const dd of [d, -d]) {
            const s = i + dd;
            const dg = b + dd;
            if (isFree(s) && isFree(dg)) {
              /* barf chipakti hai: sirf tab khiske jab dhalaan sach mein tez ho */
              const steep = dg + gw < gw * gh && isFree(dg + gw);
              if (steep || Math.random() < 0.3) {
                snow[i] = 0;
                snow[dg] = 1;
                moved = true;
                break;
              }
            }
          }
        }
      }
    }
    if (moved) {
      snowDirty = true;
      caActive = Math.max(caActive, 20);
    }
  };

  let lastSnowPaint = 0;
  let blurA = null;
  let blurB = null;
  let gradA = null;
  /* v23: barf ka poora shading grid pe hi (har cell ka rang khud) → ek hi
     chhoti image banti hai, phir GPU use naram karke bada karta hai.
     Upar safed, neeche neela (gol volume), bahar navy crayon kinara,
     aur har cell mein halka daana (crayon tooth). Pehle se ~10x halka. */
  const renderSnow = (force) => {
    if (!snowDirty) return;
    const now = performance.now();
    if (!force && now - lastSnowPaint < 45) return; // ~22 baar/sec kaafi hai
    lastSnowPaint = now;
    snowDirty = false;
    const sw = gw;
    const U = snowU32;
    const n = sw * gh;
    if (!blurA || blurA.length !== n) {
      blurA = new Float32Array(n);
      blurB = new Float32Array(n);
      gradA = new Float32Array(n);
    }
    /* barf ka naram field: 3-tap blur dono taraf (gol, chikni sateh) */
    for (let i = 0; i < n; i++) blurA[i] = snow[i];
    for (let y = 0; y < gh; y++) {
      const row = y * sw;
      for (let x = 1; x < sw - 1; x++) {
        const i = row + x;
        blurB[i] = (blurA[i - 1] + blurA[i] * 2 + blurA[i + 1]) * 0.25;
      }
    }
    for (let y = 1; y < gh - 1; y++) {
      const row = y * sw;
      for (let x = 1; x < sw - 1; x++) {
        const i = row + x;
        blurA[i] = (blurB[i - sw] + blurB[i] * 2 + blurB[i + sw]) * 0.25;
      }
    }
    /* upar-neeche ka dhalaan (roshni ke liye) */
    for (let i = sw; i < n - sw; i++) gradA[i] = blurA[i - sw] - blurA[i + sw];
    /* field ko 2x pe bilinear padh ke patli dhaar pe kaato → chikne gol kinare
       (seedhe 3px ke dabbe nahi dikhte) */
    U.fill(0);
    const ow = sw * SUB;
    const oh = gh * SUB;
    const inv = 1 / SUB;
    for (let oy = SUB; oy < oh - SUB; oy++) {
      const fy = (oy + 0.5) * inv - 0.5;
      const iy = fy | 0;
      const ty = fy - iy;
      const r0 = iy * sw;
      const r1 = r0 + sw;
      const orow = oy * ow;
      for (let ox = SUB; ox < ow - SUB; ox++) {
        const fx = (ox + 0.5) * inv - 0.5;
        const ix = fx | 0;
        const tx = fx - ix;
        const a0 = blurA[r0 + ix];
        const a1 = blurA[r0 + ix + 1];
        const a2 = blurA[r1 + ix];
        const a3 = blurA[r1 + ix + 1];
        if (a0 + a1 + a2 + a3 < 0.3) continue;
        const f = (a0 + (a1 - a0) * tx) * (1 - ty) + (a2 + (a3 - a2) * tx) * ty;
        if (f < 0.12) continue;
        const ci = ((oy * inv) | 0) * sw + ((ox * inv) | 0);
        if (f > 0.27) {
          /* barf */
          const al = f > 0.37 ? 255 : ((f - 0.27) * 10 * 255) | 0;
          const gr = gradA[r0 + ix] * (1 - ty) + gradA[r1 + ix] * ty;
          const sh = clamp(0.74 + gr * 1.1, 0.35, 1); // upar khula → roshan, andar ek jaisa
          let r = 196 + sh * 59;
          let g = 212 + sh * 43;
          let b = 236 + sh * 19;
          let hh = (ox * 374761393 + oy * 668265263) | 0;
          hh = Math.imul(hh ^ (hh >>> 13), 1274126177);
          if (((hh ^ (hh >>> 16)) >>> 27) < 2) {
            r -= 14;
            g -= 10;
            b -= 4;
          }
          U[orow + ox] = (al << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
        } else if (!solid[ci]) {
          /* bahar ki patli navy crayon kinari */
          const al = (Math.sin(((f - 0.12) / 0.15) * Math.PI) * 175) | 0;
          U[orow + ox] = (al << 24) | (38 << 16) | (23 << 8) | 14;
        }
      }
    }
    snowG.putImageData(snowImg, 0, 0);
  };

  /* ── hawa ── */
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
    const a = 1 - tx;
    const b = 1 - ty;
    aX = (AVX[i] * a + AVX[i + 1] * tx) * b + (AVX[i + agw] * a + AVX[i + agw + 1] * tx) * ty;
    aY = (AVY[i] * a + AVY[i + 1] * tx) * b + (AVY[i + agw] * a + AVY[i + agw + 1] * tx) * ty;
  };
  const airPush = (x, y, vx, vy, rad, radial) => {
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
    const decay = Math.exp(-dt * 1.5);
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

  /* bahar ki hawa: turbulence + jhonka */
  let gustX = 0;
  let gustP = 0;
  let nextGust = rand(4, 8);
  const windAt = (x, y, t) => {
    const base = Math.sin(t * 0.21) * 10 + Math.sin(t * 0.57 + 1.7) * 5;
    const turb = Math.sin(x * 0.0063 + t * 1.1) * 7 + Math.sin(y * 0.011 - t * 0.83) * 5 + Math.sin((x - y) * 0.004 + t * 1.6) * 3;
    let gust = 0;
    if (gustP) {
      const d = (x - gustX) / (W * 0.35);
      if (d < 0.25 && d > -1.3) gust = gustP * Math.exp(-d * d * 2.2);
    }
    return base + turb + gust;
  };

  /* ── flakes ── */
  const pickLayer = () => {
    const r = Math.random();
    if (!mobile && r > 0.988) return 3;
    return r < 0.42 ? 0 : r < 0.8 ? 1 : 2;
  };
  const spawn = (p, top) => {
    const L = LAYERS[p.l];
    p.r = rand(L.rMin, L.rMax);
    const sz = (p.r - L.rMin) / (L.rMax - L.rMin + 1e-6);
    p.x = rand(-20, W + 20);
    p.y = top ? rand(-60, -8) : rand(-20, H);
    p.vt = rand(L.vt[0], L.vt[1]) * (0.9 + sz * 0.25); // bada → tez (terminal velocity)
    p.k = L.k * (1.3 - sz * 0.55); // bada → hawa ka asar der se
    p.vx = 0;
    p.vy = p.vt * (top ? 0.5 : 1);
    p.ph = rand(0, TAU);
    p.fq = rand(0.5, 1.3);
    p.amp = rand(5, 14);
    p.tl = rand(-0.6, 0.6); // tilt
    p.tw = 0;
    p.om = rand(2.2, 3.6); // dolne ki raftaar
    p.rot = rand(0, TAU);
    p.rv = rand(-0.6, 0.6);
    p.v = (Math.random() * 6) | 0;
    p.py = p.y;
  };
  const syncFlakes = () => {
    const n = Math.round(clamp((W * H) / (mobile ? 3200 : 2700), 70, 300));
    flakes = [];
    for (let i = 0; i < n; i++) {
      const p = { l: pickLayer() };
      spawn(p, false);
      flakes.push(p);
    }
  };

  const spawnGrain = (x, y, vx, vy) => {
    if (grains.length > 520) return;
    grains.push({ x, y, vx, vy, py: y });
  };
  const spawnPuff = (x, y, vx, vy, r) => {
    if (puffs.length > 80) return;
    puffs.push({ x, y, vx, vy, r, life: 1 });
  };

  /* ── lights ki ladi ── */
  const buildRopes = () => {
    ropes = [];
    const swags = W < 640 ? 2 : W < 1100 ? 3 : 4;
    const N = W < 640 ? 10 : 13;
    const ins = mobile ? 20 : 26;
    for (let s = 0; s < swags; s++) {
      const ax = ins + ((W - ins * 2) * s) / swags;
      const bx = ins + ((W - ins * 2) * (s + 1)) / swags;
      const span = bx - ax;
      const sag = Math.min(H * 0.1, span * 0.13);
      const pts = [];
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const x = ax + span * t;
        const y = ins - 4 + Math.sin(t * Math.PI) * sag;
        pts.push({ x, y, px: x, py: y, pin: i === 0 || i === N - 1 });
      }
      let len = 0;
      for (let i = 1; i < N; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      const bulbs = [];
      for (let i = 1; i < N - 1; i++) bulbs.push({ i, c: (s * 2 + i) % BULBS.length, ph: rand(0, TAU), sp: rand(0.8, 1.6), k: 1 });
      ropes.push({ pts, seg: (len / (N - 1)) * 1.015, bulbs });
    }
  };
  const stepRope = (rope, dt, t) => {
    const pts = rope.pts;
    const dt2 = dt * dt;
    for (const p of pts) {
      if (p.pin) continue;
      const vx = (p.x - p.px) * 0.985;
      const vy = (p.y - p.py) * 0.985;
      p.px = p.x;
      p.py = p.y;
      airAt(p.x, p.y);
      const fx = windAt(p.x, p.y, t) * 2.4 + aX * 6;
      const fy = 1300 + aY * 6;
      p.x += vx + fx * dt2;
      p.y += vy + fy * dt2;
    }
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
        const diff = (d - rope.seg) / d;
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

  /* ── background ke taare + chamak ── */
  const buildStars = () => {
    const R = rng(808);
    stars = [];
    const n = mobile ? 10 : 18;
    const tb = layout.textBox;
    let guard = 0;
    while (stars.length < n && guard++ < 400) {
      const x = 30 + R() * (W - 60);
      const y = H * 0.16 + R() * H * 0.7;
      if (x > tb.x0 - 20 && x < tb.x1 + 20 && y > tb.y0 - 16 && y < tb.y1 + 16) continue;
      stars.push({ x, y, s: 0.45 + R() * 0.55, k: (R() * 4) | 0, ph: R() * TAU, sp: 0.6 + R() * 1.2, dot: R() < 0.35 });
    }
    sparks = [];
    const tt = layout.items[0];
    const tw = itemWidth(measure, tt);
    sparks.push({ x: tt.x - tw / 2 - tt.size * 0.12, y: tt.y - tt.size * 0.72, s: tt.size / 90, ph: 0 });
    sparks.push({ x: tt.x + tw / 2 + tt.size * 0.05, y: tt.y - tt.size * 0.18, s: tt.size / 120, ph: 2.1 });
    const last = layout.items[layout.items.length - 1];
    sparks.push({ x: last.x - itemWidth(measure, last) / 2 - last.size * 0.4, y: last.y - last.size * 1.4, s: last.size / 50, ph: 4.2 });
  };

  /* ── pointer (mouse / ungli) ── */
  const ptr = { x: -9999, y: -9999, lx: -9999, ly: -9999, vx: 0, vy: 0, t: 0, type: "mouse", down: false };
  const held = { on: false, amt: 0 };
  let tapBurst = null;
  const toLocal = (e) => {
    const r = host.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const onMove = (e) => {
    const [x, y] = toLocal(e);
    const now = performance.now();
    const dt = Math.max(8, now - ptr.t) / 1000;
    if (ptr.t && now - ptr.t < 120 && ptr.x > -9000) {
      ptr.vx = ptr.vx * 0.5 + clamp((x - ptr.x) / dt, -2400, 2400) * 0.5;
      ptr.vy = ptr.vy * 0.5 + clamp((y - ptr.y) / dt, -2400, 2400) * 0.5;
    } else {
      ptr.vx = 0;
      ptr.vy = 0;
    }
    ptr.x = x;
    ptr.y = y;
    ptr.t = now;
    ptr.type = e.pointerType || "mouse";
  };
  const onDown = (e) => {
    onMove(e);
    const [x, y] = toLocal(e);
    if (e.pointerType === "mouse" && e.button === 0) {
      /* barf uthao (gola banao) */
      const got = takeSnow(x / CS, y / CS, 4.2, 240);
      if (got >= 4) {
        held.on = true;
        held.amt = got;
        host.classList.add("is-grabbing");
        e.preventDefault?.();
        return;
      }
      if (got) for (let k = 0; k < got; k++) spawnGrain(x + rand(-4, 4), y + rand(-4, 2), rand(-40, 40), rand(-120, -30));
    }
    tapBurst = { x, y };
  };
  const onUp = () => {
    if (!held.on) return;
    held.on = false;
    host.classList.remove("is-grabbing");
    const fresh = performance.now() - ptr.t < 110;
    const vx = fresh ? clamp(ptr.vx, -1800, 1800) : 0;
    const vy = fresh ? clamp(ptr.vy, -1800, 1800) : 0;
    balls.push({ x: ptr.x, y: ptr.y, vx, vy, amt: held.amt, r: ballR(held.amt), spin: 0 });
    held.amt = 0;
  };
  const onLeave = () => {
    ptr.x = -9999;
    ptr.lx = -9999;
  };
  const ballR = (amt) => Math.min(22, 3 + Math.sqrt(amt) * CS * 0.55);

  /* gola takraaya → bikhar ke barf phir se jam jaati hai */
  const splat = (x, y, amt, vx, vy) => {
    const n = Math.min(200, Math.round(amt * 0.95));
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const sp = rand(40, 300) * (0.5 + Math.random());
      spawnGrain(x + rand(-5, 5), y + rand(-5, 3), Math.cos(a) * sp + vx * 0.12, Math.sin(a) * sp + vy * 0.05);
    }
    for (let k = 0; k < 9; k++) spawnPuff(x, y, rand(-80, 80) + vx * 0.08, rand(-90, -10), rand(5, 11));
    airPush(x, y, 420, 60, 90, true);
  };

  /* ── draw helpers ── */
  const drawFlake = (p, L) => {
    if (L.kind === "dot") {
      const spr = SP.dot[p.r < 1.3 ? 0 : p.r < 2.1 ? 1 : 2];
      const d = p.r * 3;
      ctx.drawImage(spr, p.x - d / 2, p.y - d / 2, d, d);
    } else if (L.kind === "crystal") {
      const spr = SP.crystal[p.v];
      const d = p.r * 2.6;
      /* 3D: jhuka hua crystal patla dikhta hai */
      const sx = 0.3 + 0.7 * Math.abs(Math.cos(p.tl * 1.3));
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

  const drawLights = (t) => {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const rope of ropes) {
      const pts = rope.pts;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "#2F6B47";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    const mode = Math.floor(t / 10) % 3;
    let bi = 0;
    ctx.globalCompositeOperation = "lighter";
    for (const rope of ropes) {
      for (const b of rope.bulbs) {
        let k;
        if (mode === 0) k = 0.82 + Math.sin(t * b.sp + b.ph) * 0.12;
        else if (mode === 1) k = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3.6 - bi * 0.6));
        else k = 0.3 + 0.7 * Math.max(0, Math.sin(t * b.sp * 2.2 + b.ph)) ** 3;
        b.k = k;
        bi++;
        const p = rope.pts[b.i];
        const d = 56 * (0.6 + k * 0.5);
        ctx.globalAlpha = k * 0.8;
        ctx.drawImage(SP.glow[b.c], p.x - d / 2, p.y + 14 - d / 2, d, d);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for (const rope of ropes) {
      const pts = rope.pts;
      for (const b of rope.bulbs) {
        const p = pts[b.i];
        const q = pts[b.i + 1];
        const o = pts[b.i - 1];
        const ang = Math.atan2(q.y - o.y, q.x - o.x) * 0.45;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        ctx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, p.x * DPR, p.y * DPR);
        ctx.globalAlpha = 0.75 + b.k * 0.25;
        ctx.drawImage(SP.bulb[b.c], -8, -2, 16, 26);
      }
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
  };

  const drawStarsAndSparks = (t) => {
    for (const s of stars) {
      const a = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a;
      if (s.dot) {
        ctx.fillStyle = "#E9CF95";
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.6 * s.s + 0.6, 0, TAU);
        ctx.fill();
      } else {
        const d = 22 * s.s;
        ctx.drawImage(SP.star[s.k], s.x - d / 2, s.y - d / 2, d, d);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "lighter";
    for (const s of sparks) {
      const k = Math.max(0, Math.sin(t * 1.3 + s.ph)) ** 4;
      if (k < 0.02) continue;
      const d = 40 * s.s * (0.5 + k);
      ctx.globalAlpha = k;
      ctx.drawImage(SP.sparkle, s.x - d / 2, s.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* barf pe chamakte daane (jaise roshni mein barf chamakti hai) */
  const glints = [];
  const drawGlints = () => {
    if (glints.length < (mobile ? 5 : 10) && Math.random() < 0.18) {
      const x = 2 + ((Math.random() * (gw - 4)) | 0);
      for (let y = 1; y < gh - 1; y++) {
        const i = y * gw + x;
        if (snow[i]) {
          glints.push({ x: x * CS + 1.5, y: y * CS + 1, t: 0, d: rand(0.7, 1.4), s: rand(0.35, 0.7) });
          break;
        }
        if (solid[i]) break;
      }
    }
    if (!glints.length) return;
    ctx.globalCompositeOperation = "lighter";
    for (let i = glints.length - 1; i >= 0; i--) {
      const g = glints[i];
      g.t += 1 / 40;
      const k = Math.sin((g.t / g.d) * Math.PI);
      const gx = (g.x / CS) | 0;
      const gy = (g.y / CS) | 0;
      if (g.t >= g.d || !snow[gy * gw + gx]) {
        glints.splice(i, 1);
        continue;
      }
      const d = 22 * g.s * (0.4 + k);
      ctx.globalAlpha = k * 0.9;
      ctx.drawImage(SP.sparkle, g.x - d / 2, g.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* ═══ build (naap badle to dobara) ═══ */
  const build = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(200, Math.round(r.width));
    H = Math.max(160, Math.round(r.height));
    mobile = W < 640 || H > W * 0.8;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); // v23: halka, phir bhi saaf
    for (const c of [canvas, bgCanvas]) {
      c.width = Math.round(W * DPR);
      c.height = Math.round(H * DPR);
      c.style.width = W + "px";
      c.style.height = H + "px";
    }
    buildSprites();
    layout = computeLayout(W, H, mobile, measure);
    const xs = layout.items.map((it) => itemWidth(measure, it) + (it.kind === "caps" ? it.size * 9 : 0));
    layout.textBox = {
      x0: W / 2 - Math.max(...xs) / 2 - 40,
      x1: W / 2 + Math.max(...xs) / 2 + 40,
      y0: layout.items[0].y - layout.items[0].size,
      y1: layout.items[layout.items.length - 1].y + 10,
    };
    const bg = buildBackground(W, H, DPR, mobile, layout);
    const L = buildLettering(W, H, DPR, mobile, layout);
    art = L.art;
    layout.maskCv = L.mask;
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    bctx.drawImage(bg, 0, 0);
    bctx.drawImage(art, 0, 0);
    buildGrid();
    buildAir();
    syncFlakes();
    buildRopes();
    buildStars();
    grains.length = 0;
    puffs.length = 0;
    balls.length = 0;
    /* thodi der pehle se chalao: ladi tik jaaye, barf baith jaaye */
    for (let k = 0; k < 90; k++) {
      for (const rope of ropes) stepRope(rope, 1 / 60, k / 60);
    }
    for (let k = 0; k < 16; k++) stepCA();
    caActive = 60;
    maxSnow = Math.max(snowCount * 2.4, gw * 14);
  };

  /* ═══ ek frame ═══ */
  let simT = 0;
  const step = (dt) => {
    simT += dt;
    /* jhonka */
    nextGust -= dt;
    if (nextGust <= 0 && !gustP) {
      gustP = rand(45, 90) * (Math.random() < 0.5 ? -1 : 1);
      gustX = gustP > 0 ? -W * 0.3 : W * 1.3;
      nextGust = rand(7, 13);
    }
    if (gustP) {
      gustX += (gustP > 0 ? 1 : -1) * W * 0.5 * dt;
      if (gustX > W * 1.7 || gustX < -W * 0.7) gustP = 0;
    }
    const gustNow = gustP ? Math.abs(windAt(W / 2, H / 2, simT)) : 0;

    /* pointer → hawa + barf jhadna + gola */
    const fresh = performance.now() - ptr.t < 120 && ptr.x > -9000;
    if (fresh && ptr.lx > -9000) {
      const dx = ptr.x - ptr.lx;
      const dy = ptr.y - ptr.ly;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 14));
      const speed = Math.hypot(ptr.vx, ptr.vy);
      let kicks = 0;
      for (let s = 1; s <= steps; s++) {
        const x = ptr.lx + (dx * s) / steps;
        const y = ptr.ly + (dy * s) / steps;
        airPush(x, y, ptr.vx * 0.12, ptr.vy * 0.12, 70, false);
        if (held.on) {
          const got = takeSnow(x / CS, y / CS, 3, 260 - held.amt);
          held.amt = Math.min(260, held.amt + got);
        } else if (speed > 240 && kicks < 70) {
          /* tezi se haath phera → barf jhad ke udti hai */
          const cx = x / CS;
          const cy = y / CS;
          const r = 2.4;
          for (let gy = Math.floor(cy - r); gy <= Math.ceil(cy + r); gy++) {
            for (let gx = Math.floor(cx - r); gx <= Math.ceil(cx + r); gx++) {
              if (gx < 0 || gy < 0 || gx >= gw || gy >= gh - 1) continue;
              const i = gy * gw + gx;
              if (!snow[i]) continue;
              snow[i] = 0;
              snowCount--;
              snowDirty = true;
              caActive = 90;
              kicks++;
              spawnGrain(gx * CS + 1.5, gy * CS + 1.5, ptr.vx * rand(0.25, 0.5) + rand(-30, 30), ptr.vy * rand(0.15, 0.35) - rand(40, 170));
            }
          }
        }
      }
    }
    ptr.lx = ptr.x;
    ptr.ly = ptr.y;
    if (tapBurst) {
      airPush(tapBurst.x, tapBurst.y, 520, 120, 150, true);
      /* tap ke paas ki barf bhi udti hai */
      const got = takeSnow(tapBurst.x / CS, tapBurst.y / CS, 5, 60);
      for (let k = 0; k < got; k++) spawnGrain(tapBurst.x + rand(-8, 8), tapBurst.y + rand(-6, 4), rand(-160, 160), rand(-260, -60));
      for (let k = 0; k < 6; k++) spawnPuff(tapBurst.x, tapBurst.y, rand(-90, 90), rand(-90, 20), rand(4, 9));
      tapBurst = null;
    }
    stepAir(dt);

    /* flakes */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      const L = LAYERS[p.l];
      p.py = p.y;
      p.ph += p.fq * dt;
      airAt(p.x, p.y);
      let tx = windAt(p.x, p.y, simT) * L.wind + aX * L.air;
      let ty = p.vt + aY * L.air;
      if (L.kind === "crystal") {
        /* patte ki tarah dolna: tilt oscillator, jhuka → side mein sarakna + tez girna */
        p.tw += (-p.om * p.om * p.tl - 1.0 * p.tw + (Math.random() - 0.5) * 16 + aX * 0.02) * dt;
        p.tl = clamp(p.tl + p.tw * dt, -1.3, 1.3);
        tx += Math.sin(p.tl) * p.vt * 0.85;
        ty *= 1 + 0.32 * Math.abs(Math.sin(p.tl));
        p.rot += (p.rv + p.tw * 0.25) * dt;
      } else {
        tx += Math.sin(p.ph) * p.amp;
        ty += Math.cos(p.ph * 1.7) * p.vt * 0.06;
      }
      const k = Math.min(1, p.k * dt);
      p.vx += (tx - p.vx) * k;
      p.vy += (ty - p.vy) * k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -30) p.x += W + 60;
      else if (p.x > W + 30) p.x -= W + 60;
      if (p.y > H + 20 || p.y < -200) {
        spawn(p, true);
        continue;
      }
      if (L.land && p.vy > 0 && p.y > 0) {
        const gx = (p.x / CS) | 0;
        const gy = (p.y / CS) | 0;
        if (gx > 0 && gx < gw - 1 && gy < gh - 1) {
          const i = gy * gw + gx;
          /* sirf tab jame jab khaali jagah ho aur neeche sahara (letter / barf) */
          if (isFree(i) && !isFree(i + gw)) {
            const maxD = gy > gh - 14 ? 8 : gy > subRow ? 2 : 3;
            if (putSnow(gx, gy, maxD) && L.kind === "crystal") putSnow(gx + (Math.random() < 0.5 ? -1 : 1), gy, maxD);
            spawn(p, true);
            continue;
          }
        }
      }
    }

    /* daane (bikhri barf) */
    for (let i = grains.length - 1; i >= 0; i--) {
      const g = grains[i];
      g.py = g.y;
      airAt(g.x, g.y);
      g.vy += 820 * dt;
      g.vx += (windAt(g.x, g.y, simT) * 0.5 + aX - g.vx) * 1.4 * dt;
      g.vy += (aY - g.vy * 0.25) * 1.4 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.x < -10 || g.x > W + 10 || g.y > H + 10) {
        grains.splice(i, 1);
        continue;
      }
      if (g.vy > 0 && g.y > 0) {
        const gx = (g.x / CS) | 0;
        const gy = (g.y / CS) | 0;
        if (gy >= gh - 1 || gx <= 0 || gx >= gw - 1) continue;
        const ii = gy * gw + gx;
        if (!isFree(ii + gw) || !isFree(ii)) {
          putSnow(gx, gy, gy > gh - 14 ? 9 : gy > subRow ? 2 : 4);
          grains.splice(i, 1);
        }
      }
    }
    /* phenke gole */
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      airAt(b.x, b.y);
      b.vy += 1350 * dt;
      const sp = Math.hypot(b.vx, b.vy);
      const drag = 1 + 0.0011 * sp * dt * (14 / b.r);
      b.vx = (b.vx + aX * dt * 2) / drag;
      b.vy = b.vy / drag;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.spin += b.vx * dt * 0.05;
      let hit = false;
      if (b.x < b.r + 2 || b.x > W - b.r - 2) {
        b.x = clamp(b.x, b.r + 2, W - b.r - 2);
        hit = true;
      } else if (b.y + b.r * 0.6 >= H - CS) {
        b.y = H - CS - b.r * 0.6;
        hit = true;
      } else if (b.y > 0) {
        for (const [ox, oy] of [
          [0, 0.7],
          [-0.6, 0.4],
          [0.6, 0.4],
          [0, -0.2],
        ]) {
          const gx = ((b.x + ox * b.r) / CS) | 0;
          const gy = ((b.y + oy * b.r) / CS) | 0;
          if (gx > 0 && gx < gw && gy > 0 && gy < gh && !isFree(gy * gw + gx)) {
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        splat(b.x, b.y, b.amt, b.vx, b.vy);
        balls.splice(i, 1);
      }
    }
    /* dhundh */
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.vx *= 1 - 2.4 * dt;
      p.vy = p.vy * (1 - 2.4 * dt) - 6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 14 * dt;
      p.life -= dt * 1.3;
      if (p.life <= 0) puffs.splice(i, 1);
    }

    /* spindrift: tez jhonke mein upar ki barf udti hai */
    if (gustNow > 42 && Math.random() < 0.6) {
      for (let k = 0; k < 3; k++) {
        const x = 1 + ((Math.random() * (gw - 2)) | 0);
        for (let y = 1; y < gh - 1; y++) {
          const i = y * gw + x;
          if (snow[i]) {
            if (!snow[i - gw] && !solid[i - gw] && Math.random() < 0.5) {
              snow[i] = 0;
              snowCount--;
              snowDirty = true;
              caActive = 60;
              spawnGrain(x * CS, y * CS, gustP * 0.9, rand(-60, -15));
            }
            break;
          }
          if (solid[i]) break;
        }
      }
    }
    /* zyada barf → upar se dheere pighle */
    if (snowCount > maxSnow && Math.random() < 0.8) {
      for (let k = 0; k < 4; k++) {
        const x = 1 + ((Math.random() * (gw - 2)) | 0);
        for (let y = 1; y < gh - 1; y++) {
          const i = y * gw + x;
          if (snow[i]) {
            snow[i] = 0;
            snowCount--;
            snowDirty = true;
            break;
          }
          if (solid[i]) break;
        }
      }
    }
    stepCA();
    for (const rope of ropes) stepRope(rope, dt, simT);
  };

  const draw = () => {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawStarsAndSparks(simT);
    /* door + beech ke flakes letters ke peeche jaise dikhen */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      if (p.l > 1) continue;
      ctx.globalAlpha = LAYERS[p.l].alpha;
      drawFlake(p, LAYERS[p.l]);
    }
    ctx.globalAlpha = 1;
    renderSnow(false);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low"; // bilinear: GPU pe sabse sasta
    ctx.drawImage(snowCv, 0, 0, gw * CS, gh * CS);
    drawGlints();
    /* daane */
    const gs = SP.dot[1];
    for (const g of grains) ctx.drawImage(gs, g.x - 2.6, g.y - 2.6, 5.2, 5.2);
    /* dhundh */
    for (const p of puffs) {
      ctx.globalAlpha = p.life * 0.45;
      ctx.drawImage(SP.bokeh, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalAlpha = 1;
    drawLights(simT);
    /* paas ke crystals + bokeh (sabse aage) */
    for (let i = 0; i < flakes.length; i++) {
      const p = flakes[i];
      if (p.l < 2) continue;
      ctx.globalAlpha = LAYERS[p.l].alpha;
      drawFlake(p, LAYERS[p.l]);
    }
    ctx.globalAlpha = 1;
    /* gole */
    for (const b of balls) {
      const d = b.r * 2.2;
      const c = Math.cos(b.spin);
      const s = Math.sin(b.spin);
      ctx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, b.x * DPR, b.y * DPR);
      ctx.drawImage(SP.ball, -d / 2, -d / 2, d, d);
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (held.on && ptr.x > -9000) {
      const r = ballR(held.amt);
      const d = r * 2.2;
      ctx.drawImage(SP.ball, ptr.x - d / 2, ptr.y - d / 2, d, d);
    }
  };

  /* ═══ loop ═══ */
  let raf = 0;
  let running = false;
  let visible = true;
  let lastT = 0;
  let lastDraw = 0;
  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const minGap = mobile ? 32 : 15.5;
    if (now - lastDraw < minGap) return;
    lastDraw = now;
    let dt = (now - lastT) / 1000;
    lastT = now;
    if (dt <= 0) return;
    if (dt > 0.05) dt = 0.05;
    step(dt);
    draw();
  };
  const start = () => {
    if (running || still) return;
    running = true;
    lastT = performance.now();
    lastDraw = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const shouldRun = () => visible && !document.hidden && !document.body.classList.contains("modal-open");
  const sync = () => (shouldRun() ? start() : stop());

  /* still frame (lite / reduce motion / pehli paint) */
  const paintStill = () => {
    for (let k = 0; k < 12; k++) step(1 / 30);
    snowDirty = true;
    renderSnow(true);
    draw();
  };

  let built = false;
  const boot = () => {
    build();
    built = true;
    paintStill();
    onReady();
    sync();
  };
  let alive = true;
  /* node preview ke liye: font ka intezaar mat karo */
  if (opts.sync) boot();
  else
    loadHolidayFonts().then(() => {
      if (!alive) return;
      /* browser khaali ho tab banao (page khulte waqt atke nahi) */
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => alive && boot(), { timeout: 700 });
      else setTimeout(() => alive && boot(), 30);
    });

  let rt = 0;
  const ro =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          if (!built) return;
          clearTimeout(rt);
          rt = setTimeout(() => {
            const r = host.getBoundingClientRect();
            if (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2) return;
            build();
            paintStill();
          }, 160);
        })
      : null;
  ro?.observe(host);
  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([en]) => {
          visible = en.isIntersecting;
          if (built) sync();
        })
      : null;
  io?.observe(host);
  const onVis = () => built && sync();
  document.addEventListener("visibilitychange", onVis);
  const mo = typeof MutationObserver !== "undefined" ? new MutationObserver(onVis) : null;
  mo?.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if (!still) {
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
  }

  return {
    stop() {
      alive = false;
      stop();
      ro?.disconnect();
      io?.disconnect();
      mo?.disconnect();
      clearTimeout(rt);
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    },
    /* preview/test ke liye */
    _debug: { step: (dt) => step(dt), draw: () => draw(), get snowCount() { return snowCount; }, ptrDown: (x, y) => onDown({ clientX: x, clientY: y, pointerType: "mouse", button: 0 }), ptrMove: (x, y) => onMove({ clientX: x, clientY: y, pointerType: "mouse" }), ptrUp: () => onUp() },
  };
}