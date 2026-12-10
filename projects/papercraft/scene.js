// 邪恶力量 · 猎人的日记 — a paper pop-up journal.
// BRIEF      John Winchester's hunter journal, opened. Five pop-up chapters along a road cut into the page:
//            1 night road (the black Impala drives through), 2 graveyard, 3 chapel, 4 bunker, 5 the wordmark in the dark.
// SUBJECT    the open journal spread is the world; the eye lands on the moving Impala in the first chapter.
// STOCK      aged kraft-card, visible fibre; burnt edges; kraft backs; torn collage photos pinned with paper tape.
// PALETTE    Maillard dark: tobacco #4a3527, coffee #6b4f36, parchment #c9b591, dried blood #7b2a24,
//            brass #c9a24a, moonlight #9fb0c4, shadow plum #2b1f2e, iron #1a1c20.
// LIGHT      dim amber key from the left, cold moon fill, warm brass lamps and glow at night; world-colour shadows.
// LENS       fov 26, pitch 45, dist ~72, sharp band ~40 %, heavy vignette and haze so the page falls away to black.
// GROUND     a ruled journal page: handwriting, coffee rings, a torn road leading line, blood and a sketched pentagram.
// MOTION     hinges rise in flat-stack order; the Impala drives; a raven flies in; candles flicker; page-turn wipes.
// LIFE       drifting fog, crows, embers, slow paper breathing.
// SOUND      the kit's paper flaps; no score.
// BANNED     gloss, grey shadows, flat vector fills, horizon, plastic skin, stamped clones, pops without a crease.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, imageCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

/* ------------------------------------------------------------------ palette */
const C = {
  paper: '#c9b591', paperL: '#ddcaa6', paperD: '#8f7352', paperEdge: '#5e4530',
  road: '#4b4136', roadEdge: '#332b23', line: '#3c2b20', margin: '#7b2a24',
  ink: '#241a14', iron: '#1a1c20', ironL: '#333941', chrome: '#8a8d8f',
  stone: '#8b7b66', stoneL: '#ab9981', stoneD: '#57483a', wood: '#5c4330',
  brass: '#c9a24a', brassD: '#8a6a2c', blood: '#7b2a24', bloodL: '#a8443a',
  moon: '#9fb0c4', flame: '#ffcf86', glow: '#f2d9a0', plum: '#2b1f2e',
  crow: '#14161b', fog: '#b9b2a4', ember: '#c8763a',
};

/* ------------------------------------------------------------------ moods (Maillard) */
const MOODS = {
  ember: {
    key: '#ffd0a0', ki: 3.8, dir: [-0.82, 0.62, 0.46], fill: '#9f86a8', fi: 1.15,
    sky: '#e8c9a4', skyG: '#6b4f36', si: 0.75, leak: '#6a3826', glow: 0.9, lamp: 1.4,
    post: { exposure: 1.08, tint: [1.05, 1.0, 0.96], saturation: 0.98, contrast: 1.12,
      haze: '#5a3a26', hazeStart: 56, hazeEnd: 150, hazeAmount: 0.16, vignette: 0.14, vignetteColor: '#120c08', shadowTint: '#3a2030' },
  },
  night: {
    key: '#b8c8e0', ki: 2.3, dir: [-0.55, 0.72, 0.5], fill: '#7d86b0', fi: 0.9,
    sky: '#44557f', skyG: '#2a2230', si: 0.85, leak: '#2a2c56', wrap: 0.45, glow: 1.7, lamp: 3.4,
    post: { exposure: 1.0, tint: [0.98, 0.99, 1.04], saturation: 1.0, contrast: 1.16,
      haze: '#141b38', hazeStart: 26, hazeEnd: 88, hazeAmount: 0.4, vignette: 0.2, vignetteColor: '#0a0a18', shadowTint: '#1a2048' },
  },
};

