# the sixpence; run by part_mix.py. Every sound has its cause on screen; no bells
WA, CO, CA = LB + 'water/', LB + 'foley/', LB + 'cartoon/'; SPL, DRP = WA + 'water_splash_mixkit1311.mp3', WA + 'bathroom_sink_water_drip_mixkit1879.mp3'
COIN, COINS, THUD, CLOTH = CO + 'clinking_coins_mixkit1993.mp3', CO + 'coins_sound_mixkit2003.mp3', CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3'
far, his, he, most, tom, hedr, pays, you = w(9, 'far') - .25, w(10, 'his') - .25, w(10, 'he') - .15, w(11, 'most') - .25, w(12, 'tom') - .25, w(13, 'he') - .22, w(13, 'pays') - .2, w(14, 'you') - .22
def on(*spans):   # a bed that is only there in these stretches
    k = [(0, 0)]
    for a, b, g in spans: k += [(max(0, a - .12), 0), (a + .12, g), (b - .12, g), (b + .12, 0)]
    return sorted(k)
amb = bed(LB + 'ambience/heavy_rain_ambience_mixkit1262.mp3', [(0, .8), (far, .8), (far + .2, .3), (his, .3), (his + .2, .4), (he, .3), (he + .2, 0), (most - .1, 0), (most + .2, .6), (tom - .1, .6), (tom + .1, 0), (END, 0)], .014)
amb = amb + bed(LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3', [(0, .8), (far - .1, .7), (far + .2, .12), (he, .1), (he + .2, 0), (most, .5), (most + 2, 0), (END, 0)], .007)
amb = amb + bed(LB + 'ambience/river_water_flowing_mixkit2454.mp3', on((far, his, .3), (his, most, .6), (tom, hedr, .35), (hedr, pays, .6), (you, END - .2, .35)), .014)
EL, DR = w(8, 'until') + .05, w(8, 'grating') + .06
put(CLOTH, EL, .34, .5); put(COIN, EL + .05, .3, .5); put(COINS, w(8, 'rolls') + .2, .22, 1.4)
put(COIN, w(8, 'drops') + .1, .3, .5); put(COIN, DR, .36, .4); put(SPL, DR + .4, .24, 1)
put(CLOTH, w(9, 'you') + .1, .26, .6)
put(DRP, w(9, 'far') + .5, .24, 1); put(CO + 'mechanical_tool_click_mixkit1131.mp3', w(9, 'light') + .05, .26, .5)
put(DRP, w(10, 'long') - .3, .16, .9); put(COIN, w(10, 'tom') + .45, .22, .5); put(SPL, w(10, 'you', 1) + .1, .16, 1)
for i in range(4): put(CO + 'door_hard_shut_mixkit196.mp3', w(11, 'most') + .35 + i * .42, [.34, .28, .24, .3][i], .9)
put(CLOTH, w(12, 'tom') + .25, .24, .7); put(CO + 'wood_hard_hit_stamp_mixkit2182.mp3', w(12, 'over') - .05, .26, .6)
put(THUD, w(12, 'fit') - .02, .5, .8)
for d, p, g in ((.55, COIN, .28), (1.15, CO + 'metal_tool_falling_mixkit820.mp3', .18), (1.5, COIN, .2), (2.1, CO + 'mechanical_tool_click_mixkit1131.mp3', .3), (2.4, COIN, .26)): put(p, hedr + d, g, .5)
for i in range(6): put(COIN, w(13, 'six') - .5 + i * .14, .24 + .015 * i, .3, .03)
for i in range(8): put(COIN, w(13, 'eight') - .7 + i * .11, .18, .25, .03)
put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(14, 'catch') + .08, .2, .6); put(THUD, w(14, 'catch') + .22, .28, .6); put(CLOTH, w(14, 'is') + .2, .34, .6)
put(CO + 'wood_hard_hit_stamp_mixkit2182.mp3', w(14, 'hands') + .02, .32, .6)
