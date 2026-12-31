# the pinball and video game section's sounds; run by part_mix.py. No bells or chimes. The called shot plays in true silence, then one click.
F = LB + 'foley/'; TH = F + 'impact_of_a_blow_thud_mixkit2150.mp3'; WD = F + 'wood_hard_hit_stamp_mixkit2182.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PAP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'; DOOR = F + 'door_hard_shut_mixkit196.mp3'
CLK = F + 'mechanical_tool_click_mixkit1131.mp3'; TAP = F + 'game_ball_tap_mixkit2073.mp3'; LCK = F + 'gear_fast_lock_tap_mixkit2857.mp3'; GL = F + 'glass_break_with_hammer_thud_mixkit759.mp3'; SWP = F + 'sweeping_glass_debris_mixkit172.mp3'; COIN = F + 'coins_sound_mixkit2003.mp3'; SPL = LB + 'water/water_splash_mixkit1311.mp3'; OFF = F + 'on_or_off_light_switch_tap_mixkit2585.mp3'; MC = LB + 'typing/clear_mouse_clicks_mixkit2997.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .8 * g, 1.6, .08)
p1b = w(42, "you're") - .12; p2 = w(42, 'and') - .1; p2b = w(42, 'nickels') - .15; p3 = s0(43) - .15; p3b = w(43, 'you') - .12; p4 = w(43, 'to') - .15; p5 = s0(44) - .15; p6 = w(44, 'and') - .08; p7 = s0(45) - .15; p8 = w(45, 'until') - .1; p11 = s0(48) - .16; p12 = s0(49) - .15; p12c = w(49, 'ban') - .4; p13 = w(49, 'including') - .15; p14 = s0(50) - .15; p15 = w(50, 'and') - .1
tB = w(43, 'ban') + .16; tH = w(44, 'hammer') + .1; tGo = w(47, 'go') + .1; tIn = w(47, 'there') + .08; tC = w(49, 'computer') + .3; tO = w(50, 'out') + .05
amb = bed(FAIR, [(0, .8), (p1b - .1, .8), (p1b, .1), (p2, .1), (p2 + .1, .8), (p2b, .4), (p3, .4), (p3 + .1, 1), (tB, .8), (tB + .5, 0), (p11, 0), (p11 + .5, .9), (p11 + 2.6, .7), (p11 + 3.6, 0), (p12, 0), (p12 + .2, .5), (p12c, .5), (p13, 0), (p14, 0), (p14 + .1, .5), (p15, 0), (tO, 0), (tO + .2, .6), (END, .5)], .028)
for i in range(13): put(TAP if i % 2 else CLK, .15 + i * .28, .13, .25, .04)
for d in (.45, 1.0, 1.55): put(CLK, p2 + d, .4, .3, .04)
for d in (.1, .9, 1.7): put(COIN, p2b + d, .28, 1.0, .1)
put(COIN, w(43, 'money') - .15, .4, 1.2, .05)
STAMP(tB, 1)
for i in range(6): put(OFF, tB + .1 + i * .12, .3, .3, .04)
for i in range(4): put(TH, p4 + .1 + i * .42, .16, .3, .03)
put(WH, tH - .16, .3, .8, .2)
for t, g in ((tH, .85), (tH + .42, .7)): put(GL, t, g, 1.4, .06); put(TH, t, .5, 1.2, .05)
put(SWP, tH + .9, .12, 1.4, .3)
for d in (-.1, .32, .75, 1.05): put(SPL, p6 + d + .62, .32, 1.1, .1)
for x in ('more', 'years'): put(WH, w(45, x) - .1, .2, .8, .3)
for i in range(3): put(TH, p8 + .2 + i * .5, .09, .3, .03)
put(PAP, w(46, 'exactly') - .1, .14, .4, .1)
put(CLK, tGo, .4, .3, .04)
put(LCK, tIn, .75, .8, .05)
for i in range(6): put(OFF, p11 + .15 + i * .13, .22, .3, .04)
put(LCK, w(48, 'luck') + .38, .5, .6, .05)
for d in (.4, 1.2, 1.9): put(MC, p12 + d, .16, .6, .1)
for t in (w(49, 'ban') + .12, w(49, 'video') + .1, w(49, 'game') + .08, w(49, 'public') + .1): put(OFF, t, .7, .35, .04); put(TH, t + .16, .2, .3, .03)
put(MC, w(49, 'chess') + .3, .3, .5, .08); put(OFF, tC, .8, .4, .04); put(TH, tC + .2, .25, .4, .03)
for i in range(6): put(TH, p14 + .05 + i * .16, .18, .25, .03)
put(DOOR, w(50, 'raid') - .05, .4, 1, .08)
for i in range(9): put(PAP, p15 + .25 + i * (tO - p15 - .3) / 9, .13, .25, .05)
put(TH, tO + .02, .35, .5, .04)
put(WD, tO + .82, .4, .6, .05)
SILENCE = [(tGo + .25, tIn - .08)]
