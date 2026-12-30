# the opening's sounds; run by part_mix.py. No bells or chimes.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; MORN = LB + 'ambience/morning_sound_in_a_garden_mixkit2464.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
kill = w(1, 'killed'); nail = w(2, 'banned') - .1; down = w(2, 'so') - .1; c4 = s0(3) - .15; c5 = s0(4) - .15; tT = w(5, 'touch') + .1; tS = w(5, 'banned') + .05; c7 = s0(6) - .15; c7b = w(6, 'so') - .1; setd = w(2, 'down') + .08
amb = bed(FAIR, [(0, .55), (kill - .05, .55), (kill + .1, 0), (tT + .1, 0), (tT + .5, .5), (tT + 1.1, .5), (tT + 1.3, .12), (tS + .3, .12), (tS + .4, 0), (END, 0)], .03) + bed(fire, [(0, .5), (c4 - .1, .5), (c4, 0), (END, 0)], .012) + bed(MORN, [(0, 0), (c5 - .1, 0), (c5 + .4, .7), (tT + .1, .7), (tT + .4, 0), (tS + .3, 0), (tS + .7, .6), (END, .6)], .012)
put(TH, kill + .04, .5, 1.6, .05)
for k in (.55, 1.25, 1.95): put(F + 'metal_hammer_hit_mixkit833.mp3', nail + k, .3, .5, .04)
put(LB + 'kitchen/pot_lid_close_mixkit1802.mp3', setd, .16, .4, .04)
for x in ('coffee', 'sliced', 'football', 'christmas'): STAMP(w(3, x) + .3, .75)
put(SW, tT + .4, .32, 1.6, .5); put(WH, tS + .3, .3, 1.2, .4)
put(F + 'wood_hard_hit_stamp_mixkit2182.mp3', tS + .42, .12, .4, .04)
put(F + 'cloth_slide_out_mixkit1898.mp3', w(6, 'but') + .6, .16, 1.2, .3)
SILENCE = [(s1(1) + .12, s0(2) - .05)]
