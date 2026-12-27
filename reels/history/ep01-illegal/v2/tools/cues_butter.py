# margarine's sounds; run by part_mix.py. Pouring, a crowd, one stamp for the ban and one for MONEY
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
POUR = LB + 'kitchen/pouring_water_in_a_glass_mixkit2826.mp3'; MUD = LB + 'foley/squishing_a_soggy_cloth_shirt_mixkit3167.mp3'; STEP = LB + 'foley/heavy_grass_step_mixkit1922.mp3'; CLOTH = LB + 'foley/cloth_slide_out_mixkit1898.mp3'; PAGE = LB + 'paper/browsing_book_by_pages_mixkit1099.mp3'
crime = w(32, 'crime') + .12; d30 = s0(29) - .2; d31 = s0(30) - .2; pour = w(30, 'began') - .12; shop = w(30, 'it', 1) - .12; d32 = s0(31) - .2; d33 = s0(32) - .2; d34 = s0(33) - .25; d35 = s0(34) - .2; d36 = s0(35) - .2; d37 = s0(36) - .2; pink = w(36, 'pink') - .3; back = w(36, 'nobody') + .05; money = w(37, 'money') + .12
amb = bed(FAIR, [(0, .75), (d30 - .1, .7), (d30, 0), (shop - .05, 0), (shop + .1, 1.1), (d32 - .1, .9), (d32, 0), (d34, 0), (d34 + .3, .35), (d35 - .1, .35), (d35, 0), (d37, 0), (d37 + .3, .5), (back - .05, .5), (back + .15, .1), (END, .1)], .032)
for i in range(6): put(STEP, w(28, 'but') - .2 + i * .3, .16, .3, .05)
for x in ('white', 'plain', 'pale'): put(MUD, w(29, x) + .02, .3, .35, .05)
put(POUR, pour, .4, w(30, 'yellow') - pour + .5, .1); put(TH, shop + .5, .2)
for i in range(3): put(TH, w(31, 'wisconsin') + .3 + i * .13, .25, .4, .04)
STAMP(crime, 1.05); put(WH, crime - .2, .2, .8, .3)
put(CLOTH, w(33, 'white') - .1, .25, .8, .2); put(PP, w(33, 'packet') - .1, .4, .5, .08); put(PAGE, d34 + .6, .22, 1.8, .3); put(PAGE, w(33, 'packet') + .4, .3, 1.8, .3)
for i in range(6): put(MUD, d35 + .3 + i * .72, .24 + .03 * (i % 2), .6, .1)
put(TH, w(35, 'striped') - .1, .25, .5, .05)
put(POUR, pink + .05, .38, 1.1, .1); put(CLOTH, back, .35, .7, .1)
for i in range(4): put(STEP, back + .03 + i * .05, .2, .3, .04)
STAMP(money, 1.0)
SILENCE = [(crime - .24, crime - .02)]
