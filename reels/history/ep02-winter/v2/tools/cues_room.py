# "One room"; run by part_mix.py. The bell rings here because the line and the picture are about the bell; the only other time is the rescue
F = K + 'freesound/'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; AN = LB + 'animal/'
MG, ME = w(16, 'because') - .1, s0(17) - .15; D = s0(20) - .2; V0, V1 = w(21, 'so') - .12, w(21, "you're") - .15; HE, OFF = w(21, 'small') - .15, w(21, 'night') - .05
amb = bed(wind, [(0, .4), (MG, .3), (MG + .1, .15), (ME, .4), (D, .4), (D + 1, .2), (V0 - .05, .2), (V0 + .05, .9), (V1 - .05, .9), (V1 + .05, .2), (END - 2.4, .35), (END - .8, .1), (END, .1)], .045) + bed(fire, [(0, .7), (MG, .6), (w(16, 'eat'), 1.7), (w(16, 'long'), 1.2), (w(16, 'long') + .9, .4), (ME, .7), (HE, .5), (V0 - .05, .4), (V0 + .05, .1), (V1, .6), (END, .7)], .026)
for x in (w(16, 'stops') + .06, w(16, 'you') + .16, w(16, 'because') - .04): put(WD, x, .22, .5)
put(LB + 'fire/fire_explosion_mixkit1343.mp3', w(16, 'eat') - .05, .2, 1.5)
put(WD, w(17, 'house') + .1, .5); put(WD, w(17, 'smaller') + .2, .7)
for x, g in ((w(18, 'straw'), .2), (w(18, 'straw') + .45, .2), (w(18, 'hangs') + .3, .28)): put(TH, x, g, .6)
put(WD, w(19, 'second') + .1, .28, .5)
put(WD, D + .5, .8); put(TH, D + .55, .55); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', D + .4, .3, 2, .7)
put(None, w(20, 'rings') + .02, .2, 1.0, .02, bell); put(None, w(20, 'asleep') + .12, .24, 1.1, .02, bell)
put(TH, HE + .2, .32, .6); put(LB + 'foley/on_or_off_light_switch_tap_mixkit2585.mp3', OFF, .5, .5)
put(TH, w(22, 'hands') + .25, .2, .5)
put(AN + 'chickens_clucking_short_mixkit1772.mp3', w(23, 'hens') + .15, .16, 1.6)
put(TH, w(23, 'pig') + .35, .2, .6)
put(AN + 'man_strong_snore_mixkit2478.mp3', w(23, 'snoring') + .25, .13, 1.1)
SILENCE = []
