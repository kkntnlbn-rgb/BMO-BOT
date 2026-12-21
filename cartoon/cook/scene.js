// Cozy hand-painted anime-style cooking ASMR: "Honey Pancakes" (30s, 6 shots x 5s).
// Everything drawn procedurally on a 2D canvas. window.renderFrame(t) draws time t (seconds).
const W = 1080, H = 1920;
const c = document.createElement('canvas'); c.width = W; c.height = H; document.body.appendChild(c);
const main = c.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const offg = off.getContext('2d');
let g = main;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = (x) => { x = clamp(x); return 1 - (1 - x) * (1 - x); };
const lerp = (a, b, t) => a + (b - a) * t;
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const mix = (c1, c2, t) => { const a = c1.map((v, i) => Math.round(lerp(v, c2[i], clamp(t)))); return `rgb(${a[0]},${a[1]},${a[2]})`; };

// ---------- static layers ----------
function makeCanvas(w, h) { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; }
const grain = makeCanvas(512, 512); {
  const gg = grain.getContext('2d'); const id = gg.createImageData(512, 512); const r = seeded(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 90; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gg.putImageData(id, 0, 0);
}
function makeBg(kind) {
  const k = makeCanvas(W, H), b = k.getContext('2d'); const r = seeded(kind === 'plate' ? 11 : 5);
  // kitchen wall (soft, out of focus)
  let gr = b.createLinearGradient(0, 0, 0, 760);
  gr.addColorStop(0, '#5d6b4f'); gr.addColorStop(0.6, '#8a8466'); gr.addColorStop(1, '#a8916b');
  b.fillStyle = gr; b.fillRect(0, 0, W, 800);
  // window light
  b.filter = 'blur(40px)';
  b.fillStyle = 'rgba(255,236,190,0.75)'; b.fillRect(80, 60, 380, 520);
  b.fillStyle = 'rgba(255,248,220,0.5)'; b.fillRect(130, 100, 120, 420); b.fillRect(290, 100, 120, 420);
  // shelves, jars, plant (blurred shapes)
  b.fillStyle = 'rgba(90,60,40,0.7)'; b.fillRect(560, 250, 500, 26);
  for (let i = 0; i < 5; i++) { b.fillStyle = ['#c9a36b', '#e8d8b0', '#b5643c', '#7d9a6a', '#d9c08a'][i]; b.fillRect(600 + i * 90, 150, 60, 100); }
  b.fillStyle = 'rgba(70,110,60,0.8)'; b.beginPath(); b.arc(960, 520, 120, 0, 7); b.fill();
  b.filter = 'none';
  // bokeh
  for (let i = 0; i < 26; i++) { b.fillStyle = `rgba(255,${200 + r() * 50},${140 + r() * 60},${0.08 + r() * 0.12})`; b.beginPath(); b.arc(r() * W, r() * 700, 20 + r() * 60, 0, 7); b.fill(); }
  // wooden table
  gr = b.createLinearGradient(0, 700, 0, H); gr.addColorStop(0, '#8a5a35'); gr.addColorStop(1, '#5e3a21');
  b.fillStyle = gr; b.fillRect(0, 700, W, H - 700);
  for (let i = 0; i < 9; i++) {
    const y = 700 + i * 150 + i * i * 6; b.fillStyle = 'rgba(40,20,8,0.35)'; b.fillRect(0, y, W, 4);
    for (let j = 0; j < 22; j++) { b.strokeStyle = `rgba(${60 + r() * 50},${30 + r() * 30},10,0.18)`; b.lineWidth = 2 + r() * 3; b.beginPath(); const yy = y + 10 + r() * 130; b.moveTo(0, yy); b.bezierCurveTo(300, yy + r() * 20 - 10, 700, yy + r() * 20 - 10, W, yy + r() * 16 - 8); b.stroke(); }
  }
  // light pool on table
  const lp = b.createRadialGradient(440, 1000, 50, 540, 1150, 900); lp.addColorStop(0, 'rgba(255,220,160,0.35)'); lp.addColorStop(1, 'rgba(255,220,160,0)');
  b.fillStyle = lp; b.fillRect(0, 0, W, H);
  // checkered cloth for plate scene
  if (kind === 'plate') {
    b.save(); b.translate(540, 1500); b.scale(1, 0.45); b.rotate(-0.25);
    for (let x = -25; x < 25; x++) for (let y = -25; y < 25; y++) { b.fillStyle = (x + y) % 2 ? 'rgba(200,60,60,0.85)' : 'rgba(245,235,220,0.9)'; b.fillRect(x * 70, y * 70, 70, 70); }
    b.restore();
  }
  return k;
}
const bgTable = makeBg('table'), bgPlate = makeBg('plate');

// ---------- primitives ----------
function ell(x, y, rx, ry, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); } }
function radial(x, y, r0, r1, stops, rx, ry) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; }
function shadow(x, y, rx, ry, a) { g.save(); g.filter = 'blur(18px)'; ell(x, y, rx, ry, `rgba(30,12,0,${a})`); g.restore(); }

