# Whimsical music + cartoon SFX for the 4-shot kitten short (~19.4s). Shot starts: 0, 4.79, 9.58, 14.37.
import numpy as np, sys, wave
SR = 44100; T = 19.45; N = int(SR * T); rng = np.random.default_rng(12)
L = np.zeros(N); R = np.zeros(N)
lp = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
def env(n, a=.005, d=.1): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def put(t, s, v=1, pan=0):
    i = int(t * SR); e = min(N, i + len(s)); n = e - i
    if n > 0: L[i:e] += s[:n] * v * (1 - pan * .6); R[i:e] += s[:n] * v * (1 + pan * .6)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, v):
    n = int(d * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f(m) * k * t) * np.exp(-t * (3 + k)) for k, a in [(1, 1), (2, .4), (3, .15)]) * np.minimum(1, t / .004) * v
def pad(m, d, v):
    n = int(d * SR); t = np.arange(n) / SR; e = np.minimum(1, t / .5) * np.clip((d - t) / .6, 0, 1)
    return sum(np.sin(2 * np.pi * f(m + o) * t) for o in (0, 4, 7)) / 3 * e * v

# playful pizzicato for the failed jumps (0-9.6s)
mel = [67, 71, 74, 71, 72, 76, 74, 71]; t = 0.1; k = 0
while t < 9.4:
    put(t, pluck(mel[k % 8], .6, .11), pan=.3 * (-1) ** k)
    if k % 4 == 0: put(t, pluck(43 + (k // 4 % 2) * 5, 1.2, .14))
    t += 0.3; k += 1
# warm pad while the bird helps (9.6-14.4)
for i, m in enumerate([60, 65, 67, 64]): put(9.6 + i * 1.2, pad(m, 1.6, .09))
mel2 = [72, 76, 79, 77, 76, 72, 74, 76]
for i, m in enumerate(mel2): put(9.7 + i * 0.6, pluck(m, 1.0, .09))
# soaring finale (14.4-19.4): rising arpeggio + pad
for i, m in enumerate([60, 64, 67, 72, 76, 79, 84, 88]): put(14.4 + i * 0.25, pluck(m, 1.4, .1), pan=(i - 3.5) * .15)
put(14.4, pad(60, 5.0, .12)); put(16.4, pad(65, 3.0, .08))

# SFX: jump boing + soft landing (shot1 ~2.5s / 3.6s), haystack (shot2 ~7.0 / 8.0), wing flaps (shot3), wind + chimes (shot4)
def boing(t0, v=.25):
    n = int(.45 * SR); tt = np.arange(n) / SR; fr = 220 + 260 * np.exp(-tt * 6) * np.cos(tt * 40)
    put(t0, np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, .005, .2), v)
def fluff(t0, v=.6): put(t0, lp(rng.standard_normal(int(.35 * SR)), 30) * env(int(.35 * SR), .01, .1), v)
boing(2.4); fluff(3.5); boing(6.8); fluff(7.9, .8)
for i in range(6): put(12.2 + i * .28, lp(rng.standard_normal(int(.12 * SR)), 8) * np.sin(np.linspace(0, np.pi, int(.12 * SR))), .35, pan=.4 * (-1) ** i)
w = lp(rng.standard_normal(int(5 * SR)), 25) * np.sin(np.linspace(0, np.pi, int(5 * SR))) ** 2; put(14.4, w, .5)
for i, fr in enumerate([2093, 2637, 3136, 4186, 5274]):
    n = int(.9 * SR); put(17.5 + i * .1, np.sin(2 * np.pi * fr * np.arange(n) / SR) * env(n, .002, .3), .05, pan=(i - 2) * .3)

out = np.stack([L, R], 1)
for d, gn in [(.03, .3), (.05, .25), (.08, .2), (.13, .15)]:
    s = int(d * SR); out[s:] += out[:-s] * gn * .5
fn = int(.8 * SR); out[-fn:] *= np.linspace(1, 0, fn)[:, None]; out /= np.abs(out).max() * 1.1
wv = wave.open(sys.argv[1], 'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((out * 32767).astype(np.int16).tobytes()); wv.close()
