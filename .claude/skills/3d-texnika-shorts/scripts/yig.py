#!/usr/bin/env python3
"""toza.mp4 + subtitr.ass + ovoz.wav -> chiqish/yakuniy.mp4.   python3 yig.py LOYIHA [--eskiz]"""
import subprocess, sys
from pathlib import Path

A = [a for a in sys.argv[1:] if not a.startswith("--")]; C = (Path(A[0]) if A else Path(".")).resolve() / "chiqish"; esk = "--eskiz" in sys.argv
kir, chiq = ("eskiz.mp4", "eskiz_toliq.mp4") if esk else ("toza.mp4", "yakuniy.mp4")
for f in (kir, "subtitr.ass", "ovoz.wav"):
    if not (C / f).exists(): sys.exit(f"XATO: chiqish/{f} yo'q")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", kir, "-i", "ovoz.wav", "-vf", "ass=subtitr.ass", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", chiq], cwd=C, check=True)
print(f"chiqish/{chiq} {(C / chiq).stat().st_size / 1e6:.1f} MB")