/* ------------------------------------------------------------------ harness */
const roadX = (z) => -1.2 + Math.sin(z * 0.15) * 4.2 + Math.sin(z * 0.37 + 1.1) * 1.7;
const H = createHarness({
  ground: '#6b4f36', stock: '#e8d9bb',
  view: { pitch: 45, dist: 74, target: [0, 1.6, 10] },
  bounds: { x0: -64, x1: 64, z0: -58, z1: 30 },
  subject: [0, 6],
  autoOpen: true,
  moods: MOODS, mood: 'ember',
  light: { key: '#ffd0a0', keyIntensity: 3.8, fill: '#9f86a8', fillIntensity: 1.15, sky: '#e8c9a4', ground: '#6b4f36', skyIntensity: 0.75, leak: '#6a3826', softness: 0.28, maxPenumbra: 1.4 },
  focus: [0, 1.4, 6],
  lens: { focusBand: 0.5, ramp: 0.42, maxBlur: 9, haze: '#5a3a26', hazeStart: 56, hazeEnd: 150, hazeAmount: 0.16,
    aoTint: '#3a2030', shadowTint: '#3a2030', tint: [1.05, 1.0, 0.96], saturation: 0.98, contrast: 1.12, exposure: 1.08, vignette: 0.14 },
});
const { flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

/* ------------------------------------------------------------------ drawing helpers */
const D = P2.draw2;
let rnd = P2.rng(1983);
const between = (a, b) => a + rnd() * (b - a);
const inkText = (P, str, x, y, size, color, { align = 'center', rot = 0, font = 'Georgia' } = {}) => P.draw((g) => {
  g.save(); g.translate(x, y); g.scale(1, -1); g.rotate(rot);
  g.fillStyle = color; g.font = `600 ${size}px ${font}, "Times New Roman", serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, 0, 0); g.restore();
});
const limb = (g, x0, y0, x1, y1, w0, w1, col) => {
  g.fillStyle = col;
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath();
  g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1);
  g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x0 - nx * w0, y0 - ny * w0);
  g.closePath(); g.fill();
};
const starPts = (r, ir = 0.44) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * ir : r; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  return p;
};

/* ------------------------------------------------------------------ paper paints */
const aged = (base = C.paper, { lines = false, stain = 0.4, seed = 1 } = {}) => (P) => {
  P.gradient(P2.shade(base, 0.07), P2.shade(base, -0.14), 0.38);
  P.felt(0.62);
  P.marks('dot', { color: P2.shade(base, -0.42), alpha: 0.2, size: 0.028, density: 0.7 });
  P.marks('hatch', { color: P2.shade(base, 0.3), alpha: 0.1, size: 0.05, angle: 0.4, density: 0.5 });
  if (lines) P.draw((g) => {
    const { box } = P;
    g.strokeStyle = P2.rgba(C.line, 0.16); g.lineWidth = 1;
    for (let y = box.y0 + 0.36; y < box.y1 - 0.1; y += 0.44) { g.beginPath(); g.moveTo(box.x0 + 0.1, y); g.lineTo(box.x1 - 0.1, y); g.stroke(); }
    g.fillStyle = P2.rgba(C.margin, 0.3); g.fillRect(box.x1 - 0.16, box.y0, 0.02, box.h);
  });
  if (stain) P.layer((g) => {
    const { box } = P, rr = box.w * 0.34;
    const gx = box.x0 + box.w * (0.28 + seed * 0.11), gy = box.y0 + box.h * 0.4;
    const gr = g.createRadialGradient(gx, gy, rr * 0.3, gx, gy, rr);
    gr.addColorStop(0, P2.rgba(C.paperD, 0)); gr.addColorStop(0.72, P2.rgba(C.paperD, 0.32 * stain)); gr.addColorStop(1, P2.rgba(C.paperD, 0));
    g.fillStyle = gr; g.beginPath(); g.ellipse(gx, gy, rr, rr * 0.82, 0, 0, 7); g.fill();
  }, C.paperD, { shadow: 0, lip: 0, shade: 0, alpha: 0.5 });
  P.innerShade(P2.shade(base, -0.55), { alpha: 0.36, blurPx: 9 });
};
const paintStone = (base = C.stone) => (P) => {
  P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.16), 0.5);
  P.felt(0.56);
  P.marks('brick', { color: P2.shade(base, -0.48), alpha: 0.46, size: 0.075, density: 1.1 });
  P.marks('dot', { color: P2.shade(base, 0.32), alpha: 0.22, size: 0.022, density: 0.5 });
  P.innerShade(P2.shade(base, -0.6), { alpha: 0.36, blurPx: 8 });
};
const paintIron = (base = C.iron) => (P) => {
  P.gradient(P2.shade(base, 0.18), P2.shade(base, -0.14), 0.5);
  P.felt(0.4);
  P.marks('scale', { color: P2.shade(base, -0.44), alpha: 0.42, size: 0.08, density: 1.4 });
  P.marks('rivet', { color: P2.shade(base, 0.3), alpha: 0.3, size: 0.05, density: 0.45 });
  P.innerShade(P2.shade(base, -0.7), { alpha: 0.34, blurPx: 7 });
};
const paintWood = (base = C.wood) => (P) => {
  P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.15), 0.5);
  P.felt(0.5);
  P.marks('panel', { color: P2.shade(base, -0.45), alpha: 0.42, size: 0.1, density: 0.9 });
  P.marks('hatch', { color: P2.shade(base, -0.3), alpha: 0.3, size: 0.05, density: 0.7 });
  P.innerShade(P2.shade(base, -0.6), { alpha: 0.34, blurPx: 7 });
};
const paintGlass = (base = C.flame) => (P) => {
  P.gradient(P2.shade(base, 0.14), P2.shade(base, -0.3), 0.4);
  P.marks('window', { color: P2.shade(base, 0.2), alpha: 0.5, size: 0.11, density: 1.2, lit: 0.85, dark: C.plum });
  P.innerShade(P2.shade(base, -0.55), { alpha: 0.34, blurPx: 8 });
};

/* ------------------------------------------------------------------ ground: the journal page */
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts }) => {
  washes([C.paperD, C.paper, C.paperD], { scales: [[26, 120, 300, 0.2], [96, 40, 110, 0.13], [520, 8, 26, 0.09]] });
  // ruled lines and the red margin
  g.save();
  g.strokeStyle = P2.rgba(C.line, 0.13); g.lineWidth = 1;
  for (let z = -56; z <= 30; z += 1.7) { g.beginPath(); g.moveTo(X(-64), Z(z)); g.lineTo(X(64), Z(z)); g.stroke(); }
  g.strokeStyle = P2.rgba(C.margin, 0.26); g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(X(-50), Z(-58)); g.lineTo(X(-50), Z(30)); g.stroke();
  // the book's centre gutter and worn leather edge
  const gut = g.createLinearGradient(X(-2.2), 0, X(2.2), 0);
  gut.addColorStop(0, P2.rgba(C.ink, 0)); gut.addColorStop(0.5, P2.rgba(C.ink, 0.34)); gut.addColorStop(1, P2.rgba(C.ink, 0));
  g.fillStyle = gut; g.fillRect(X(-2.2), Z(-58), 4.4 * ppu, 88 * ppu);
  g.strokeStyle = P2.rgba(C.ink, 0.24); g.lineWidth = 2;
  g.beginPath(); g.moveTo(X(0), Z(-58)); g.lineTo(X(0), Z(30)); g.stroke();
  g.restore();
  // handwriting: short ink scribbles in loose rows, never on the road
  for (let i = 0; i < 260; i++) {
    const z = between(-52, 26), x = between(-60, 60);
    if (Math.abs(x - roadX(z)) < 3.4) continue;
    const len = between(0.5, 2.3) * ppu;
    g.strokeStyle = P2.rgba(C.ink, between(0.1, 0.26)); g.lineWidth = between(0.8, 1.6);
    g.beginPath(); let px = X(x), py = Z(z); g.moveTo(px, py);
    for (let s = 0; s < 4; s++) { px += len / 4; py += Math.sin(s * 2.3 + i) * 1.8; g.lineTo(px, py); }
    g.stroke();
  }
  // coffee rings and blood drops
  for (const [cx, cz, rr] of [[-28, 8, 3.1], [22, -16, 2.4], [-16, -30, 2.8]]) {
    const gr = g.createRadialGradient(X(cx), Z(cz), rr * ppu * 0.62, X(cx), Z(cz), rr * ppu);
    gr.addColorStop(0, P2.rgba(C.paperD, 0)); gr.addColorStop(0.82, P2.rgba(C.paperD, 0.34)); gr.addColorStop(1, P2.rgba(C.paperD, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(X(cx), Z(cz), rr * ppu, 0, 7); g.fill();
    g.strokeStyle = P2.rgba(C.ink, 0.12); g.lineWidth = 1.4; g.beginPath(); g.arc(X(cx), Z(cz), rr * ppu * 0.8, 0, 7); g.stroke();
  }
  for (const [cx, cz, rr] of [[6, -6, 0.5], [-8, -22, 0.34], [14, 14, 0.28]]) {
    g.fillStyle = P2.rgba(C.blood, 0.3); g.beginPath(); g.ellipse(X(cx), Z(cz), rr * ppu, rr * ppu * 0.8, 0.4, 0, 7); g.fill();
  }
  // the road: a torn ribbon cutting the page from near to far — the leading line
  torn(band(roadX, () => 2.9, -42, 28), P2.rgba(C.roadEdge, 0.55), 'rgba(0,0,0,0)');
  torn(band(roadX, () => 2.35, -42, 28), C.road, 'rgba(255,246,222,0.1)');
  ribbon(roadX, 0.55, P2.rgba('#251f1a', 0.3), -42, 28, 0.32);
  // a worn centre stripe
  for (let z = -40; z < 26; z += 3.1) {
    g.fillStyle = P2.rgba('#b9a578', 0.32);
    g.fillRect(X(roadX(z)) - 0.09 * ppu, Z(z) - 0.72 * ppu, 0.18 * ppu, 1.5 * ppu);
  }
  // a pentagram sketched in the margin by the bunker chapter
  g.save();
  g.strokeStyle = P2.rgba(C.margin, 0.26); g.lineWidth = 1.4;
  const sx = -19, sz = -29, sr = 4.2, sp = starPts(sr, 0.43);
  g.beginPath(); sp.forEach(([dx, dz], i) => (i ? g.lineTo(X(sx + dx), Z(sz + dz)) : g.moveTo(X(sx + dx), Z(sz + dz)))); g.closePath(); g.stroke();
  g.restore();
  // grit and paper fibres in the drifts
  drifts((x, y) => {
    if (r() < 0.72) { g.fillStyle = P2.rgba(r() < 0.5 ? C.paperD : C.ink, 0.1); g.beginPath(); g.ellipse(x, y, 1.1, 0.7, r() * 3, 0, 7); g.fill(); }
  });
});

/* ------------------------------------------------------------------ paper photo helper */
function photo(img, { height = 2.4, rim = 0.07, glow = 0, glowColor = C.flame } = {}) {
  if (!img) return null;
  return imageCard(img, { height, paper: H.paper, rim, tooth: 0.42, contact: 0.3, back: 'kraft',
    glow: glow > 0 ? glowCanvas(img) : null, glowIntensity: glow, glowColor });
}
function tapeAt(x, z, yaw = 0, len = 1.1) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(P2.rgba(C.paperL, 0.92));
    D.rect(g, -len / 2, 0, len, 0.36, 0.04);
    g.fillStyle = ink(P2.rgba(C.paperD, 0.5), 'print');
    g.fillRect(-len / 2, 0.05, len, 0.03);
  }, { w: len, h: 0.5, name: 'tape' });
  return popup(pts, paint, { x, z, yaw, scale: 1, self: true });
}

/* ------------------------------------------------------------------ piece factories */
function grave() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stone);
    g.beginPath();
    g.moveTo(-0.66, 0); g.lineTo(-0.66, 2.15); g.quadraticCurveTo(-0.66, 3.15, 0, 3.15);
    g.quadraticCurveTo(0.66, 3.15, 0.66, 2.15); g.lineTo(0.66, 0); g.closePath(); g.fill();
    g.fillStyle = ink(C.stoneD, 'print');
    g.fillRect(-0.42, 1.9, 0.84, 0.07); g.fillRect(-0.06, 1.55, 0.12, 0.72);
    inkTextP(g, 'R.I.P', 0, 1.05, 0.26, ink(C.ink, 'print'));
    g.fillStyle = ink(C.stoneL, 'print');
    g.fillRect(-0.52, 0.16, 1.04, 0.05);
  }, { w: 1.6, h: 3.3, name: 'grave' });
  return [pts, paint];
}
function inkTextP(g, str, x, y, size, color) {
  const s = Math.abs(g.getTransform().a) || 80;   // outline and print passes use different ppu
  g.save(); g.translate(x, y); g.scale(1, -1);
  g.fillStyle = color; g.font = `600 ${size * s}px Georgia,serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 0); g.restore();
}
function glowCanvas(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function deadTree() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    const c = ink(C.wood);
    limb(g, 0, 0, -0.18, 3.3, 0.46, 0.2, c);
    limb(g, -0.18, 2.5, -1.85, 4.5, 0.2, 0.07, c);
    limb(g, -0.18, 2.9, 1.5, 4.9, 0.19, 0.06, c);
    limb(g, -0.18, 3.2, 0.35, 5.5, 0.16, 0.045, c);
    limb(g, -1.1, 3.75, -2.5, 4.25, 0.09, 0.03, c);
    limb(g, 0.95, 4.2, 2.4, 4.55, 0.08, 0.025, c);
    limb(g, 0.35, 4.9, -0.35, 6.0, 0.07, 0.02, c);
  }, { w: 5.6, h: 6.4, name: 'deadTree' });
  return [pts, paint];
}
function crossCard(h = 4.2) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.stoneL);
    D.rect(g, -0.24, 0, 0.48, h);
    D.rect(g, -0.95, h * 0.66, 1.9, 0.42);
    g.fillStyle = ink(C.stoneD, 'print');
    g.fillRect(-0.06, h * 0.12, 0.12, 0.5);
  }, { w: 2.2, h: h + 0.2, name: 'cross' });
  return [pts, paint];
}
function raven() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.crow);
    D.ell(g, -0.35, 0.28, 0.52, 0.3, -0.25);
    D.ell(g, 0.2, 0.5, 0.66, 0.26, 0.18);
    g.beginPath(); g.moveTo(-0.8, 0.34); g.lineTo(-1.45, 0.05); g.lineTo(-0.7, 0.12); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0.72, 0.58); g.lineTo(1.3, 0.42); g.lineTo(0.7, 0.4); g.closePath(); g.fill();
    D.ell(g, -0.86, 0.4, 0.24, 0.2);
    g.fillStyle = ink(C.brass, 'print'); g.beginPath(); g.moveTo(-1.05, 0.42); g.lineTo(-1.42, 0.34); g.lineTo(-1.05, 0.32); g.closePath(); g.fill();
  }, { w: 3.0, h: 1.5, name: 'raven' });
  return [pts, paint];
}
function pentagramCard(r = 1.5) {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    const p = starPts(r, 0.43);
    g.fillStyle = ink(C.brass);
    D.poly(g, p);
    g.fillStyle = ink(C.plum, 'print');
    D.poly(g, starPts(r * 0.55, 0.5));
    inkTextP(g, 'SPN', 0, 0.05, 0.16, ink(C.paper, 'print'));
  }, { w: r * 2.3, h: r * 2.3, name: 'pentagram' });
  return [pts, paint];
}
function candle() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.paperL);
    D.rect(g, -0.16, 0, 0.32, 1.1, 0.05);
    g.fillStyle = ink(C.brassD); D.rect(g, -0.24, 0, 0.48, 0.1);
    g.fillStyle = ink(C.ink, 'print'); g.fillRect(0, 1.1, 0.035, 0.16);
  }, { w: 0.7, h: 1.5, name: 'candle' });
  const paint2 = (P) => {
    paint(P);
    P.glow((g2) => { g2.fillStyle = '#fff'; g2.beginPath(); g2.ellipse(0.02, 1.36, 0.1, 0.2, 0, 0, 7); g2.fill(); });
  };
  return [pts, paint2];
}
function sacredHeart() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    const gold = ink(C.brass), red = ink(C.blood);
    // wings
    g.fillStyle = gold;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 0.3, 1.0);
      g.quadraticCurveTo(s * 1.6, 2.0, s * 2.8, 1.5);
      g.quadraticCurveTo(s * 2.0, 1.3, s * 2.5, 0.8);
      g.quadraticCurveTo(s * 1.5, 1.05, s * 0.3, 0.72); g.closePath(); g.fill();
    }
    // heart
    g.fillStyle = red;
    g.beginPath(); g.moveTo(0, 0.1); g.bezierCurveTo(-0.95, 1.0, -0.72, 2.05, 0, 2.55);
    g.bezierCurveTo(0.72, 2.05, 0.95, 1.0, 0, 0.1); g.closePath(); g.fill();
    // flame + cross print
    g.fillStyle = ink(C.brass, 'print');
    g.beginPath(); g.moveTo(0, 2.5); g.quadraticCurveTo(-0.3, 2.95, 0, 3.35); g.quadraticCurveTo(0.3, 2.95, 0, 2.5); g.fill();
    g.fillRect(-0.12, 2.2, 0.24, 0.95); g.fillRect(-0.45, 2.55, 0.9, 0.2);
  }, { w: 6.0, h: 3.6, name: 'sacredHeart' });
  const paint2 = (P) => { paint(P); P.glow((g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 1.7, 0.32, 0.42, 0, 0, 7); g.fill(); }); };
  return [pts, paint2];
}
function colt() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.iron);
    D.rect(g, -1.15, 0.18, 2.3, 0.18, 0.05);
    D.rect(g, 0.62, 0.05, 0.34, 0.5);
    D.rect(g, -0.72, 0.3, 0.3, 0.2);
    g.beginPath(); g.arc(-0.35, 0.32, 0.34, 0, 7); g.fill();
    g.fillStyle = ink(C.wood);
    g.beginPath(); g.moveTo(-0.55, 0); g.lineTo(-1.15, -0.55); g.lineTo(-1.4, -0.42); g.lineTo(-0.85, 0.2); g.closePath(); g.fill();
    g.fillStyle = ink(C.brass, 'print'); g.beginPath(); g.arc(-0.35, 0.32, 0.12, 0, 7); g.fill();
  }, { w: 3.2, h: 1.3, name: 'colt' });
  return [pts, paint];
}
function weaponRack() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.wood);
    D.rect(g, -2.4, 0, 4.8, 2.6, 0.08);
    g.fillStyle = ink(C.iron);
    for (const x of [-1.7, -0.55, 0.6, 1.75]) {
      D.rect(g, x - 0.06, 0.35, 0.12, 1.9);
      D.rect(g, x - 0.22, 1.7, 0.44, 0.12);
      g.beginPath(); g.moveTo(x - 0.1, 2.25); g.lineTo(x + 0.1, 2.25); g.lineTo(x + 0.06, 2.55); g.lineTo(x - 0.06, 2.55); g.closePath(); g.fill();
    }
    g.fillStyle = ink(C.brassD, 'print');
    for (const x of [-1.7, -0.55, 0.6, 1.75]) g.fillRect(x - 0.2, 0.62, 0.4, 0.05);
  }, { w: 5.2, h: 2.9, name: 'weaponRack' });
  return [pts, paint];
}
function impala() {
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    // body — one connected silhouette (the wheels overlap it)
    g.fillStyle = ink(C.iron);
    g.beginPath();
    g.moveTo(-3.25, 0.52); g.lineTo(-3.1, 1.12); g.lineTo(-1.95, 1.34);
    g.lineTo(-1.28, 2.28); g.lineTo(1.32, 2.28); g.lineTo(2.12, 1.32);
    g.lineTo(3.18, 1.1); g.lineTo(3.3, 0.52); g.closePath(); g.fill();
    // wheels (overlap the body so the cut stays one piece)
    g.fillStyle = ink('#0a0b0d');
    D.ell(g, -2.05, 0.5, 0.64, 0.64); D.ell(g, 2.05, 0.5, 0.64, 0.64);
    // chrome and glass print
    g.fillStyle = ink('#3c4a5a', 'print');
    g.beginPath(); g.moveTo(-1.08, 2.14); g.lineTo(-0.52, 1.44); g.lineTo(0.36, 1.44); g.lineTo(0.36, 2.14); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0.52, 2.14); g.lineTo(0.52, 1.44); g.lineTo(1.2, 1.44); g.lineTo(1.72, 2.14); g.closePath(); g.fill();
    g.fillStyle = ink(C.chrome, 'print');
    g.fillRect(-3.22, 0.66, 0.1, 0.3); g.fillRect(3.12, 0.66, 0.1, 0.3);
    g.fillRect(-3.18, 0.92, 6.3, 0.05);
    g.fillStyle = ink(C.brass, 'print'); D.ell(g, -2.05, 0.5, 0.22, 0.22); D.ell(g, 2.05, 0.5, 0.22, 0.22);
  }, { w: 7.4, h: 2.7, name: 'impala' });
  const paint2 = (P) => {
    paint(P);
    P.glow((g) => { g.fillStyle = '#fff'; D.ell(g, 3.04, 0.98, 0.2, 0.14); D.ell(g, 3.24, 0.98, 0.1, 0.12); });
  };
  return [pts, paint2];
}
function chapelNode() {
  const g = new H.THREE.Group();
  const w = 8.5, d = 11, wallH = 5.0, roofH = 3.6;
  const nave = boxFold({
    w, d, wallH, roofH, paper: H.paper, seed: 911, print: H.cardOpts(15, -11),
    paints: {
      front: (P) => {
        paintStone(C.stone)(P);
        P.layer((gg) => {
          gg.fillStyle = C.iron;
          gg.beginPath(); gg.moveTo(P.box.x0 + P.box.w * 0.38, P.box.y0);
          gg.lineTo(P.box.x0 + P.box.w * 0.38, P.box.y0 + wallH * 0.52);
          gg.quadraticCurveTo(P.box.x0 + P.box.w * 0.5, P.box.y0 + wallH * 0.78, P.box.x0 + P.box.w * 0.62, P.box.y0 + wallH * 0.52);
          gg.lineTo(P.box.x0 + P.box.w * 0.62, P.box.y0); gg.closePath(); gg.fill();
        }, C.iron, { lip: 0.8 });
        // rose window
        P.layer((gg) => { gg.fillStyle = C.flame; gg.beginPath(); gg.arc(P.box.x0 + P.box.w * 0.5, wallH * 0.62, 1.05, 0, 7); gg.fill(); }, C.flame, { lip: 0.6 });
        P.draw((gg) => { gg.fillStyle = C.plum; const cx = P.box.x0 + P.box.w * 0.5, cy = wallH * 0.62; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; gg.fillRect(cx - 0.05, cy - 1.05, 0.1, 2.1), gg.fillRect(cx - 1.05, cy - 0.05, 2.1, 0.1); } });
        P.glow((gg) => { gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(P.box.x0 + P.box.w * 0.5, wallH * 0.62, 1.05, 0, 7); gg.fill(); });
        inkText(P, 'PAX', P.box.x0 + P.box.w * 0.5, wallH * 0.3, 0.34, C.brass);
      },
      gable: (P) => {
        paintStone(C.stoneD)(P);
        const tri = [[P.box.x0, wallH], [P.box.x1, wallH], [P.box.x0 + P.box.w * 0.5, wallH + roofH]];
        P.layer((gg) => { gg.beginPath(); tri.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fillStyle = C.plum; gg.fill(); }, C.plum, { lip: 0.7 });
      },
      roof: (P) => {
        P.gradient(P2.shade(C.plum, 0.14), P2.shade(C.plum, -0.16), 0.5);
        P.felt(0.5); P.marks('scale', { color: P2.shade(C.plum, -0.4), alpha: 0.45, size: 0.085, density: 1.4 });
        P.innerShade('#120c18', { alpha: 0.38, blurPx: 8 });
      },
    },
  });
  g.add(nave);
  const tw = 4.0, towerH = 9.5, spireH = 8.5;
  const tower = prismFold([[0, 0], [tw, 0], [tw, tw], [0, tw]], {
    h: towerH, roof: 'pyramid', roofH: spireH, paper: H.paper, seed: 913, center: true, print: H.cardOpts(12, -15),
    paints: {
      wall: (P) => {
        paintStone(C.stoneD)(P);
        P.layer((gg) => { gg.fillStyle = C.flame; gg.beginPath(); gg.arc(P.box.x0 + P.box.w * 0.5, towerH * 0.62, 0.55, 0, 7); gg.fill(); }, C.flame, { lip: 0.5 });
        P.glow((gg) => { gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(P.box.x0 + P.box.w * 0.5, towerH * 0.62, 0.55, 0, 7); gg.fill(); });
      },
      roof: (P) => { P.gradient(P2.shade(C.plum, 0.16), P2.shade(C.plum, -0.18), 0.5); P.innerShade('#120c18', { alpha: 0.38, blurPx: 8 }); },
    },
  });
  tower.position.set(-2.2, 0, -1.5); g.add(tower);
  // the cross above the spire
  const [cpts, cpaint] = crossCard(2.0);
  const cross = makeCard(cpts, { ...H.cardOpts(12, -15, 1, null, 1), paint: cpaint, folds: [] });
  cross.scale.setScalar(0.7); cross.position.set(-2.2 + tw / 2, towerH + spireH * 0.82, -1.5 + tw / 2);
  g.add(cross);
  return g;
}
function bunkerNode() {
  const g = new H.THREE.Group();
  const w = 9, d = 7, wallH = 3.6;
  const body = boxFold({
    w, d, wallH, roofH: 0.5, paper: H.paper, seed: 931, print: H.cardOpts(-13, -25),
    paints: {
      front: (P) => {
        paintStone(C.stoneD)(P);
        P.layer((gg) => { gg.fillStyle = C.iron; D.rect(gg, P.box.x0 + P.box.w * 0.3, P.box.y0, P.box.w * 0.4, wallH * 0.86, 0.06); }, C.iron, { lip: 0.8 });
        P.marks('rivet', { color: C.brassD, alpha: 0.35, size: 0.05, density: 0.5, light: C.brass });
        inkText(P, 'BUNKER  ·  1967', P.box.x0 + P.box.w * 0.5, wallH * 0.34, 0.3, C.brass);
      },
      gable: (P) => paintStone(C.stoneD)(P),
      roof: (P) => { P.gradient(P2.shade(C.stoneD, 0.1), P2.shade(C.stoneD, -0.16), 0.5); P.felt(0.5); P.innerShade('#241d18', { alpha: 0.34, blurPx: 8 }); },
    },
  });
  g.add(body);
  return g;
}

