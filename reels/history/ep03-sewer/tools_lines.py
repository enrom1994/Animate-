# script.json -> lines.json for the voice. Recordings are split where a silence or a change of tone is wanted.
import json, re, sys
S = [l['text'] for l in json.load(open('script.json'))]
SAY = {'in 1850': 'in eighteen fifty', 'Mr. Pike': 'Mister Pike', 'rusted': 'rusted'}
SPLIT = {3: ['You can carry', "But you can't"], 4: ['So can'], 6: ['And this one'], 8: ['Far below'], 9: ['You just'], 10: ['But you'], 15: ['One-Eyed'], 17: ['But Tom'], 26: ['You and Tom'],
 27: ['A warm', 'So what'], 31: [], 34: ['Thirty'], 37: ['The man'], 43: ['But the rock'], 48: ['Tom picks'], 49: ["He's about"], 52: ['A penny'], 58: ["They're on"], 60: ['The whole'], 61: ["It's at your ankles", "It's at your knees"],
 62: ['You follow'], 63: ['You could'], 66: ['The air'], 69: ['And there'], 70: ["He's been"], 74: ['You did'], 76: ['Rich', 'It was never'], 77: ["It's the same"]}
PAUSE = {1: .5, 3: .8, 4: .9, 5: .9, 7: .8, 8: 1.3, 9: .8, 10: .8, 13: .9, 14: .6, 15: .7, 18: .6, 19: .8, 20: .7, 21: 1.0, 22: 1.0, 24: .5, 25: 1.2, 26: .8, 27: 1.0, 28: .7, 29: .6, 30: .6, 31: .6, 32: .9, 33: 1.1,
 35: .9, 36: 1.0, 38: 1.0, 39: 1.0, 40: .7, 41: 2.0, 43: .8, 44: .5, 45: 1.8, 46: 1.0, 47: .9, 48: .7, 49: 1.4, 50: .9, 51: 1.1, 52: .8, 53: .9, 54: 1.0, 55: .8, 56: 1.0, 57: 1.6, 58: .5, 59: .7, 60: 1.2, 61: .9, 62: .7, 63: 1.2, 64: 1.2, 65: 2.4,
 66: .7, 67: 1.2, 68: 2.0, 69: 1.0, 70: .8, 71: .9, 72: 1.5, 73: .6, 74: .9, 75: 1.0, 76: 1.3, 77: .9, 78: .8, 79: .9, 80: 1.2, 81: 2.0, 82: 1.6, 83: 3.0}
INNER = {3: .5, 4: .6, 6: .6, 8: .7, 10: .6, 26: .6, 27: .6, 43: .7, 52: .7, 60: .6, 61: .6, 66: .5, 69: 1.4, 76: .6}
# One line was added after line 1 (draft 5): every key from 2 up moves by one.
SPLIT, PAUSE, INNER = [{(k + 1 if k >= 2 else k): v for k, v in d.items()} for d in (SPLIT, PAUSE, INNER)]; PAUSE[2] = .9; SPLIT[2] = ['You hunt']; INNER[2] = .7; SPLIT[15] = ['You ask'] and SPLIT.get(15, [])
OUT = []
for n, t in enumerate(S, 1):
    parts = [t]
    for s in SPLIT.get(n, []): i = parts[-1].index(s); parts[-1:] = [parts[-1][:i].strip(), parts[-1][i:]]
    for k, p in enumerate(parts):
        v = p.replace('"', '')
        for a, b in SAY.items(): v = v.replace(a, b)
        assert not re.search(r'\d', v), v
        OUT.append({'line': n, 'text': p, 'voice': v, 'pause': PAUSE.get(n, .4) if k == len(parts) - 1 else INNER.get(n, .4)})
json.dump(OUT, open(sys.argv[1] if len(sys.argv) > 1 else 'lines.json', 'w'), indent=1, ensure_ascii=False); print(len(OUT), 'recordings', round(sum(x['pause'] for x in OUT), 1), 's of pauses')
