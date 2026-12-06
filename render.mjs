#!/usr/bin/env node
// Zahi Film · one command: node render.mjs films/<name> [--workers 3] [--fps 30] [--preview]
// Renders every frame with the GPU (headless Chrome), then adds the voice/music from film.json and normalises loudness.
// Output: films/<name>/<name>.mp4
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : null;
if (!dir || !fs.existsSync(path.join(dir, 'film.json'))) { console.error('الاستخدام: node render.mjs films/<اسم الفيلم>   (المجلد لازم يكون فيه film.json)'); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(path.join(dir, 'film.json'), 'utf8'));
if (!fs.existsSync(path.join(dir, 'index.html'))) fs.copyFileSync(path.join(ROOT, 'core/template/index.html'), path.join(dir, 'index.html'));
const [W, H] = spec.size || [1080, 1920];
const preview = args.includes('--preview');
const fps = +(opt('--fps', preview ? 12 : spec.fps || 30)), workers = opt('--workers', '3');
const name = path.basename(dir), outV = path.join(dir, 'out', 'video.mp4'), final = path.join(dir, `${name}${preview ? '-preview' : ''}.mp4`);

const ff = spawnSync('ffmpeg', ['-version']); if (ff.status !== 0) { console.error('ffmpeg مو مثبت. ثبته وتأكد إن أمر ffmpeg يشتغل من الطرفية.'); process.exit(2); }

console.log(`🎬 ${name}: ${W}x${H} · ${fps} fps · ${spec.dur}s`);
const r = spawnSync(process.execPath, [path.join(ROOT, 'core/render/video.mjs'), dir, '--fps', String(fps), '--workers', workers, '--size', `${W}x${H}`, '--out', outV], { stdio: 'inherit', cwd: ROOT });
if (r.status !== 0) process.exit(r.status || 1);

// sound: your voice (compressed), music under it, and the paper sound effects on the film's moments
const tracks = [];
if (spec.voice && fs.existsSync(path.join(dir, spec.voice))) tracks.push([path.join(dir, spec.voice), 'acompressor=threshold=-20dB:ratio=3:attack=5:release=80']);
if (spec.music && fs.existsSync(path.join(dir, spec.music))) tracks.push([path.join(dir, spec.music), `volume=${spec.musicVolume ?? 0.12}`]);
if (spec.sfx !== false) { const { writeSfx } = await import('./core/sfx.mjs'); tracks.push([writeSfx(spec, path.join(dir, 'out', 'sfx.wav')), `volume=${spec.sfxVolume ?? (spec.voice ? 0.35 : 0.6)}`]); }
let ffArgs;
if (!tracks.length) ffArgs = ['-y', '-loglevel', 'error', '-i', outV, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', final];
else {
  const ins = tracks.flatMap(([f]) => ['-i', f]);
  const graph = tracks.map(([, fx], i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,${fx}[a${i}]`).join(';') + ';' +
    tracks.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${tracks.length}:duration=longest:normalize=0,atrim=0:${spec.dur},loudnorm=I=-14:TP=-1.5:LRA=11[a]`;
  ffArgs = ['-y', '-loglevel', 'error', '-i', outV, ...ins, '-filter_complex', graph, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', final];
}
const m = spawnSync('ffmpeg', ffArgs, { stdio: 'inherit' });
if (m.status !== 0) { console.error('فشل دمج الصوت. الفيديو بدون صوت هنا: ' + outV); process.exit(1); }
console.log(`✅ Done: ${final}`);
