import asyncio, json, sys, os, ssl
import edge_tts
L=sys.argv[1]; ovoz=sys.argv[2]; rate=sys.argv[3]
r=json.load(open(L+'/reja.json'))
matn='\n'.join(s['matn'] for s in r['sahnalar'])
async def m():
    c=edge_tts.Communicate(matn,ovoz,rate=rate,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')); w=[]
    with open(f'{sys.argv[4]}.mp3','wb') as f:
        async for x in c.stream():
            if x['type']=='audio': f.write(x['data'])
            elif x['type']=='WordBoundary': w.append({'text':x['text'],'start':x['offset']/1e7,'end':(x['offset']+x['duration'])/1e7})
    json.dump(w,open(f'{sys.argv[4]}.json','w'),ensure_ascii=False,indent=0); print(ovoz,len(w),w[-1] if w else None)
asyncio.run(m())