/* ------------------------------------------------------------------ image preload */
const IMG_SRC = {
  duoTop: './assets/faces/dean_sam_top.png',
  dean: './assets/faces/dean_close.png',
  sam: './assets/faces/sam_phone.png',
  standing: './assets/faces/duo_standing.png',
  seated: './assets/faces/duo_seated.png',
  logo: './assets/logo/supernatural-wordmark.png',
  carFront: './assets/impala_front.png',
  carFog: './assets/impala_fog.png',
};
const IMG = {};
let imgLeft = Object.keys(IMG_SRC).length;
for (const [k, src] of Object.entries(IMG_SRC)) {
  const im = new Image();
  im.onload = im.onerror = () => { IMG[k] = im.naturalWidth ? im : null; if (--imgLeft === 0) boot(); };
  im.src = src;
}

/* ------------------------------------------------------------------ world */
const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
let carH = null, ravenH = null;
const candleHs = [];

function buildWorld() {
  rnd = P2.rng(1983);
  // ---- CHAPTER 1 · the night road and the Impala
  carH = popup(...impala(), { x: roadX(12), z: 12, yaw: -0.16, scale: 1.05, effects: 1, solid: 2 });
  mark(roadX(12), 12, 2.4);
  // the headlights throw a warm pool on the page as the car passes
  H.lamp(roadX(12), 1.3, 11, 0.9, 16);
  // silhouettes of the two brothers beside the road
  for (const [dx, dz, h] of [[-3.4, 9.5, 2.5], [-2.2, 9.9, 2.25]]) {
    const [pts, paint] = P2.drawnPiece((g2, ink) => {
      g2.fillStyle = ink(C.iron);
      D.ell(g2, 0, h * 0.86, 0.3, 0.34);
      D.rect(g2, -0.36, h * 0.42, 0.72, h * 0.5, 0.16);
      limb(g2, -0.22, h * 0.5, -0.34, h * 0.12, 0.16, 0.1, ink(C.iron));
      limb(g2, 0.22, h * 0.5, 0.34, h * 0.12, 0.16, 0.1, ink(C.iron));
    }, { w: 1.4, h: h + 0.2, name: 'hunter' });
    popup(pts, paint, { x: roadX(9.5) + dx, z: dz, yaw: 0.3, scale: 1 });
  }
  { const x = roadX(4) - 3.4, z = 4; popup(...crossCard(2.6), { x, z, yaw: -0.2, scale: 1 }); mark(x, z, 1); }
  { const x = roadX(2) + 3.2, z = 2; popup(...P2.drawnPiece((g2, ink) => {
      g2.fillStyle = ink(C.wood); D.rect(g2, -0.08, 0, 0.16, 2.6);
      g2.fillStyle = ink(C.paperD); D.rect(g2, -1.0, 1.7, 2.0, 0.72, 0.05);
      inkTextP(g2, 'NO SIGNAL', 0, 2.02, 0.16, ink(C.ink, 'print'));
    }, { w: 2.2, h: 2.7 }), { x, z, yaw: 0.25, scale: 1 }); }

  // ---- CHAPTER 2 · the graveyard
  for (const [x, z, s, yaw] of [[-17, 3, 1.35, 0.1], [-20, -1, 1.15, -0.2], [-13.5, -2, 1.25, 0.3], [-23, -5, 1.1, 0.05], [-10.5, 2.5, 1.15, -0.3]]) {
    popup(...grave(), { x, z, yaw, scale: s }); mark(x, z, 1.1 * s);
  }
  { const x = -16.5, z = -6.5; popup(...crossCard(3.6), { x, z, yaw: 0.08, scale: 1.05 }); mark(x, z, 1.2); }
  for (const [x, z, s] of [[-25, 0, 1.15], [-9.5, -6, 0.95], [-28, -9, 1.25]]) {
    popup(...deadTree(), { x, z, cross: true, scale: s, sway: 0.28 }); mark(x, z, 3);
  }
  // a cold torch pool on the grave, lit through the mood system
  H.lamp(-16, 2.2, -1.5, 0.55, 11);
  // the raven arrives later
  ravenH = popup(...raven(), { x: -21, z: -7.5, cross: 'half', yaw: -0.2, scale: 1.25, effects: 1 });
  ravenH.group.visible = false;

  // ---- CHAPTER 3 · the chapel
  { const node = chapelNode(); const h = popup(null, null, { node, height: 18, x: 15, z: -11, yaw: 0.14, solid: 7, effects: 1 }); H.glowing(h.group); mark(15, -11, 10); }
  { const [pts, paint] = sacredHeart(); const h = popup(pts, paint, { x: 15, z: -5.5, yaw: 0.12, scale: 1.15, effects: 1 }); H.glowing(h.group); }
  for (const [x, z, s] of [[10.4, -6.6, 1], [19.6, -6.6, 1], [12, -4.6, 0.9], [18, -4.6, 0.9]]) {
    const c = popup(...candle(), { x, z, scale: s, effects: 1 }); candleHs.push(c); H.lamp(x, 1.5 * s, z, 0.3, 5);
  }
  { const p = photo(IMG.standing, { height: 2.0 }); if (p) { const h = popup(null, null, { node: p, height: 2.0, x: 20.5, z: -4.2, yaw: -0.3, effects: 1 }); tapeAt(20.0, -4.0, 0.1, 0.7); } }
  for (const [x, z, s] of [[8, -13, 1.0], [22, -13, 1.05], [6, -8, 0.85]]) popup(...deadTree(), { x, z, cross: true, scale: s, sway: 0.22 });

  // ---- CHAPTER 4 · the bunker and the case files
  { const node = bunkerNode(); const h = popup(null, null, { node, height: 5, x: -13, z: -26, yaw: -0.12, solid: 6, effects: 1 }); mark(-13, -26, 8); }
  { const [pts, paint] = pentagramCard(1.7); const h = popup(pts, paint, { x: -13, z: -21.5, yaw: -0.12, scale: 1.1, effects: 1 }); H.glowing(h.group); }
  popup(...weaponRack(), { x: -18.5, z: -24, yaw: 0.12, scale: 1.15, effects: 1 });
  popup(...colt(), { x: -8.5, z: -22, yaw: -0.2, scale: 1.3, self: true, effects: 1 });
  // pinned photos: close-ups, the two of them, and a fogged car
  const pins = [
    ['duoTop', -7.0, -27.5, -0.25, 2.3],
    ['dean', -4.0, -26.0, 0.18, 1.8],
    ['sam', -4.0, -29.5, -0.12, 1.7],
    ['carFog', -8.0, -31.5, 0.14, 2.0],
  ];
  for (const [key, x, z, yaw, ht] of pins) {
    const p = photo(IMG[key], { height: ht });
    if (p) { popup(null, null, { node: p, height: ht, x, z, yaw, effects: 1 }); tapeAt(x, z + ht * 0.35, yaw, 0.7); }
  }
  { const p = photo(IMG.logo, { height: 0.32, glow: 0.5 }); if (p) popup(null, null, { node: p, height: 0.32, x: -3.0, z: -23.0, yaw: 0.05, effects: 1 }); }
  for (const [x, z, s] of [[-23, -30, 1.0], [-4, -34, 0.9]]) popup(...deadTree(), { x, z, cross: true, scale: s, sway: 0.18 });

  // ---- CHAPTER 5 · the wordmark in the dark
  { const p = photo(IMG.logo, { height: 0.9, rim: 0.1, glow: 1.5, glowColor: C.flame });
    if (p) { const h = popup(null, null, { node: p, height: 0.9, x: 6, z: -40, yaw: 0.02, effects: 1 }); H.glowing(h.group); } }
  { const [pts, paint] = pentagramCard(2.3); const h = popup(pts, paint, { x: 6, z: -45, yaw: 0.02, scale: 1.1, effects: 1 }); H.glowing(h.group); }
  for (const [x, z, s] of [[-2, -44, 1.1], [14, -44, 1.1], [-10, -48, 0.95], [22, -48, 0.95]]) popup(...deadTree(), { x, z, cross: true, scale: s, sway: 0.2 });

  // ---- fill: sparse dead trees and stones at the visible edges, nothing cloned in rows
  rnd = P2.rng(4477);
  for (let z = -34; z <= 18; z += 7.5) {
    for (const sd of [-1, 1]) {
      const x = roadX(z) + sd * between(9, 17);
      if (keepOut.some(([kx, kz, r2]) => Math.hypot(x - kx, z - kz) < r2)) continue;
      if (rnd() < 0.42) popup(...deadTree(), { x, z, cross: true, scale: between(0.8, 1.2), sway: 0.2 });
      else popup(...grave(), { x, z, yaw: between(-0.4, 0.4), scale: between(1.0, 1.35) });
      mark(x, z, 2.8);
    }
  }
  // near-edge silhouettes close the frame and sell the miniature scale
  for (const [x, z, s] of [[-30, 15, 1.4], [30, 16, 1.4], [-38, 6, 1.3], [38, 8, 1.3]]) {
    if (!keepOut.some(([kx, kz, r2]) => Math.hypot(x - kx, z - kz) < r2)) popup(...deadTree(), { x, z, cross: true, scale: s, sway: 0.16 });
  }
}

