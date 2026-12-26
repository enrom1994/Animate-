# one year later: the sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; FV = w(122, 'five') + .75; J0 = w(124, 'jean') - .3; O0 = w(125, 'so') - .5; I0 = w(126, 'not') - .3; M0 = w(127, 'and') - .3; T0 = w(128, 'it') - .3; E0 = w(129, 'coffee') + 1.2
amb = bed(fire, [(0, .5), (FV - .1, .45), (FV + .2, .15), (J0, .15), (J0 + .5, .4), (O0 - .1, .4), (O0, 0), (I0, 0), (I0 + .2, .5), (M0, .6), (M0 + .1, 0), (T0, 0), (T0 + .1, .5), (E0, .5), (E0 + .2, 0), (END, 0)], .034) + bed(wind, [(0, .1), (FV, .12), (O0 - .1, .1), (O0, .6), (I0 - .1, .3), (I0, .1), (M0, .3), (T0 - .1, .3), (T0, .08), (E0, .1), (E0 + .3, .35), (END, .2)], .045)
put(TH, w(124, 'cup'), .16); put(None, w(126, 'cowl') + .05, .3, 1.6, .02, b2); put(TH, w(128, 'ban') + .1, .3)
for i in range(4): put(None, E0 + 1 + i * 2.6, .22, 1.8, .02, b2)
SILENCE = []
