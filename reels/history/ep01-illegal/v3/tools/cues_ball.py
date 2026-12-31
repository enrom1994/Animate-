# the football section's sounds; run by part_mix.py. No bells or chimes.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; MORN = LB + 'ambience/morning_sound_in_a_garden_mixkit2464.mp3'; PAP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; STEP = F + 'heavy_grass_step_mixkit1922.mp3'; DOOR = F + 'door_hard_shut_mixkit196.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
def BALL(t, g=1): put(TH, t, .22 * g, .35, .05)
e1 = w(29, 'and') - .1; e3 = 5.95; e4 = w(30, 'banned') - .25; e5 = w(30, 'for') - .12; e6 = w(30, 'and') - .12; e7 = s0(31) - .12; e8 = s0(32) - .15; e8b = w(32, 'and') - .1; e9 = s0(33) - .15; e11 = s0(34) - .12; e12 = s0(35) - .2; e12b = w(35, 'and') - .1; e13 = s0(36) - .15; e13b = w(36, 'nobody') - .12; e14 = s0(37) - .15; e15 = s0(38) - .15; e15b = w(38, 'you') - .25; e16 = s0(39) - .15; e16b = w(39, 'which') - .1; e17 = s0(40) - .15; e17b = w(40, 'and') - .1; e18 = s0(41) - .15
amb = bed(MORN, [(0, .5), (e1, .8), (5.0, .8), (5.4, 0), (e13b, 0), (e13b + .2, .5), (e14, 0), (e17, 0), (e17 + .2, .8), (END, .5)], .012) + bed(FAIR, [(0, 0), (5.2, 0), (e3, 1), (e4, .9), (w(30, 'banned') + .3, .4), (e5, .4), (e5 + .1, 1), (e6, .9), (e6 + .1, .35), (e7, .3), (e7 + .06, 0), (e13b, 0), (e13b + .1, .9), (e14 - .1, .9), (e14, 0), (e15, 0), (e15 + .1, 1), (e15b, .5), (e16, 0), (e16b, 0), (e16b + .1, .8), (e17, .6), (w(40, 'banned') + .1, .15), (e17b, 0), (END, 0)], .028)
for k in (3.1, 3.5, 3.9, 4.25): BALL(k, .8)
put(SW, 5.3, .3, 1.6, .5); put(TH, e3 + .7, .5, 1.2, .05)
STAMP(w(30, 'banned') + .3, .9)
for k in range(4): BALL(e5 + .1 + k * .46)
for k in range(7): put(STEP, e6 + .2 + k * .42, .16, .4, .05)
put(DOOR, e7 + .22, .7, 2.2, .1)
for d in (.55, 1.4, 2.25, 3.1): put(WD, e8 + d, .3, .5, .05)
put(DOOR, e9 + .1, .12, .6, .05)
for k in range(5): put(WD, w(35, 'win', 1) + .3 + k * .13, .09, .2, .03)
put(PAP, w(35, 'practice') - .02, .2, .4, .1)
STAMP(w(37, 'ban') + .15, .9)
put(PAP, w(38, 'playing') + .3, .5, .7, .1); STAMP(w(38, 'ban') + .15, 1)
for i in range(0, 33, 2): put(WD, e16 + .2 + i * (e16b - e16 + .5) / 33, .1, .2, .03)
BALL(w(39, 'worked') + .1, 2)
STAMP(w(40, 'banned') + .1, .8); put(WD, e17b + .77, .12, .2, .03); STAMP(w(40, 'case') + .05, .7)
for k in range(5): put(STEP, e18 + .3 + k * .6, .14, .4, .05)
put(PAP, w(41, 'little') + .7, .2, .5, .1)
SILENCE = []
