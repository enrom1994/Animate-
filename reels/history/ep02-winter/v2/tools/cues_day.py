# the afternoon, twelve hours earlier; run by part_mix.py. No bell: her first ring belongs to "One room"
F = K + 'freesound/'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; SW = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3'
PUD = [w(8, 'raining') + .6, w(8, 'feels') + .55, w(8, 'spring') + .15]; A, B, C0 = w(8, 'hired') - .12, w(8, 'near') - .2, w(8, 'get') - .25; T20 = w(15, 'a') - .15; BL = w(15, 'bitter') - .05; F21 = w(15, 'within') + .35; CR = w(13, 'crunch')
amb = bed(wind, [(0, .5), (.55, .5), (.7, .03), (w(14, 'then') - .2, .03), (w(14, 'wind') + .4, .7), (T20 - .4, 1.4), (T20, .15), (BL - .02, .15), (BL + .1, 1.5), (F21, 1.4), (F21 + 1.5, .8), (END, .6)], .045) + bed(fire, [(0, .8), (.5, .8), (.65, 0), (END, 0)], .026)
amb = amb + bed(LB + 'ambience/heavy_rain_ambience_mixkit1262.mp3', [(0, 0), (.55, 0), (.75, 1), (C0, .9), (w(9, 'you'), .5), (w(10, 'mother') - .2, .18), (w(14, 'then'), .18), (w(14, 'wind') + .4, 0), (END, 0)], .02)   # rain: outside first, then faint behind the walls
for i, x in enumerate(PUD): put(LB + 'water/water_splash_mixkit1311.mp3', x, (.12, .16, .3)[i], 1.1)
for x in (A, B, C0): put(SW, x, .16)
put(LB + 'water/water_splash_mixkit1311.mp3', B + .7, .12, 1.4)
put(TH, C0 + .62, .2, .5); put(TH, C0 + 1.42, .24, .5)
put(TH, w(9, 'you') + .08, .22, .5)
put(WD, w(10, 'mother') + .29, .34, .5)
put(WD, w(11, 'finds') + .1, .3, .6)
put(F + 'crack_403645.mp3', CR + .02, .8)
put(WD, w(13, 'work') + .22, .24, .5)
put(WD, T20 - .4, .8)
put(WD, BL + .1, .6); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', BL + .15, .4, 2, .6)
put(LB + 'whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', F21 + .4, .45, 2.4, .9)
put(F + 'crack_443293.mp3', w(15, 'frozen') + .05, .45)
SILENCE = []
