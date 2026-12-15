"""Façades and props for the places inside the network: venues, boards, shelves, cabinets."""
import numpy as np
from env import (Layer, rect, frame, glow, text, text_mask, mask, rgb, poster, mural, photo,
                 screen, plate, FEET, HPX)


def doors(L, x, y, w, h, color='#1a1a1a', glass='#0f1413'):
    rect(L, x, y, w, h, '#060606')
    for i in range(2):
        dx = x + i * w / 2 + 6
        rect(L, dx, y + 6, w / 2 - 12, h - 6, color)
        rect(L, dx + 14, y + 26, w / 2 - 40, h * 0.45, glass)
        rect(L, dx + (w / 2 - 22 if i == 0 else 4), y + h * 0.55, 6, 40, '#5a5a5a')


def bulbs(L, x, y, w, h, color, every=26):
    dots = mask(w, h, lambda d: [d.ellipse((i - 4, j - 4, i + 4, j + 4), fill=255)
                                  for i in range(4, w, every) for j in (4, h - 5)] +
                [d.ellipse((i - 4, j - 4, i + 4, j + 4), fill=255) for j in range(4, h, every) for i in (4, w - 5)])
    L.over(x, y, rgb(color), dots)
    glow(L, x, y, dots, color, 8, 0.8)


def cinema(L, x, w, title, color='#cfe2ff', sub='COMING SOON'):
    """An old picture house: canopy with chasing bulbs, the title in light, doors and poster cases."""
    top = 240
    rect(L, x, top, w, 150, '#050608')
    bulbs(L, x, top, w, 150, '#ffe7b0')
    tw, th = text(L, title, x + w / 2, top + 26, 92, color, font='sans:800', spacing=18, glow_r=16, anchor='c')
    text(L, sub, x + w / 2, top + 122, 22, '#ffe7b0', font='mono', spacing=8, anchor='c')
    rect(L, x - 20, top + 150, w + 40, 10, '#141414')
    doors(L, x + w * 0.3, top + 200, w * 0.4, FEET - top - 210, '#0d0d10', '#0b0e14')
    for px in (x + 24, x + w - 24 - 150):
        plate(L, px, top + 210, 150, 230, '#ffe7b0', '#07080a', 4)
        # Key art in the case: a horizon and a single light above it.
        rect(L, px + 16, top + 380, 118, 2, color)
        disk = mask(40, 40, lambda d: d.ellipse((2, 2, 38, 38), fill=255))
        L.over(px + 55, top + 300, rgb(color), disk)
        glow(L, px + 55, top + 300, disk, color, 14, 0.7)
        text(L, title, px + 75, top + 400, 22, color, font='sans:800', spacing=4, anchor='c')
    return dict(x=x, w=w, door=(x + w / 2, top + 330))


def screening(L, x, w, title, color='#a6ffb2'):
    """A screening room behind a wall of stacked televisions, every one tuned slightly wrong."""
    top = 230
    rect(L, x, top, w, FEET - top - 30, '#040404')
    frame(L, x, top, w, FEET - top - 30, '#1b1b1b', 8)
    cols, rows = 4, 3
    tvw, tvh = (w - 80) / cols, 110
    tvs = []
    for r in range(rows):
        for c in range(cols):
            tx, ty = x + 40 + c * tvw, top + 120 + r * (tvh + 16)
            rect(L, tx, ty, tvw - 14, tvh, '#161616')
            rect(L, tx + 10, ty + 10, tvw - 44, tvh - 20, '#0a0f0b')
            tvs.append((tx + 10, ty + 10, tvw - 44, tvh - 20))
    # The title, split into colour channels that don't quite agree.
    for dx, col in ((-5, '#ff3b3b'), (5, '#3ad7ff')):
        m = text_mask(title, 74, 'sans:800', spacing=14)
        L.add(x + w / 2 - m.shape[1] / 2 + dx, top + 24, rgb(col), m * 0.6)
    text(L, title, x + w / 2, top + 24, 74, '#ecf5ea', font='sans:800', spacing=14, anchor='c')
    rec = mask(18, 18, lambda d: d.ellipse((0, 0, 17, 17), fill=255))
    L.over(x + w - 70, top + 34, rgb('#ff3b3b'), rec)
    text(L, 'REC', x + w - 44, top + 32, 20, '#ff3b3b', font='mono')
    return dict(x=x, w=w, tvs=tvs, door=(x + w / 2, top + 300))


