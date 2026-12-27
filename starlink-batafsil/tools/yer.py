#!/usr/bin/env python3
"""Yer teksturasi: Toshkent markazda, azimutal proyeksiya, markazda aniqlik yuqori (burchak = 60° * s²).
python3 yer.py earth-blue-marble.jpg earth-night.jpg land.json chiqish.jpg
Manbalar: NASA Blue Marble va Black Marble (jamoat mulki, npm three-globe), Natural Earth 10m (jamoat mulki, npm world-atlas)."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
N, LON, LAT, KURS, ENG = 3072, 69.24, 41.3, 70, 60
r = np.radians; lo, la, ku = r(LON), r(LAT), r(KURS)
up = np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])
sharq = np.array([-np.sin(lo), np.cos(lo), 0]); shim = np.cross(up, sharq)
X = np.sin(ku) * sharq + np.cos(ku) * shim; Z = np.cross(X, up)
g = (np.arange(N) + .5) / N * 2 - 1; U, W = np.meshgrid(g, g); s = np.hypot(U, W) + 1e-9
a = r(ENG) * np.minimum(s, 1.45) ** 2
P = np.cos(a)[..., None] * up + (np.sin(a) * U / s)[..., None] * X + (np.sin(a) * W / s)[..., None] * Z
lat, lon = np.arcsin(np.clip(P[..., 2], -1, 1)), np.arctan2(P[..., 1], P[..., 0])

def ol(f):
    i = np.asarray(Image.open(f).convert("RGB"), np.float32) / 255; h, w, _ = i.shape
    x, y = (lon / (2 * np.pi) + .5) * w - .5, (.5 - lat / np.pi) * h - .5
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    q = lambda b, c: i[np.clip(c, 0, h - 1), b % w]
    return ((q(x0, y0) * (1 - fx) + q(x0 + 1, y0) * fx) * (1 - fy) + (q(x0, y0 + 1) * (1 - fx) + q(x0 + 1, y0 + 1) * fx) * fy).astype(np.float32)

kun, tun = ol(sys.argv[1]), ol(sys.argv[2])
# aniq qirgʻoq chizigʻi
m = Image.new("L", (N, N), 0); d = ImageDraw.Draw(m)
gj = json.load(open(sys.argv[3])); fs = gj["features"] if "features" in gj else [gj]
def proy(h):
    h = np.radians(np.array(h, float)); c = np.cos(h[:, 1]); p = np.stack([c * np.cos(h[:, 0]), c * np.sin(h[:, 0]), np.sin(h[:, 1])], 1)
    y, x, z = p @ up, p @ X, p @ Z; an = np.arccos(np.clip(y, -1, 1)); q = np.hypot(x, z) + 1e-9; k = np.sqrt(an / r(ENG))
    return np.stack([(k * x / q + 1) * N / 2, (k * z / q + 1) * N / 2], 1), an.min()
for f in fs:
    ge = f["geometry"]
    for pg in (ge["coordinates"] if ge["type"] == "MultiPolygon" else [ge["coordinates"]]):
        for i, h in enumerate(pg):
            q, mn = proy(h)
            if mn < r(100): d.polygon([tuple(v) for v in q], fill=0 if i else 255)
quru = np.asarray(m.filter(ImageFilter.GaussianBlur(1.1)), np.float32)[..., None] / 255
# mayda tafsilot: koʻp oʻlchovli shovqin, faqat quruqlikda
rng = np.random.default_rng(3); sh = np.zeros((N, N), np.float32)
for n, k in ((48, .30), (120, .28), (300, .24), (760, .18)):
    sh += k * (np.asarray(Image.fromarray((rng.random((n, n)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32) / 255 - .5)
kul = kun.mean(-1, keepdims=True); kun = kul + (kun - kul) * 1.15
quruq = np.clip(kun, .10, 1) * (1 + .75 * sh[..., None]); suv = np.array([.018, .05, .095], np.float32) + kun * .12
c = suv * (1 - quru) + quruq * quru
# shaharlar chirogʻi
ch = np.clip(tun.max(-1, keepdims=True) - .30, 0, 1) * 1.6 * np.array([1, .86, .66], np.float32) * (1 + 2.2 * np.clip(sh, 0, 1)[..., None])
c = np.clip(c * np.array([.62, .70, .86], np.float32) + ch * .55 * quru, 0, 1)
Image.fromarray((c * 255).astype(np.uint8)).save(sys.argv[4], quality=86, optimize=True)
