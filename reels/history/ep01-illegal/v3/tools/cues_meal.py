# breakfast sounds; run by part_mix.py. No bells or chimes.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; WHO = LB + 'whoosh/air_woosh_mixkit1489.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; MORN = LB + 'ambience/morning_sound_in_a_garden_mixkit2464.mp3'; CLO = F + 'cloth_slide_out_mixkit1898.mp3'; PAP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; CL = F + 'quick_switch_click_mixkit2582.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
m9 = w(7, 'the', 1) - .15; tB = w(7, 'bread') + .05; m10 = s0(8) - .15; tSh = w(8, 'save') - .3; m12 = s0(10) - .15; m12b = w(10, 'her') - .1; m12c = w(10, 'and', 1) - .1; m13 = s0(11) - .15; tUp = w(11, 'official') + .15; m14 = s0(12) - .15; tBu = w(12, 'got') + .02; m15 = s0(13) - .15; tT2 = w(14, 'margarine') + .1; m17 = s0(15) - .15; tSt = w(15, 'banned'); m19 = s0(17) - .15; m20 = w(17, 'and') - .12; m21 = s0(18) - .15
amb = bed(MORN, [(0, .6), (tB, .6), (tB + .4, 0), (m15 - .1, 0), (m15 + .3, .5), (m17 - .1, .5), (m17, 0), (m20, 0), (m20 + .3, .5), (END, .5)], .012) + bed(FAIR, [(0, 0), (m12b - .05, 0), (m12b + .1, .7), (m12c, 0), (m14, 0), (m14 + .15, .9), (m15 - .2, .8), (m15, 0), (m17, 0), (m17 + .2, .4), (tSt, .4), (tSt + .1, 0), (END, 0)], .028)
put(SW, tB + .35, .3, 1.6, .5)
put(CL, m9 + .3, .35, .4, .05); put(F + 'mechanical_tool_click_mixkit1131.mp3', m9 + .32, .2, .4, .05)
put(CLO, tSh + .3, .35, 1.2, .3); put(TH, tSh + .42, .12, .8, .05)
put(PAP, w(10, 'new') + .05, .25, .8, .2)
for k in range(5): put(WHO, m12b + .5 + k * .75, .12, .8, .3)
for k in range(5): put(CLO, m12c + .3 + k * .6, .2, .5, .2)
put(F + 'tape_measure_extend_mixkit810.mp3', tUp + .2, .22, .6, .2)
put(CL, w(11, 'toast') - .05, .4, .4, .05)
for k in range(6): put(TH, m14 + .2 + k * .36, .16, .5, .05)
put(TH, tBu, .75, 1.6, .05); put(F + 'door_hard_shut_mixkit196.mp3', tBu + .02, .4, 1.2, .1)
put(LB + 'kitchen/pot_lid_close_mixkit1802.mp3', m15 + .1, .1, .5, .05)
put(SW, tT2 + .2, .2, 1.2, .4); put(LB + 'fire/campfire_burning_crackles_mixkit1329.mp3', w(14, 'as') + .15, .12, 1.6, .1)
STAMP(tSt, .8)
for x in (w(16, 'try'), w(16, 'selling'), w(16, 'pink', 1)): put(PAP, x + .05, .16, .5, .1)
put(F + 'heavy_grass_step_mixkit1922.mp3', w(16, 'toast') + .1, .3, .5, .1)
put(PAP, m20 + .15, .22, .6, .15); put(F + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', m20 + 1.0, .1, 1.4, .3)
SILENCE = []
