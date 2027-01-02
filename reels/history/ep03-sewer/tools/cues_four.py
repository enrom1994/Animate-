# four fingers; run by part_mix.py. Chalk on brick, rats, water, a door. Every sound has its cause on screen; no bells
WA, CO, CA, AM = LB + 'water/', LB + 'foley/', LB + 'cartoon/', LB + 'ambience/'; SPL, DRP = WA + 'water_splash_mixkit1311.mp3', WA + 'bathroom_sink_water_drip_mixkit1879.mp3'
THUD, CLOTH, CLICK, WOOD = CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3', CO + 'mechanical_tool_click_mixkit1131.mp3', CO + 'wood_hard_hit_stamp_mixkit2182.mp3'
SQK, SQ2 = LB + 'animal/mouse_squeak_mixkit1019.mp3', LB + 'animal/little_squeak_mixkit1018.mp3'
RIV = AM + 'river_water_flowing_mixkit2454.mp3'
def scratch(t, d, g=.1, seed=1):   # chalk dragged over brick: short rough strokes of high noise
    r = np.random.default_rng(seed); n = int(d * SR); x = r.standard_normal(n); x = x - np.convolve(x, np.ones(9) / 9, 'same'); x = np.convolve(x, np.ones(4) / 4, 'same'); q = np.arange(n) / SR; e = np.clip(np.sin(2 * np.pi * q * 3.1 + r.random()) * 1.4, 0, 1) * (.6 + .4 * np.sin(2 * np.pi * 47 * q)); f = int(.02 * SR); e[:f] *= np.linspace(0, 1, f); e[-f:] *= np.linspace(1, 0, f); x = x * e; i = int(t * SR); m = min(n, N - i); fx[i:i + m] += x[:m] * g / np.abs(x).max()
one, two, three, door, shut, pour, five = w(30, 'one') - .22, w(31, 'two') - .22, w(32, 'three') - .28, w(33, 'and') - .2, w(33, 'shut'), w(33, 'pours') - .3, w(34, 'there') - .3
amb = bed(RIV, [(0, .5), (one, .5), (one + .2, .22), (three, .22), (three + .2, .4), (door, .4), (door + .2, .3), (w(33, 'when'), .35), (shut - .1, 1.1), (shut + .05, .3), (pour, .4), (w(33, 'up', 1), 1.5), (five - .1, 1.5), (five + .1, .4), (END, .36)], .014)
put(CLOTH, .5, .18, .7); put(CLICK, w(29, 'but') + .1, .26, .5)
for i in range(4): put(CA + 'hard_pop_click_mixkit2364.mp3', w(29, 'four') - .3 + i * .14, .13, .2, .02)
scratch(w(30, 'one') - .05, .6, .14, 2); put(SQK, w(30, 'rats') + .25, .16, .5); scratch(w(30, 'rats') + .1, .4, .1, 3)
for i in range(7): scratch(w(30, "they'll") - .15 + i * .1, .07, .07, 10 + i)
put(SQ2, w(30, 'run') + .02, .16, .5)
for i in range(9): scratch(w(30, 'met') - .1 + i * .11, .07, .07, 30 + i)
put(SQK, w(30, 'own'), .12, .5)
for i in range(3): put(CLOTH, w(30, 'all') + .05 + i * .32, .2, .35, .08)
scratch(w(30, 'his', 1) - .05, .5, .13, 4); put(WOOD, w(30, 'bones') + .05, .12, .4)
scratch(w(31, 'two') - .2, .8, .13, 5); scratch(w(31, 'kill') - .1, .4, .12, 6); scratch(w(31, 'push') - .05, .5, .1, 7)
put(LB + 'kitchen/smoke_bomb_mixkit2802.mp3', w(31, 'out') + .05, .12, .7)
for i in range(6): scratch(w(31, 'leave') - .08 + i * .09, .06, .08, 50 + i)
put(DRP, three + .5, .18, .8); put(CLOTH, w(32, 'tap') - .28, .3, .5); put(THUD, w(32, 'tap') - .08, .26, .5)
put(WOOD, w(32, 'down') - .04, .2, .4); put(SPL, w(32, 'down') + .56, .42, 1.1)
scratch(door + .05, .6, .12, 8); put(CO + 'creaky_door_open_mixkit195.mp3', w(33, 'slams') + .1, .2, .7)
put(CO + 'prison_metal_door_close_mixkit201.mp3', shut, .42, 1.3); put(THUD, shut, .34, .8)
for i in range(3): put(DRP, pour + .15 + i * .3, .16, .5, .1)
put(WA + 'sea_swimming_loop_mixkit1181.mp3', w(33, 'nowhere') + .5, .16, 1.6)
put(CA + 'hard_pop_click_mixkit2364.mp3', w(34, 'fifth') - .02, .2, .3); put(CLOTH, w(34, 'tom') + .45, .26, .5)
for i in range(3): put(SPL, w(34, "he's") + .35 + i * .6, .12, .5, .05)
