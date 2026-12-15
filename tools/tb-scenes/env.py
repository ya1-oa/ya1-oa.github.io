"""Drawing primitives for TRIPLE BLACK station scenes.

Scenes are composed in RGB at CW x CH pixels per character cell, 990 px tall.
A Layer holds premultiplied colour and coverage. Everything is drawn from the reference
crops (murals, posters, windows) or procedurally (architecture, venues, props).
"""
import os
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
from ascii import HPX, CW

REF = os.environ.get('TB_REF', '/mnt/user-data/uploads')
FONTS = os.environ.get('TB_FONTS', '/tmp')
FONT = {
    'vt': f'{FONTS}/vt323-latin-400-normal.ttf',
    'serif': f'{FONTS}/instrument-serif-latin-400-normal.ttf',
    'mono': f'{FONTS}/geist-mono-latin-wght-normal.ttf',
    'sans': f'{FONTS}/inter-tight-latin-wght-normal.ttf',
}

# Crops of the reference boards, in thumbnail coordinates (boards at 900 px wide,
# the workshop photograph at 720). `blur` boxes (fractions of the crop) are smudged
# before anything is drawn: small faces on posters, and the spines of a book stack.
CROPS = {
    'platform': ('22f05078', (0, 0, 900, 507), [(0.10, 0.12, 0.30, 0.42), (0.15, 0.55, 0.28, 0.80)]),
    'workshop': ('332bd22a', (0, 0, 720, 900), [(0.76, 0.50, 1.0, 0.74)]),
    'corridor': ('0eda4737', (0, 412, 330, 600), []),
    'solder': ('0eda4737', (618, 410, 770, 600), []),
    'tower': ('0eda4737', (768, 405, 900, 600), []),
    'case': ('0eda4737', (690, 8, 900, 235), [(0.70, 0.75, 0.95, 0.90)]),
    'tattoo': ('0eda4737', (0, 0, 362, 425), []),
    'culture': ('0eda4737', (655, 243, 895, 402), []),
    'futeng': ('0eda4737', (318, 408, 632, 598), []),
    'tbposter': ('0eda4737', (365, 12, 650, 405), []),
    'mural': ('3252d1a9', (0, 455, 200, 600), []),
    'crt': ('3252d1a9', (695, 462, 793, 598), []),
    'future': ('3252d1a9', (795, 462, 900, 598), []),
    'archbook': ('3252d1a9', (505, 462, 597, 598), []),
    'renpost': ('3252d1a9', (595, 462, 695, 598), []),
    'treat': ('3252d1a9', (0, 0, 900, 106), []),
    'hood': ('5f59b6d8', (0, 205, 145, 330), []),
    'sax': ('5f59b6d8', (555, 228, 725, 380), [(0.0, 0.62, 0.32, 1.0)]),
    'terminal': ('5f59b6d8', (680, 70, 845, 185), []),
    'dish': ('5f59b6d8', (590, 20, 700, 170), []),
    'columns': ('5f59b6d8', (780, 215, 895, 325), []),
    'books': ('5f59b6d8', (710, 235, 795, 325), []),
    'keyhole': ('5f59b6d8', (160, 220, 265, 320), []),
    'wrench': ('5f59b6d8', (0, 355, 135, 475), []),
    'tree': ('5f59b6d8', (10, 465, 120, 580), []),
    'pyramid': ('5f59b6d8', (380, 430, 545, 512), []),
    'equation': ('5f59b6d8', (780, 365, 898, 470), []),
    'heads': ('5f59b6d8', (280, 300, 570, 440), []),
    'atom': ('5f59b6d8', (595, 355, 765, 475), []),
    'headwrap': ('6f8c96ec', (0, 245, 185, 490), []),
    'visor': ('6f8c96ec', (735, 300, 900, 600), []),
    'skyline': ('6f8c96ec', (0, 495, 270, 600), []),
    'bldg': ('6f8c96ec', (560, 130, 900, 240), []),
    'winged': ('6f8c96ec', (250, 468, 625, 600), []),
    'bookcity': ('6d4b1e4a', (5, 410, 200, 525), []),
    'triptych': ('6d4b1e4a', (195, 5, 435, 190), []),
    'globe': ('6d4b1e4a', (765, 15, 897, 178), []),
}
_cache = {}


def crop(name):
    if name in _cache:
        return _cache[name]
    src, box, blurs = CROPS[name]
    im = Image.open(f'{REF}/{src}-image.png').convert('RGB')
    f = im.width / (720 if src == '332bd22a' else 900)
    im = im.crop(tuple(int(v * f) for v in box))
    a = np.asarray(im).copy()
    for (x0, y0, x1, y1) in blurs:
        h, w = a.shape[:2]
        X0, Y0, X1, Y1 = int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)
        r = a[Y0:Y1, X0:X1]
        a[Y0:Y1, X0:X1] = cv2.GaussianBlur(cv2.GaussianBlur(r, (0, 0), 18), (0, 0), 10)
    _cache[name] = Image.fromarray(a)
    return _cache[name]


def rgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


class Layer:
    def __init__(self, w):
        self.w = w
        self.c = np.zeros((HPX, w, 3), np.float32)   # premultiplied colour
        self.a = np.zeros((HPX, w), np.float32)

    def _clip(self, x, y, m):
        h, w = m.shape[:2]
        x0, y0, x1, y1 = max(0, x), max(0, y), min(self.w, x + w), min(HPX, y + h)
        if x1 <= x0 or y1 <= y0:
            return None
        return (slice(y0, y1), slice(x0, x1)), (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x))

    def over(self, x, y, color, m):
        """Paint colour (HxWx3 or 3-vector) with coverage m at (x, y), over what is there."""
        x, y = int(x), int(y)
        r = self._clip(x, y, m)
        if r is None:
            return
        dst, src = r
        mm = m[src]
        col = color[src] if np.ndim(color) == 3 else np.broadcast_to(color, mm.shape + (3,))
        self.c[dst] = self.c[dst] * (1 - mm[..., None]) + col * mm[..., None]
        self.a[dst] = self.a[dst] * (1 - mm) + mm

    def add(self, x, y, color, m):
        """Add light (glows, reflections)."""
        x, y = int(x), int(y)
        r = self._clip(x, y, m)
        if r is None:
            return
        dst, src = r
        mm = m[src]
        col = color[src] if np.ndim(color) == 3 else np.broadcast_to(color, mm.shape + (3,))
        self.c[dst] = self.c[dst] + col * mm[..., None]


def mask(w, h, draw):
    im = Image.new('L', (int(w), int(h)), 0)
    draw(ImageDraw.Draw(im))
    return np.asarray(im, np.float32) / 255


def rect(L, x, y, w, h, color, alpha=1.0):
    L.over(x, y, rgb(color) if isinstance(color, str) else color, np.full((int(h), int(w)), alpha, np.float32))


def frame(L, x, y, w, h, color, t=4, alpha=1.0):
    for (a, b, c, d) in ((x, y, w, t), (x, y + h - t, w, t), (x, y, t, h), (x + w - t, y, t, h)):
        rect(L, a, b, c, d, color, alpha)


def glow(L, x, y, m, color, radius=18, strength=0.6):
    pad = radius * 3
    big = np.zeros((m.shape[0] + 2 * pad, m.shape[1] + 2 * pad), np.float32)
    big[pad:pad + m.shape[0], pad:pad + m.shape[1]] = m
    g = cv2.GaussianBlur(big, (0, 0), radius) * strength
    L.add(x - pad, y - pad, rgb(color) if isinstance(color, str) else color, g)


def font_of(font, size):
    name, _, wt = font.partition(':')
    f = ImageFont.truetype(FONT[name], int(size))
    if wt:
        try:
            f.set_variation_by_axes([int(wt)])
        except Exception:
            pass
    return f


def text_mask(s, size, font='vt', spacing=0):
    f = font_of(font, size)
    if spacing:
        ws = [f.getbbox(ch)[2] if ch != ' ' else size * 0.35 for ch in s]
        w = int(sum(ws) + spacing * (len(s) - 1)) + 4
    else:
        b = f.getbbox(s)
        w = b[2] + 4
    h = int(size * 1.25)

    def draw(d):
        if spacing:
            x = 0
            for ch, cw in zip(s, ws):
                d.text((x, 0), ch, font=f, fill=255)
                x += cw + spacing
        else:
            d.text((0, 0), s, font=f, fill=255)
    m = mask(w, h, draw)
    ys = np.where(m.max(1) > 0)[0]
    return m[ys[0]:ys[-1] + 1] if len(ys) else m


def text(L, s, x, y, size, color, font='vt', spacing=0, glow_r=0, anchor='l'):
    m = text_mask(s, size, font, spacing)
    if anchor == 'c':
        x -= m.shape[1] / 2
    elif anchor == 'r':
        x -= m.shape[1]
    L.over(x, y, rgb(color) if isinstance(color, str) else color, m)
    if glow_r:
        glow(L, int(x), int(y), m, color, glow_r, 0.55)
    return m.shape[1], m.shape[0]


def resize(im, h=None, w=None):
    if w is None:
        w = int(im.width * h / im.height)
    if h is None:
        h = int(im.height * w / im.width)
    return im.resize((int(w), int(h)), Image.LANCZOS)


def ink(name, h=None, w=None, gamma=0.9):
    """Coverage of the ink in a paper illustration: dark lines on cream become 0..1."""
    g = np.asarray(resize(crop(name), h, w).convert('L'), np.float32)
    p, k = np.percentile(g, 90), np.percentile(g, 3)
    return np.clip((p - g) / max(1, p - k), 0, 1) ** gamma


