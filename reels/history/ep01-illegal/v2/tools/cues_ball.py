# football's sounds; run by part_mix.py. Kicks are dull leather, the crowd stops dead when the stamp lands.
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
def KICK(t, g=.45): put(KI, t, g, .5, .05)
ban = w(10, 'banned') + .28; tc = w(10, 'in', 1) - .1; a11 = s0(11) - .2; a12 = s0(12) - .2; slam = w(12, 'crime') + .1; k2 = w(12, 'play') + .2; cell = w(12, 'and') - .1; bars = w(12, 'prison') + .05; a15 = s0(14) - .2; ft = w(14, 'football') + .2; gf = w(14, 'golf') + .2; a16 = s0(15) - .15; a17 = s0(16) - .2; foe = w(16, 'and') - .1; war = w(17, 'war') + .1; a19 = s0(18) - .2; a20 = s0(19) - .2; k3 = w(19, 'which') - .25
amb = bed(FAIR, [(0, 1.1), (1.7, .7), (ban - .05, .7), (ban, 0), (a11, 0), (a11 + .1, 1.6), (a12 - .1, 2.0), (a12, 0), (a17, 0), (a17 + .3, .7), (foe, .45), (foe + .7, 0), (a19, 0), (a19 + .3, .7), (a20, .7), (END, .8)], .034) + bed(wind, [(0, 0), (cell, 0), (cell + .2, .3), (a15, .5), (a16, .5), (a17, .3), (foe + .4, 1.6), (war - .3, 1.3), (war, .2), (a19, 0), (END, 0)], .04)
KICK(1.25, .6); STAMP(ban, 1.1)
for i in range(6): put(DR, a11 + .5 + i * .42, .16 + .03 * i, .35, .05)
put(WH, w(11, 'much') + .05, .4, 1.5, .5)
put(KI, slam, .5, .6, .05); put(TH, slam, .7)
KICK(k2); put(CELL, bars, .7, 2.2, .25)
for x in (s0(14) + .75, s0(14) + 1.75, s0(14) + 2.6): KICK(x, .3)
put(WD, s0(14) + 2.35, .22, .3, .03)
STAMP(ft, .85); STAMP(gf, .85)
for i in range(6): put(KI, a16 + (130 + i * 235) / 330, .22, .4, .05)
for i in range(5): KICK(a17 + .05 + i * 1.3 if a17 + i * 1.3 < foe else a17, .22)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', war - .28, .3, 2, .8)
STAMP(war, 1.25); put(LB + 'impact/movie_impact_intro_presentation_mixkit2902.mp3', war, .45, 2.6, .1)
put(WD, a19 + .2, .5, .8, .05)
for i in range(1, 32): put(PP, a19 + .2 + i * (a20 - a19 - .75) / 32, .13 + .03 * (i % 3), .22, .06)
for i in range(4): KICK(a19 + 1.25 * (i + 1), .2)
KICK(k3, .6); put(KI, k3 + .32, .5, .5, .05); put(CHEER, k3 + 1.0, .3, 3.2, .8)
put(LB + 'foley/cloth_slide_out_mixkit1898.mp3', w(19, 'kept') + .05, .3, .8, .3)
SILENCE = []