/* ------------------------------------------------------------------ the film */
const CHAPTERS = [
  { name: '夜路', en: 'I · THE ROAD', t: 0, cap: '这条路，<b>从来没有尽头。</b>', cam: { yaw: -1.28, pitch: 38, dist: 52, tx: 0, ty: 1.8, tz: 11 } },
  { name: '墓园', en: 'II · THE GRAVEYARD', t: 13, cap: '有些门，<b>不该被打开。</b>', cam: { yaw: -0.92, pitch: 39, dist: 50, tx: -16, ty: 1.6, tz: -2 } },
  { name: '教堂', en: 'III · THE CHAPEL', t: 27, cap: '上帝或许沉默，<b>但祂从未离开。</b>', cam: { yaw: 0.96, pitch: 38, dist: 52, tx: 15, ty: 2.0, tz: -10 } },
  { name: '地堡', en: 'IV · THE BUNKER', t: 41, cap: '知识，就是<b>武器。</b>', cam: { yaw: -0.9, pitch: 39, dist: 50, tx: -12, ty: 1.8, tz: -26 } },
  { name: '终章', en: 'V · THE END', t: 55, cap: '家人。<b>永远别忘记。</b>', cam: { yaw: 0.08, pitch: 36, dist: 44, tx: 6, ty: 1.7, tz: -40 } },
];
const CAM = [
  { t: 0, ...CHAPTERS[0].cam },
  ...CHAPTERS.slice(1).map((c) => ({ t: c.t, ...c.cam })),
  { t: 68, yaw: 0, pitch: 44, dist: 88, tx: 0, ty: 1.5, tz: -14 },
];
const subEl = document.getElementById('sub');
const titleEl = document.getElementById('title');
const setCaption = (html) => { if (!subEl) return; if (!html) { subEl.classList.remove('on'); return; } subEl.innerHTML = html; subEl.classList.add('on'); };
const chapterCaption = (c) => `<div style="font-size:.56em;letter-spacing:.42em;color:#c9a24a;margin-bottom:8px">${c.en}</div>${c.cap}`;

