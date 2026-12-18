"""raw/v2/render çıktılarını siteye hazırlar: web/public/hero/v2/* ve web/src/data/hero.json.

- Her kombinasyon (ışık × süpürgelik × parke) için büyük görsel (WebGL dokusu) + 960/1600 poster.
- Maske PNG: R = zemin, G = süpürgelik (geçiş dalgası hangi bölgeyi değiştireceğini buradan bilir).
- Derinlik: zemin için düzlem geometrisinden, geri kalan için eski derinlik haritasından.
- Küçük resim ve doku yakın çekimi üreticinin kendi taramasından (renk birebir).

Kullanım: .venv/bin/python pipeline/publish.py
"""
import json
import shutil
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
V2 = ROOT / "raw" / "v2"
REN = V2 / "final" if (V2 / "final").exists() else V2 / "render"
TEX = ROOT / "raw" / "textures"
OUT = ROOT / "web" / "public" / "hero"
DST = OUT / "v2"
MANIFEST = ROOT / "web" / "src" / "data" / "hero.json"
CAT = json.loads((ROOT / "pipeline" / "catalog.json").read_text())

BIG_W = 2560          # standart ekranlar
XL_W = 3840           # geniş / retina ekranlar
P_W, P_H = 1440, 2560  # telefon: dikey kesim (9:16), tam çözünürlükten
GROW = 9              # finalize.py ile aynı: maske genişletme (4K pikseli)


def desc(f):
    if f["brand"] == "Gündem Parke":
        return ("Masif meşe parke klasik balıksırtı dizilimde. Döşeme sonrası sistre ile düzlenir, cila ile bitirilir. "
                "Tahta ölçüsü ve ton keşifte birlikte seçilir; görseldeki doku temsilidir.")
    return (f"{f['brand']} {f['series']} serisinden {f['name']}. {f['mm']} mm kalınlık, "
            f"{f['derz'].lower()} kenar, {f['ac']} aşınma sınıfı. Görseldeki renk ve desen üreticinin dekor taramasından alınmıştır.")


def scan_crop(fid, src=None):
    p = next(TEX / f"{(src or fid)}{e}" for e in (".png", ".jpg") if (TEX / f"{(src or fid)}{e}").exists())
    im = Image.open(p).convert("RGB")
    if im.width > im.height * 1.5:
        im = im.transpose(Image.ROTATE_90)
    s = min(im.size)
    return im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))


