import re,json,os
d=os.path.dirname(os.path.abspath(__file__))
L=re.findall(r'^\d+\. (.+)$',open(d+'/SCRIPT.md').read(),re.M); json.dump([{'text':x} for x in L],open(d+'/script.json','w'),indent=1,ensure_ascii=False)