function sampleCam(time) {
  const k = CAM;
  if (time <= k[0].t) return { ...k[0] };
  if (time >= k[k.length - 1].t) return { ...k[k.length - 1] };
  let i = 0; while (i < k.length - 2 && time > k[i + 1].t) i++;
  const a = k[i], b = k[i + 1], u = (time - a.t) / (b.t - a.t), e = u * u * (3 - 2 * u);
  const L = (p, q) => p + (q - p) * e;
  return { yaw: L(a.yaw, b.yaw), pitch: L(a.pitch, b.pitch), dist: L(a.dist, b.dist), tx: L(a.tx, b.tx), ty: L(a.ty, b.ty), tz: L(a.tz, b.tz) };
}

const camState = { yaw: CAM[0].yaw, pitch: CAM[0].pitch, dist: CAM[0].dist, tx: CAM[0].tx, ty: CAM[0].ty, tz: CAM[0].tz };
let manual = false;
const pageTurnEl = document.getElementById('page-turn');
const sheetEl = pageTurnEl?.querySelector('.sheet');
function pageFlip() {
  if (!sheetEl) return;
  sheetEl.getAnimations().forEach((a) => a.cancel());
  sheetEl.animate([
    { transform: 'rotateY(0deg)', opacity: 1 },
    { transform: 'rotateY(-46deg)', opacity: 1, offset: 0.28 },
    { transform: 'rotateY(-104deg)', opacity: 0.9, offset: 0.7 },
    { transform: 'rotateY(-130deg)', opacity: 0 },
  ], { duration: 1150, easing: 'cubic-bezier(.55,.02,.28,1)' });
}
const revealRaven = () => { if (ravenH) { ravenH.group.visible = true; ravenH.spring.reset(1); } };

