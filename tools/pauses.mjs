#!/usr/bin/env node
// Zahi Film · find where each spoken line starts in a voice recording.
//   node tools/pauses.mjs films/<name>/voice.wav [--lines 6] [--db -32] [--min 0.18]
// Prints every pause, then (with --lines N) the N line starts chosen at the N−1 longest pauses.
// Use the starts as the "t" of each beat in film.json; listen once and adjust by hand if a line was split oddly.
import { spawnSync } from 'child_process';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const file = args[0];
if (!file) { console.error('الاستخدام: node tools/pauses.mjs voice.wav [--lines 6]'); process.exit(2); }
const db = opt('--db', '-32'), min = opt('--min', '0.18'), lines = +opt('--lines', 0);
const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', file, '-af', `silencedetect=noise=${db}dB:d=${min}`, '-f', 'null', '-'], { encoding: 'utf8' });
const log = r.stderr || '';
const dur = +((log.match(/Duration: (\d+):(\d+):([\d.]+)/) || []).slice(1).reduce((a, v, i) => a + v * [3600, 60, 1][i], 0)).toFixed(2);
const P = []; let s = null;
for (const m of log.matchAll(/silence_(start|end): ([\d.]+)/g)) { if (m[1] === 'start') s = +m[2]; else { P.push([s ?? 0, +m[2]]); s = null; } }
if (s !== null) P.push([s, dur]);
const speechStart = P.length && P[0][0] < 0.05 ? P[0][1] : 0;
const inner = P.filter(([a, b]) => a > speechStart + 0.05 && b < dur - 0.05);
console.log(`المدة: ${dur} ث · الكلام يبدأ عند ${speechStart.toFixed(2)} ث`);
console.log('الوقفات (بداية–نهاية، الطول):');
for (const [a, b] of inner) console.log(`  ${a.toFixed(2)}–${b.toFixed(2)}  (${(b - a).toFixed(2)})`);
if (lines > 1) {
  const cuts = [...inner].sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, lines - 1).sort((x, y) => x[0] - y[0]);
  const starts = [speechStart, ...cuts.map(c => c[1])];
  console.log(`\nبدايات السطور (${lines}):`);
  starts.forEach((t, i) => console.log(`  سطر ${i + 1}: ${t.toFixed(2)}`));
  console.log(JSON.stringify(starts.map(t => +t.toFixed(2))));
}