function pan(cx, cy, rx, ry) {
  shadow(cx + 20, cy + ry * 0.35, rx * 1.05, ry * 0.95, 0.55);
  // handle
  g.save(); g.translate(cx + rx * 0.85, cy + ry * 0.55); g.rotate(0.55);
  g.fillStyle = '#2a201a'; g.beginPath(); g.roundRect(0, -28, 420, 56, 26); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(20, -20, 380, 8); g.restore();
  // body
  ell(cx, cy + 22, rx, ry, '#1d1d22');
  ell(cx, cy, rx, ry, radial(cx - rx * 0.3, cy - ry * 0.4, 10, rx * 1.2, [[0, '#55565e'], [1, '#26262c']]), '#141418', 5);
  ell(cx, cy + ry * 0.05, rx * 0.88, ry * 0.85, radial(cx - rx * 0.2, cy - ry * 0.3, 10, rx, [[0, '#3c3d44'], [0.7, '#2a2a30'], [1, '#1c1c21']]));
  g.save(); g.globalAlpha = 0.25; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, rx * 0.97, ry * 0.96, 0, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); g.restore();
}

function bowl(cx, cy, rx, ry, depth, contentFn) {
  shadow(cx + 10, cy + depth * 0.95, rx * 0.95, ry * 0.7, 0.5);
  g.beginPath(); g.moveTo(cx - rx, cy);
  g.bezierCurveTo(cx - rx, cy + depth * 1.25, cx + rx, cy + depth * 1.25, cx + rx, cy);
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI, false); g.closePath();
  const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0); gr.addColorStop(0, '#d9cbb0'); gr.addColorStop(0.35, '#fbf4e6'); gr.addColorStop(1, '#bfae90');
  g.fillStyle = gr; g.fill(); g.strokeStyle = '#7d6a52'; g.lineWidth = 3; g.stroke();
  // blue band
  g.save(); g.clip(); g.strokeStyle = 'rgba(70,110,170,0.85)'; g.lineWidth = 16; g.beginPath(); g.ellipse(cx, cy + depth * 0.35, rx * 0.98, ry * 1.2, 0, 0, Math.PI); g.stroke(); g.restore();
  // opening
  ell(cx, cy, rx, ry, radial(cx, cy + ry * 0.3, 10, rx, [[0, '#efe4cf'], [1, '#c9b796']]), '#8a7458', 4);
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx * 0.97, ry * 0.94, 0, 0, Math.PI * 2); g.clip();
  contentFn && contentFn(cx, cy + ry * 0.2, rx * 0.86, ry * 0.72);
  g.restore();
  g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, rx - 6, ry - 4, 0, Math.PI * 1.05, Math.PI * 1.5); g.stroke(); g.restore();
}

