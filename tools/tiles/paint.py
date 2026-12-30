#!/usr/bin/env python3
"""블록 재질 그림을 만든다: 색(tiles_color.webp)과 요철·거칠기(tiles_relief.webp), 이름 순서(src/data/tiles.js).
   python3 tools/tiles/paint.py [이름 ...]   이름을 주면 미리보기(/tmp/tiles.png)만 만든다. numpy, Pillow 필요."""
import sys, os, json, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
S, OUT, K = 512, 256, 16.0                      # 작업 크기, 저장 크기, 그림 단위(32칸)당 픽셀
Y, X = np.mgrid[0:S, 0:S] / K + 0.5 / K
_f = np.fft.fftfreq(S) * S; FR = np.hypot(*np.meshgrid(_f, _f))
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def blur(a, s):                                 # s: 그림 단위. 이음매 없이 번진다
    if a.ndim == 3: return np.stack([blur(a[..., i], s) for i in range(a.shape[2])], -1)
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * FR * s * K / S) ** 2)))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(a - b) != 2 else t)
class T:
    def __init__(s, name):
        s.r = np.random.default_rng(zlib.crc32(name.encode())); s.c = np.ones((S, S, 3)) * .5; s.h = np.zeros((S, S)); s.a = np.ones((S, S)); s.q = np.ones((S, S)) * .85; s.m = np.zeros((S, S)); s.cut = False
    def noise(s, f, sx=1, sy=1):                # f: 타일 하나에 들어가는 무늬 수. 평균 0, 표준편차 1
        fx, fy = np.meshgrid(_f * sx, _f * sy); d = np.hypot(fx, fy); w = np.exp(-((d - f) / (f * .45 + .4)) ** 2); w[0, 0] = 0
        n = np.real(np.fft.ifft2(np.fft.fft2(s.r.standard_normal((S, S))) * w)); return (n - n.mean()) / n.std()
    def fbm(s, f, o=4, g=.55, **k): n = sum(s.noise(f * 2 ** i, **k) * g ** i for i in range(o)); return n / n.std()
    def ramp(s, cols, t):                       # t: 0..1
        C = np.array([hexc(c) for c in cols]); u = np.clip(t, 0, 1) * (len(C) - 1); i = np.minimum(u.astype(int), len(C) - 2); f = u - i; return C[i] * (1 - f[..., None]) + C[i + 1] * f[..., None]
    def base(s, cols, f=3, o=4, g=.55, amp=.24, h=.25, **k): n = s.fbm(f, o, g, **k); s.c = s.ramp(cols, .5 + n * amp); s.h = s.h + n * h; s.n = n; return s
    def put(s, m, col=None, a=1, h=None, q=None, metal=None):
        if col is not None: s.c = mix(s.c, hexc(col) if isinstance(col, str) else col, m * a)
        if h is not None: s.h = s.h + m * h
        if q is not None: s.q = mix(s.q, q, m)
        if metal is not None: s.m = mix(s.m, metal, m)
        return s
    def lvl(s, m, h): s.h = s.h * (1 - m) + h * m; return s
    def box(s, x, y, w, h, r=1, soft=.35, wob=0):       # 둥근 네모의 (덮임, 안쪽 거리)
        dx = (X - x - w / 2 + 16) % 32 - 16; dy = (Y - y - h / 2 + 16) % 32 - 16
        if np.ndim(wob) or wob: dx = dx + wob; 
        qx, qy = np.abs(dx) - w / 2 + r, np.abs(dy) - h / 2 + r; d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
        return ss(soft / 2, -soft / 2, d), -d
    def disc(s, x, y, r, soft=.3, sx=1, sy=1): dx = ((X - x + 16) % 32 - 16) * sx; dy = ((Y - y + 16) % 32 - 16) * sy; d = np.hypot(dx, dy) - r; return ss(soft / 2, -soft / 2, d), -d
    def line(s, x0, y0, x1, y1, w, soft=.3):
        best = np.full((S, S), 1e9)
        for ox in (-32, 0, 32):
            for oy in (-32, 0, 32):
                ax, ay = X - x0 - ox, Y - y0 - oy; bx, by = x1 - x0, y1 - y0; t = np.clip((ax * bx + ay * by) / (bx * bx + by * by + 1e-9), 0, 1); best = np.minimum(best, np.hypot(ax - bx * t, ay - by * t))
        return ss(w / 2 + soft / 2, w / 2 - soft / 2, best), best
    def cells(s, n, jit=.8, stretch=(1, 1)):       # 돌 무늬: (가장자리까지 거리, 칸 번호)
        g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + .5; p = (g + (s.r.random(g.shape) - .5) * jit) * 32 / n
        d1 = np.full((S, S), 1e9); d2 = d1.copy(); idx = np.zeros((S, S), int); wx = s.noise(5) * .22; wy = s.noise(5) * .22
        for i, (a, b) in enumerate(p):
            d = np.hypot(((X + wx - a + 16) % 32 - 16) * stretch[0], ((Y + wy - b + 16) % 32 - 16) * stretch[1]); c = d < d1; d2 = np.where(c, d1, np.minimum(d2, d)); d1 = np.where(c, d, d1); idx = np.where(c, i, idx)
        return (d2 - d1) / 2, idx
    def rnd(s, idx, n=256): return s.r.random(n)[idx % n]
    def rivet(s, x, y, r=1.1, col=None): m, d = s.disc(x, y, r); m2, _ = s.disc(x, y, r + .45, .6); s.c = mix(s.c, s.c * .55, m2 * (1 - m)); dome = np.sqrt(np.clip(1 - ((r - d) / r) ** 2, 0, 1)); s.c = mix(s.c, s.c * 1.12 if col is None else hexc(col), m); s.h = s.h + m * dome * r * .8; return s
    def frame(s, w, r=.6, h=.7, tint=1.1):
        _, d = s.box(0, 0, 32, 32, .01); e = ss(w + .25, w - .25, d); g = np.exp(-((d - w - .35) / .3) ** 2); s.c = s.c * (1 + (tint - 1) * e)[..., None] * (1 - .5 * g)[..., None]; s.h = s.h + e * h * ss(0, .5, d); return s
    def blobs(s, n, cols, lo, hi, a=.6, h=0, sx=1, sy=1, soft=.8):
        for _ in range(n): m, d = s.disc(s.r.random() * 32, s.r.random() * 32, lo + s.r.random() * (hi - lo), soft, sx, sy); s.put(m, cols[s.r.integers(len(cols))], a, h)
        return s
    def strokes(s, n, cols, l, w, ang, spread, a=.8, h=.25, dark=.0):   # 붓 자국(풀, 나뭇결, 천)
        im = Image.new('RGBA', (S * 2, S * 2)); hh = Image.new('L', (S * 2, S * 2)); D, E = ImageDraw.Draw(im), ImageDraw.Draw(hh); q = S * 2 / 32
        for _ in range(n):
            x, y, t, L, W = s.r.random() * 32, s.r.random() * 32, ang + (s.r.random() - .5) * spread, l * (.6 + s.r.random() * .8), w * (.6 + s.r.random() * .8); c = hexc(cols[s.r.integers(len(cols))]) * (.92 + s.r.random() * .16); dx, dy = np.cos(t), np.sin(t); bend = (s.r.random() - .5) * L * .3
            pts = [(x - dy * W / 2, y + dx * W / 2), (x + dx * L * .55 - dy * (W * .4 + bend), y + dy * L * .55 + dx * (W * .4 + bend)), (x + dx * L, y + dy * L), (x + dx * L * .55 + dy * (W * .4 - bend), y + dy * L * .55 - dx * (W * .4 - bend)), (x + dy * W / 2, y - dx * W / 2)]
            f = tuple(int(np.clip(v, 0, 1) * 255) for v in c) + (int(a * 255),); z = int(120 + s.r.random() * 135)
            for ox in (-32, 0, 32):
                for oy in (-32, 0, 32):
                    P = [((u + ox) * q, (v + oy) * q) for u, v in pts]
                    if max(p[0] for p in P) < 0 or min(p[0] for p in P) > S * 2 or max(p[1] for p in P) < 0 or min(p[1] for p in P) > S * 2: continue
                    if dark: D.polygon([(u + q * .22, v + q * .3) for u, v in P], fill=(12, 20, 10, int(dark * 255)))
                    D.polygon(P, fill=f); E.polygon(P, fill=z)
        A = np.asarray(im.resize((S, S), Image.BOX)).astype(float) / 255; H = np.asarray(hh.resize((S, S), Image.BOX)).astype(float) / 255; s.c = mix(s.c, A[..., :3], A[..., 3]); s.h = s.h + blur(H, .06) * h; return s
    # 벽돌: 줄눈, 벽돌마다 다른 색, 둥근 모서리
    def bricks(s, bw, bh, cols, mortar, gap=.9, r=.7, h=1.1, var=.5, rough=.3, chip=.12):
        n = s.fbm(6, 4); fine = s.noise(40); w = s.noise(7) * chip; s.c = mix(hexc(mortar) * np.ones((S, S, 3)), hexc(mortar) * .8, ss(-1, 1, n)); s.h = fine * .05; rows = int(32 / bh)
        for y in range(rows):
            for x in range(int(32 / bw)):
                m, d = s.box(x * bw + (y % 2) * bw / 2 + gap / 2, y * bh + gap / 2, bw - gap, bh - gap, r, .35, 0); d = d + w; m = ss(-.12, .18, d); t = s.r.random(); c = s.ramp(cols, .5 + (t - .5) * var * 2 + n * .13 + fine * .03); e = 1 - np.exp(-np.maximum(d, 0) / .55)
                s.c = mix(s.c, c, m); s.h = s.h * (1 - m) + m * (h * e + n * rough * .2 + (t - .5) * .35 + fine * .03)
        return s
    def shingles(s, cols, n=4, bh=8.0, gapc='#17302f', h=1.3):       # 비늘 기와
        s.c = np.ones((S, S, 3)) * hexc(gapc); nn = s.fbm(5, 4); w = 32 / n
        for y in range(int(32 / bh) + 1, -2, -1):
            for x in range(n):
                cx = x * w + (y % 2) * w / 2 + w / 2; top = y * bh; dx = np.abs((X - cx + 16) % 32 - 16); hw = w / 2 - .22; ly = Y - top; sag = (1 - np.sqrt(np.clip(1 - (dx / (w / 2)) ** 2, 0, 1))) * 2.6; bot = bh + 1.2 - sag; m = ss(hw, hw - .3, dx) * ss(bot, bot - .3, ly) * (ly > -bh * 0) ; m = m * (Y - top >= 0) * (Y - top < bh + 3); t = s.r.random(); c = s.ramp(cols, .5 + (t - .5) * .8 + nn * .14) * (.78 + .34 * np.clip(ly / bh, 0, 1))[..., None]; e = np.minimum(hw - dx, bot - ly)
                s.c = mix(s.c, c, m); s.h = s.h * (1 - m) + m * (h * np.clip(ly / bh, 0, 1.2) + .5 * (1 - np.exp(-np.maximum(e, 0) / .5)) + nn * .06)
        return s
    def boards(s, cols, n=4, gap=.5):
        g = s.fbm(3, 5, .6, sx=2.2, sy=.3); fine = s.noise(30, sx=1.4, sy=.35); s.c = np.zeros((S, S, 3)); bh = 32 / n
        for y in range(n):
            t = s.r.random(); off = s.r.integers(S); G = np.roll(g, off, 1); knot = 0; c = s.ramp(cols, .5 + (t - .5) * .75 + G * .17 + fine * .05); m, d = s.box(-1, y * bh + gap / 2, 34, bh - gap, .3); jx = (y * 13 + 5) % 32; dj = np.abs((X - jx + 16) % 32 - 16); m = ss(-.1, .15, np.minimum(d, dj - gap * .4)); e = 1 - np.exp(-np.maximum(np.minimum(d, dj - gap * .4), 0) / .4)
            s.c = mix(s.c + hexc('#3a2413') * 0, c, m) if y else mix(hexc('#3f2715') * np.ones((S, S, 3)), c, m); s.h = s.h * (1 - m) + m * (.9 * e + G * .1 + fine * .05 + (t - .5) * .3)
            for ex in (jx - 1.6, jx + 1.6): m2, _ = s.disc(ex, y * bh + bh / 2, .42); s.put(m2, '#4b4038', .9, -.15)
        s.q[:] = .72; return s
    def fringe(s, cols, blades, depth=13.5, n=900):       # 흙 위로 늘어진 풀
        ed = depth + s.noise(4, sy=0) * 0; prof = s.noise(5, sy=1e-6)[0]; prof = depth + prof / (np.abs(prof).max() + 1e-6) * 3.2; e = prof[None, :] - Y; m = ss(-.35, .35, e); s.c = s.c * (1 - .45 * ss(-3.2, 0, e) * (1 - m))[..., None]; g = T('fr' + cols[0]); g.base(cols, 4, 3, amp=.2, h=.1); s.c = mix(s.c, g.c * (.72 + .36 * np.clip(e / depth, 0, 1))[..., None], m); s.h = s.h * (1 - m) + m * (1.4 + g.h)
        im = Image.new('RGBA', (S * 2, S * 2)); D = ImageDraw.Draw(im); q = S * 2 / 32
        for i in range(n):
            x = s.r.random() * 32; b = prof[int(x * K) % S]; y = s.r.random() * (b - .5) - 1; L = 2.8 + s.r.random() * 3.2; w = .32 + s.r.random() * .3; dx = (s.r.random() - .5) * 1.4; c = hexc(blades[s.r.integers(len(blades))]) * (.72 + .42 * np.clip(1 - y / depth, 0, 1))
            for ox in (-32, 0, 32): D.polygon([((x + ox - w) * q, y * q), ((x + ox + w) * q, y * q), ((x + ox + dx) * q, (y + L) * q)], fill=tuple(int(np.clip(v, 0, 1) * 255) for v in c) + (235,))
        A = np.asarray(im.resize((S, S), Image.BOX)).astype(float) / 255; s.c = mix(s.c, A[..., :3], A[..., 3]); s.h = s.h * (1 - A[..., 3] * .5) + A[..., 3] * .9; return s
    def plants(s, fn):                          # 오려 낸 풀·꽃: 큰 종이에 그린 뒤 줄인다
        im = Image.new('RGBA', (S * 3, S * 3)); D = ImageDraw.Draw(im); q = S * 3 / 32; fn(D, q, s.r); a = np.asarray(im.resize((S, S), Image.BOX)).astype(float) / 255; al = a[..., 3]; c = a[..., :3]; w = np.where(al > 0, 1, 0)
        s.c = c; s.a = al; s.cut = True; s.h[:] = 0; return s
