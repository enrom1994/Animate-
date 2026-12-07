#!/usr/bin/env python3
"""Fetch the Why channel's downloaded assets into reels/why/assets/ (git ignores reels/**/assets/: the list is kept, the files
are fetched again in every new container). Safe to run again: files already present are skipped.
    python3 reels/why/fetch_assets.py
Sketchfab models need the account's API token, which the session's network proxy adds to requests to api.sketchfab.com
(saved once as a network secret on the environment); nothing here reads a key. Poly Haven files need no account (CC0).
Credits for every file: reels/why/CREDITS.md."""
import io, json, os, sys, urllib.request, zipfile
HERE = os.path.dirname(os.path.realpath(__file__)); A = os.path.join(HERE, 'assets')
UA = {'User-Agent': 'animation-pipeline/1.0'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300)
# Sketchfab: file name -> model uid (CC BY 4.0, see CREDITS.md)
MODELS = {'car_pack': '20f9af9b8a404d5cb022ac6fe87f21f5', 'semi_cabover': '3e8c5275aeab487fa37d227ce0bd1a9a'}
# Poly Haven (CC0): textures as (asset, maps), the sky as an HDRI
TEXTURES = {'asphalt_02': ('Diffuse', 'nor_gl', 'Rough'), 'sparse_grass': ('Diffuse', 'nor_gl', 'Rough'), 'weathered_planks': ('Diffuse', 'nor_gl', 'Rough'),
            'gravel': ('Diffuse', 'nor_gl', 'Rough'), 'cliff_side': ('Diffuse', 'nor_gl', 'Rough'),
            'aerial_grass_rock': ('Diffuse', 'nor_gl', 'Rough'), 'gray_rocks': ('Diffuse', 'nor_gl', 'Rough')}
HDRIS = {'sky_partly_cloudy_2k.hdr': ('kloofendal_48d_partly_cloudy_puresky', '2k'), 'sky_golden_2k.hdr': ('kloppenheim_06_puresky', '2k')}
# Poly Haven models (CC0), glTF with their textures, into assets/models/<name>/
PH_MODELS = []   # (pine_tree_01 and fir_tree_01 were tried: ~900 MB of scanned geometry each, far too heavy; pines are built in code)
def main():
    os.makedirs(os.path.join(A, 'models'), exist_ok=True); os.makedirs(os.path.join(A, 'env'), exist_ok=True); bad = 0
    for name, uid in MODELS.items():
        out = os.path.join(A, 'models', name + '.glb')
        if os.path.exists(out): continue
        try:
            dl = json.load(get(f'https://api.sketchfab.com/v3/models/{uid}/download'))
            if 'glb' not in dl: raise RuntimeError('no glb offered')
            open(out, 'wb').write(get(dl['glb']['url']).read()); print('model', name)
        except Exception as e: bad += 1; print('FAILED model', name, e, '(is the Sketchfab token saved on this environment?)')
    for a, maps in TEXTURES.items():
        try:
            F = json.load(get(f'https://api.polyhaven.com/files/{a}'))
            for m in maps:
                out = os.path.join(A, 'env', f'{a}_{m.lower()}_1k.jpg')
                if not os.path.exists(out): open(out, 'wb').write(get(F[m]['1k']['jpg']['url']).read()); print('texture', a, m)
        except Exception as e: bad += 1; print('FAILED texture', a, e)
    for fn, (a, res) in HDRIS.items():
        out = os.path.join(A, 'env', fn)
        if os.path.exists(out): continue
        try: F = json.load(get(f'https://api.polyhaven.com/files/{a}')); open(out, 'wb').write(get(F['hdri'][res]['hdr']['url']).read()); print('sky', fn)
        except Exception as e: bad += 1; print('FAILED sky', fn, e)
    for a in PH_MODELS:
        d = os.path.join(A, 'models', a)
        if os.path.exists(os.path.join(d, a + '.gltf')): continue
        try:
            g = json.load(get(f'https://api.polyhaven.com/files/{a}'))['gltf']['1k']['gltf']; os.makedirs(d, exist_ok=True)
            open(os.path.join(d, a + '.gltf'), 'wb').write(get(g['url']).read())
            for rel, inc in g.get('include', {}).items():
                os.makedirs(os.path.dirname(os.path.join(d, rel)), exist_ok=True); open(os.path.join(d, rel), 'wb').write(get(inc['url']).read())
            print('model', a)
        except Exception as e: bad += 1; print('FAILED model', a, e)
    # derived: a light grey "clear stone" gravel from the brown one (ramp beds are light, round, washed gravel)
    src, out = os.path.join(A, 'env', 'gravel_diffuse_1k.jpg'), os.path.join(A, 'env', 'gravel_light_diffuse_1k.jpg')
    if os.path.exists(src) and not os.path.exists(out):
        from PIL import Image, ImageOps, ImageEnhance
        g = ImageOps.grayscale(Image.open(src)); g = ImageEnhance.Brightness(ImageOps.autocontrast(g, cutoff=1)).enhance(1.25)
        Image.merge('RGB', [g.point(lambda v: min(255, int(v * 1.02))), g, g.point(lambda v: int(v * .93))]).save(out, quality=92); print('derived gravel_light')
    print('assets ready' if not bad else f'{bad} failed'); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
