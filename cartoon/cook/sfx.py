# ASMR cooking sounds + soft lo-fi music box for the 30s honey-pancake short.
import numpy as np, sys, wave
SR = 44100; T = 30.0; N = int(SR * T)
rng = np.random.default_rng(4)
L = np.zeros(N); R = np.zeros(N)

def lp(x, k):  # moving-average low-pass
    return np.convolve(x, np.ones(k) / k, 'same')
def hp(x, k): return x - lp(x, k)
def put(t, s, v=1.0, pan=0.0):
    i = int(t * SR); e = min(N, i + len(s)); n = e - i
    if n > 0: L[i:e] += s[:n] * v * (1 - pan * 0.6); R[i:e] += s[:n] * v * (1 + pan * 0.6)
def env(n, a=0.005, d=0.1):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def noise(sec): return rng.standard_normal(int(sec * SR))

# --- music box bed (quiet) ---
def tone(f, dur, v):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 3) * np.minimum(1, t / 0.004) * v
mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
bass = [48, 53, 45, 43]
beat = 60 / 84
k = 0; t = 0.2
while t < T - 1:
    m = mel[k % len(mel)]; put(t, tone(440 * 2 ** ((m - 69) / 12), 1.4, 0.05), pan=0.3 * np.sin(k))
    if k % 4 == 0: put(t, tone(440 * 2 ** ((bass[(k // 4) % 4] - 69) / 12), 2.5, 0.06))
    t += beat; k += 1

# --- shot 1: egg tap, crack, plop, sugar ---
for tt in (1.25, 1.42): put(tt, hp(noise(0.03), 4) * env(int(0.03 * SR), 0.001, 0.008), 0.5)
c = hp(noise(0.25), 3); c *= (rng.random(len(c)) < 0.06) * 3 + 0.3; put(1.55, lp(c, 2) * env(len(c), 0.001, 0.06), 0.55)
n = int(0.25 * SR); tt = np.arange(n) / SR; plop = np.sin(2 * np.pi * (300 - 900 * tt) * tt) * env(n, 0.002, 0.05); put(2.15, plop, 0.5)
s = hp(noise(1.6), 3) * (0.6 + 0.4 * rng.random(int(1.6 * SR))); s *= np.minimum(1, np.arange(len(s)) / (0.1 * SR)) * np.minimum(1, (len(s) - np.arange(len(s))) / (0.2 * SR)); put(3.05, s, 0.09)

# --- shot 2: whisk scrapes (5-10s) ---
for i in range(int(5 * 3.2)):
    tt = 5.0 + i / 3.2; n = int(0.16 * SR); x = hp(noise(0.16), 3) * np.sin(np.linspace(0, np.pi, n)) ** 2
    put(tt, x, 0.12, pan=0.5 * (-1) ** i)
    put(tt + 0.05, lp(noise(0.2), 60) * np.sin(np.linspace(0, np.pi, int(0.2 * SR))), 0.35)  # liquid slosh

# --- sizzle bed (10-25s) ---
def sizzle(sec, dens):
    n = int(sec * SR); base = hp(noise(sec), 2) * 0.25
    imp = (rng.random(n) < dens) * rng.standard_normal(n) * 2.5
    cr = np.convolve(imp, np.exp(-np.arange(200) / 25), 'same')
    return base + hp(cr, 3)
sz = sizzle(15, 0.004); a = np.ones(len(sz))
tt = np.arange(len(sz)) / SR
a *= np.clip(tt / 0.6, 0, 1) * (0.5 + 0.5 * np.clip((tt - 2.2) / 1.0, 0, 1)) * np.clip((15 - tt) / 1.0, 0, 1)
put(10.2, sz * a, 0.1)
# batter pour gurgle 12-14.4
x = lp(noise(2.4), 80) * (1 + 0.5 * np.sin(2 * np.pi * 7 * np.arange(int(2.4 * SR)) / SR)); x *= np.sin(np.linspace(0, np.pi, len(x))); put(12.0, x, 1.2)
# bubble pops 15-20
for i in range(26):
    tt0 = 15.3 + rng.random() * 4.4; n = int(0.03 * SR); f = 900 + rng.random() * 900
    put(tt0, np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.001, 0.008), 0.18, pan=rng.random() - 0.5)

# --- shot 5: flip whoosh + landing thump + sizzle burst ---
n = int(0.6 * SR); w = lp(noise(0.6), 12) * np.sin(np.linspace(0, np.pi, n)) ** 2; put(21.25, w, 0.9)
n = int(0.3 * SR); tt = np.arange(n) / SR; put(22.4, np.sin(2 * np.pi * 70 * tt) * env(n, 0.002, 0.07), 0.6)
put(22.4, sizzle(1.5, 0.02) * env(int(1.5 * SR), 0.005, 0.5), 0.25)

# --- shot 6: honey drizzle + sparkle ---
x = lp(noise(2.9), 150) * (1 + 0.6 * np.sin(2 * np.pi * 3 * np.arange(int(2.9 * SR)) / SR)); x *= np.sin(np.linspace(0, np.pi, len(x))); put(25.6, x, 2.2)
for i, f in enumerate([2093, 2637, 3136, 4186]):
    n = int(0.8 * SR); put(28.6 + i * 0.09, np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.002, 0.25), 0.06, pan=(i - 1.5) * 0.4)

out = np.stack([L, R], 1)
fn = int(0.8 * SR); out[-fn:] *= np.linspace(1, 0, fn)[:, None]
out /= np.abs(out).max() * 1.1
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
