# the palace's sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; VE = w(61, 'versailles'); T64 = w(64, 'she') - .15; T65 = w(65, 'and') - .15; T66 = w(66, 'the') - .28; CW = w(68, 'a') - .1; NC = w(63, 'not') - .12; TC = w(63, 'the', 1) - .15
amb = bed(wind, [(0, .1), (VE, .15), (VE + 2.4, .9), (w(62, 'it') - .1, 1.4), (w(63, 'this') - .5, 1.3), (w(63, 'this') - .3, .35), (NC - .02, .35), (NC, 0), (TC, 0), (TC + .02, .35), (T64, .6), (T66 - .1, .6), (T66, .25), (w(67, 'so') - .3, .3), (w(67, 'so') - .1, 1.3), (CW - .02, 1.5), (CW, 0), (END, 0)], .045) + bed(fire, [(0, 0), (NC - .02, 0), (NC, .7), (TC, .7), (TC + .02, 0), (T64 - .02, 0), (T64, 1.1), (T65, 1.1), (T65 + .1, .4), (T66 - .1, .4), (T66, 0), (CW - .02, 0), (CW, .8), (END, .7)], .034)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', VE + .3, .35, 2.4, .8)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', w(62, 'giant'), .3, 2.4, .8)
put(None, NC + .25, .32, 1.4, .02, b2)
for i in range(3): put(WD, T64 + .55 + i * .65, .28)
put(TH, w(64, 'bearskin') + .1, .35); put(F + 'snap_322411.mp3', w(65, 'pen') + .42, .3)
for i in range(3): put(F + 'glass_566446.mp3', w(66, 'fell') + .12 + i * .28, .3, .7)
put(None, CW + .25, .4, 2.2, .02, b2)
SILENCE = []
