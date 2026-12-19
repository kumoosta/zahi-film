// Zahi Film · Ramadan Lanterns (فوانيس رمضان)
// A paper-cut lightbox at night: an Islamic skyline in layers, a gold crescent, hanging lanterns that light on the
// spoken word, gold calligraphy cut from paper, and a mashrabiya frame in front. Driven entirely by film.json.
import * as THREE from 'three';
import { sheet as paperSheet, skyPanel, text, paint, tex, GRAIN } from '/core/paper/paper.js';
import { stage, aim } from '/core/paper/stage.js';
import { seg, ss, eo, eio, back, track, mulberry, TAU } from '/core/paper/lib.js';
import { profile, phrase, stretch, follow, readTime, DEFAULT_INTENT } from '/core/motion.js';

// look: 'clean' (default) = crisp paper, no halo, no bloom, soft backlight · 'glow' = the original glowing lightbox
let CLEAN = true;
const sheet = o => paperSheet(CLEAN ? { ...o, glow: Math.min(o.glow || 0, .85), trans: (o.trans ?? .25) * .35 } : o);

const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
const tint = (m, hex, k = 1) => m.material.color.set(hex).multiplyScalar(k / BASE);
const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
const isLatin = s => /^[\x20-\x7E]+$/.test(s);

export const PALETTES = {
  night: { sky: ['#030712', '#0b1d3a', '#15345a'], far: '#2b4f7e', mid: '#173058', near: '#0d1d3a', front: '#060c1c', gold: '#f0c463', light: '#ffc97a', panes: ['#ffb347', '#5fd38d', '#ff6b6b', '#7fb2ff'] },
  royal: { sky: ['#010302', '#04120d', '#0b2a1f'], far: '#1e4a3b', mid: '#0e2b21', near: '#071812', front: '#020705', gold: '#e9c46a', light: '#ffd58a', panes: ['#ffcf6e', '#6fe3b0', '#fff1c9', '#ffb347'] },
  dusk: { sky: ['#140a24', '#3a1d4a', '#7a3d5c'], far: '#6a3d6e', mid: '#3e2250', near: '#22132f', front: '#0f0818', gold: '#f3c46d', light: '#ffcf86', panes: ['#ffb347', '#ffd36b', '#ff7a59', '#9fe0c0'] },
};


// —— v0.3: pictures that break out, galleries, a phone, an odometer ——
// remove a plain background (white/grey studio shot) right in the browser: flood from the edges, soft edge, trimmed
export function autoCutout(img, tol = 40) {
  const k = Math.min(1, 900 / Math.max(img.width, img.height)), W = Math.round(img.width * k), H = Math.round(img.height * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H), p = d.data;
  let br = 0, bg = 0, bb = 0, n = 0;
  for (let i = 0; i < W; i++) for (const j of [0, H - 1]) { const o = (j * W + i) * 4; br += p[o]; bg += p[o + 1]; bb += p[o + 2]; n++; }
  for (let j = 0; j < H; j++) for (const i of [0, W - 1]) { const o = (j * W + i) * 4; br += p[o]; bg += p[o + 1]; bb += p[o + 2]; n++; }
  br /= n; bg /= n; bb /= n;
  const bl = (br + bg + bb) / 3;
  const dist = o => {   // plain colour distance; a soft shadow (same tint as the backdrop, only darker) counts as backdrop
    const r = p[o], g = p[o + 1], b2 = p[o + 2], l = (r + g + b2) / 3;
    const cd = Math.hypot(r - l - (br - bl), g - l - (bg - bl), b2 - l - (bb - bl));
    if (l < bl && l > bl * .45 && cd < tol * .3) return cd;
    return Math.hypot(r - br, g - bg, b2 - bb);
  };
  const seen = new Uint8Array(W * H), q = [];
  const push = (i, j) => { const id = j * W + i; if (seen[id]) return; if (dist(id * 4) < tol * 1.5) { seen[id] = 1; q.push(id); } };
  for (let i = 0; i < W; i++) { push(i, 0); push(i, H - 1); } for (let j = 0; j < H; j++) { push(0, j); push(W - 1, j); }
  while (q.length) { const id = q.pop(), i = id % W, j = (id / W) | 0; if (i > 0) push(i - 1, j); if (i < W - 1) push(i + 1, j); if (j > 0) push(i, j - 1); if (j < H - 1) push(i, j + 1); }
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let id = 0; id < W * H; id++) {
    if (seen[id]) { const dd = dist(id * 4); p[id * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (dd - tol) / (tol * .5)))); }
    if (p[id * 4 + 3] > 20) { const i = id % W, j = (id / W) | 0; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  }
  x.putImageData(d, 0, 0);
  const o = document.createElement('canvas'); o.width = Math.max(1, x1 - x0 + 1); o.height = Math.max(1, y1 - y0 + 1);
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}
function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.arcTo(a + w, b, a + w, b + r, r); x.lineTo(a + w, b + h - r); x.arcTo(a + w, b + h, a + w - r, b + h, r); x.lineTo(a + r, b + h); x.arcTo(a, b + h, a, b + h - r, r); x.lineTo(a, b + r); x.arcTo(a, b, a + r, b, r); x.closePath(); }
function words(x, str, font, size, fill, px, py, align = 'right') {   // a line of text in paper units, y up
  x.save(); x.scale(.001, -.001); x.font = font.replace('$', size * 1000 + 'px'); x.textAlign = align; x.textBaseline = 'middle';
  x.direction = isLatin(str) ? 'ltr' : 'rtl'; x.fillStyle = fill; x.fillText(str, px * 1000, -py * 1000); x.restore();
}
function fitSize(str, font, size, maxW) { const w = measure(str, font, size); return w > maxW ? size * maxW / w : size; }
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

