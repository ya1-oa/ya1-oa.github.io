"""Turn a composed RGB scene into ASCII pixel-art cells.

A cell is CW x CH pixels. Each cell becomes one block of colour (the pixel) and one
character on top of it:
  * strong, clean edges become line characters (| / - \\) along the edge,
  * everything else takes a character from a density ramp by brightness.
Cell colours are quantised to a small palette per scene so the data stays compact.
"""
import numpy as np
import cv2
from PIL import Image

CW, CH, ROWS = 6, 11, 90
HPX = CH * ROWS
RAMP = " .`':,;-~=+*cxoe%#@"
# Palette indices are written as single printable characters (no quote, backslash or space).
ALPHA = ''.join(c for c in map(chr, range(35, 127)) if c not in '\\`|')


def cells(a):
    h, w = a.shape[:2]
    a = a[: h - h % CH, : w - w % CW]
    if a.ndim == 2:
        return a.reshape(h // CH, CH, w // CW, CW).mean(axis=(1, 3))
    return a.reshape(h // CH, CH, w // CW, CW, a.shape[2]).mean(axis=(1, 3))


def glyphs(L, edge=1.3, gamma=0.8):
    gx = cv2.Sobel(L, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(L, cv2.CV_32F, 0, 1, ksize=3)
    m = cells(L)
    sgx, sgy = cells(gx), cells(gy)
    mag = np.hypot(sgx, sgy)
    coh = mag / (cells(np.hypot(gx, gy)) + 1e-4)
    ang = (np.degrees(np.arctan2(sgy, sgx)) + 180) % 180
    idx = np.clip((m ** gamma) * (len(RAMP) - 1) + 0.4, 0, len(RAMP) - 1).astype(int)
    out = np.array(list(RAMP))[idx]
    e = np.full(m.shape, '|', dtype='<U1')
    e[(ang >= 22.5) & (ang < 67.5)] = '/'
    e[(ang >= 67.5) & (ang < 112.5)] = '-'
    e[(ang >= 112.5) & (ang < 157.5)] = '\\'
    strong = (mag > edge) & (coh > 0.55) & (m > 0.06)
    return np.where(strong, e, out), m


def encode(rgb, alpha=None, colors=88, alpha_cut=0.5):
    """rgb: float HxWx3 in 0..1. Returns dict(chars rows, color rows, palette hex list)."""
    rgb = np.clip(rgb, 0, 1).astype(np.float32)
    L = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    ch, m = glyphs(L)
    col = cells(rgb)
    keep = None
    if alpha is not None:
        a = cells(alpha.astype(np.float32))
        keep = a > alpha_cut
        # Premultiplied: un-premultiply the colour of kept cells.
        col = np.where(keep[..., None], col / np.maximum(a, 1e-3)[..., None], 0)
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8), 'RGB')
    q = img.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = q.getpalette()[: colors * 3]
    idx = np.asarray(q)
    used = sorted(set(idx.flatten().tolist()))
    remap = {u: i for i, u in enumerate(used)}
    idx = np.vectorize(remap.get)(idx)
    palette = ['%02x%02x%02x' % tuple(pal[u * 3: u * 3 + 3]) for u in used]
    cidx = np.array(list(ALPHA))[idx]
    if keep is not None:
        ch = np.where(keep, np.where(ch == ' ', '.', ch), ' ')
        cidx = np.where(keep, cidx, ' ')
    return {'chars': [''.join(r) for r in ch], 'colors': rle([''.join(r) for r in cidx]), 'palette': palette}


def rle(rows):
    """Colour rows compress well: 40 cells of '#' become '#14' (count in base 36), runs joined by '|'."""
    out = []
    for r in rows:
        runs, i = [], 0
        while i < len(r):
            j = i
            while j < len(r) and r[j] == r[i]:
                j += 1
            runs.append(r[i] + np.base_repr(j - i, 36).lower())
            i = j
        out.append('|'.join(runs))
    return out
