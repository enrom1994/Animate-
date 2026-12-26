# the warmth section's sounds; run by part_mix.py
H = w(22, 'house'); SM = w(22, 'smaller'); D = w(26, 'her') - .3; ST = w(26, 'as') + .05; G0 = w(37, 'couvre') - 1.36; F = K + 'freesound/'
MGF = (w(34, 'but') - .1, w(35, 'a') - .2)
amb = bed(wind, [(0, .4), (G0 - .1, .3), (G0, .15), (72.8, .15), (72.9, .5), (77, .7), (81, .5), (END, .3)], .045) + bed(fire, [(0, .7), (D, .7), (w(27, 'across') - .15, .7), (w(27, 'across') - .1, .15), (w(28, 'a') - .2, .15), (w(28, 'a') - .1, .6), (w(34, 'big') - .1, .7), (w(34, 'big') + .6, 1.6), (MGF[1], 1.8), (MGF[1] + .1, .8), (w(35, 'burn'), 1.6), (w(36, 'so') - .15, .9), (w(36, 'covered'), .8), (w(36, 'ash') + .4, .1), (G0, .6), (72.8, .5), (72.9, .25), (80.9, .3), (81.1, 1.2), (END, 1.3)], .034)
WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'
put(WD, H + .1, .5); put(WD, SM + .2, .7)
for x, g in ((w(24, 'straw'), .22), (w(24, 'straw') + .45, .22), (w(24, 'hangs') + .3, .3)): put(TH, x, g)
put(WD, D + .5, .9); put(TH, D + .55, .6); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', D + .4, .35, 2, .7)
put(None, w(26, 'duchess') + .3, .24, 1.6, .02, bell)   # she is introduced: the only bell before the storm
put(TH, ST + .15, .9); put(TH, ST + .51, .3); put(TH, ST + .86, .2); put(TH, ST + 1.2, .12)
put(TH, w(29, 'bucket') + .05, .25)
put(LB + 'fire/fire_explosion_mixkit1343.mp3', w(34, 'eats'), .22, 1.5); put(LB + 'fire/fire_explosion_mixkit1343.mp3', w(35, 'burn'), .22, 1.5)
put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(36, 'so') - .35, .3)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', G0 + 5.5, .4, 2.4, .8); put(LB + 'impact/deep_heartbeat_impact_mixkit498.mp3', G0 + 7.8, .35, 1.4)
put(F + 'crack_443293.mp3', w(40, 'frost') + .3, .3); put(TH, w(41, 'leaves') + .1, .3)
SILENCE = []
