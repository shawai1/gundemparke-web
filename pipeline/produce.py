"""Katalogdaki gerçek ürünlerle hero görsellerini üretir (Nano Banana 3, 4K).

Her parke çağrısına iki görsel gider: oda fotoğrafı + üreticinin resmi dekor taraması (raw/textures/).
Prompt'a derz yapısı, tahta ölçüsü ve desen yazılır.

Kullanım (proje kökünden):
  .venv/bin/python pipeline/produce.py base                 # 4K gündüz odası (lake beyaz süpürgelik)
  .venv/bin/python pipeline/produce.py aksam                # aynı odanın akşamüstü hali
  .venv/bin/python pipeline/produce.py floor ID [ID…] [--light gunduz|aksam|all]
  .venv/bin/python pipeline/produce.py all                  # her şey

Çıktılar raw/v2/ altına yazılır; var olan dosya atlanır (--force ile yeniden üretir).
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

os.environ.setdefault("NB_SIZE", "4K")
import gen  # noqa: E402  (call, istemci ve .env yüklemesi)

ROOT = gen.ROOT
RAW = gen.RAW
V2 = "v2"
TEX = RAW / "textures"
CAT = json.loads((ROOT / "pipeline" / "catalog.json").read_text())
FLOORS = {f["id"]: f for f in CAT["floors"]}
LIGHTS = [l["id"] for l in CAT["lights"]]

BASE_PROMPT = (
    "Re-render this exact photograph as a 4K master: identical camera, framing, perspective, room, furniture, "
    "plant, curtain, window and daylight. Do not move, add or remove anything. Increase real optical detail "
    "everywhere: crisp wood grain and pores on the floor, boucle loops on the sofa, travertine pores, plaster "
    "texture, linen weave. "
    "ONE change only: replace the skirting boards with a solid, substantial 10 cm tall white lacquered MDF skirting "
    "(lake beyaz süpürgelik) on every visible wall: flat face with a softly rounded top edge, satin white paint, "
    "seated tight on the floor and flush to the wall, clean mitred corner, a fine shadow line where it meets the wall, "
    "consistent height in correct perspective along the whole wall. It must read as a real, solid, well-installed "
    "skirting, never thin or flimsy."
)

AKSAM_PROMPT = (
    "Edit this photograph into the same room at late afternoon, about one hour before sunset. Keep the camera, "
    "framing, every object, the floor and the skirting pixel-aligned and unchanged in shape and material. "
    "Change only the light: low, warm golden sun (around 3200 K) enters through the same left window at a low angle, "
    "throwing long, raking, warm sun patches and long window-frame shadows across the floor and up the wall; "
    "the rest of the room falls into soft, cool-neutral ambient shade with gentle falloff, cosy and calm. "
    "Wood grain must stay crisp and visible in both sunlit and shaded areas. No lamps, no new objects, no people."
)

EDGE = {
    "Derzsiz": (
        "EDGE: square-edged planks with NO bevel. Neighbouring planks meet in a flush, nearly invisible hairline joint. "
        "There must be NO V-groove and NO dark lines between planks; plank boundaries are perceived only through the "
        "change of grain and tone from one plank to the next, exactly like the scan."
    ),
    "Derzli": (
        "EDGE: 4-sided V-groove bevel on every plank. A clearly visible, crisp, darker groove about 2–3 mm wide separates "
        "every plank along both long sides and at every short end joint, and the bevel edges catch the light; the "
        "grooves are obvious even in the far part of the room."
    ),
}

FLOOR_PROMPT = (
    "You are given two images. IMAGE 1 is the manufacturer's official decor scan of the laminate floor "
    "{brand} {series} \"{name}\"{code}. IMAGE 2 is a photograph of a room.\n"
    "Edit IMAGE 2: tear out its floor completely and install this exact product instead. Nothing of the old floor may "
    "survive: not its colour, not its grain lines, not its knots, not its plank joints or plank widths. The new floor's "
    "grain, knots and colour come ONLY from IMAGE 1.\n"
    "DECOR: reproduce IMAGE 1 faithfully — the same colour and tone, the same grain figure, knots and character marks, "
    "and the same plank-to-plank colour variation. Do not invent a different wood, do not warm, cool, brighten or "
    "desaturate it; the scan is the colour reference. {orient}\n"
    "{layout}\n"
    "{edge}\n"
    "SURFACE: {surface}, with fine embossed wood pores visible in the foreground and razor-sharp grain at 4K.\n"
    "SKIRTING: replace the white skirting with a solid 6 cm classic laminate skirting wrapped in exactly the same decor "
    "as the floor, with a straight top edge and slight rounded profile, seated tight on the floor and flush to the "
    "wall, clean mitred corners, consistent height in perspective. Where the old taller white skirting was, show the same "
    "plaster wall continuing down to the new skirting.\n"
    "KEEP everything else pixel-identical to IMAGE 2: camera, framing, walls, window, curtain, plant, pot, sofa, side "
    "table, and the existing light. The new floor keeps exactly the same perspective, vanishing point and boundaries "
    "with walls and furniture legs, and receives the same sun patches, window shadows, soft contact shadows under the "
    "furniture and physically correct subtle reflections."
)


def layout(f):
    if f.get("pattern") == "herringbone":
        w, l = [s.strip() for s in f["plank"].replace("mm", "").split("×")]
        return (
            f"LAYOUT: classic herringbone (balıksırtı) — short planks {w} × {l} mm laid at 90° to each other, the "
            "herringbone spine running from the viewer straight toward the back wall in correct perspective, exactly "
            "like the scan's pattern."
        )
    w, l = [s.strip() for s in f["plank"].replace("mm", "").split("×")]
    return (
        f"LAYOUT: straight planks, each {w} mm wide and {l} mm long, running lengthwise from the viewer toward the back "
        "wall; end joints staggered irregularly with at least 30 cm offset between neighbouring rows. For scale: one "
        "plank is about twice as wide as the 10 cm skirting is tall."
    )


def tex_path(fid):
    for ext in (".png", ".jpg"):
        p = TEX / f"{fid}{ext}"
        if p.exists():
            return p
    return None


def orient(fid):
    from PIL import Image
    p = tex_path(fid)
    w, h = Image.open(p).size
    if w > h * 1.5:  # TerraClick taramaları yatay
        return "In the scan the planks run horizontally; in the room they must run from the viewer toward the back wall."
    return ""


def floor_prompt(f):
    code = f" ({f['code']})" if f.get("code") else ""
    return FLOOR_PROMPT.format(
        brand=f["brand"], series=f["series"], name=f["name"], code=code, orient=orient(f["id"]),
        layout=layout(f), edge=EDGE[f["derz"]],
        surface="register-embossed surface where the texture follows the printed grain"
        if f["series"] == "Effect Premium" else "matte natural wood-look laminate surface",
    )


def room_path(light):
    return RAW / V2 / f"room_{light}.png"


def base():
    print("4K gündüz odası…")
    gen.call(BASE_PROMPT, RAW / "room.png", f"{V2}/room_gunduz.png")


def aksam():
    print("Akşamüstü odası…")
    gen.call(AKSAM_PROMPT, room_path("gunduz"), f"{V2}/room_aksam.png")


def floors(ids, lights):
    jobs = []
    for fid in ids:
        f = FLOORS[fid]
        if not tex_path(fid):
            print(f"  ? {fid}: doku görseli yok, atlanıyor")
            continue
        for light in lights:
            if not room_path(light).exists():
                print(f"  ? {light} odası yok, önce üret")
                continue
            jobs.append((floor_prompt(f), [tex_path(fid), room_path(light)], f"{V2}/floor_{light}_{fid}.png"))
    print(f"{len(jobs)} parke görseli…")
    with ThreadPoolExecutor(max_workers=max(1, min(6, len(jobs)))) as ex:
        list(ex.map(lambda j: gen.call(*j), jobs))


if __name__ == "__main__":
    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("GEMINI_API_KEY bulunamadı.")
    argv = sys.argv[1:]
    light_arg = argv[argv.index("--light") + 1] if "--light" in argv else "all"
    args = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] != "--light")]
    lights = LIGHTS if light_arg == "all" else [light_arg]
    cmd = args[0] if args else "all"
    if cmd in ("base", "all"):
        base()
    if cmd in ("aksam", "all"):
        aksam()
    if cmd == "floor":
        floors(args[1:], lights)
    if cmd == "all":
        floors([f for f in FLOORS if tex_path(f)], LIGHTS)
    if cmd == "prompt":
        print(floor_prompt(FLOORS[args[1]]))
