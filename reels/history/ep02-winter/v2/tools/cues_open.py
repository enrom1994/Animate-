# the cold open; run by part_mix.py. No bell here: its first ring belongs to "One room"
F = K + 'freesound/'; B1, B2 = w(3, 'something') - .06, w(3, 'gun') + .02; K1, K2 = w(2, 'frozen') + .1, w(2, 'solid') + .08; M0, M1, FL = w(4, 'this') - .2, w(5, 'they') - .1, w(6, "it's") - .08; BK = w(5, 'last') - .12
L1, L2 = w(2, "it's") - .14, w(2, 'and') - .1
amb = bed(wind, [(0, .5), (B1 - .1, .5), (B1, .9), (M0, .8), (M0 + .8, 1.1), (M1 - .7, 1.1), (M1, .4), (FL, .4), (FL + .1, .9), (END, .9)], .03) + bed(fire, [(0, .9), (L1 - .05, .9), (L1 + .05, 1.9), (L2 - .05, 1.5), (L2 + .05, .7), (B1 - .05, .7), (B1, .25), (M0, .4), (M0 + .5, 0), (M1 - .5, .1), (M1, .8), (FL, .7), (FL + .1, 1.4), (END, 1)], .026)
for k, g in ((w(2, 'water') + .15, .2), (K1, .3), (K2, .5), (K2 + .2, .42)): put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', k, g, .6)
put(LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3', w(3, 'got') + .32, .22, .7)
put(F + 'crack_443293.mp3', B1, .8); put(LB + 'fire/fire_explosion_mixkit1343.mp3', B1, .32, 1.4); put(F + 'crack_403645.mp3', B2, .6); put(LB + 'fire/fire_explosion_mixkit1343.mp3', B2, .2, 1.2)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', M0 + .5, .3, 2.2, .7); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', M1 - .55, .28, 1.6, .7)
for x, g in (('france', .22), ('500', .3)): put(LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3', w(4, x) + (.74 if x == 'france' else .03), g, .8)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', BK + .28, .34, .8)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', FL + .8, .26, 1.8, .7)
