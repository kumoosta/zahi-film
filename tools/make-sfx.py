# Zahi Film sound effects: synthesised from scratch (no samples), released with the repo under MIT.
import numpy as np, wave, sys
SR = 48000; rng = np.random.default_rng(7)
def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * .89
    fade = min(len(x), 240); x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(f'{sys.argv[1]}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def t(d): return np.arange(int(SR * d)) / SR
def lp(x, a):  # one-pole low-pass, a in (0,1) per-sample or array
    y = np.zeros_like(x); s = 0.; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def bp(x, a1, a2): return lp(x, a1) - lp(x, a2)
# whoosh: noise through a sweeping band, swelling then gone
d = .7; tt = t(d); env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2.2
sweep = .02 + .16 * np.sin(np.pi * tt / d) ** 2
n = rng.standard_normal(len(tt)); save('whoosh', bp(n, sweep, sweep * .25) * env)
# paper: a short dry rustle of card
d = .32; tt = t(d); n = rng.standard_normal(len(tt)) * (rng.random(len(tt)) < .25)
env = np.exp(-tt * 14) * (1 - np.exp(-tt * 400)); save('paper', bp(n, .5, .06) * env)
# chime: soft bell (inharmonic partials), long tail
d = 2.2; tt = t(d); f = 1046.5
x = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * k) for r, a, k in [(1, 1, 2.2), (2.01, .45, 3.5), (2.76, .3, 5), (5.4, .12, 9), (.5, .25, 1.8)])
save('chime', x * (1 - np.exp(-tt * 900)))
# pop: a little paper pop (pitch drop)
d = .16; tt = t(d); ph = 2 * np.pi * np.cumsum(170 + 520 * np.exp(-tt * 40)) / SR
save('pop', np.sin(ph) * np.exp(-tt * 30) + .15 * rng.standard_normal(len(tt)) * np.exp(-tt * 120))
# ding: phone notification, two soft marimba-like notes
d = 1.0; tt = t(d)
def note(f, at):
    s = np.clip(tt - at, 0, None); on = tt >= at
    return on * (np.sin(2 * np.pi * f * s) + .3 * np.sin(2 * np.pi * f * 4 * s) * np.exp(-s * 30)) * np.exp(-s * 6)
save('ding', note(1318.5, 0) + .9 * note(1760, .11))
# tick: a mechanical click (odometer)
d = .05; tt = t(d); save('tick', (np.sin(2 * np.pi * 2400 * tt) * .6 + rng.standard_normal(len(tt)) * .4) * np.exp(-tt * 260))
# land: soft thump of something settling
d = .3; tt = t(d); ph = 2 * np.pi * np.cumsum(70 + 60 * np.exp(-tt * 25)) / SR
save('land', np.sin(ph) * np.exp(-tt * 18) + bp(rng.standard_normal(len(tt)), .3, .05) * np.exp(-tt * 60) * .5)
print('ok')
