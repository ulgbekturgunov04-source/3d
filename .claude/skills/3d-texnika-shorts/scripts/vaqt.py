#!/usr/bin/env python3
"""reja.json + diktor ovozi -> vaqt.json (sahna, so'z va ovoz bo'laklari vaqti).

  python3 vaqt.py LOYIHA

Ovoz uch xil berilishi mumkin (LOYIHA/ovoz/ ichida):
  hammasi.mp3|wav|m4a + hammasi.json  bitta yozuv va so'z vaqtlari (eng aniq)
  <sahna id>.mp3|wav|m4a              har sahnaga alohida fayl (+ ixtiyoriy <id>.json)
  hech narsa                          taxminiy vaqt, faqat eskiz uchun
So'z vaqtlari JSON: [{"text","start","end"}] yoki {"words":[...]}.
"""
import difflib, json, re, subprocess, sys
from pathlib import Path

L = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
reja = json.loads((L / "reja.json").read_text("utf8"))
FPS, TEZ = reja.get("fps", 30), reja.get("tezlik", 13.5)
BOSH, QUYRUQ = 0.05, 0.12  # so'z oldidan va keyin qoldiriladigan ovoz


def orfo(s):
    """o' g' uchun bitta belgi: aks holda shrift va qidiruv buziladi."""
    s = re.sub(r"([oOgG])['`‘’ʼ´ʻ]", "\\1ʻ", s)
    return re.sub(r"(?<=\w)['`‘´](?=\w)", "ʼ", s)


tekis = lambda s: re.sub(r"[^\w]|ʻ|ʼ|_", "", orfo(s).lower())
fayl = lambda nom: next((p for e in ("wav", "mp3", "m4a") if (p := L / "ovoz" / f"{nom}.{e}").exists()), None)


def uzunlik(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))


