# the opening's sounds; run by part_mix.py. No bells or chimes. The stamp is always the same wooden thump over a low hit.
TH = LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3'; WD = LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3'; DR = LB + 'foley/door_hard_shut_mixkit196.mp3'; WH = LB + 'whoosh/deep_air_woosh_mixkit2604.mp3'; PP = LB + 'paper/paper_quick_movement_mixkit2380.mp3'; PEEL = LB + 'paper/paper_slide_mixkit1530.mp3'; FAIR = LB + 'ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3'
def STAMP(t, g=1): put(WD, t, .8 * g, 1.4, .08); put(TH, t, .85 * g, 1.6, .08)
kill = w(1, 'killed') + .1; c2 = s0(2) - .2; c3 = s0(3) - .2; take = w(3, 'broke') + .1; gone = s1(3) + .15; c4 = s0(4) - .12; c5 = s0(5) - .15; peel = w(5, 'banned') - .1; c7 = s0(7) - .2; c8 = s0(8) - .2; cube = w(8, 'and') - .1; settle = w(8, 'one') - .1
amb = bed(FAIR, [(0, .5), (kill - .1, .5), (kill, 0), (c2, 0), (c2 + .3, .45), (c3 - .3, .3), (c3, 0), (END, 0)], .03) + bed(wind, [(0, 0), (c2 - .1, 0), (c2 + .2, .5), (c3, 0), (c8, 0), (c8 + .2, .8), (cube, .15), (END, .15)], .04)
STAMP(kill, 1.15); put(WH, kill - .16, .25, 1.2, .5)
for x in (w(2, 'shut') + .1, w(2, 'coffee') - .12, s1(2) - .08): put(DR, x, .6, 1.3, .15)
put(TH, w(3, 'death') + .05, .3)
beats = [w(4, x) + .24 for x in ('coffee', 'football', 'pinball', 'yellow', 'christmas')]
for b in beats: STAMP(b, .8)
put(PEEL, peel + .1, .5, 1.3, .3)
STAMP(c7 + .8, .75)
for i in range(4): put(LB + 'foley/heavy_grass_step_mixkit1922.mp3', c8 + .25 + i * .55, .12, .4, .1)
put(LB + 'foley/cloth_slide_out_mixkit1898.mp3', cube + .3, .25, 1.0, .3)
put(LB + 'foley/squishing_a_soggy_cloth_shirt_mixkit3167.mp3', settle + .5, .22, 1.4, .3)
SILENCE = [(gone + .05, c4 - .05)]
