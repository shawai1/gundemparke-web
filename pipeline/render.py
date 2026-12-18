"""Üreticinin dekor taramasını odanın zeminine perspektifle döşer (deterministik, API yok).

- Zemin düzlemi: kaçış noktası (floormap.py) + kamera yüksekliği h ve odak f.
- Tahta düzeni: gerçek tahta eni/boyu (catalog.json), sıralar arası rastgele şaşırtma.
- Her tahta, taramanın kendi tahta kolonlarından birinden rastgele bir pencere alır: renk ve damar birebir taramadan.
- Derzli: ~2,5 mm koyu V kanal; derzsiz: kılcal birleşim.
- Işık: taban fotoğraftaki zeminin yumuşatılmış ışığı (güneş lekeleri, gölgeler, temas gölgeleri) çarpan olarak.
- Süpürgelik: lake beyaz (tabanın kendisi) ya da parke dekorunda (aynı bölgeye dekor + tabanın ışığı).

Kullanım: .venv/bin/python pipeline/render.py ID [ID…] [--light gunduz|aksam|all] [--skirt lake-beyaz|parke-renk|all]
Çıktı: raw/v2/render/{light}_{skirt}_{id}.png
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
V2 = ROOT / "raw" / "v2"
TEX = ROOT / "raw" / "textures"
OUT = V2 / "render"
OUT.mkdir(parents=True, exist_ok=True)
CAT = json.loads((ROOT / "pipeline" / "catalog.json").read_text())
FLOORS = {f["id"]: f for f in CAT["floors"]}

CAM_H = 1.2          # m
FOCAL_K = 22 / 36    # f = W * 22mm/36mm (geniş açı iç mekân)

# Taramada bir tahta eni kaç piksel, kolonlar hizalı mı (kolon ızgarası ofseti)
SCAN = {
    "agt": dict(period=115.0, aligned=False, plank_mm=191),
    "agt-gri-mese": dict(period=115.0, offset=113.0, aligned=True),
    "agt-liva": dict(period=129.5, aligned=False),
    "camsan": dict(period=386.4, offset=0.0, aligned=True),
    "terra": dict(period=206.3, offset=0.0, aligned=True),
}


def srgb2lin(x):
    x = x / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4).astype(np.float32)


def lin2srgb(x):
    x = np.clip(x, 0, 1)
    return (np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055) * 255).astype(np.float32)


def hash2(a, b, salt=0):
    x = (a.astype(np.int64) * 73856093) ^ (b.astype(np.int64) * 19349663) ^ (salt * 83492791)
    x = (x ^ (x >> 13)) * 1274126177
    x = x ^ (x >> 16)
    return ((x & 0xFFFFFF).astype(np.float64) / float(0xFFFFFF)).astype(np.float32)


def load_scan(fid):
    src = FLOORS.get(fid, {}).get("source")
    if src:
        fid = src
    p = next(TEX / f"{fid}{e}" for e in (".png", ".jpg") if (TEX / f"{fid}{e}").exists())
    im = np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)
    if im.shape[1] > im.shape[0] * 1.5:  # TerraClick yatay: tahtalar dikey olsun
        im = np.ascontiguousarray(np.transpose(im, (1, 0, 2))[:, ::-1])
    key = fid if fid in SCAN else fid.replace("src-", "").split("-")[0]
    sp = SCAN[key]
    if sp["aligned"]:
        im = remove_end_joints(im, sp)
    return srgb2lin(im), sp


def remove_end_joints(im, sp):
    """Taramanın kendi uç derzlerini (kolon içinde yatay koyu çizgi) kolon kolon bulup boyayarak siler."""
    g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    H, W = g.shape
    mask = np.zeros((H, W), np.uint8)
    p, o = sp["period"], sp.get("offset", 0.0)
    c = 0
    while o + (c + 1) * p <= W + 1:
        a, b = int(o + c * p + 0.15 * p), int(o + (c + 1) * p - 0.15 * p)
        prof = g[:, a:b].mean(1)
        loc = cv2.blur(prof.reshape(-1, 1), (1, 41)).ravel()
        dip = loc - prof
        thr = max(6.0, 4 * np.median(np.abs(dip)))
        rows = np.where(dip > thr)[0]
        for r in rows:
            mask[max(0, r - 3):r + 4, int(o + c * p) + 2:int(o + (c + 1) * p) - 2] = 255
        c += 1
    if mask.any():
        im = cv2.inpaint(im.astype(np.uint8), mask, 5, cv2.INPAINT_TELEA).astype(np.float32)
    return im


def pyramid(img, n=9):
    lv = [img]
    while len(lv) < n and min(lv[-1].shape[:2]) > 8:
        lv.append(cv2.pyrDown(lv[-1]))
    return lv


def sample(pyr, sx, sy, level):
    """Trilineer mip örnekleme; sx, sy taban seviye piksel koordinatı (ayna sarma uygulanmış)."""
    level = np.clip(level, 0, len(pyr) - 1.001)
    l0 = np.floor(level).astype(np.int32)
    fr = (level - l0)[:, None]
    out = np.zeros((sx.size, 3), np.float32)
    for l in np.unique(l0):
        idx = np.where(l0 == l)[0]
        acc = None
        for k, w in ((l, 1 - fr[idx]), (min(l + 1, len(pyr) - 1), fr[idx])):
            s = 0.5 ** k
            n = idx.size; cols = 4096; rows = -(-n // cols); pad = rows * cols - n
            mx = np.pad((sx[idx] * s - 0.5 * (1 - s)).astype(np.float32), (0, pad)).reshape(rows, cols)
            my = np.pad((sy[idx] * s - 0.5 * (1 - s)).astype(np.float32), (0, pad)).reshape(rows, cols)
            v = cv2.remap(pyr[k], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).reshape(-1, 3)[:n]
            acc = v * w if acc is None else acc + v * w
        out[idx] = acc
    return out


def mirror(y, n):
    y = np.mod(y, 2 * n)
    return np.where(y >= n, 2 * n - 1 - y, y)


def soft_light(base_lin, mask, sigma):
    """Maskeli normalize bulanıklık: zeminin ışığı (eski derz çizgileri önce kapanışla silinir)."""
    m = mask.astype(np.float32)
    closed = cv2.morphologyEx(base_lin, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    num = cv2.GaussianBlur(closed * m[..., None], (0, 0), sigma)
    den = cv2.GaussianBlur(m, (0, 0), sigma)[..., None]
    return num / np.maximum(den, 1e-4)


class Geom:
    def __init__(self):
        g = np.load(V2 / "geom.npz")
        self.floor, self.skirt, self.vp = g["floor"].astype(bool), g["skirt"].astype(bool), g["vp"]
        self.H, self.W = self.floor.shape
        self.f = self.W * FOCAL_K
        self.edge = cv2.GaussianBlur(g["floor"].astype(np.float32), (0, 0), 1.2)


def herringbone_layer(fl, geom, scan, pyr, sp, ys, xs, d, X, Z):
    """Klasik balıksırtı: 45° döndürülmüş ızgarada yatay/dikey tahtalar (en/boy oranı n tam sayı)."""
    w_mm, l_mm = [float(v.strip().replace(",", ".")) for v in fl["plank"].replace("mm", "").split("×")]
    Wm = w_mm / 1000
    n = int(round(l_mm / w_mm))
    a = (X + Z) / (np.sqrt(2) * Wm)
    b = (Z - X) / (np.sqrt(2) * Wm)
    i, j = np.floor(a), np.floor(b)
    q = (i - j).astype(np.int64)
    sgrp = np.floor_divide(q, 2 * n)
    r = q - sgrp * 2 * n
    hor = r < n
    t_h = j + sgrp * n
    across = np.where(hor, b - j, a - i)
    along = np.where(hor, r + (a - i), b - (i - 2 * n * (sgrp + 1) + 1))
    pid_a = np.where(hor, t_h, i).astype(np.int64)
    pid_b = (sgrp * 2 + (~hor)).astype(np.int64)

    ppm = sp["period"] / (float(sp.get("plank_mm", 192.5)) / 1000)   # tarama pikseli / metre
    wpx = Wm * ppm
    Hs, Ws = scan.shape[:2]
    r1, r2 = hash2(pid_a, pid_b, 7), hash2(pid_a, pid_b, 8)
    ncol = int((Ws - sp.get("offset", 0.0)) // sp["period"])
    col = np.minimum((r1 * ncol).astype(np.int64), ncol - 1)
    sx = sp.get("offset", 0.0) + col * sp["period"] + 0.5 * (sp["period"] - wpx) + across * wpx
    sy = mirror(r2 * Hs * 2 + along * Wm * ppm, Hs).astype(np.float32)
    pxX = d / CAM_H
    pxZ = d ** 2 / (CAM_H * geom.f)
    level = np.log2(np.maximum(ppm * np.maximum(1 / pxX, 1 / pxZ) * 0.7, 1.0))
    rgb = sample(pyr, sx.astype(np.float32), sy, level)
    rgb *= (1 + (hash2(pid_a, pid_b, 9)[:, None] - 0.5) * 0.05)
    scale = np.sqrt((pxX ** 2 + pxZ ** 2) / 2) * Wm             # bir tahta-eni birimi kaç piksel
    dist = np.minimum(np.minimum(across, 1 - across), np.minimum(along, n - along)) * scale
    derzli = fl.get("derz") == "Derzli"
    gw = fl.get("joint_mm", 2.8 if derzli else 0.5) / 1000 / Wm * scale
    dark = fl.get("joint_dark", 0.38 if derzli else 0.72)
    cov = np.clip(gw / 2 + 0.5 - dist, 0, 1) * np.minimum(gw + 0.15, 1)
    rgb = rgb * (1 - cov[:, None] * (1 - dark))
    return ys, xs, rgb


def floor_layer(fl, geom, scan, pyr, sp):
    ys, xs = np.nonzero(geom.floor)
    u, v = xs.astype(np.float32) + 0.5, ys.astype(np.float32) + 0.5
    xv, yh = geom.vp
    d = np.maximum(v - yh, 1.0)
    X = CAM_H * (u - xv) / d
    Z = CAM_H * geom.f / d
    if fl.get("pattern") == "herringbone":
        return herringbone_layer(fl, geom, scan, pyr, sp, ys, xs, d, X, Z)

    w_mm, l_mm = [float(s.strip().replace(",", ".")) for s in fl["plank"].replace("mm", "").split("×")]
    Wm, Lm = w_mm / 1000, l_mm / 1000
    ppm = sp["period"] / Wm                              # tarama pikseli / metre
    Hs, Ws = scan.shape[:2]

    row = np.floor(X / Wm).astype(np.int64)
    s = X / Wm - row
    off = hash2(row, np.zeros_like(row), 1) * Lm * 0.8 + 0.3   # şaşırtma, en az 30 cm
    zz = Z + off
    plank = np.floor(zz / Lm).astype(np.int64)
    t = zz - plank * Lm

    r1, r2, r3 = hash2(row, plank, 2), hash2(row, plank, 3), hash2(row, plank, 4)
    if sp["aligned"]:
        ncol = int((Ws - sp["offset"]) // sp["period"])
        col = np.minimum((r1 * ncol).astype(np.int64), ncol - 1)
        sx = sp["offset"] + col * sp["period"] + s * sp["period"]
    else:
        sx = r1 * (Ws - sp["period"]) + s * sp["period"]
    sy = r2 * Hs * 2 + t * ppm
    flip = r3 > 0.5                                       # tahtayı 180° çevir: tekrar hissini kır
    sx = np.where(flip, (sx // sp["period"]) * sp["period"] + (sp["period"] - (sx % sp["period"])), sx) \
        if sp["aligned"] else sx
    sy = mirror(sy, Hs).astype(np.float32)

    across = ppm * CAM_H / d                              # tarama pikseli / görüntü pikseli
    along = ppm * CAM_H * geom.f / d ** 2
    level = np.log2(np.maximum(np.maximum(across, along * 0.6), 1.0))
    col_rgb = sample(pyr, sx.astype(np.float32), sy, level)

    # tahta tonu: taramada olmayan hafif tahta-tahta farkı (çok az)
    col_rgb *= (1 + (hash2(row, plank, 5)[:, None] - 0.5) * 0.04)

    # derz
    dist_x = np.minimum(s, 1 - s) * Wm * d / CAM_H                 # piksel
    dist_z = np.minimum(t, Lm - t) * d ** 2 / (CAM_H * geom.f)
    derzli = fl.get("derz") == "Derzli"
    gw = 0.0028 if derzli else 0.0005                              # m
    dark = 0.38 if derzli else 0.72
    def cover(dist, wpx):
        return np.clip(wpx / 2 + 0.5 - dist, 0, 1) * np.minimum(wpx + 0.15, 1)
    cx = cover(dist_x, gw * d / CAM_H)
    cz = cover(dist_z, gw * d ** 2 / (CAM_H * geom.f))
    c = np.maximum(cx, cz)[:, None]
    col_rgb = col_rgb * (1 - c * (1 - dark))
    return ys, xs, col_rgb


def skirt_layer(fl, geom, scan, pyr, sp):
    """Parke dekorunda süpürgelik: kolon başına alt noktayı zemine izdüşür, dekoru duvar boyunca uzat."""
    sk = geom.skirt
    ys, xs = np.nonzero(sk)
    xv, yh = geom.vp
    bottom = np.full(geom.W, -1, np.int32); top = np.full(geom.W, geom.H, np.int32)
    np.maximum.at(bottom, xs, ys); np.minimum.at(top, xs, ys)
    vb = bottom[xs].astype(np.float32) + 1; vt = top[xs].astype(np.float32)
    d = np.maximum(vb - yh, 1.0)
    X = CAM_H * (xs + 0.5 - xv) / d
    Z = CAM_H * geom.f / d
    along = X + Z
    hfrac = np.clip((ys + 0.5 - vt) / np.maximum(vb - vt, 1), 0, 1)
    Wm = 0.19
    ppm = sp["period"] / Wm
    x0 = sp.get("offset", 0.0) + 0.2 * sp["period"]
    strip = scan[:, int(x0):int(x0 + 0.6 * sp["period"])].mean(axis=(1, 2))
    med, sd = np.median(strip), strip.std() + 1e-6
    bad = strip < med - 2.5 * sd                                    # taramadaki uç derzleri
    best, cur, a = (0, len(strip)), 0, 0
    runs = []
    for i, b in enumerate(np.append(bad, True)):
        if b:
            runs.append((a, i)); a = i + 1
    a0, b0 = max(runs, key=lambda r: r[1] - r[0])
    a0, b0 = a0 + 8, max(a0 + 32, b0 - 8)
    sx = x0 + hfrac * 0.5 * sp["period"]
    sy = (a0 + mirror(along * ppm + 1234.0, b0 - a0)).astype(np.float32)
    level = np.log2(np.maximum(ppm * CAM_H / d, 1.0))
    return ys, xs, sample(pyr, sx.astype(np.float32), sy, level)


def render(fid, light, skirt_kind, geom, cache):
    fl = FLOORS[fid]
    scan, sp = load_scan(fid)
    pyr = pyramid(scan)
    base_srgb = np.asarray(Image.open(V2 / f"room_{light}.png").convert("RGB"), dtype=np.float32)
    base = srgb2lin(base_srgb)

    if "albedo" not in cache:   # eski zeminin ortalama rengi (gündüz tabanından)
        g = srgb2lin(np.asarray(Image.open(V2 / "room_gunduz.png").convert("RGB"), dtype=np.float32))
        cache["albedo"] = np.median(soft_light(g, geom.floor, 20)[geom.floor], axis=0)
    if ("light", light) not in cache:
        cache[("light", light)] = soft_light(base, geom.floor, 20) / cache["albedo"]
    shade = cache[("light", light)]

    # tarama ortalamasını 1'e normalize etmeyiz: renk = taramanın kendi rengi × odanın ışığı
    ys, xs, rgb = floor_layer(fl, geom, scan, pyr, sp)
    out = base.copy()
    lit = rgb * shade[ys, xs]
    Y = (lit * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(1, keepdims=True)
    knee = 0.55
    Yc = np.where(Y > knee, knee + (1 - knee) * (1 - np.exp(-(Y - knee) / (1 - knee))), Y)
    out[ys, xs] = lit * (Yc / np.maximum(Y, 1e-6))

    if skirt_kind == "parke-renk":
        sy_, sx_, srgb_ = skirt_layer(fl, geom, scan, pyr, sp)
        white = np.array([0.78, 0.77, 0.75], np.float32)            # lake beyazın albedosu (yaklaşık)
        sshade = soft_light(base, geom.skirt, 2.0)[sy_, sx_] / white
        out[sy_, sx_] = srgb_ * sshade

    res = lin2srgb(out)
    # kenar yumuşatma: zemin maskesi sınırında tabanla karıştır
    a = geom.edge[..., None]
    floorish = geom.floor | (geom.skirt if skirt_kind == "parke-renk" else False)
    a = np.where(floorish[..., None], np.maximum(a, 0.5), a)
    res = res * a + base_srgb * (1 - a) if skirt_kind != "parke-renk" else np.where(
        geom.skirt[..., None], res, res * a + base_srgb * (1 - a))
    p = OUT / f"{light}_{skirt_kind}_{fid}.png"
    Image.fromarray(res.clip(0, 255).astype(np.uint8)).save(p)
    print("  +", p.name)
    return p


if __name__ == "__main__":
    argv = sys.argv[1:]
    def opt(name, default):
        return argv[argv.index(name) + 1] if name in argv else default
    lights = ["gunduz", "aksam"] if opt("--light", "all") == "all" else [opt("--light", "all")]
    skirts = ["lake-beyaz", "parke-renk"] if opt("--skirt", "all") == "all" else [opt("--skirt", "all")]
    ids = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or not argv[i - 1].startswith("--"))]
    if ids == ["all"]:
        ids = [f["id"] for f in CAT["floors"] if f.get("texture") or f.get("source")]
    geom, cache = Geom(), {}
    for fid in ids:
        for light in lights:
            for sk in skirts:
                render(fid, light, sk, geom, cache)
