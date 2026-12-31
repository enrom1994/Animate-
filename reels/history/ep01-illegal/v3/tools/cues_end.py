# the ending's sounds; run by part_mix.py. No bells or chimes; nothing but room tone on the end card.
import glob, json, os
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; CL = F + 'cloth_slide_out_mixkit1898.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; MORN = LB + 'ambience/morning_sound_in_a_garden_mixkit2464.mp3'; TAP = F + 'game_ball_tap_mixkit2073.mp3'; LID = LB + 'kitchen/pot_lid_close_mixkit1802.mp3'; POUR = LB + 'kitchen/pouring_water_in_a_glass_mixkit2826.mp3'
m86 = s0(68) - .3; m87 = s0(69) - .35; m87a = w(69, 'the') - .12; m87c = w(69, 'nobody') - .12; m87d = w(69, 'and') - .12; m90 = s0(72) - .35; m91 = w(72, 'tell') - .15; tL5 = w(67, 'only') + .02; tE5 = w(67, 'bed') + .05; tJ = w(69, 'sliced') - .05; tOk = w(69, 'have') + .1; tTu = w(71, 'turns'); tDn = w(71, 'cup') + .02
m84b_put = json.load(open('shots_end.json'))['shots'][1][0] - .75 if os.path.exists('shots_end.json') else 1.9
amb = bed(MORN, [(0, 0), (m86, 0), (m86 + .2, .9), (m87, 1), (m90, 1), (m91 + .5, .7), (END - 1.2, .6), (END, 0)], .013) + bed(FAIR, [(0, 0), (m86, 0), (m86 + .3, .6), (m87 - .1, .6), (m87, 0), (m87c, 0), (m87c + .1, .3), (m87d, 0), (END, 0)], .02)
for i in range(4): put(TH, .15 + i * .62, .16, .3, .03)
for x, g in (('shirt', .1), ('prison', .3), ('chess', .3)): put(LID if x == 'prison' else TAP if x == 'chess' else CL, w(66, x), g * .7, .4, .04)
put(CL, tL5, .28, .8, .06); put(CL, tE5, .16, .5, .05)
for q in (m86 + .2, w(68, 'ball'), w(68, 'coffee') + .2): put(TAP, q, .3, .3, .03)
put(CL, m87 + .3, .2, .7, .08); put(WD, tJ, .14, .35, .03)
tL7 = w(69, 'finally') - .02; put(CL, tL7, .08, .4, .06); put(POUR, tL7 + .44, .22, .9, .08); put(LID, tL7 + 1.65, .1, .3, .04)
put(CL, tTu - .2, .16, .6, .08); put(TH, tTu + .4, .28, .4, .04)
put(TH, tDn, .36, .6, .04); put(LID, tDn, .1, .3, .03)
put(TH, m91 + .6, .2, .4, .04)
put(WD, m84b_put, .16, .4, .04)
SILENCE = []