rgb = lambda h, k=1: tuple(int(np.clip(v * k, 0, 1) * 255) for v in hexc(h)) + (255,)
def blade(D, q, x, y, L, w, lean, c0, c1, n=9):         # 뿌리는 어둡고 끝은 밝은 풀잎
    L0 = hexc(c0); L1 = hexc(c1); prev = None
    for i in range(n + 1):
        t = i / n; cx = x + lean * t * t; cy = y - L * t; ww = w * (1 - t ** 1.8) * .5 + .02; cur = ((cx - ww) * q, cy * q, (cx + ww) * q, cy * q)
        if prev: c = L0 + (L1 - L0) * t; D.polygon([prev[:2], prev[2:], cur[2:], cur[:2]], fill=tuple(int(v * 255) for v in c) + (255,)); D.polygon([((prev[0] + prev[2]) / 2, prev[1]), prev[2:], cur[2:], ((cur[0] + cur[2]) / 2, cur[1])], fill=tuple(int(v * 255 * .84) for v in c) + (255,))
        prev = cur
def leaf(D, q, x, y, L, w, ang, col):
    dx, dy = np.cos(ang), np.sin(ang); pr = [(0, 0), (.25, .8), (.55, 1), (.85, .55), (1, 0)]; a = [((x + dx * L * t - dy * w * k / 2) * q, (y + dy * L * t + dx * w * k / 2) * q) for t, k in pr]; b = [((x + dx * L * t + dy * w * k / 2) * q, (y + dy * L * t - dx * w * k / 2) * q) for t, k in pr]; D.polygon(a + b[::-1], fill=rgb(col)); D.polygon(b + [a[-1], a[0]], fill=rgb(col, .82))
