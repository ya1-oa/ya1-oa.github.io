"""Every place in the TRIPLE BLACK network, composed and written out as ASCII scene modules.

    TB_REF=<boards> TB_FONTS=<ttf fonts> python3 tools/tb-walls/scenes.py

Needs the reference boards (TB_REF) and TTF copies of the site fonts (TB_FONTS); see env.py.
Output: 3blak/tex/wall-<id>.jpg and js/tb/walls.mjs.
"""
import json
import os
import sys
import numpy as np
from env import *
from venues import *
from ascii import encode, CW, CH, ROWS

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'tb', 'scenes')
G, A, R, C, BONE = '#3dff9a', '#ffb000', '#ff6a4d', '#3ad7ff', '#e8e6df'
SCENES = {}

# ── relief: where each built thing sits on the wall, and how far it stands out ──
# The 3D stations push these out of the wall as blocks cut from the same picture.
RELIEF = []
import env as _env, venues as _venues


def _rec(name, depth, rect_of):
    mod = _venues if hasattr(_venues, name) and name not in ('poster', 'photo', 'mural', 'screen', 'plate', 'window') else _env
    fn = getattr(mod, name)

    def wrapped(L, *a, **k):
        r = fn(L, *a, **k)
        try:
            x, y, w, h = rect_of(r, *a, **k)
            RELIEF.append((id(L), name, float(x), float(y), float(w), float(h), depth))
        except Exception:
            pass
        return r
    for m in (_env, _venues):
        if hasattr(m, name): setattr(m, name, wrapped)
    globals()[name] = wrapped


_rec('poster', 0.05, lambda r, name, x, y, *a, **k: (x, y, r[0], r[1]))
_rec('photo', 0.04, lambda r, name, x, y, *a, **k: (x, y, r[0], r[1]))
_rec('window', 0.16, lambda r, name, x, y, *a, **k: (x - 18, y - 18, r[0] + 36, r[1] + 36))
_rec('screen', 0.12, lambda r, x, y, w, h, *a, **k: (x - 14, y - 14, w + 28, h + 28))
_rec('plate', 0.05, lambda r, x, y, w, h, *a, **k: (x, y, w, h))
_rec('board_box', 0.1, lambda r, x, y, w, h, *a, **k: (x, y, w, h))
_rec('chalkboard', 0.06, lambda r, x, y, w, h, *a, **k: (x, y, w, h))
_rec('banner', 0.03, lambda r, x, w, title, color, icon=None, top=230, h=430: (x, top, w, h))
_rec('cabinet', 0.45, lambda r, x, color, floor=FEET - 20, seed=0: (x - 8, floor - 330, 146, 330))
for _n, _top in (('cinema', 240), ('screening', 230), ('bookshop', 250), ('crystal', 220), ('storefront', 235), ('gate', 210), ('booth', 250), ('booth_onair', 260)):
    _rec(_n, 0.32, (lambda t: lambda r, *a, **k: (r['x'] - 20, t, r['w'] + 40, 760 - t))(_top))


def scene(fn):
    SCENES[fn.__name__.replace('_', '-')] = fn
    return fn


def spot(x, y, label, go):
    return {'x': round(x / CW, 1), 'y': round(y / CH, 1), 'label': label, 'go': go}


def box(x, y, w, h):
    return [round(x / CW, 1), round(y / CH, 1), round(w / CW, 1), round(h / CH, 1)]


def room(W, wall='#0d0b0a', floor='#0a0908', floor_y=780, lamp=None, seed=0):
    """An interior: a wall, a floor, and light where the lamp is."""
    B, F = Layer(W), Layer(W)
    rng = np.random.default_rng(seed)
    base = np.zeros((HPX, W, 3), np.float32) + rgb(wall)
    base += rng.random((HPX, W, 1)).astype(np.float32) * 0.012
    base[floor_y:] = rgb(floor)
    yy = np.arange(HPX)[:, None]
    for y in range(floor_y + 8, HPX, 26):
        base[y:y + 2] += 0.03
    B.over(0, 0, base, np.ones((HPX, W), np.float32))
    rect(B, 0, floor_y, W, 4, '#222')
    return B, F


def people(walk=0, band=(FEET, FEET), stand=(), scale=1.0, color=BONE):
    return {'walk': walk, 'band': [round(band[0] / CH, 1), round(band[1] / CH, 1)], 'stand': [
        {'x': round(x / CW, 1), 'kind': k} for x, k in stand], 'scale': scale, 'color': color}


# ── Central ─────────────────────────────────────────────────────────────────────
@scene
def central():
    W = photo_width('corridor')
    B, F = Layer(W), Layer(W)
    photo(B, 'corridor', 0, 0, h=HPX, exposure=0.95, sat=0.6)
    return B, F, [spot(900, 380, 'THE NETWORK MAP', '#map')], [], people(), 600


def photo_width(name, h=HPX):
    im = crop(name)
    return int(im.width * h / im.height) // CW * CW


