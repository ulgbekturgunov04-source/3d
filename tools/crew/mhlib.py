import numpy as np, json, os
D=os.path.dirname(os.path.abspath(__file__))+'/raw/'
def load():
    v=[];F={};g=None
    for l in open(D+'base.obj'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '): F.setdefault(g,[]).append([int(t.split('/')[0])-1 for t in l.split()[1:]])
    return np.array(v),{k:np.array([q if len(q)==4 else q+[q[-1]] for q in f]) for k,f in F.items()}
V0,FG=load()
_t={}
def target(n):
    if n not in _t:
        a=[l.split() for l in open(D+n.replace('/','_')+'.target') if l.strip() and not l.startswith('#')]
        _t[n]=(np.array([int(x[0]) for x in a],int),np.array([[float(y) for y in x[1:4]] for x in a],float).reshape(-1,3))
    return _t[n]
SK=json.load(open(D+'default.mhskel'));WT=json.load(open(D+'default_weights.mhw'))['weights']
BN=list(SK['bones']);BI={b:i for i,b in enumerate(BN)};PAR=[BI.get(SK['bones'][b]['parent'],-1) if SK['bones'][b]['parent'] else -1 for b in BN]
W=np.zeros((len(V0),len(BN)),np.float32)
for b,l in WT.items():
    if b in BI:
        for i,w in l: W[int(i),BI[b]]+=w
s=W.sum(1);W[s==0,BI['root']]=1;W/=W.sum(1,keepdims=True)