def tuft(cols, n, lo, hi, w=1.5, spread=13, lean=7):
    def f(D, q, r):
        for i in range(n):
            x = 16 + (r.random() - .5) * 2 * spread; L = (lo + r.random() * (hi - lo)) * (1 - .35 * abs(x - 16) / 16); c = cols[r.integers(len(cols))]; blade(D, q, x, 32.3, L, w * (.7 + r.random() * .6), (r.random() - .5) * lean + (x - 16) * .22, c[0], c[1])
    return f
G1 = [('#2f6428', '#7dbb4e'), ('#3a7430', '#93cc5e'), ('#2a5a26', '#66a944')]
def flower(c, d):
    def f(D, q, r):
        for i in range(7): blade(D, q, 16 + (r.random() - .5) * 9, 32.3, 7 + r.random() * 7, 1.2, (r.random() - .5) * 9, '#2f6428', '#6fb04a')
        for x, y, s in ((15, 9, 1), (22.5, 15.5, .72), (8.5, 17, .66)):
            blade(D, q, 16 + (x - 16) * .25, 32.3, 32.3 - y, 1.0, (x - 16) * .75, '#2f6428', '#5c9c42', 12)
            for k in range(6): leaf(D, q, x, y, 5.6 * s, 4.2 * s, k * 1.0472 + .3, c if k % 2 else d)
            for k in range(6): leaf(D, q, x, y, 4.0 * s, 2.6 * s, k * 1.0472 + .8, c)
            D.ellipse([(x - 1.5 * s) * q, (y - 1.5 * s) * q, (x + 1.5 * s) * q, (y + 1.5 * s) * q], fill=rgb('#d99a2e')); D.ellipse([(x - 1.3 * s) * q, (y - 1.4 * s) * q, (x + .7 * s) * q, (y + .5 * s) * q], fill=rgb('#ffe27a'))
    return f
def bush(cols, berries=None, R=13.5, n=330, cy=17, L=4.4):
    def f(D, q, r):
        for i in range(n):
            t = i / n; a = r.random() * 6.283; d = np.sqrt(r.random()) * R * (1 - .12 * t); x, y = 16 + np.cos(a) * d, cy + np.sin(a) * d * .93; k = .55 + .5 * t + .22 * (cy - y) / R; tt = a + (r.random() - .5) * 2.2; LL = L * (.7 + r.random() * .6); leaf(D, q, x - np.cos(tt) * LL * .6, y - np.sin(tt) * LL * .6, LL, L * .52, tt, '#' + ''.join('%02x' % v for v in rgb(cols[r.integers(len(cols))], k)[:3]))
        if berries:
            for i in range(13):
                a = r.random() * 6.283; d = np.sqrt(r.random()) * R * .8; x, y = 16 + np.cos(a) * d, cy + np.sin(a) * d * .9; z = 1.25 + r.random() * .4; D.ellipse([(x - z) * q, (y - z) * q, (x + z) * q, (y + z) * q], fill=rgb(berries, .62)); D.ellipse([(x - z * .9) * q, (y - z * .95) * q, (x + z * .75) * q, (y + z * .7) * q], fill=rgb(berries)); D.ellipse([(x - z * .5) * q, (y - z * .6) * q, (x - z * .05) * q, (y - z * .15) * q], fill=rgb('#ffd7de'))
    return f
GRASS = ['#3d7a30', '#4d8d39', '#5f9f43', '#74b150', '#86bf5c']; DIRT = ['#573a26', '#6d4a31', '#80593b', '#926a48', '#a17a56']; STONE = ['#63676b', '#747a7e', '#858b8e', '#969b9c', '#a5a9a8']
def turf(s, cols, bl, n=1500, l=2.3): s.base(cols, 2.2, 4, amp=.2, h=.2); s.strokes(n, bl, l, .55, -1.57, 5.5, .75, .45, .16); return s
def soil(s, cols, peb, n=26):
    s.base(cols, 3, 6, .62, amp=.2, h=.32); d, i = s.cells(9, 1); s.put(ss(.35, .0, d) * (s.rnd(i) > .45), cols[0], .45, -.18)
    for _ in range(n): x, y, r = s.r.random() * 32, s.r.random() * 32, .35 + s.r.random() ** 2 * 1.0; m, e = s.disc(x, y, r, .25, .8 + s.r.random() * .5, 1); m2, _ = s.disc(x + .1, y + .35, r + .25, .7); s.put(m2, cols[0], .55); s.put(m, peb[s.r.integers(len(peb))], .9, .5 * r)
    return s
def rockface(s, cols, n=3, crack=.36, st=(1, 1.5), h=1.6):
    d, i = s.cells(n, .9, st); d2, i2 = s.cells(n * 2 + 1, .95, st); f = s.fbm(5, 5, .6); lvl = s.rnd(i) - .5; l2 = s.rnd(i2) - .5; s.c = s.ramp(cols, .5 + lvl * .42 + l2 * .2 + f * .11); s.h = (1 - np.exp(-d / .8)) * h * .7 + lvl * h * .5 + (1 - np.exp(-d2 / .5)) * h * .28 + l2 * .4 + f * .16; k = ss(.42, .02, d + s.noise(20) * .05); s.c = s.c * (1 - crack * k)[..., None] * (1 - crack * .4 * ss(.22, 0, d2))[..., None]; s.q[:] = .82; return s
def plate(s, cols, rust=None, amt=.0, met=1., q=.42):
    n = s.fbm(3, 5, .6); br = s.noise(40, sx=.05, sy=1.6); s.c = s.ramp(cols, .5 + n * .16 + br * .05); s.h = n * .05 + br * .02; s.q = np.clip(q + n * .05 + br * .03, .2, .9); s.m[:] = met; s.rn = n
    if rust: r = s.fbm(4, 5, .62); m = ss(1.1 - amt * 2.2, 1.5 - amt * 2.2, r); c = s.ramp(rust, .5 + s.fbm(8, 4) * .25); s.c = mix(s.c, c, m); s.h += m * (.14 + s.noise(24) * .05); s.q = mix(s.q, .9, m); s.m = mix(s.m, 0, m); s.rust = m
    return s
def cloth(s, cols, seam, f=64):
    n = s.fbm(1.6, 3, sx=1.6, sy=.6); wv = (np.sin(X * np.pi * f / 16) * np.sin(Y * np.pi * f / 16 + (np.floor(X * f / 16) % 2) * np.pi)); s.c = s.ramp(cols, .5 + n * .2 + wv * .05 + s.noise(30) * .035); s.h = n * .28 + wv * .05
    for y in (1.6, 17.6): m, d = s.line(-1, y, 33, y, .5, .8); s.put(m, seam, .35, -.35); 
    for y in (2.9, 18.9):
        for x in range(0, 32, 2): m, _ = s.box(x + .3, y, 1.2, .38, .18, .2); s.put(m, seam, .9, .2)
    s.q[:] = .93; return s
def window(s, wood, glow):
    s.base(wood, 3, 5, sx=.3, sy=2, amp=.2, h=.1); s.q[:] = .7
    for x in (2.6, 17.2):
        for y in (2.6, 17.2):
            m, d = s.box(x, y, 12.2, 12.2, .7); m2, _ = s.box(x - .8, y - .8, 13.8, 13.8, 1); s.c = s.c * (1 - .45 * (m2 - m).clip(0))[..., None]; s.lvl(m, -1.1); u, v = (X - x) / 12.2, (Y - y) / 12.2; g = np.hypot(u - .5, v - .55); c = s.ramp(glow, 1 - g * 1.25 + s.noise(3) * .05); st = ss(.09, .05, np.abs(((u + v * .8) % 1.1) - .45)) * .22; c = c + st[..., None]; s.c = mix(s.c, c, m); s.q = mix(s.q, .18, m)
    return s
