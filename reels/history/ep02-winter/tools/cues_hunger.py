# the hunger section's sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; IC = w(97, 'killed') - .1; U0 = w(97, 'the') - .3; R0 = w(98, 'no') - .3; C0 = w(103, 'hungry') - .3; SX = w(99, 'six') - .1; P0 = w(99, 'price') + .2; M0 = w(99, 'the') - .2; D0 = w(100, 'near') - .3
amb = bed(wind, [(0, .25), (w(94, 'something'), .6), (U0, .7), (U0 + .1, .2), (w(97, 'come'), .4), (IC, 1.3), (R0, .9), (R0 + .1, .2), (M0, .1), (D0, .3), (C0, .3), (C0 + .1, .55), (END, .6)], .045)
put(TH, w(95, 'up') + .05, .35); put(TH, w(96, 'black'), .5)
put(F + 'crack_443293.mp3', IC + .02, .8); put(F + 'glass_566446.mp3', IC + .1, .28, 1.0)
put(TH, w(98, 'no', 1), .3)
for i in range(6): put(F + 'glass_566446.mp3', (M0 + .3) if i == 0 else P0 + (SX - P0) * i / 5 + .1, .16, .5)
put(F + 'snap_546121.mp3', w(101, 'acorns'), .5)
for i in range(4): put(F + 'snap_322411.mp3', w(102, 'one') + i * .36, .16)
for i in range(5): put(WD, C0 + .1 + i * .2, .2)
for i in range(4): put(TH, w(103, 'riots') + .5 + i * .16, .3)
SILENCE = []