# ── Line 1 · Knowledge & Technology ─────────────────────────────────────────────
@scene
def academy():
    W = 3000
    B, F = station(W, G, 'THE ACADEMY', badge='L01', seed=2)
    chalk = chalkboard(B, 240, 240, 640, 440, 'equation')
    mural(B, 'bookcity', 1000, 300, h=360, color=G)
    poster(B, 'headwrap', 1520, 250, h=470, seed=3)
    poster(B, 'triptych', 1900, 300, h=330, seed=4)
    cal = (2340, 260, 520, 430)
    plate(B, *cal, G, '#040604', 4)
    text(B, 'RESIDENCY', cal[0] + 26, cal[1] + 20, 34, G, font='sans:800', spacing=6)
    for i in range(30):
        cx, cy = cal[0] + 26 + (i % 6) * 80, cal[1] + 80 + (i // 6) * 66
        frame(B, cx, cy, 68, 54, G, 2, 0.6)
        text(B, f'{i + 1:02d}', cx + 34, cy + 14, 24, '#9fdcb8', font='mono', anchor='c')
    bench(F, 1100)
    pillars(F, W, G, 'AC', start=880, every=1150)
    spots = [spot(560, 470, 'THE 30-DAY RESIDENCY', '#residency'), spot(1180, 480, 'CURRICULUM', '#curriculum'),
             spot(2600, 480, 'DAY BY DAY', '#days'), spot(1700, 480, 'STUDY GROUPS', '#programme')]
    life = [{'kind': 'chalk', 'box': box(*chalk), 'color': BONE}, {'kind': 'calendar', 'box': box(cal[0] + 26, cal[1] + 80, 480, 330), 'color': G}]
    return B, F, spots, life, people(walk=3, stand=[(1220, 'read'), (2100, 'look')]), 1300


@scene
def code_black():
    W = 3000
    B, F = station(W, G, 'CODE BLACK', badge='L01', wall='#070807', seed=3)
    poster(B, 'hood', 220, 240, h=470, seed=5)
    mural(B, 'keyhole', 860, 300, h=330, color=G)
    screen(B, 1360, 300, 560, 330, G)
    photo(B, 'crt', 2140, 260, h=420, border=G, exposure=1.2)
    mural(B, 'terminal', 2560, 360, h=230, color=G, strength=0.8)
    pillars(F, W, G, 'CB', start=1180, every=1250)
    spots = [spot(1640, 470, 'THE MACHINE', '#tb-vm'), spot(1000, 470, 'INTERCEPTS', '#intercepts'),
             spot(470, 480, 'THE PRACTICE', '#practice'), spot(2310, 480, 'CHALLENGES', '#challenges')]
    life = [{'kind': 'term', 'box': box(1370, 310, 540, 310), 'color': G},
            {'kind': 'pulse', 'box': box(860, 300, 330, 330), 'color': G}]
    return B, F, spots, life, people(walk=2, stand=[(1640, 'look')]), 1500


@scene
def hall():
    W = 3000
    B, F = station(W, G, 'THE HALL', badge='L01', wall='#0a0a0b', tile='#141416', seed=4)
    mural(B, 'columns', 180, 230, h=520, color=BONE, strength=0.85)
    mural(B, 'columns', 2480, 230, h=520, color=BONE, strength=0.85)
    screen(B, 900, 250, 1200, 440, G)
    poster(B, 'heads', 640, 560, h=170, seed=19, paper=0.5)
    mural(B, 'atom', 2200, 420, h=230, color=G, strength=0.8)
    pillars(F, W, G, 'HL', start=760, every=1500)
    spots = [spot(1500, 470, 'THE SIMULATION', '#simulation'), spot(400, 480, 'SEMINARS', '#seminars'),
             spot(2330, 480, 'READING ROOM', '#reading')]
    life = [{'kind': 'life', 'box': box(912, 262, 1176, 416), 'color': G}]
    return B, F, spots, life, people(walk=2, stand=[(1100, 'look'), (1850, 'look')]), 1500


@scene
def workshop():
    W = 3200
    B, F = station(W, G, 'THE WORKSHOP', badge='L01', wall='#0b0906', seed=5)
    ww, wh = window(B, 'workshop', 900, 210, h=560, exposure=1.2, mullions=1)
    sw, sh = window(B, 'solder', 220, 260, h=440, exposure=1.2, mullions=0)
    mural(B, 'wrench', 1560, 300, h=300, color=A)
    poster(B, 'futeng', 2000, 270, h=300, seed=6)
    # pegboard with tools
    plate(B, 2500, 250, 520, 440, '#4a3a22', '#120d07', 6)
    peg = mask(520, 440, lambda d: [d.ellipse((i, j, i + 4, j + 4), fill=255) for i in range(12, 510, 26) for j in range(12, 430, 26)])
    B.over(2500, 250, rgb('#3a2c18'), peg)
    tools = mask(520, 440, lambda d: (d.line([(60, 60), (60, 300)], fill=255, width=10), d.rectangle((40, 40, 80, 80), fill=255),
                                     d.line([(160, 60), (200, 320)], fill=255, width=8), d.ellipse((140, 40, 210, 110), outline=255, width=8),
                                     d.line([(300, 60), (300, 280)], fill=255, width=6), d.rectangle((280, 280, 320, 380), fill=255),
                                     d.arc((360, 60, 480, 180), 0, 300, fill=255, width=8), d.line([(420, 180), (420, 380)], fill=255, width=8)))
    B.over(2500, 250, rgb('#b9b3a4') * 0.8, tools)
    pillars(F, W, G, 'WS', start=1880, every=1300)
    k = 560 / crop('workshop').height
    spots = [spot(900 + ww / 2, 500, 'BUILD JOURNAL', '#journal'), spot(220 + sw / 2, 500, 'ON THE BENCH', '#bench'),
             spot(2760, 480, 'TOOLS', '#tools'), spot(1700, 480, 'BRING A BUILD', '#bring')]
    life = [{'kind': 'sparks', 'box': box(900 + 0.40 * ww, 210 + 0.73 * wh, 40, 30), 'color': A},
            {'kind': 'sparks', 'box': box(220 + 0.55 * sw, 260 + 0.62 * sh, 30, 20), 'color': A},
            {'kind': 'flicker', 'box': box(900 + 0.5 * ww, 210 + 0.45 * wh, 120, 80)}]
    return B, F, spots, life, people(walk=2, stand=[(1700, 'look')]), 1300


# ── Line 2 · Origin & Culture ───────────────────────────────────────────────────
@scene
def manifesto():
    W = 3000
    B, F = station(W, A, 'THE MANIFESTO', badge='L02', seed=6)
    photo(B, 'mural', 160, 250, h=440, exposure=1.2)
    poster(B, 'tbposter', 900, 225, h=500, seed=7)
    poster(B, 'culture', 1320, 260, h=240, seed=8)
    poster(B, 'futeng', 1300, 520, h=200, seed=9)
    poster(B, 'tattoo', 1800, 240, h=470, seed=10)
    poster(B, 'culture', 2250, 300, h=220, seed=11, paper=0.5)
    pillars(F, W, A, 'MF', start=780, every=1350)
    spots = [spot(1120, 500, 'TWELVE COMMITMENTS', '#theses'), spot(2000, 500, 'THE SYMBOLS', 'ride:depot'),
             spot(420, 500, 'WRITE ON THE WALL', '#write')]
    return B, F, spots, [{'kind': 'flicker', 'box': box(1000, 0, 400, 200)}], people(walk=3, stand=[(1180, 'read')]), 1200


@scene
def archive():
    W = 3000
    B, F = station(W, A, 'THE ARCHIVE', badge='L02', wall='#0c0a07', seed=7)
    shelves(B, 140, 230, 700, 500, seed=11, rows=4)
    photo(B, 'archbook', 1000, 250, h=440, exposure=1.3)
    mural(B, 'books', 1450, 320, h=300, color=A)
    mural(B, 'tree', 1850, 280, h=380, color=A)
    mural(B, 'winged', 2300, 330, w=560, color=BONE, strength=0.8)
    pillars(F, W, A, 'AR', start=900, every=1250)
    spots = [spot(1150, 480, 'ENTRIES', '#entries'), spot(500, 480, 'THE GRAPH', '#graph'), spot(2000, 480, 'ADD TO THE RECORD', '#record')]
    life = [{'kind': 'dust', 'box': box(900, 100, 700, 650), 'color': A}]
    return B, F, spots, life, people(walk=2, stand=[(560, 'read')]), 1100


@scene
def renaissance():
    W = 3200
    B, F = station(W, A, 'THE RENAISSANCE', badge='L02', seed=8)
    poster(B, 'sax', 200, 250, h=440, seed=12)
    photo(B, 'renpost', 820, 260, h=420, border=A, exposure=1.2)
    shop = bookshop(B, 1320, 900, 'AUDREY')
    mural(B, 'books', 2420, 330, h=290, color=A)
    pillars(F, W, A, 'RN', start=1180, every=1300, skip=[(1250, 2300)])
    spots = [spot(shop['door'][0], 520, 'AUDREY · THE BOOKSHOP', 'venue:audrey'), spot(450, 480, 'THE ESSAYS', '#essays'),
             spot(1000, 480, 'SALONS', '#salons'), spot(2560, 480, 'READING LIST', '#reading')]
    life = [{'kind': 'warm', 'box': box(*shop['window']), 'color': A}]
    return B, F, spots, life, people(walk=3, stand=[(1500, 'look'), (2650, 'read')]), 1700


@scene
def frequency():
    W = 3000
    B, F = station(W, A, 'BLACK FREQUENCY', badge='L02', wall='#090808', seed=9)
    window(B, 'tower', 200, 230, h=500, exposure=1.2, mullions=0)
    onair = booth_onair(B, 900, 620)
    mural(B, 'dish', 1660, 270, h=420, color=A)
    for i, sx in enumerate((2160, 2420)):
        rect(B, sx, 380, 200, 380, '#0d0d0d')
        for j, (cy, r) in enumerate(((470, 60), (650, 85))):
            m = mask(r * 2, r * 2, lambda d, r=r: (d.ellipse((0, 0, 2 * r - 1, 2 * r - 1), outline=255, width=6), d.ellipse((r - 16, r - 16, r + 16, r + 16), fill=255)))
            B.over(sx + 100 - r, cy - r, rgb('#5a5a5a'), m)
    tw = photo_width('tower')
    pillars(F, W, A, 'BF', start=780, every=1300, skip=[(860, 1560)])
    spots = [spot(1210, 500, 'TUNE IN', '#broadcast'), spot(1850, 480, 'PROGRAMMES', '#programmes'), spot(2400, 480, 'SEND A TRACK', '#send')]
    life = [{'kind': 'onair', 'box': box(onair['x'] + 200, 282, 220, 64), 'color': '#ff4d4d'},
            {'kind': 'waves', 'box': box(200 + 230, 300, 10, 10), 'color': A},
            {'kind': 'scope', 'box': box(*onair['window']), 'color': A}]
    return B, F, spots, life, people(walk=2), 1200


# ── Line 3 · Enterprise & Mastery ───────────────────────────────────────────────
@scene
def exchange():
    W = 3200
    B, F = station(W, R, 'THE EXCHANGE', badge='L03', seed=10)
    mural(B, 'bldg', 160, 280, w=760, color=R)
    tick = board_box(B, 160, 560, 760, 130, 'THE EXCHANGE')
    shop = storefront(B, 1180, 860, 'AGENCY')
    mural(B, 'skyline', 2280, 330, w=760, color=BONE, strength=0.8)
    pillars(F, W, R, 'EX', start=1060, every=1300, skip=[(1100, 2100)])
    spots = [spot(shop['door'][0], 520, 'AGENCY · THE STORE', 'venue:agency'), spot(540, 470, 'WHAT WE BUILD AND OWN', '#owned'),
             spot(2650, 480, 'THE LEDGER', '#ledger')]
    life = [{'kind': 'ticker', 'box': box(*tick), 'color': R}]
    return B, F, spots, life, people(walk=4, stand=[(1400, 'look')]), 1600


@scene
def guild():
    W = 3000
    B, F = station(W, R, 'THE GUILD', badge='L03', wall='#0a0807', seed=11)
    disciplines = [('ENGINEERING', G), ('MEDICINE', R), ('LAW', A), ('SCIENCE', C), ('ARCHITECTURE', BONE), ('BUSINESS', R), ('THE ARTS', A)]

    def icon_for(i):
        def draw(L, cx, cy):
            m = mask(90, 90, [
                lambda d: (d.ellipse((10, 10, 80, 80), outline=255, width=8), d.ellipse((35, 35, 55, 55), fill=255)),
                lambda d: (d.rectangle((38, 8, 52, 82), fill=255), d.rectangle((8, 38, 82, 52), fill=255)),
                lambda d: (d.line([(45, 8), (45, 80)], fill=255, width=6), d.line([(10, 24), (80, 24)], fill=255, width=6), d.arc((0, 30, 30, 60), 0, 180, fill=255, width=6), d.arc((60, 30, 90, 60), 0, 180, fill=255, width=6)),
                lambda d: (d.ellipse((8, 30, 82, 60), outline=255, width=5), d.ellipse((30, 8, 60, 82), outline=255, width=5), d.ellipse((38, 38, 52, 52), fill=255)),
                lambda d: (d.polygon([(45, 6), (84, 40), (6, 40)], fill=255), d.rectangle((14, 44, 22, 80), fill=255), d.rectangle((41, 44, 49, 80), fill=255), d.rectangle((68, 44, 76, 80), fill=255)),
                lambda d: (d.rectangle((10, 50, 26, 82), fill=255), d.rectangle((36, 30, 52, 82), fill=255), d.rectangle((62, 10, 78, 82), fill=255)),
                lambda d: (d.ellipse((10, 10, 80, 80), outline=255, width=6), d.line([(30, 60), (60, 30)], fill=255, width=6), d.ellipse((26, 54, 40, 68), fill=255)),
            ][i])
            L.over(cx - 45, cy - 45, rgb(disciplines[i][1]), m)
            glow(L, cx - 45, cy - 45, m, disciplines[i][1], 10, 0.5)
        return draw
    for i, (name, col) in enumerate(disciplines):
        banner(B, 200 + i * 380, 250, name, col, icon_for(i))
    pillars(F, W, R, 'GD', start=3200)
    spots = [spot(200 + 3 * 380 + 125, 640, 'THE DISCIPLINES', '#disciplines'), spot(450, 700, 'OPEN CALL', '#call'),
             spot(2600, 700, 'THE STANDARD', '#standard')]
    return B, F, spots, [{'kind': 'flicker', 'box': box(1300, 0, 300, 150)}], people(walk=3, stand=[(1000, 'look'), (2100, 'look')]), 1500


@scene
def network():
    W = 3000
    B, F = station(W, R, 'THE NETWORK', badge='L03', seed=12)
    mural(B, 'globe', 200, 270, h=420, color=BONE, strength=0.85)
    mp = (760, 240, 1500, 460)
    plate(B, *mp, R, '#050505', 4)
    mural(B, 'dish', 2400, 290, h=400, color=R)
    pillars(F, W, R, 'NW', start=660, every=1650, skip=[(700, 2300)])
    spots = [spot(1500, 470, 'THE SIGNAL', '#signal'), spot(400, 480, 'PATHS IN', '#paths'), spot(2600, 480, 'YOUR PASS', '#pass')]
    life = [{'kind': 'netmap', 'box': box(mp[0] + 20, mp[1] + 20, mp[2] - 40, mp[3] - 40), 'color': R}]
    return B, F, spots, life, people(walk=3), 1500


# ── Line 4 · Creation & Imagination ─────────────────────────────────────────────
@scene
def depot():
    W = 3200
    B, F = station(W, C, 'THE DEPOT', badge='L04', seed=13)
    photo(B, 'treat', 160, 250, w=1300, exposure=1.2, border=C)
    poster(B, 'tattoo', 160, 430, h=300, seed=14)
    photo(B, 'case', 560, 420, h=320, exposure=1.3)
    photo(B, 'mural', 1600, 260, h=440, exposure=1.15)
    poster(B, 'tbposter', 2500, 240, h=470, seed=15)
    pillars(F, W, C, 'DP', start=1500, every=1400, skip=[(1520, 2380)])
    spots = [spot(800, 300, 'THE INSIGNIA', '#insignia'), spot(2730, 480, 'POSTERS', '#posters'), spot(700, 580, 'WALLPAPERS', '#wallpapers'),
             spot(1950, 480, 'GENERATOR', '#generator')]
    return B, F, spots, [{'kind': 'sweep', 'box': box(160, 240, 1300, 520), 'color': C}], people(walk=3, stand=[(1000, 'look')]), 1200


@scene
def studio():
    W = 3400
    B, F = station(W, C, 'THE STUDIO', badge='L04', wall='#08090a', seed=14)
    lucid = cinema(B, 180, 1000, 'LUCID', color='#d6e6ff')
    wilted = screening(B, 1480, 860, 'WILTED')
    # a clapperboard and a reel on the end wall
    clap = mask(300, 240, lambda d: (d.rectangle((0, 70, 300, 240), fill=255), d.polygon([(0, 0), (300, 30), (300, 66), (0, 36)], fill=255)))
    B.over(2620, 330, rgb('#d8d8d8') * 0.7, clap)
    stripes = mask(300, 240, lambda d: [d.polygon([(i, 4), (i + 24, 6), (i + 44, 62), (i + 20, 60)], fill=255) for i in range(0, 300, 60)])
    B.over(2620, 330, rgb('#050505'), stripes)
    text(B, 'SCENE', 2650, 430, 26, '#111', font='mono')
    text(B, 'TAKE', 2650, 490, 26, '#111', font='mono')
    pillars(F, W, C, 'ST', start=3000)
    spots = [spot(lucid['door'][0], 520, 'LUCID · THE CINEMA', 'venue:lucid'), spot(wilted['door'][0], 560, 'WILTED · SCREENING', 'venue:wilted'),
             spot(2770, 520, 'THE STUDIO', '#slate')]
    life = [{'kind': 'chase', 'box': box(180, 240, 1000, 150), 'color': '#ffe7b0'}] + \
           [{'kind': 'static', 'box': box(*tv), 'color': '#a6ffb2'} for tv in wilted['tvs']]
    return B, F, spots, life, people(walk=3, stand=[(700, 'look'), (1900, 'look')]), 1300


@scene
def arcade():
    W = 3200
    B, F = station(W, C, 'ARCADE BLACK', badge='L04', wall='#07070a', seed=15)
    screens = [cabinet(B, 200 + i * 170, col, seed=i) for i, col in enumerate([C, '#ff2e88', G, A])]
    photo(B, 'crt', 960, 260, h=420, border=C, exposure=1.2)
    cr = crystal(B, 1520, 760, 'CRYSTAL')
    screens += [cabinet(B, 2420 + i * 170, col, seed=i + 4) for i, col in enumerate([R, C, '#fff15a', G])]
    pillars(F, W, C, 'AB', start=3300)
    spots = [spot(cr['center'][0], 560, 'CRYSTAL · THE INSTALLATION', 'venue:crystal'), spot(520, 480, 'PLAY', '#play'),
             spot(1130, 480, 'THE MACHINES', '#machines'), spot(2760, 480, 'HIGH SCORE', '#play')]
    life = [{'kind': 'game', 'box': box(*s), 'color': ['#3ad7ff', '#ff2e88', '#3dff9a', '#ffb000', '#ff6a4d', '#3ad7ff', '#fff15a', '#3dff9a'][i], 'seed': i}
            for i, s in enumerate(screens)] + [{'kind': 'prism', 'box': box(cr['center'][0] - 110, cr['center'][1] - 220, 220, 360), 'color': '#bff6ff'}]
    return B, F, spots, life, people(walk=3, stand=[(1750, 'look'), (520, 'play')]), 1600


@scene
def district():
    W = 3200
    B, F = station(W, C, 'THE DISTRICT', badge='L04', wall='#0b0809', seed=16)
    g = gate(B, 180, 1100, 'PETALS & PERIL', color='#ff7a8a')
    stalls = [cabinet(B, 1420 + i * 170, col, seed=i + 9) for i, col in enumerate(['#ff7a8a', A, C])]
    bt = booth(B, 2060, 900, 'STEAMWEAVER')
    pillars(F, W, C, 'DT', start=3300)
    spots = [spot(g['door'][0], 560, 'PETALS & PERIL', 'venue:petals'), spot(bt['door'][0], 560, 'STEAMWEAVER', 'venue:steamweaver'),
             spot(1590, 480, 'GAME NIGHTS', '#nights')]
    life = [{'kind': 'petals', 'box': box(180, 220, 1100, 680), 'color': '#ff7a8a'}] + \
           [{'kind': 'game', 'box': box(*s), 'color': c, 'seed': i + 9} for i, (s, c) in enumerate(zip(stalls, ['#ff7a8a', A, C]))] + \
           [{'kind': 'gears', 'box': box(bt['x'], 250, bt['w'], 300), 'color': '#d8a54a'}]
    return B, F, spots, life, people(walk=4, stand=[(700, 'look'), (2500, 'look')]), 1400


# ── Line 5 · Uncharted ──────────────────────────────────────────────────────────
@scene
def horizon():
    W = 3000
    B, F = station(W, BONE, 'HORIZON', badge='L05', wall='#08080a', seed=17)
    sun = mask(420, 420, lambda d: d.ellipse((0, 0, 419, 419), fill=255))
    B.over(1290, 230, rgb('#ff6a4d') * 0.85, sun)
    glow(B, 1290, 230, sun, '#ff6a4d', 60, 0.6)
    mural(B, 'skyline', 900, 470, w=1200, color='#050505', strength=1.0, halo=0)
    rect(B, 900, 700, 1200, 4, BONE)
    poster(B, 'visor', 200, 250, h=470, seed=18)
    photo(B, 'future', 2300, 250, h=440, exposure=1.2)
    mural(B, 'pyramid', 640, 560, h=150, color=BONE, strength=0.7)
    pillars(F, W, BONE, 'HZ', start=3300)
    spots = [spot(1500, 520, 'THE QUESTION', '#question'), spot(430, 480, 'WHAT WE STUDY', '#study'), spot(2480, 480, 'THE LONG BUILD', '#long')]
    return B, F, spots, [{'kind': 'sun', 'box': box(1290, 230, 420, 420), 'color': '#ff6a4d'}], people(walk=1, stand=[(1500, 'look')]), 1500


# ── Venues (interiors) ──────────────────────────────────────────────────────────
@scene
def lucid():
    W = 2600
    B, F = room(W, '#050608', '#060607', floor_y=720)
    scr = (400, 90, 1800, 520)
    rect(B, scr[0] - 30, scr[1] - 30, scr[2] + 60, scr[3] + 60, '#0a0a0c')
    rect(B, *scr, '#0b0d12')
    for side in (0, 1):
        cur = mask(220, 700, lambda d: [d.line([(i, 0), (i + (8 if side else -8), 700)], fill=255, width=10) for i in range(10, 220, 24)])
        B.over(scr[0] - 250 if side == 0 else scr[0] + scr[2] + 30, 40, rgb('#3a0c12'), cur)
    beam = mask(W, 700, lambda d: d.polygon([(W - 60, 30), (scr[0] + scr[2], scr[1]), (scr[0], scr[1] + scr[3]), (W - 60, 60)], fill=26))
    B.add(0, 0, rgb('#d6e6ff'), beam)
    for r in range(3):
        y = 760 + r * 75
        for i in range(16):
            sx = 60 + i * 160 + (r % 2) * 80
            seat = mask(130, 90 + r * 10, lambda d: (d.rounded_rectangle((0, 0, 129, 70), 20, fill=255), d.rectangle((10, 60, 120, 89 + r * 10), fill=255)))
            F.over(sx, y, rgb('#1a0b0e') * (1 + r * 0.3), seat)
    spots = [spot(1300, 380, 'THE TITLE SEQUENCE', '#sequence'), spot(300, 680, 'THE ONE QUESTION', '#question'), spot(2300, 680, 'BE THERE', '#notify')]
    life = [{'kind': 'title', 'box': box(*scr), 'color': '#d6e6ff', 'venue': 'lucid'}, {'kind': 'dust', 'box': box(scr[0], scr[1] + scr[3], scr[2], 200), 'color': '#d6e6ff'}]
    return B, F, spots, life, people(), 1300


@scene
def wilted():
    W = 2600
    B, F = room(W, '#050605', '#070807', floor_y=760)
    tvs = []
    for r in range(4):
        for c in range(9):
            tx, ty = 120 + c * 265, 60 + r * 170
            rect(B, tx, ty, 240, 150, '#141414')
            rect(B, tx + 14, ty + 14, 200, 122, '#0a0e0a')
            tvs.append((tx + 14, ty + 14, 200, 122))
    chair = mask(220, 300, lambda d: (d.rectangle((20, 0, 200, 150), fill=255), d.rectangle((0, 140, 220, 190), fill=255), d.rectangle((20, 190, 40, 300), fill=255), d.rectangle((180, 190, 200, 300), fill=255)))
    F.over(1190, 640, rgb('#161616'), chair)
    spots = [spot(1300, 300, 'THE TAPE', '#sequence'), spot(300, 700, 'THE ONE QUESTION', '#question'), spot(2300, 700, 'BE THERE', '#notify')]
    # The middle of the wall plays the tape as one picture across nine sets.
    life = [{'kind': 'static', 'box': box(*tv), 'color': '#a6ffb2', 'seed': i} for i, tv in enumerate(tvs) if not (3 <= i % 9 <= 5 and 1 <= i // 9 <= 2)] + \
           [{'kind': 'title', 'box': box(915, 230, 770, 320), 'color': '#a6ffb2', 'venue': 'wilted'}, {'kind': 'roll', 'box': box(0, 0, W, 760), 'color': '#a6ffb2'}]
    return B, F, spots, life, people(), 1300


@scene
def audrey():
    W = 2600
    B, F = room(W, '#160e08', '#120a05', floor_y=800)
    shelves(B, 40, 40, 900, 740, seed=21, rows=6)
    shelves(B, 1660, 40, 900, 740, seed=22, rows=6)
    win = (1040, 120, 520, 460)
    rect(B, *win, '#0a0d12')
    frame(B, *win, '#3b2614', 16)
    rect(B, win[0] + win[2] / 2 - 6, win[1], 12, win[3], '#3b2614')
    lamp = mask(140, 120, lambda d: d.polygon([(30, 0), (110, 0), (140, 90), (0, 90)], fill=255))
    B.over(1240, 600, rgb('#ffb347'), lamp)
    glow(B, 1240, 600, lamp, '#ffb347', 60, 0.8)
    rect(B, 1306, 690, 8, 100, '#3b2614')
    rect(B, 1130, 790, 360, 16, '#3b2614')
    book = mask(120, 30, lambda d: d.polygon([(0, 30), (60, 18), (120, 30), (120, 22), (60, 8), (0, 22)], fill=255))
    B.over(1250, 768, rgb('#f2e3c4'), book)
    chair = mask(300, 300, lambda d: (d.rounded_rectangle((20, 0, 280, 200), 40, fill=255), d.rounded_rectangle((0, 120, 300, 240), 30, fill=255), d.rectangle((30, 240, 50, 300), fill=255), d.rectangle((250, 240, 270, 300), fill=255)))
    F.over(1640, 620, rgb('#3a1d12'), chair)
    spots = [spot(1310, 760, 'THE BOOK ON THE TABLE', '#question'), spot(500, 400, 'THE SHELVES', '#here'), spot(2100, 400, 'BE THERE', '#notify'),
             spot(1300, 340, 'THE WINDOW', '#sequence')]
    life = [{'kind': 'rain', 'box': box(*win), 'color': '#9fb7d6'}, {'kind': 'warm', 'box': box(1100, 560, 420, 260), 'color': A}]
    return B, F, spots, life, people(), 1300


@scene
def crystal_room():
    W = 2400
    B, F = room(W, '#020304', '#030405', floor_y=780)
    cr = crystal(B, 800, 800, 'CRYSTAL')
    spots = [spot(1200, 400, 'LOOK INTO IT', '#sequence'), spot(300, 700, 'THE ONE QUESTION', '#question'), spot(2100, 700, 'BE THERE', '#notify')]
    life = [{'kind': 'prism', 'box': box(cr['center'][0] - 110, cr['center'][1] - 220, 220, 360), 'color': '#bff6ff'}]
    return B, F, spots, life, people(stand=[(500, 'look'), (1900, 'look')]), 1200


SCENES['crystal'] = SCENES.pop('crystal-room')


@scene
def agency():
    W = 2600
    B, F = room(W, '#050505', '#0b0b0b', floor_y=780)
    text(B, 'AGENCY', W / 2, 90, 130, '#ff2e88', font='sans:800', spacing=26, glow_r=24, anchor='c')
    rect(B, 0, 270, W, 12, '#ffe11a')
    rect(B, 0, 290, W, 5, '#ffe11a')
    for i, mx in enumerate((420, 820, 1780, 2180)):
        mannequin(B, mx, 780, stripe='#ff2e88' if i % 2 else '#ffe11a')
    rect(B, 1060, 420, 480, 8, '#555')
    for i in range(8):
        hang = mask(50, 200, lambda d: (d.line([(25, 0), (25, 14)], fill=255, width=3), d.polygon([(4, 16), (46, 16), (42, 190), (8, 190)], fill=255)))
        B.over(1080 + i * 56, 424, rgb(['#141414', '#1e1e1e'][i % 2]) * 1.4, hang)
    chk = mask(W, 210, lambda d: [d.rectangle((i, j, i + 39, j + 39), fill=255) for i in range(0, W, 80) for j in range(0, 210, 80)] +
               [d.rectangle((i + 40, j + 40, i + 79, j + 79), fill=255) for i in range(0, W, 80) for j in range(0, 210, 80)])
    B.over(0, 780, rgb('#e8e6df') * 0.32, chk)
    spots = [spot(1300, 520, 'THE FIRST DROP', '#sequence'), spot(420, 600, 'THE ONE QUESTION', '#question'), spot(2180, 600, 'BE FIRST', '#notify')]
    screen(B, 1700, 380, 560, 315, '#ff2e88')
    return B, F, spots, [{'kind': 'neon', 'box': box(700, 60, 1200, 170), 'color': '#ff2e88'}, {'kind': 'title', 'box': box(1700, 380, 560, 315), 'color': '#ff2e88', 'venue': 'agency'}], people(), 1300


@scene
def petals():
    W = 2800
    B, F = room(W, '#0e0709', '#0a0606', floor_y=760)
    for i in range(7):
        lx = 160 + i * 400
        rect(B, lx, 0, 3, 160, '#333')
        lan = mask(60, 86, lambda d: d.ellipse((0, 0, 59, 85), fill=255))
        B.over(lx - 28, 160, rgb('#ffb000'), lan)
        glow(B, lx - 28, 160, lan, '#ffb000', 26, 0.7)
    for i in range(6):
        sx = 120 + i * 450
        rect(B, sx, 380, 330, 380, '#1a0d10')
        rect(B, sx - 10, 340, 350, 50, '#ff7a8a')
        rect(B, sx + 30, 430, 270, 170, '#070304')
        frame(B, sx + 30, 430, 270, 170, '#ff7a8a', 2, 0.5)
    text(B, 'PETALS & PERIL', W / 2, 250, 70, '#ffe3e7', font='sans:800', spacing=12, glow_r=14, anchor='c')
    spots = [spot(1400, 520, 'THE TITLE SEQUENCE', '#sequence'), spot(300, 680, 'THE ONE QUESTION', '#question'), spot(2500, 680, 'BE THERE', '#notify')]
    life = [{'kind': 'petals', 'box': box(0, 0, W, 760), 'color': '#ff7a8a'}] + [{'kind': 'game', 'box': box(120 + i * 450 + 30, 430, 270, 170), 'color': '#ff7a8a', 'seed': i} for i in range(6)]
    return B, F, spots, life, people(walk=4, band=(860, 930)), 1400


@scene
def steamweaver():
    W = 2600
    B, F = room(W, '#120c05', '#0d0904', floor_y=780)
    for gx, gy, r in ((300, 250, 140), (560, 420, 90), (2250, 260, 150), (2010, 460, 80)):
        g = gearmask(r, 16)
        B.over(gx - g.shape[1] / 2, gy - g.shape[0] / 2, rgb('#d8a54a') * 0.7, g)
    for y in (120, 620):
        rect(B, 0, y, W, 16, '#6b4a1c')
    board = (800, 160, 1000, 520)
    rect(B, *board, '#070502')
    frame(B, *board, '#d8a54a', 6)
    text(B, 'STEAMWEAVER', W / 2, 60, 60, '#d8a54a', font='sans:800', spacing=14, glow_r=12, anchor='c')
    spots = [spot(1300, 420, 'THE BOARD', '#sequence'), spot(300, 700, 'THE ONE QUESTION', '#question'), spot(2300, 700, 'BE THERE', '#notify')]
    life = [{'kind': 'gears', 'box': box(0, 100, W, 600), 'color': '#d8a54a'}, {'kind': 'glyphs', 'box': box(board[0] + 30, board[1] + 30, board[2] - 60, board[3] - 60), 'color': '#d8a54a'}]
    return B, F, spots, life, people(), 1300


# ── output: each scene as a wall texture for the 3D stations ──────────────────
import json as _json
from PIL import Image as _Image
TEX = os.path.join(os.path.dirname(__file__), '..', '..', '3blak', 'tex')
META = os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'tb', 'walls.mjs')
SCALE = 0.36
VENUE_IDS = {'lucid', 'wilted', 'audrey', 'crystal', 'agency', 'petals', 'steamweaver'}


def relief(bid, top, H, w):
    out = []
    rs = [r for r in RELIEF if r[0] == bid]
    for (_, name, x, y, ww, hh, d) in rs:
        x0, y0, x1, y1 = max(0, x), max(top, y), min(w, x + ww), min(top + H, y + hh)
        if x1 - x0 < 12 or y1 - y0 < 12:
            continue
        # sits on whatever bigger thing it is drawn over
        base = sum(o[6] for o in rs if o is not None and o[1] != name and o[2] <= x and o[3] <= y and o[2] + o[4] >= x + ww and o[3] + o[5] >= y + hh and o[4] * o[5] > ww * hh)
        out.append({'k': name, 'r': [round(x0 / w, 4), round((y0 - top) / H, 4), round((x1 - x0) / w, 4), round((y1 - y0) / H, 4)], 'd': round(base + d, 3)})
    out.sort(key=lambda o: o['d'])
    return out


def export(sid):
    RELIEF.clear()
    B, F, spots, life, ppl, focus = SCENES[sid]()
    rgb = np.clip(B.c, 0, 1)
    top, bot = (0, 800) if sid in VENUE_IDS else (110, 760)     # rooms: the whole back wall; stations: the tiled wall
    crop = rgb[top:bot]
    im = _Image.fromarray((crop * 255).astype(np.uint8))
    w, h = im.size
    im = im.resize((int(w * SCALE), int(h * SCALE)), _Image.LANCZOS)
    im.save(os.path.join(TEX, f'wall-{sid}.jpg'), quality=80, optimize=True)
    H = bot - top
    uv = lambda x, y: [round(x / w, 4), round((y - top) / H, 4)]
    return {
        'w': w, 'h': H, 'px': round(w / H, 4),
        'spots': [{'u': uv(sp['x'] * CW, sp['y'] * CH)[0], 'v': uv(sp['x'] * CW, sp['y'] * CH)[1], 'label': sp['label'], 'go': sp['go']} for sp in spots],
        'relief': relief(id(B), top, H, w),
        'life': [{**L, 'box': [round(L['box'][0] * CW / w, 4), round((L['box'][1] * CH - top) / H, 4), round(L['box'][2] * CW / w, 4), round(L['box'][3] * CH / H, 4)]} for L in life],
    }


if __name__ == '__main__':
    ids = sys.argv[1:] or list(SCENES)
    meta = {}
    for sid in ids:
        meta[sid] = export(sid)
        print(sid, meta[sid]['w'], 'px', len(meta[sid]['spots']), 'spots', len(meta[sid]['life']), 'living parts')
    with open(META, 'w') as f:
        f.write('// Generated by tools/tb-walls/scenes.py: the walls of every place, drawn as full compositions,\n')
        f.write('// with where their hotspots and living parts sit (u, v across the wall, 0..1).\n')
        f.write('export default ' + _json.dumps(meta, separators=(',', ':')) + ';\n')