def mural(L, name, x, y, h=None, w=None, color='#e8e6df', strength=1.0, halo=14):
    """An illustration painted onto the wall as light: ink glows in one colour."""
    a = ink(name, h, w) * strength
    L.over(x, y, rgb(color), a * 0.92)
    if halo:
        glow(L, x, y, a, color, halo, 0.35)
    return a.shape[1], a.shape[0]


def poster(L, name, x, y, h=None, w=None, paper=0.62, tint='#e8dcc0', border=None, torn=True, seed=0):
    """A paper print pasted on the wall: the paper catches the lamp, the ink stays black."""
    im = resize(crop(name), h, w)
    g = np.asarray(im.convert('L'), np.float32) / 255
    p, k = np.percentile(g, 92), np.percentile(g, 2)
    v = np.clip((g - k) / max(1e-3, p - k), 0, 1) ** 1.1
    col = v[..., None] * rgb(tint) * paper
    a = np.ones(g.shape, np.float32)
    if torn:
        rng = np.random.default_rng(seed)
        hh, ww = g.shape
        for side in range(4):
            n = ww if side < 2 else hh
            edge = np.clip(np.cumsum(rng.normal(0, 1.2, n)), -6, 6) + 6
            for i in range(n):
                d = int(edge[i])
                if side == 0: a[:d, i] = 0
                elif side == 1: a[hh - d:, i] = 0
                elif side == 2: a[i, :d] = 0
                else: a[i, ww - d:] = 0
    L.over(x, y, col, a)
    if border:
        frame(L, x - 5, y - 5, im.width + 10, im.height + 10, border, 4)
    return im.width, im.height


def grade(a, exposure=1.0, sat=0.75, lift=0.0, tint=None):
    a = a.astype(np.float32) / 255
    g = a @ np.array([0.299, 0.587, 0.114], np.float32)
    out = g[..., None] + (a - g[..., None]) * sat
    if tint is not None:
        out = out * (1 - 0.35) + g[..., None] * rgb(tint) * 0.35 * 1.6
    return np.clip(out * exposure + lift, 0, 1)


def photo(L, name, x, y, h=None, w=None, exposure=1.05, sat=0.8, tint=None, border=None, bw=5):
    im = resize(crop(name), h, w)
    col = grade(np.asarray(im), exposure, sat, tint=tint)
    L.over(x, y, col, np.ones(col.shape[:2], np.float32))
    if border:
        frame(L, x - bw, y - bw, im.width + 2 * bw, im.height + 2 * bw, border, bw)
    return im.width, im.height


def window(L, name, x, y, h, frame_color='#1a1a1a', edge='#e8e6df', exposure=1.1, mullions=1):
    """A photograph seen through a framed window in the station wall."""
    w, hh = photo(L, name, x, y, h=h, exposure=exposure)
    frame(L, x - 18, y - 18, w + 36, hh + 36, frame_color, 18)
    frame(L, x - 2, y - 2, w + 4, hh + 4, edge, 2, 0.7)
    for i in range(1, mullions + 1):
        rect(L, x + w * i / (mullions + 1) - 4, y, 8, hh, frame_color)
    # Glass: a faint diagonal sheen.
    sheen = mask(w, hh, lambda d: d.polygon([(w * 0.1, 0), (w * 0.22, 0), (w * 0.02, hh), (-w * 0.1, hh)], fill=40))
    L.add(x, y, rgb('#ffffff'), sheen)
    return w, hh


# ── architecture ────────────────────────────────────────────────────────────────
CEIL, WALL, FLOOR = 110, 120, 760
FEET = 905          # where people stand


def lamps_at(W, every=380, start=150):
    return list(range(start, W, every))


