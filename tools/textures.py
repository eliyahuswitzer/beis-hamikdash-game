"""Paints the seamless stone, marble, wood and plaster textures in ../textures. Needs numpy and Pillow. Run: python3 textures.py [name ...]"""
import sys, os, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'textures')

def spectrum(n, seed, beta, lo=1, hi=1e9, stretch=(1, 1)):
    """Seamless noise with a power-law spectrum, scaled to mean 0 and deviation 1. `stretch` makes it longer along x or y."""
    r = np.random.default_rng(seed); fy = np.fft.fftfreq(n)[:, None] * n * stretch[1]; fx = np.fft.rfftfreq(n)[None] * n * stretch[0]
    f = np.hypot(fx, fy); f[0, 0] = 1; a = f ** (-beta) * (f >= lo) * (f <= hi); a[0, 0] = 0
    v = np.fft.irfft2(np.fft.rfft2(r.standard_normal((n, n), dtype=np.float32)) * a, s=(n, n)).astype(np.float32); return v / v.std()
def warp(v, dx, dy):
    n = v.shape[0]; y, x = np.mgrid[0:n, 0:n]; return v[(y + dy).astype(int) % n, (x + dx).astype(int) % n]
def soft(v, r):
    """Seamless box blur, twice."""
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.concatenate([np.take(v, range(-r, 0), ax), v, np.take(v, range(r + 1), ax)], ax), ax); n = v.shape[ax]; v = (np.take(c, np.arange(2 * r, 2 * r + n), ax) - np.take(c, np.arange(n) - 0, ax)) / (2 * r)
    return v
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
step = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def tint(c, l): return c[None, None] * (1 + l[..., None])
def lerp(a, b, t): return a + (b - a) * t[..., None]
def save(name, col, height, strength, q=86):
    n = height.shape[0]; Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=q, subsampling=0)
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength; dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength; l = np.sqrt(dx * dx + dy * dy + 1)
    Image.fromarray((np.stack([-dx / l, dy / l, 1 / l], -1) * 127.5 + 127.5).astype(np.uint8)).save(f'{OUT}/{name}-n.jpg', quality=80, subsampling=2); print(name, n, [os.path.getsize(f'{OUT}/{name}{s}.jpg') // 1024 for s in ('', '-n')], 'KB')

def courses(n, rows, per, seed, jitter=.3):
    """Distance to the nearest joint, a random number per block and the position inside it, for stones laid in courses."""
    r = np.random.default_rng(seed); d = np.empty((n, n), np.float32); idn = np.empty((n, n), np.float32); idm = np.empty((n, n), np.float32); h = n / rows; yy = np.arange(n) + .5
    wob = spectrum(n, seed + 5, 1.6, 3, 60) * n / 2048 * 1.6
    for k in range(rows):
        p = per + int(r.integers(-1, 2)) if per > 2 else per; cut = (np.arange(p) + (r.random(p) - .5) * jitter * 1.6 + r.random()) / p * n; cut = np.sort(cut % n); y0, y1 = int(round(k * h)), int(round((k + 1) * h)); x = np.arange(n) + .5 + wob[y0:y1]; i = np.searchsorted(cut, x.ravel() % n).reshape(x.shape)
        c = np.concatenate([[cut[-1] - n], cut, [cut[0] + n]]); xm = x % n; dx = np.minimum(xm - c[i], c[i + 1] - xm); ys = (yy[y0:y1] - k * h)[:, None] + wob[y0:y1][:, ::-1] * .6; d[y0:y1] = np.minimum(dx, np.minimum(ys, h - ys)); v = r.random(p + 1); v[-1] = v[0]; u = r.random(p + 1); u[-1] = u[0]; idn[y0:y1] = v[i]; idm[y0:y1] = u[i]
    return d, idn, idm

def stone():  # ashlar with a drafted margin round a slightly raised face
    n = 2048; d, a, b = courses(n, 8, 4, 11); s = n / 2048; big = spectrum(n, 1, 1.5, 2); mid = spectrum(n, 2, 1.1, 20); fine = spectrum(n, 3, .35, 120); pit = step(1.5, 2.6, spectrum(n, 4, .55, 60, 500)); chips = spectrum(n, 6, .9, 30)
    e = d + chips * 1.6 * s; joint = 1 - step(1.5 * s, 5 * s, e); margin = step(20 * s, 27 * s, d + mid * 1.2); tool = np.sin((np.mgrid[0:n, 0:n][1] + np.mgrid[0:n, 0:n][0] * .6) * .42 + mid * 1.5) * (1 - margin)
    layer = spectrum(n, 7, 1.3, 4, 1e9, (.3, 1)); c = lerp(tint(rgb('#dccaa8'), (a - .5) * .2), tint(rgb('#cfba98'), (b - .5) * .16), step(.3, .9, b)); c = c * (1 + .045 * big + .04 * mid + .03 * fine)[..., None]
    c = lerp(c, tint(rgb('#bb9a70'), .05 * mid), .32 * step(.4, 2.2, layer + (a - .5))); c = lerp(c, tint(rgb('#efe2c6'), .03 * fine), .4 * step(.6, 2.4, -big + mid * .4)); c *= (1 - .24 * pit - .4 * joint)[..., None]; c = lerp(c, c * rgb('#f3e9d8')[None, None], 1 - margin * 1.)
    save('stone', c, margin * 1.5 + (1 - joint) * 2.2 + .16 * mid * margin + .1 * fine + .12 * tool - pit * .8 + big * .12, 1.05)

def pave():  # worn flagstones, polished by feet
    n = 2048; d, a, b = courses(n, 6, 4, 23, .55); big = spectrum(n, 21, 1.6, 2); mid = spectrum(n, 22, 1.2, 16); fine = spectrum(n, 23, .4, 120); pit = step(1.9, 2.9, spectrum(n, 24, .6, 50, 500)); e = d + spectrum(n, 26, 1, 24) * 2.2
    joint = 1 - step(2, 6.5, e); edge = step(4, 30, e); vein = warp(spectrum(n, 27, 1.5, 4), mid * 12, big * 30); v = 1 - step(0, .05, np.abs(vein))
    c = lerp(tint(rgb('#d2c3a7'), (a - .5) * .17), tint(rgb('#c3b195'), (b - .5) * .14), step(.35, .8, b)); c = c * (1 + .04 * big + .035 * mid + .02 * fine)[..., None]; c = lerp(c, tint(rgb('#a98d68'), .04 * mid), .25 * v * step(.4, .7, a)); c = lerp(c, tint(rgb('#e6dac2'), .02 * fine), .35 * step(.5, 2, big)); c *= (1 - .18 * pit - .36 * joint - .06 * (1 - edge))[..., None]
    save('pave', c, edge * 1.1 + (1 - joint) * 1.6 + .22 * mid + .05 * fine - pit * .5 + big * .35, .8)

def veins(n, seed, f, w):
    m = spectrum(n, seed, 2, 2, 40); o = spectrum(n, seed + 1, 2, 2, 40); out = np.zeros((n, n), np.float32)
    for k in range(3): v = warp(spectrum(n, seed + 2 + k, 1.5, 2 + k * 2, 90), m * n * .035, o * n * .035); out = np.maximum(out, (1 - step(0, w * (1 + k * .4), np.abs(v))) * (.5 + .5 * step(-1, 1, warp(m, 90 * k, 300))) * (1 - k * .25))
    return out * f
def marble():
    n = 1024; v = veins(n, 31, 1, .07); cl = spectrum(n, 40, 1.8, 1); f = spectrum(n, 41, .8, 30); c = tint(rgb('#eee7da'), .022 * cl + .01 * f); c = lerp(c, tint(rgb('#d9cdb9'), .02 * f), .55 * step(0, 1.8, cl)); c = lerp(c, tint(rgb('#a39279'), 0 * f), .5 * v); save('marble', c, -v * .1 + .02 * f, .5, 88)
def heichal():  # the courses that look like waves of the sea: white and pale blue-green in turn
    n = 2048; d, a, b = courses(n, 8, 3, 51, .2); v = veins(n, 52, 1, .06); cl = spectrum(n, 60, 1.8, 1); f = spectrum(n, 61, .8, 40); row = np.repeat((np.arange(8) % 2 == 1), n // 8)[:, None] * np.ones((1, n), np.float32)
    white = tint(rgb('#f3efe6'), .016 * cl + .008 * f + (a - .5) * .05); sea = tint(rgb('#9db3c6'), .035 * cl + .01 * f + (b - .5) * .12); c = lerp(white, sea, row.astype(np.float32)); c = lerp(c, lerp(tint(rgb('#b9ad9b'), 0 * f), tint(rgb('#e9f0ef'), 0 * f), row.astype(np.float32)), .5 * v); joint = 1 - step(.8, 3, d); c *= (1 - .35 * joint)[..., None]; save('heichal', c, (1 - joint) * 1.2 - v * .06 + .02 * f, .7, 88)
def cedar():
    n = 1024; y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n; w = spectrum(n, 71, 1.8, 1, 40, (3, 1)); board = np.floor(y * 4); by = (y * 4) % 1; off = np.array([.1, .7, .35, .9])[board.astype(int)]; ring = np.sin((y * 60 + off * 40 + w * 1.6 + np.sin(2 * np.pi * (x + off)) * 1.2) * np.pi / 3) ; g = spectrum(n, 73, .5, 20, 1e9, (14, .8)); g2 = spectrum(n, 74, 1.1, 6, 1e9, (8, 1)); gap = 1 - step(.006, .03, np.minimum(by, 1 - by))
    c = lerp(tint(rgb('#8c6444'), .05 * g + .06 * g2 + (off - .5) * .2)[:, :], tint(rgb('#5f3f2a'), .06 * g), .55 * step(-.2, 1, ring + g * .15)); c *= (1 - .7 * gap)[..., None]; save('cedar', c, .3 * ring * .3 + .22 * g + .1 * g2 - gap * 5, .7)
def lime():  # smooth limewash, for the mizbeach, the steps and the cornices
    n = 1024; b = spectrum(n, 81, 1.6, 2); m = spectrum(n, 82, 1.1, 12); f = spectrum(n, 83, .4, 80); brush = spectrum(n, 84, .8, 10, 1e9, (.25, 1.6)); c = tint(rgb('#ece4d3'), .022 * b + .018 * m + .012 * f + .016 * brush); c = lerp(c, tint(rgb('#d8c6a4'), .02 * f), .3 * step(.8, 2.4, b + m * .4)); save('lime', c, .25 * m + .1 * f + .16 * brush + .3 * b, .55)
ALL = dict(stone=stone, pave=pave, marble=marble, heichal=heichal, cedar=cedar, lime=lime)
os.makedirs(OUT, exist_ok=True)
for k in sys.argv[1:] or ALL: ALL[k]()
