# "Forty steps"; run by part_mix.py. The bell is the rescue: it rings on the word, then nearer each time, and stops at the door
F = K + 'freesound/'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WH = LB + 'whoosh/'
SN, OP, SL = w(40, 'two') + .02, w(41, 'outside') - .22, w(41, 'away') + .2; FR, T3 = w(46, 'loose') - .1, w(46, 'three') - .05; GN, BL, TD = w(47, 'gone') - .15, w(49, 'bell'), w(50, 'way') - .1; DR, N1, N2, CA = w(51, 'is') + .2, w(51, 'nothing'), w(51, 'nothing', 1) - .12, w(51, 'catches') - .06
amb = bed(wind, [(0, .3), (OP - .04, .35), (OP + .04, 1.4), (SL + .1, 1.4), (SL + .16, .2), (15.4, .2), (15.46, 1.1), (17.4, 1), (FR - .05, 1), (FR + .05, .25), (T3 - .4, .25), (T3 - .33, .9), (35.3, .9), (GN - .4, 1), (GN + .2, 1.7), (38.35, 1.3), (44, 1.3), (BL - .25, 1.1), (BL, .35), (46.9, .5), (TD, .6), (49.8, .4), (49.88, .1), (N1, .08), (N2, 0), (CA, 0), (END, 0)], .05) + bed(fire, [(0, .7), (2.35, .7), (2.42, 1), (SN, 1), (SN + .5, .45), (6.9, .3), (10, .3), (15.38, .25), (15.44, 0), (TD, 0), (TD + .1, .3), (49.85, .16), (N1, .14), (N2, 0), (CA, 0), (CA + .9, 1.1), (END, 1.1)], .04)
put(F + 'crack_403645.mp3', SN + .01, .6); put(F + 'snap_546121.mp3', SN + .03, .35)
put(TH, OP + .03, .45, .8); put(WH + 'transition_windy_swoosh_mixkit1474.mp3', OP - .05, .3); put(LB + 'foley/door_hard_shut_mixkit196.mp3', SL + .1, .6)
put(WH + 'deep_air_woosh_mixkit2604.mp3', w(44, 'hurts') + .02, .4); put(WH + 'deep_air_woosh_mixkit2604.mp3', w(44, 'freeze'), .28); put(F + 'glass_566446.mp3', w(44, 'step') + .05, .1, .8)
PL = w(45, 'pull') - .05
for q in (PL + .5, PL + 1.15): put(TH, q, .22, .5)
put(F + 'glass_613311.mp3', w(45, 'because') + .1, .1, 1.6)
for i in (0, 1): put(WD, w(46, 'kick', i) + .17, .6)
put(TH, w(46, 'kick') + .58, .25, .5); put(F + 'crack_443293.mp3', FR + .03, .7); put(F + 'glass_566446.mp3', FR + .1, .18, 2)
for q in (T3, T3 + .16): put(WD, q + .1, .28, .5)
for i, (q, g) in enumerate(((BL, .34), (BL + .85, .26), (47.6, .36), (TD + .03, .44))): put(None, q, g, 1.6, .02, b2)
for i in range(3): put(WD, DR + .2 + i * .12, .4, .6)
put(WH + 'quick_air_woosh_mixkit2605.mp3', w(51, 'blows') + .02, .12, .6)
put(LB + 'fire/fast_ignition_fire_mixkit1349.mp3', CA + .03, .34, 2.2, .1)
SILENCE = [(N2 + .7, CA)]