def ore(s, cols, metal):
    rockface(s, STONE, 3); 
    for _ in range(8):
        x, y = 4 + s.r.random() * 24, 4 + s.r.random() * 24
        for k in range(4):
            a, r = s.r.random() * 6.28, .9 + s.r.random() * 1.5; px, py = x + np.cos(a) * 1.5, y + np.sin(a) * 1.5; m2, _ = s.disc(px, py, r + .5, .8); s.put(m2, '#3c3f43', .6); ang = np.arctan2(Y - py, X - px); fac = np.cos(ang * 2.5 + s.r.random() * 6) * .22; m, d = s.disc(px, py, r, .25, 1 + fac, 1 + fac); t = .5 + (-(X - px) * .4 - (Y - py) * .6) / r * .45 + np.sign(np.sin(ang * 3)) * .1; s.put(m, s.ramp(cols, t), 1, .9 * r * .5, .32, metal)
    return s
def vein(s, cols, metal): rockface(s, cols[:3], 3, .6); s.q[:] = .5; f = s.fbm(3, 5, .6); m = ss(.55, .75, 1 - np.abs(f)); s.put(m * ss(.2, .9, s.noise(4)), cols[3], .8, .4, .28, metal); s.m = np.maximum(s.m, metal * .55); return s
OC = dict(sunstone=['#8a4a10', '#e08a1c', '#ffbe3a', '#fff0a0'], copper=['#7a3a24', '#b8603c', '#e08a5e', '#ffcfa8'], iron=['#6b5448', '#a5836e', '#d3b59e', '#fff0e2'], zinc=['#46655a', '#7aa390', '#a5d0ba', '#e2fff2'])
FONT = os.environ.get('TILE_FONT', '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc')      # 한글이 든 글꼴
NAMES = '가람 나래 다솜 라온 마루 바름 새벽 아라 자운 초롱 하늘 누리 단비 도담 보람 슬기 여울 이든 찬솔 버들 봄이 달래 솔비 잔디 겨울 노을 별이 소담 해솔 마리 온유 다래 푸름 산들 아름'.split()   # 이야기에 나오는 사람 이름은 넣지 않는다
def carve(s, col, rows, h=1.6, text=None, x0=1.2, x1=31, dep=-.7):
    q = S * 2 / 32; im = Image.new('L', (S * 2, S * 2)); D = ImageDraw.Draw(im); F = ImageFont.truetype(FONT, int(h * q)); L = list(NAMES); s.r.shuffle(L); k = 0
    for y in rows:
        if text: D.text((S, (y + h / 2) * q), text, 255, F, anchor='mm', stroke_width=2); continue
        x = x0 + s.r.random() * .8
        while True:
            w = D.textlength(L[k % len(L)], F) / q
            if x + w > x1: break
            D.text((x * q, y * q), L[k % len(L)], 255, F, anchor='lt', stroke_width=1); x += w + h * .55; k += 1
    m = np.asarray(im.resize((S, S), Image.BOX)).astype(float) / 255; m2 = np.roll(m, 4, 0); s.c = mix(s.c, s.c * 1.12, (m2 - m).clip(0)); return s.put(m, col, .88 if dep < 0 else 1, dep)
def slab(s, cols, boxes, gap, var=.7, h=1.):
    f = s.fbm(5, 5, .6); s.c = np.ones((S, S, 3)) * hexc(gap); w = s.noise(6) * .1
    for x, y, a, b in boxes: m, d = s.box(x + .3, y + .3, a - .6, b - .6, .7); d = d + w; m = ss(-.1, .2, d); t = s.r.random(); s.c = mix(s.c, s.ramp(cols, .5 + (t - .5) * var + f * .13), m); s.h = s.h * (1 - m) + m * (h * (1 - np.exp(-np.maximum(d, 0) / .5)) + (t - .5) * .3 + f * .12)
    return s
def ripple(s, col, a=.35, n=4, h=.35): w = s.noise(1.6) * .5 + s.noise(4) * .13; p = np.sin((Y / 32 * n + w * .5) * 2 * np.pi); s.put(ss(.2, 1, p), col, a, h); return s
def leaves(s):
    s.c = np.ones((S, S, 3)) * hexc('#1f4420'); im = Image.new('RGBA', (S * 2, S * 2)); hh = Image.new('L', (S * 2, S * 2)); D, E = ImageDraw.Draw(im), ImageDraw.Draw(hh); q = S * 2 / 32; g = ['#2c5e27', '#366e2c', '#437f33', '#50903a', '#5f9f42', '#70af4c']
    for i in range(1500):
        t = i / 1500; x, y = s.r.random(2) * 32; a = s.r.random() * 6.283; L = 2.6 + s.r.random() * 1.5; c = g[int(np.clip(t * 4.2 + s.r.random() * 1.8, 0, 5))]
        for ox in (-32, 0, 32):
            for oy in (-32, 0, 32):
                if -5 < x + ox < 37 and -5 < y + oy < 37: leaf(D, q, x + ox + .15, y + oy + .35, L, L * .55, a, '#1f4420'); leaf(D, q, x + ox, y + oy, L, L * .55, a, c); E.ellipse([(x + ox - 1) * q, (y + oy - 1) * q, (x + ox + 1) * q, (y + oy + 1) * q], fill=int(60 + 195 * t))
    A = np.asarray(im.resize((S, S), Image.BOX)).astype(float) / 255; s.c = mix(s.c, A[..., :3], A[..., 3]); s.h = blur(np.asarray(hh.resize((S, S), Image.BOX)).astype(float) / 255, .5) * 1.4; return s
