# "Morning"; run by part_mix.py. No bell: her hands count in silence
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; WH = LB + 'whoosh/'
T78, T80, TDR, TNT = w(53, 'five') - .32, s0(55) - .15, w(55, 'but') - .1, w(55, 'this') - .05; T82, FZ, T83, T84, T85, T86 = s0(56) - .2, w(56, 'which') - .25, w(56, 'rivers') - .2, s0(57) - .2, w(57, 'and') - .1, w(58, 'late') - .12; BR, T87, T88, GP = w(58, 'breaks') - .06, w(58, 'and') - .15, s0(59) - .2, w(59, 'past')
amb = bed(wind, [(0, .3), (T78, .3), (T78 + .1, .08), (T80, .1), (TDR, .1), (TDR + .15, 1.1), (TNT, .8), (T82 - .05, .6), (T82, .9), (T83, .7), (T84, .6), (T85, .3), (T86, .45), (BR, .2), (T88, .2), (GP - .3, .3), (GP + .6, .9), (END, .9)], .045)
for q in ('one', 'two', 'three', 'four', 'five'): put(TH, w(52, q), .12, .3)
put(TH, T80 + .1, .3, .6); put(WH + 'transition_windy_swoosh_mixkit1474.mp3', TDR - .03, .3); put(TH, TDR + .2, .25, .6)
for i in range(8): put(WD, TNT + .12 + i * .17, .15, .3)
put(TH, FZ + .3, .5, .8); put(LB + 'foley/on_or_off_light_switch_tap_mixkit2585.mp3', w(56, 'freezer') - .13, .35, .5)
for i in range(6): put(WD, T83 + 1.3 + i * .36, .07, .25)
for i in range(10): put(F + 'snap_322411.mp3', w(57, 'kills') + .1 + i * .13, .08)
put(F + 'crack_443293.mp3', BR + .02, .75); put(F + 'glass_566446.mp3', BR + .2, .2, 1.2)
for i in range(6): put(TH, T87 + .1 + i * .27, .12, .3)
FA = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; put(FA, T80 + .35, .07, min(1.6, TDR - T80)); put(FA, T88 + .4, .07, 1.8)
SILENCE = []
