// Zahi Film player: loads film.json from the film folder, builds its style, exposes the render contract (READY, DUR, render(t)).
import * as THREE from 'three';
import { Pipe } from '/core/paper/post.js';
const base = location.pathname.replace(/index\.html$/, '');
const spec = await (await fetch(base + 'film.json')).json();
const [W, H] = spec.size || [1080, 1920], SSAA = +(new URLSearchParams(location.search).get('ssaa') || spec.ssaa || 1);
await Promise.all(['700 40px ArefRuqaa', '700 40px ReemKufi', '800 40px Tajawal', '400 40px Amiri'].map(f => document.fonts.load(f, 'رمضان abc ١٢٣')));
const { build } = await import(`/styles/${spec.style}/style.js`);
// pictures the film uses (logo, products): loaded once, before the first frame
const srcs = new Set([spec.logo, ...spec.beats.flatMap(b => [b.logo, b.src, b.cutout !== 'auto' && b.cutout, ...(b.type === 'gallery' ? (b.items || []).map(i => i.src || i) : [])])].filter(Boolean));
const images = {};
await Promise.all([...srcs].map(async src => { const im = new Image(); im.src = base + src; try { await im.decode(); images[src] = im; } catch { console.warn('optional file missing: ' + src); } }));
const canvas = document.getElementById('c'); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
const F = build(spec, { images });
window.DUR = spec.dur;
window.render = t => { F.update(t); pipe.shot(F.S.scene, F.S.cam, F.post(), pipe.rtA); pipe.final({ ...F.grade(t), mixB: 0 }); };
window.READY = true;