def main():
    if DST.exists():
        shutil.rmtree(DST)
    DST.mkdir(parents=True)
    for old in OUT.glob("*"):
        if old.is_file():
            old.unlink()

    g = np.load(V2 / "geom.npz")
    floor, skirt, vp = g["floor"].astype(np.uint8), g["skirt"].astype(np.uint8), g["vp"]
    H, W = floor.shape
    bh = round(BIG_W * H / W)

    # dikey kesim kutusu (ortadan, tam yükseklik)
    cw = round(H * P_W / P_H); cx0 = (W - cw) // 2
    pbox = (cx0, 0, cx0 + cw, H)

    # maske: R zemin, G süpürgelik; finalize.py'nin değiştirdiği bölgeyle aynı genişlikte
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * GROW + 1, 2 * GROW + 1))
    flg, skg = cv2.dilate(floor, k), cv2.dilate(skirt, k)
    def soft(m, size, box=None):
        if box: m = m[box[1]:box[3], box[0]:box[2]]
        return cv2.GaussianBlur(cv2.resize(m * 255, size, interpolation=cv2.INTER_AREA), (0, 0), 1.0)
    for suffix, size, box in (("", (BIG_W, bh), None), ("_p", (P_W // 2, P_H // 2), pbox)):
        mask = np.dstack([soft(flg, size, box), soft(skg, size, box), np.zeros(size[::-1], np.uint8)])
        Image.fromarray(mask).save(DST / f"mask{suffix}.png", optimize=True)

    # derinlik: zemin düzleminden 1/Z (yakın = beyaz); zemin dışı eski haritadan, ölçeği zemine uydurulmuş
    ys = (np.arange(H) + 0.5)
    d = np.maximum(ys - vp[1], 1.0)
    floor_disp = np.clip(d / (H - vp[1]), 0, 1)[:, None].repeat(W, 1).astype(np.float32)
    old = np.asarray(Image.open(ROOT / "raw" / "depth.png").convert("L").resize((W, H), Image.BILINEAR),
                     dtype=np.float32) / 255
    fm = floor.astype(bool)
    a, b = np.polyfit(old[fm][::13], floor_disp[fm][::13], 1)
    depth = np.where(fm, floor_disp, np.clip(old * a + b, 0, 1)).astype(np.float32)
    for suffix, size, box in (("", (BIG_W, bh), None), ("_p", (P_W // 2, P_H // 2), pbox)):
        dd = depth[box[1]:box[3], box[0]:box[2]] if box else depth
        dd = cv2.GaussianBlur(cv2.resize(dd, size, interpolation=cv2.INTER_AREA), (0, 0), 2)
        Image.fromarray((dd * 255).astype(np.uint8)).save(DST / f"depth{suffix}.png", optimize=True)

    lights = [l["id"] for l in CAT["lights"]]
    skirts = [s["id"] for s in CAT["skirtings"]]
    floors = []
    for f in CAT["floors"]:
        fid = f["id"]
        for l in lights:
            for s in skirts:
                im = Image.open(REN / f"{l}_{s}_{fid}.png").convert("RGB")
                key = f"{l}_{s}_{fid}"
                im.resize((BIG_W, bh), Image.LANCZOS).save(DST / f"{key}.webp", quality=88, method=6)
                im.resize((XL_W, round(XL_W * H / W)), Image.LANCZOS).save(DST / f"{key}_xl.webp", quality=86, method=6)
                for pw in (960, 1600):
                    im.resize((pw, round(pw * H / W)), Image.LANCZOS).save(DST / f"{key}_{pw}.webp", quality=80, method=6)
                pim = im.crop(pbox)
                pim.resize((P_W, P_H), Image.LANCZOS).save(DST / f"{key}_p.webp", quality=86, method=6)
                pim.resize((720, 1280), Image.LANCZOS).save(DST / f"{key}_p720.webp", quality=80, method=6)
        sc = scan_crop(fid, f.get("source") if not f.get("texture") else None)
        sc.resize((200, 200), Image.LANCZOS).save(DST / f"thumb_{fid}.webp", quality=88)
        sc.resize((720, 720), Image.LANCZOS).save(DST / f"swatch_{fid}.webp", quality=88)
        brand_key = {"AGT": "agt", "Çamsan": "camsan", "Yıldız Entegre": "terra", "Gündem Parke": "ahsap"}[f["brand"]]
        label = f"{'TerraClick' if brand_key == 'terra' else f['brand']} {f['name']}" if brand_key != "ahsap" else f["name"]
        floors.append({
            "id": fid, "group": brand_key, "brand": f["brand"], "series": f["series"], "name": f["name"],
            "label": label, "code": f.get("code"), "mm": f.get("mm"), "derz": f.get("derz"),
            "plank": f.get("plank") if brand_key != "ahsap" else None, "ac": f.get("ac"),
            "pattern": "Balıksırtı" if f.get("pattern") == "herringbone" else "Düz tahta",
            "finish": f.get("finish"), "url": f.get("url"), "desc": desc(f),
            "thumb": f"/hero/v2/thumb_{fid}.webp", "swatch": f"/hero/v2/swatch_{fid}.webp",
        })
        print("  +", fid)

    manifest = {
        "brand": "GÜNDEM PARKE", "width": BIG_W, "height": bh,
        "lights": CAT["lights"], "skirtings": CAT["skirtings"],
        # Ana sayfa açılışı (babanın seçimi): Çamsan Amerikan Ceviz, akşamüstü, parke renginde süpürgelik.
        "default": {"floor": "camsan-amerikan-ceviz", "light": "aksam", "skirt": "parke-renk"},
        "groups": [{"id": "all", "name": "Tümü"}, {"id": "agt", "name": "AGT"}, {"id": "camsan", "name": "Çamsan"},
                   {"id": "terra", "name": "TerraClick"}, {"id": "ahsap", "name": "Ahşap"}],
        "image": "/hero/v2/{key}.webp", "poster": "/hero/v2/{key}_{w}.webp",
        "mask": "/hero/v2/mask.png", "depth": "/hero/v2/depth.png",
        "floorBox": [round(v, 4) for v in (
            np.nonzero(floor)[1].min() / W, np.nonzero(floor)[0].min() / H,
            np.nonzero(floor)[1].max() / W, np.nonzero(floor)[0].max() / H)],
        "imageXL": "/hero/v2/{key}_xl.webp", "widthXL": XL_W,
        "portrait": {
            "width": P_W, "height": P_H, "image": "/hero/v2/{key}_p.webp", "poster": "/hero/v2/{key}_p720.webp",
            "mask": "/hero/v2/mask_p.png", "depth": "/hero/v2/depth_p.png",
            "floorBox": [round(v, 4) for v in (
                (np.nonzero(floor[:, pbox[0]:pbox[2]])[1].min()) / cw, np.nonzero(floor)[0].min() / H,
                (np.nonzero(floor[:, pbox[0]:pbox[2]])[1].max()) / cw, np.nonzero(floor)[0].max() / H)],
        },
        "floors": floors,
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    total = sum(p.stat().st_size for p in DST.iterdir())
    print(f"{len(floors)} parke, {len(list(DST.iterdir()))} dosya, {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
