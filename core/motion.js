// Zahi Film · motion phrases (v0.4)
// One idea from the Disney principles, rebuilt for code: every move is a phrase — a small move the other way
// (anticipation), the action on an eased curve, then a settle that overshoots a little and calms (follow through).
// How big each part is comes from the film's intent (النية), not from numbers typed by hand.
import { clamp, seg, ss } from './paper/lib.js';

// النيات · starting values, tuned by eye on real films; energy 0.5 = the table as written
// dur: main move (s) · ant: anticipation (share of the distance) · over: overshoot on landing (share)
// settle: time to calm (s) · curve: the action's easing · lag: follower delay (frames) · hold: least time a text stays (s)
// squash: stretch on fast moves (texts and cards only, never the product)
export const INTENTS = {
  'فخم':   { dur: 1.05, ant: .03, over: .012, settle: .5,  curve: 'smooth', lag: 5,   hold: 1.2, squash: 0 },
  'هادئ':  { dur: 1.4,  ant: .02, over: 0,    settle: .6,  curve: 'sine',   lag: 7,   hold: 1.4, squash: 0 },
  'حماسي': { dur: .5,   ant: .10, over: .08,  settle: .3,  curve: 'out',    lag: 2.5, hold: .9,  squash: .14 },
  'عاجل':  { dur: .32,  ant: .06, over: .04,  settle: .2,  curve: 'expo',   lag: 1.5, hold: .8,  squash: .07 },
};
export const DEFAULT_INTENT = 'فخم';

const CURVES = {
  smooth: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,   // slow in, slow out
  sine: u => .5 - .5 * Math.cos(Math.PI * u),
  out: u => 1 - Math.pow(1 - u, 3),
  expo: u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u),
};

// profile(intent, energy): the numbers for one intent; energy scales anticipation, overshoot and squash together
// (0 = none, 0.5 = as in the table, 1 = double, capped so it never turns theatrical)
export function profile(intent = DEFAULT_INTENT, energy = .5) {
  const base = INTENTS[intent];
  if (!base) throw new Error(`unknown intent "${intent}": use one of ${Object.keys(INTENTS).join('، ')}`);
  const k = clamp(energy, 0, 1) * 2;
  return { ...base, name: intent, energy, ant: Math.min(.15, base.ant * k), over: Math.min(.12, base.over * k), squash: Math.min(.2, base.squash * k) };
}

// phrase value at time t for a move that starts at `at`: −ant … 0 → 1 (+over) → 1.
// The anticipation is taken out of the move's own time, so a phrase never starts later or ends later than asked.
export function phrase(t, at, P, o = {}) {
  const dur = o.dur ?? P.dur, ant = o.ant ?? P.ant, over = o.over ?? P.over, settle = o.settle ?? P.settle;
  const curve = CURVES[o.curve || P.curve] || CURVES.smooth;
  const u = t - at;
  if (u <= 0) return 0;
  const antT = ant > 0 ? Math.min(.22, dur * .22) : 0;
  if (u < antT) return -ant * ss(u / antT);
  if (u < dur) { const v = curve((u - antT) / (dur - antT)); return -ant + (1 + over + ant) * v; }
  if (over <= 0) return 1;
  const s = (u - dur) / settle;
  if (s >= 1) return 1;
  return 1 + over * Math.cos(Math.PI * 1.5 * s) * (1 - ss(s));
}

// speed of a phrase in units of "its whole distance per its own duration" (≈1 for an average move)
export function speed(t, at, P, o = {}) {
  const h = 1 / 120, dur = o.dur ?? P.dur;
  return (phrase(t + h, at, P, o) - phrase(t - h, at, P, o)) / (2 * h) * dur;
}

// squash and stretch along the move, keeping the area (width × height = 1)
export function stretch(t, at, P, o = {}) {
  const sq = o.squash ?? P.squash;
  if (!sq) return { along: 1, across: 1 };
  const v = speed(t, at, P, o), k = clamp(Math.abs(v) / 2.2, 0, 1);
  const along = 1 + sq * k;
  return { along, across: 1 / along };
}

// follow: the same phrase for a lighter part that trails behind (overlapping action)
// weight 0..1: how light it is; lighter = later and swings further
export function follow(P, weight = .5) {
  const w = clamp(weight, 0, 1);
  return { delay: P.lag / 30 * (.5 + w), P: { ...P, over: Math.min(.15, P.over * (1 + w)), settle: P.settle * (1 + .5 * w) } };
}

// texts: the least time a line should stay readable, from its word count
export function readTime(str, P) { const n = String(str || '').trim().split(/\s+/).filter(Boolean).length; return Math.max(P.hold, .4 + .25 * n); }
