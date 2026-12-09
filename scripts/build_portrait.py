#!/usr/bin/env python3
"""
Builds the hero character layers from the original artwork.

    python3 scripts/build_portrait.py            # needs: pip install pillow numpy

Input : art/character-bust.webp  (transparent cut-out of the character)
Output: public/character/head.webp   helmet + headphones, LED eyes removed
        public/character/body.webp   jacket, collar, neck (hole behind the helmet filled)
        public/character/eyes.webp   both original LED eyes side by side (texture atlas)
        src/features/hero/config/portrait.ts   pixel geometry used by PortraitRobot

The head is split off so it can turn toward the cursor in 3D; the eyes are
split off so they can blink. If you replace the artwork, update the outline
points below (source-image pixels) and re-run.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art" / "character-bust.webp"
OUT = ROOT / "public" / "character"
CFG = ROOT / "src" / "features" / "hero" / "config" / "portrait.ts"

# Outline separating the helmet (+ headphones) from the collar and neck.
# Above the collar everything opaque inside this polygon belongs to the head.
HEAD_OUTLINE = [
    (600, 80), (1300, 80), (1300, 645), (1186, 648), (1172, 700), (1150, 750),
    (1110, 800), (1058, 850), (1000, 879), (952, 889), (900, 879), (845, 850),
    (790, 800), (748, 750), (725, 700), (713, 648), (600, 645),
]
# Helmet shell as an ellipse (for the 3D depth): centre and semi-axes, px.
HELMET = dict(cx=952, cy=504, rx=243, ry=385)
# Below this line (and within NECK_HALF_W of the helmet centre) the hole left
# behind the helmet is neck, not background.
NECK_TOP = 660
NECK_HALF_W = 200
# Anything right of this is not part of the character (stray marks in the art).
CLEAR_RIGHT_OF = 1720
NECK_COLOR = (6, 8, 7)
EYE_PAD = 30  # px of glow kept around each eye (top, bottom, inner side)
EYE_PAD_OUTER = 14  # outer side: stops short of the visor's reflection streaks
EYE_FEATHER = 10  # px over which the eye texture fades out at its edges


def inpaint(rgb, mask, iters=600):
    """Fill `mask` pixels by diffusing the surrounding colours inward."""
    out = rgb.copy()
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min() - 1, ys.max() + 2, xs.min() - 1, xs.max() + 2
    win = out[y0:y1, x0:x1]
    m = mask[y0:y1, x0:x1]
    win[m] = win[~m].mean(axis=0)
    for _ in range(iters):
        avg = (np.roll(win, 1, 0) + np.roll(win, -1, 0) + np.roll(win, 1, 1) + np.roll(win, -1, 1)) / 4
        win[m] = avg[m]
    return out


def lime_mask(rgb, alpha):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (g > 170) & (r > 110) & (b < 130) & (g > r) & (alpha > 200)


def main():
    im = Image.open(SRC).convert("RGBA")
    W, H = im.size
    px = np.array(im)
    px[:, CLEAR_RIGHT_OF:, 3] = 0
    rgb, alpha = px[..., :3], px[..., 3]

    # ---- head mask (feathered polygon) ------------------------------------
    poly = Image.new("L", (W, H), 0)
    ImageDraw.Draw(poly).polygon(HEAD_OUTLINE, fill=255)
    poly = poly.filter(ImageFilter.GaussianBlur(1.2))
    head_m = np.array(poly).astype(np.float32) / 255

    # ---- eye boxes ---------------------------------------------------------
    # Lit LED pixels, one cluster per side of the helmet centre. Each eye's box
    # gets a small margin on its outer side (the visor reflections sit close)
    # and a generous one elsewhere to catch the glow.
    lime = lime_mask(rgb, alpha)
    lime[: HELMET["cy"] - 200] = False
    lime[HELMET["cy"] + 160 :] = False
    eyes, lit_abs = [], []
    for side, (lo, hi) in ((-1, (0, HELMET["cx"])), (1, (HELMET["cx"], W))):
        m = np.zeros_like(lime)
        m[:, lo:hi] = lime[:, lo:hi]
        ys, xs = np.nonzero(m)
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        x0 -= EYE_PAD_OUTER if side < 0 else EYE_PAD
        x1 += EYE_PAD_OUTER if side > 0 else EYE_PAD
        eyes.append([x0, int(ys.min()) - EYE_PAD, x1, int(ys.max()) + 1 + EYE_PAD])
        lit_abs.append((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    # same size for both so they share one atlas cell size (grow the inner side)
    ew = max(e[2] - e[0] for e in eyes)
    eh = max(e[3] - e[1] for e in eyes)
    eyes[0][2] = eyes[0][0] + ew
    eyes[1][0] = eyes[1][2] - ew
    for e in eyes:
        e[3] = e[1] + eh
    eyes = [tuple(e) for e in eyes]
    lit = [(l[0] - e[0], l[1] - e[1], l[2] - e[0], l[3] - e[1]) for l, e in zip(lit_abs, eyes)]

    # ---- eye atlas: original pixels, edges feathered to black -------------
    # (black adds nothing under additive blending, so only the light shows)
    fx = np.minimum(np.arange(ew), np.arange(ew)[::-1]) / EYE_FEATHER
    fy = np.minimum(np.arange(eh), np.arange(eh)[::-1]) / EYE_FEATHER
    window = np.clip(np.minimum(fy[:, None], fx[None, :]), 0, 1)[..., None]
    atlas = np.zeros((eh, ew * 2, 3), np.float32)
    for i, (x0, y0, x1, y1) in enumerate(eyes):
        atlas[:, i * ew : (i + 1) * ew] = rgb[y0:y1, x0:x1] * window
    Image.fromarray(atlas.astype(np.uint8)).save(OUT / "eyes.webp", quality=92)

    # ---- head layer: repaint the visor where the lit eyes were -----------
    head = px.copy().astype(np.float32)
    hole = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in eyes:
        hole[y0:y1, x0:x1] = True
    filled = inpaint(head[..., :3], hole)
    soft = Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
    w = (np.array(soft).astype(np.float32) / 255)[..., None]
    head[..., :3] = head[..., :3] * (1 - w) + filled * w
    # remove the leftover green glow on the (neutral black) visor around the eyes
    vx0, vy0 = eyes[0][0], min(e[1] for e in eyes) - 50
    vx1, vy1 = eyes[1][2], max(e[3] for e in eyes) + 40
    v = head[vy0:vy1, vx0:vx1, :3]
    v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]) + 2)
    head[..., 3] = alpha * head_m
    hy0, hy1 = HEAD_OUTLINE[0][1], max(p[1] for p in HEAD_OUTLINE) + 4
    hx0, hx1 = HEAD_OUTLINE[0][0], HEAD_OUTLINE[1][0]
    head_img = Image.fromarray(head.clip(0, 255).astype(np.uint8)).crop((hx0, hy0, hx1, hy1))
    head_img.save(OUT / "head.webp", quality=92)

    # ---- body layer: cut the head out, fill the neck behind the chin ------
    body = px.copy().astype(np.float32)
    body[..., 3] = alpha * (1 - head_m)
    hole = ((head_m > 0.01) & (np.arange(H)[:, None] >= NECK_TOP)
            & (np.abs(np.arange(W)[None, :] - HELMET["cx"]) < NECK_HALF_W))
    body[hole, :3] = NECK_COLOR
    body[hole, 3] = 255
    Image.fromarray(body.clip(0, 255).astype(np.uint8)).save(OUT / "body.webp", quality=90)

    # ---- geometry for the renderer ----------------------------------------
    CFG.write_text(f"""/**
 * Pixel geometry of the character artwork (source-image pixels).
 * GENERATED by scripts/build_portrait.py; edit the script, not this file.
 */
