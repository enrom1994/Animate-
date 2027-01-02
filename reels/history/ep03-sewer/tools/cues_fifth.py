# the fifth finger; run by part_mix.py. The pub roars, the morning is silent. Every sound has its cause on screen; no bells
CO, CA, AM = LB + 'foley/', LB + 'cartoon/', LB + 'ambience/'
COIN, COINS, BAG, THUD, CLOTH, WOOD, CREAK = CO + 'clinking_coins_mixkit1993.mp3', CO + 'coins_sound_mixkit2003.mp3', CO + 'money_bag_drop_mixkit1989.mp3', CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3', CO + 'wood_hard_hit_stamp_mixkit2182.mp3', CO + 'creaky_door_open_mixkit195.mp3'
CROWD, CHEER, RIV, RAIN = AM + 'people_in_fair_ambience_and_laughter_mixkit368.mp3', AM + 'auditorium_moderate_applause_and_cheering_mixkit502.mp3', AM + 'river_water_flowing_mixkit2454.mp3', AM + 'heavy_rain_ambience_mixkit1262.mp3'
def on(*spans):
    k = [(0, 0)]
    for a, b, g in spans: k += [(max(0, a - .06), 0), (a + .06, g), (b - .06, g), (b + .06, 0)]
    return sorted(k)
farm, pub, ins, pay, morn, may, room, hs, pockets, bar, side, mach, mug = w(35, 'and') - .12, w(36, "you're") - .2, w(36, 'so', 1) - .1, w(36, 'the', 0) - .02, w(37, 'in') - .12, w(38, 'and') - .2, w(38, 'a') - .12, w(38, 'that') - .1, w(39, 'i') - .15, w(40, 'and') - .1, w(40, 'and', 2) - .12, w(41, 'so') - .15, w(42, 'it') - .16
PS = w(42, 'it', 1) + .5
amb = bed(CROWD, on((pub, ins, .35), (ins, morn - .06, 2.1), (bar, side, .55), (side, mach - .1, .5), (mach, mug - .1, .4)) + [], .014)
amb = amb + bed(CHEER, on((ins, morn - .06, 1.5),), .014)
amb = amb + bed(CROWD, [(0, 0), (mug - .05, 0), (mug + .05, .8), (mug + 1, .5), (PS - .6, .12), (PS, 0), (END, 0)], .013)
amb = amb + bed(RAIN, on((morn + .1, may - .1, .35),), .012) + bed(RIV, on((mach, mug - .1, .6),), .013) + bed(LB + 'ambience/wind_blowing_ambience_mixkit2658.mp3', on((farm, pub, .5), (may, bar - .1, .4)), .012)
for i in range(3): put(COINS, .35 + i * .36, .16, .6, .1)
put(BAG, w(35, 'thirty') - .05, .26, .8)
for i in range(4): put(CO + 'impact_of_a_blow_thud_mixkit2150.mp3', farm + .36 + i * .483, .2, .35, .03); put(COIN, farm + .5 + i * .55, .1, .3, .03)
for i in range(6): put(WOOD, pub + .25 + i * .48, .045, .2, .03)
for i in range(4): put(WOOD, ins + .12 + i * .185, .17, .3, .03)
D = (morn - .04 + .04 - pay - .1) / 6
for i in range(6): put(COIN, pay + (i + .45) * D, .22, .22, .02); put(THUD, pay + (i + .45) * D, .12, .15, .01)
put(THUD, morn + .04, .4, .7); put(CLOTH, w(37, 'headache') - .4, .12, .5); put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(37, 'one') + .02, .1, .4); put(COIN, w(37, 'fourpence') + .1, .2, .5)
put(CO + 'creaky_closing_wood_door_mixkit189.mp3', may + .7, .12, .9)
UP = w(38, 'climbed') - .75; DD = (room - .35 - UP) / 3
for i in range(10): put(WOOD, UP + .1 + i * DD * .3, .1, .25, .03)
for i in range(5): put(CREAK, UP + .25 + i * DD * .58, .15, .5, .12)
put(CREAK, room + .3, .1, .6)
for i, x in enumerate(('could', 'owned', 'whole', 'house')): put(CO + 'mechanical_tool_click_mixkit1131.mp3', w(38, x) - .1, .18, .3, .03)
put(CO + 'mechanical_tool_click_mixkit1131.mp3', w(38, 'house') + .45, .24, .3, .03)
for a in (0, .16): put(CLOTH, w(39, 'money') - .3 + a, .26, .5)
put(WOOD, bar + .16, .34, .5); put(CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', w(40, 'publican') + .5, .06, .7)
put(COIN, w(40, 'gold') - .05, .1, .4); put(CO + 'mechanical_tool_click_mixkit1131.mp3', w(40, 'watch'), .14, .3)
put(CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', w(40, 'never') + .3, .12, .8); put(CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', w(40, 'down') + .2, .1, .7)
for i in range(7): put(COIN, mach + .5 + i * .46, .15, .25, .02)
put(CLOTH, PS + .25, .2, .7)
