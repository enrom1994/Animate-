#!/usr/bin/env python3
"""Fetch One Bad Day's downloaded assets into reels/story/assets/ (git ignores reels/**/assets/; this list is what is kept).
    python3 reels/story/fetch_assets.py
Sounds (Mixkit, free licence) go into the shared sound library, .claude/kit/sfx/library/story/.
Sketchfab models need the account's API token, which the session's network proxy adds (saved on the environment). Poly Haven
needs no account. Credits: reels/story/CREDITS.md. Safe to run again: files already present are skipped."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.realpath(__file__)); A = os.path.join(HERE, 'assets')
UA = {'User-Agent': 'animation-pipeline/1.0'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300)
MODELS = {   # file name -> Sketchfab uid (CC BY 4.0)
  'seaking': 'd549997221334a219d9900cda201cbeb', 'or_table': 'e3a4512227d34b098e2ef0d11c8a80fd', 'heartlung': '34f7d192bd8d4ca498b5e3d4948101ba',
  'monitor': '295ed50eeaa249e8bbeed7b305d3da71', 'console': '89065e109790417191467cfececf2c7c', 'bed': 'f8c13a19e84343e7b644c19f7b9488d3',
  'mannequin': '5e9898a1ac2048d89fbcdfdb55f8c6b0'}   # look A's people (rigged, 1.75 m)
TEXTURES = {'snow_02': ('Diffuse', 'nor_gl', 'Rough'), 'snow_field_aerial': ('Diffuse', 'nor_gl', 'Rough'), 'dark_rock': ('Diffuse', 'nor_gl', 'Rough')}
HDRIS = {'sky_snow_field.hdr': ('snow_field', '2k')}
SFX = os.path.realpath(os.path.join(HERE, '../../.claude/kit/sfx/library/story'))
SOUNDS = {   # Mixkit sound effects (Mixkit Sound Effects Free License): file name -> Mixkit id
  'helicopter_propellers_in_the_sky': 2704, 'helicopter_flying_far_away': 2696, 'wind_in_the_top_of_the_mountain': 1267, 'winter_wind_loop': 1175,
  'underwater_white_noise': 1209, 'footsteps_on_the_snow': 539, 'old_telephone_ring': 1357, 'human_single_heart_beat': 490, 'slow_heartbeat': 494,
  'an_artificial_respirator': 2229, 'censorship_beep_long': 1083, 'breaking_apart': 3208, 'twig_breaking': 2945, 'deep_cinematic_wind_hum': 1177,
  'male_scared_effort_breathing': 379}
def main():
    os.makedirs(os.path.join(A, 'models'), exist_ok=True); os.makedirs(os.path.join(A, 'env'), exist_ok=True); bad = 0
    for name, uid in MODELS.items():
        out = os.path.join(A, 'models', name + '.glb')
        if os.path.exists(out): continue
        try:
            dl = json.load(get(f'https://api.sketchfab.com/v3/models/{uid}/download'))
            if 'glb' not in dl: raise RuntimeError('no glb offered')
            open(out, 'wb').write(get(dl['glb']['url']).read()); print('model', name)
        except Exception as e: bad += 1; print('FAILED model', name, e)
    for a, maps in TEXTURES.items():
        try:
            F = json.load(get(f'https://api.polyhaven.com/files/{a}'))
            for m in maps:
                out = os.path.join(A, 'env', f'{a}_{m.lower()}_1k.jpg')
                if not os.path.exists(out) and m in F: open(out, 'wb').write(get(F[m]['1k']['jpg']['url']).read()); print('texture', a, m)
        except Exception as e: bad += 1; print('FAILED texture', a, e)
    for fn, (a, res) in HDRIS.items():
        out = os.path.join(A, 'env', fn)
        if os.path.exists(out): continue
        try: F = json.load(get(f'https://api.polyhaven.com/files/{a}')); open(out, 'wb').write(get(F['hdri'][res]['hdr']['url']).read()); print('sky', fn)
        except Exception as e: bad += 1; print('FAILED sky', fn, e)
    os.makedirs(SFX, exist_ok=True)
    for name, mid in SOUNDS.items():
        out = os.path.join(SFX, f'{name}_mixkit{mid}.mp3')
        if os.path.exists(out): continue
        try: open(out, 'wb').write(get(f'https://assets.mixkit.co/active_storage/sfx/{mid}/{mid}-preview.mp3').read()); print('sound', name)
        except Exception as e: bad += 1; print('FAILED sound', name, e)
    print('assets ready' if not bad else f'{bad} failed'); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
