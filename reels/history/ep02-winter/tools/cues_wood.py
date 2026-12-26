# the wood run's sounds; run by part_mix.py
SL = w(70, 'away') + .3; ONE, TWO, THR = w(78, 'one'), w(78, 'two'), w(78, 'three'); C2, C3 = TWO - .42, TWO + .5; C4 = C3 + .52; C5 = THR - .1; CA = w(79, 'catches'); FR = w(76, 'loose') - .12; T3 = w(76, 'three') - .05
o = lambda t0, t1, v: [(t0 - .02, .12), (t0 + .02, v), (t1 - .02, v), (t1 + .02, .12)]
k = [(0, .1), (3.58, .1), (3.64, .7), (SL + .1, .8), (SL + .16, .12), (11.7, .12), (11.74, 1), (13, 1.5), (15, 1), (FR - .05, 1), (FR + .05, .25), (T3 - .4, .25), (T3 - .33, 1), (34.1, 1.2), (34.2, .1)] + o(ONE + .55, C2, 1.5) + o(C4, C5, 1.5) + [(C5 + .04, 1.3), (44.15, 1), (44.22, .0), (46, 0), (48.5, .3), (END - .6, .3), (END, 0)]
amb = bed(wind, k, .05) + bed(fire, [(0, 1), (w(69, 'two'), 1), (w(69, 'two') + .5, .5), (3.6, .5), (3.64, 0), (7.4, 0), (7.45, .4), (11.7, .3), (11.74, 0), (34.3, 0), (35, .16), (38, .2), (44.1, .1), (44.2, 0), (CA, 0), (CA + .8, 1.1), (END - .6, 1.1), (END, 0)], .04)
F = K + 'freesound/'
put(F + 'crack_403645.mp3', w(69, 'two') + .03, .8); put(F + 'snap_322411.mp3', w(69, 'two') + .05, .45)
put(LB + 'foley/door_hard_shut_mixkit196.mp3', SL + .1, .8); put(LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3', SL - .05, .3)
put(LB + 'whoosh/ghostly_whoosh_passing_mixkit2623.mp3', 12.9, .35, 3, 1)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(73, 'slap') + .02, .5); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(73, 'freeze'), .35)
for n in ('10', '20'): put(LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3', w(74, n), .28)
for i in (0, 1): put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', w(75, 'kicks', i) + .17, .75)
put(LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3', w(75, 'kicks') + .58, .3)
put(F + 'crack_443293.mp3', FR + .03, .85); put(F + 'glass_566446.mp3', FR + .1, .22, 2.4); put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', T3 + .1, .35)
put(LB + 'whoosh/cinematic_whoosh_fast_transition_mixkit1492.mp3', 34.12, .35)
for t in (34.6, 36.0, 37.4, 39.0): put(LB + 'impact/deep_heartbeat_impact_mixkit498.mp3', t, .3, 1.2)
put(None, C3 + .04, .5, 1.6, .02, b2); put(None, C4 + .1, .16, 1.6, .02, b2)
put(LB + 'foley/door_hard_shut_mixkit196.mp3', C5 + .05, .8); put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', C5 + .78, .45)
fx[int(44.2 * SR):int(44.28 * SR)] *= np.linspace(1, 0, int(44.28 * SR) - int(44.2 * SR)); fx[int(44.28 * SR):int((CA - .1) * SR)] = 0
put(LB + 'fire/fast_ignition_fire_mixkit1349.mp3', CA + .05, .4, 2.2, .1)
SILENCE = [(44.6, 45.65)]
