"""Bitirme geçişi: render.py'nin döşediği görüntüyü Nano Banana'ya "gerçek fotoğraf gibi bitir" diye verir.
Desen (tahta yerleri, derzler, damar, renk) aynen kalmalı; yalnız temas gölgesi, yansıma ve ince doku eklenir.

Kullanım (proje kökünden): .venv/bin/python pipeline/finish.py gunduz_lake-beyaz_agt-liva [...]
Çıktı: raw/v2/finish/<ad>.png
"""
import os
import sys

os.environ.setdefault("NB_SIZE", "4K")
import gen  # noqa: E402

FINISH_PROMPT = (
    "This interior photograph's floor and skirting boards were digitally composited onto the room. "
    "Re-render it as one coherent, real photograph taken with a medium-format camera.\n"
    "THE FLOOR DECOR IS FINAL AND MUST BE KEPT EXACTLY: every plank's position and width, every joint and groove line, "
    "every grain line, knot and colour variation, and the overall colour and tone of the wood stay identical, "
    "pixel-aligned with the input. Do not redesign, recolour, re-grain, rotate or re-space the planks. "
    "The skirting boards keep their exact colour, height and decor.\n"
    "ADD only what a real camera would capture: a crisp dark contact shadow line and soft ambient occlusion where "
    "the skirting sits on the floor (no gap, no light line between them), soft contact shadows under the sofa and "
    "the side table legs and the plant pot, a subtle physically correct soft reflection of the bright window and "
    "the sofa in the laminate's satin surface, fine surface micro-texture and embossed pores that catch the light "
    "in the foreground, natural depth of field falloff in the far distance, and consistent exposure.\n"
    "Keep the camera, framing, walls, window, curtains, plant, sofa, side table and the direction, colour and "
    "softness of the existing light unchanged. No new objects, no rugs, no text."
)

if __name__ == "__main__":
    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("GEMINI_API_KEY bulunamadı.")
    from concurrent.futures import ThreadPoolExecutor
    names = [a for a in sys.argv[1:] if not a.startswith("--")]
    if names == ["all"]:
        names = sorted(p.stem for p in (gen.RAW / "v2" / "render").glob("*.png"))
        names = [n for n in names if not (gen.RAW / "v2" / "finish" / f"{n}.png").exists()]  # bitenleri atla
    print(len(names), "kare gönderiliyor", flush=True)
    jobs = [(FINISH_PROMPT, gen.RAW / "v2" / "render" / f"{n}.png", f"v2/finish/{n}.png") for n in names]
    with ThreadPoolExecutor(max_workers=max(1, min(6, len(jobs)))) as ex:
        list(ex.map(lambda j: gen.call(*j), jobs))
