# the hammer; run by part_mix.py. Coins, tea, one egg, then silence. Every sound has its cause on screen; no bells
CO, CA, AM, WA = LB + 'foley/', LB + 'cartoon/', LB + 'ambience/', LB + 'water/'
COIN, COINS, THUD, CLOTH, WOOD, CREAK, CLICK = CO + 'clinking_coins_mixkit1993.mp3', CO + 'coins_sound_mixkit2003.mp3', CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3', CO + 'wood_hard_hit_stamp_mixkit2182.mp3', CO + 'creaky_door_open_mixkit195.mp3', CO + 'mechanical_tool_click_mixkit1131.mp3'
WOOSH, TWIG, DRP, RAG = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', next(iter(sorted(__import__('glob').glob(LB + 'story/twig_breaking*')))), WA + 'bathroom_sink_water_drip_mixkit1879.mp3', CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3'
def on(*spans):
    k = [(0, 0)]
    for a, b, g in spans: k += [(max(0, a - .06), 0), (a + .06, g), (b - .06, g), (b + .06, 0)]
    return sorted(k)
def pencil(t, d, g=.05, seed=1):   # graphite on paper: soft short strokes
    r = np.random.default_rng(seed); n = int(d * SR); x = r.standard_normal(n); x = x - np.convolve(x, np.ones(7) / 7, 'same'); x = np.convolve(x, np.ones(6) / 6, 'same'); q = np.arange(n) / SR; e = np.clip(np.sin(2 * np.pi * q * 4.3 + r.random()) * 1.3, 0, 1) * np.clip((d - q) * 20, 0, 1)
    PEN.append((t, x / (np.abs(x).max() + 1e-9) * e * g))
PEN = []
sock2, down, rock, morn, egg, ask, hush, may, mp, tide, pub, pike, lose, go = w(44, 'it') - .2, w(44, 'but') - .2, w(44, 'rock') - .12, w(45, 'and') - .25, w(45, 'you') - .15, w(46, 'why') - .12, w(46, 'hammer') + .62, w(48, "mayhew's") - .22, w(49, 'george') - .22, w(49, 'tom') - .15, w(49, 'and') - .1, w(50, 'mr') - .2, w(50, "he's") - .2, w(50, 'and') - .18
STOP = w(50, 'stops') - .02
amb = bed(AM + 'wind_blowing_ambience_mixkit2658.mp3', on((0, rock + .2, .4), (may, mp - .1, .35)), .012) + bed(LB + 'fire/campfire_burning_crackles_mixkit1329.mp3', on((w(44, 'years') - .1, down + .1, .8),), .014) + bed(AM + 'river_water_flowing_mixkit2454.mp3', on((rock + .5, morn - .1, 1.0), (tide, pub - .1, .45)), .014)
amb = amb + bed(AM + 'people_in_fair_ambience_and_laughter_mixkit368.mp3', on((pub, w(49, 'never') + .2, .9), (w(49, 'never') + .25, pike, .18), (pike, STOP, .3)), .014)
put(CLOTH, w(43, 'stop') - .1, .12, .4); put(COIN, w(43, 'put') + .42 + .2, .3, .7)
NC = 9; A, B = sock2 + .15, sock2 + .15 + (w(44, 'could') - sock2)
for i in range(NC): put(COIN if i % 3 else COINS, A + (i + 1) * (B - A) / NC, .12 + i * .012, .28, .02)
put(CO + 'creaky_door_open_mixkit195.mp3', down + .15, .12, .5); put(WOOSH, rock + .15, .22, .9)
for i in range(3): put(CLICK, morn + .17 + i * .7, .05, .15, .02)
put(TWIG, egg + .34, .34, .4, .02); put(CA + 'hard_pop_click_mixkit2364.mp3', egg + 1.1, .12, .2)
D = (may - hush) / 4
put(WA + 'bathroom_sink_water_drip_mixkit1879.mp3', hush + .1, .14, .8); put(CLOTH, hush + 2.1 * D + .22, .12, .3); put(DRP, hush + 3.1 * D + .45, .3, .6, .05)
pencil(may + .1, w(48, 'thought') - .2 - may, .035, 3)
CT = w(48, '20') - .3
for i in range(3): put(THUD, CT + .52 * (i + .98), .1, .2, .02)
put(THUD, w(48, 'either') + .12, .42, .7); put(WOOD, w(48, 'either') + .12, .14, .4)
pencil(mp + .1, w(49, 'that') - mp - .1, .075, 5)
PAP = LB + 'paper/paper_slide_mixkit1530.mp3'
put(PAP, w(49, 'that') + .05, .22, .35); put(PAP, w(49, 'can') - .05, .22, .35)
put(WOOD, w(49, 'george', 1) + .3, .22, .4); put(CREAK, w(49, 'george', 1) - .1, .16, .5, .1)
for i in range(5): put(CLICK, tide + .25 + i * .25, .07, .15, .02)
pencil(w(49, 'lowest') + .05, .34, .09, 8)
put(WOOD, w(49, 'never') + .2, .36, .5, .02)
for i in range(3): put(RAG, pike + .05 + i * .28, .09, .3)
for x, d in (('three', -.02), ('best', .02), ('customers', .02)): put(WOOD, w(50, x) + d, .28, .4, .02)
put(CLOTH, w(50, "there's") - .05, .08, .4)
for i in range(3): put(RAG, w(50, 'had') + .25 + i * .5, .12, .5)
for t, x in PEN:
    i = int(t * SR); x = x[:max(0, len(amb) - i)]; amb[i:i + len(x)] += x[:, None] if amb.ndim > 1 else x
