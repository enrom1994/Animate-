#!/usr/bin/env python3
"""Downloads the maps channel's data into reels/maps/assets/ (gitignored): Natural Earth 10 m countries (public domain) and
NASA Blue Marble tiles from GIBS (Web Mercator, levels 2-8) for the regions the films use. Safe to run again."""
import json, math, os, urllib.request, concurrent.futures as cf
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets'); os.makedirs(A, exist_ok=True)
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'
TILE = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'
# (zoom levels, west, south, east, north) per region; add a film's regions here
REGIONS = [((2, 3, 4), -180, -85, 180, 85), ((5, 6), -75, -12, 25, 60), ((7,), -62, -2, -45, 10), ((7,), -8, 40, 10, 52), ((8,), -56, 1, -50, 7)]
def get(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return 0
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with urllib.request.urlopen(url, timeout=60) as r: open(path, 'wb').write(r.read())
    return 1
cp = os.path.join(A, 'countries.json')
if not os.path.exists(cp):
    raw = os.path.join(A, 'ne_10m_admin_0_countries.geojson'); get(NE, raw)
    d = json.load(open(raw)); rnd = lambda c: [rnd(x) for x in c] if isinstance(c[0], list) else [round(c[0], 3), round(c[1], 3)]
    out = [{'name': f['properties']['ADMIN'], 'iso': f['properties']['ISO_A3'], 'type': f['geometry']['type'], 'coords': rnd(f['geometry']['coordinates'])} for f in d['features']]
    json.dump(out, open(cp, 'w'), separators=(',', ':')); os.remove(raw)
def tx(lon, z): return int((lon + 180) / 360 * 2 ** z)
def ty(lat, z): r = math.radians(lat); return int((1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z)
jobs = set()
for zs, w, s, e, n in REGIONS:
    for z in zs:
        for x in range(max(0, tx(w, z)), min(2 ** z - 1, tx(e, z)) + 1):
            for y in range(max(0, ty(n, z)), min(2 ** z - 1, ty(s, z)) + 1): jobs.add((z, x, y))
with cf.ThreadPoolExecutor(12) as ex:
    n = sum(ex.map(lambda j: get(TILE.format(z=j[0], x=j[1], y=j[2]), os.path.join(A, 'tiles', str(j[0]), str(j[1]), f'{j[2]}.jpg')), sorted(jobs)))
print(f'countries.json ready; {len(jobs)} tiles ({n} new)')
