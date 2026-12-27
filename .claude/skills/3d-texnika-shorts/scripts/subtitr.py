#!/usr/bin/env python3
"""vaqt.json -> chiqish/subtitr.ass va subtitr.srt.   python3 subtitr.py LOYIHA
Aytilgan so'z oq bo'lib yonadi, hali aytilmagani xira turadi, asosiy so'z urg'u rangida."""
import json, re, sys
from pathlib import Path

L = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
v, reja = json.loads((L / "vaqt.json").read_text("utf8")), json.loads((L / "reja.json").read_text("utf8"))
SHRIFT, OLCHAM, Y = reja.get("shrift", "Inter"), reja.get("subtitr_olcham", 62), 1430
ENG_KOP, ENG_UZUN = 4, 26  # so'z va belgi chegarasi: bitta qatorga sig'ishi uchun
h = reja.get("urgu_rang", "#FFB020").lstrip("#")
URGU, OQ = f"&H{h[4:6]}{h[2:4]}{h[0:2]}&", "&HFFFFFF&"


def guruh(sozlar):
    """Tinish belgisida va pauzada bo'linadi, urg'u iborasi parchalanmaydi, yolg'iz so'z qolmaydi."""
    gap, r = [], []
    for w in sozlar:
        gap.append(w)
        if re.search(r"[.!?:;,…]$", w["s"]):
            r.append(gap); gap = []
    if gap: r.append(gap)
    chiq = []
    for g in r:
        # eng kam bo'lakka ajratish, bo'laklar uzunligi iloji boricha teng
        n, eng = len(g), {0: (0, [])}
        for i in range(1, n + 1):
            var = []
            for j in range(max(0, i - ENG_KOP), i):
                b = g[j:i]; uz = len(" ".join(x["s"] for x in b))
                if j not in eng or (uz > ENG_UZUN and len(b) > 1): continue
                narx = eng[j][0] + 100 + (uz - 17) ** 2 + (120 if len(b) == 1 and n > 1 and uz < 9 else 0) + (600 if j and g[j - 1]["u"] and g[j]["u"] else 0)
                var.append((narx, eng[j][1] + [b]))
            if var: eng[i] = min(var, key=lambda x: x[0])
        chiq += eng[n][1]
    return chiq


def tt(x, srt=False):
    k = round(x * (1000 if srt else 100)); b = 1000 if srt else 100; s, q = divmod(k, b)
    return f"{s // 3600:02d}:{s // 60 % 60:02d}:{s % 60:02d},{q:03d}" if srt else f"{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}.{q:02d}"


G = [g for s in v["sahnalar"] for g in guruh(s["sozlar"])]
ass, srt = [], []
for i, g in enumerate(G):
    b, o = max(0, g[0]["b"] - 0.05), g[-1]["o"] + 0.25
    if i + 1 < len(G): o = min(o if G[i + 1][0]["b"] - o > 0.25 else 1e9, max(b + 0.1, G[i + 1][0]["b"] - 0.05))
    o = min(o, v["davomiylik"])
    q = []
    for w in g:
        ms = max(0, round((w["b"] - b) * 1000))
        q.append(f"{{\\1c{URGU if w['u'] else OQ}\\1a&H70&\\t({ms},{ms + 90},\\1a&H00&)}}{w['s']}")
    ass.append(f"Dialogue: 0,{tt(b)},{tt(o)},S,,0,0,0,,{{\\an5\\pos(540,{Y})\\fad(70,50)}}" + " ".join(q))
    srt.append(f"{i + 1}\n{tt(b, True)} --> {tt(o, True)}\n{' '.join(w['s'] for w in g)}\n")
(L / "chiqish").mkdir(exist_ok=True)
(L / "chiqish/subtitr.ass").write_text(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,{SHRIFT},{OLCHAM},&H00FFFFFF,&H00FFFFFF,&H30140C08,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ass) + "\n", "utf8")
(L / "chiqish/subtitr.srt").write_text("\n".join(srt), "utf8")
uz = [g for g in G if len(" ".join(w["s"] for w in g)) > ENG_UZUN + 4]
print(f"{len(G)} ta subtitr" + "".join(f"\nDIQQAT: uzun subtitr: {' '.join(w['s'] for w in g)}" for g in uz))
