"""Build web copies of the Codex-generated menu photos for plan.html.

Source PNGs (large, not published) live in assets/img/menu-src/ locally.
Output: assets/img/menu/<name>-{640,1000,1536}.webp and assets/img/menu/full/<name>.jpg

    python assets/tools/build_menu_images.py [--sheet contact.jpg]
"""
import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "assets" / "img" / "menu-src"
OUT = ROOT / "assets" / "img" / "menu"
WIDTHS = (640, 1000, 1536)
RATIO = 3 / 2


def crop_3x2(im: Image.Image) -> Image.Image:
    w, h = im.size
    if abs(w / h - RATIO) < 0.01:
        return im
    if w / h > RATIO:
        nw = round(h * RATIO)
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = round(w / RATIO)
    y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet", help="also write a contact sheet to this path")
    args = ap.parse_args()
    (OUT / "full").mkdir(parents=True, exist_ok=True)
    thumbs = []
    for src in sorted(SRC.glob("*.png")):
        im = crop_3x2(Image.open(src).convert("RGB"))
        name = src.stem
        for w in WIDTHS:
            im.resize((w, round(w / RATIO)), Image.LANCZOS).save(OUT / f"{name}-{w}.webp", "WEBP", quality=80, method=6)
        full = im if im.width <= 1800 else im.resize((1800, 1200), Image.LANCZOS)
        full.save(OUT / "full" / f"{name}.jpg", "JPEG", quality=86, optimize=True, progressive=True)
        thumbs.append((name, im.resize((480, 320), Image.LANCZOS)))
        print(f"{name}: {im.size}")
    if args.sheet and thumbs:
        cols = 4
        rows = (len(thumbs) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * 480, rows * 320), "white")
        for i, (_, t) in enumerate(thumbs):
            sheet.paste(t, ((i % cols) * 480, (i // cols) * 320))
        sheet.save(args.sheet, quality=80)


if __name__ == "__main__":
    main()
