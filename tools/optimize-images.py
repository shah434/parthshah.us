#!/usr/bin/env python3
"""Turn a photo into small, fast web images (AVIF + WebP + JPEG, two sizes each).

Usage (from the site folder):
    python3 tools/optimize-images.py PATH/TO/photo.jpg hero      -> images/me-480.*, images/me-800.*
    python3 tools/optimize-images.py PATH/TO/shot.png  app app1  -> images/app1-640.*, images/app1-1200.*
    python3 tools/optimize-images.py PATH/TO/pic.jpg   ofs hike  -> images/hike-400.*, images/hike-800.*

It fixes phone rotation, crops to the right shape from the centre, strips metadata
(including GPS location), and prints the HTML to paste into index.html.
Needs Pillow:  python3 -m pip install --user pillow
"""
import sys, os
from PIL import Image, ImageOps

PRESETS = {  # kind: (aspect w/h, widths, default name, sizes attribute)
    'hero': (4 / 5, (480, 800), 'me', '(max-width: 639px) 13.5rem, (max-width: 939px) 17rem, 24rem'),
    'app':  (16 / 10, (640, 1200), 'app', '(max-width: 639px) 100vw, 24rem'),
    'ofs':  (4 / 5, (400, 800), 'photo', '(max-width: 639px) 100vw, 24rem'),
}

def crop(img, aspect):
    w, h = img.size
    if w / h > aspect:
        nw = round(h * aspect); x = (w - nw) // 2
        return img.crop((x, 0, x + nw, h))
    nh = round(w / aspect); y = (h - nh) // 2
    return img.crop((0, y, w, y + nh))

def main():
    if len(sys.argv) < 3 or sys.argv[2] not in PRESETS:
        print(__doc__); sys.exit(1)
    src, kind = sys.argv[1], sys.argv[2]
    aspect, widths, name, sizes = PRESETS[kind]
    name = sys.argv[3] if len(sys.argv) > 3 else name
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
    os.makedirs(out, exist_ok=True)
    img = crop(ImageOps.exif_transpose(Image.open(src)).convert('RGB'), aspect)
    for w in widths:
        h = round(w / aspect)
        r = img.resize((w, h), Image.LANCZOS)
        base = os.path.join(out, '%s-%d' % (name, w))
        r.save(base + '.avif', quality=55)
        r.save(base + '.webp', quality=78, method=6)
        r.save(base + '.jpg', quality=80, optimize=True, progressive=True)
        print('  %s-%d: avif %d KB, webp %d KB, jpg %d KB' % (name, w, *(os.path.getsize(base + e) // 1024 for e in ('.avif', '.webp', '.jpg'))))
    lo, hi = widths; H = round(hi / aspect)
    set_ = lambda ext: 'images/%s-%d.%s %dw, images/%s-%d.%s %dw' % (name, lo, ext, lo, name, hi, ext, hi)
    if kind == 'hero':
        attrs = 'alt="Parth Shah" fetchpriority="high" decoding="async"'
    elif kind == 'app':
        attrs = 'alt="" loading="lazy" decoding="async"'
    else:
        attrs = 'class="ofs-img" alt="[Describe the photo]" loading="lazy" decoding="async"'
    print('\nPaste this into index.html (see the comment where it goes):\n')
    print('<picture>\n  <source type="image/avif" srcset="%s" sizes="%s">\n  <source type="image/webp" srcset="%s" sizes="%s">\n'
          '  <img src="images/%s-%d.jpg" srcset="%s" sizes="%s" width="%d" height="%d" %s>\n</picture>'
          % (set_('avif'), sizes, set_('webp'), sizes, name, hi, set_('jpg'), sizes, hi, H, attrs))

if __name__ == '__main__':
    main()
