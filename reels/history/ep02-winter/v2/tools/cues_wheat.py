# "The black wheat"; run by part_mix.py. No bell
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; WH = LB + 'whoosh/'
BK, IC, T92, G0, T93, TR = w(61, 'black') - .08, w(62, 'killed') - .1, w(62, 'that') - .2, w(62, 'most') - .1, s0(63) - .2, w(63, 'so') - .1
T94, SX, T95, STP, T96, T97, T98, T99, T100 = s0(64) - .2, w(64, 'six') - .1, w(64, 'hungry') - .25, w(64, 'stop') + .1, s0(65) - .2, w(65, 'you') - .2, s0(66) - .2, s0(67) - .2, w(67, 'he') - .2
amb = bed(wind, [(0, .7), (BK - .1, .6), (BK, .12), (s0(62) - .3, .12), (s0(62), .4), (IC, 1.3), (T92, .6), (T93, .7), (TR, 1.3), (T94 - .05, .9), (T94, .05), (T95 - .05, .05), (T95, .5), (T96 - .05, .5), (T96, .1), (END, .1)], .045)
put(TH, BK + .03, .35, .7)
put(F + 'crack_443293.mp3', IC + .02, .6); put(F + 'glass_566446.mp3', IC + .1, .2, 1.0)
for i in range(6): put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', G0 + i * .15, .07, .3)
put(WH + 'transition_windy_swoosh_mixkit1474.mp3', TR - .05, .35)
P0 = w(64, 'price') + .2
for i in range(6): put(TH, (T94 + .37) if i == 0 else P0 + (SX - P0) * i / 5 + .12, .16, .3)
for i in range(4): put(WD, T95 + .1 + i * .22, .13, .25)
for q in ('baking', 'bread'): put(TH, w(65, q) + .04, .22, .4)
put(F + 'snap_546121.mp3', w(65, 'acorns') + .05, .22)
for i in range(3): put(F + 'snap_322411.mp3', w(65, 'fern', 0) + .15 + i * .5, .12)
for i in range(4): put(WH + 'quick_air_woosh_mixkit2605.mp3', w(66, 'one') + i * .5, .07, .3)
for a in (T99 + .15, w(67, 'get') + .1, w(67, 'keeps') + .05): put(TH, a + .12, .18, .3)
put(F + 'snap_322411.mp3', w(68, 'believe') + .25, .3)
SILENCE = []
