# SCRIPT.md -> script.json (renumbers the lines)
import re,json
n=0; out=[]
for l in open('SCRIPT.md').read().split('\n'):
    if re.match(r'\d+\. ',l): n+=1; l=f'{n}. '+l.split('. ',1)[1]
    out.append(l)
s='\n'.join(out); open('SCRIPT.md','w').write(s)
json.dump([{'text':m} for m in re.findall(r'(?m)^\d+\. (.+)$',s)],open('script.json','w'),indent=0,ensure_ascii=False)
