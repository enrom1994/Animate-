# draft.txt -> script.json + SCRIPT.md (numbered). Run from v3/
import json
L = []; md = ['# Script v3, final draft: one normal day (30 December 2026)', '', 'Voice: the story voice (`reels/STORY_PLAYBOOK.md`, rules 26-33). Facts: `../SOURCES.md`.', '']
for r in open('draft.txt').read().strip().split('\n'):
    if r.startswith('## '): md += ['', r, '']
    else: L.append({'text': r}); md.append(f'{len(L)}. {r}')
json.dump(L, open('script.json', 'w'), indent=1, ensure_ascii=False); open('SCRIPT.md', 'w').write('\n'.join(md) + '\n')
