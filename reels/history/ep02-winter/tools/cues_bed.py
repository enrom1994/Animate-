# the bed section's sounds; run by part_mix.py
F = K + 'freesound/'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; BG = w(54, 'bang') - .02; M49 = (w(52, 'many') - .3, w(53, 'woke') - .25); G0 = w(55, 'it') - .25; G1 = w(56, 'the') - .15; G2 = w(57, 'luke') - .35; H = w(58, 'bad') - .2; NW = w(59, 'cold') - .35
amb = bed(wind, [(0, .3), (M49[0], .3), (BG - .3, .4), (G0, .4), (G0 + .1, .8), (G1, 1.1), (G2 - .1, 1.1), (G2, .4), (H, .5), (H + .1, .9), (NW - .1, .9), (NW, .25), (END, .2)], .045) + bed(fire, [(0, .8), (M49[0], .7), (M49[0] + .1, .2), (M49[1], .2), (M49[1] + .1, .6), (G0, .5), (G0 + .1, 0), (G2 - .05, 0), (G2, .5), (H, .5), (H + .1, 0), (NW - .05, 0), (NW, .8), (END, .7)], .034)
put(None, w(42, 'sleep') + .35, .28, 1.6, .02, b2)
put(TH, w(44, 'bed') - .2, .2); put(TH, w(44, 'third') + .05, .6)
for x in (w(45, 'alone') - .1, w(45, 'parents'), w(45, 'parents') + .3, w(45, 'children') + .05, w(45, 'children') + .32, w(45, 'servants') + .05, w(45, 'guests')): put(TH, x, .22)
put(TH, w(51, 'always') + .47, .75)
put(F + 'crack_443293.mp3', BG + .04, 1.0); put(F + 'snap_546121.mp3', BG + .06, .7); put(LB + 'fire/fire_explosion_mixkit1343.mp3', BG + .05, .28, 1.4)
put(WD, w(55, 'not') + .1, .4); put(F + 'crack_403645.mp3', w(56, 'split'), .6); put(F + 'crack_443293.mp3', w(56, 'bottom') + .1, .6)
put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(57, 'hides'), .25)
put(LB + 'impact/deep_heartbeat_impact_mixkit498.mp3', w(58, '1694'), .4, 1.6)
SILENCE = []
