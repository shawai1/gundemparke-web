"""Ham görselleri siteye hazır katmanlara çevirir.

- Zemin maskesini çözer ve temizler (kırmızı = zemin, yeşil = süpürgelik).
- Her varyantı temel odaya hizalar ve zemin DIŞINI temel odadan geri kopyalar
  ("bit-lock"): mobilya, duvar, bitki hiçbir varyantta kayamaz.
- Derinlik haritasını, küçük resimleri, doku yakın çekimlerini ve manifest.json'u yazar.

Kullanım: .venv/bin/python pipeline/lock.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
OUT = ROOT / "web" / "public" / "hero"
MANIFEST = ROOT / "web" / "src" / "data" / "hero.json"
OUT.mkdir(parents=True, exist_ok=True)
CFG = json.loads((ROOT / "pipeline" / "floors.json").read_text())


def load_rgb(p, size=None):
    im = Image.open(p).convert("RGB")
    if size and im.size != size:
        im = im.resize(size, Image.LANCZOS)
    return np.asarray(im, dtype=np.float32)


def _morph(a, op, k):
    im = Image.fromarray((a * 255).astype(np.uint8))
    f = ImageFilter.MaxFilter if op == "dilate" else ImageFilter.MinFilter
    while k > 1:  # büyük çekirdeği küçük adımlarla uygula (hızlı)
        s = min(k, 9) | 1
        im = im.filter(f(s))
        k -= s - 1
    return np.asarray(im) > 127


def decode_mask(size, base, variants):
    """Zemin maskesi = temel oda ile varyantlar arasındaki piksel farkı.

    Nano Banana'nın segmentasyon maskesi kaba çıkabiliyor; ama varyantlarda sadece zemin değiştiği için
    fark haritası kenarları piksel hassasiyetinde verir. NB maskesi yalnızca "kaba konum" ipucu olarak kullanılır.
    """
    m = np.asarray(Image.open(RAW / "mask.png").convert("RGB").resize(size, Image.NEAREST), dtype=np.int16)
    nb_floor = (m[..., 0] > 140) & (m[..., 1] < 110) & (m[..., 2] < 110)
    skirt = (m[..., 1] > 140) & (m[..., 0] < 110) & (m[..., 2] < 110)
    if not variants:
        return nb_floor, skirt
    diff = np.max([np.abs(v - base).mean(-1) for v in variants], axis=0)
    diff = np.asarray(Image.fromarray(diff.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)), dtype=np.float32)
    floor = diff > 9
    floor = _morph(_morph(floor, "dilate", 7), "erode", 7)                 # ahşap damarı boşluklarını kapat
    floor = _morph(_morph(floor, "erode", 3), "dilate", 3)                 # tek tük lekeleri sil
    floor &= _morph(nb_floor, "dilate", 61)                                # zeminden uzak gürültüyü at
    floor |= _morph(nb_floor, "erode", 41) & (diff > 3)                    # zeminin iç kısmı kesin zemin
    floor = fill_holes(floor)                                              # gölgedeki küçük boşluklar
    return floor, skirt


def fill_holes(floor):
    """Zemin içinde kalan, duvara/tavana bağlanmayan zemin-dışı adacıkları zemine kat."""
    from PIL import ImageDraw
    im = Image.fromarray(np.where(floor, 0, 255).astype(np.uint8)).copy()  # fromarray belleği salt-okunur paylaşır
    W = im.width
    for x in range(0, W, 16):  # tavan/duvar her zaman üst kenara bağlı
        if im.getpixel((x, 0)) == 255:
            ImageDraw.floodfill(im, (x, 0), 128)
    a = np.asarray(im)
    return a != 128


def best_shift(base, var, keep, radius=6):
    """Nano Banana bazen görüntüyü birkaç piksel kaydırır: zemin dışındaki bölgede en iyi tam sayı kaymayı bul."""
    s = 4  # hızlı arama için küçült
    bs = np.asarray(Image.fromarray(base.astype(np.uint8)).convert("L").reduce(s), dtype=np.float32)
    vs = np.asarray(Image.fromarray(var.astype(np.uint8)).convert("L").reduce(s), dtype=np.float32)
    ks = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).reduce(s)) > 250
    best = (1e9, 0, 0)
    r = max(1, radius // s + 1)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            sh = np.roll(np.roll(vs, dy, 0), dx, 1)
            e = np.abs(sh - bs)[ks].mean()
            if e < best[0]:
                best = (e, dy * s, dx * s)
    return best


def pick_swatch(floor, frac):
    """Zeminin tamamen dolu olduğu, ön plana yakın kare bir pencere bul."""
    H, W = floor.shape
    side = int(H * frac)
    integ = np.pad(floor.astype(np.int32), ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    best = None
    for y in range(int(H * 0.45), H - side, max(4, side // 16)):
        for x in range(0, W - side, max(4, side // 16)):
            full = integ[y + side, x + side] - integ[y, x + side] - integ[y + side, x] + integ[y, x]
            if full >= side * side * 0.995:
                score = abs((x + side / 2) / W - 0.5) - (y / H) * 0.6  # ortaya yakın, öne yakın
                if best is None or score < best[0]:
                    best = (score, x, y)
    if best is None:
        return (W // 2 - side // 2, H - side - 4, side)
    return (best[1], best[2], side)


def main():
    base_im = Image.open(RAW / "room.png").convert("RGB")
    size = base_im.size
    W, H = size
    base = np.asarray(base_im, dtype=np.float32)
    raw_vars = [load_rgb(RAW / f"floor_{f['id']}.png", size) for f in CFG["floors"] if f["prompt"]]
    floor, skirt = decode_mask(size, base, raw_vars)
    Image.fromarray((floor * 255).astype(np.uint8)).save(RAW / "mask_decoded.png")
    print(f"Temel oda {W}x{H}, zemin kapsamı %{floor.mean() * 100:.1f}, süpürgelik %{skirt.mean() * 100:.2f}")

    # Kompozit için yumuşak kenarlı maske
    soft = Image.fromarray((floor * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3))
    m = (np.asarray(soft, dtype=np.float32) / 255.0)[..., None]
    soft.save(OUT / "mask.png", optimize=True)

    # Hizalama kontrolünde kenar bölgesini sayma
    keep = ~np.asarray(Image.fromarray((floor * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15))).astype(bool)

    sx, sy, side = pick_swatch(floor, 0.20)
    manifest = {"brand": CFG["brand"], "width": W, "height": H, "floors": []}

    for f in CFG["floors"]:
        if f["prompt"] is None:
            var = base.copy()
            note = "temel"
        else:
            var = load_rgb(RAW / f"floor_{f['id']}.png", size)
            err0 = np.abs(var - base).mean(-1)[keep].mean()
            e, dy, dx = best_shift(base, var, keep)
            if (dy or dx) and e < err0 * 0.85:
                var = np.roll(np.roll(var, dy, 0), dx, 1)
            err = np.abs(var - base).mean(-1)[keep].mean()
            note = f"zemin dışı fark {err0:.1f} → {err:.1f} (kayma {dx},{dy})"
            var = base * (1 - m) + var * m  # bit-lock
        out = Image.fromarray(np.clip(var, 0, 255).astype(np.uint8))
        out.save(OUT / f"floor_{f['id']}.webp", quality=92, method=6)
        out.crop((sx, sy, sx + side, sy + side)).resize((220, 220), Image.LANCZOS).save(
            OUT / f"thumb_{f['id']}.webp", quality=90)
        out.crop((sx, sy, sx + side, sy + side)).resize((720, 720), Image.LANCZOS).save(
            OUT / f"swatch_{f['id']}.webp", quality=90)
        print(f"  {f['id']}: {note}")
        entry = {k: v for k, v in f.items() if k != "prompt"}
        # Poster: WebGL yüklenmeden önce (ve WebGL yoksa) gösterilen hafif statik görsel
        for pw in (960, 1600):
            out.resize((pw, round(pw * H / W)), Image.LANCZOS).save(OUT / f"poster_{f['id']}_{pw}.webp", quality=80, method=6)
        entry.update(image=f"/hero/floor_{f['id']}.webp", thumb=f"/hero/thumb_{f['id']}.webp",
                     swatch=f"/hero/swatch_{f['id']}.webp",
                     poster={"960": f"/hero/poster_{f['id']}_960.webp", "1600": f"/hero/poster_{f['id']}_1600.webp"})
        manifest["floors"].append(entry)

    # Derinlik: yumuşat, normalize et
    d = Image.open(RAW / "depth.png").convert("L").resize(size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(2))
    da = np.asarray(d, dtype=np.float32)
    lo, hi = np.percentile(da, 1), np.percentile(da, 99.5)
    da = np.clip((da - lo) / max(1, hi - lo), 0, 1)
    Image.fromarray((da * 255).astype(np.uint8)).save(OUT / "depth.png", optimize=True)

    ys, xs = np.nonzero(floor)
    manifest["floorBox"] = [round(xs.min() / W, 4), round(ys.min() / H, 4), round(xs.max() / W, 4), round(ys.max() / H, 4)]
    manifest.update(mask="/hero/mask.png", depth="/hero/depth.png")
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print(f"{MANIFEST.relative_to(ROOT)} yazıldı.")


if __name__ == "__main__":
    main()
