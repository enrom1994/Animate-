# the coffee and power section's sounds; run by part_mix.py. The room stops dead at the print, as in the shot
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'; F = LB + 'foley/'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
SNOW = LB + 'story/footsteps_on_the_snow_mixkit539.mp3'; WW = LB + 'story/winter_wind_loop_mixkit1175.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; QW = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3'; POUR = LB + 'kitchen/pouring_water_in_a_glass_mixkit2826.mp3'; CROAK = F + 'creaky_door_open_mixkit195.mp3'; SW = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; FIRE = LB + 'fire/campfire_burning_crackles_mixkit1329.mp3'; BALL = F + 'game_ball_tap_mixkit2073.mp3'; BREAK = LB + 'story/breaking_apart_mixkit3208.mp3'; SCR = LB + 'paper/pages_of_paper_moving_mixkit2386.mp3'
v80 = s0(80) - .2; v81 = s0(81) - .2; cut = s1(82) - .1; v83 = s0(83) - .25; v84 = s0(84) - .2; v85 = s0(85) - .18; v86 = s0(86) - .22; stop = w(79, 'back') + .05; lamp = w(80, 'began') + .1; pin = w(84, 'tried') + .05; cupT = w(86, 'open') + .02
amb = bed(FAIR, [(0, 0), (lamp, 0), (lamp + .3, .5), (v81, .35), (v81 + 1, .6), (w(81, 'it', 1), 1), (cut - .02, 1.5), (cut, 0), (v83 - .05, 0), (v83 + .2, .5), (w(83, 'banned') - .1, .5), (w(83, 'banned'), .1), (v84 - .05, .1), (v84, 0), (v85, 0), (v85 + .1, 1), (v86, .8), (END, .8)], .034)
bed(FIRE, [(0, 0), (.4, .8), (v80, .9), (v81, .7), (cut - .02, .5), (cut, 0), (END, 0)], .022)
put(SCR, .05, .2, stop, .2); put(TH, stop, .22, .35, .03); put(PP, stop + .5, .2, .4, .08)
bed(LB + 'story/deep_cinematic_wind_hum_mixkit1177.mp3', [(0, 0), (v80, 0), (v80 + .5, .8), (lamp - .1, 1), (lamp + .1, 0), (END, 0)], .04)
put(QW, lamp - .02, .35, .6, .1)
STAMP(cut, 1)
for t in (w(83, 'banned'), w(83, 'again') + .1, w(83, 'again', 1) + .1, w(83, '1512') + .3, w(83, '1524') + .2): put(DR, t, .55, .8, .06)
for t in (w(83, 'houses') + .1, w(83, 'again') + .55, w(83, 'that') + .1, w(83, 'to') + .2): put(CROAK, t, .3, .35, .06)
for i in range(3): put(TH, v84 + .1 + i * .26, .25, .3, .03)
STAMP(pin, .7); put(PP, pin - .15, .4, .5, .06)
put(LB + 'ambience/audience_light_applause_mixkit354.mp3', v86 + .2, .1, 1.6, .3)
put(TH, cupT, .5, .5, .03); put(LB + 'water/water_splash_mixkit1311.mp3', cupT + .02, .1, .4, .05)
SILENCE = [(cut + .75, v83 - .1)]
