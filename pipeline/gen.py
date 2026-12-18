"""Nano Banana 3 ile ham görselleri üretir.

Kullanım (proje kökünden):
  .venv/bin/python pipeline/gen.py room        # boş oda (doğal meşe zemin)
  .venv/bin/python pipeline/gen.py variants    # her parke için sadece zemini değiştir
  .venv/bin/python pipeline/gen.py maps        # zemin maskesi + derinlik haritası
  .venv/bin/python pipeline/gen.py all

Çıktılar raw/ klasörüne PNG olarak yazılır. Var olan dosya atlanır (--force ile yeniden üretir).
"""
import base64
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from dotenv import load_dotenv
from google import genai

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
RAW.mkdir(exist_ok=True)
load_dotenv(ROOT / ".env")

MODEL = "gemini-nano-banana-3"
SIZE = os.environ.get("NB_SIZE", "2K")
FORCE = "--force" in sys.argv
CFG = json.loads((ROOT / "pipeline" / "floors.json").read_text())

client = genai.Client(http_options={"api_version": "v1beta"})

ROOM_PROMPT = (
    "Ultra-photorealistic architectural interior photograph, 16:9, eye-level wide shot of a calm, "
    "high-end minimalist living room in warm cream and sand tones. The wooden floor fills roughly the "
    "lower half of the frame and recedes in clear one-point perspective toward the back wall. "
    "Floor: wide-plank natural European oak parquet, matte natural-oil finish, soft honey tone, planks "
    "running from the viewer toward the back wall. Soft late-morning daylight from a tall window on the "
    "left casts long warm sun patches and soft window-frame shadows across the floor. Sparse furniture "
    "only: a low cream boucle sofa on the right standing on slim visible legs, a small round travertine "
    "side table, a tall olive tree in a matte ceramic pot near the window, a sheer linen curtain. "
    "Plenty of open floor in the foreground and centre. Plain warm lime-plaster walls, slim white "
    "skirting board. No rug, no people, no text, no logos. Medium-format camera, 35mm lens, f/8, "
    "editorial interior magazine photography, subtle natural grain, perfectly level verticals."
)

EDIT_PROMPT = (
    "Edit this photograph. Replace ONLY the visible floor surface with: {floor}. "
    "Keep everything else pixel-identical to the input: same camera, framing, walls, skirting board, "
    "window, curtain, plant, pot, sofa, side table and lighting direction. The new floor must keep exactly "
    "the same perspective, vanishing point and boundary with the walls, skirting and furniture legs. "
    "It must receive the same warm sun patches, window shadows, soft contact shadows under the furniture "
    "and subtle reflections, rendered physically correctly for the new wood tone and finish. "
    "Do not move, resize, recolour or restyle anything that is not the floor."
)

MASK_PROMPT = (
    "Generate a flat-colour segmentation map aligned 1:1 with every pixel of this image. "
    "Paint every visible pixel of the wooden floor surface in pure solid red #FF0000 — including sunlit "
    "and shadowed floor, and floor visible between and beneath furniture legs. "
    "Paint the skirting boards in pure solid green #00FF00. "
    "Paint everything else (walls, window, curtain, ceiling, sofa, sofa legs, side table, plant, pot) in "
    "pure solid black #000000. No gradients, no borders, no outlines, no shading, no original textures, "
    "just crisp solid flat colours."
)

DEPTH_PROMPT = (
    "Generate a monocular depth map aligned 1:1 with every pixel of this image, rendered as a smooth "
    "grayscale image using inverse-depth (disparity) encoding: the nearest surfaces are pure white and "
    "the farthest surfaces are pure black, with smooth continuous gradients along the floor plane. "
    "Strip away all colour, texture, lighting and shadows; encode geometry only. No text, no legend."
)


def call(prompt, image_path=None, out=None, aspect="16:9", thinking="high", retries=3):
    out = RAW / out
    if out.exists() and not FORCE:
        print(f"  = {out.name} zaten var, atlanıyor")
        return out
    out.parent.mkdir(parents=True, exist_ok=True)
    inp = [{"type": "text", "text": prompt}]
    paths = image_path if isinstance(image_path, (list, tuple)) else [image_path] if image_path else []
    for p in paths:
        b = Path(p).read_bytes()
        inp.append({
            "type": "image",
            "data": base64.b64encode(b).decode(),
            "mime_type": "image/png" if b[:4] == b"\x89PNG" else "image/jpeg",
        })
    for attempt in range(1, retries + 1):
        t0 = time.time()
        try:
            it = client.interactions.create(
                model=MODEL,
                input=inp,
                response_format={
                    "type": "image",
                    "image_size": SIZE,
                    "aspect_ratio": aspect,
                    "mime_type": "image/png",
                },
                generation_config={"thinking_level": thinking},
            )
            img = getattr(it, "output_image", None)
            if img is None or not getattr(img, "data", None):
                raise RuntimeError(f"görsel dönmedi: {str(it)[:400]}")
            out.write_bytes(base64.b64decode(img.data))
            print(f"  + {out.name} ({time.time() - t0:.0f} sn)")
            return out
        except Exception as e:  # noqa: BLE001
            print(f"  ! {out.name} deneme {attempt}/{retries}: {e}")
            if attempt == retries:
                raise
            time.sleep(4 * attempt)


def room():
    print("Oda sahnesi üretiliyor…")
    call(ROOM_PROMPT, out="room.png")


def variants():
    base = RAW / "room.png"
    jobs = [f for f in CFG["floors"] if f["prompt"]]
    print(f"{len(jobs)} parke varyantı üretiliyor…")
    with ThreadPoolExecutor(max_workers=len(jobs)) as ex:
        list(ex.map(lambda f: call(EDIT_PROMPT.format(floor=f["prompt"]), base, f"floor_{f['id']}.png"), jobs))


def maps():
    base = RAW / "room.png"
    print("Maske ve derinlik üretiliyor…")
    with ThreadPoolExecutor(max_workers=2) as ex:
        a = ex.submit(call, MASK_PROMPT, base, "mask.png")
        b = ex.submit(call, DEPTH_PROMPT, base, "depth.png")
        a.result(), b.result()


if __name__ == "__main__":
    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("GEMINI_API_KEY bulunamadı: proje kökündeki .env dosyasına ekleyin.")
    cmd = next((a for a in sys.argv[1:] if not a.startswith("--")), "all")
    if cmd in ("room", "all"):
        room()
    if cmd in ("variants", "all"):
        variants()
    if cmd in ("maps", "all"):
        maps()
