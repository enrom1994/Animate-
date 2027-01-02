# "The table" and the end card; run by part_mix.py. No bell, not even under the bell on the end card
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; F = K + 'freesound/'; WH = LB + 'whoosh/'
T112, T113, T113b, T113c, T114, T115, T115b, T116, CR, DN, T119, T120 = s0(78) - .25, s0(79) - .5, w(79, 'they') - .3, w(79, 'and', 1) - .15, s0(80) - .5, s0(81) - .3, w(81, 'tonight') - .2, s0(82) - .35, w(83, 'crunch') - .03, w(84, 'down') + .1, s0(85) - .5, s0(86) - .35
TN = w(86, 'anyway') + .1; TF = s1(86) + 1.9; TB = TF + .7; TE = TB + 1.6
amb = bed(fire, [(0, .5), (T112 - .05, .5), (T112 + .2, 0), (T113b, 0), (T113b + .3, .25), (T113c, .1), (T114, .1), (T114 + .4, .6), (T115b - .05, .5), (T115b + .3, .18), (T116, .3), (DN, .35), (T119, .5), (TF, .6), (TB, 0), (END, 0)], .045) + bed(wind, [(0, 0), (T112, .25), (T113c, .35), (T114, .3), (T114 + .5, 0), (TE, 0), (TE + .6, .35), (END - .8, .35), (END, 0)], .045)
for q in ('cold', 'hunger', 'sickness'): put(TH, w(78, q) + .05, .16, .3)
put(TH, w(78, 'six'), .34)
put(WH + 'deep_air_woosh_mixkit2604.mp3', T113b - .2, .2, 1.8, .6)
put(F + 'snap_322411.mp3', CR + .03, .3, .3)
put(LB + 'foley/on_or_off_light_switch_tap_mixkit2585.mp3', DN, .2, .3)
# Duchess breathes out
n = int(1.5 * SR); q = np.linspace(0, 1, n); br = np.convolve(np.random.default_rng(8).standard_normal(n), np.ones(24) / 24, 'same') * np.sin(np.pi * q ** .6) ** 2; put(None, TN + .5, .12, 1.5, x=br)
put(TH, w(86, 'take') + .35, .14, .4)
SILENCE = []