// —— shapes ——
function skyline(x, R, o) {
  const { x0, x1, base, hmin, hmax } = o;
  x.beginPath(); x.rect(x0, base - .3, x1 - x0, .3); x.fill();
  let px = x0;
  while (px < x1) {
    const w = .03 + R() * .05, h = hmin + R() * (hmax - hmin), kind = R();
    x.beginPath(); x.rect(px, base - .01, w, h); x.fill();
    if (kind < .35) {   // dome
      x.beginPath(); x.ellipse(px + w / 2, base + h, w * .42, w * .5, 0, 0, Math.PI); x.fill();
      x.fillRect(px + w / 2 - .0008, base + h + w * .5, .0016, .012);
    } else if (kind < .55) {   // minaret
      const mx = px + w * .7, mw = .008;
      x.fillRect(mx - mw / 2, base + h, mw, .08 + R() * .05);
      const top = base + h + .09 + R() * .04;
      x.beginPath(); x.moveTo(mx - mw, top - .03); x.lineTo(mx + mw, top - .03); x.lineTo(mx + mw * .6, top - .026); x.lineTo(mx - mw * .6, top - .026); x.fill();
      x.beginPath(); x.moveTo(mx - mw / 2, top); x.lineTo(mx, top + .02); x.lineTo(mx + mw / 2, top); x.fill();
    } else {   // flat roof with arches cut
      cut(x, () => { for (let a = 0; a < Math.floor(w / .014); a++) { const ax = px + .006 + a * .014; x.beginPath(); x.moveTo(ax, base); x.lineTo(ax, base + h * .35); x.arc(ax + .004, base + h * .35, .004, Math.PI, 0, true); x.lineTo(ax + .008, base); x.fill(); } });
    }
    px += w + .002;
  }
}
function crescentCanvas(r, col) {
  return paint(r * 2.4, r * 2.4, x => {
    x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(r * .42, r * .18, r * .86, 0, TAU); x.fill();
  }, 3000 / r * .1);
}
function star8(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + Math.PI / 8, rr = i % 2 ? r * .55 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill();
}
function lanternPath(x, s) {   // fanous: ring, finial, onion dome, band, hexagonal body, tapered base; centred on 0, top at +.07*s
  const P = (px, py) => [px * s, py * s];
  x.beginPath();
  x.moveTo(...P(-.0025, .07)); x.lineTo(...P(.0025, .07)); x.lineTo(...P(.0012, .061));
  x.bezierCurveTo(...P(.004, .055), ...P(.019, .046), ...P(.017, .033));   // onion dome, right
  x.lineTo(...P(.019, .03)); x.lineTo(...P(.019, .026)); x.lineTo(...P(.016, .026));
  x.lineTo(...P(.019, -.016)); x.lineTo(...P(.021, -.019)); x.lineTo(...P(.012, -.027));
  x.lineTo(...P(.005, -.029)); x.lineTo(...P(0, -.04));
  x.lineTo(...P(-.005, -.029)); x.lineTo(...P(-.012, -.027)); x.lineTo(...P(-.021, -.019)); x.lineTo(...P(-.019, -.016));
  x.lineTo(...P(-.016, .026)); x.lineTo(...P(-.019, .026)); x.lineTo(...P(-.019, .03)); x.lineTo(...P(-.017, .033));
  x.bezierCurveTo(...P(-.019, .046), ...P(-.004, .055), ...P(-.0012, .061)); x.closePath(); x.fill();
}
function archPane(x, s, a, b, top, bot) {
  const r = (b - a) / 2;
  x.beginPath(); x.moveTo(a * s, bot * s); x.lineTo(a * s, (top - r) * s); x.arc((a + r) * s, (top - r) * s, r * s, Math.PI, 0, true); x.lineTo(b * s, bot * s); x.closePath(); x.fill();
}
function lanternPanes(x, s) {   // the glass: three arched windows + perforations in the dome
  for (const [a, b] of [[-.0135, -.0055], [-.0038, .0038], [.0055, .0135]]) archPane(x, s, a, b, .021, -.013);
  for (const [px, py, r] of [[0, .046, .0022], [-.007, .04, .0016], [.007, .04, .0016], [0, .036, .0014], [-.012, .033, .0012], [.012, .033, .0012]]) star8(x, px * s, py * s, r * s);
  for (let i = -2; i <= 2; i++) { x.beginPath(); x.arc(i * .004 * s, -.022 * s, .0011 * s, 0, TAU); x.fill(); }
}
function panesLattice(x, s) {   // fine lattice left standing inside each window (cut back out of the glass hole)
  x.lineWidth = .0007 * s;
  for (const [a, b] of [[-.0135, -.0055], [-.0038, .0038], [.0055, .0135]]) {
    const cx = (a + b) / 2 * s;
    x.beginPath(); x.moveTo(cx, -.013 * s); x.lineTo(cx, .019 * s); x.stroke();
    for (const yy of [-.004, .007]) { x.beginPath(); x.moveTo(a * s, yy * s); x.lineTo(b * s, yy * s); x.stroke(); }
  }
}
// ornate crescent: a band with perforated stars and dots, lit from inside
function crescentShape(x, r) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(r * .42, r * .18, r * .86, 0, TAU); x.fill(); x.restore(); }
// upper horn tip of the crescent (where the two circles meet), before rotation
function hornTip(r) { let best = null; for (let i = 0; i < 3600; i++) { const a = i / 3600 * TAU, px = Math.cos(a) * r, py = Math.sin(a) * r; if (Math.abs(Math.hypot(px - r * .42, py - r * .18) - r * .86) < r * .004 && (!best || py > best[1])) best = [px, py]; } return best; }
function crescentHoles(x, r) {
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (.55 + 1.0 * i / 8), rr = r * .9, px = Math.cos(a) * rr * .93, py = Math.sin(a) * rr * .93;
    const inside = Math.hypot(px - r * .42, py - r * .18) > r * .86 + r * .03;
    if (inside) { if (i % 2) star8(x, px, py, r * .07); else { x.beginPath(); x.arc(px, py, r * .035, 0, TAU); x.fill(); } }
  }
}

// paper cut-out letters (no backing): one sheet of card, the letters are the paper
function measure(str, font, size) { const c = document.createElement('canvas').getContext('2d'); c.font = font.replace('$', size * 1000 + 'px'); return c.measureText(str).width / 1000; }
function letters(x, str, font, size, fill) {
  x.save(); x.scale(.001, -.001); x.font = font.replace('$', size * 1000 + 'px'); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.direction = isLatin(str) ? 'ltr' : 'rtl'; x.fillStyle = fill; x.fillText(str, 0, size * 60); x.restore();
}
function cutText(S, U, str, o) {
  const size = Math.min(o.size, o.maxW ? o.size * o.maxW / (measure(str, o.font, o.size) + o.size * .6) : o.size), w = measure(str, o.font, size) + size * .6, h = size * 2.0;
  return withWords(str, sheet({ U, w, h, z: o.z, trans: .35, glow: o.glow || 0, glowCol: o.glowCol || '#ffd38a', shadow: true, recv: false,
    draw: x => { if (o.backing) { x.fillStyle = o.backing; x.fillRect(-w / 2, -h * .32, w, h * .64); } letters(x, str, o.font, size, o.backing ? (o.ink || '#111') : PAPER); },
    glowDraw: o.glow ? (x => letters(x, str, o.font, size, '#fff')) : null,
    finish: { rim: .45, under: .35 } }));
}
const withWords = (str, m) => { m.userData.words = str; return m; };