P = {
 'grass_top': lambda s: turf(s, GRASS, ['#5a9a40', '#74b650', '#8dc862', '#3f7d32', '#9fd070']), 'dirt': lambda s: soil(s, DIRT, ['#8d8378', '#a89a86', '#6f665c', '#b58e66']),
 'grass_side': lambda s: (P['dirt'](s), s.fringe(GRASS, ['#5a9a40', '#74b650', '#8dc862', '#4b8c39'])), 'stone': lambda s: rockface(s, STONE, 3),
 'cobble': lambda s: cobble(s, STONE, '#3f4246'), 'sand': lambda s: (s.base(['#d4b97f', '#e0c890', '#e9d5a1', '#f1e1b4'], 2.5, 6, .6, amp=.17, h=.16), ripple(s, '#f4e6bd', .35, 5, .3), s.blobs(60, ['#b99b63', '#fff4d6'], .1, .26, .7, .1, soft=.2)),
 'log': lambda s: bark(s, ['#3d2818', '#553a25', '#6e4e33', '#866342', '#9a7650']), 'log_top': lambda s: rings(s, ['#8a6238', '#b0834f', '#cfa56c', '#dfba84'], '#5b4029'), 'leaves': leaves,
 'planks': lambda s: s.boards(['#8a5c33', '#a47040', '#b9854f', '#cb9a62']), 'water': lambda s: s.base(['#2d6f95', '#3f86a8'], 3),
 'brick': lambda s: s.bricks(16, 8, ['#7e3a2b', '#9a4b38', '#b35d45', '#c57458'], '#b9aa96'),
 'glass': lambda s: glass(s, '#cfe3e2', '#8fb4b6'), 'snow': lambda s: (s.base(['#dfeaf3', '#edf4f9', '#fbfdff'], 1.6, 3, .4, amp=.2, h=.5), s.blobs(60, ['#ffffff'], .08, .18, .9, soft=.15)),
 'lamp': lambda s: lamp(s), 'tallgrass': lambda s: s.plants(tuft(G1, 34, 14, 29, 1.7)), 'flower_red': lambda s: s.plants(flower('#e8493f', '#c22f30')), 'flower_blue': lambda s: s.plants(flower('#6a8bf0', '#4460cf')),
 'berry_bush': lambda s: s.plants(bush(['#3f8036', '#4f9540', '#62a94c'], '#d02f52')), 'ruin_brick': lambda s: moss(s.bricks(16, 16, ['#465456', '#55656a', '#64767a', '#738588'], '#252e31', 1.0, 1, 1.3, .6, .8), '#5f8f58', .5),
 'casing': lambda s: casing(s), 'torch': lambda s: s.plants(torch), 'path': lambda s: soil(s, ['#8f7048', '#a5855a', '#b8986b', '#c8ab7e'], ['#9c9284', '#7d7468', '#d8c49c'], 60),
 'roof': lambda s: s.shingles(['#1f4a49', '#2b605d', '#397770', '#4a8c82']), 'bedrock': lambda s: rockface(s, ['#17181b', '#25272b', '#34373c', '#474b51'], 3), 'altar': lambda s: (P['ruin_brick'](s), rune(s)), 'altar_top': lambda s: (casing(s), keyhole(s)),
 'wheat': lambda s: s.plants(wheat), 'sprout': lambda s: s.plants(tuft(G1, 16, 5, 13, 1.7, 11, 5)), 'farmland': lambda s: (soil(s, ['#38241a', '#4a3122', '#5d3f2b', '#70503a'], ['#7a5a40', '#3a2618'], 20), furrow(s)),
 'chalk': lambda s: strata(rockface(s, ['#bdb8aa', '#cfcbbf', '#dedacf', '#ece9e0'], 3, .28, (.7, 2.2), 1.2), '#a8a292'), 'chalk_brick': lambda s: s.bricks(16, 8, ['#c6bfad', '#d7d1c1', '#e5e0d3', '#f0ece2'], '#9b937f'),
 'sail_red': lambda s: cloth(s, ['#8f382f', '#a8473b', '#bd5a4b', '#cd6f5e'], '#e2b9a0'), 'sail_yellow': lambda s: cloth(s, ['#b0823a', '#c79a4a', '#d9af60', '#e6c37d'], '#f7e6b6'), 'sail_white': lambda s: cloth(s, ['#c6bda4', '#d8cfb8', '#e7e0cc', '#f4eedf'], '#a8987a'),
 'heath_top': lambda s: turf(s, ['#7f8a43', '#929c50', '#a5ad5f', '#b7bc72'], ['#a5b05c', '#c3c67e', '#d7d598', '#7c8a42', '#8f9c4c']), 'heath_side': lambda s: (P['dirt'](s), s.fringe(['#7f8a43', '#929c50', '#a5ad5f', '#b7bc72'], ['#a5b05c', '#c3c67e', '#d7d598', '#8f9c4c'])),
 'rust_soil': lambda s: soil(s, ['#5f3024', '#7a4231', '#92553f', '#a8694f'], ['#b97a58', '#4d2a22', '#8a7468']), 'rust_top': lambda s: (soil(s, ['#7f4330', '#97533b', '#ad6749', '#c07c5a'], ['#d1946a', '#6f4a3c', '#7fa89a'], 40), ripple(s, '#c98a63', .2, 3, .25)),
 'rust_rock': lambda s: strata(rockface(s, ['#54362f', '#6d463c', '#87594b', '#a06f5b'], 3, .5, (.8, 1.9)), '#3f2822'), 'nail_iron': lambda s: nails(s), 'nail_top': lambda s: plate(s, ['#4a4e54', '#62676e', '#7d838a', '#979da3'], ['#6b3522', '#9a5434', '#bd7547'], .42).frame(2.4),
 'patina': lambda s: patina(s), 'junk': lambda s: junk(s), 'bell_shelf': lambda s: shelf(s), 'rustgrass': lambda s: s.plants(tuft([('#6b4a2a', '#c79f62'), ('#7d5833', '#dcb87c'), ('#5d3f26', '#a87f4a')], 24, 8, 20, 1.3)),
 'night_top': lambda s: turf(s, ['#22483c', '#2d5a49', '#3a6d57', '#4a8067'], ['#5a9a7a', '#3f7a60', '#79b896', '#28503f']), 'night_side': lambda s: (P['dirt'](s), s.fringe(['#22483c', '#2d5a49', '#3a6d57', '#4a8067'], ['#5a9a7a', '#3f7a60', '#6fae8c'])),
 'slate': lambda s: slab(s, ['#3a3f4a', '#484e5a', '#575e6c', '#68707f'], [(0, 0, 15, 10.6), (15, 0, 17, 10.6), (0, 10.6, 9.5, 10.6), (9.5, 10.6, 14.5, 10.6), (24, 10.6, 8, 10.6), (0, 21.2, 17.5, 10.8), (17.5, 21.2, 14.5, 10.8)], '#1f222a'),
 'navy_brick': lambda s: s.bricks(16, 8, ['#2d3857', '#3b486e', '#4b5b86', '#5f719e'], '#1c2338'), 'navy_tile': lambda s: s.shingles(['#1d2542', '#28325a', '#35426e', '#465585'], gapc='#121932'),
 'amber_window': lambda s: window(s, ['#33241a', '#4a3626', '#614934'], ['#c9701e', '#f29f3a', '#ffc766', '#ffeab0']), 'dark_window': lambda s: window(s, ['#2f292e', '#423a40', '#564c52'], ['#141b2c', '#1f2a42', '#2d3b58', '#42557a']),
 'white_tile': lambda s: tiles(s, ['#d3d8d8', '#e3e7e6', '#f2f4f2'], '#a3abab'), 'mush_cap': lambda s: (s.base(['#3a92b2', '#4fabc8', '#69c3da', '#86d6e8'], 2.5, 4, amp=.2, h=.2), spots(s, '#dcfbff')), 'mush_stem': lambda s: bark(s, ['#a8b6b2', '#bfcbc7', '#d5dfdb', '#e6ecea'], .45),
 'glowshroom': lambda s: s.plants(shrooms), 'curtain': lambda s: curtain(s), 'name_wall': lambda s: carve(plain(s, ['#d3d8d8', '#e3e7e6', '#f0f2f0']), '#4f5964', np.arange(1.4, 30, 3.85), h=2.7), 'slogan': lambda s: slogan(s),
 'iron_gate': lambda s: gate(s), 'salt_sand': lambda s: (s.base(['#e2d9c6', '#ede6d7', '#f6f1e6', '#fdfaf2'], 2, 6, .6, amp=.17, h=.14), ripple(s, '#fffdf6', .5, 6, .5), s.blobs(40, ['#c9bda3', '#ffffff'], .08, .22, .7, .1, soft=.2)),
 'salt_crust': lambda s: crust(s), 'salt_rock': lambda s: strata(rockface(s, ['#bdb19b', '#d0c6b3', '#e2dacb', '#f1ecdf'], 3, .3, (.7, 2)), '#a99c84'), 'melted_sand': lambda s: (s.base(['#a5c897', '#bcd9ad', '#d0e7c2', '#e6f5da'], 1.8, 3, .4, amp=.22, h=.9), setattr(s, 'q', s.q * 0 + .16)),
 'fulgurite': lambda s: glass(s, '#d6efc8', '#a3c892', '#e6fbd8'), 'salt_crystal': lambda s: s.plants(crystal), 'cover_plate': lambda s: cover(s), 'shade_cloth': lambda s: cloth(s, ['#36507f', '#46659c', '#5679b3', '#6b8dc6'], '#e9e2d2'), 'carved_names': lambda s: carve(plain(s, ['#cfc8b6', '#dcd6c6', '#e8e3d6']), '#7c6e58', np.arange(1.8, 29, 5.0), h=3.4),
 # 땅과 나무에 덧붙이는 잎
 'tuft_grass': lambda s: s.plants(tuft(G1, 40, 6, 17, 1.35, 15, 6)), 'tuft_heath': lambda s: s.plants(tuft([('#75803c', '#c9cb84'), ('#818b44', '#dcd99c'), ('#6b7636', '#aab364')], 36, 6, 17, 1.2, 15, 7)), 'tuft_night': lambda s: s.plants(tuft([('#1f4236', '#5f9f80'), ('#28503f', '#7fc0a0'), ('#1b3a30', '#4a8067')], 36, 6, 16, 1.3, 15, 6)),
 'tuft_leaf': lambda s: s.plants(bush(['#3a7a34', '#4a8f3e', '#5ea54a', '#74b858'], None, 15, 620, 16, 3.9)),
}
for k, c in OC.items(): P[k + '_ore'] = lambda s, k=k, c=c: ore(s, c, 0 if k == 'sunstone' else .8); P['vein_' + k] = lambda s, k=k, c=c: vein(s, c, 0 if k == 'sunstone' else .7)
def cobble(s, cols, gap): d, i = s.cells(5, .75); f = s.fbm(6, 4); t = s.rnd(i); s.c = mix(np.ones((S, S, 3)) * hexc(gap), s.ramp(cols, .5 + (t - .5) * .8 + f * .1), ss(.12, .5, d)); s.h = (1 - np.exp(-np.maximum(d - .1, 0) / .9)) * 2.2 + f * .1; return s
def bark(s, cols, dp=1.): a = s.fbm(5, 4, .6, sx=.5, sy=2.6); r = 1 - np.abs(s.noise(5, sx=.7, sy=3)); f = s.noise(26, sx=.5, sy=1.2); s.c = s.ramp(cols, .42 + a * .13 + r * .2 + f * .035); s.h = (r * .9 + a * .3) * dp + f * .06; s.q[:] = .9; return s
def rings(s, cols, bk): d = np.maximum(np.abs(X - 16), np.abs(Y - 16)) * .35 + np.hypot(X - 16, Y - 16) * .65 + s.noise(3) * .35; s.c = s.ramp(cols, .55 + .3 * np.sin(d * 3.1) + s.noise(20) * .05 - d * .008); s.h = np.sin(d * 3.1) * .12; e = np.maximum(np.abs(X - 16), np.abs(Y - 16)); s.put(ss(13.4, 14, e + s.noise(5) * .2), bk, 1, .5); return s
def glass(s, fr, dk, tint='#e4f3f3'):
    s.c = np.ones((S, S, 3)) * hexc(tint); _, d = s.box(0, 0, 32, 32, .01); e = ss(2.0, 1.7, d); s.c = mix(s.c, s.ramp([dk, fr], ss(0, 1.2, d)), e); s.h = e * .8 * ss(0, .5, d); st = np.maximum(ss(1.1, .7, np.abs(X + Y - 23)) * ss(4, 6, X) * ss(20, 17, X), ss(.6, .3, np.abs(X + Y - 27)) * ss(7, 9, X) * ss(20, 17, X)); st = np.maximum(st, ss(.9, .5, np.abs(X + Y - 44)) * ss(16, 18, X) * ss(27, 25, X)); s.c = mix(s.c, np.ones(3), st); s.a = np.maximum(e, st); s.cut = True; return s
