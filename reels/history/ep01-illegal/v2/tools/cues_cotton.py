# cotton's sounds; run by part_mix.py. The mills are BUILT: sawing, planks and hammers, never machines
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
SEA = LB + 'ambience/sea_waves_ambience_mixkit1189.mp3'; BUILD = LB + 'ambience/wooden_construction_assembly_ambience_mixkit797.mp3'; CLOTH = LB + 'foley/cloth_slide_out_mixkit1898.mp3'; STEP = LB + 'foley/crunchy_road_fast_walking_loop_mixkit1274.mp3'; RIP = LB + 'paper/stiff_paper_book_paging_mixkit1103.mp3'; CREAK = LB + 'foley/creaky_closing_wood_door_mixkit189.mp3'
h40 = s0(39) - .2; h40b = w(39, 'ships') - .12; h40c = w(39, 'into') - .1; h41 = s0(40) - .2; h41b = w(40, 'crowds') - .12; h41c = w(40, 'just') - .05; h42 = s0(41) - .2; h42b = w(41, 'so') - .12; b1 = w(41, 'banned') + .26; h43 = s0(42) - .15; b2 = w(42, 'banned') + .26; h44 = s0(43) - .15; h45 = s0(44) - .15; h46 = s0(45) - .18; h47 = s0(46) - .2
amb = bed(FAIR, [(0, .5), (w(38, 'wrong') - .1, .35), (h40 - .05, .2), (h40, 0), (h40c, 0), (h40c + .2, .7), (h41, .9), (h41 + .1, 1.7), (h42 - .1, 1.5), (h42, .8), (h42b, .4), (h43, 0), (h44, 0), (h44 + .2, .5), (h45, .4), (h45 + .3, .7), (h46, 0), (END, 0)], .032) + bed(SEA, [(0, 0), (h40b, 0), (h40b + .2, .9), (h40c, .5), (h41, .1), (h41 + .1, 0), (h42b, 0), (h42b + .2, .4), (h43 - .1, .3), (h43, 0), (h44, 0), (h44 + .2, .35), (h45, 0), (END, 0)], .035) + bed(BUILD, [(0, 0), (h46, 0), (h46 + .15, 1.2), (h47 - .3, 1.1), (h47 + .4, .35), (w(46, 'stop') - .1, .3), (w(46, 'stop'), 0), (END, 0)], .06)
put(STEP, .1, .1, w(38, 'attacked'), .3)
put(CLOTH, w(39, 'years') - .05, .45, .9, .2); put(WH, h40b - .3, .3, 1.2, .5); put(TH, h40c + .95, .5, .7, .05)
put(STEP, h41b, .4, h42 - h41b - .3, .15); put(RIP, h41b + .62, .5, .4, .05); put(CREAK, h41c + .2, .2, .9, .2); put(CLOTH, h41c + 1.05, .3, .6, .1)
STAMP(b1, 1.05); put(CLOTH, w(41, 'cloth') + .6, .22, 1.2, .3)
STAMP(b2, 1.15); put(WH, b2 - .2, .2, .8, .3)
for i in range(4): put(WD, h44 + 1.0 + i * .75, .1, .3, .05)
for i in range(3): put(CLOTH, h45 + (.95, 1.85, 2.7)[i], .22, .5, .1)
for k in range(14):
    if h46 + .14 + k * .28 < h46 + 4.0: put(WD, h46 + .14 + k * .28, .26 + .06 * (k % 2), .22, .02)
for d in (0, .5, .95, 1.5): put(TH, h46 + .15 + d + 1.45, .3, .6, .05)
put(TH, w(46, 'stop') + .5, .16)
SILENCE = []
