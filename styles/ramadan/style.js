// Zahi Film · Ramadan Lanterns (فوانيس رمضان)
// A paper-cut lightbox at night: an Islamic skyline in layers, a gold crescent, hanging lanterns that light on the
// spoken word, gold calligraphy cut from paper, and a mashrabiya frame in front. Driven entirely by film.json.
import * as THREE from 'three';
import { sheet, skyPanel, text, paint, tex, GRAIN } from '/core/paper/paper.js';
import { stage, aim } from '/core/paper/stage.js';
import { seg, ss, eo, eio, back, track, mulberry, TAU } from '/core/paper/lib.js';

const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
const tint = (m, hex, k = 1) => m.material.color.set(hex).multiplyScalar(k / BASE);
const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
const isLatin = s => /^[\x20-\x7E]+$/.test(s);

export const PALETTES = {
  night: { sky: ['#030712', '#0b1d3a', '#15345a'], far: '#2b4f7e', mid: '#173058', near: '#0d1d3a', front: '#060c1c', gold: '#f0c463', light: '#ffc97a', panes: ['#ffb347', '#5fd38d', '#ff6b6b', '#7fb2ff'] },
  royal: { sky: ['#010302', '#04120d', '#0b2a1f'], far: '#1e4a3b', mid: '#0e2b21', near: '#071812', front: '#020705', gold: '#e9c46a', light: '#ffd58a', panes: ['#ffcf6e', '#6fe3b0', '#fff1c9', '#ffb347'] },
  dusk: { sky: ['#140a24', '#3a1d4a', '#7a3d5c'], far: '#6a3d6e', mid: '#3e2250', near: '#22132f', front: '#0f0818', gold: '#f3c46d', light: '#ffcf86', panes: ['#ffb347', '#ffd36b', '#ff7a59', '#9fe0c0'] },
};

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
function lanternPath(x, s) {   // fanous silhouette centred on 0, top at +.05*s
  x.beginPath();
  x.moveTo(-.004 * s, .05 * s); x.lineTo(.004 * s, .05 * s);                     // ring
  x.lineTo(.014 * s, .036 * s); x.lineTo(.018 * s, .03 * s);                    // cap
  x.lineTo(.016 * s, .026 * s); x.lineTo(.02 * s, -.012 * s);                   // body flares
  x.lineTo(.012 * s, -.026 * s); x.lineTo(.004 * s, -.03 * s); x.lineTo(0, -.042 * s);   // base and finial
  x.lineTo(-.004 * s, -.03 * s); x.lineTo(-.012 * s, -.026 * s); x.lineTo(-.02 * s, -.012 * s);
  x.lineTo(-.016 * s, .026 * s); x.lineTo(-.018 * s, .03 * s); x.lineTo(-.014 * s, .036 * s);
  x.closePath(); x.fill();
}
function lanternPanes(x, s) {
  const P = [[-.013, .022, -.005, -.009], [-.004, .022, .004, -.011], [.005, .022, .013, -.009]];
  for (const [a, t, b, bot] of P) { x.beginPath(); x.moveTo(a * s, t * s); x.lineTo(b * s, t * s); x.lineTo((b + .001) * s, bot * s); x.lineTo((a - .001) * s, bot * s); x.closePath(); x.fill(); }
  x.beginPath(); x.arc(0, .031 * s, .003 * s, 0, TAU); x.fill();
}

// paper cut-out letters (no backing): one sheet of card, the letters are the paper
function measure(str, font, size) { const c = document.createElement('canvas').getContext('2d'); c.font = font.replace('$', size * 1000 + 'px'); return c.measureText(str).width / 1000; }
function letters(x, str, font, size, fill) {
  x.save(); x.scale(.001, -.001); x.font = font.replace('$', size * 1000 + 'px'); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.direction = isLatin(str) ? 'ltr' : 'rtl'; x.fillStyle = fill; x.fillText(str, 0, size * 60); x.restore();
}
function cutText(S, U, str, o) {
  const size = Math.min(o.size, o.maxW ? o.size * o.maxW / (measure(str, o.font, o.size) + o.size * .6) : o.size), w = measure(str, o.font, size) + size * .6, h = size * 2.0;
  return sheet({ U, w, h, z: o.z, trans: .35, glow: o.glow || 0, glowCol: o.glowCol || '#ffd38a', shadow: true, recv: false,
    draw: x => { if (o.backing) { x.fillStyle = o.backing; x.fillRect(-w / 2, -h * .32, w, h * .64); } letters(x, str, o.font, size, o.backing ? (o.ink || '#111') : PAPER); },
    glowDraw: o.glow ? (x => letters(x, str, o.font, size, '#fff')) : null,
    finish: { rim: .45, under: .35 } });
}

