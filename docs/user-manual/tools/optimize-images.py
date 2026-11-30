"""Shrinks the manual's screenshots (256-colour PNG) so the .docx stays small.

Run after capture.mjs:  python3 docs/user-manual/tools/optimize-images.py
Needs Pillow. Safe to run more than once.
"""
from pathlib import Path

from PIL import Image

IMAGES = Path(__file__).resolve().parent.parent / "images"

before = after = 0
for png in sorted(IMAGES.glob("*.png")):
    before += png.stat().st_size
    with Image.open(png) as im:
        if im.mode == "P":
            after += png.stat().st_size
            continue
        q = im.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(png, optimize=True)
    after += png.stat().st_size
print(f"{before / 1e6:.1f} MB -> {after / 1e6:.1f} MB")