def station(W, line, name, lamp_every=380, tile='#121314', wall='#0b0b0c', badge='L01', seed=1):
    """A platform seen from the track side: ceiling lamps, tiled wall, name frieze,
    the line's neon strip, a wet floor and a tactile edge. Returns (back, front)."""
    rng = np.random.default_rng(seed)
    B, F = Layer(W), Layer(W)
    lamps = lamps_at(W, lamp_every)
    xs = np.arange(W, dtype=np.float32)
    light = np.zeros(W, np.float32)
    for lx in lamps:
        light += np.exp(-((xs - lx) ** 2) / (2 * 210 ** 2))
    light = np.clip(light, 0, 1.2)
    ys = np.arange(HPX, dtype=np.float32)[:, None]
    fall = np.clip(1.15 - (ys - CEIL) / 900, 0.35, 1.0)
    shade = (0.35 + 0.85 * light[None, :]) * fall
    # wall + tiles
    base = np.zeros((HPX, W, 3), np.float32) + rgb(wall)
    tw, th = 64, 30
    yy, xx = np.mgrid[0:HPX, 0:W]
    off = ((yy // th) % 2) * (tw // 2)
    mort = (((xx + off) % tw) < 2) | ((yy % th) < 2)
    noise = rng.random((HPX // th + 1, W // tw + 2)).astype(np.float32)
    tilev = noise[yy // th, (xx + off) // tw] * 0.035
    base = base + tilev[..., None] + np.where(mort[..., None], rgb(tile) - rgb(wall) + 0.03, 0)
    base = base * shade[..., None]
    base[:CEIL] = rgb('#050505')
    B.over(0, 0, base, np.ones((HPX, W), np.float32))
    # ceiling lamps
    for lx in lamps:
        m = np.ones((10, 150), np.float32)
        B.over(lx - 75, 60, rgb('#f3efe2'), m)
        glow(B, lx - 75, 60, m, '#f3efe2', 26, 0.9)
        rect(B, lx - 82, 56, 164, 3, '#2a2a2a')
    # cables along the ceiling
    for k, yy0 in enumerate((24, 34, 96)):
        rect(B, 0, yy0, W, 2, '#1c1c1c')
    # frieze with the station's name
    rect(B, 0, WALL, W, 78, '#060606')
    rect(B, 0, WALL, W, 3, line)
    rect(B, 0, WALL + 75, W, 3, line)
    step = 1500
    for x0 in range(260, W, step):
        badge_mask = mask(66, 66, lambda d: d.ellipse((2, 2, 63, 63), outline=255, width=5))
        B.over(x0, WALL + 6, rgb(line), badge_mask)
        text(B, badge, x0 + 33, WALL + 26, 22, line, font='sans:800', anchor='c')
        text(B, name, x0 + 92, WALL + 14, 54, '#ece9e0', font='sans:800', spacing=10, glow_r=8)
    # the line's neon strip
    strip = np.ones((7, W), np.float32)
    B.over(0, 318, rgb(line), strip)
    glow(B, 0, 318, strip, line, 14, 0.8)
    # floor: perspective lines, wet reflections, tactile edge
    fl = np.zeros((HPX - FLOOR, W, 3), np.float32) + rgb('#0c0c0c')
    B.over(0, FLOOR, fl, np.ones(fl.shape[:2], np.float32))
    y, gap = FLOOR + 6, 10
    while y < HPX - 30:
        rect(B, 0, y, W, 2, '#202020')
        y += gap
        gap = int(gap * 1.35) + 2
    rect(B, 0, FLOOR, W, 4, '#2a2a2a')
    refl = B.c[FLOOR - 230:FLOOR][::-1].copy()
    refl = cv2.GaussianBlur(refl, (0, 0), 5) * 0.22
    B.add(0, FLOOR + 4, refl[: HPX - FLOOR - 4], np.ones(refl.shape[:2], np.float32)[: HPX - FLOOR - 4])
    tact = mask(W, 18, lambda d: [d.rectangle((i, 2, i + 5, 15), fill=255) for i in range(0, W, 12)])
    B.over(0, 952, rgb('#d9a520') * 0.75, tact)
    rect(B, 0, 975, W, 15, '#151515')
    return B, F


def pillar(F, x, line, label=''):
    w = 86
    rect(F, x, 0, w, HPX, '#070707')
    rect(F, x, 0, 3, HPX, '#2b2b2b')
    rect(F, x + w - 3, 0, 3, HPX, '#1d1d1d')
    rect(F, x + 10, 0, 2, HPX, '#121212')
    if label:
        rect(F, x + 9, 410, w - 18, 92, '#0a0a0a')
        frame(F, x + 9, 410, w - 18, 92, line, 3)
        text(F, label, x + w / 2, 438, 34, line, font='sans:800', anchor='c', glow_r=6)


def pillars(F, W, line, label, every=1150, start=560, skip=()):
    for x in range(start, W - 80, every):
        if not any(a <= x <= b for a, b in skip):
            pillar(F, x, line, label)


def bench(F, x, y=FEET - 70):
    rect(F, x, y, 230, 14, '#262626')
    rect(F, x, y - 40, 230, 10, '#1d1d1d')
    rect(F, x + 14, y + 14, 10, 56, '#141414')
    rect(F, x + 206, y + 14, 10, 56, '#141414')


def screen(L, x, y, w, h, color='#3dff9a', bezel='#151515'):
    rect(L, x - 14, y - 14, w + 28, h + 28, bezel)
    rect(L, x, y, w, h, '#020403')
    frame(L, x, y, w, h, color, 2, 0.5)
    glow(L, x, y, np.ones((h, w), np.float32) * 0.25, color, 30, 0.5)


def plate(L, x, y, w, h, color, fill='#080808', t=3):
    rect(L, x, y, w, h, fill)
    frame(L, x, y, w, h, color, t)