def shelves(L, x, y, w, h, seed=0, warm=True, rows=None):
    rng = np.random.default_rng(seed)
    rows = rows or max(1, int(h // 120))
    rh = h / rows
    pal = ['#5b3a24', '#7a4f2b', '#3d2a1c', '#8c6a3a', '#2f3b2a', '#6b2b22', '#c9b48a', '#1f2a3a'] if warm else \
          ['#333', '#444', '#2a2a2a', '#555', '#3a3a3a', '#222']
    for r in range(rows):
        sy = y + r * rh
        rect(L, x, sy + rh - 10, w, 10, '#2a1d12' if warm else '#1c1c1c')
        cx = x + 6
        while cx < x + w - 14:
            bw = int(rng.integers(10, 26))
            bh = int(rh - 18 - rng.integers(0, 34))
            col = rgb(pal[rng.integers(0, len(pal))]) * (0.7 + 0.5 * rng.random())
            rect(L, cx, sy + rh - 10 - bh, bw - 2, bh, col)
            if rng.random() < 0.3:
                rect(L, cx + 2, sy + rh - 10 - bh + 12, bw - 6, 3, '#c9a24a' if warm else '#777')
            cx += bw
    return rows


def bookshop(L, x, w, title):
    """An independent bookshop: warm window, stacked shelves, a reading lamp, a serif sign."""
    top = 250
    rect(L, x, top, w, FEET - top - 25, '#1a110a')
    plate(L, x + 30, top + 18, w - 60, 92, '#c9a24a', '#0c0806', 3)
    text(L, title, x + w / 2, top + 26, 72, '#f2e3c4', font='serif', spacing=10, glow_r=10, anchor='c')
    win = (x + 40, top + 140, w * 0.58, FEET - top - 230)
    rect(L, *win, '#2b1a0e')
    shelves(L, win[0] + 10, win[1] + 10, win[2] - 20, win[3] - 20, seed=7, rows=3)
    # warm light pooling in the window
    g = np.zeros((int(win[3]), int(win[2])), np.float32)
    yy, xx = np.mgrid[0:g.shape[0], 0:g.shape[1]]
    g = np.exp(-(((xx - g.shape[1] * 0.7) / 180) ** 2 + ((yy - 60) / 160) ** 2))
    L.add(win[0], win[1], rgb('#ffb347'), g * 0.55)
    frame(L, *win, '#3b2614', 12)
    rect(L, win[0] + win[2] / 2 - 5, win[1], 10, win[3], '#3b2614')
    doors(L, x + w * 0.68, top + 140, w * 0.26, FEET - top - 165, '#2a1a0e', '#2e2112')
    text(L, 'OPEN', x + w * 0.81, top + 190, 22, '#ffb347', font='mono', spacing=4, anchor='c', glow_r=6)
    return dict(x=x, w=w, window=win, door=(x + w * 0.81, top + 330))


def crystal(L, x, w, title, color='#bff6ff'):
    """An installation in a dark alcove: a faceted crystal on a plinth throwing spectra."""
    top = 220
    rect(L, x, top, w, FEET - top - 25, '#020304')
    cx, cy = x + w / 2, top + 330
    pts = [(cx, cy - 210), (cx + 105, cy - 60), (cx + 70, cy + 140), (cx - 70, cy + 140), (cx - 105, cy - 60)]
    inner = [(cx, cy - 210), (cx + 20, cy - 10), (cx + 70, cy + 140), (cx - 70, cy + 140), (cx - 20, cy - 10)]
    sx, sy = int(cx - 130), int(cy - 230)
    lines = mask(260, 400, lambda d: [d.line([(p[0] - sx, p[1] - sy), (q[0] - sx, q[1] - sy)], fill=255, width=4)
                                      for poly in (pts, inner) for p, q in zip(poly, poly[1:] + poly[:1])] +
                 [d.line([(cx - sx, cy - 210 - sy), (cx - sx, cy + 140 - sy)], fill=255, width=2),
                  d.line([(cx - 105 - sx, cy - 60 - sy), (cx + 105 - sx, cy - 60 - sy)], fill=255, width=2)])
    fill = mask(260, 400, lambda d: d.polygon([(p[0] - sx, p[1] - sy) for p in pts], fill=70))
    L.over(sx, sy, rgb(color), fill)
    L.over(sx, sy, rgb(color), lines)
    glow(L, sx, sy, lines, color, 22, 0.8)
    # spectra thrown across the alcove floor
    spec = ['#ff4d4d', '#ffb000', '#fff15a', '#3dff9a', '#3ad7ff']
    for i, c in enumerate(spec):
        ray = mask(w, FEET - cy, lambda d, i=i: d.line([(w / 2, 0), (w * (0.05 + i * 0.07), FEET - cy - 40)], fill=150, width=6))
        L.add(x, cy + 140 - 140, rgb(c), ray * 0.7)
    rect(L, cx - 80, cy + 140, 160, FEET - cy - 165, '#141414')
    frame(L, cx - 80, cy + 140, 160, FEET - cy - 165, '#2a2a2a', 3)
    for px in (x + 40, x + w - 52):
        rect(L, px, FEET - 150, 12, 125, '#3a3a3a')
    rect(L, x + 46, FEET - 140, w - 92, 4, '#8b1d1d')
    text(L, title, cx, top + 26, 54, color, font='sans:800', spacing=22, glow_r=12, anchor='c')
    return dict(x=x, w=w, center=(cx, cy), door=(cx, cy))


def storefront(L, x, w, title):
    """A streetwear shop: black glass, a neon pink sign, yellow racing stripes, mannequins."""
    top = 235
    rect(L, x, top, w, FEET - top - 25, '#030303')
    rect(L, x, top + 120, w, 10, '#ffe11a')
    rect(L, x, top + 136, w, 4, '#ffe11a')
    text(L, title, x + w / 2, top + 16, 96, '#ff2e88', font='sans:800', spacing=20, glow_r=20, anchor='c')
    win = (x + 30, top + 170, w - 60, FEET - top - 230)
    rect(L, *win, '#080808')
    frame(L, *win, '#1b1b1b', 6)
    for i, mx in enumerate(np.linspace(win[0] + 90, win[0] + win[2] - 90, 3)):
        mannequin(L, mx, win[1] + win[3] - 10, jacket=['#141414', '#1d1d1d', '#141414'][i], stripe='#ff2e88' if i != 1 else '#ffe11a')
    chk = mask(w, 22, lambda d: [d.rectangle((i, (i // 22 % 2) * 11, i + 10, (i // 22 % 2) * 11 + 10), fill=255) for i in range(0, w, 22)])
    L.over(x, FEET - 48, rgb('#e8e6df') * 0.6, chk)
    return dict(x=x, w=w, door=(x + w / 2, top + 330))


def mannequin(L, cx, floor, jacket='#141414', stripe='#ff2e88'):
    h = 300
    m = mask(140, h, lambda d: (d.ellipse((52, 0, 88, 40), fill=255), d.rectangle((62, 38, 78, 54), fill=255),
                                d.polygon([(28, 56), (112, 56), (104, 190), (36, 190)], fill=255),
                                d.rectangle((44, 188, 64, h - 8), fill=255), d.rectangle((76, 188, 96, h - 8), fill=255)))
    L.over(cx - 70, floor - h, rgb('#6c6c6c') * 0.55, m)
    jm = mask(140, h, lambda d: d.polygon([(26, 56), (114, 56), (108, 196), (32, 196)], fill=255))
    L.over(cx - 70, floor - h, rgb(jacket) * 1.6, jm)
    sm = mask(140, h, lambda d: (d.line([(30, 70), (40, 190)], fill=255, width=6), d.line([(110, 70), (100, 190)], fill=255, width=6)))
    L.over(cx - 70, floor - h, rgb(stripe), sm)


def gate(L, x, w, title, color='#ff7a8a'):
    """An arched gate into a district of games, hung with lanterns, petals underfoot."""
    top = 210
    arch = mask(w, FEET - top, lambda d: (d.rectangle((0, 120, 46, FEET - top), fill=255),
                                         d.rectangle((w - 46, 120, w, FEET - top), fill=255),
                                         d.pieslice((0, 0, w, 260), 180, 360, fill=255)))
    hole = mask(w, FEET - top, lambda d: (d.pieslice((46, 46, w - 46, 230), 180, 360, fill=255),
                                          d.rectangle((46, 138, w - 46, FEET - top), fill=255)))
    L.over(x, top, rgb('#1a0d10'), np.clip(arch - hole, 0, 1))
    edge = mask(w, FEET - top, lambda d: d.arc((8, 8, w - 8, 252), 180, 360, fill=255, width=6))
    L.over(x, top, rgb(color), edge)
    glow(L, x, top, edge, color, 14, 0.6)
    # inside: a warm district glow
    g = hole * 0.0
    yy, xx = np.mgrid[0:hole.shape[0], 0:hole.shape[1]]
    g = np.exp(-(((xx - w / 2) / (w * 0.35)) ** 2 + ((yy - 380) / 260) ** 2)) * hole
    L.add(x, top, rgb(color) * 0.6, g)
    for i in range(5):
        lx = x + 70 + i * (w - 140) / 4
        lan = mask(30, 44, lambda d: d.ellipse((0, 0, 29, 43), fill=255))
        rect(L, lx + 14, top + 90, 2, 60, '#333')
        L.over(lx, top + 150, rgb('#ffb000'), lan)
        glow(L, lx, top + 150, lan, '#ffb000', 12, 0.7)
    text(L, title, x + w / 2, top + 40, 46, '#ffe3e7', font='sans:800', spacing=8, glow_r=10, anchor='c')
    return dict(x=x, w=w, door=(x + w / 2, top + 420))


def gearmask(r, teeth=12):
    s = int(r * 2 + 16)
    c = s / 2

    def draw(d):
        pts = []
        for i in range(teeth * 2):
            a = np.pi * i / teeth
            rr = r + (8 if i % 2 == 0 else 0)
            pts.append((c + rr * np.cos(a), c + rr * np.sin(a)))
        d.polygon(pts, fill=255)
        d.ellipse((c - r * 0.45, c - r * 0.45, c + r * 0.45, c + r * 0.45), fill=0)
    return mask(s, s, draw)


def booth(L, x, w, title, color='#d8a54a'):
    """A brass booth: gears, pipes and a board of symbols waiting to be read."""
    top = 250
    rect(L, x, top, w, FEET - top - 25, '#120c05')
    frame(L, x, top, w, FEET - top - 25, color, 5)
    for gx, gy, r in ((x + 70, top + 150, 50), (x + 150, top + 200, 34), (x + w - 90, top + 170, 60)):
        g = gearmask(r)
        L.over(gx - g.shape[1] / 2, gy - g.shape[0] / 2, rgb(color) * 0.9, g)
    for py in (top + 300, top + 330):
        rect(L, x + 20, py, w - 40, 10, '#6b4a1c')
    board = (x + 60, top + 370, w - 120, 180)
    rect(L, *board, '#070502')
    frame(L, *board, color, 3)
    rng = np.random.default_rng(3)
    for i in range(6):
        for j in range(3):
            gx, gy = board[0] + 24 + i * (board[2] - 48) / 6, board[1] + 22 + j * 52
            k = int(rng.integers(0, 4))
            gm = mask(34, 34, lambda d, k=k: [
                lambda: (d.ellipse((4, 4, 30, 30), outline=255, width=3), d.line([(17, 4), (17, 30)], fill=255, width=3)),
                lambda: (d.polygon([(17, 3), (31, 31), (3, 31)], outline=255, width=3)),
                lambda: (d.rectangle((5, 5, 29, 29), outline=255, width=3), d.line([(5, 17), (29, 17)], fill=255, width=3)),
                lambda: (d.arc((4, 4, 30, 30), 0, 270, fill=255, width=3), d.ellipse((14, 14, 20, 20), fill=255)),
            ][k]())
            L.over(gx, gy, rgb(color), gm)
    text(L, title, x + w / 2, top + 22, 40, color, font='sans:800', spacing=8, glow_r=8, anchor='c')
    return dict(x=x, w=w, board=board, door=(x + w / 2, top + 300))


def booth_onair(L, x, w, title='ON AIR'):
    top = 260
    rect(L, x, top, w, FEET - top - 25, '#0b0b0b')
    win = (x + 40, top + 110, w - 80, 260)
    rect(L, *win, '#06080a')
    frame(L, *win, '#2a2a2a', 10)
    # a microphone on a boom, and a desk
    rect(L, win[0] + 40, win[1] + 200, win[2] - 80, 18, '#1d1d1d')
    m = mask(win[2], win[3], lambda d: (d.line([(win[2] * 0.6, 30), (win[2] * 0.45, 120)], fill=255, width=5),
                                        d.ellipse((win[2] * 0.45 - 18, 110, win[2] * 0.45 + 18, 160), fill=255)))
    L.over(win[0], win[1], rgb('#5c5c5c'), m)
    plate(L, x + w / 2 - 110, top + 22, 220, 64, '#ff3b3b', '#1a0505', 4)
    text(L, title, x + w / 2, top + 34, 40, '#ff4d4d', font='sans:800', spacing=6, anchor='c', glow_r=12)
    return dict(x=x, w=w, window=win, door=(x + w / 2, top + 240))


def cabinet(L, x, color, floor=FEET - 20, seed=0):
    w, h = 130, 330
    rect(L, x, floor - h, w, h, '#0c0c0c')
    rect(L, x + 6, floor - h + 6, w - 12, 46, color)
    rect(L, x + 14, floor - h + 64, w - 28, 120, '#020202')
    frame(L, x + 14, floor - h + 64, w - 28, 120, '#2a2a2a', 3)
    rect(L, x - 8, floor - h + 200, w + 16, 40, '#151515')
    stick = mask(20, 40, lambda d: (d.rectangle((8, 10, 12, 40), fill=255), d.ellipse((0, 0, 20, 20), fill=255)))
    L.over(x + 30, floor - h + 172, rgb('#e8e6df') * 0.6, stick)
    for i in range(3):
        b = mask(14, 14, lambda d: d.ellipse((0, 0, 13, 13), fill=255))
        L.over(x + 70 + i * 16, floor - h + 214, rgb(['#ff4d4d', '#ffb000', '#3ad7ff'][i]), b)
    glow(L, x + 14, floor - h + 64, np.ones((120, w - 28), np.float32) * 0.3, color, 20, 0.6)
    return (x + 14, floor - h + 64, w - 28, 120)


def board_box(L, x, y, w, h, title='DEPARTURES'):
    rect(L, x, y, w, h, '#050505')
    frame(L, x, y, w, h, '#2b2b2b', 6)
    rect(L, x + 6, y + 6, w - 12, 34, '#120c00')
    text(L, title, x + 20, y + 12, 22, '#ffb000', font='mono', spacing=6)
    return (x + 14, y + 48, w - 28, h - 60)


def chalkboard(L, x, y, w, h, crop=None):
    rect(L, x, y, w, h, '#0e1a12')
    frame(L, x, y, w, h, '#4a3a22', 12)
    if crop:
        a = mural(L, crop, x + 30, y + 24, h=h - 60, color='#e8e6df', strength=0.9, halo=0)
    return (x + 16, y + 16, w - 32, h - 32)


def banner(L, x, w, title, color, icon=None, top=230, h=430):
    pts = [(0, 0), (w, 0), (w, h), (w / 2, h - 50), (0, h)]
    m = mask(w, h, lambda d: d.polygon(pts, fill=255))
    L.over(x, top, rgb(color) * 0.28, m)
    edge = mask(w, h, lambda d: d.line(pts + [pts[0]], fill=255, width=4))
    L.over(x, top, rgb(color), edge)
    rect(L, x - 12, top - 12, w + 24, 10, '#4a4a4a')
    if icon:
        icon(L, x + w / 2, top + 150)
    words = title.split(' ')
    for i, wd in enumerate(words):
        text(L, wd, x + w / 2, top + 250 + i * 40, 30, '#efe9dc', font='sans:800', spacing=3, anchor='c')