function yolk(x, y, r, squash = 1) {
  ell(x, y + r * 0.15, r * 1.05 / squash, r * 0.75 * squash, 'rgba(120,60,0,0.25)');
  ell(x, y, r / squash, r * 0.8 * squash, radial(x - r * 0.3, y - r * 0.3, 2, r * 1.2, [[0, '#ffe680'], [0.5, '#ffc21a'], [1, '#e68a00']]), '#c26a00', 2);
  ell(x - r * 0.35, y - r * 0.3, r * 0.22, r * 0.14, 'rgba(255,255,255,0.85)');
}
function eggWhite(x, y, r, t) {
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const rr = r * (1 + 0.12 * Math.sin(a * 3 + t * 2) + 0.06 * Math.sin(a * 5)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.62; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fillStyle = 'rgba(255,253,240,0.72)'; g.fill(); g.strokeStyle = 'rgba(220,210,180,0.6)'; g.lineWidth = 2; g.stroke();
}
function eggShell(x, y, r, half, ang) { // half: 0 whole, -1 left, 1 right
  g.save(); g.translate(x, y); g.rotate(ang);
  const gr = radial(-r * 0.3, -r * 0.4, 5, r * 1.5, [[0, '#fffaf0'], [0.6, '#f1e2c6'], [1, '#cdb48d']]);
  g.beginPath();
  if (half === 0) g.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2);
  else { const s = half; g.moveTo(0, -r); g.ellipse(0, 0, r * 0.78, r, 0, -Math.PI / 2, Math.PI / 2, s < 0); for (let i = 0; i <= 8; i++) g.lineTo(s * (i % 2 ? 14 : -4), r - i * r * 2 / 8); }
  g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = '#9c8463'; g.lineWidth = 3; g.stroke();
  if (half !== 0) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(half * -2, -r * 0.9, half * 6, r * 1.8); }
  g.restore();
}
function steam(cx, cy, t, n = 4, h = 420, a = 0.18) {
  g.save(); g.filter = 'blur(10px)'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.35 + i / n) % 1; const x0 = cx + (i - (n - 1) / 2) * 90;
    g.strokeStyle = `rgba(255,255,255,${a * Math.sin(ph * Math.PI)})`; g.lineWidth = 26;
    g.beginPath(); for (let k = 0; k <= 20; k++) { const s = k / 20; const yy = cy - ph * 120 - s * h; const xx = x0 + Math.sin(s * 5 + t * 1.5 + i) * 30 * s; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
  }
  g.restore();
}
function sparkle(x, y, s, a) { g.save(); g.translate(x, y); g.globalAlpha = a; g.fillStyle = '#fff8d0'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.25 : s; const an = i * Math.PI / 4; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.restore(); }

// pancake top (batter -> cooked) and golden side
const BATTER = [246, 224, 160], COOKED = [238, 205, 128], GOLD = [214, 140, 55], GOLD2 = [232, 172, 88];
const blot = (() => { const r = seeded(3); return Array.from({ length: 40 }, () => [r() * 2 - 1, r() * 2 - 1, 0.05 + r() * 0.15, r()]); })();
function pancakeTop(x, y, rx, ry, cook) {
  ell(x, y, rx, ry, radial(x - rx * 0.2, y - ry * 0.3, 5, rx * 1.1, [[0, mix(BATTER, COOKED, cook)], [0.8, mix(BATTER, COOKED, cook * 0.9)], [1, mix(BATTER, GOLD, cook * 0.85)]]), mix([200, 170, 110], [170, 100, 40], cook), 3);
  g.save(); g.globalAlpha = 0.35 * (1 - cook * 0.6); ell(x - rx * 0.25, y - ry * 0.35, rx * 0.35, ry * 0.15, '#fffbe8'); g.restore();
}
function pancakeGolden(x, y, rx, ry) {
  ell(x, y, rx, ry, radial(x, y, 5, rx, [[0, mix(GOLD, GOLD, 0)], [0.6, mix(GOLD2, GOLD, 0.3)], [1, mix([200, 120, 40], [170, 95, 30], 0.5)]]), '#8a4d16', 3);
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.clip();
  blot.forEach(([bx, by, s, v]) => ell(x + bx * rx * 0.8, y + by * ry * 0.8, s * rx, s * ry, `rgba(${150 + v * 60},${80 + v * 40},20,0.25)`));
  g.globalAlpha = 0.3; ell(x - rx * 0.3, y - ry * 0.4, rx * 0.3, ry * 0.12, '#fff3c8'); g.restore();
}
function pancakeSide(x, y, rx, ry, th) { // side band below top at y
  g.beginPath(); g.moveTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y + th); g.ellipse(x, y + th, rx, ry, 0, 0, Math.PI, false); g.closePath();
  const gr = g.createLinearGradient(0, y, 0, y + ry + th); gr.addColorStop(0, '#f3d79a'); gr.addColorStop(0.55, '#e9c27a'); gr.addColorStop(1, '#b8722b'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#8a4d16'; g.lineWidth = 3; g.stroke();
}

// ---------- shots ----------
const SHOT = 5;
function cam(s, ox = 540, oy = 1100) { g.translate(ox, oy); g.scale(s, s); g.translate(-ox, -oy); }

