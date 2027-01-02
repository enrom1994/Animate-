# under the city; run by part_mix.py. Every sound has its cause on screen; no bells
WA, CO, CA, PA, AM = LB + 'water/', LB + 'foley/', LB + 'cartoon/', LB + 'paper/', LB + 'ambience/'; SPL, DRP = WA + 'water_splash_mixkit1311.mp3', WA + 'bathroom_sink_water_drip_mixkit1879.mp3'
COIN, COINS, THUD, CLOTH = CO + 'clinking_coins_mixkit1993.mp3', CO + 'coins_sound_mixkit2003.mp3', CO + 'impact_of_a_blow_thud_mixkit2150.mp3', CO + 'cloth_slide_out_mixkit1898.mp3'
MUD, SQ, CLICK, METAL, WOOD, STEP = CO + 'footsteps_in_a_muddy_puddle_mixkit536.mp3', CO + 'squishing_a_soggy_cloth_shirt_mixkit3167.mp3', CO + 'mechanical_tool_click_mixkit1131.mp3', CO + 'metal_tool_falling_mixkit820.mp3', CO + 'wood_hard_hit_stamp_mixkit2182.mp3', CO + 'heavy_grass_step_mixkit1922.mp3'
def on(*spans):
    k = [(0, 0)]
    for a, b, g in spans: k += [(max(0, a - .12), 0), (a + .12, g), (b - .12, g), (b + .12, 0)]
    return sorted(k)
door, cut, smell, din, dinE, shut, pol, polE, may, mayE = w(16, 'one-eyed') - .22, w(16, 'under') - .15, w(17, 'smell') - .25, w(20, 'because') - .12, w(21, 'close') - 2.2, w(21, 'hold'), 52.7, 57.5, w(27, 'a') - .15, 93.6
RIV = AM + 'river_water_flowing_mixkit2454.mp3'
amb = bed(RIV, on((0, door, .6), (door + 1, smell, .3), (smell, din, .42), (dinE, shut, .4), (shut, pol, .16), (polE, may, .4), (mayE, END - .2, .36)), .014)
amb = amb + bed(AM + 'wind_blowing_ambience_mixkit2658.mp3', on((0, cut, .7)), .008)
amb = amb + bed(AM + 'heavy_rain_ambience_mixkit1262.mp3', on((pol, polE, .7)), .012)
amb = amb + bed(AM + 'people_in_fair_ambience_and_laughter_mixkit368.mp3', on((din, dinE, .5)), .006)
amb = amb + bed(LB + 'atmosphere/cinematic_room_tone_loop_mixkit3199.mp3', on((may, mayE, .6)), .008)
put(SQ, 1.0, .3, 1.2); put(SQ, 2.6, .34, 1.4); put(METAL, w(15, 'hook') + .05, .2, .6); put(SQ, w(15, 'pull') + .1, .36, 1)
put(SQ, w(15, 'friends'), .26, .8); put(SQ, w(16, 'tonight') - .05, .44, 1.2); put(THUD, w(16, 'tonight') + .1, .2, .5)
put(CO + 'creaky_door_open_mixkit195.mp3', w(16, 'lifts') + .2, .36, 1.8); put(CO + 'prison_metal_door_close_mixkit201.mp3', w(16, 'lifts') + 1.15, .22, 1); put(DRP, w(16, 'walk'), .18, .8)
put(DRP, smell + .1, .2, 1); put(CLOTH, w(17, 'nearly') + .1, .24, .6)
put(THUD, w(18, 'rope') + .12, .2, .5); put(WOOD, w(18, 'bones') + .1, .2, .5); put(LB + 'animal/mouse_squeak_mixkit1019.mp3', w(18, 'rat') + .05, .18, .5)
put(SPL, 29.5, .16, .8); put(COIN, 31.6, .2, .6); put(COINS, w(18, 'toast') - .25, .24, 1.2); put(CA + 'hard_pop_click_mixkit2364.mp3', w(18, 'toast') - .05, .2, .3)
put(SPL, w(19, 'arm') + .25, .26, 1.1); put(DRP, w(19, 'cold') - .7, .18, .8); put(SPL, w(19, 'pull') + .12, .3, .9); put(COIN, w(19, 'shilling'), .28, .7)
put(SPL, w(20, 'another') - .1, .28, .7); put(COIN, w(20, 'another') + .12, .26, .5); put(SPL, w(20, 'silver') - .05, .28, .7); put(COIN, w(20, 'fork') - .1, .2, .5)
put(THUD, w(20, 'dinner') + .15, .24, .6); put(COIN, w(20, 'dinner') + .3, .16, .5)
put(CLICK, w(21, 'close') + .1, .34, .5)
for i in range(3): put(STEP, shut + .2 + i * .36, .2 + .03 * i, .4, .05)
put(PA + 'paper_slide_mixkit1530.mp3', 53.6, .24, .7); put(WOOD, w(21, 'five') + .05, .22, .5)
for i in range(5): put(SPL, 57.75 + i * .42, .13, .5, .05)
put(CLICK, w(22, 'opens') + .1, .36, .5); put(COIN, w(23, 'pennies'), .18, .4); put(METAL, w(23, 'nails'), .12, .4); put(COIN, w(23, 'spoons'), .18, .4); put(COINS, w(23, 'gold'), .22, .9)
put(LB + 'impact/movie_impact_intro_presentation_mixkit2902.mp3', w(23, 'enormous') - .05, .24, 1.6)
for i in range(9): put([COIN, METAL, COIN][i % 3], 71.3 + i * .44, [.18, .1, .16][i % 3], .35, .03)
for i in range(2): put(THUD, w(24, 'pats') + .05 + i * .28, .22, .4)
put(CO + 'creaky_closing_wood_door_mixkit189.mp3', 79.3, .2, 1.1); put(CA + 'boing_hit_sound_mixkit2894.mp3', w(25, 'never') - .02, .2, .6); put(THUD, w(25, 'never') + .92, .3, .6)
put(CLOTH, w(26, 'till') + .02, .28, .5)
for q in (86.2, 87.7, 89.3): put(PA + 'paper_quick_movement_mixkit2380.mp3', q, .1, .5)
put(PA + 'page_turn_single_mixkit1104.mp3', 90.6, .22, .8); put(CO + 'door_hard_shut_mixkit196.mp3', w(27, 'made') + .42 if 'made' in [y for y, _ in W['27']['w']] else 92.9, .34, .9)
for x in ('warm', 'new', 'supper'): put(COIN, w(28, x) - .05, .18, .5)
put(SPL, 100.4, .13, .7); put(SPL, w(28, 'alone') + .55, .2, .9); put(DRP, 102.2, .16, .5)
