# "The other duchess"; run by part_mix.py. No bell: the cow stands still
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; VE = w(37, 'versailles'); ST, PN, DN, FC, CW = w(37, 'sits') - .12, w(37, 'but') - .1, s0(38) - .15, s0(39) - .15, w(39, 'but') - .1
amb = bed(wind, [(0, .1), (VE - .6, .15), (VE + .6, 1), (ST - .05, 1), (ST + .05, .5), (DN, .6), (FC, .5), (CW - .02, .6), (CW, 0), (END, 0)], .045) + bed(fire, [(0, .25), (.9, .25), (VE - .3, 0), (ST - .02, 0), (ST, 1.1), (PN - .05, 1.1), (PN + .05, .35), (DN, .3), (FC, 0), (CW - .02, 0), (CW, .9), (END, .9)], .026)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(37, 'freezing') + .1, .3, 2.2, .8)
for i in range(3): put(WD, ST + .3 + i * .5, .24, .5)
put(TH, w(37, 'bearskin') + .1, .3, .7); put(F + 'snap_322411.mp3', w(37, 'hold') + .5, .22)
for f, g in ((w(38, 'ice') + .1, .24), (w(38, 'falls') + .12, .3), (w(38, 'glasses') - .25, .3)): put(F + 'glass_566446.mp3', f + .18, g, .6)
SILENCE = []