function buildFilm() {
  H.cue(0.15, () => setCaption(''));
  H.cue(1.1, () => titleEl?.classList.add('on'));
  H.cue(4.4, () => titleEl?.classList.remove('on'));
  CHAPTERS.forEach((c, i) => {
    H.cue(c.t, () => { setCaption(chapterCaption(c)); if (i > 0) pageFlip(); });
  });
  H.cue(13.5, revealRaven);
  // the light sinks from amber to moonlit night, then the final pull-back
  H.cue(12, () => H.mixMood('ember', 'night', 0.25));
  H.cue(26, () => H.mixMood('ember', 'night', 0.42));
  H.cue(40, () => H.mixMood('ember', 'night', 0.58));
  H.cue(54, () => H.mixMood('ember', 'night', 0.82));
  H.cue(64, () => H.mixMood('night'));
  H.cue(66, () => setCaption(''));
  H.onStep((time) => {
    // the Impala drives from the near edge into the dark, then the loop rests
    if (carH) {
      const p = Math.min(1, Math.max(0, (time - 1.5) / 17));
      const e = p * p * (3 - 2 * p);
      carH.group.position.z = 12 - e * 15;
      carH.group.position.x = roadX(carH.group.position.z);
      carH.group.rotation.y = -0.16 + Math.sin(time * 0.4) * 0.015;
    }
    // candles breathe
    for (let i = 0; i < candleHs.length; i++) candleHs[i].sway = Math.sin(time * 2.3 + i * 1.7) * 0.035;
    if (!manual) {
      const k = sampleCam(time);
      camState.yaw = k.yaw; camState.pitch = k.pitch; camState.dist = k.dist;
      camState.tx = k.tx; camState.ty = k.ty; camState.tz = k.tz;
    }
  });
  H.onRestart(() => {
    manual = false;
    if (carH) { carH.group.position.set(roadX(12), 0, 12); carH.group.rotation.y = -0.16; }
    if (ravenH) ravenH.group.visible = false;
    H.mixMood('ember');
    const k = CAM[0];
    camState.yaw = k.yaw; camState.pitch = k.pitch; camState.dist = k.dist;
    camState.tx = k.tx; camState.ty = k.ty; camState.tz = k.tz;
    setCaption(''); titleEl?.classList.remove('on');
  });
}