export function build(spec, opts = {}) {
  const P = { ...PALETTES[spec.palette || 'night'], ...(spec.colors || {}) };
  const [W, H] = spec.size || [1080, 1920], aspect = W / H, vertical = H > W;
  const S = stage({ light: [0, .2, -.14], lightR: .32, lightCol: P.light, key: 1.3, amb: .2, floor: .25, fov: vertical ? 40 : 28, aspect, keyPos: [0, .5, .35], keyTarget: [0, -.05, -.08] });
  const { U } = S, R = mulberry(spec.seed || 7);
  const BW = vertical ? .36 : .64, BH = vertical ? .64 : .36;   // cavity

  // sky, crescent
  S.add(skyPanel({ w: 1.6, h: 1.8, z: -.142, stops: [[0, P.sky[0]], [.55, P.sky[1]], [1, P.sky[2]]].map(([p, c]) => [p, c]), stars: 420, starMinY: -.05, gain: 1 }));
  const cr = crescentCanvas(.05, P.gold);
  const crescent = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), new THREE.MeshBasicMaterial({ map: tex(cr), transparent: true, color: new THREE.Color(1, 1, 1).multiplyScalar(2.2) }));
  const CY = vertical ? .2 : .1;
  crescent.position.set(vertical ? .07 : .2, CY, -.139); crescent.rotation.z = -.35; S.add(crescent);
  const hc = document.createElement('canvas'); hc.width = hc.height = 256; const hx = hc.getContext('2d'), hg = hx.createRadialGradient(128, 128, 0, 128, 128, 128);
  hg.addColorStop(0, 'rgba(255,220,150,.9)'); hg.addColorStop(.4, 'rgba(255,200,120,.25)'); hg.addColorStop(1, 'rgba(255,200,120,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(crescent.position.x, CY, -.1395); S.add(halo);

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
  const LB = spec.beats.find(b => b.type === 'lanterns');
  const items = LB ? LB.items : [];
  const n = Math.max(3, items.length);
  for (let i = 0; i < n; i++) {
    const s = 1.15 - .12 * (i % 2), lx = (i - (n - 1) / 2) * (vertical ? .085 : .12), ly = vertical ? .07 - (i % 2) * .03 : .03 - (i % 2) * .02, z = -.03 - (i % 2) * .012;
    const col = P.panes[i % P.panes.length];
    const L = sheet({ U, w: .05 * s, h: 2 * (.05 * s + .3), z, x: lx, y: ly, ax: 0, ay: .05 * s, trans: .1, glow: 3.4, glowCol: col, shadow: true, recv: false,
      draw: x => { x.fillStyle = PAPER; x.fillRect(-.0004, .05 * s, .0008, .3); lanternPath(x, s); cut(x, () => lanternPanes(x, s)); x.fillStyle = PAPER; },
      glowDraw: x => { x.fillStyle = '#fff'; lanternPanes(x, s); },
      finish: { rim: .5, under: .3 } });
    // glass behind the panes
    const glass = sheet({ U, w: .05 * s, h: .1 * s, z: z - .001, x: lx, y: ly, ax: 0, ay: .05 * s, trans: .2, glow: 2.4, glowCol: col, shadow: false, recv: false,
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
  const T = [];
  const F = { title: '700 $ ArefRuqaa', kufi: '700 $ ReemKufi', body: '800 $ Tajawal' };
  for (const b of spec.beats) {
    if (b.type === 'open' || b.type === 'cta') {
      const ty = b.type === 'open' ? (vertical ? .1 : .02) : (vertical ? -.085 : -.06);
      const t1 = cutText(S, U, b.title, { size: b.type === 'cta' ? (vertical ? .062 : .05) : (vertical ? .05 : .045), font: F.title, z: -.02, maxW: BW * .9, glow: .6, glowCol: P.gold }); tint(t1, P.gold); t1.position.set(0, ty, -.02); S.add(t1);
      T.push({ m: t1, a: b.t + (b.titleAt ?? (b.type === 'open' ? 1.5 : .4)), o: b.until ?? null, fx: 'grow' });
      if (b.sub) { const t2 = cutText(S, U, b.sub, { size: b.type === 'cta' ? (vertical ? .024 : .02) : (vertical ? .016 : .014), font: F.body, z: -.019, maxW: BW * .85 }); tint(t2, '#f4e8cf'); t2.position.set(0, ty - (b.type === 'cta' ? (vertical ? .065 : .05) : (vertical ? .05 : .045)), -.019); S.add(t2); T.push({ m: t2, a: b.t + (b.subAt ?? (b.type === 'open' ? 2.3 : 1.2)), o: b.until ?? null, fx: 'rise' }); }
    }
    if (b.type === 'lanterns' && b.title) { const t = cutText(S, U, b.title, { size: vertical ? .034 : .028, font: F.kufi, z: -.02, maxW: BW * .85, backing: P.front, ink: P.gold }); t.position.set(0, vertical ? .19 : .12, -.02); S.add(t); T.push({ m: t, a: b.t + .3, o: b.until ?? null, fx: 'grow' }); }
    if (b.type === 'lanterns') b.items.forEach((it, i) => {
      const col = P.panes[i % P.panes.length], y0 = vertical ? -.075 - i * .038 : -.05 - i * .03;
      const t = cutText(S, U, it, { size: vertical ? .018 : .016, font: F.body, z: -.019, maxW: BW * .55, backing: P.front, ink: '#f4e8cf' }); t.position.set(-.01, y0, -.019); S.add(t);
      const tw = t.geometry.parameters.width;
      const dot = sheet({ U, w: .012, h: .012, z: -.0188, trans: 0, glow: 3, glowCol: col, shadow: false, recv: false, draw: x => { x.fillStyle = PAPER; star8(x, 0, 0, .0055); }, glowDraw: x => { x.fillStyle = '#fff'; star8(x, 0, 0, .0055); } });
      tint(dot, col, .7); S.add(dot);
      const at = (b.at || [])[i] ?? b.t + 1 + i;
      dot.position.set(-.01 + tw / 2 + .009, y0, -.0188);
      T.push({ m: t, a: at, o: b.until ?? null, fx: 'rise' });
      T.push({ m: dot, a: at, o: b.until ?? null, fx: 'pop' });
    });
    if (b.type === 'line') { const t = cutText(S, U, b.text, { size: b.size || (vertical ? .022 : .022), font: F.body, z: -.019, maxW: BW * .62, backing: P.front, ink: '#f4e8cf' }); t.position.set(0, b.y ?? (vertical ? -.1 : -.08), -.019); S.add(t); T.push({ m: t, a: b.t + .1, o: b.until ?? null, fx: 'rise' }); }
  }
  T.forEach(o => { o.m.scale.x = .0001; o.m.visible = false; });

  // camera: framing per beat
  const keys = [];
  const full = vertical ? [0, 0, .62, 0, 0, -.09] : [0, 0, .62, 0, 0, -.09];
  spec.beats.forEach((b, i) => {
    const t = b.t;
    if (b.type === 'open') { keys.push([t, [crescent.position.x, CY, .06, crescent.position.x, CY, -.14]]); keys.push([t + (b.pull ?? 2.2), [0, vertical ? .06 : .02, .5, 0, vertical ? .06 : .02, -.09]]); }
    if (b.type === 'lanterns') { keys.push([t + .2, [0, vertical ? .1 : .03, .62, 0, vertical ? .06 : .02, -.09]]); keys.push([t + 1.6, [0, vertical ? .02 : .01, .56, 0, vertical ? .02 : .01, -.06]]); }
    if (b.type === 'line') keys.push([t + .3, full]);
    if (b.type === 'cta') { keys.push([t + .2, full]); keys.push([t + 2.5, [0, .02, vertical ? .82 : .8, 0, .02, -.06]]); }
  });
  const DUR = spec.dur;
  keys.push([DUR + 1, keys[keys.length - 1][1]]);
  keys.sort((a, b) => a[0] - b[0]);
  const cam = track(keys);

  const LT = LB ? (LB.at || items.map((_, i) => LB.t + 1 + i)) : [];
  const lightOn = spec.lightOn ?? (spec.beats[0].t + .6);
  let focus = .5;
  return {
    DUR,
    update(t) {
      const on = ss(seg(t, lightOn, lightOn + .8));
      U.uLit.value = .08 + .92 * on * (1 + .04 * Math.sin(7.3 * t) * Math.sin(3.1 * t));
      [[far, .85, 0], [mid, .45, .3], [near, .15, .6], [front, .05, .9]].forEach(([m, tr, d]) => { m.material.userData.u.uTrans.value = tr * ss(seg(t, lightOn + d * .4, lightOn + .4 + d * .4)); });
      crescent.material.color.setScalar(.25 + 2.0 * ss(seg(t, lightOn - .4, lightOn + .6)));
      halo.material.color.setScalar(.15 + .85 * ss(seg(t, lightOn, lightOn + 1)));
      S.key.intensity = 1.3 * (.25 + .75 * on);
      wins.forEach((m, i) => { const a = lightOn + .5 + i * .06; m.material.userData.u.uGlowLit.value = ss(seg(t, a, a + .15)); });
      // lanterns drop in and sway; light on their word
      const drop = LB ? LB.t : 0;
      lanterns.forEach((l, i) => {
        const d = eo(seg(t, drop + i * .15, drop + .9 + i * .15)), bounce = Math.sin(Math.max(0, t - drop - .9 - i * .15) * 6) * Math.exp(-Math.max(0, t - drop - .9 - i * .15) * 2.5) * .006;
        const y = l.y + (1 - d) * .32 + bounce;
        const sw = .06 * Math.sin(t * 1.1 + l.ph) * (1 - .5 * d) + .04 * (1 - d) * Math.sin(t * 6);
        for (const m of [l.L, l.glass]) { m.position.y = y; m.rotation.z = sw; }
        const at = LT[i] ?? (drop + 1.2 + i * .4);
        const k = ss(seg(t, at, at + .12)) * (1 + .7 * Math.exp(-Math.max(0, t - at) * 6) * (t > at ? 1 : 0)) * (1 + .05 * Math.sin(t * 9 + l.ph));
        l.L.material.userData.u.uGlowLit.value = k; l.glass.material.userData.u.uGlowLit.value = k;
        l.L.visible = l.glass.visible = t > drop - .1;
      });
      // texts: grow from the right edge (calligraphy) or rise (body)
      T.forEach(o => {
        if (o.after && !o.done) { o.after(o.m); o.done = true; }
        let k = o.fx === 'grow' ? eo(seg(t, o.a, o.a + .7)) : back(seg(t, o.a, o.a + .45));
        if (o.fx === 'pop') { k *= 1 - (o.o != null ? ss(seg(t, o.o, o.o + .35)) : 0); o.m.visible = k > .003; o.m.scale.set(Math.max(.0001, k), Math.max(.0001, k), 1); return; }
        if (o.o != null) k *= 1 - ss(seg(t, o.o, o.o + .35));
        o.m.visible = k > .003; o.m.scale.x = Math.max(.0001, o.fx === 'grow' ? k : Math.min(1, k)); o.m.scale.y = o.fx === 'rise' ? Math.min(1.08, .6 + .4 * k) : 1;
      });
      const p = cam(t); aim(S.cam, p, t, { hand: .0005 }); focus = Math.max(.05, p[2] - Math.min(-.03, p[5]));
    },
    S,
    post() { return { focus, aper: 6, maxCoc: 9, bloom: { strength: .5, radius: .55, threshold: 1.0 } }; },
    grade(t) { return { vig: .45, fade: Math.min(ss(seg(t, 0, .3)), 1 - ss(seg(t, DUR - .4, DUR))) }; },
  };
}
