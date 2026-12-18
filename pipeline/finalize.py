"""Gemini bitirme çıktısını (raw/v2/finish) siteye hazır kareye çevirir: raw/v2/final/<ad>.png

- Hiza: faz korelasyonuyla ölçülür, yarım pikselden büyükse geri kaydırılır.
- Renk: zeminin ve süpürgeliğin ana rengi üreticinin taramasından gelen render'a geri çekilir
  (kanal başına medyan oranı); modelin eklediği gölge, yansıma ve ince doku korunur.
- Sabitleme: zemin + süpürgelik (birkaç piksel genişletilmiş) dışındaki her şey render'dan, yani aynı
  taban odadan gelir. Böylece parke değişirken bitki, koltuk ve duvar kıpırdamaz.
- Kalite kontrol: desen korelasyonu düşük olanlar listelenir (yeniden üretilmeli).

Kullanım: .venv/bin/python pipeline/finalize.py [ad ...]   (boşsa finish/ içindeki hepsi)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
V2 = ROOT / "raw" / "v2"
GROW = 9  # 4K'da zemin/süpürgelik maskesini genişletme (aradaki açık çizgiyi kapatır)


def regions():
    g = np.load(V2 / "geom.npz")
    fl, sk = g["floor"].astype(np.uint8), g["skirt"].astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * GROW + 1, 2 * GROW + 1))
    flg, skg = cv2.dilate(fl, k), cv2.dilate(sk, k)
    soft = lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.0)
    return fl.astype(bool), sk.astype(bool), soft(flg), soft(skg)


def finalize(name, R):
    fl, sk, wf, ws = R
    a = np.asarray(Image.open(V2 / "render" / f"{name}.png").convert("RGB"), dtype=np.float32)
    b = np.asarray(Image.open(V2 / "finish" / f"{name}.png").convert("RGB"), dtype=np.float32)
    if b.shape != a.shape:
        b = cv2.resize(b, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LANCZOS4)
    ga, gb = (cv2.cvtColor(x, cv2.COLOR_RGB2GRAY) for x in (a, b))
    (dx, dy), _ = cv2.phaseCorrelate(ga, gb)
    if abs(dx) > 0.5 or abs(dy) > 0.5:
        b = cv2.warpAffine(b, np.float32([[1, 0, -dx], [0, 1, -dy]]), (b.shape[1], b.shape[0]),
                           flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        gb = cv2.cvtColor(b, cv2.COLOR_RGB2GRAY)
    hp = lambda x: x - cv2.GaussianBlur(x, (0, 0), 6)
    corr = float(np.corrcoef(hp(ga)[fl][::7], hp(gb)[fl][::7])[0, 1])

    def gain(m):
        g = np.median(a[m], 0) / np.maximum(np.median(b[m], 0), 1)
        return np.clip(g, 0.82, 1.2)
    gf, gs = gain(fl), gain(sk)
    w = wf + ws
    G = (wf[..., None] * gf + ws[..., None] * gs) / np.maximum(w, 1e-4)[..., None]
    alpha = np.clip(w, 0, 1)[..., None]
    out = a * (1 - alpha) + np.clip(b * G, 0, 255) * alpha
    (V2 / "final").mkdir(exist_ok=True)
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(V2 / "final" / f"{name}.png")
    return dx, dy, corr, gf, gs


def hybrid(name, R):
    """Bitirmesi olmayan parke-renk karesi için geçici kare: zemin aynı parkenin bitmiş lake-beyaz
    karesinden (temas gölgesi dahil), süpürgelik render'dan (yalnız kendi maskesi)."""
    fl, sk, wf, ws = R
    a = np.asarray(Image.open(V2 / "render" / f"{name}.png").convert("RGB"), dtype=np.float32)
    b = np.asarray(Image.open(V2 / "final" / f"{name.replace('parke-renk', 'lake-beyaz')}.png").convert("RGB"),
                   dtype=np.float32)
    skw = cv2.GaussianBlur(sk.astype(np.float32), (0, 0), 0.8)[..., None]
    out = b * (1 - skw) + a * skw
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(V2 / "final" / f"{name}.png")


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.stem for p in (V2 / "finish").glob("*.png"))
    R = regions()
    bad = []
    if not sys.argv[1:]:
        for p in sorted((V2 / "render").glob("*.png")):
            if "parke-renk" in p.stem and not (V2 / "finish" / p.name).exists():
                names.append("hybrid:" + p.stem)
        names.sort(key=lambda n: n.startswith("hybrid:"))
    for n in names:
        if n.startswith("hybrid:"):
            hybrid(n[7:], R); print(f"{n[7:]:52s} geçici (bitirme yok)"); continue
        dx, dy, c, gf, gs = finalize(n, R)
        flag = "  <-- düşük" if c < 0.5 else ""
        print(f"{n:52s} kayma {dx:+.1f},{dy:+.1f}  desen {c:.2f}  kazanç zemin {gf.round(2)} süpürgelik {gs.round(2)}{flag}")
        if c < 0.5:
            bad.append(n)
    print(f"{len(names)} kare; düşük desen: {bad or 'yok'}")
