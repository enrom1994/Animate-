# Friday one: the egg, the tide, the hit, the roof. Run by part_mix.py. No music, no bells; the quiet is the point until the hammer
CO, CA, AM, WA, AN = LB + 'foley/', LB + 'cartoon/', LB + 'ambience/', LB + 'water/', LB + 'animal/'
COIN, COINS, THUD, CLOTH, WOOD, CREAK, CLICK, RAG, IRON = CO + 'clinking_coins_mixkit1993.mp3', CO + 'coins_sound_mixkit2003.mp3', CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3', CO + 'wood_hard_hit_stamp_mixkit2182.mp3', CO + 'creaky_door_open_mixkit195.mp3', CO + 'mechanical_tool_click_mixkit1131.mp3', CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', CO + 'prison_metal_door_close_mixkit201.mp3'
SPL, DRP, RIV, RAIN, WIND = WA + 'water_splash_mixkit1311.mp3', WA + 'bathroom_sink_water_drip_mixkit1879.mp3', AM + 'river_water_flowing_mixkit2454.mp3', AM + 'heavy_rain_ambience_mixkit1262.mp3', AM + 'wind_blowing_ambience_mixkit2658.mp3'
WOOSH, DEEP, TWIG, SQ, SQ2 = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', next(iter(sorted(__import__('glob').glob(LB + 'story/twig_breaking*')))), AN + 'mouse_squeak_mixkit1019.mp3', AN + 'little_squeak_mixkit1018.mp3'
def on(*spans):
    k = [(0, 0)]
    for a, b, g in spans: k += [(max(0, a - .06), 0), (a + .06, g), (b - .06, g), (b + .06, 0)]
    return sorted(k)
MADE = []
def rumble(t, d, g, seed=1, hit=True):   # falling masonry: low noise with single brick knocks in it
    r = np.random.default_rng(seed); n = int(d * SR); q = np.arange(n) / SR; x = np.cumsum(r.standard_normal(n)); x = x - np.convolve(x, np.ones(1200) / 1200, 'same'); x = x / (np.abs(x).max() + 1e-9) * np.clip(q * 6, 0, 1) * np.exp(-np.maximum(0, q - d * .45) * 3.2)
    for i in range(int(d * 9) if hit else 0):
        a = int(r.uniform(.05, d * .7) * SR); m = min(n - a, int(.09 * SR)); u = np.arange(m) / SR; x[a:a + m] += np.sin(2 * np.pi * r.uniform(110, 260) * u) * np.exp(-u * 55) * r.uniform(.3, .9)
    MADE.append((t, x / (np.abs(x).max() + 1e-9) * g))
def scratch(t, d, g, seed=1):   # little claws on brick
    r = np.random.default_rng(seed); n = int(d * SR); x = np.zeros(n)
    for a in np.arange(0, d - .06, .085):
        i = int((a + r.uniform(0, .03)) * SR); m = int(.03 * SR); m = min(m, n - i); u = np.arange(m) / SR; z = r.standard_normal(m); x[i:i + m] += (z - np.convolve(z, np.ones(5) / 5, 'same')) * np.exp(-u * 110) * r.uniform(.4, 1)
    MADE.append((t, x / (np.abs(x).max() + 1e-9) * g))
def breath(t, d, g, seed=1):   # one soft breath out
    r = np.random.default_rng(seed); n = int(d * SR); x = np.convolve(r.standard_normal(n), np.ones(24) / 24, 'same'); q = np.arange(n) / n; MADE.append((t, x / (np.abs(x).max() + 1e-9) * np.sin(np.pi * q) ** 2 * g))
river, hit, crack, roof, drop, fall = w(55, 'and') - .12, w(56, 'it') + .1, w(56, 'it') + .34, w(57, 'met') + .1, w(58, 'then') + .36, w(58, 'roof') + .1
amb = bed(RIV, on((0, w(52, 'one') - .2, .8), (w(53, 'you') - .2, river, .45), (river, w(56, 'so') - .15, 1.5), (crack, fall, .5)), .014) + bed(WIND, on((river, w(56, 'so') - .15, 1)), .014)
put(CLOTH, w(51, 'lift'), .16, .5); put(WOOSH, w(51, 'lift') + .15, .12, .5); put(WOOD, w(52, 'tap') + .18, .12, .15, .02); put(CA + 'hard_pop_click_mixkit2364.mp3', w(52, 'tap') + .2, .12, .2)
put(CLOTH, w(53, 'you') + .3, .1, .6)
for x in (w(53, 'tap') + .1, w(53, 'way') + .05, w(53, 'tap', 1) + .1, w(53, 'egg') + .05): put(THUD, x, .15, .22, .02)
put(COIN, w(53, 'falls') + .1, .34, .6)
for i in range(11): put(THUD, w(54, 'you') + i * .19, .07 + .02 * (i % 2), .14, .02)
for i in range(9): put(COIN, w(54, 'nine') + .1 + i * .078, .12, .09, .01)
put(CLICK, w(54, 'nail') + .05, .2, .2, .02); put(CLOTH, w(54, 'nail') + .2, .1, .3)
for i in range(4): put(THUD, w(54, 'at') + .29 + i * .98, .1, .2, .02)
put(DRP, w(55, 'just') + .1, .14, .8)
put(CLOTH, w(56, 'so') + .1, .2, .4); put(WOOSH, hit - .22, .3, .35)
put(THUD, hit, .8, .9, .02); put(CO + 'metal_hammer_hit_mixkit833.mp3', hit, .5, .8, .02);
rumble(crack, 2.0, .09, 4, False); put(TWIG, crack + .1, .3, .5, .02); put(TWIG, crack + 1.0, .36, .6, .02)
put(LB + 'story/breaking_apart_mixkit3208.mp3', w(57, 'breaks') + .05, .5, .8, .02); put(CO + 'money_bag_drop_mixkit1989.mp3', w(57, 'arms') - .25, .5, .9, .02); put(COINS, w(57, 'arms') - .2, .24, .9)
put(COIN, w(57, 'shining'), .12, .9)
for i in range(4): put(SPL, w(57, 'richest') - .2 + i * .3, .06, .3, .02)
rumble(roof, 1.3, .13, 7); put(WOOD, drop, .3, .3, .02); put(SPL, drop + .24, .34, .8); put(LB + 'impact/collapsing_structure_mixkit2958.mp3', fall, .95, 2.5, .05); rumble(fall, 2.3, .2, 9); put(THUD, fall + .3, .7, .8, .02); put(THUD, fall + .75, .7, .8, .02)
for t, x in MADE:
    i = int(t * SR); x = x[:max(0, len(amb) - i)]; amb[i:i + len(x)] += x[:, None] if amb.ndim > 1 else x
