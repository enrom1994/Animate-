# the morning's sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; PN = w(81, 'five') + .55; SH = w(84, 'killer') + .05; H0 = w(85, 'not') - .3; M0 = w(86, 'that') - .3; B0 = w(88, 'the') - .25; P0 = w(89, 'paris') - .3; FZ = w(89, 'that') - .3; K0 = w(91, 'even') - .3; R0 = w(92, 'then') - .3; BR = w(92, 'broke') - .06; E0 = w(93, 'the') - .3
amb = bed(wind, [(0, .35), (PN, .35), (PN + .1, 0), (PN + 1.4, 0), (PN + 1.6, .3), (SH - 1, .4), (SH - .1, 1.0), (H0, .8), (M0, .3), (B0, .3), (B0 + .1, .1), (P0, .9), (K0, .7), (R0, .4), (BR, .2), (E0, .3), (END, .9)], .045)
put(None, w(82, 'cow') + .1, .28, 1.6, .02, b2)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', SH - .3, .3, 1.6, .5)
for i, q in enumerate((0, .35, .7)): put(TH, SH + .3 + q, .3 + .15 * i)
for i in range(10): put(F + 'snap_322411.mp3', w(86, 'killed') + .1 + i * .13, .1)
for i in range(8): put(WD, B0 + .45 + i * .24, .16)
put(TH, FZ + .3, .7)
put(TH, w(91, 'gave') + .7, .5)
put(F + 'crack_443293.mp3', BR + .02, .95); put(F + 'glass_566446.mp3', BR + .25, .3, 1.2); put(LB + 'fire/fire_explosion_mixkit1343.mp3', BR, .16, 1.4)
SILENCE = []
