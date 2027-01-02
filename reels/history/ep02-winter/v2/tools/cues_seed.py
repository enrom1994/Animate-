# "The forbidden seed"; run by part_mix.py. No bell: the lamps do the warning
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; WH = LB + 'whoosh/'; TAP = LB + 'foley/on_or_off_light_switch_tap_mixkit2585.mp3'
T102, NL, T104, GV, T105, T106 = s0(70) - .25, w(70, 'ban') - .1, s0(72) - .25, w(72, 'you') - .1, s0(73) - .3, s0(74) - .3
T107, ST, WK, DP, T109, GI, T110 = s0(74) + 2.95, w(74, 'stops') + .05, w(75, 'your') - .05, w(75, 'sack') - .2, s0(76) - .6, w(76, 'give') - .15, w(76, 'that') - .15
amb = bed(wind, [(0, .5), (T102, .5), (T104, .45), (T105 - .05, .4), (T105, .7), (T106 + .2, .6), (T106 + .4, .25), (ST, .2), (ST + .3, .06), (WK, .06), (WK + .8, .4), (T109, .5), (T110, .3), (T110 + 1.2, .5), (END, .5)], .045)
for q in ('plant', 'top', 'eat'): put(TH, w(69, q) + .08, .14, .3)
put(WD, NL + .02, .6)
put(WH + 'quick_air_woosh_mixkit2605.mp3', w(71, 'seen') - .2, .1, .4)
put(TH, GV + .2, .16, .3)
put(TAP, T106 + .2, .3, .4)
put(TH, w(74, 'lie') + .1, .35, .5)
for i in range(3): put(TH, ST - .9 + i * .35, .22 + .07 * i, .3)
put(TH, ST, .5, .5)
put(TH, DP + .2, .4, .5)
put(TAP, WK + 2.4, .18, .4)
put(WD, GI + .05, .2, .3)
put(WH + 'deep_air_woosh_mixkit2604.mp3', T110 + .1, .26, 2.2, .8)
SILENCE = []
