"""Build the site icon set from the site's own Bricolage Grotesque font.

Usage: python make_icon.py <site_dir> <out_dir> [preview]
Writes favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png.
"""
import io, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont, OverlapMode
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image, ImageDraw, ImageFont

site, out = sys.argv[1], sys.argv[2]
VARIANTS = {
    # name: (tile, letters)
    "dark": ("#000000", "#fb8989"),
    "peach": ("#fb8989", "#000000"),
}
variant = sys.argv[3] if len(sys.argv) > 3 else "peach"
TILE, INK = VARIANTS[variant]
TEXT = "PS"
WGHT = 560

font = TTFont(f"{site}/fonts/bricolage-latin.woff2")
axes = {a.axisTag: a for a in font["fvar"].axes}
loc = {"wght": WGHT}
if "opsz" in axes:
    loc["opsz"] = min(72, axes["opsz"].maxValue)
if "wdth" in axes:
    loc["wdth"] = 100
font = instantiateVariableFont(font, loc, overlap=OverlapMode.REMOVE)
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm

# Lay out glyphs with slight negative tracking.
names = [cmap[ord(c)] for c in TEXT]
track = -0.02 * upm
x = 0
placed = []
for n in names:
    placed.append((n, x))
    x += gs[n].width + track
# Ink bounds of the whole word.
bp = BoundsPen(gs)
for n, dx in placed:
    tp = TransformPen(bp, (1, 0, 0, 1, dx, 0))
    gs[n].draw(tp)
xmin, ymin, xmax, ymax = bp.bounds

# Fit into a 64x64 tile: letters ~62% of tile width, optically centred.
SIZE, PAD_W = 64, 0.62
scale = SIZE * PAD_W / (xmax - xmin)
w, h = (xmax - xmin) * scale, (ymax - ymin) * scale
ox = (SIZE - w) / 2 - xmin * scale
oy = (SIZE + h) / 2 + ymin * scale  # baseline position (y flipped)

pen = SVGPathPen(gs)
for n, dx in placed:
    tp = TransformPen(pen, (scale, 0, 0, -scale, ox + dx * scale, oy))
    gs[n].draw(tp)
path = pen.getCommands()

svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    f'<rect width="64" height="64" rx="14" fill="{TILE}"/>'
    f'<path fill="{INK}" d="{path}"/></svg>\n'
)
open(f"{out}/favicon.svg", "w").write(svg)

# Raster versions: render the same font with Pillow at high res, then downsample.
ttf = io.BytesIO()
font.flavor = None
font.save(ttf)


def render(px, radius_ratio=14 / 64, full_bleed=False):
    big = px * 4
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if full_bleed:  # iOS masks the corners itself
        d.rectangle([0, 0, big, big], fill=TILE)
    else:
        d.rounded_rectangle([0, 0, big - 1, big - 1], radius=big * radius_ratio, fill=TILE)
    k = big / SIZE
    # Re-draw the exact same outlines as polygons via the SVG path, using a recording pen.
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.pens.basePen import BasePen

    class PolyPen(BasePen):
        def __init__(self, glyphSet):
            super().__init__(glyphSet)
            self.polys, self.cur = [], []
        def _moveTo(self, p):
            self.cur = [p]
        def _lineTo(self, p):
            self.cur.append(p)
        def _curveToOne(self, p1, p2, p3):
            p0 = self.cur[-1]
            for i in range(1, 17):
                t = i / 16
                mt = 1 - t
                self.cur.append((
                    mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0],
                    mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1],
                ))
        def _qCurveToOne(self, p1, p2):
            p0 = self.cur[-1]
            for i in range(1, 17):
                t = i / 16
                mt = 1 - t
                self.cur.append((
                    mt**2 * p0[0] + 2 * mt * t * p1[0] + t**2 * p2[0],
                    mt**2 * p0[1] + 2 * mt * t * p1[1] + t**2 * p2[1],
                ))
        def _closePath(self):
            if self.cur:
                self.polys.append(self.cur)
            self.cur = []
        _endPath = _closePath

    pp = PolyPen(gs)
    for n, dx in placed:
        tp = TransformPen(pp, (scale * k, 0, 0, -scale * k, (ox + dx * scale) * k, oy * k))
        gs[n].draw(tp)
    # Even-odd fill via XOR of each contour mask handles counters (holes) correctly.
    mask = Image.new("1", (big, big), 0)
    for poly in pp.polys:
        m = Image.new("1", (big, big), 0)
        ImageDraw.Draw(m).polygon(poly, fill=1)
        from PIL import ImageChops
        mask = ImageChops.logical_xor(mask, m)
    ink = Image.new("RGBA", (big, big), INK)
    img.paste(ink, (0, 0), mask.convert("L"))
    return img.resize((px, px), Image.LANCZOS)


render(180, full_bleed=True).convert("RGB").save(f"{out}/apple-touch-icon.png", optimize=True)
render(192).save(f"{out}/icon-192.png", optimize=True)
render(512).save(f"{out}/icon-512.png", optimize=True)
ico = render(256)
ico.save(f"{out}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("wrote icons:", variant, "scale", round(scale, 4))
