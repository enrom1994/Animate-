# Friday three: breath, claws, nothing; then rain. No music, no bells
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
up, gone, stop, grey, bars, street, laugh, sit, quay, morn = w(68, 'but') - .14, w(69, 'them'), w(70, 'you') - .16, w(70, 'and') - .1, w(70, 'bars') - .5, w(71, 'tom') - .16, w(72, 'laughs') - .2, w(72, 'sit') + .22, w(73, 'and') - .16, w(73, 'morning') - .05
amb = bed(WA + 'sea_swimming_loop_mixkit1181.mp3', on((0, w(67, 'and') - .1, .5),), .012) + bed(RAIN, [(0, 0), (grey, 0), (grey + 1.2, .35), (bars, .5), (bars + .9, 1.0), (street, 1.3), (quay, 1.5), (w(73, 'until') - .3, 1.3), (morn + .6, .2), (END, .1)], .018) + bed(RIV, on((quay, END, .7)), .012)
for i in range(6): put(CLOTH, .3 + i * .58, .1, .35); put(SPL, .5 + i * .58, .05, .3, .02)
for i in range(4): breath(.5 + i * 1.9, 1.0, .03, i)
put(DRP, w(67, 'two') + .5, .12, .8); put(WIND, w(67, 'air'), .04, .5)
scratch(w(68, 'hear') - .1, gone - 2.2 - w(68, 'hear'), .07, 3); put(SQ2, w(68, 'rats'), .07, .25)
for i in range(3): breath(w(68, 'breathing') - .1 + i * 1.15, .9, .045, 20 + i)
scratch(w(69, 'then') - .1, .7, .05, 7); scratch(w(69, "can't"), .35, .025, 8); breath(gone + .4, 1.1, .05, 31)
put(CO + 'creaky_door_open_mixkit195.mp3', bars + .75, .2, .5, .05); put(IRON, w(70, 'bars') + .34, .3, .9, .05)
put(CLOTH, w(70, 'hand') - .2, .14, .5); breath(w(70, 'hand') + .5, 1.0, .06, 40)
put(CLOTH, w(71, 'run'), .1, .4); put(CLOTH, w(71, 'before'), .1, .5)
put(SPL, sit, .3, .7, .02); put(THUD, sit, .2, .3, .02)
put(RAG, w(73, 'waiting'), .12, .5)
put(CLOTH, morn + .05, .14, .3)
for i in range(4): put(COIN, morn + .15 + i * .1, .04, .08, .01)
put(SPL, morn + .25, .22, 1.0)
SILENCE = [(stop + .15, grey - .02)]
for t, x in MADE:
    i = int(t * SR); x = x[:max(0, len(amb) - i)]; amb[i:i + len(x)] += x[:, None] if amb.ndim > 1 else x
