# script.json -> lines.json for the voice: spoken years, sentences split where a beat of silence is wanted, pauses. Run from v3/
import json, re
S = [l['text'] for l in json.load(open('script.json'))]
SAY = {'In 1633': 'In sixteen thirty-three', 'January 18, 1943': 'January eighteenth, nineteen forty-three', 'in 1721': 'in seventeen twenty-one', 'in 1314': 'in thirteen fourteen', 'by 1363': 'by thirteen sixty-three',
       'the 1940s': 'the nineteen forties', 'By 2002': 'By two thousand and two', "it's 1647": "it's sixteen forty-seven", 'In 1659': 'In sixteen fifty-nine', 'cafés': 'cafes'}
SPLIT = {21: ['And then the whole'], 38: ['You ban it again'], 47: ['And it goes'], 59: ['And some of them'], 63: ['I mean'], 67: ['Only if']}   # line: the starts of new recordings
PAUSE = {2: .5, 4: .6, 6: .7, 12: .5, 19: .9, 21: .9, 28: .8, 31: 1.2, 33: 1.5, 34: 1.5, 41: .7, 46: 1.0, 47: 1.0, 50: .8, 56: .8, 58: 1.2, 59: 1.2, 62: .7, 63: .7, 65: 1.2, 67: .7, 68: .8, 69: 1.0, 71: 2.2}
OUT = []
for n, t in enumerate(S, 1):
    parts = [t]
    for s in SPLIT.get(n, []): i = parts[-1].index(s); parts[-1:] = [parts[-1][:i].strip(), parts[-1][i:]]
    for k, p in enumerate(parts):
        v = p
        for a, b in SAY.items(): v = v.replace(a, b)
        assert not re.search(r'\d', v), v
        OUT.append({'line': n, 'text': p, 'voice': v, 'pause': PAUSE.get(n, .35) if k == len(parts) - 1 else 1.5 if n == 47 else .55})
OUT.append({'line': 73, 'text': 'And subscribe, so you can come along for the next one.', 'voice': 'And subscribe, so you can come along for the next one.', 'pause': .3, 'spare': True})
json.dump(OUT, open('lines.json', 'w'), indent=1, ensure_ascii=False); print(len(OUT), 'recordings')