def lamp(s):
    s.c = s.ramp(['#f7a62e', '#ffc95a', '#ffe596', '#fff6cf'], 1.05 - np.hypot((X % 16) - 8, (Y % 16) - 8) / 11 + s.noise(3) * .04); s.h[:] = 0; s.q[:] = .3; _, d = s.box(0, 0, 32, 32, .01); bar = np.maximum(ss(3.1, 2.9, d), np.maximum(ss(1.25, 1.05, np.abs(X - 16)), ss(1.25, 1.05, np.abs(Y - 16)))); b = T('lampbrass'); plate(b, ['#80551f', '#a8752f', '#c99443', '#e0b05e']); sh = np.clip(blur(bar, .8) * 1.6 - bar, 0, 1); s.c = s.c * (1 - .4 * sh)[..., None]; s.c = mix(s.c, b.c, bar); s.h = bar * 1.4 + b.h * bar; s.q = mix(s.q, .38, bar); s.m = bar.copy()
    for a in (1.6, 30.4):
        for c in (1.6, 30.4): s.rivet(a, c, .8)
    s.rivet(16, 16, 1.7); return s
def casing(s):
    plate(s, ['#8a5f26', '#ab7b34', '#c89647', '#dfb163']); s.frame(3.6, h=1.1, tint=1.12); m, d = s.box(7.6, 7.6, 16.8, 16.8, 1.6); m2, _ = s.box(6.9, 6.9, 18.2, 18.2, 2); s.c = s.c * (1 - .4 * (m2 - m).clip(0))[..., None]; s.put(m, None, h=.0); s.h += m * .8 * (1 - np.exp(-np.maximum(d, 0) / .5)); s.c = mix(s.c, s.c * 1.1, m)
    for a in (1.9, 30.1):
        for b in (1.9, 30.1): s.rivet(a, b, .95)
    for a in (9.6, 22.4):
        for b in (9.6, 22.4): s.rivet(a, b, .6)
    return s
def torch(D, q, r):
    D.polygon([(14.4 * q, 13 * q), (17.6 * q, 13 * q), (17.1 * q, 32.3 * q), (14.9 * q, 32.3 * q)], fill=rgb('#7b5a3a')); D.polygon([(16.4 * q, 13 * q), (17.6 * q, 13 * q), (17.1 * q, 32.3 * q), (16.3 * q, 32.3 * q)], fill=rgb('#5b4029')); D.rounded_rectangle([13.6 * q, 11.6 * q, 18.4 * q, 15.2 * q], .7 * q, fill=rgb('#b8863a')); D.rounded_rectangle([13.6 * q, 11.6 * q, 15.4 * q, 15.2 * q], .6 * q, fill=rgb('#e0b35c'))
    for w, h, c in ((3.6, 11, '#ff8a26'), (2.6, 8.2, '#ffb83c'), (1.5, 5.2, '#fff2b8')): D.polygon([((16 + w * np.sin(t * np.pi) ** .8 * (1 if k else -1) * (1 - t * .25) + np.sin(t * 5) * .4 * t) * q, (12.2 - h * t) * q) for k in (0, 1) for t in (np.linspace(0, 1, 20) if k else np.linspace(1, 0, 20))], fill=rgb(c))
def wheat(D, q, r):
    for i in range(15):
        x = 2.5 + i * 1.95 + r.random(); L = 21 + r.random() * 7; ln = (r.random() - .5) * 5; blade(D, q, x, 32.3, L, .75, ln, '#8a8a3a', '#d9b04c', 10); tx, ty = x + ln, 32.3 - L
        for k in range(5):
            for sd in (-1, 1): leaf(D, q, tx - ln * .07 * k, ty + k * 1.35 + 1, 2.5, 1.35, -1.57 + sd * .55, '#efc95e' if sd < 0 else '#d3a13c')
        leaf(D, q, tx, ty + 1.2, 2.6, 1.3, -1.57, '#f7dc86')
def shrooms(D, q, r):
    for x, y, w, c in ((9.5, 16, 5.4, '#5fc3dc'), (18.5, 10.5, 6.6, '#7ed8ec'), (24.5, 21, 4.4, '#54b4d0'), (14, 24, 3.2, '#8ee4f4')):
        blade(D, q, x, 32.3, 32.3 - y, 2.4, (r.random() - .5) * 2, '#a9bab6', '#e4eeeb', 6); D.rectangle([(x - .8) * q, y * q, (x + .8) * q, (y + 3) * q], fill=rgb('#d8e4e0')); D.pieslice([(x - w) * q, (y - w * .95) * q, (x + w) * q, (y + w * .95) * q], 180, 360, fill=rgb(c, .8)); D.pieslice([(x - w * .97) * q, (y - w * .95) * q, (x + w * .78) * q, (y + w * .8) * q], 180, 360, fill=rgb(c)); D.ellipse([(x - w) * q, (y - .8) * q, (x + w) * q, (y + .9) * q], fill=rgb('#c9f4fb'))
        for k in range(4): a, b = x + (r.random() - .5) * w * 1.2, y - w * (.25 + r.random() * .4); z = .35 + r.random() * .5; D.ellipse([(a - z) * q, (b - z * .7) * q, (a + z) * q, (b + z * .7) * q], fill=rgb('#eaffff'))