def nutq(p):
    """Ovozning boshidagi va oxiridagi jimlikni topadi."""
    d = uzunlik(p)
    x = subprocess.run(["ffmpeg", "-i", str(p), "-af", "silencedetect=n=-42dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    b = [float(v) for v in re.findall(r"silence_start: (-?[\d.]+)", x)]
    o = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", x)]
    a = o[0] if b and b[0] <= 0.02 and o else 0.0
    z = b[-1] if b and (len(o) < len(b) or o[-1] >= d - 0.05) and b[-1] > a else d
    return a, z


def json_soz(p):
    if not p.exists():
        return None
    d = json.loads(p.read_text("utf8"))
    d = d.get("words", d) if isinstance(d, dict) else d
    r = [(w.get("text", w.get("word", "")), w.get("start"), w.get("end")) for w in d if w.get("type", "word") == "word"]
    return [(t, float(a), float(b)) for t, a, b in r if tekis(t) and a is not None and b is not None] or None


def ulush(sozlar, a, z):
    """So'z vaqti noma'lum bo'lsa: harf soni va tinish belgisiga qarab bo'lib chiqadi."""
    ogir = [len(tekis(s)) + 1.5 for s in sozlar]
    tin = [4 if re.search(r"[.!?:…]$", s) else 2 if re.search(r"[,;]$", s) else 0 for s in sozlar]
    tin[-1] = 0
    k, t, r = (z - a) / (sum(ogir) + sum(tin)), a, []
    for o, p in zip(ogir, tin):
        r.append((t, t + o * k)); t += (o + p) * k
    return r


def mosla(sozlar, topilgan):
    """Ssenariy so'zlarini transkript so'zlariga moslaydi. Topilmagani qo'shnilar orasiga joylanadi."""
    r = [None] * len(sozlar)
    for g in difflib.SequenceMatcher(None, [tekis(s) for s in sozlar], [tekis(w[0]) for w in topilgan], autojunk=False).get_matching_blocks():
        for i in range(g.size):
            r[g.a + i] = topilgan[g.b + i][1:]
    topildi = sum(x is not None for x in r)
    if topildi < len(sozlar) * 0.6:
        sys.exit(f"XATO: transkript ssenariyga mos emas ({topildi}/{len(sozlar)} so'z). Matn yoki ovoz faylini tekshiring.")
    i = 0
    while i < len(r):
        if r[i] is None:
            j = i
            while j < len(r) and r[j] is None: j += 1
            a = r[i - 1][1] if i else max(0, (r[j][0] if j < len(r) else 0) - 0.3 * (j - i))
            z = r[j][0] if j < len(r) else max(a + 0.3 * (j - i), topilgan[-1][2])
            r[i:j] = ulush(sozlar[i:j], a, max(z, a + 0.05 * (j - i))); i = j
        i += 1
    return r


sahnalar = reja["sahnalar"]
for s in sahnalar:
    s["soz"] = orfo(s.get("matn", "")).split()
idlar = [s["id"] for s in sahnalar]
if len(set(idlar)) != len(idlar):
    sys.exit("XATO: sahna id lari takrorlangan")

butun, manba = fayl("hammasi"), []
if butun:
    w = json_soz(L / "ovoz/hammasi.json")
    if not w:
        sys.exit("XATO: ovoz/hammasi.* bor, lekin so'z vaqtlari (ovoz/hammasi.json) yo'q. Transkripsiya qiling yoki sahnalarni alohida fayl qiling.")
    hamma, i, oxir = mosla([x for s in sahnalar for x in s["soz"]], w), 0, uzunlik(butun)
    for s in sahnalar:
        q = hamma[i:i + len(s["soz"])]; i += len(s["soz"])
        manba.append((butun, q) if q else None)
    # bo'lak chegarasi qo'shni so'zga kirib ketmasin
    chet = [(max(0, m[1][0][0] - BOSH), min(oxir, m[1][-1][1] + QUYRUQ)) if m else None for m in manba]
    for k in range(len(chet) - 1):
        if chet[k] and chet[k + 1] and chet[k][1] > chet[k + 1][0]:
            o = (manba[k][1][-1][1] + manba[k + 1][1][0][0]) / 2; chet[k], chet[k + 1] = (chet[k][0], o), (o, chet[k + 1][1])
else:
    chet = []
    for s in sahnalar:
        p = fayl(s["id"]) if s["soz"] else None
        if p:
            a, z = nutq(p); w = json_soz(L / "ovoz" / f"{s['id']}.json")
            q = mosla(s["soz"], w) if w else ulush(s["soz"], a, z)
            manba.append((p, q)); chet.append((max(0, min(a, q[0][0]) - BOSH), min(uzunlik(p), max(z, q[-1][1]) + QUYRUQ)))
        else:
            manba.append(None); chet.append(None)

t, chiqish, taxmin = 0.0, [], []
kadrga = lambda x: round(x * FPS) / FPS
for s, m, c in zip(sahnalar, manba, chet):
    b, oldin = t, s.get("oldin", 0.0)
    if m:
        sil = b + oldin - c[0]; sozv = [(x + sil, y + sil) for x, y in m[1]]; tugash = b + oldin + c[1] - c[0]
        ovoz = {"fayl": str(m[0].relative_to(L)), "ss": round(c[0], 3), "to": round(c[1], 3), "b": round(b + oldin, 3)}
    elif s["soz"]:
        d = len(" ".join(s["soz"])) / TEZ; sozv = ulush(s["soz"], b + oldin, b + oldin + d); tugash, ovoz = b + oldin + d, None; taxmin.append(s["id"])
    else:
        sozv, tugash, ovoz = [], b + oldin, None
    o = kadrga(max(tugash + s.get("keyin", 0.15), b + s.get("davom", 0)))
    if o - b < 0.4:
        sys.exit(f"XATO: \"{s['id']}\" sahnasi juda qisqa. Matn yoki \"davom\" bering.")
    # urg'u iboralari: ketma-ket so'zlar
    urgu = set()
    for ib in s.get("urgu", []):
        k, n = [tekis(x) for x in ib.split()], [tekis(x) for x in s["soz"]]
        joy = next((i for i in range(len(n)) if all(i + j < len(n) and n[i + j].startswith(k[j]) for j in range(len(k)))), None)
        if joy is None:
            sys.exit(f"XATO: \"{s['id']}\" sahnasida \"{ib}\" iborasi yo'q")
        urgu |= set(range(joy, joy + len(k)))
    chiqish.append({"id": s["id"], "b": round(b, 4), "o": round(o, 4), "ovoz": ovoz, "sozlar": [{"s": x, "b": round(p, 3), "o": round(q, 3), "u": i in urgu} for i, (x, (p, q)) in enumerate(zip(s["soz"], sozv))]})
    t = o
(L / "vaqt.json").write_text(json.dumps({"fps": FPS, "davomiylik": round(t, 4), "taxminiy": bool(taxmin), "sahnalar": chiqish}, ensure_ascii=False, indent=1), "utf8")
for s in chiqish:
    print(f"{s['b']:7.2f} - {s['o']:6.2f}  {s['id']:<12} {len(s['sozlar'])} so'z")
print(f"Jami {t:.2f} s, {round(t * FPS)} kadr" + (f"\nDIQQAT: ovozsiz sahnalar, vaqt taxminiy: {', '.join(taxmin)}" if taxmin else ""))
if not 45 <= t <= 115:
    print("DIQQAT: davomiylik 45-115 s oralig'idan tashqarida")
