# the Christmas section's sounds; run by part_mix.py. No sleigh bells and no chimes (the owner's sound rule)
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'; F = LB + 'foley/'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
SNOW = LB + 'story/footsteps_on_the_snow_mixkit539.mp3'; WW = LB + 'story/winter_wind_loop_mixkit1175.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; QW = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3'; POUR = LB + 'kitchen/pouring_water_in_a_glass_mixkit2826.mp3'; CROAK = F + 'creaky_door_open_mixkit195.mp3'; SW = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; FIRE = LB + 'fire/campfire_burning_crackles_mixkit1329.mp3'; BALL = F + 'game_ball_tap_mixkit2073.mp3'; BREAK = LB + 'story/breaking_apart_mixkit3208.mp3'; SCR = LB + 'paper/pages_of_paper_moving_mixkit2386.mp3'
x69 = s0(69) - .2; x70 = s0(70) - .3; x71 = s0(71) - .3; x72 = s0(72) - .22; x73 = s0(73) - .2; x74 = s0(74) - .2; x75 = s0(75) - .22; x76 = s0(76) - .22; x77 = s0(77) - .22; x78 = s0(78) - .25
burst = w(78, 'party') - .06; pull = w(72, 'banned') + .06; hang = w(77, 'back') + .05; tb = w(73, 'brought') - .15; ho = w(73, 'footballs') + .4; seat = w(70, 'left') - .05
bed(FAIR, [(0, .9), (x69 - .1, .8), (x69 + .05, 0), (tb, 0), (tb + .3, .9), (x74 - .1, .8), (x74 + .05, 0), (hang + .2, 0), (hang + .5, .8), (x78 - .1, .5), (x78, 0), (burst, 0), (burst + .1, 1), (END, .8)], .034)
amb = bed(WW, [(0, 0), (x71 - .1, 0), (x71 + .2, .8), (x73, .7), (tb + .3, .3), (x74, .2), (x75 - .1, .2), (x75, 0), (x76, 0), (x76 + .1, 1), (x77, .5), (x78, .4), (END, .3)], .03)
put(CHEER, w(68, 'cafe') - .1, .22, 1.6, .3); STAMP(w(68, '300') - .05, .55)
for i in range(5): put(SW, w(69, 'finally') + i * .26, .5, .3, .04)
put(CHEER, w(69, 'finally') + 1.2, .2, 1.8, .3)
for i in range(3): put(TH, x70 + (seat - x70) * (i + 1) / 3 - .02, .3, .4, .03)
for i in range(7): put(SNOW, x71 + .1 + i * .42, .35, .4, .05)
for i in range(3): put(SNOW, x72 + .1 + i * .4, .4, .4, .05)
put(PP, pull, .6, .7, .06); put(BREAK, pull + .02, .16, .5, .05)
for i in range(6): put(SNOW, x73 + .15 + i * .24, .4, .35, .05)
for k in (tb + .35, tb + .75, ho - .3, ho + .5, ho + 1.0, ho + 1.35): put(BALL, k, .6, .4, .03); put(KI, k, .3, .4, .03)
put(KI, ho, .7, .6, .04); put(QW, ho + .05, .3, .6, .1)
bed(LB + 'ambience/sea_waves_ambience_mixkit1189.mp3', [(0, 0), (x74, 0), (x74 + .3, 1), (x75 - .2, .8), (x75, 0), (END, 0)], .035)
STAMP(w(74, 'banned') + .06, .6)
bed(FIRE, [(0, 0), (x75, 0), (x75 + .1, 1), (x76 - .1, 1), (x76, 0), (END, 0)], .03)
put(DR, w(75, 'celebrate') + .62, .6, 1, .08)
for t in (w(75, 'and') + .1, w(75, 'and') + .4): put(TH, t, .3, .35, .03)
for t in (w(75, 'fine') - .1, w(75, 'of') + .05, w(75, 'five'), w(75, 'five') + .22, w(75, 'shillings') + .05): put(COIN, t + .05, .42, .4, .04)
STAMP(w(75, 'shillings') + .07, .5)
put(TH, hang, .4, .5, .03); put(CHEER, hang + .3, .25, 2, .3)
put(DR, burst, .8, 1, .06); put(CHEER, burst + .02, .42, 2.2, .1); put(WH, burst + .02, .4, .8, .08); put(TH, burst + .34, .7, .9, .04)
SILENCE = []
