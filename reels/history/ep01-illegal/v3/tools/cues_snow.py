# the Christmas section's sounds; run by part_mix.py. No bells or chimes.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; SW = LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; DOOR = F + 'door_hard_shut_mixkit196.mp3'; SPL = LB + 'water/water_splash_mixkit1311.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; TAP = F + 'game_ball_tap_mixkit2073.mp3'
import glob
def one(n): return LB + glob.glob(f'../../../../.claude/kit/sfx/library/*/{n}')[0].split('/library/')[1]
WIND = one('winter_wind_loop_mixkit1175.mp3'); STEPS = one('footsteps_on_the_snow_mixkit539.mp3'); PAGE = one('big_paper_page_turn_mixkit1105.mp3'); RIV = one('river_water_flowing_mixkit2454.mp3'); FIREB = one('campfire_burning_crackles_mixkit1329.mp3')
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
j2 = w(51, "you're") - .15; j3 = w(51, 'and') - .1; j4 = s0(52) - .12; j6 = s0(53) - .15; j7 = w(53, 'and') - .12; j8 = s0(54) - .15; j9 = w(54, 'and') - .1; j10 = s0(55) - .14; j11 = w(55, 'in') - .12; j13 = w(55, 'and') - .1; j14 = s0(56) - .15; tP = j2 + .62; tM = w(53, 'parties') + .12; tH = w(54, 'times') + .02; tIn = w(55, 'boston') + .1
amb = bed(WIND, [(0, .7), (j4, .7), (j4 + .8, 1), (j6 - .05, 1), (j6, 0), (j8, 0), (j8 + .1, .5), (j10, .5), (j10 + .1, .6), (j11, .2), (tIn, .1), (tIn + .3, .5), (j14, .5), (j14 + .1, .9), (END, .8)], .014) + bed(FAIR, [(0, 0), (j6, .12), (j7 - .05, .15), (j7, 1), (tM, .8), (tM + .3, .4), (j8, .6), (j9, .9), (j10 - .1, .9), (j10, 0), (END, 0)], .028) + bed(FIREB, [(0, 0), (j7, 0), (j7 + .1, .8), (j8, 0), (j11, 0), (j11 + .1, .9), (j14 - .1, .7), (j14, 0), (END, 0)], .014) + bed(RIV, [(0, 0), (j10, 0), (j10 + .2, 1), (j11, 0), (END, 0)], .02)
put(STEPS, .05, .22, j2, .1); put(TH, tP, .25, .5, .05); put(STEPS, j3, .2, 1.2, .1)
put(SW, j4 + .2, .3, 1.6, .5)
STAMP(w(52, 'stamp') + .06, 1)
put(PAGE, j6 + .2, .25, .8, .1); put(PAGE, w(53, 'never') - .05, .4, .8, .1)
for i in range(5): put(TH, j7 + .1 + i * .42, .16, .3, .03)
put(TH, tM, .45, .8, .04); put(SPL, tM, .3, .9, .06)
put(DOOR, j8 + .1, .45, 1, .08)
for i in range(7): put(TH, j8 + .4 + i * .2, .14, .25, .03)
put(TH, w(54, 'into') + 1.0, .25, .4, .04)
put(TAP, tH - .75, .4, .3, .03); put(TH, tH - .75, .3, .4, .04); put(TAP, tH, .5, .3, .03); put(TH, tH, .3, .4, .04); put(TH, tH + .42, .45, .6, .04)
put(DOOR, tIn - .1, .5, 1, .08)
for q in (w(55, 'five'), w(55, 'five') + .22, w(55, 'shillings'), w(55, 'to') + .05, w(55, 'anybody') + .15): put(COIN, q, .26, .4, .05)
for i in range(9): put(COIN, j13 + .12 + i * (j14 - j13 - .3) / 9, .18, .3, .04)
SILENCE = []