def crystal(D, q, r):
    for x, L, w, ln in ((9, 12, 3.4, -2.5), (22.5, 14, 3.6, 2.6), (15.5, 21, 4.4, .4), (26.5, 8, 2.6, 2.4), (5.5, 7, 2.4, -1.6), (18.5, 11, 3, 1.4)):
        b, t = 32.3, 32.3 - L; a = [(x - w / 2, b), (x - w / 2 + ln * .8, t + w * .8), (x + ln, t), (x + w / 2 + ln * .8, t + w * .7), (x + w / 2, b)]; D.polygon([(u * q, v * q) for u, v in a], fill=rgb('#f3eee2')); D.polygon([(u * q, v * q) for u, v in ((x + w * .1, b), (x + w * .1 + ln * .8, t + w * .9), (x + ln, t), a[3], a[4])], fill=rgb('#cfc4af')); D.polygon([(u * q, v * q) for u, v in (a[0], a[1], a[2], (x - w * .2 + ln * .8, t + w * .85), (x - w * .22, b))], fill=rgb('#ffffff'))
def moss(s, col, a): f = s.fbm(3, 5, .6); m = ss(.75, 1.3, f) * a; s.put(m, s.ramp([col, '#7fae66'], .5 + s.noise(20) * .2), 1, .35); return s
def rune(s):
    m, d = s.box(6.5, 7.5, 19, 18, 2); s.put(m, '#222c30', .92, -.9)
    for a in ((9, 11, 23, 11), (9, 22.5, 23, 22.5), (16, 11, 16, 22.5), (12.5, 14, 12.5, 19.5), (19.5, 14, 19.5, 19.5)): l, dd = s.line(*a, .9); s.put(np.exp(-dd ** 2 / 3), '#2f8f82', .55); s.put(l, '#9ff5e6', 1)
def keyhole(s): m1, _ = s.disc(16, 12, 3.6); m2, _ = s.box(14.3, 13, 3.4, 10.5, .8); m = np.maximum(m1, m2); s.put(np.clip(blur(m, .9) * 2, 0, 1), '#5a3d16', .6); s.put(m, '#0c1a1a', 1, -2, .6, 0); l, d = s.line(16, 11, 16, 21.5, .9); s.put(np.exp(-d ** 2 / 2) * m, '#2f8f82', .8); s.put(l, '#a8fff0', 1); return s
def furrow(s): p = np.cos((Y - 4) / 8 * 2 * np.pi + s.noise(3) * .25); s.c = s.c * (1 + p * .22)[..., None]; s.h += p * 1.2; return s
def strata(s, col):
    for i in range(5): y = i * 6.4 + s.r.random() * 3; w = s.noise(3, sy=1e-6)[0]; d = np.abs((Y - y - w[None, :] * .5 + 16) % 32 - 16); k = ss(.45, .05, d) * ss(-.8, .6, s.noise(3)); s.put(k, col, .6, -.6)
    return s
def nails(s):
    plate(s, ['#50555b', '#61666d', '#747a81', '#8a9097'], ['#5e4238', '#74503f', '#8d614a'], .3, .7)
    for x in range(4): d = np.abs(X - x * 8 - 4); g = ss(3.2, 3.9, d) * (d <= 4); s.c = s.c * (1 - .55 * g)[..., None]; s.h += np.where(d < 4, np.sqrt(np.clip(1 - (d / 4) ** 2, 0, 1)) * 2.2, 0)
    return s
def patina(s):
    plate(s, ['#3f7a6f', '#54917f', '#6faa98', '#8fc4b2'], met=.35, q=.6); f = s.fbm(3, 5, .6); s.c = mix(s.c, s.ramp(['#8a4f30', '#b06f45', '#cf9466'], .5 + f * .2), ss(1.1, 1.8, f) * .85); s.put(ss(1, 2, s.noise(6, sx=1.5, sy=.25)), '#a9dcc9', .35); s.frame(1.9, h=.7); d = np.abs(X - 16); s.c = s.c * (1 - .5 * ss(.5, .2, d))[..., None]; s.h -= ss(.6, .2, d) * .8
    for a in (4, 28):
        for b in (4, 12, 20, 28): s.rivet(a, b, .75)
    for b in (4, 28): s.rivet(13.7, b, .75); s.rivet(18.3, b, .75)
    return s
def junk(s):
    s.c = np.ones((S, S, 3)) * hexc('#2a1d1a'); f = s.fbm(5, 4)
    for i in range(70):
        c = ['#8f5533', '#a8683f', '#6b7177', '#565a60', '#5c9a8c', '#c08a4a', '#754433', '#8a9096'][s.r.integers(8)]; x, y = s.r.random(2) * 32; a = s.r.random() * 3.14; L = 3 + s.r.random() * 6; m, d = s.line(x, y, x + np.cos(a) * L, y + np.sin(a) * L, 1.3 + s.r.random() * 1.5); w = 1.2; sh = ss(2.2, .6, d); s.c = s.c * (1 - .35 * sh)[..., None]; s.c = mix(s.c, hexc(c) * (1 + f * .1)[..., None], m); s.h = s.h * (1 - m) + m * (i * .012 + np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1)) * .8); s.m = mix(s.m, .8, m); s.q = mix(s.q, .55, m)
    for x, y, R in ((8, 9, 4.6), (22, 21, 5.6), (25, 6, 3.2)):
        an = np.arctan2(Y - y, X - x); r = np.hypot(X - x, Y - y); ed = R + ss(-.2, .2, np.sin(an * 10)) * R * .24; m = ss(.15, -.15, r - ed) * ss(R * .3 - .15, R * .3 + .15, r); s.c = s.c * (1 - .5 * ss(1.6, 0, r - ed) * (1 - m))[..., None]; s.c = mix(s.c, s.ramp(['#8a5f26', '#c89647', '#e6bf78'], .5 + f * .15), m); s.h = s.h * (1 - m) + m * (1.7 + .5 * ss(0, .6, ed - r) - .4 * ss(R * .72, R * .66, r)); s.m = mix(s.m, 1, m); s.q = mix(s.q, .4, m)
    return s
def shelf(s):
    s.boards(['#23170f', '#2f2016', '#3b291c'], 4); s.c *= .8; s.h *= .3
    for y in (0, 16):
        for i in range(3):
            x = 5.4 + i * 10.6; wrap = s.r.random() < .45; c = ['#cfc3a8', '#b9ac90', '#a88f8a'][s.r.integers(3)] if wrap else '#c9983f'; ly = Y - y - 4.6; t = np.clip(ly / 9, 0, 1); hw = 1.4 + 1.9 * ss(0, .35, t) + 1.2 * t ** 5; dx = X - x; m = ss(hw, hw - .3, np.abs(dx)) * ss(0, .3, ly) * ss(9, 8.7, ly); u = np.clip(dx / hw, -1, 1); sh = .5 + .55 * np.sqrt(1 - u * u) - .25 * u; col = hexc(c) * (sh * (1 - .25 * ss(.8, .9, t)))[..., None]; hl = np.exp(-((u + .45) / .13) ** 2) * (0 if wrap else .55); col = col + hl[..., None] * np.array([1, .9, .65]); s.c = s.c * (1 - .5 * ss(1.4, 0, np.abs(dx) - hw) * ss(-1, 1, ly) * ss(10, 8, ly))[..., None]; s.c = mix(s.c, col, m); s.h = mix(s.h, 1.5 + np.sqrt(1 - u * u) * 1.5, m); s.m = mix(s.m, 0 if wrap else .85, m); s.q = mix(s.q, .9 if wrap else .35, m); k, _ = s.disc(x, y + 4.2, .9); s.put(k, c, 1, .6)
            if wrap: b, _ = s.box(x - 2.8, y + 7.6, 5.6, .7, .2); s.put(b, '#6e5b45', .9, .3)
            else: b, _ = s.line(x + .9, y + 9.2, x + 1.9, y + 11.4, .28); b2, _ = s.line(x + 1.9, y + 11.4, x + 1.1, y + 13, .28); s.put(np.maximum(b, b2), '#4a3212', .95, -.4)
        for yy, hh, k in ((y, 3.2, 1.),): m, d = s.box(-1, yy + .1, 34, hh, .4); b = T('board'); b.boards(['#8a5c33', '#a47040', '#b9854f'], 2); s.c = mix(s.c, b.c * (1.05 - .3 * ss(1.6, 3.2, Y - yy))[..., None], m); s.h = mix(s.h, 3.2, m); s.m *= 1 - m; s.q = mix(s.q, .75, m)
    return s