function shot1(t) { // egg crack + sugar into bowl
  g.drawImage(bgTable, 0, 0); cam(1.45 + t * 0.015, 540, 1250);
  const cx = 540, cy = 1250, rx = 440, ry = 190;
  const crack = 1.55, land = 2.15;
  bowl(cx, cy, rx, ry, 330, (x, y, crx, cry) => {
    ell(x, y, crx, cry, radial(x, y - 20, 10, crx, [[0, '#fbf6ea'], [1, '#e6dcc4']]));
    // flour texture
    g.save(); g.globalAlpha = 0.35; const r = seeded(21); for (let i = 0; i < 60; i++) ell(x + (r() - 0.5) * crx * 1.6, y + (r() - 0.5) * cry * 1.4, 6 + r() * 10, 3 + r() * 5, '#ffffff'); g.restore();
    if (t > land) { const k = easeOut((t - land) / 0.5); eggWhite(x + 30, y + 5, lerp(60, 130, k), t); const sq = 1 + 0.25 * Math.exp(-(t - land) * 8) * Math.cos((t - land) * 30); yolk(x + 30, y, 62, sq); }
    // sugar mound
    if (t > 3.15) { const k = clamp((t - 3.15) / 1.4); ell(x - 140, y + 10, 80 * k + 1, 34 * k + 1, radial(x - 150, y, 2, 90, [[0, '#ffffff'], [1, '#e9e2d6']])); }
  });
  // egg
  if (t < crack) { const k = ease(t / crack); const y = lerp(-120, cy - 175, k); const tap = t > 1.25 ? Math.sin((t - 1.25) / 0.3 * Math.PI) * 25 : 0; eggShell(cx + 40, y + tap, 95, 0, -0.15); }
  else {
    const k = easeOut((t - crack) / 0.6);
    eggShell(cx + 40 - k * 110, cy - 175 - k * 60 - Math.max(0, t - 2.3) * 400, 95, -1, -0.15 - k * 0.6);
    eggShell(cx + 40 + k * 110, cy - 175 - k * 60 - Math.max(0, t - 2.3) * 400, 95, 1, -0.15 + k * 0.6);
    if (t < land) { const f = (t - crack) / (land - crack); yolk(cx + 40 - f * 10, lerp(cy - 160, cy + 38, f * f), 62, 1 + f * 0.2); }
  }
  // sugar stream
  if (t > 3.0 && t < 4.7) {
    const r = seeded(Math.floor(t * 30) + 1); const top = t < 3.2 ? lerp(-50, 300, (t - 3) / 0.2) : -50; const end = t > 4.5 ? lerp(-50, cy, (t - 4.5) / 0.2) : -50;
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 220; i++) { const yy = lerp(Math.max(top, end), cy + 30, r()); if (t < 3.2 && yy > lerp(-50, cy + 30, (t - 3) / 0.2)) continue; g.fillRect(cx - 140 + (r() - 0.5) * 30 * (1 + (yy / cy) * 0.6), yy, 4, 4); }
  }
}

function shot2(t) { // whisking
  g.drawImage(bgTable, 0, 0); cam(1.6 + t * 0.015, 540, 1230);
  const cx = 540, cy = 1250, rx = 440, ry = 190; const w = Math.PI * 2 * 1.6; const blend = ease(t / 3.5);
  const wx = (a) => cx + Math.cos(a) * 150, wy = (a) => cy + 40 + Math.sin(a) * 55;
  bowl(cx, cy, rx, ry, 330, (x, y, crx, cry) => {
    ell(x, y, crx, cry, radial(x, y - 20, 10, crx, [[0, mix([250, 244, 230], [248, 226, 160], blend)], [1, mix([230, 220, 196], [236, 205, 135], blend)]]));
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { // swirl strokes
      const a0 = -t * w + i * 0.7; g.strokeStyle = i % 2 ? `rgba(255,248,220,${0.5})` : `rgba(${200 - 40 * blend},${160 - 20 * blend},80,${0.35})`; g.lineWidth = 10 - i * 0.6;
      g.beginPath(); for (let k = 0; k <= 30; k++) { const s = k / 30; const a = a0 + s * 2.6; const rr = (0.15 + i * 0.09) * crx; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * cry / crx; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    }
    if (blend < 1) { g.globalAlpha = 1 - blend; g.strokeStyle = '#ffb31a'; g.lineWidth = 30; g.beginPath(); g.ellipse(x, y, 90, 40, 0, -t * w, -t * w + 2.2); g.stroke(); }
    g.restore();
  });
  // whisk
  const a = t * w; const hx = wx(a), hy = wy(a);
  g.save(); g.lineCap = 'round';
  g.strokeStyle = '#6b4a2e'; g.lineWidth = 34; g.beginPath(); g.moveTo(hx + 140, -60); g.lineTo(hx + 60, hy - 330); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 8; g.beginPath(); g.moveTo(hx + 130, -60); g.lineTo(hx + 52, hy - 330); g.stroke();
  for (let i = 0; i < 5; i++) { const sp = (i - 2) * 22; g.strokeStyle = i % 2 ? '#c9ced6' : '#eef1f5'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + 60, hy - 330); g.bezierCurveTo(hx + 60 + sp * 2.5, hy - 180, hx + sp * 2.2, hy + 10, hx + sp * 0.3, hy + 20); g.stroke(); }
  g.restore();
  // splash droplets
  const r = seeded(Math.floor(t * 8) + 3); for (let i = 0; i < 4; i++) ell(hx + (r() - 0.5) * 160, hy - r() * 60, 7, 5, 'rgba(250,232,170,0.9)');
}

