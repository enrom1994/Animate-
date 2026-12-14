#!/usr/bin/env python3
"""Fetch the maps channel's textures into reels/maps/assets/env/ (git ignores reels/**/assets/; this list is what is kept).
    python3 reels/maps/fetch_assets.py
Poly Haven textures (CC0, no account). Safe to run again: files already present are skipped."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.realpath(__file__)); A = os.path.join(HERE, 'assets', 'env')
UA = {'User-Agent': 'animation-pipeline/1.0'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300)
TEXTURES = ['red_brick_03', 'granite_wall', 'asphalt_02', 'grass_ground', 'concrete_pavement', 'wood_floor', 'weathered_plank_siding',
            'roof_slates_02', 'rectangular_parquet', 'white_plaster_02']
def main():
    os.makedirs(A, exist_ok=True); bad = 0
    for a in TEXTURES:
        try:
            F = json.load(get(f'https://api.polyhaven.com/files/{a}'))
            for m in ('Diffuse', 'nor_gl', 'Rough'):
                out = os.path.join(A, f'{a}_{m.lower()}_1k.jpg')
                if not os.path.exists(out) and m in F: open(out, 'wb').write(get(F[m]['1k']['jpg']['url']).read()); print('texture', a, m)
        except Exception as e: bad += 1; print('FAILED texture', a, e)
    print('assets ready' if not bad else f'{bad} failed'); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
