# "The fire and the bed"; run by part_mix.py. No bell here
F = K + 'freesound/'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; EX = LB + 'fire/fire_explosion_mixkit1343.mp3'; AIR = LB + 'whoosh/quick_air_woosh_mixkit2605.mp3'
MG, A, Z, FR = s0(26) - .2, w(26, 'from') - .14, w(26, 'curfew') - .18, s0(27) - .15; BG = w(32, 'bang') - .03; G0, TR, G1, G2 = s0(33) - .2, w(33, "it's") - .05, w(33, 'and') - .1, s0(34) - .2; H, NW = w(35, 'when') - .1, s0(36) - .2
amb = bed(wind, [(0, .3), (MG, .3), (w(26, 'english') - .2, .3), (w(26, 'english') + .2, 1), (A - .05, .6), (A + .02, 0), (Z, 0), (FR, .6), (w(27, 'so'), .3), (BG - .3, .35), (G0, .4), (TR, .7), (G1, 1.1), (G2 - .05, 1.1), (G2 + .05, .35), (H, .5), (H + .05, .9), (NW - .05, .9), (NW + .05, .25), (END, .12)], .045) + bed(fire, [(0, 1.3), (1.6, 1), (w(25, 'buried'), .7), (5.6, .2), (MG, .3), (MG + .8, .9), (w(26, 'cover') + .5, .3), (A - .05, .7), (A, 0), (Z, 0), (Z + .05, .7), (FR, .3), (w(27, 'so'), 1), (s0(29) - .2, .7), (s0(29), .15), (w(29, 'so') - .1, .6), (G0 - .05, .7), (G0, 0), (G2 - .05, 0), (G2 + .05, .6), (H - .05, .6), (H, 0), (NW - .05, 0), (NW + .1, .8), (END, 1.3)], .026)
put(EX, w(26, 'curfew') + .02, .24, 1.3)
put(LB + 'foley/on_or_off_light_switch_tap_mixkit2585.mp3', A + .42, .55, .5)
for k in range(4): put(TH, A + .62 + k * .25, .11, .2)
put(F + 'crack_443293.mp3', w(27, 'frost') + .2, .22)
put(WD, w(27, 'leaves') + .05, .28, .5)
put(TH, w(29, 'third') + .07, .5)
for x in (w(29, 'parents'), w(29, 'parents') + .28, w(29, 'children') + .05, w(29, 'children') + .32, w(29, 'servants') + .05, w(29, 'guests')): put(TH, x, .2, .6)
put(WD, w(29, 'guests') + .16, .2, .5)
put(AIR, w(30, 'clothes') - .15, .2); put(AIR, w(30, 'which') + .05, .32)
put(TH, w(30, 'in') + .3, .3, .7)
put(TH, w(31, 'edge') - .05, .22, .6)
put(F + 'crack_443293.mp3', BG, .9); put(F + 'snap_546121.mp3', BG + .02, .55); put(EX, BG, .3, 1.4)
put(WD, w(33, "isn't") + .1, .35)
put(F + 'crack_403645.mp3', w(33, 'split'), .6); put(F + 'crack_443293.mp3', w(33, 'bottom') + .1, .6)
put(AIR, w(34, 'disappears'), .22)
put(LB + 'animal/sleep_soft_snore_mixkit1911.mp3', 42.6, .05, 1.6)
SILENCE = []
