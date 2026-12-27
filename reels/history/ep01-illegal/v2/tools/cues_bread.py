# sliced bread's sounds; run by part_mix.py. No bells or chimes
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
PEEL = LB + 'paper/paper_slide_mixkit1530.mp3'; CLOTH = LB + 'foley/cloth_slide_out_mixkit1898.mp3'; PAGE = LB + 'paper/page_turn_single_mixkit1104.mp3'; PLATE = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'
ban = w(21, 'banned') + .26; drop = s0(22) - .2 + .55; knife = w(22, 'save') - .1; a24 = s0(23) - .2; gave = w(26, 'gave'); sv = w(27, 'saved')
amb = bed(FAIR, [(0, .5), (1.6, .3), (1.9, 0), (s0(24) + 1.2, 0), (s0(24) + 1.7, .7), (s1(24), .6), (s1(24) + .3, 0), (END, 0)], .03)
put(TH, 1.98, .5, .7, .05); put(CLOTH, w(20, 'sliced') - .1, .3, .7, .1); put(PLATE, w(20, 'sliced') + .02, .3, .5, .05)
STAMP(ban, 1.0)
put(CLOTH, drop - .2, .6, 1.2, .2); put(TH, drop + .42, .3, .6, .05); put(PP, knife + .1, .25, .4, .05)
for i in range(6): put(PP, a24 + .35 + i * .36, .14 + .02 * (i % 2), .22, .05)
put(PP, s0(24) + .3, .25, .5, .1); put(PEEL, w(24, 'new') - .1, .3, .8, .2)
put(CLOTH, gave - .5, .5, 1.2, .2); put(PAGE, s0(26) - .02, .4, .5, .08); put(PAGE, w(26, 'gave') - 1.4, .4, .5, .08)
put(LB + 'foley/money_bag_drop_mixkit1989.mp3', sv - .5, .28, .8, .1); put(PLATE, sv + .1, .4, .5, .05)
SILENCE = []
