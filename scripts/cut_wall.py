# Usage: python scripts/cut_wall.py public/films/wall.jpg public/films preview.jpg
# Bay pixel sizes and frame positions are mirrored in app/films/wall.ts; update both together.
# Cuts public/films/wall.jpg into one "bay" per frame, plus long stretches of blank wall to hang between them.
# Blank wall = the bay's own edge colour carried sideways (smoothed, so no streaks) + the photo's real grain on top.
import sys
from PIL import Image, ImageOps, ImageFilter, ImageChops
src, out, preview = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert("RGB"); W, H = im.size
P = lambda p: round(W * p / 100)
BAYS = [(3, 29), (34, 69.5), (69.5, 97)]   # edges sit on plain wall, inside the photo's darker corners
DIV12 = (29, 34)                             # divider between the grey and orange cove panels
GAP = 4000                                   # px at 1600 tall; shown cropped to the middle until it opens up

# grain: high-pass of a plain patch of wall, tiled with mirroring
patch = im.crop((P(35), 0, P(38), H))
hp = ImageChops.subtract(patch, patch.filter(ImageFilter.GaussianBlur(6)), 1, 128)
def grain(width):
    g = Image.new("RGB", (width, H)); x = 0; seq = [hp, ImageOps.mirror(hp)]; i = 0
    while x < width: g.paste(seq[i % 2], (x, 0)); x += hp.size[0]; i += 1
    return g

def column(xp):
    # one smooth column of the photo at xp (%): averaged a few px wide, blurred vertically to drop noise
    x = P(xp); c = im.crop((max(0, x - 4), 0, min(W, x + 4), H)).resize((1, H), Image.BOX)
    return c.filter(ImageFilter.GaussianBlur(2))

def run(col_a, col_b, width):
    # wall that starts as col_a and ends as col_b
    a = col_a.resize((width, H)); b = col_b.resize((width, H))
    mask = Image.linear_gradient("L").rotate(90, expand=True).resize((width, H))
    base = Image.composite(b, a, mask)
    return ImageChops.add(base, grain(width), 1, -128)

def gap(prev_end, next_start, divider=None):
    if not divider: return run(column(prev_end - .2), column(next_start + .2), GAP)
    d = im.crop((P(divider[0]), 0, P(divider[1]), H)); side = (GAP - d.size[0]) // 2
    g = Image.new("RGB", (GAP, H))
    g.paste(run(column(prev_end - .2), column(divider[0] + .2), side), (0, 0))
    g.paste(d, (side, 0))
    g.paste(run(column(divider[1] - .2), column(next_start + .2), GAP - side - d.size[0]), (side + d.size[0], 0))
    return g

for i, (a, b) in enumerate(BAYS, 1):
    im.crop((P(a), 0, P(b), H)).save(f"{out}/bay-{i}.jpg", quality=86)
gap(BAYS[0][1], BAYS[1][0], DIV12).save(f"{out}/gap-1.jpg", quality=86)
gap(BAYS[1][1], BAYS[2][0]).save(f"{out}/gap-2.jpg", quality=86)
gap(BAYS[2][1], BAYS[0][0]).save(f"{out}/gap-3.jpg", quality=86)
c0 = column(BAYS[0][0] + .2); run(c0, c0, GAP).save(f"{out}/wall-start.jpg", quality=86)
c1 = column(BAYS[2][1] - .2); run(c1, c1, GAP).save(f"{out}/wall-end.jpg", quality=86)

names = ["wall-start"] + sum([[f"bay-{k % 3 + 1}", f"gap-{k % 3 + 1}"] for k in range(4)], [])
names[-1] = "wall-end"
parts = [Image.open(f"{out}/{n}.jpg") for n in names]
tw = sum(p.size[0] for p in parts); pv = Image.new("RGB", (tw, H)); x = 0
for p in parts: pv.paste(p, (x, 0)); x += p.size[0]
pv.resize((tw // 6, H // 6)).save(preview)
# a full-size close look at one join
pv.crop((1800 + 696 - 500, 0, 1800 + 696 + 700, H)).resize((600, 800)).save(preview.replace(".jpg", "-zoom.jpg"))

# "feet": the plain wall continuing below each piece, so a zoomed-out shot on a tall phone screen never runs out
# of wall. Built from each piece's bottom rows (smoothed sideways) with the photo's grain on top.
FOOT_H = 1200
for n in ["bay-1", "bay-2", "bay-3", "gap-1", "gap-2", "gap-3", "wall-start", "wall-end"]:
    piece = Image.open(f"{out}/{n}.jpg"); w = piece.size[0]
    row = piece.crop((0, H - 24, w, H)).resize((w, 1), Image.BOX).filter(ImageFilter.GaussianBlur(4))
    base = row.resize((w, FOOT_H))
    band = grain(w).crop((0, 800, w, 1400))  # plain wall only, no ceiling edges
    tex = Image.new("RGB", (w, FOOT_H)); y = 0; k = 0
    while y < FOOT_H:
        tex.paste(band if k % 2 == 0 else ImageOps.flip(band), (0, y)); y += band.size[1]; k += 1
    ImageChops.add(base, tex, 1, -128).save(f"{out}/{n}-foot.jpg", quality=84)
