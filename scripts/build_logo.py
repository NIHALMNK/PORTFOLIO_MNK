#!/usr/bin/env python3
"""
Cuts the MNK helmet logo out of its black background.

    python3 scripts/build_logo.py     # needs: pip install pillow numpy

Input : art/mnk-logo-source.webp (helmet on black)
Output: public/brand/mnk-logo.png (transparent, cropped) and src/app/icon.png (favicon)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art" / "mnk-logo-source.webp"
WORK = 500  # mask is computed at this size, then scaled up


def border_connected(dark: np.ndarray) -> np.ndarray:
    """Dark pixels reachable from the image border (the background)."""
    bg = np.zeros_like(dark)
    bg[0, :], bg[-1, :], bg[:, 0], bg[:, -1] = dark[0, :], dark[-1, :], dark[:, 0], dark[:, -1]
    while True:
        grown = bg.copy()
        grown[1:] |= bg[:-1]
        grown[:-1] |= bg[1:]
        grown[:, 1:] |= bg[:, :-1]
        grown[:, :-1] |= bg[:, 1:]
        grown &= dark
        if (grown == bg).all():
            return bg
        bg = grown


def main():
    im = Image.open(SRC).convert("RGB")
    small = np.array(im.resize((WORK, WORK), Image.LANCZOS)).astype(int)
    dark = small.max(axis=2) < 14
    bg = border_connected(dark)
    # The headphones contain pure-black pixels too; the outline is convex per
    # row, so fill each row between its outermost helmet pixels.
    solid = ~bg
    for y in range(WORK):
        xs = np.nonzero(solid[y])[0]
        if len(xs):
            solid[y, xs.min() : xs.max() + 1] = True
    bg = ~solid
    mask = Image.fromarray(((~bg) * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    # keep only the helmet (drops stray marks near the corners)
    m = np.array(mask) > 128
    cy, cx = np.array(m.shape) // 2
    ys, xs = np.nonzero(m)
    keep = (abs(xs - cx) < m.shape[1] * 0.42) & (abs(ys - cy) < m.shape[0] * 0.45)
    x0, x1, y0, y1 = xs[keep].min(), xs[keep].max() + 1, ys[keep].min(), ys[keep].max() + 1
    out = im.convert("RGBA")
    out.putalpha(mask)
    out = out.crop((x0 - 8, y0 - 8, x1 + 8, y1 + 8))

    h = 256
    logo = out.resize((round(out.width * h / out.height), h), Image.LANCZOS)
    logo.save(ROOT / "public" / "brand" / "mnk-logo.png", optimize=True)

    side = max(out.size)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(out, ((side - out.width) // 2, (side - out.height) // 2))
    sq.resize((128, 128), Image.LANCZOS).save(ROOT / "src" / "app" / "icon.png", optimize=True)
    print("logo", logo.size)


if __name__ == "__main__":
    main()
