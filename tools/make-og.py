"""Build og.jpg, the 1200x630 link-preview image (iMessage, Slack, LinkedIn...).

Needs Pillow and fontTools (with brotli), plus TTF copies of the site fonts:
    python tools/make-og.py <dir-with-satoshi.ttf-and-inter.ttf>
Convert them once with fontTools: TTFont('fonts/x.woff2') -> flavor=None -> save('x.ttf').
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTS = sys.argv[1].rstrip('/') + '/'
W, H = 1200, 630
BG = (8, 8, 8)
PEACH = (251, 137, 137)
PURPLE = (241, 163, 255)
WHITE = (255, 255, 255)
MUTED = (150, 150, 150)
LINE = (45, 45, 45)


def font(name, size, weight):
    f = ImageFont.truetype(FONTS + name, size)
    f.set_variation_by_axes([weight])
    return f


img = Image.new('RGB', (W, H), BG)

# Soft colour glows, echoing the site's hero
glow = Image.new('RGB', (W, H), (0, 0, 0))
g = ImageDraw.Draw(glow)
g.ellipse((760, -160, 1260, 340), fill=(110, 40, 40))
g.ellipse((880, 380, 1320, 820), fill=(70, 35, 95))
glow = glow.filter(ImageFilter.GaussianBlur(120))
img = Image.blend(img, glow, 0.6)
img = Image.eval(img, lambda v: v)  # keep RGB

d = ImageDraw.Draw(img)

# Headshot: rounded, slight tilt, thin border, soft shadow
photo = Image.open('images/me-800.jpg').convert('RGB')
pw, ph = 352, 440
photo = photo.resize((pw, ph), Image.LANCZOS)
mask = Image.new('L', (pw, ph), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), radius=34, fill=255)
card = Image.new('RGBA', (pw + 8, ph + 8), (0, 0, 0, 0))
ImageDraw.Draw(card).rounded_rectangle((0, 0, pw + 7, ph + 7), radius=38, fill=(255, 255, 255, 40))
card.paste(photo, (4, 4), mask)
card = card.rotate(-4, resample=Image.BICUBIC, expand=True)
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
cx, cy = 770, 80
sh = Image.new('L', card.size, 0)
sh.paste(card.split()[3])
shadow_layer = Image.new('RGBA', card.size, (0, 0, 0, 200))
shadow.paste(shadow_layer, (cx + 10, cy + 26), sh)
shadow = shadow.filter(ImageFilter.GaussianBlur(26))
img = Image.alpha_composite(img.convert('RGBA'), shadow)
img.alpha_composite(card, (cx, cy))
img = img.convert('RGB')
d = ImageDraw.Draw(img)

X = 84
# Kept to two big lines: link previews show this image only ~300px wide,
# so anything smaller (stats, captions) becomes unreadable.
name = font('satoshi.ttf', 132, 500)
d.text((X - 6, 315), 'Parth Shah', font=name, fill=WHITE, anchor='ls')
role = font('satoshi.ttf', 62, 500)
d.text((X - 2, 400), 'Builder and marketer', font=role, fill=PEACH, anchor='ls')
place = font('inter.ttf', 30, 500)
d.text((X, 560), 'New York', font=place, fill=MUTED, anchor='ls')

img.save('og.jpg', quality=88, optimize=True, progressive=True)
print('og.jpg', img.size)