/* ------------------------------------------------------------------ camera controller */
H.setCameraController((time, dt, ctx) => {
  const s = camState;
  const yaw = s.yaw * Math.PI / 180, pit = s.pitch * Math.PI / 180;
  ctx.target.set(s.tx, s.ty, s.tz);
  ctx.camera.position.set(
    s.tx + Math.sin(yaw) * Math.cos(pit) * s.dist,
    s.ty + Math.sin(pit) * s.dist,
    s.tz + Math.cos(yaw) * Math.cos(pit) * s.dist);
  ctx.camera.lookAt(ctx.target);
  if (ctx.shadowAt.distanceTo(ctx.target) > 2.5) { ctx.shadowAt.copy(ctx.target); ctx.fitShadow(ctx.lights, ctx.shadowAt); }
});

/* ------------------------------------------------------------------ ui + input */
function setupUI() {
  const btnFold = document.getElementById('btn-fold');
  const btnReplay = document.getElementById('btn-replay');
  const btnNight = document.getElementById('btn-sound');
  const hint = document.getElementById('hint2');
  let folded = false, nightOn = false;
  const toggleFold = () => {
    folded = !folded; H.setOpen(!folded);
    if (btnFold) btnFold.textContent = folded ? '展 开' : '合 上';
  };
  btnFold?.addEventListener('click', (e) => { e.stopPropagation(); toggleFold(); });
  btnReplay?.addEventListener('click', (e) => {
    e.stopPropagation(); folded = false; if (btnFold) btnFold.textContent = '合 上';
    window.__papercraft?.restart();
  });
  btnNight?.addEventListener('click', (e) => {
    e.stopPropagation(); nightOn = !nightOn;
    H.mixMood(nightOn ? 'night' : 'ember');
    if (btnNight) btnNight.textContent = nightOn ? '天 亮' : '入 夜';
  });
  // chapter navigation
  const nav = document.getElementById('chapters');
  if (nav) {
    CHAPTERS.forEach((c, i) => {
      const el = document.createElement('div');
      el.className = 'ch'; el.innerHTML = `<span class="num">0${i + 1}</span><span class="dot"></span><span class="nm">${c.name}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        manual = true;
        Object.assign(camState, c.cam);
        setCaption(chapterCaption(c)); pageFlip();
        hint?.classList.add('dim');
        nav.querySelectorAll('.ch').forEach((n) => n.classList.remove('on'));
        el.classList.add('on');
      });
      nav.appendChild(el);
      if (i === 0) el.classList.add('on');
    });
  }
  let ptr = null, lastX = 0, lastY = 0;
  const canvas = H.renderer.domElement;
  canvas.addEventListener('pointerdown', (e) => { ptr = { moved: 0 }; lastX = e.clientX; lastY = e.clientY; });
  addEventListener('pointermove', (e) => {
    if (!ptr) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    ptr.moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.moved > 5) {
      manual = true; hint?.classList.add('dim');
      camState.yaw = Math.max(-28, Math.min(28, camState.yaw - dx * 0.14));
      camState.pitch = Math.max(36, Math.min(56, camState.pitch + dy * 0.1));
    }
  });
  addEventListener('pointerup', () => { if (ptr && ptr.moved < 6) toggleFold(); ptr = null; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); manual = true; hint?.classList.add('dim');
    camState.dist = Math.max(34, Math.min(105, camState.dist + e.deltaY * 0.03));
  }, { passive: false });
}

/* ------------------------------------------------------------------ life */
function setupLife() {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 519, wind: [0.7, 0.4] });
  life.fallers({ count: 34, cut: 'leaf', colors: [C.paperD, C.blood, C.brass], size: [0.16, 0.26], land: 9 });
  life.flock({ size: 3, height: 3.2, colors: ['#14161b', '#20232a'] });
  life.setNight(0.5);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
  H.cue(14, () => life.setNight(0.8));
  H.cue(54, () => life.setNight(1));
}

/* ------------------------------------------------------------------ boot */
function boot() {
  if (!flags.TEST) {
    buildWorld();
    buildFilm();
    setupLife();
    setupUI();
  } else {
    popup(...impala(), { x: 0, z: 2, scale: 1.2, effects: 1 });
    popup(...grave(), { x: -4, z: -1, scale: 1.2 });
    const [pts, paint] = sacredHeart(); popup(pts, paint, { x: 4, z: -1, scale: 1 });
  }
  H.start();
  document.getElementById('load')?.classList.add('off');
}
if (imgLeft === 0) boot();
