# the coffee house's sounds; run by part_mix.py. No bells or chimes.
import glob
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; DOOR = F + 'door_hard_shut_mixkit196.mp3'; SPL = LB + 'water/water_splash_mixkit1311.mp3'; CL = F + 'cloth_slide_out_mixkit1898.mp3'
def one(n): return LB + glob.glob(f'../../../../.claude/kit/sfx/library/*/{n}')[0].split('/library/')[1]
WIND = one('winter_wind_loop_mixkit1175.mp3'); STEPS = one('footsteps_on_the_snow_mixkit539.mp3'); RAIN = one('heavy_rain_ambience_mixkit1262.mp3'); MATCH = one('fire_match_lighting_mixkit2590.mp3'); FIREB = one('campfire_burning_crackles_mixkit1329.mp3'); SWP = one('sweeping_glass_debris_mixkit172.mp3')
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
n74 = s0(58) - .14; n74b = w(58, 'but') - .1; n74c = w(58, 'so') - .12; n76 = s0(59) - .2; n77 = w(59, 'and') - .12; n78 = s0(60) - .18; n78b = w(60, 'because') - .1; n79 = s0(61) - .15; n79b = w(61, 'because') - .1; n80 = s0(62) - .12; n81 = s0(63) - .14; n81b = w(63, 'i') - .1; n81c = w(63, 'people') - .12; n82 = s0(64) - .2; n82b = w(64, 'even') - .1; n83 = s0(65) - .25
walk = n78 - .9 - n77; tL = w(60, 'rooms'); tP = w(63, 'stop') - .05; tH = n81c + .75; tSl = w(64, 'meant') - .25; tSt = w(64, 'it') + .06; tM = w(65, 'somebody') + .1; tF = w(65, 'fire') - .1; t9 = w(62, 'about') + .05
amb = bed(FAIR, [(0, .1), (n74 - .1, .2), (n74, .5), (n74b, .45), (n74b + .2, .2), (n76 - .1, .25), (n76, .9), (n77, .9), (n77 + walk * .35, .5), (n77 + walk * .7, .2), (n77 + walk * .9, 0), (n78b, 0), (tL + .05, .1), (tL + .15, .5), (n79 - .05, .4), (n79, .2), (n79b, .8), (n80, .5), (t9, .4), (t9 + .1, 0), (n81, 0), (n81 + .1, .3), (n81b, .1), (n81c, .4), (tH, .9), (n82 - .05, .8), (n82, .25), (tSl + .1, .2), (tSl + .18, 0), (END, 0)], .03) + bed(WIND, [(0, .8), (n74 - .05, .4), (n74, 0), (n78, 0), (n78 + .1, .5), (n78b, 0), (tSl, 0), (tSl + .4, .7), (n83 - .1, .7), (n83, 0), (END, 0)], .014) + bed(RAIN, [(0, 0), (n79, 0), (n79 + .1, 1), (n79b, .35), (n80 - .05, .3), (n80, 0), (END, 0)], .02) + bed(FIREB, [(0, 0), (n74, .4), (n78, .1), (n80, .3), (n82, 0), (tF, 0), (tF + .4, 1.4), (END, 1.4)], .016)
put(STEPS, .05, .22, n74 - .1, .1)
put(CL, w(58, 'held') - .12, .3, .8, .1); put(TH, w(58, 'held') + .1, .3, .5, .04)
for i in range(6): put(TH, n77 + .12 + i * walk / 6, .16, .25, .03)
put(CL, w(60, 'grew') + .1, .14, .8, .1)
for i in range(3): put(F + 'game_ball_tap_mixkit2073.mp3', tL + .55 + i * .22, .12, .12, .02)
put(WH, n80 + .5, .16, .9, .2)
put(SW, tP, .3, 1.3, .3); put(SPL, tP, .34, 1.2, .06); put(TH, tP, .4, .7, .04)
put(CL, n81c + .1, .2, .6, .08); put(TH, tH, .28, .4, .04)
put(DOOR, tSl + .12, .6, 1, .06); STAMP(tSt, .9)
for i in range(8): put(CL, n82b + .15 + i * .63, .09, .5, .1)
put(MATCH, tM - .05, .4, 1.4, .05)
SILENCE = []