function shot3(t) { // butter melts, batter pours into pan
  g.drawImage(bgTable, 0, 0); cam(1.32 + t * 0.012, 540, 1150);
  const cx = 540, cy = 1150, rx = 430, ry = 290; pan(cx, cy, rx, ry);
  // butter
  const m = ease(t / 2.2);
  g.save(); g.globalAlpha = 0.85; ell(cx + 60 - m * 40, cy + 10, 60 + m * 150, 40 + m * 100, radial(cx + 40, cy, 5, 200, [[0, 'rgba(255,225,110,0.75)'], [1, 'rgba(230,170,40,0.25)']])); g.restore();
  if (m < 0.95) { const s = 1 - m; g.save(); g.translate(cx + 60 - m * 40, cy - 10 * s); g.fillStyle = '#ffe680'; g.beginPath(); g.roundRect(-55 * s, -40 * s, 110 * s, 70 * s, 14 * s); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.roundRect(-55 * s, -40 * s, 110 * s, 26 * s, 12 * s); g.fill(); g.restore(); }
  // bubbles from butter sizzle
  const r = seeded(Math.floor(t * 12) + 9); for (let i = 0; i < 10; i++) ell(cx + (r() - 0.4) * 260 * (0.5 + m), cy + (r() - 0.5) * 150 * (0.5 + m), 4 + r() * 6, 3 + r() * 4, 'rgba(255,250,220,0.55)');
  // batter
  const p0 = 2.1, pr = ease((t - p0) / 2.2); const R = 300 * pr;
  if (R > 1) { pancakeTop(cx, cy + 10, R, R * ry / rx, 0); }
  if (t > 1.9 && t < 4.6) {
    const startY = t < 2.1 ? lerp(-80, cy, (t - 1.9) / 0.2) : cy; const topY = t > 4.3 ? lerp(-80, cy, (t - 4.3) / 0.3) : -80;
    g.save(); g.fillStyle = '#f4dc9c'; g.beginPath(); const wv = (y) => Math.sin(y * 0.02 + t * 10) * 4;
    const wd = t > 4.1 ? lerp(38, 10, (t - 4.1) / 0.5) : 38;
    g.moveTo(cx - wd / 2 + wv(topY), topY); for (let y = topY; y <= startY; y += 20) g.lineTo(cx - wd / 2 * (1 - y / 4000) + wv(y), y);
    for (let y = startY; y >= topY; y -= 20) g.lineTo(cx + wd / 2 * (1 - y / 4000) + wv(y), y); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,240,0.6)'; g.fillRect(cx - wd * 0.25, topY, 6, startY - topY); g.restore();
  }
  steam(cx, cy - 60, t, 3, 380, 0.12 * m);
}

