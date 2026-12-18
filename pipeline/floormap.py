"""4K tabanın zemin maskesi ve zemin düzlemi (kaçış noktası) — bir kez hesaplanır, raw/v2/geom.npz'ye yazılır."""
import numpy as np, cv2
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
V2 = ROOT / "raw" / "v2"

def rgb(p): return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)

base = rgb(V2 / "room_gunduz.png")
H, W = base.shape[:2]
nb = cv2.resize(rgb(V2 / "mask_gunduz.png"), (W, H), interpolation=cv2.INTER_LINEAR)
r, gch, bch = nb[..., 0], nb[..., 1], nb[..., 2]
floor = ((r > 128) & (gch < 110) & (bch < 110)).astype(np.uint8)
skirt = ((gch > 128) & (r < 110) & (bch < 110)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(floor)
floor = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
skirt = cv2.morphologyEx(skirt, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
# kaçış noktası: tabanın zeminindeki tahta derzi çizgileri
g = cv2.cvtColor(base.astype(np.uint8), cv2.COLOR_RGB2GRAY)
lsd = cv2.createLineSegmentDetector()
segs = lsd.detect(g)[0].reshape(-1, 4)
er = cv2.erode(floor, np.ones((25, 25), np.uint8))
keep = []
for x1, y1, x2, y2 in segs:
    L = np.hypot(x2 - x1, y2 - y1)
    if L < 120: continue
    if not (er[int(y1), int(x1)] and er[int(y2), int(x2)]): continue
    ang = abs(np.degrees(np.arctan2(y2 - y1, x2 - x1))) % 180
    if ang < 8 or ang > 172: continue  # yatay (uç derzleri) değil
    keep.append((x1, y1, x2, y2, L))
A = []; b = []; w = []
for x1, y1, x2, y2, L in keep:
    nx, ny = y2 - y1, -(x2 - x1); nn = np.hypot(nx, ny); nx /= nn; ny /= nn
    A.append([nx, ny]); b.append(nx * x1 + ny * y1); w.append(L)
A, b, w = np.array(A), np.array(b), np.array(w)
vp = None
for _ in range(5):  # sağlam en küçük kareler
    sw = np.sqrt(w)
    vp = np.linalg.lstsq(A * sw[:, None], b * sw, rcond=None)[0]
    r = np.abs(A @ vp - b); w = w * (r < max(15, np.percentile(r, 70)))
print("segment", len(keep), "kullanılan", int((w > 0).sum()), "VP", vp.round(1), "boyut", W, H)
np.savez_compressed(V2 / "geom.npz", floor=floor, skirt=skirt, vp=vp)
Image.fromarray(floor * 255).resize((W // 4, H // 4)).save(V2 / "floor_mask_preview.png")
