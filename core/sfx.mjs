// Zahi Film · sound effects track: places the sounds in sfx/ on the film's moments and mixes them into one WAV.
// film.json: "sfx": false to turn off, "sfxVolume": 0.5 (default). Timings follow styles/ramadan/style.js.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SR = 48000;

function readWav(file) {   // 16-bit PCM mono/stereo → Float32 mono
  const b = fs.readFileSync(file); let o = 12, ch = 1, data = null;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') ch = b.readUInt16LE(o + 10); if (id === 'data') { data = b.subarray(o + 8, o + 8 + n); break; } o += 8 + n + (n & 1); }
  const f = new Float32Array(data.length / 2 / ch);
  for (let i = 0; i < f.length; i++) { let s = 0; for (let c = 0; c < ch; c++) s += data.readInt16LE((i * ch + c) * 2); f[i] = s / ch / 32768; }
  return f;
}

const eo = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export function events(spec) {
  const E = [], add = (t, s, v = 1) => { if (t >= 0 && t < spec.dur) E.push([t, s, v]); };
  for (const b of spec.beats) {
    const t = b.t;
    if (b.type === 'open') { add(t + .1, 'whoosh', .5); add(t + (b.titleAt ?? 1.5), 'chime', .8); }
    if (b.type === 'lanterns') { add(t, 'whoosh', .8); (b.items || []).forEach((_, i) => add((b.at || [])[i] ?? t + 1 + i, 'chime', .45)); }
    if (b.type === 'line') add(t + .1, 'paper', .6);
    if (b.type === 'product') { add(t, 'whoosh', .8); add(t + .95, 'land', .8); if (b.cutout) add(t + (b.popAt ?? 1.25) + .1, 'pop', .9); if (b.caption) add(t + (b.captionAt ?? 1.2), 'paper', .5); }
    if (b.type === 'gallery') (b.items || []).slice(0, 4).forEach((_, i) => { const at = (b.at || [])[i] ?? t + .3 + i * .45; add(at, 'whoosh', .45); add(at + .95, 'land', .55); });
    if (b.type === 'counter') {
      add(t, 'whoosh', .7);
      const a = t + (b.countAt ?? .6), d = b.duration ?? 1.8, from = b.from ?? 0, to = b.to ?? 100;
      let last = from, n = 0;
      for (let s = 0; s <= 400 && n < 45; s++) { const v = Math.floor(from + (to - from) * eo(s / 400)); if (v !== last) { add(a + d * s / 400, 'tick', .5); last = v; n++; } }
      add(a + d, 'pop', .9);
    }
    if (b.type === 'phone') { add(t, 'whoosh', .7); (b.notes || b.messages || []).forEach((nt, i) => add(nt.at ?? t + 1.2 + i * .9, 'ding', .7)); }
    if (b.type === 'cta') { add(t, 'whoosh', .5); add(t + (b.titleAt ?? .4), 'chime', .9); if (b.logo) add(t + (b.logoAt ?? .3), 'pop', .8); }
  }
  return E.sort((x, y) => x[0] - y[0]);
}

export function writeSfx(spec, out) {
  const cache = {}, buf = new Float32Array(Math.ceil((spec.dur + 3) * SR));
  for (const [t, s, v] of events(spec)) {
    const w = cache[s] ??= readWav(path.join(ROOT, 'sfx', s + '.wav')), o = Math.round(t * SR);
    for (let i = 0; i < w.length && o + i < buf.length; i++) buf[o + i] += w[i] * v;
  }
  let peak = 0; for (const x of buf) peak = Math.max(peak, Math.abs(x)); const g = peak > .95 ? .95 / peak : 1;
  const pcm = Buffer.alloc(buf.length * 2); for (let i = 0; i < buf.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * g)) * 32767), i * 2);
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.concat([h, pcm]));
  return out;
}
