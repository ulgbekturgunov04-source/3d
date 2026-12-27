#!/usr/bin/env python3
"""Tayyor videoni o'lchaydi va lavha chiqaradi.   python3 nazorat.py LOYIHA [video]
Chiqish kodi 1 bo'lsa, topshirishdan oldin tuzatiladigan xato bor."""
import json, re, subprocess, sys, tempfile
from pathlib import Path

L = Path(sys.argv[1] if len(sys.argv) > 1 else "."); C = L / "chiqish"; V = Path(sys.argv[2]) if len(sys.argv) > 2 else C / "yakuniy.mp4"
v = json.loads((L / "vaqt.json").read_text("utf8")); xato, diq = [], []
ff = lambda *a: subprocess.run(["ffmpeg", "-hide_banner", *a], capture_output=True, text=True).stderr
p = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate", "-of", "json", str(V)]))
vid = next(s for s in p["streams"] if s["codec_type"] == "video"); D = float(p["format"]["duration"])
if (vid["width"], vid["height"]) != (1080, 1920): xato.append(f"o'lcham {vid['width']}x{vid['height']}, kerak 1080x1920")
if abs(D - v["davomiylik"]) > 0.15: xato.append(f"davomiylik {D:.2f} s, vaqt.json da {v['davomiylik']:.2f} s")
if not 45 <= D <= 115: diq.append(f"davomiylik {D:.1f} s (mo'ljal 45-115)")
if v.get("taxminiy"): xato.append("vaqtlar taxminiy: diktor ovozi hali qo'yilmagan")
if not any(s["codec_type"] == "audio" for s in p["streams"]): xato.append("ovoz yo'lagi yo'q")
else:
    o = ff("-i", str(V), "-af", "ebur128=peak=true", "-f", "null", "-").split("Summary:")[-1]; I, P = float(re.search(r"I:\s+(-?[\d.]+)", o)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", o)[1])
    if abs(I + 14) > 1: xato.append(f"balandlik {I} LUFS, kerak -14")
    if P > -0.9: diq.append(f"cho'qqi {P} dBTP, -1 dan past bo'lsin")
    print(f"Ovoz: {I} LUFS, cho'qqi {P} dBTP")
z = ff("-i", str(V), "-vf", "blackdetect=d=0.2:pix_th=0.06,freezedetect=n=-60dB:d=0.8", "-an", "-f", "null", "-")
xato += [f"qora kadr {a}..{b} s" for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", z)]; diq += [f"{a} s da tasvir qotgan" for a in re.findall(r"freeze_start: ([\d.]+)", z)]
with tempfile.TemporaryDirectory() as d:
    f, l = f"{d}/f.png", f"{d}/l.png"; crop = "crop=1080:1340:0:0" if vid["height"] == 1920 else "null"
    ff("-y", "-i", str(V), "-vf", crop, "-frames:v", "1", f); ff("-y", "-sseof", "-0.5", "-i", str(V), "-vf", crop, "-update", "1", l)
    s = float(re.search(r"All:([\d.]+)", ff("-i", f, "-i", l, "-lavfi", "ssim", "-f", "null", "-"))[1]); print(f"Halqa: birinchi va oxirgi kadr o'xshashligi {s:.3f}")
    if s < 0.85: diq.append(f"halqa uziq: o'xshashlik {s:.2f} (0.85 dan yuqori bo'lsin)")
n = 24; ff("-y", "-i", str(V), "-vf", f"fps={n / D:.6f},scale=270:-2,tile=8x3:padding=4", "-frames:v", "1", str(C / "lavha.png")); print("Lavha: chiqish/lavha.png, ko'z bilan ham ko'ring")
for x in xato: print("XATO:", x)
for x in diq: print("DIQQAT:", x)
print("Texnik nazoratdan o'tdi" if not xato else f"{len(xato)} ta xato"); sys.exit(bool(xato))
