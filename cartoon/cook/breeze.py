# Soft natural breeze ambience (filtered noise with slow gusts), stereo WAV. usage: breeze.py out.wav seconds
import numpy as np, sys, wave
SR = 44100; T = float(sys.argv[2]); N = int(SR * T); rng = np.random.default_rng(5)
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def ch(seed):
    r = np.random.default_rng(seed); n = r.standard_normal(N)
    body = lp(lp(n, 40), 40)              # low rumble/whoosh
    air = lp(n, 6) - lp(n, 60)            # soft airy hiss
    t = np.arange(N) / SR
    gust = 0.55 + 0.25 * np.sin(2 * np.pi * 0.13 * t + seed) + 0.2 * np.sin(2 * np.pi * 0.31 * t + 2 * seed)
    return (body * 3 + air * 0.35) * gust
out = np.stack([ch(1), ch(2)], 1)
fade = np.minimum(1, np.arange(N) / (1.0 * SR)) * np.minimum(1, (N - np.arange(N)) / (0.8 * SR))
out *= fade[:, None]; out /= np.abs(out).max()
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767 * 0.9).astype(np.int16).tobytes()); w.close()