const bubbles = (() => { const r = seeded(17); return Array.from({ length: 46 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.82; return { x: Math.cos(a) * d, y: Math.sin(a) * d, t0: 0.3 + r() * 3.4, life: 0.7 + r() * 0.8, s: 6 + r() * 10 }; }); })();
function shot4(t) { // bubbles close-up
  g.drawImage(bgTable, 0, 0); cam(1.8 + t * 0.03, 540, 1160);
  const cx = 540, cy = 1150, rx = 430, ry = 290; pan(cx, cy, rx, ry);
  const R = 300, Ry = R * ry / rx, ck = 0.15 + 0.6 * ease(t / 5);
  pancakeTop(cx, cy + 10, R, Ry, ck);
  bubbles.forEach((b) => {
    const lt = t - b.t0; if (lt < 0) return; const x = cx + b.x * R, y = cy + 10 + b.y * Ry;
    if (lt < b.life) { const s = b.s * easeOut(lt / 0.4); ell(x, y, s, s * 0.75, 'rgba(255,248,215,0.85)', 'rgba(190,150,80,0.7)', 2); ell(x - s * 0.3, y - s * 0.3, s * 0.3, s * 0.2, '#fff'); }
    else { const s = b.s * 0.55; ell(x, y, s, s * 0.7, 'rgba(170,120,50,0.55)'); ell(x, y, s * 0.6, s * 0.4, 'rgba(110,70,25,0.55)'); }
  });
  steam(cx, cy - 40, t, 4, 420, 0.16);
}

function shot5(t) { // flip
  g.drawImage(bgTable, 0, 0); cam(1.32 - t * 0.012, 540, 1050);
  const cx = 540, cy = 1150, rx = 430, ry = 290; pan(cx, cy, rx, ry);
  const R = 300, Ry = R * ry / rx;
  const up = 1.3, top = 1.85, down = 2.4;
  let y = cy + 10, sy = 1, golden = false, sq = 1;
  if (t > 1.0 && t < up) sq = 1 - 0.12 * Math.sin((t - 1.0) / 0.3 * Math.PI);
  if (t >= up && t < down) { const p = (t - up) / (down - up); y = cy + 10 - Math.sin(p * Math.PI) * 520; sy = Math.cos(p * Math.PI); golden = sy < 0; }
  if (t >= down) { golden = true; sq = 1 + 0.15 * Math.exp(-(t - down) * 9) * Math.cos((t - down) * 35); }
  if (t >= up && t < down) shadow(cx, cy + 20, R * 0.9, Ry * 0.8, 0.35);
  g.save(); g.translate(cx, y); g.scale(1 / sq, Math.abs(sy) * sq + 0.02); g.translate(-cx, -y);
  if (golden || t >= down) pancakeGolden(cx, y, R, Ry); else pancakeTop(cx, y, R, Ry, 0.75);
  g.restore();
  if (t > down) { const r = seeded(77); const k = (t - down); for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, sp = 300 + r() * 400; const px = cx + Math.cos(a) * (R + k * sp * 0.5), py = cy + Math.sin(a) * Ry - k * sp * 0.6 + k * k * 900; if (k < 0.6) ell(px, py, 5, 4, 'rgba(255,240,190,0.9)'); } steam(cx, cy - 40, t, 4, 460, 0.2 * clamp((t - down) * 2)); }
}

