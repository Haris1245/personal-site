# Usage: python scripts/make_paper.py <crumpled.png> <fibre.jpg> public/essays
#   crumpled.png = "Crumpled Paper.png" from Wikimedia Commons (CC0), a real crumpled sheet
#   fibre.jpg    = public/essays/paper.jpg (fibre from a real old sheet)
# Makes the sheets the essays sit on: typing paper that has been handled. The creases are the real
# crumpled sheet's, kept faint; on top go a light falloff, a fold or two, slightly worn edges and
# on one sheet a dog-eared corner. Everything is subtle on purpose: real paper reads as flat at a glance.
import sys, random
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

crumpled_src, fibre_src, out = sys.argv[1], sys.argv[2], sys.argv[3]
CRUMPLE = np.asarray(Image.open(crumpled_src).convert("L")).astype(float)
FIBRE = Image.open(fibre_src).convert("L")
BASE = np.array([246, 241, 229], float)  # off-white typing paper


def creases(w, h, rng, strength):
    # high-pass of a random patch of the real crumpled sheet: keeps the creases, drops its own lighting
    H, W = CRUMPLE.shape
    cw, ch = int(W * rng.uniform(0.45, 0.7)), int(H * rng.uniform(0.45, 0.7))
    x, y = rng.randint(0, W - cw), rng.randint(0, H - ch)
    patch = Image.fromarray(CRUMPLE[y : y + ch, x : x + cw].astype("uint8")).resize((w, h), Image.LANCZOS)
    if rng.random() < 0.5:
        patch = patch.transpose(Image.FLIP_LEFT_RIGHT)
    hp = np.asarray(patch).astype(float) - np.asarray(patch.filter(ImageFilter.GaussianBlur(w / 18))).astype(float)
    return hp / (np.abs(hp).std() + 1e-6) * strength


def fibre(w, h):
    t = Image.new("L", (w, h))
    for yy in range(0, h, FIBRE.height):
        for xx in range(0, w, FIBRE.width):
            t.paste(FIBRE, (xx, yy))
    a = np.asarray(t).astype(float)
    return (a - a.mean()) * 0.6


def fold(shade, y, w, h, rng):
    # a fold line across the sheet: a bright ridge, a soft shadow just below, each panel tilted a little
    ys = np.arange(h)[:, None]
    d = ys - y + rng.uniform(-3, 3) * np.linspace(-1, 1, w)[None, :]
    shade += 9 * np.exp(-((d + 1.2) ** 2) / 1.2) - 13 * np.exp(-((d - 2.2) ** 2) / 5)
    shade += np.where(d > 0, rng.uniform(-4, 1), rng.uniform(-1, 3))
    return shade


def sheet(w, h, seed, folds=(), crease=1.4, dog_ear=False, tone=0.0):
    rng = random.Random(seed)
    shade = creases(w, h, rng, crease) + fibre(w, h)
    # light from the desk lamp, top left, falling away across the sheet
    yy, xx = np.mgrid[0:h, 0:w]
    shade += 7 - 16 * (xx / w * 0.45 + yy / h * 0.55) - tone
    for f in folds:
        shade = fold(shade, int(h * f), w, h, rng)
    # handled edges: a little grey and warmer within a few px of the border
    edge = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(float)
    wear = np.exp(-edge / 5) * 10
    rgb = BASE[None, None, :] + shade[..., None]
    rgb[..., 0] -= wear * 0.7
    rgb[..., 1] -= wear * 0.9
    rgb[..., 2] -= wear * 1.3
    img = Image.fromarray(rgb.clip(0, 255).astype("uint8")).convert("RGBA")

    # edges are never perfectly straight: wobble the outline by a pixel or so
    mask = Image.new("L", (w, h), 0)
    jit = lambda: rng.uniform(0.3, 1.6)
    n = 40
    pts = [(i * w / n, jit()) for i in range(n + 1)]
    pts += [(w - 1 - jit(), i * h / n) for i in range(n + 1)]
    pts += [(w - i * w / n, h - 1 - jit()) for i in range(n + 1)]
    pts += [(jit(), h - i * h / n) for i in range(n + 1)]
    ImageDraw.Draw(mask).polygon(pts, fill=255)

    if dog_ear:
        # bottom-right corner folded back over the sheet
        s = int(w * 0.11)
        cut = [(w, h - s), (w, h), (w - s, h)]
        ImageDraw.Draw(mask).polygon(cut, fill=0)
        flap = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        fd = ImageDraw.Draw(flap)
        fd.polygon([(w - s, h - s), (w, h - s), (w - s, h)], fill=(226, 219, 203, 255))  # back of the paper, in its own shadow
        shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).polygon([(w - s - 4, h - s - 2), (w, h - s + 2), (w - s + 2, h)], fill=(60, 45, 30, 70))
        img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(5)))
        img.alpha_composite(flap)

    img.putalpha(Image.fromarray(np.minimum(np.asarray(img.getchannel("A")), np.asarray(mask.filter(ImageFilter.GaussianBlur(0.6))))))
    return img


A4 = (700, 990)
jobs = {
    "sheet-1": dict(size=A4, seed=11, folds=(0.333, 0.666), crease=1.1),  # a letter that was posted: folded in three
    "sheet-2": dict(size=A4, seed=23, folds=(), dog_ear=True, crease=1.6, tone=3),
    "sheet-3": dict(size=A4, seed=37, folds=(0.5,), crease=1.0, tone=-2),
    "sheet-4": dict(size=A4, seed=41, folds=(), crease=2.0, tone=5),
    "card": dict(size=(840, 500), seed=5, folds=(), crease=0.9),
    "reading": dict(size=(1480, 2200), seed=7, folds=(0.333, 0.666), crease=0.8),
}
for name, j in jobs.items():
    w, h = j.pop("size")
    sheet(w, h, **j).save(f"{out}/{name}.webp", quality=88, method=6)
    print(name, w, h)
