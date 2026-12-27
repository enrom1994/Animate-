# the video games section's sounds; run by part_mix.py. A plug out and a screen dying = switch tap + a dull thud; no bells or chimes
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'; F = LB + 'foley/'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
SW = F + 'quick_switch_click_mixkit2582.mp3'; OFF = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; GLI = F + 'small_electric_glitch_mixkit2595.mp3'; MC = LB + 'typing/clear_mouse_clicks_mixkit2997.mp3'; DC = LB + 'typing/fast_double_click_on_mouse_mixkit275.mp3'; TAP = F + 'game_ball_tap_mixkit2073.mp3'; RC = LB + 'cartoon/video_game_retro_click_mixkit237.mp3'; JP = LB + 'cartoon/arcade_retro_jump_mixkit223.mp3'
q63 = s0(63) - .2; q64 = s0(64) - .2; q65 = s0(65) - .25; q66 = s0(66) - .2; q66b = w(66, 'owners') - .15; q67 = s0(67) - .2; off = w(65, 'computer') + .22
pulls = [w(64, 'banned') + .12, w(64, 'computer') + .1, w(64, 'video') + .1, w(64, 'public') - .05, w(64, 'places') - .02, w(64, 'places') + .18]
amb = bed(FAIR, [(0, 0), (.95, 0), (1.1, .7), (q63, .6), (w(63, 'law'), .2), (pulls[0], .2), (pulls[-1], 0), (q66, 0), (q66 + .1, .5), (w(66, 'raided'), 0), (q66b, 0), (q66b + .3, .5), (q67, 0), (END, 0)], .028)
put(TAP, .5, .6, .3, .04); put(DC, .9, .5, .5, .05)
for t in (1.25, 1.75, q66 + .1): put(JP, t, .1, .5, .05)
for t in (1.5, 2.2, 3.3, q63 + .5): put(MC, t, .18, .6, .1)
for i in range(3): put(TH, q63 + .15 + i * .4, .28, .35, .03)
put(PP, w(63, 'passed') + .05, .5, .6, .1)
for i, p in enumerate(pulls): put(OFF, p, .75, .35, .04); put(GLI, p + .02, .16, .35, .05); put(TH, p + .16, .22, .3, .03)
put(MC, w(65, 'played') + .3, .4, .5, .08); put(OFF, off, .85, .4, .04); put(GLI, off + .02, .2, .4, .05); put(TH, off + .3, .25, .4, .03)
for i in range(7): put(TH, q66 + .05 + i * .13, .2, .25, .03)
put(DR, w(66, 'police') + .2, .5, 1, .08)
for i in range(9): put(TH, q66b + .1 + i * .42, .13, .3, .03)
put(WD, w(67, 'ruled') + .05, .5, .8, .05); put(PP, w(67, 'the', 0) + .1, .3, .6, .1)
put(LB + 'ambience/audience_light_applause_mixkit354.mp3', w(67, 'broke') + .5, .16, 1.6, .5)
SILENCE = []
