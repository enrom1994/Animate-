# the afternoon's sounds; run by part_mix.py
J = [w(10, 'rained') - .1, w(10, 'weeks') + .15, w(10, 'soft') - .25]; LD = w(15, 'three') - .1; CR = w(17, 'crunch'); T20 = WT[20]['s'] - .15; BL = w(20, 'bitter') - .05; F21 = w(21, 'within') + .35; F = K + 'freesound/'
amb = bed(wind, [(0, .12), (w(19, 'then') - .2, .12), (w(19, 'wind') + .4, .7), (T20 - .4, 1.4), (T20, .15), (BL - .02, .15), (BL + .1, 1.5), (F21, 1.4), (F21 + 1.5, .8), (END, .6)], .045)
SP = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'
for i, x in enumerate(J): put(SP, x + .5, .25 + .1 * i)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', LD + .24, .4)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', w(16, 'find') + .1, .3)
put(F + 'crack_403645.mp3', CR + .02, .8)
put(LB + 'whoosh/quick_air_woosh_mixkit2605.mp3', w(18, 'queen') - .1, .25)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', T20 - .4, .8)
put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', BL + .1, .7); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', BL + .15, .4, 2, .6)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', F21 + .4, .45, 2.4, .9)
put(F + 'crack_443293.mp3', w(21, 'froze') + .05, .5)
put(None, .9, .16, 1.6, .02, b2); put(None, J[2] + 1.1, .2, 1.6, .02, b2)
SILENCE = []