def tiles(s, cols, gap): return slab(s, cols, [(0, 0, 16, 16), (16, 0, 16, 16), (0, 16, 16, 16), (16, 16, 16, 16)], gap, .3, .8).put(np.ones((S, S)), None, q=.25)
def plain(s, cols): s.base(cols, 2.5, 5, amp=.16, h=.12); s.q[:] = .55; return s
def spots(s, col):
    for i in range(9): r = .9 + s.r.random() * 1.7; m, d = s.disc(s.r.random() * 32, s.r.random() * 32, r, .5, 1, .8 + s.r.random() * .4); s.put(m, col, .92, .5 * r)
    s.q[:] = .4; return s
def curtain(s): k = np.sin(X / 32 * 2 * np.pi * 4 + np.sin(Y / 32 * 6.283) * .35) * .5 + .5; s.c = s.ramp(['#18203f', '#27325f', '#3a487f', '#5265a0'], k * .85 + s.noise(24) * .04 + .05); s.h = k * 3.2; s.q[:] = .8; m, _ = s.box(-1, 28.6, 34, 1.5, .1); s.put(m, '#d9a546', .95, .3, .45, .7); m, _ = s.box(-1, .3, 34, 1.2, .1); s.put(m, '#b98a3a', .95, .3, .45, .7); return s
def slogan(s): plain(s, ['#d3d8d8', '#e3e7e6', '#f0f2f0']); m, d = s.box(-1, 8.5, 34, 15, .1); s.put(m, '#33427a', 1, .3, .4); [s.put(s.box(-1, y, 34, .5, .1)[0], '#e6c777', 1, .15) for y in (9.8, 21.7)]; return carve(s, '#f7f1da', [13.6], h=4.1, text='오늘도 안전하게.', dep=.25)
def gate(s):
    plate(s, ['#2b2e34', '#3a3e46', '#4c5159', '#646a73'], ['#4a281c', '#7a452e'], .22, 1, .5); s.frame(3.2, h=1.1, tint=1.15); d = np.abs(X - 16); s.c = s.c * (1 - .75 * ss(.7, .4, d))[..., None]; s.h -= ss(.9, .4, d) * 1.4
    for y in (10.6, 21.4): m, dd = s.box(3, y - 1, 26, 2, .4); s.c = mix(s.c, s.c * 1.2, m); s.h += m * .8
    for a in (6, 11.6, 20.4, 26):
        for b in (6, 10.6, 16, 21.4, 26): s.rivet(a, b, .95)
    return s
def crust(s): d, i = s.cells(3, .85); f = s.fbm(5, 5, .55); s.c = s.ramp(['#e6e0d3', '#f2eee5', '#fdfcf8'], .55 + f * .14 + (s.rnd(i) - .5) * .3); lip = np.exp(-((d - .55) / .4) ** 2); s.h = lip * .9 + f * .12 - ss(.35, 0, d) * .8; s.put(ss(.32, .05, d), '#b8ad98', .75); s.put(lip, '#ffffff', .6); s.q[:] = .6; return s
def cover(s):
    plate(s, ['#1f2b56', '#2b3a6c', '#394b84', '#4d62a0'], met=.6, q=.4); n = s.rn
    for x in (0, 16):
        for y in (0, 16): m, d = s.box(x + .25, y + .25, 15.5, 15.5, .8); s.c = mix(s.c * .35 if x + y == 0 else s.c, s.c / (.35 if x + y == 0 else 1), m) if 0 else s.c * (1 - .6 * (1 - m) * (np.abs((X - x - 8 + 16) % 32 - 16) < 8.01) * (np.abs((Y - y - 8 + 16) % 32 - 16) < 8.01))[..., None]; s.h += m * .8 * (1 - np.exp(-np.maximum(d, 0) / .5))
    for x, y in ((2, 2), (30, 2), (2, 30), (30, 30), (14, 14), (18, 18), (14, 18), (18, 14)): s.rivet(x, y, .7, '#dba84a')
    for _ in range(14): a, b, r = s.r.random() * 32, s.r.random() * 32, .12 + s.r.random() * .22; m, d = s.disc(a, b, r, .2); s.put(np.exp(-((r - d) / .5) ** 2), '#aebcf0', .4); s.put(m, '#ffffff', 1)
    return s
def finish(name):
    s = T(name); P[name](s); c, h = s.c, s.h
    if not s.cut or name in ('glass', 'fulgurite'): lo = blur(h, .5); cav = np.clip((h - lo) * .55, -.32, .2); big = np.clip((h - blur(h, 2.2)) * .16, -.18, .12); gy = np.clip((np.roll(h, 2, 0) - np.roll(h, -2, 0)) * -.5, -.13, .13); c = c * (1 + cav + big + gy)[..., None]
    if name.startswith('salt') or name == 'snow': c = c * .9
    c = np.clip(c, 0, 1); box = lambda a: np.asarray(a).reshape(OUT, S // OUT, OUT, S // OUT, *np.shape(a)[2:]).mean((1, 3)); g = box(h); dx = (np.roll(g, -1, 1) - np.roll(g, 1, 1)) * OUT / 64; dy = (np.roll(g, -1, 0) - np.roll(g, 1, 0)) * OUT / 64; n = np.stack([-dx * .55, -dy * .55, np.ones_like(dx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    if s.cut and name not in ('glass', 'fulgurite'): n[:] = (0, 0, 1); a = box(s.a); c = box(c * s.a[..., None]) / np.maximum(a, 1e-4)[..., None]; mean = (c * a[..., None]).sum((0, 1)) / a.sum(); c = np.where(a[..., None] < .02, mean, c)
    else: a, c = box(s.a), box(c)
    q, m = np.clip(box(s.q), .08, 1), box(s.m); b = np.where(m > .5, .5 - q * .5, .5 + q * .5)   # 파랑: 0.5 아래면 쇠(작을수록 거침), 위면 보통
    return c, a, np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, b], -1)
if __name__ == '__main__':
    pick = sys.argv[1:]; names = pick or list(P); res = {n: finish(n) for n in names}; C = 10; R = -(-len(names) // C); im = np.zeros((R * OUT, C * OUT, 4)); rl = np.zeros((R * OUT, C * OUT, 3)); rl[:] = (.5, .5, 1)
    for i, n in enumerate(names): y, x = i // C * OUT, i % C * OUT; c, a, r = res[n]; im[y:y + OUT, x:x + OUT, :3] = c; im[y:y + OUT, x:x + OUT, 3] = a; rl[y:y + OUT, x:x + OUT] = r
    A = Image.fromarray((im * 255 + .5).astype('uint8'), 'RGBA'); B = Image.fromarray((np.clip(rl, 0, 1) * 255 + .5).astype('uint8'), 'RGB')
    bg = Image.new('RGBA', A.size, (120, 140, 160, 255)); bg.alpha_composite(A); bg.convert('RGB').save('/tmp/tiles.png'); B.save('/tmp/relief.png')
    if pick: sys.exit()
    # 색과 투명도를 따로 둔다: 캔버스가 투명한 곳의 색을 지우기 때문
    A.convert('RGB').save(f'{ROOT}/assets/textures/tiles_color.webp', quality=88, method=6); Image.fromarray((im[..., 3] * 255 + .5).astype('uint8'), 'L').convert('RGB').save(f'{ROOT}/assets/textures/tiles_alpha.webp', quality=80, method=6); B.save(f'{ROOT}/assets/textures/tiles_relief.webp', quality=86, method=6)
    avg = {n: '#' + ''.join('%02x' % int(v * 255) for v in (res[n][0] * res[n][1][..., None]).sum((0, 1)) / res[n][1].sum()) for n in names}
    open(f'{ROOT}/src/data/tiles.js', 'w').write('// tools/tiles/paint.py가 만든 파일. 그림 순서와 평균 색\nexport const TILE_AVG = ' + json.dumps(avg) + ';\nexport const TILE_COLS = %d, TILE_SIZE = %d;\n' % (C, OUT))
    for f in ('color', 'alpha', 'relief'): print(f, os.path.getsize(f'{ROOT}/assets/textures/tiles_{f}.webp') // 1024, 'KB')
