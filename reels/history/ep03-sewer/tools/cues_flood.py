# Friday two: the wall, the run, the door, the water, the rats, the coin, and then nothing. No music, no bells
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
wall, clo, door, lon, ank, rats, hund, hole, sp, let = .0, w(59, 'others') + .42, w(61, 'shut') + .06, w(62, 'but') - .14, w(62, "it's") - .14, w(63, 'runs') - .1, w(63, 'then', 1) - .1, w(63, 'hole') - .05, w(65, 'lands') + .1, w(66, 'let') + .12
RUN = w(60, 'so') - .1
amb = bed(RIV, on((0, door, .4), (door, lon, 1.0), (lon, sp, 1.0), (sp, let + 1.2, .7)), .016) + bed(RAIN, on((lon, ank, 1.2),), .018) + bed(WA + 'sea_swimming_loop_mixkit1181.mp3', on((w(61, 'the', 1) - .1, lon, .8), (ank, rats, .9), (hund, hole, 1.1)), .014)
put(LB + 'impact/collapsing_structure_mixkit2958.mp3', .02, .3, 1.8); rumble(.9, 1.0, .05, 4)
put(THUD, clo, .6, .7, .02); put(LB + 'story/breaking_apart_mixkit3208.mp3', clo, .45, .8, .03)
put(CLOTH, w(59, 'good'), .08, .3); put(CLICK, w(60, 'lantern'), .12, .2); put(WIND, w(60, 'gone') - .1, .05, .5)
put(CO + 'footsteps_in_a_muddy_puddle_mixkit536.mp3', RUN, .3, door - RUN - .3)
for i in range(7): put(SPL, RUN + .1 + i * .47, .1, .3, .02)
for i in range(4): put(COIN, RUN + .3 + i * .7, .09, .3)
put(THUD, door, .8, .9, .02); put(IRON, door, .5, 1.2, .02); put(COINS, door + .05, .2, .7)
put(CO + 'creaky_closing_wood_door_mixkit189.mp3', w(61, 'leaning') - .1, .2, 1.4, .1); rumble(w(61, 'the', 1), 2.6, .1, 8, False)
put(SPL, w(62, 'pouring') - .3, .3, 1.6); put(SPL, w(62, 'drains') - .2, .24, 1.4)
for x in ('ankles', 'knees'): put(SPL, w(62, x) + .05, .32, 1.1)
put(SQ, rats, .2, .4); put(SPL, rats + .15, .2, .5)
for i in range(4): put(SQ2, w(63, 'ten') + i * .2, .05, .2)
for i in range(16): put(SQ if i % 3 else SQ2, hund + .2 + i * .3, .05 + .02 * (i % 2), .3)
for i in range(8): put(SPL, hund + .1 + i * .55, .1, .5)
scratch(hund, hole - hund, .03, 5)
put(CLOTH, w(63, 'hand'), .1, .8); put(WOOSH, hole, .12, .5)
scratch(w(64, "it's"), 1.3, .05, 6); put(SQ2, w(64, 'tunnel'), .07, .3)
put(CLOTH, w(64, 'fit') - .2, .12, .5)
for c in (w(64, 'but') - .02, w(64, 'with') + .05): put(THUD, c, .42, .4, .02); put(COIN, c + .04, .16, .5)
put(COIN, w(65, 'loose') + .1, .3, .6); put(DEEP, w(65, 'falls'), .12, 1.0, .5)
put(SPL, sp, .5, 1.5, .02); put(DRP, sp + .1, .4, .8, .02)
put(SPL, let + .28, .6, 1.5, .02); put(WA + 'water_splash_mixkit1311.mp3', let + .5, .2, 1.2)
SILENCE = [(let + 1.55, END)]
for t, x in MADE:
    i = int(t * SR); x = x[:max(0, len(amb) - i)]; amb[i:i + len(x)] += x[:, None] if amb.ndim > 1 else x
