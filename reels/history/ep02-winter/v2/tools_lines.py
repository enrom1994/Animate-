# script.json -> lines.json for the voice. Run from v2/. Recordings are split where a silence or a change of tone is wanted.
import json, re
S = [l['text'] for l in json.load(open('script.json'))]
SAY = {'January 1709': 'January seventeen oh nine', 'of 1694': 'of sixteen ninety-four', 'Mâcon': 'Mah-cone', 'couvre-feu': 'coovra-fuh', 'Versailles': 'Vair-sigh', 'all that bread': 'all that bread'}
SPLIT = {12: ['You check'], 15: ['Between'], 26: ['Curfew'], 33: ["It's an oak"], 36: ['"Hunger'], 37: ['At Versailles', 'But she'], 39: ['But you'], 46: ['You kick it again', 'One comes'], 51: ['Mother holds'], 52: ['One, two'], 55: ['But that'], 59: ['But Grandfather'], 62: ['That wheat'], 65: ['You try'], 67: ['He says'], 71: ["It's not"], 74: ['It stops'], 75: ["He's got"], 78: ['Together'], 79: ['They shared'], 81: ['Tonight'], 83: ["It's Jeanne"]}
PAUSE = {1: .6, 3: .5, 6: 1.0, 9: .6, 13: .9, 14: .8, 15: .8, 20: .6, 24: .9, 27: .8, 31: .7, 33: .5, 36: 2.2, 39: 1.1, 42: .7, 43: 1.0, 45: .6, 47: .8, 48: 1.0, 49: 1.3, 51: 1.2, 52: 1.0, 53: 1.5, 54: .9, 57: .9, 58: .7, 59: 1.0, 60: .7, 61: 1.4, 63: 1.0, 66: 1.0, 67: 1.0, 68: 2.2, 71: .9, 72: .8, 74: 1.2, 75: 1.0, 76: 1.2, 78: .9, 79: 1.5, 80: .7, 81: 2.0, 82: 1.2, 83: .8, 84: 1.8, 85: 1.1, 86: 3.0}
INNER = {36: .8, 52: .5, 81: .9, 75: .7, 71: .5, 46: .5, 26: .5, 67: .6, 83: .6}
OUT = []
for n, t in enumerate(S, 1):
    parts = [t]
    for s in SPLIT.get(n, []): i = parts[-1].index(s); parts[-1:] = [parts[-1][:i].strip(), parts[-1][i:]]
    for k, p in enumerate(parts):
        v = p.replace('"', '')
        for a, b in SAY.items(): v = v.replace(a, b)
        assert not re.search(r'\d', v), v
        OUT.append({'line': n, 'text': p, 'voice': v, 'pause': PAUSE.get(n, .35) if k == len(parts) - 1 else INNER.get(n, .35)})
json.dump(OUT, open('lines.json', 'w'), indent=1, ensure_ascii=False); print(len(OUT), 'recordings', round(sum(x['pause'] for x in OUT), 1), 's of pauses')
