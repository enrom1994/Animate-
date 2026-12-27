# Script draft 2: K = a line whose recording we keep (number from timing.json), text = a new line to record. Writes script_v2.json and SCRIPT_V2.md
import json
OLD={x['line']:x['text'] for x in json.load(open('timing.json'))['items']}
P=[("OPENING",[2,3,4,5,6,7,8,"It comes down to four reasons. And the last one can cost you your life."]),
("WAR: football, sliced bread",["Start with football.",62,"The mayor said it made too much noise.",63,"But why would a king care about a ball?",64,65,"An hour of football was an hour without a bow. And kings needed archers.","Reason number one: war.",66,67,"Centuries later, war came for something even stranger. Sliced bread.",22,23,24,25,"One official even threatened bakers who kept on slicing.",26,"It had not saved as much as they hoped."]),
("MONEY: margarine, cotton",["Kings and wars, fine. But the next ban came from people who sold butter.",10,11,12,13,14,15,16,17,"Reason number two: money.","And in England, money made people cruel. The wrong dress could get you attacked.",49,"Wool makers were furious. Crowds attacked people just for wearing cotton.",50,51,52,53,55,56]),
("FEAR: pinball, video games",["The next ban came with a hammer.",28,29,30,"And on some machines, people played for money. The city feared gambling.",31,32,34,35,36,37,38,39,40,"Reason number three: fear.","So we learned our lesson, right? Not in Greece.",42,43,"Even chess, if you played it on a computer.",44,45,46,47]),
("POWER: Christmas, coffee",["One reason is left. It is the one that kills.",68,69,70,71,72,"In Boston, that lasted twenty-two years.",73,"They could ban the day. They could not ban the party.",74,75,"It was never about the coffee. It was about the talk.","Reason number four: power.",77,78,79,80]),
("ENDING",["So did any of these bans work?",87,90,"[OWNER'S OPINION, one line]","And the sultan who killed for coffee? He died in 1640.","His coffee houses stayed shut for more than ten years after that.",92,91,93,94])]
out=[];md=["# Script draft 2 (27 December 2026): four reasons, two things each","","**NEW** = to be recorded. The rest keeps its recording. Approved by the owner on 27 December 2026. Line 90 waits for the owner.",""];new=0
for h,L in P:
    md+=[f"## {h}",""]
    for x in L:
        k=isinstance(x,int); t=OLD[x] if k else x; new+=not k; out.append({'text':t,**({'keep':x} if k else {})}); md.append(f"{len(out)}. {'' if k else '**NEW** '}{t}")
    md.append("")
used={x for _,L in P for x in L if isinstance(x,int)}; md+=["## Cut",""]+[f"- {t}" for i,t in OLD.items() if i not in used]
json.dump(out,open('script_v2.json','w'),indent=1,ensure_ascii=False); open('SCRIPT_V2.md','w').write('\n'.join(md)+'\n'); print(len(out),'lines',new,'new',len(OLD)-len(used),'cut')
