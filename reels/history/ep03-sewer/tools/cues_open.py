# the cold open; run by part_mix.py. Every sound has its cause on screen; no bells
WA, CO = LB + 'water/', LB + 'foley/'; SPL, DRP = WA + 'water_splash_mixkit1311.mp3', WA + 'bathroom_sink_water_drip_mixkit1879.mp3'
FA, LD, ST = w(6, 'falls') + .2, w(7, 'lands') + .14, w(7, 'and') - .14; C1, C2 = w(4, 'carry', 1) + .05, w(4, 'out') + .02
amb = bed(LB + 'ambience/river_water_flowing_mixkit2454.mp3', [(0, .9), (2.6, 1), (3.3, 1.5), (4.2, .9), (9.3, .9), (9.4, .5), (12.8, .5), (12.9, 1.3), (16, 1.5), (16.2, .6), (23.6, .8), (24, 1.2), (26.8, 1), (31.7, .7), (35, .6), (FA, .4), (FA + .4, 0), (END, 0)], .02) + bed(LB + 'ambience/heavy_rain_ambience_mixkit1262.mp3', [(0, 0), (LD - .9, 0), (LD - .1, .8), (END, .8)], .014)
put(SPL, .78, .3, 1.2); put(SPL, w(1, 'drown') + .05, .3, 1.4)
put(CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', w(2, 'sewers') + .05, .42, .8)
put(SPL, w(3, "you're") + .24, .5, 2.2); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(3, 'in', 1) + .5, .16, 1.4, .6)
for x in ('ankles', 'knees'): put(SPL, w(3, x) + .1, .3, 1.3)
put(CO + 'clinking_coins_mixkit1993.mp3', w(4, 'lump'), .2, 1.2)
put(CO + 'money_bag_drop_mixkit1989.mp3', w(4, 'sack') + .3, .3, 1)
for q in (.35, .85): put(SPL, w(4, 'you') + q, .2, .9)
for c, g in ((C1, .42), (C2, .5)): put(CO + 'impact_of_a_blow_thud_mixkit2150.mp3', c, g, .8); put(CO + 'clinking_coins_mixkit1993.mp3', c + .05, g * .35, .6)
put(DRP, w(5, 'worst'), .2, 1); put(CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', w(5, 'pays') + .1, .16, .6); put(CO + 'coins_sound_mixkit2003.mp3', w(5, 'better') + .1, .2, .9)
put(CO + 'clinking_coins_mixkit1993.mp3', w(6, 'loose') + .28, .34, .7)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(7, 'but') + .3, .3, 2.6, 1.1)
put(CO + 'coins_sound_mixkit2003.mp3', LD, .46, 1.3)