export const PORTRAIT = {{
  image: {{ width: {W}, height: {H} }},
  body: {{ src: '/character/body.webp' }},
  head: {{ src: '/character/head.webp', x: {hx0}, y: {hy0}, width: {hx1 - hx0}, height: {hy1 - hy0} }},
  helmet: {{ cx: {HELMET['cx']}, cy: {HELMET['cy']}, rx: {HELMET['rx']}, ry: {HELMET['ry']} }},
  eyes: {{
    src: '/character/eyes.webp',
    width: {ew},
    height: {eh},
    /** Top-left of each eye's atlas cell in the source image, and the lit LED area inside the cell. */
    boxes: [
      {{ x: {eyes[0][0]}, y: {eyes[0][1]}, lit: {{ x0: {lit[0][0]}, y0: {lit[0][1]}, x1: {lit[0][2]}, y1: {lit[0][3]} }} }},
      {{ x: {eyes[1][0]}, y: {eyes[1][1]}, lit: {{ x0: {lit[1][0]}, y0: {lit[1][1]}, x1: {lit[1][2]}, y1: {lit[1][3]} }} }},
    ],
  }},
}} as const;
""")
    print("eyes", eyes, "head crop", (hx0, hy0, hx1, hy1))


if __name__ == "__main__":
    main()
