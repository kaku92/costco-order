import json,sys,re
src,out=sys.argv[1],sys.argv[2]
secs=[];items=[]
for line in open(src,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line or line.startswith('#'): continue
    if line.startswith('@'):
        secs.append(line[1:].strip()); continue
    brand,name,spec,item,orig,disc,price=line.split('|')
    opts=[];kg=False;limit=0
    if ';' in spec:
        spec,extra=spec.split(';',1)
        for part in extra.split(';'):
            part=part.strip()
            if part.startswith('opt='): opts=part[4:].split(',')
            if part=='kg': kg=True
            if part.startswith('limit='): limit=int(part[6:])
    spec=spec.strip()
    items.append(dict(id=item,sec=len(secs)-1,brand=brand.strip(),name=name.strip(),spec=spec,
        orig=int(orig),disc=int(disc),price=int(price),opts=opts,kg=kg,limit=limit))
data=dict(sections=secs,items=items)
open(out,'w',encoding='utf-8').write('// 由 build_data.py 產生：每期換 DM 只要換這個檔\nwindow.DM_ITEMS = '+json.dumps(data,ensure_ascii=False,indent=0).replace('\n{','{')+';\n')
print(len(secs),'sections',len(items),'items')