function shot6(t) { // stack + butter + honey drizzle
  g.drawImage(bgPlate, 0, 0); cam(1.3 + t * 0.03, 540, 1260);
  const cx = 540, pY = 1420; shadow(cx + 15, pY + 60, 470, 160, 0.5);
  ell(cx, pY + 14, 450, 190, '#d8dde3'); ell(cx, pY, 450, 190, radial(cx, pY, 20, 450, [[0, '#ffffff'], [0.75, '#f1f3f5'], [1, '#d6dbe2']]), '#9aa5b3', 3);
  g.save(); g.strokeStyle = 'rgba(60,100,160,0.7)'; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, pY, 420, 172, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  const R = 320, Ry = 130, th = 52; const tops = [];
  for (let i = 0; i < 4; i++) { const y = pY - 40 - i * th; pancakeSide(cx + (i % 2 ? 6 : -6), y, R - i * 4, Ry, th); tops.push([cx + (i % 2 ? 6 : -6), y, R - i * 4]); }
  const [tx, ty, tr] = tops[3]; pancakeGolden(tx, ty, tr, Ry);
  // honey pool + drips
  const hp = ease((t - 0.9) / 2.4); const pr = tr * 0.82 * hp;
  const drips = [[-2.6, 0], [-2.0, 0.3], [-1.2, 0.15], [-0.4, 0.45], [0.5, 0.1], [-3.0, 0.6]];
  if (hp > 0.6) drips.forEach(([a, d], i) => {
    const L = 260 * ease((t - 2.2 - d) / 2.0); if (L <= 0) return; const ex = tx + Math.cos(a) * tr * 0.97, ey = ty + Math.abs(Math.sin(a)) * Ry * 0.97;
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(230,140,10,0.9)'; g.lineWidth = 22 - i; g.beginPath(); g.moveTo(ex, ey - 8); g.lineTo(ex, ey + L); g.stroke();
    ell(ex, ey + L + 6, 14 - i * 0.5, 17, 'rgba(240,150,20,0.95)'); g.strokeStyle = 'rgba(255,230,150,0.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ex - 4, ey); g.lineTo(ex - 4, ey + L); g.stroke(); g.restore();
  });
  if (pr > 1) { g.save(); g.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * Math.PI * 2; const rr = pr * (1 + 0.06 * Math.sin(a * 6 + 1)); const px = tx + Math.cos(a) * rr, py = ty + Math.sin(a) * rr * Ry / tr; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath();
    g.fillStyle = radial(tx - 40, ty - 20, 5, pr, [[0, 'rgba(255,200,60,0.92)'], [1, 'rgba(225,130,10,0.9)']]); g.fill(); g.globalAlpha = 0.6; ell(tx - pr * 0.3, ty - pr * 0.12, pr * 0.3, pr * 0.07, '#fff6cf'); g.restore(); }
  // butter on top (melting)
  const bm = ease(t / 5) * 0.55, s = 1 - bm; g.save(); g.translate(tx + 20, ty - 30 * s); g.fillStyle = '#ffe680'; g.beginPath(); g.roundRect(-60 * s, -36 * s, 120 * s, 64 * s, 14); g.fill(); g.fillStyle = '#fff4b8'; g.beginPath(); g.roundRect(-60 * s, -36 * s, 120 * s, 24 * s, 12); g.fill(); g.restore();
  // honey stream from above
  if (t > 0.6 && t < 3.6) {
    const bot = t < 0.9 ? lerp(-80, ty, (t - 0.6) / 0.3) : ty; const tp = t > 3.3 ? lerp(-80, ty, (t - 3.3) / 0.3) : -80;
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(235,145,10,0.92)'; g.lineWidth = 18; g.beginPath(); g.moveTo(tx - 30, tp); for (let y = tp; y <= bot; y += 20) g.lineTo(tx - 30 + Math.sin(y * 0.015 + t * 4) * 8, y); g.stroke();
    g.strokeStyle = 'rgba(255,235,160,0.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx - 34, tp); g.lineTo(tx - 34, bot); g.stroke(); g.restore();
  }
  steam(tx, ty - 60, t, 4, 450, 0.18);
  if (t > 3.6) { const r = seeded(31); for (let i = 0; i < 9; i++) { const ph = (t * 1.3 + r()) % 1; sparkle(tx + (r() - 0.5) * 600, ty - 80 - r() * 300, 10 + r() * 16, Math.sin(ph * Math.PI) * clamp((t - 3.6) * 2)); } }
}

const shots = [shot1, shot2, shot3, shot4, shot5, shot6];
function drawShot(i, lt, ctx) { g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; shots[i](lt); g.setTransform(1, 0, 0, 1, 0, 0); }

function post(t) {
  g = main; g.setTransform(1, 0, 0, 1, 0, 0);
  // warm light + vignette + film grain = painted look
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,190,120,0.35)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  const lw = g.createRadialGradient(250, 200, 50, 250, 200, 1100); lw.addColorStop(0, 'rgba(255,230,180,0.22)'); lw.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = lw; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,12,0,0.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.12; const ox = Math.floor(t * 97) % 512, oy = Math.floor(t * 53) % 512;
  for (let x = -ox; x < W; x += 512) for (let y = -oy; y < H; y += 512) g.drawImage(grain, x, y);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // fade in/out
  const f = Math.min(clamp(t / 0.4), clamp((30 - t) / 0.6)); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}

const XF = 0.3;
window.renderFrame = (t) => {
  const i = Math.min(5, Math.floor(t / SHOT)); const lt = t - i * SHOT;
  drawShot(i, lt, main);
  if (i > 0 && lt < XF) { drawShot(i - 1, SHOT + lt, offg); g = main; g.globalAlpha = 1 - lt / XF; g.drawImage(off, 0, 0); g.globalAlpha = 1; }
  post(t);
};
window.SCENE_READY = true;
