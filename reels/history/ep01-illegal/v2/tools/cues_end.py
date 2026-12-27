# the ending's sounds; run by part_mix.py. Under Bix's sip there is only the fire and the sip; the end card has only the fire and a low room
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'; F = LB + 'foley/'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
SNOW = LB + 'story/footsteps_on_the_snow_mixkit539.mp3'; WW = LB + 'story/winter_wind_loop_mixkit1175.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; QW = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3'; POUR = LB + 'kitchen/pouring_water_in_a_glass_mixkit2826.mp3'; CROAK = F + 'creaky_door_open_mixkit195.mp3'; SW = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; FIRE = LB + 'fire/campfire_burning_crackles_mixkit1329.mp3'; BALL = F + 'game_ball_tap_mixkit2073.mp3'; BREAK = LB + 'story/breaking_apart_mixkit3208.mp3'; SCR = LB + 'paper/pages_of_paper_moving_mixkit2386.mp3'
z88 = s0(88) - .15; zB = w(89, 'things') - .15; zT = s1(89) + .25; z90 = s0(90) - .25; z90b = w(90, 'i') - .3; z91 = s0(91) - .35; z92 = s0(92) - .2; z93 = s0(93) - .25; z94 = s0(94) - .4; z95 = s0(95) - .25; z96 = s0(96) - .15
PB = [zB, w(89, 'love') - .19, w(89, 'very') - .03, w(89, 'ban') + .02]; fix = w(90, 'people') - .1; dry = w(87, 'work') + .02; op = w(93, 'coffee') - .05; pour = w(93, 'back') + .05; sip = s1(94) + .3
amb = bed(FAIR, [(0, 0), (z88 - .5, 0), (z88 + .2, .7), (zB, 1.1), (zT + .4, .9), (zT + .7, .15), (z90 - .1, .1), (z90, 0), (fix, 0), (fix + .2, .5), (z91 - .1, .3), (z91, 0), (op, 0), (op + .2, .7), (z94 - .1, .4), (z94, 0), (z95, 0), (z96 + 1, .22), (END - 1.5, .2), (END, 0)], .034)
bed(FIRE, [(0, 0), (z90, 0), (z90 + .1, .7), (z90b - .1, .7), (z90b, 0), (z94, 0), (z94 + .2, 1), (END - 1.5, .9), (END, 0)], .028)
put(WD, dry, .35, .6, .05); put(SCR, dry + .05, .3, .4, .05)
for i in range(16): put(TH, z88 + .1 + i * .31, .16, .3, .03)
for t in (w(88, 'twist'), w(88, 'every') + .1, w(88, 'bans') + .1, w(88, 'lost') + .15): put(WD, t, .35, .4, .04)
for p in PB: put(BREAK, p + .16, .35, .6, .04); put(WH, p + .14, .3, .7, .08)
put(CHEER, PB[0] + .3, .3, zT + .6 - PB[0], .3)
put(LB + 'story/twig_breaking_mixkit2945.mp3', z90 - .55, .45, .4, .03)
put(TH, w(90, 'ridiculous') - .05, .4, .5, .03)
put(QW, fix - .2, .3, .5, .08); put(CHEER, fix + .1, .28, 1.7, .15)
bed(LB + 'story/deep_cinematic_wind_hum_mixkit1177.mp3', [(0, 0), (z91, 0), (z91 + .3, .7), (z92, 1), (z93, .8), (w(93, 'but'), 0), (END, 0)], .04)
for i in range(13): put(SCR, z92 + .1 + i * .3, .2, .25, .05)
put(BREAK, w(93, 'but') - .05, .35, .6, .04); put(CROAK, op - .05, .4, .6, .05); put(POUR, pour + .05, .4, z94 - pour - .1, .15)
put(LB + 'foley/sip_hot_drink_mixkit153.mp3', sip, .5, 1.1, .04); put(TH, z95 - .5, .15, .3, .03)
put(LB + 'cartoon/explainer_video_pops_whoosh_light_pop_mixkit3005.mp3', w(96, 'subscribe'), .2, .5, .05)
SILENCE = []
