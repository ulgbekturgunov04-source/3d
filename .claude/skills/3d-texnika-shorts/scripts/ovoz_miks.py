#!/usr/bin/env python3
"""Diktor + effektlar + fon -> chiqish/ovoz.wav (-14 LUFS, cho'qqi -1.5 dBTP atrofida).   python3 ovoz_miks.py LOYIHA
Effektlar shu yerda sintez qilinadi, litsenziya kerak emas. O'z faylingiz: {"fayl": "ovoz/x.wav", ...}.
Joyi: "t" soniya, yoki "sahna" + "ulush" (0..1), yoki "sahna" + "soz"."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

L, SR = Path(sys.argv[1] if len(sys.argv) > 1 else "."), 48000
v, reja = json.loads((L / "vaqt.json").read_text("utf8")), json.loads((L / "reja.json").read_text("utf8"))
N = round(v["davomiylik"] * SR); rng = np.random.default_rng(7); db = lambda x: 10 ** (x / 20)


def oqi(p, ss=None, to=None):
    k = (["-ss", str(ss)] if ss is not None else []) + (["-to", str(to)] if to is not None else [])
    b = subprocess.run(["ffmpeg", "-v", "error", *k, "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, "<f4").astype(np.float64)


def filtr(x, past, yuq):
    f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (past / np.maximum(f, 1)) ** 4) / (1 + (f / yuq) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def norm(x): return x / (np.abs(x).max() + 1e-9)
def tt(d): return np.arange(round(d * SR)) / SR


def effekt(tur):
    if tur == "vuv":  # kamera burilishi
        t = tt(0.7); e = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 2; x = rng.standard_normal(len(t))
        return norm((filtr(x, 150, 600) * (1 - t / 0.7) + 0.7 * filtr(x, 500, 2500) * (t / 0.7)) * e), -17
    if tur == "skan":  # qobiq shaffoflashishi
        t = tt(1.2); f = 220 + 500 * t / 1.2; return norm((np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * filtr(rng.standard_normal(len(t)), 2000, 6000)) * np.sin(np.pi * t / 1.2) ** 1.5), -23
    if tur == "tik":  # yorliq paydo bo'lishi
        t = tt(0.09); return norm(np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 70) + 0.5 * filtr(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 150)), -20
    if tur == "zarba":  # xulosa, tutashuv
        t = tt(1.1); return norm(np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 18)))) * np.exp(-t * 4.5) + 0.25 * filtr(rng.standard_normal(len(t)), 80, 900) * np.exp(-t * 22)), -12
    sys.exit(f"XATO: noma'lum effekt turi: {tur} (vuv, skan, tik, zarba yoki fayl)")


def fon(tur):
    t = np.arange(N) / SR
    if tur == "motor": x = sum(np.sin(2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 0.8 * t)) / (i + 1) for i, f in enumerate((62, 124, 187, 310))) + 0.8 * filtr(rng.standard_normal(N), 60, 500)
    elif tur == "shamol": x = filtr(rng.standard_normal(N), 90, 700) * (1 + 0.35 * np.sin(2 * np.pi * 0.13 * t))
    else: sys.exit(f"XATO: noma'lum fon: {tur} (motor, shamol yoki fayl)")
    return x / np.sqrt((x ** 2).mean())


def qosh(yol, x, t0):
    a = round(t0 * SR); x = x[max(0, -a):]; a = max(0, a); n = min(len(x), N - a)
    if n > 0: yol[a:a + n] += x[:n]


tekis = lambda s: re.sub(r"[^\w]|[ʻʼ'`‘’_]", "", s.lower()); xar = {s["id"]: s for s in v["sahnalar"]}
def payt(e):
    if "t" in e: return e["t"]
    s = xar[e["sahna"]]
    if "soz" in e:
        m = [w["b"] for w in s["sozlar"] if tekis(w["s"]).startswith(tekis(e["soz"]))]
        return m[0] if m else sys.exit(f"XATO: {e['sahna']} sahnasida \"{e['soz']}\" yo'q")
    return s["b"] + (s["o"] - s["b"]) * e.get("ulush", 0)


nutq, eff, orqa = np.zeros(N), np.zeros(N), np.zeros(N)
for s in v["sahnalar"]:
    if s["ovoz"]:
        x = oqi(L / s["ovoz"]["fayl"], s["ovoz"]["ss"], s["ovoz"]["to"]).copy(); r = min(len(x) // 2, round(0.01 * SR))
        x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); qosh(nutq, x, s["ovoz"]["b"])
faol = np.abs(nutq) > 0.02
if faol.any(): nutq *= db(-18) / np.sqrt((nutq[faol] ** 2).mean())
for e in reja.get("effektlar", []):
    x, d = (norm(oqi(L / e["fayl"])), -16) if "fayl" in e else effekt(e["tur"]); qosh(eff, x * db(e.get("db", d)), payt(e))
if f := reja.get("fon"):
    x = oqi(L / f["fayl"]) if "fayl" in f else fon(f["tur"])
    if len(x) < N: x = np.tile(x, N // len(x) + 1)
    orqa = x[:N] / np.sqrt((x[:N] ** 2).mean()) * db(f.get("db", -30))
# Pasaytirish: nutq bor joyda effekt -7 dB, fon -5 dB, tez tushib sekin ko'tariladi
qad = SR // 100; e = np.array([np.abs(nutq[i:i + qad]).max(initial=0) for i in range(0, N, qad)]) > 0.02; g, k = np.zeros(len(e)), 0.0
for i, b in enumerate(e): k += (b - k) * (0.35 if b else 0.05); g[i] = k
g = np.interp(np.arange(N), np.arange(len(g)) * qad, g); miks = nutq + eff * db(-7 * g) + orqa * db(-5 * g)
if np.abs(miks).max() < 1e-6: sys.exit("XATO: ovoz ham, effekt ham yo'q")
(L / "chiqish").mkdir(exist_ok=True); xom = L / "chiqish/_xom.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_f32le", str(xom)], input=miks.astype("<f4").tobytes(), check=True)
# loudnorm cho'qqiga tiralsa, -14 ga yetmaydi. Shuning uchun kuchaytirish + limiter, o'lchab takrorlanadi.
olch = lambda p: float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-i", str(p), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
chiq, kuch = L / "chiqish/ovoz.wav", -14 - olch(xom)
for _ in range(8):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(xom), "-af", f"pan=stereo|c0=c0|c1=c0,volume={kuch:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=3:release=60:level=false,aresample={SR}", "-ar", str(SR), str(chiq)], check=True)
    if abs(farq := -14 - olch(chiq)) < 0.2: break
    kuch += farq
xom.unlink()
print(f"chiqish/ovoz.wav tayyor: {v['davomiylik']:.2f} s" + ("" if faol.any() else "\nDIQQAT: diktor ovozi yo'q, faqat effekt va fon"))
