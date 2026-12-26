# the forbidden seed's sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; NL = w(108, 'the') - .1; BN = w(108, 'banned') - .04; S0 = w(106, 'barley') - .45; K0 = w(107, 'there') - .25; N0 = w(112, 'that') - .35; G0 = w(114, 'and') - .4; D0 = w(115, 'a') - .25; X0 = w(116, 'in') - .3; B0 = w(117, 'but') - .35; H0 = w(118, 'cold') - .45; E0 = w(119, 'so') - .4
amb = bed(wind, [(0, .35), (S0, .15), (K0, .4), (w(111, 'he'), .35), (N0, .5), (w(113, 'in'), .3), (G0, .25), (G0 + 1.2, .5), (D0, .1), (X0, .15), (B0, .1), (H0, .2), (E0, .4), (E0 + 1, .7), (END - .5, 1.3), (END, 1.2)], .045)
for x in ('plant', 'something', 'top'): put(TH, w(105, x) + .1, .2)
put(WD, NL + .2, .7); put(TH, BN + .06, .95); put(WD, BN + .06, .4)
for i in range(4): put(TH, w(112, 'he') + i * .5, .1)
put(WD, w(113, 'gave') + .1, .4); put(TH, w(113, 'gave') + .4, .3)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', G0 + .3, .35, 2.4, .8)
for i in range(3): put(F + 'snap_322411.mp3', w(118, 'hunger') + i * .13, .12)
for i in range(3): put(F + 'snap_322411.mp3', w(118, 'sickness') + i * .13, .12)
put(TH, w(118, 'together') + .7, .5); put(TH, w(118, 'six'), .4)
SILENCE = []