// a picture as paper: 'color' keeps its colours (printed card), 'gold'/'cut' makes a one-colour silhouette
function imageSheet(U, img, o) {
  const w = o.w, h = w * img.height / img.width;
  const m = sheet({ U, w, h, z: o.z, trans: o.trans ?? .25, shadow: true, recv: false, glow: o.glow || 0, glowCol: o.glowCol,
    draw: x => { x.save(); x.scale(1, -1); x.drawImage(img, -w / 2, -h / 2, w, h); x.restore();
      if (o.mode === 'gold' || o.mode === 'cut') { x.save(); x.globalCompositeOperation = 'source-in'; x.fillStyle = o.color || PAPER; x.fillRect(-w / 2, -h / 2, w, h); x.restore(); } },
    glowDraw: o.glow ? (x => { x.save(); x.scale(1, -1); x.drawImage(img, -w / 2, -h / 2, w, h); x.restore(); if (o.mode === 'gold' || o.mode === 'cut') { x.save(); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(-w / 2, -h / 2, w, h); x.restore(); } }) : null,
    finish: { rim: .4, under: .35 } });
  return { m, h };
}
// a picture in an arched paper frame (a product, a place, a person who agreed)
function framedPhoto(U, img, o) {   // returns { frame, photo, fh }: a gold arched frame on a string, the picture in its window
  const fw = o.w, r = fw * .43, ar = img.height / img.width, fh = Math.min(fw * 1.9, Math.max(fw * 1.25, r * 2 * ar + fw * .25));
  const top = fh / 2 - fw / 2 + r, bot = -fh / 2 + fw * .07;
  const win = x => { x.beginPath(); x.moveTo(-r, bot); x.lineTo(-r, fh / 2 - fw / 2); x.arc(0, fh / 2 - fw / 2, r, Math.PI, 0, true); x.lineTo(r, bot); x.closePath(); };
  const frame = sheet({ U, w: fw, h: fh + .6, z: o.z, ax: 0, ay: fh / 2, trans: .15, shadow: true, recv: !!o.backdrop,
    draw: x => { x.fillStyle = PAPER; x.fillRect(-.0004, fh / 2, .0008, .3);
      x.beginPath(); x.moveTo(-fw / 2, -fh / 2); x.lineTo(-fw / 2, fh / 2 - fw / 2); x.arc(0, fh / 2 - fw / 2, fw / 2, Math.PI, 0, true); x.lineTo(fw / 2, -fh / 2); x.closePath(); x.fill();
      cut(x, () => { win(x); x.fill(); }); },
    finish: { rim: .5, under: .35 } });
  const photo = sheet({ U, w: fw, h: fh + .6, z: o.z - .0015, ax: 0, ay: fh / 2, trans: .1, shadow: false, recv: false,
    draw: x => { x.save(); win(x); x.clip(); const Ah = top - bot, cy = (top + bot) / 2, pw = r * 2, k = Math.max(pw / img.width, Ah / img.height), dw = img.width * k, dh = img.height * k;
      if (o.backdrop) { const g = x.createLinearGradient(0, bot, 0, top); g.addColorStop(0, o.backdrop[0]); g.addColorStop(1, o.backdrop[1]); x.fillStyle = g; x.fillRect(-r, bot, r * 2, top - bot);
        x.fillStyle = o.backdrop[2]; for (let gy = bot + fw * .06; gy < top; gy += fw * .11) for (let gx = -r + fw * .05 + ((Math.round((gy - bot) / (fw * .11)) % 2) * fw * .055); gx < r; gx += fw * .11) star8(x, gx, gy, fw * .018); }
      else { x.scale(1, -1); x.drawImage(img, -dw / 2, -cy - dh / 2, dw, dh); }
      x.restore(); },
    glow: o.backdrop ? 0 : .35, glowCol: '#ffffff',
    glowDraw: o.backdrop ? null : x => { x.save(); win(x); x.clip(); const Ah = top - bot, cy = (top + bot) / 2, pw = r * 2, k = Math.max(pw / img.width, Ah / img.height), dw = img.width * k, dh = img.height * k;
      x.scale(1, -1); x.drawImage(img, -dw / 2, -cy - dh / 2, dw, dh); x.restore(); },
    finish: { rim: 0, under: 0, grain: false } });
  return { frame, photo, fh, fw, bot };
}

