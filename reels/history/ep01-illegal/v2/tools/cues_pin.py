# pinball's sounds; run by part_mix.py. Mechanical clacks only: no bells or chimes (owner's rule). The called shot plays in true silence, then one click.
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; KI = LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3'; CELL = LB + 'foley/prison_metal_door_close_mixkit201.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; CHEER = LB + 'ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3'; F = LB + 'foley/'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
CLK = F + 'mechanical_tool_click_mixkit1131.mp3'; TAP = F + 'game_ball_tap_mixkit2073.mp3'; LCK = F + 'gear_fast_lock_tap_mixkit2857.mp3'; GL = F + 'glass_break_with_hammer_thud_mixkit759.mp3'; SWP = F + 'sweeping_glass_debris_mixkit172.mp3'; SW = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; SPL = LB + 'water/water_splash_mixkit1311.mp3'; BANG = F + 'metal_hammer_hit_mixkit833.mp3'
p50 = s0(50) - .2; p51 = s0(51) - .2; p52 = s0(52) - .2; hit = w(52, 'hammer') + .06; p53b = w(53, 'dumped') - .2; p54 = s0(54) - .2; p55 = s0(55) - .2; pIn = w(58, 'and') - .22; ban = w(49, 'banned') + .26; ball = p54 - .62; p59b = w(59, 'at') - .15; fear = w(61, 'fear') + .1
amb = bed(FAIR, [(0, 0), (s0(48) - .2, 0), (s0(48) - .1, .8), (w(49, 'new'), .8), (ban, 0), (p50, 0), (p50 + .2, .7), (w(51, 'city'), .8), (w(51, 'city') + .4, 0), (END, 0)], .03) + bed(wind, [(0, .5), (s0(48) - .2, .3), (s0(48), 0), (p53b, 0), (p53b + .2, .8), (p55, .6), (p55 + .3, 0), (END, 0)], .012)
for i in range(4): put(TH, .25 + i * .42, .2, .3, .03)
put(SWP, .9, .1, 1.6, .3)
for i in range(11): put(TAP if i % 2 else CLK, s0(48) + i * .24, .16, .25, .04)
for i in range(6): put(SW, w(49, 'new') + i * .17, .4, .3, .05)
STAMP(ban, 1.05)
for t in (w(50, 'school') + .1, w(50, 'nickels') + .16): put(CLK, t, .42, .3, .04)
put(PP, w(50, 'dimes') + .15, .3, .5, .1)
for i in range(3): put(COIN, w(51, 'people') + .3 + i * .7, .3, 1.0, .2)
put(DR, w(51, 'the') + .1, .45, 1, .08)
for i in range(6): put(TH, p52 + .1 + i * .19, .18, .25, .03)
put(WH, hit - .12, .4, 1, .4); put(GL, hit, 1.0, 1.4, .08); put(TH, hit, .7, 1.5, .05); put(SWP, hit + .8, .16, 2.2, .3)
for k in range(4):
    q = w(53, 'smashed') + .12 + k * .22; put(BANG, q, .42, .5, .03); put(GL, q, .3, .7, .04)
put(WH, p53b + .3, .25, .8, .3); put(SPL, p53b + .95, .55, 1.4, .12); put(SPL, p53b + 1.55, .5, 1.2, .12); put(TAP, ball, .25, .3, .03); put(SPL, ball + .02, .16, .5, .04)
put(PP, w(54, 'lasted') + .1, .22, .4, .1); put(PP, w(54, '30') + .05, .22, .4, .1)
for i in range(6): put(F + 'short_creaking_floorboard_mixkit176.mp3' if 0 else TH, p55 + .2 + i * .48, .12, .3, .03)
put(WD, w(55, 'next') - .05, .25, .5, .05)
put(PP, w(57, 'exactly') - .05, .14, .4, .1)
put(LCK, pIn, .8, .8, .06)
SILENCE = [(s1(57) + .08, pIn - .12)]
for i in range(5): put(PP, w(59, 'voted') + i * .13, .14, .3, .08)
put(LB + 'ambience/audience_light_applause_mixkit354.mp3', w(59, 'voted') + .8, .22, 2.0, .6)
put(WH, p59b + 1.0, .22, .6, .2)
STAMP(fear, 1.2); put(LB + 'impact/movie_impact_intro_presentation_mixkit2902.mp3', fear, .4, 1.4, .1)
