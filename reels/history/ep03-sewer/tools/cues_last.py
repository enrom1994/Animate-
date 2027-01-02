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
PUB, BIRD, GRIT, CRKL, POP = AM + 'people_in_fair_ambience_and_laughter_mixkit368.mp3', AN + 'little_bird_calling_chirp_mixkit23.mp3', CO + 'crunchy_road_fast_walking_loop_mixkit1274.mp3', LB + 'fire/campfire_burning_crackles_mixkit1329.mp3', CA + 'hard_pop_click_mixkit2364.mp3'
pile, door, job, tun, sk, riv, parl, room, strt, slip, roll, bar, lis, blk, rk = w(77, 'so') - .2, w(77, 'it') - .2, w(78, 'you') - .18, w(78, "it's") - .16, w(78, 'but') - .14, w(79, 'eight') - .2, w(79, 'parliament') - .14, w(80, 'by') - .18, w(80, 'and') + .72, w(81, 'it') - .2, w(82, 'it') - .14, w(82, 'and') - .1, w(82, 'and', 1) - .12, w(83, 'far') - .25, w(84, 'and') - .1
FIN = w(84, 'bigger') + 3.1
amb = bed(WIND, on((0, pile, .5), (job, tun, .45), (sk, riv, .2), (strt, blk, .4), (FIN, FIN + 8.4, .35)), .012) + bed(PUB, on((door, job, .8),), .016) + bed(CRKL, on((room, strt, .8),), .016) + bed(RIV, on((tun, sk, .8), (riv, parl, .8), (rk + .7, FIN, .5), (FIN, FIN + 8.4, .2)), .012)
put(BIRD, .35, .07, 1.6)
# 110: two empty pockets. 111: string, nail, fork
for x in ('gold', 'hammer'): put(CLOTH, w(74, x) + .08, .16, .4)
for t in (w(74, 'pocket') - .1, w(74, 'and', 1), w(74, 'says')): put(CLOTH, t, .12, .3)
put(CLICK, w(74, 'and', 1) + .7, .06, .2, .02); put(CO + 'metal_tool_falling_mixkit820.mp3', w(74, 'says') + .95, .08, .6, .04)
# 113 the wet sock. 114 his pile, then your three things
put(RAG, w(76, 'got') + .1, .22, .7); put(COIN, w(76, 'got') + .35, .16, .5)
for i in range(8): put(COINS if i % 2 else COIN, pile + .15 + i * .2, .13 - i * .008, .25, .02)
for x, d in (('little', 0), ('any', .1), ('lived', 0)): put(WOOD, w(77, x) + d + .1, .18, .35, .02)
# 115 the coins roll in at the pub door
for i in range(9): put(COINS if i % 3 else COIN, door + .2 + i * .37, .10, .4, .03)
# 116 a sniff, and a step back
for i in range(3): breath(w(78, 'take') - .1 + i * .24, .2, .09, 30 + i)
put(THUD, w(78, 'drink') + .5, .12, .3, .03)
# 117 the brush, half the pay gone, a coin a week
for i in range(4): put(SPL, tun + .2 + i * .75, .09, .5, .05)
put(WOOSH, w(78, 'half') + .1, .14, .5)
A, B = w(78, 'every') - .1, w(78, 'sock') + .1
for i in range(7): put(COIN if i % 2 else COINS, A + (i + 1) * (B - A) / 7, .12 + i * .01, .25, .02)
# 118 the bird, and the curtains drip
put(SPL, w(79, 'stinks') + .9, .2, .8, .05)
for i in range(8): put(DRP, parl + .3 + i * .5, .09 + (i % 3) * .03, .4, .03)
# 120 walking home, tossing it
for i in range(10): put(CO + 'impact_of_a_blow_thud_mixkit2150.mp3', strt + .25 + i * .5, .035, .12, .02)
for t in (w(80, 'home') - .35, w(80, 'past') - .2, w(80, 'grating') + .1, w(80, 'sixpence') - .2): put(COIN, t, .05, .16, .02); put(THUD, t + .62, .06, .12, .02)
# 121-122 it slips, rolls, balances, drops
put(WOOSH, w(81, 'slips') + .15, .2, .4); put(COIN, roll + .02, .2, .3, .02)
for i in range(7): put(CLICK, roll + .12 + i * .2, .05, .1, .01)
put(COIN, bar + .22, .2, .35, .02); put(CLICK, w(82, 'through'), .1, .12, .01)
# 124: far below, clink. One coin, with the tunnel answering
c = load(COIN); pk = int(np.argmax(np.abs(c if c.ndim == 1 else c.max(1)))); c = c[max(0, pk - 200):pk + int(.35 * SR)]; c = c if c.ndim == 1 else c.mean(1); c = c * np.exp(-np.arange(len(c)) / SR * 9); K = w(83, 'clink') + .12
for d, g in ((0, .34), (.19, .15), (.37, .085), (.58, .045), (.83, .022)): MADE.append((K + d, c / np.abs(c).max() * g))
# 125 the rock: drips, one small settling tick, a rat
put(CLICK, rk + .1, .07, .15, .01)
for d in (1.5, 2.7, 3.9): put(DRP, rk + d, .12, .5, .04)
put(SQ2, rk + 3.2, .05, .4)
for d in (2.4, 4.6, 6.6): put(DRP, FIN + d, .07, .5, .04)
SILENCE = [(blk, K - .02)]
for t, x in MADE:
    i = int(t * SR); x = x[:max(0, len(amb) - i)]; amb[i:i + len(x)] += x[:, None] if amb.ndim > 1 else x