export function build(spec, opts = {}) {
  CLEAN = (spec.look || 'clean') !== 'glow';
  const IMG = opts.images || {};
  const P = { ...PALETTES[spec.palette || 'night'], ...(spec.colors || {}) };
  const [W, H] = spec.size || [1080, 1920], aspect = W / H, vertical = H > W;
  const S = stage({ light: [0, .2, -.14], lightR: .32, lightCol: P.light, key: 1.3, amb: .2, floor: .25, fov: vertical ? 40 : 28, aspect, keyPos: [0, .5, .35], keyTarget: [0, -.05, -.08] });
  const { U } = S, R = mulberry(spec.seed || 7);
  // motion (v0.4): every move is a phrase shaped by the film's intent; "motion": "v1" keeps the v0.3 moves exactly
  const V1 = spec.motion === 'v1';
  const MP = b => profile(b?.intent || spec.intent || DEFAULT_INTENT, b?.energy ?? spec.energy ?? .5);
  const FILM = MP(null);
  const BW = vertical ? .36 : .64, BH = vertical ? .64 : .36;   // cavity

  // sky, crescent
  S.add(skyPanel({ w: 1.6, h: 1.8, z: -.142, stops: [[0, P.sky[0]], [.55, P.sky[1]], [1, P.sky[2]]].map(([p, c]) => [p, c]), stars: 420, starMinY: -.05, gain: 1 }));
  const CY = vertical ? .2 : .1, CX = vertical ? .07 : .2, CR = .05;
  const crescent = sheet({ U, w: CR * 2.2, h: CR * 2.2, z: -.132, trans: .6, glow: 2.6, glowCol: P.light, shadow: false, recv: false,
    draw: x => { x.fillStyle = PAPER; crescentShape(x, CR); },
    glowDraw: x => { x.fillStyle = 'rgba(255,255,255,.55)'; crescentShape(x, CR); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; crescentHoles(x, CR); x.restore(); },
    finish: { rim: .5, under: .3 } });
  crescent.position.set(CX, CY, -.132); crescent.rotation.z = -.35; tint(crescent, P.gold, .9); S.add(crescent);
  // a star hanging from the upper horn
  const ht = hornTip(CR), ca = Math.cos(-.35), sa = Math.sin(-.35), hx0 = CX + ht[0] * ca - ht[1] * sa, hy0 = CY + ht[0] * sa + ht[1] * ca;
  const star = sheet({ U, w: .03, h: .12, z: -.131, x: hx0, y: hy0, ax: 0, ay: .0, trans: .6, glow: 3, glowCol: P.light, shadow: false, recv: false,
    draw: x => { x.fillStyle = PAPER; x.fillRect(-.0003, -.03, .0006, .03); star8(x, 0, -.04, .011); },
    glowDraw: x => { x.fillStyle = '#fff'; star8(x, 0, -.04, .006); } });
  tint(star, P.gold, .9); star.position.set(hx0, hy0, -.131); S.add(star);
  const hc = document.createElement('canvas'); hc.width = hc.height = 256; const hx = hc.getContext('2d'), hg = hx.createRadialGradient(128, 128, 0, 128, 128, 128);
  hg.addColorStop(0, 'rgba(255,220,150,.9)'); hg.addColorStop(.4, 'rgba(255,200,120,.25)'); hg.addColorStop(1, 'rgba(255,200,120,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(CX, CY, -.139); halo.visible = !CLEAN; S.add(halo);

  // skyline layers
  const far = S.add(sheet({ U, w: 1.4, h: .6, z: -.125, y: 0, trans: .85, draw: x => { x.fillStyle = PAPER; skyline(x, R, { x0: -.7, x1: .7, base: -.06, hmin: .02, hmax: .07 }); } }));
  tint(far, P.far);
  const WIN = [];
  const mid = S.add(sheet({ U, w: 1.2, h: .6, z: -.09, y: 0, trans: .45, draw: x => { x.fillStyle = PAPER; skyline(x, R, { x0: -.6, x1: .6, base: -.13, hmin: .03, hmax: .09 }); } }));
  tint(mid, P.mid);
  for (let i = 0; i < 40; i++) WIN.push([-.55 + 1.1 * R(), -.12 + R() * .05]);
  const wins = WIN.map(([wx, wy]) => { const m = sheet({ U, w: .006, h: .009, z: -.0895, trans: 0, glow: 2, glowCol: P.light, shadow: false, recv: false,
    draw: x => { x.fillStyle = PAPER; x.fillRect(-.003, -.0045, .006, .009); }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-.003, -.0045, .006, .009); } });
    m.position.set(wx, wy, -.0895); tint(m, '#0a1426'); m.material.userData.u.uGlowLit.value = 0; S.add(m); return m; });
  const near = S.add(sheet({ U, w: 1.0, h: .5, z: -.05, y: 0, trans: .15, draw: x => {
    x.fillStyle = PAPER; x.fillRect(-.5, -.25, 1, .06);
    for (const [px, r] of [[-.3, .09], [.32, .1], [-.13, .05], [.16, .055]]) { x.beginPath(); x.arc(px, -.19, r, Math.PI, 0, true); x.fill(); }
  } }));
  tint(near, P.near);

  // lanterns: hang from strings above the box; drop in on their beat
  const lanterns = [];
  const LB = spec.beats.find(b => b.type === 'lanterns'), LP = MP(LB);
  const items = LB ? LB.items : [];
  const n = LB || spec.lanterns ? Math.max(3, items.length) : 0;
  for (let i = 0; i < n; i++) {
    const s = 1.15 - .12 * (i % 2), lx = (i - (n - 1) / 2) * (vertical ? .085 : .12), ly = vertical ? .07 - (i % 2) * .03 : .03 - (i % 2) * .02, z = -.03 - (i % 2) * .012;
    const col = P.panes[i % P.panes.length];
    const L = sheet({ U, w: .05 * s, h: 2 * (.07 * s + .3), z, x: lx, y: ly, ax: 0, ay: .07 * s, trans: .1, glow: 3.4, glowCol: col, shadow: true, recv: false,
      draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.fillRect(-.0004, .07 * s, .0008, .3); lanternPath(x, s); cut(x, () => lanternPanes(x, s)); panesLattice(x, s); },
      glowDraw: x => { x.fillStyle = '#fff'; lanternPanes(x, s); },
      finish: { rim: .5, under: .3 } });
    // glass behind the panes
    const glass = sheet({ U, w: .05 * s, h: .15 * s, z: z - .001, x: lx, y: ly, ax: 0, ay: .07 * s, trans: .2, glow: 2.4, glowCol: col, shadow: false, recv: false,
      draw: x => { x.fillStyle = PAPER; lanternPanes(x, s); }, glowDraw: x => { x.fillStyle = '#fff'; lanternPanes(x, s); } });
    tint(L, P.gold, .55); tint(glass, col, .6);
    L.material.userData.u.uGlowLit.value = 0; glass.material.userData.u.uGlowLit.value = 0;
    S.add(glass); S.add(L);
    lanterns.push({ L, glass, x: lx, y: ly, z, ph: R() * TAU });
  }

  // mashrabiya frame in front
  const front = S.add(sheet({ U, w: vertical ? .62 : 1.0, h: vertical ? 1.0 : .62, z: -.008, trans: .05, draw: x => {
    const fw = vertical ? .31 : .5, fh = vertical ? .5 : .31, ow = BW / 2 - .01, oh = BH / 2 - .01;
    x.fillStyle = PAPER; x.fillRect(-fw, -fh, fw * 2, fh * 2);
    cut(x, () => { x.beginPath(); x.moveTo(-ow, -oh); x.lineTo(-ow, oh - ow * .7); x.quadraticCurveTo(-ow, oh, 0, oh + ow * .25); x.quadraticCurveTo(ow, oh, ow, oh - ow * .7); x.lineTo(ow, -oh); x.fill();
      for (let gx = -fw + .02; gx < fw; gx += .03) for (let gy = -fh + .02; gy < fh; gy += .03) { if (Math.abs(gx) < ow + .02 && gy < oh + .04 && gy > -oh - .02) continue; star8(x, gx, gy, .009); } });
  } }));
  tint(front, P.front);

  // texts
  const T = [], products = [], phones = [], counters = [];
  const F = { title: '700 $ ArefRuqaa', kufi: '700 $ ReemKufi', body: '800 $ Tajawal' };
  for (const b of spec.beats) {
    const bp = MP(b), tpush = T.push.bind(T), Tp = { push: o => tpush({ P: bp, bt: b.t, ...o }) };
    if (b.type === 'open' || b.type === 'cta') {
      const ty = b.type === 'open' ? (vertical ? .1 : .02) : (vertical ? -.085 : -.06);
      const t1 = cutText(S, U, b.title, { size: b.type === 'cta' ? (vertical ? .062 : .05) : (vertical ? .05 : .045), font: F.title, z: -.02, maxW: BW * .9, glow: .6, glowCol: P.gold }); tint(t1, P.gold); t1.position.set(0, ty, -.02); S.add(t1);
      Tp.push({ m: t1, a: b.t + (b.titleAt ?? (b.type === 'open' ? 1.5 : .4)), o: b.until ?? null, fx: 'grow' });
      if (b.logo && IMG[b.logo]) {
        const lg = imageSheet(U, IMG[b.logo], { w: b.logoSize || (vertical ? .09 : .07), z: -.021, mode: b.logoMode || 'color', color: P.gold, glow: b.logoGlow ?? .45, glowCol: '#ffffff' });
        lg.m.material.color.setScalar(b.logoGain ?? 1.0); lg.m.position.set(0, ty + (vertical ? .1 : .075), -.021); S.add(lg.m);
        Tp.push({ m: lg.m, a: b.t + (b.logoAt ?? .3), o: b.until ?? null, fx: 'pop' });
      }
      if (b.sub) { const t2 = cutText(S, U, b.sub, { size: b.type === 'cta' ? (vertical ? .024 : .02) : (vertical ? .016 : .014), font: F.body, z: -.019, maxW: BW * .85 }); tint(t2, '#f4e8cf'); t2.position.set(0, ty - (b.type === 'cta' ? (vertical ? .065 : .05) : (vertical ? .05 : .045)), -.019); S.add(t2); Tp.push({ m: t2, a: b.t + (b.subAt ?? (b.type === 'open' ? 2.3 : 1.2)), o: b.until ?? null, fx: 'rise' }); }
    }
    if (b.type === 'lanterns' && b.title) { const t = cutText(S, U, b.title, { size: vertical ? .034 : .028, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); t.position.set(0, vertical ? .19 : .12, -.02); S.add(t); Tp.push({ m: t, a: b.t + .3, o: b.until ?? null, fx: 'grow' }); }
    if (b.type === 'lanterns') b.items.forEach((it, i) => {
      const col = P.panes[i % P.panes.length], y0 = vertical ? -.075 - i * .038 : -.05 - i * .03;
      const t = cutText(S, U, it, { size: vertical ? .018 : .016, font: F.body, z: -.019, maxW: BW * .55, backing: P.front, ink: '#f4e8cf' }); t.position.set(-.01, y0, -.019); S.add(t);
      const tw = t.geometry.parameters.width;
      const dot = sheet({ U, w: .012, h: .012, z: -.0188, trans: 0, glow: 3, glowCol: col, shadow: false, recv: false, draw: x => { x.fillStyle = PAPER; star8(x, 0, 0, .0055); }, glowDraw: x => { x.fillStyle = '#fff'; star8(x, 0, 0, .0055); } });
      tint(dot, col, .7); S.add(dot);
      const at = (b.at || [])[i] ?? b.t + 1 + i;
      dot.position.set(-.01 + tw / 2 + .009, y0, -.0188);
      Tp.push({ m: t, a: at, o: b.until ?? null, fx: 'rise' });
      Tp.push({ m: dot, a: at, o: b.until ?? null, fx: 'pop' });
    });
    if (b.type === 'product' && IMG[b.src]) {
      const cimg = b.cutout ? (b.cutout === 'auto' ? autoCutout(IMG[b.src], b.tolerance ?? 26) : IMG[b.cutout]) : null;
      const fp = framedPhoto(U, cimg || IMG[b.src], { w: vertical ? .15 : .13, z: -.028, backdrop: cimg ? [P.mid, P.far, P.near] : null }); tint(fp.frame, P.gold, .8);
      const fy = vertical ? .07 : .05;
      for (const m of [fp.frame, fp.photo]) { m.position.set(0, fy + fp.fh / 2, m.position.z); m.visible = false; S.add(m); }
      const pr = { ms: [fp.frame, fp.photo], t: b.t, until: b.until ?? null, y: fy + fp.fh / 2, P: bp };
      if (cimg) {   // the product steps out of its frame
        const ar = cimg.height / cimg.width, cw = Math.min(fp.fw * (b.popSize ?? .66), (fp.fh * .95) / ar), ch = cw * ar;
        const cs = imageSheet(U, cimg, { w: cw, z: 0, trans: .05 }); cs.m.material.color.setScalar(b.gain ?? 1.3);
        cs.m.position.set(0, -fp.fh - ch * .16 + ch / 2, .008); fp.frame.add(cs.m);
        pr.drop = ch * .16; pr.cut = cs.m; pr.popAt = b.t + (b.popAt ?? 1.25); pr.cy = cs.m.position.y;
      }
      products.push(pr);
      b._capY = fy - fp.fh / 2 - (vertical ? .028 : .022) - (pr.drop || 0);
      if (b.title) { const tt = cutText(S, U, b.title, { size: vertical ? .03 : .026, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); tt.position.set(0, vertical ? .2 : .14, -.02); S.add(tt); Tp.push({ m: tt, a: b.t + .5, o: b.until ?? null, fx: 'grow' }); }
      if (b.caption) { const tc = cutText(S, U, b.caption, { size: vertical ? .018 : .016, font: F.body, z: -.019, maxW: BW * .6, backing: P.front, ink: '#f4e8cf' }); tc.position.set(0, b._capY ?? (vertical ? -.095 : -.08), -.019); S.add(tc); Tp.push({ m: tc, a: b.t + (b.captionAt ?? 1.2), o: b.until ?? null, fx: 'rise' }); }
    }
    if (b.type === 'gallery') {   // up to 3 pictures (4 wide) hanging in a row, read right to left
      const list = (b.items || []).filter(it => IMG[it.src || it]).slice(0, vertical ? 3 : 4), nn = list.length;
      const gw = vertical ? .092 : .1, gap = vertical ? .118 : .14;
      b._gx = [];
      list.forEach((it, i) => {
        const src = it.src || it, gx = ((nn - 1) / 2 - i) * gap, gy = (vertical ? .05 : .04) - (i % 2) * (vertical ? .03 : .02);
        const fp = framedPhoto(U, IMG[src], { w: gw, z: -.028 - (i % 2) * .004 }); tint(fp.frame, P.gold, .8);
        for (const m of [fp.frame, fp.photo]) { m.position.set(gx, gy + fp.fh / 2, m.position.z); m.visible = false; S.add(m); }
        const at = (b.at || [])[i] ?? b.t + .3 + i * .45;
        products.push({ ms: [fp.frame, fp.photo], t: at, until: b.until ?? null, y: gy + fp.fh / 2, x: gx, P: bp });
        b._gx.push([gx, gy, at]);
        if (it.caption) { const tc = cutText(S, U, it.caption, { size: vertical ? .012 : .012, font: F.body, z: -.019, maxW: gap * .95, backing: P.front, ink: '#f4e8cf' }); tc.position.set(gx, gy - fp.fh / 2 - .016, -.019); S.add(tc); Tp.push({ m: tc, a: at + .8, o: b.until ?? null, fx: 'rise' }); }
      });
      if (b.title) { const tt = cutText(S, U, b.title, { size: vertical ? .03 : .026, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); tt.position.set(0, vertical ? .2 : .14, -.02); S.add(tt); Tp.push({ m: tt, a: b.t + .2, o: V1 ? b.t + 1.2 : b.t + .2 + 8 / (spec.fps || 30) + readTime(b.title, bp), fx: 'grow' }); }
    }
    if (b.type === 'phone') {   // a paper phone; notifications or messages drop onto its screen
      const pw = vertical ? .16 : .1, ph = pw * 1.95, g = new THREE.Group(), py = vertical ? -.015 : -.01;
      const body = sheet({ U, w: pw, h: ph, z: 0, trans: .05, shadow: true, recv: false, draw: x => { x.fillStyle = '#16171d'; rrect(x, -pw / 2, -ph / 2, pw, ph, pw * .14); x.fill(); }, finish: { rim: .6, under: .4 } });
      const sw = pw * .9, sh = ph - pw * .1;
      const screen = sheet({ U, w: sw, h: sh, z: 0, trans: .05, shadow: false, recv: true, draw: x => {
        const gr = x.createLinearGradient(0, -sh / 2, 0, sh / 2); gr.addColorStop(0, '#efe6d3'); gr.addColorStop(1, '#f8f3e8'); x.fillStyle = gr; rrect(x, -sw / 2, -sh / 2, sw, sh, pw * .1); x.fill();
        x.fillStyle = '#16171d'; rrect(x, -sw * .16, sh / 2 - pw * .085, sw * .32, pw * .05, pw * .025); x.fill();
        if (b.screen) words(x, b.screen, F.kufi, pw * .09, '#2a2a33', 0, sh / 2 - pw * .2, 'center');
      }, finish: { rim: 0, under: 0 } });
      body.position.set(0, 0, 0); screen.position.set(0, 0, .0012); g.add(body); g.add(screen);
      const cw = sw * .92, chh = pw * .2, top = sh / 2 - (b.screen ? pw * .3 : pw * .14), notes = b.notes || b.messages || [];
      const cards = notes.map((nt, i) => {
        const chat = nt.from === 'me' || nt.from === 'them' || b.chat;
        const lines = [nt.title, nt.text].filter(Boolean);
        const c = sheet({ U, w: cw, h: chh, z: 0, trans: .05, shadow: true, recv: false, draw: x => {
          const mine = nt.from === 'me';
          x.fillStyle = chat ? (mine ? '#d9f5c8' : '#ffffff') : '#ffffff'; rrect(x, -cw / 2, -chh / 2, cw, chh, chh * .28); x.fill();
          const ic = chh * .62, ix = cw / 2 - chh * .2 - ic;
          if (!chat) { x.fillStyle = nt.color || P.gold; rrect(x, ix, -ic / 2, ic, ic, ic * .26); x.fill(); x.fillStyle = '#16171d'; star8(x, ix + ic / 2, 0, ic * .3); }
          const tx = chat ? cw / 2 - chh * .22 : ix - chh * .16, mw = cw * (chat ? .86 : .7);
          if (lines.length === 2) { words(x, lines[0], F.body, Math.min(chh * .24, fitSize(lines[0], F.body, chh * .24, mw)), '#16171d', tx, chh * .17); words(x, lines[1], F.body, Math.min(chh * .21, fitSize(lines[1], F.body, chh * .21, mw)), '#6b6b75', tx, -chh * .17); }
          else words(x, lines[0] || '', F.body, Math.min(chh * .25, fitSize(lines[0] || '', F.body, chh * .25, mw)), '#16171d', tx, 0);
          if (!chat && nt.time) words(x, nt.time, F.body, chh * .17, '#8a8a92', -cw / 2 + chh * .2, chh * .2, 'left');
        }, finish: { rim: .4, under: .3 } });
        c.position.set(0, top - chh / 2, .0035); c.visible = false; g.add(c);
        return { m: c, a: nt.at ?? b.t + 1.2 + i * .9 };
      });
      g.position.set(0, py, -.03); g.visible = false; S.add(g);
      phones.push({ P: bp, g, cards, t: b.t, until: b.until ?? null, y: py, top, step: chh + pw * .035, chh });
      b._py = py; b._ph = ph;
      if (b.title) { const tt = cutText(S, U, b.title, { size: vertical ? .03 : .026, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); tt.position.set(0, vertical ? .2 : .14, -.02); S.add(tt); Tp.push({ m: tt, a: b.t + .2, o: b.until ?? null, fx: 'grow' }); }
    }
    if (b.type === 'counter') {   // a paper odometer: digit strips roll behind a gold plate
      const to = Math.round(b.to ?? 100), from = Math.round(b.from ?? 0), nd = String(Math.max(Math.abs(to), Math.abs(from), 1)).length;
      const dh = vertical ? .066 : .056, dw = dh * .66, digs = b.digits === 'latin' ? '0123456789' : AR_DIGITS;
      const g = new THREE.Group(), cy = vertical ? .02 : .0, ww = nd * dw, H = dh * 11;
      const plate = sheet({ U, w: ww + dw * .5, h: dh * 1.5, z: 0, trans: .05, shadow: true, recv: false, draw: x => {
        x.fillStyle = PAPER; rrect(x, -(ww + dw * .5) / 2, -dh * .75, ww + dw * .5, dh * 1.5, dh * .12); x.fill();
        cut(x, () => { for (let p = 0; p < nd; p++) { rrect(x, ww / 2 - (p + 1) * dw + dw * .06, -dh * .49, dw * .88, dh * .98, dh * .08); x.fill(); } });
      }, finish: { rim: .6, under: .4 } });
      tint(plate, P.gold, .85); plate.position.set(0, 0, .006); g.add(plate);
      const back = sheet({ U, w: ww, h: dh * 1.2, z: 0, trans: 0, shadow: false, recv: true, draw: x => { x.fillStyle = '#efe4cc'; x.fillRect(-ww / 2, -dh * .6, ww, dh * 1.2); }, finish: { rim: 0, under: 0 } });
      back.position.set(0, 0, -.001); g.add(back);
      const strips = [];
      for (let p = 0; p < nd; p++) {
        const st = sheet({ U, w: dw, h: H, z: 0, trans: 0, shadow: false, recv: true, draw: x => {
          x.fillStyle = '#f4e8cf'; x.fillRect(-dw / 2, -H / 2, dw, H);
          for (let i = 0; i <= 10; i++) words(x, digs[i % 10], F.kufi, dh * .72, P.front, 0, H / 2 - dh / 2 - i * dh - dh * .03, 'center');
          x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i <= 10; i++) x.fillRect(-dw / 2, H / 2 - i * dh - .0004, dw, .0008);
        }, finish: { rim: .2, under: .2 } });
        const sx = ww / 2 - dw / 2 - p * dw; st.position.set(sx, 0, .002); g.add(st); strips.push({ m: st, p, sx });
      }
      g.position.set(0, cy, -.03); g.visible = false; S.add(g);
      const at = b.t + (b.countAt ?? .6);
      counters.push({ P: bp, g, strips, H, dh, dw, cy, from, to, a: at, d: b.duration ?? 1.8, t: b.t, until: b.until ?? null, r: Math.hypot(dw / 2, dh / 2) * 1.03 });
      if (b.suffix) { const ts = cutText(S, U, b.suffix, { size: dh * .62, font: F.kufi, z: -.024, glow: 0 }); tint(ts, P.gold); ts.position.set(-(ww + dw * .5) / 2 - ts.geometry.parameters.width / 2, cy, -.024); S.add(ts); Tp.push({ m: ts, a: at + .2, o: b.until ?? null, fx: 'pop' }); }
      if (b.prefix) { const tp = cutText(S, U, b.prefix, { size: dh * .5, font: F.kufi, z: -.024 }); tint(tp, P.gold); tp.position.set((ww + dw * .5) / 2 + tp.geometry.parameters.width / 2, cy, -.024); S.add(tp); Tp.push({ m: tp, a: at + .2, o: b.until ?? null, fx: 'pop' }); }
      if (b.title) { const tt = cutText(S, U, b.title, { size: vertical ? .03 : .026, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); tt.position.set(0, cy + dh * 1.5, -.02); S.add(tt); Tp.push({ m: tt, a: b.t + .2, o: b.until ?? null, fx: 'grow' }); }
      if (b.caption) { const tc = cutText(S, U, b.caption, { size: vertical ? .018 : .016, font: F.body, z: -.019, maxW: BW * .7, backing: P.front, ink: '#f4e8cf' }); tc.position.set(0, cy - dh * 1.25, -.019); S.add(tc); Tp.push({ m: tc, a: at + (b.duration ?? 1.8) * .7, o: b.until ?? null, fx: 'rise' }); }
    }
    if (b.type === 'line') { const t = cutText(S, U, b.text, { size: b.size || (vertical ? .022 : .022), font: F.body, z: -.019, maxW: BW * .62, backing: P.front, ink: '#f4e8cf' }); t.position.set(0, b.y ?? (vertical ? -.1 : -.08), -.019); S.add(t); Tp.push({ m: t, a: b.t + .1, o: b.until ?? null, fx: 'rise' }); }
  }
  T.forEach(o => { o.m.scale.x = .0001; o.m.visible = false; });

  // reading rules (v0.4): nothing important starts in a scene's first 8 frames, every line stays long enough to read,
  // and while a line is being read everything else holds still
  const warnings = [], fr = 1 / (spec.fps || 30), reads = [];
  if (!V1) T.forEach(o => {
    const str = o.m.userData.words; if (!str || o.fx === 'pop') return;
    if (o.a < o.bt + 8 * fr - 1e-6) {
      if (spec.voice) warnings.push(`«${str}» starts ${Math.round((o.a - o.bt) / fr)} frames into its scene (under 8); kept for the voice`);
      else o.a = o.bt + 8 * fr;
    }
    const need = readTime(str, o.P);
    if (o.o != null && o.o - o.a < need - 1e-6) warnings.push(`«${str}» is on screen ${(o.o - o.a).toFixed(2)} s; it needs ${need.toFixed(2)} s to be read`);
    reads.push([o.a + .15, o.a + .15 + Math.min(need, 1.6)]);
  });
  warnings.forEach(w => console.warn('zahi-film: ' + w));

  // camera: framing per beat
  const keys = [];
  const full = vertical ? [0, 0, .62, 0, 0, -.09] : [0, 0, .62, 0, 0, -.09];
  spec.beats.forEach((b, i) => {
    const t = b.t;
    if (b.type === 'open') { keys.push([t, [CX, CY, .06, CX, CY, -.14]]); keys.push([t + (b.pull ?? 2.2), [0, vertical ? .06 : .02, .5, 0, vertical ? .06 : .02, -.09]]); }
    if (b.type === 'lanterns') { keys.push([t + .2, [0, vertical ? .1 : .03, .62, 0, vertical ? .06 : .02, -.09]]); keys.push([t + 1.6, [0, vertical ? .02 : .01, .56, 0, vertical ? .02 : .01, -.06]]); }
    if (b.type === 'line') keys.push([t + .3, full]);
    if (b.type === 'gallery' && b._gx) { const end = b.until ?? (spec.beats[i + 1]?.t ?? spec.dur), n = b._gx.length, span = Math.max(.8, end - t - 2.2);
      keys.push([t + .1, full]); keys.push([t + .9, [0, vertical ? .03 : .02, .58, 0, vertical ? .03 : .02, -.07]]);
      b._gx.forEach(([gx, gy], k) => { const v = t + 1.4 + (n > 1 ? k * span / (n - 1) : 0); keys.push([v, [gx * .85, gy + .01, .47, gx * .85, gy, -.065]]); });
      keys.push([end - .15, full]); }
    if (b.type === 'phone') { keys.push([t + .1, full]); keys.push([t + 1.0, [0, (b._py ?? 0) + .055, vertical ? .42 : .38, 0, (b._py ?? 0) + .05, -.06]]); }
    if (b.type === 'counter') { keys.push([t + .1, full]); keys.push([t + (b.countAt ?? .6) + (b.duration ?? 1.8), [0, vertical ? .03 : .01, .52, 0, vertical ? .025 : .005, -.07]]); }
    if (b.type === 'product') { keys.push([t + .2, full]); keys.push([t + 1.4, [0, vertical ? .045 : .03, .6, 0, vertical ? .045 : .03, -.06]]); }
    if (b.type === 'cta') { keys.push([t + .2, full]); keys.push([t + 2.5, [0, .02, vertical ? .82 : .8, 0, .02, -.06]]); }
  });
  const DUR = spec.dur;
  keys.push([DUR + 1, keys[keys.length - 1][1]]);
  keys.sort((a, b) => a[0] - b[0]);
  const cam = track(keys);

  const CTA = spec.beats.find(b => b.type === 'cta' && b.logo);
  const lift = t => CTA ? eio(seg(t, CTA.t - .2, CTA.t + 1.0)) * .4 : 0;
  const LT = LB ? (LB.at || items.map((_, i) => LB.t + 1 + i)) : [];
  const lightOn = spec.lightOn ?? (spec.beats[0].t + .6);
  let focus = .5;
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const calm = t => { if (V1) return 1; let k = 0; for (const [a, b] of reads) k = Math.max(k, Math.min(ss(seg(t, a - .3, a)), 1 - ss(seg(t, b, b + .4)))); return 1 - .65 * k; };   // stillness while reading
  return {
    DUR, warnings,
    update(t) {
      const on = ss(seg(t, lightOn, lightOn + .8));
      U.uLit.value = .08 + .92 * on * (1 + .04 * Math.sin(7.3 * t) * Math.sin(3.1 * t));
      [[far, .85, 0], [mid, .45, .3], [near, .15, .6], [front, .05, .9]].forEach(([m, tr, d]) => { m.material.userData.u.uTrans.value = tr * (CLEAN ? .35 : 1) * ss(seg(t, lightOn + d * .4, lightOn + .4 + d * .4)); });
      { const k = .15 + .85 * ss(seg(t, lightOn - .4, lightOn + .6)); crescent.material.userData.u.uGlowLit.value = k; star.material.userData.u.uGlowLit.value = k * (1 + .15 * Math.sin(t * 3)); star.rotation.z = .12 * Math.sin(t * 1.3); }
      halo.material.color.setScalar(.15 + .85 * ss(seg(t, lightOn, lightOn + 1)));
      S.key.intensity = 1.3 * (.25 + .75 * on);
      wins.forEach((m, i) => { const a = lightOn + .5 + i * .06; m.material.userData.u.uGlowLit.value = ss(seg(t, a, a + .15)); });
      // lanterns drop in and sway; light on their word
      const drop = LB ? LB.t : 0;
      lanterns.forEach((l, i) => {
        const st = V1 ? .15 : LP.lag / 30 * .9;   // each lantern trails the one before it
        const d = V1 ? eo(seg(t, drop + i * st, drop + .9 + i * st)) : phrase(t, drop + i * st, LP, { dur: LP.dur * .9 });
        const bounce = V1 ? Math.sin(Math.max(0, t - drop - .9 - i * st) * 6) * Math.exp(-Math.max(0, t - drop - .9 - i * st) * 2.5) * .006 : 0;
        const y = l.y + (1 - d) * .32 + bounce + lift(t);
        const sw = (.06 * Math.sin(t * 1.1 + l.ph) * (1 - .5 * Math.min(1, d)) + .04 * (1 - Math.min(1, d)) * Math.sin(t * 6)) * calm(t);
        for (const m of [l.L, l.glass]) { m.position.y = y; m.rotation.z = sw; }
        const at = LT[i] ?? (drop + 1.2 + i * .4);
        const k = ss(seg(t, at, at + .12)) * (1 + .7 * Math.exp(-Math.max(0, t - at) * 6) * (t > at ? 1 : 0)) * (1 + .05 * Math.sin(t * 9 + l.ph));
        l.L.material.userData.u.uGlowLit.value = k; l.glass.material.userData.u.uGlowLit.value = k;
        l.L.visible = l.glass.visible = t > drop - .1;
      });
      products.forEach(p => {
        const d = V1 ? eo(seg(t, p.t, p.t + 1.0)) : phrase(t, p.t, p.P);
        const out = p.until == null ? 0 : V1 ? eio(seg(t, p.until, p.until + .8)) : phrase(t, p.until, p.P, { dur: Math.min(.8, p.P.dur * .8), over: 0 });
        const bob = V1 ? Math.sin(Math.max(0, t - p.t - 1) * 5) * Math.exp(-Math.max(0, t - p.t - 1) * 2.5) * .005 : 0;
        for (const m of p.ms) {
          m.visible = t > p.t - .05 && out < 1;
          m.position.y = p.y + (1 - d) * .34 + out * .4 + bob;
          m.rotation.z = (.03 * Math.sin(t * 1.0) * (1 - .5 * Math.min(1, d)) + .05 * (1 - Math.min(1, d)) * Math.sin(t * 5)) * (V1 ? 1 : calm(t));
        }
      });
      products.forEach(p => { if (!p.cut) return; const k = V1 ? back(seg(t, p.popAt, p.popAt + .55)) : Math.max(0, phrase(t, p.popAt, p.P, { dur: Math.max(.35, p.P.dur * .55), ant: 0 })); p.cut.visible = k > .002; p.cut.scale.set(Math.max(.0001, k), Math.max(.0001, k), 1); p.cut.position.y = p.cy - (1 - Math.min(1, k)) * .03 + .003 * Math.sin(Math.max(0, t - p.popAt) * 2); });
      phones.forEach(ph => {
        const d = V1 ? eo(seg(t, ph.t, ph.t + .9)) : phrase(t, ph.t, ph.P, { dur: ph.P.dur * .85 });
        const out = ph.until == null ? 0 : V1 ? eio(seg(t, ph.until, ph.until + .7)) : phrase(t, ph.until, ph.P, { dur: Math.min(.7, ph.P.dur * .7), over: 0 });
        ph.g.visible = t > ph.t - .05 && out < 1; ph.g.position.y = ph.y - (1 - d) * .45 - out * .45; ph.g.rotation.z = (1 - d) * .25 + .01 * Math.sin(t * .9);
        ph.cards.forEach((c, i) => {
          const co = { dur: Math.max(.25, ph.P.dur * .4), ant: 0 }, fl = follow(ph.P, .3);
          const k = V1 ? back(seg(t, c.a, c.a + .4)) : Math.max(0, phrase(t, c.a, ph.P, co)); let slot = 0;
          for (let j = i + 1; j < ph.cards.length; j++) slot += V1 ? eio(seg(t, ph.cards[j].a, ph.cards[j].a + .35)) : phrase(t, ph.cards[j].a + fl.delay, fl.P, { dur: Math.max(.3, ph.P.dur * .35), ant: 0 });
          const sq = V1 ? { along: 1, across: 1 } : stretch(t, c.a, ph.P, co);
          c.m.visible = k > .002; c.m.scale.set(Math.max(.0001, Math.min(1.04, .8 + .2 * k) * sq.across), Math.max(.0001, k * sq.along), 1); c.m.position.y = ph.top - ph.chh / 2 - slot * ph.step + (1 - Math.min(1, k)) * ph.chh * .6;
        });
      });
      counters.forEach(c => {
        const d = V1 ? eo(seg(t, c.t, c.t + .8)) : phrase(t, c.t, c.P, { dur: c.P.dur * .8 });
        const out = c.until == null ? 0 : V1 ? eio(seg(t, c.until, c.until + .6)) : phrase(t, c.until, c.P, { dur: Math.min(.6, c.P.dur * .6), over: 0 });
        c.g.visible = t > c.t - .05 && out < 1; c.g.position.y = c.cy - (1 - d) * .4 - out * .4;
        const v = c.from + (c.to - c.from) * (V1 ? eo(seg(t, c.a, c.a + c.d)) : clamp01(phrase(t, c.a, c.P, { dur: c.d, ant: 0, over: 0, curve: 'out' })));   // a number never rolls past its value
        c.strips.forEach(s => {
          const P10 = 10 ** s.p; let pos;
          if (s.p === 0) pos = ((v % 10) + 10) % 10; else { const base = Math.floor(v / P10) % 10, r = v % P10; pos = base + Math.max(0, r - (P10 - 1)); }
          s.m.position.y = -c.H / 2 + c.dh / 2 + pos * c.dh;
          s.m.visible = s.p === 0 || v >= P10 - .5;
          const wp = new THREE.Vector3(); c.g.localToWorld(wp.set(s.sx, 0, 0)); s.m.material.userData.u.uClip.value.set(wp.x, wp.y, c.r, 0);
        });
      });
      // texts: grow from the right edge (calligraphy) or rise (body)
      T.forEach(o => {
        if (o.after && !o.done) { o.after(o.m); o.done = true; }
        const to = o.fx === 'grow' ? { dur: o.P.dur * .7, ant: 0, over: 0 } : { dur: Math.max(.3, o.P.dur * .45), ant: 0 };
        let k = V1 ? (o.fx === 'grow' ? eo(seg(t, o.a, o.a + .7)) : back(seg(t, o.a, o.a + .45))) : Math.max(0, phrase(t, o.a, o.P, to));
        const sq = V1 || o.fx === 'grow' ? { along: 1, across: 1 } : stretch(t, o.a, o.P, to);   // texts may stretch a little; the product never
        if (o.fx === 'pop') { k *= 1 - (o.o != null ? ss(seg(t, o.o, o.o + .35)) : 0); o.m.visible = k > .003; o.m.scale.set(Math.max(.0001, k * sq.across), Math.max(.0001, k * sq.along), 1); return; }
        if (o.o != null) k *= 1 - ss(seg(t, o.o, o.o + .35));
        o.m.visible = k > .003; o.m.scale.x = Math.max(.0001, (o.fx === 'grow' ? k : Math.min(1, k)) * sq.across); o.m.scale.y = o.fx === 'rise' ? Math.min(1.08, .6 + .4 * k) * sq.along : 1;
      });
      const p = cam(t); aim(S.cam, p, t, { hand: .0005 }); focus = Math.max(.05, p[2] - Math.min(-.03, p[5]));
    },
    S,
    post() { return CLEAN ? { focus, aper: 2.5, maxCoc: 5, bloom: { strength: 0 } } : { focus, aper: 6, maxCoc: 9, bloom: { strength: .5, radius: .55, threshold: 1.0 } }; },
    grade(t) { return { vig: CLEAN ? .2 : .45, fade: Math.min(ss(seg(t, 0, .3)), 1 - ss(seg(t, DUR - .4, DUR))) }; },
  };
}
