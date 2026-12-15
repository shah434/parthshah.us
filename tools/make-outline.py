#!/usr/bin/env python3
"""Prints a simple, smoothed outline of the contiguous US as one SVG path, plus the
% positions of the keynote cities, for the Stage map in index.html.

Run from the site folder:  python3 tools/make-outline.py
Paste the printed <path d="..."> into .stage-outline in index.html and the
percentages into the .p-* rules in styles.css. The outline is hand-made and coarse
on purpose: it should read as "the US" at a glance, like a sketch, not a GIS map.
"""
import math

LON0, LON1, LAT0, LAT1 = -125.5, -65.5, 24.0, 50.5
KX = math.cos(math.radians(39))
W, H = 1000.0, 1000.0 * (LAT1 - LAT0) / ((LON1 - LON0) * KX)

US = [
    # north border, west to east
    (-124.7, 48.4), (-123.0, 49.0), (-95.2, 49.0), (-95.0, 49.4), (-89.6, 48.0), (-84.8, 46.6),
    (-83.6, 46.1), (-82.5, 45.3), (-82.4, 43.0), (-83.1, 42.0), (-79.8, 42.3), (-79.0, 43.2),
    (-76.4, 43.6), (-75.2, 44.9), (-71.5, 45.0), (-70.2, 46.4), (-69.2, 47.4), (-67.8, 47.1), (-67.0, 44.8),
    # Atlantic coast, north to south
    (-70.2, 43.7), (-70.6, 42.6), (-70.0, 41.6), (-72.0, 41.0), (-74.0, 40.4), (-74.9, 38.9),
    (-75.2, 38.0), (-76.0, 37.0), (-75.5, 35.6), (-76.0, 35.0), (-78.0, 33.9), (-79.9, 32.7),
    (-81.2, 31.6), (-81.3, 30.4), (-80.6, 28.4), (-80.0, 26.7), (-80.4, 25.2),
    # Florida's Gulf side and the Gulf coast
    (-81.7, 25.9), (-82.6, 27.5), (-83.0, 29.0), (-84.3, 30.0), (-86.5, 30.4), (-88.0, 30.4),
    (-89.6, 30.2), (-89.4, 29.0), (-91.3, 29.3), (-93.8, 29.7), (-95.0, 29.3), (-97.4, 27.8), (-97.2, 25.9),
    # Mexico border, east to west
    (-99.5, 27.5), (-101.4, 29.8), (-103.1, 29.0), (-104.5, 29.6), (-106.5, 31.8), (-108.2, 31.3),
    (-111.1, 31.3), (-114.7, 32.7), (-117.1, 32.5),
    # Pacific coast, south to north
    (-118.4, 34.0), (-120.6, 34.6), (-122.4, 37.2), (-123.8, 39.0), (-124.4, 40.4), (-124.1, 43.0),
    (-124.1, 46.2),
]

CITIES = {"p-sf": (-122.42, 37.77), "p-den": (-104.99, 39.74), "p-tor": (-79.38, 43.65),
          "p-dc": (-77.04, 38.91), "p-ny": (-74.0, 40.71)}


def xy(lon, lat):
    return (lon - LON0) * KX / ((LON1 - LON0) * KX) * W, (LAT1 - lat) / (LAT1 - LAT0) * H


def chaikin(pts, rounds=2):
    for _ in range(rounds):
        out = []
        for i in range(len(pts)):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
            out += [(.75 * x0 + .25 * x1, .75 * y0 + .25 * y1), (.25 * x0 + .75 * x1, .25 * y0 + .75 * y1)]
        pts = out
    return pts


pts = chaikin([xy(*p) for p in US])
d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
print(f'viewBox="0 0 {W:.0f} {H:.0f}"')
print(f'<path d="{d}"/>')
print(f"(path is {len(d)} characters)")
for k, (lo, la) in CITIES.items():
    x, y = xy(lo, la)
    print(f".{k} {{ --x: {x / W * 100:.1f}%; --y: {y / H * 100:.1f}%; }}")
