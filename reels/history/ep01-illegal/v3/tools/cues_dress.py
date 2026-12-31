# the shirt section's sounds; run by part_mix.py. No bells or chimes.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; WHO = LB + 'whoosh/air_woosh_mixkit1489.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; MORN = LB + 'ambience/morning_sound_in_a_garden_mixkit2464.mp3'; CLO = F + 'cloth_slide_out_mixkit1898.mp3'; PAP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; STEP = F + 'heavy_grass_step_mixkit1922.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
tG = w(20, 'shirt') + .05; d2 = w(20, 'you', 1) + .05; d3 = s0(21) - .15; d4 = w(21, 'and') - .15; d5 = s0(22) - .15; d5b = w(22, 'and') - .12; d6 = s0(23) - .15; d7 = w(23, 'and') - .12; d8 = s0(24) - .15; d9 = s0(25) - .15; d10 = w(25, 'so') - .1; d11 = s0(26) - .15; d12 = s0(27) - .15; d13 = s0(28) - .15; tS = w(27, 'made') - .05; tGo = w(26, 'gone') - .1
amb = bed(MORN, [(0, .6), (tG, .6), (tG + .4, 0), (END, 0)], .012) + bed(FAIR, [(0, 0), (d2 - .1, 0), (d2 + .3, .4), (d3, .4), (d3 + .1, .15), (d4 - .1, .15), (d4, 1), (d5, .9), (d5 + 1.2, .25), (d5b, .5), (d6 - .05, .5), (d6, .25), (d7, .25), (d7 + .3, .7), (d8 - .1, .5), (d8, 0), (d9, 0), (d9 + .2, .35), (d11, .3), (d11 + .1, 0), (d13, 0), (d13 + .4, .45), (END, .1)], .028)
put(CLO, tG + .05, .3, .8, .2); put(SW, tG + .35, .3, 1.6, .5)
for k in range(12): put(STEP, d4 + .1 + k * .27, .16, .4, .05)
for k in range(4): put(STEP, d5 + .1 + k * .3, .16, .4, .05)
for k in (d6 + .5, d6 + 1.35, w(23, 'attacked') + .05): put(TH, k, .5, 1.2, .05)
put(F + 'door_hard_shut_mixkit196.mp3', d7 + .1, .22, 1.2, .1)
STAMP(w(23, 'banned') + .1, .9)
put(PAP, w(24, 'hole') - .05, .35, .6, .1)
put(CLO, w(25, 'bring') - .1, .2, .6, .2)
for k in range(8): put(WD, d10 + .12 + k * .3, .13, .3, .03)
put(F + 'wood_hard_hit_stamp_mixkit2182.mp3', w(26, 'leaned') + .1, .12, .4, .05)
put(PAP, tGo - .1, .35, .8, .15); put(WHO, tGo, .16, .8, .3)
STAMP(tS, .8); put(SW, tS + .7, .3, 1.6, .5)
SILENCE = []
