# the cold open's sounds; run by part_mix.py
C1, C2, FZ, SO, GO = w(4, 'crack'), w(4, 'gunfire'), w(3, 'frozen'), w(3, 'solid'), w(9, 'go') - .1
amb = bed(wind, [(0, .35), (12.74, .3), (12.8, 1.2), (16.96, 1.2), (17.04, .8), (19, .5), (24.5, .5), (24.6, .3), (28.88, .3), (28.93, 0), (31.4, 0), (31.5, .3), (35.25, .3), (35.32, .15), (36.45, 1), (37, .3), (GO, .9), (GO + 1.6, 0), (END, 0)], .045) + bed(fire, [(0, 1), (4.7, 1), (4.8, 1.5), (9.1, 1), (9.3, .5), (12.74, .5), (12.8, 0), (24.6, 0), (24.7, .5), (28.88, .7), (28.93, 0), (31.4, 0), (31.6, .8), (35.25, .5), (35.32, .5), (37.4, .4), (37.5, 0), (END, 0)], .034)
F = K + 'freesound/'
put(F + 'glass_566446.mp3', FZ + .1, .16, 1.2); put(F + 'crack_403645.mp3', SO + .08, .4)
put(F + 'crack_443293.mp3', C1 + .04, 1.0); put(F + 'snap_546121.mp3', C1 + .06, .7); put(LB + 'fire/fire_explosion_mixkit1343.mp3', C1 + .05, .3, 1.4); put(F + 'crack_403645.mp3', C2 + .04, .75)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', 17.7, .4, 2.5, .8)
for x, g in (('france', .3), ('january', .2), ('500', .4)): put(LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3', w(5, x) + .05, g)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', w(6, 'running') + .12, .35)
put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(7, 'they') - .2, .4)
put(None, w(7, 'cow') + .55, .3, 1.6, .02, b2)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', 36.45, .3, 2, .5); put(LB + 'impact/deep_heartbeat_impact_mixkit498.mp3', 35.4, .3, 1.2)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', GO + 1.1, .4, 2.6, 1.1)
put(None, w(9, 'cow') + .1, .28, 1.6, .02, b2); put(None, w(9, 'outside') + .9, .34, 1.6, .02, b2)
