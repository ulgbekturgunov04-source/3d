from mhlib import *
R=np.pi/180
def hx(h): 
    h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def rot(ax,a):
    ax=np.asarray(ax,float);ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def minrot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);d=np.dot(a,b)
    if s<1e-6: return np.eye(3) if d>0 else rot([1,0,0],np.pi)
    return rot(c,np.arctan2(s,d))
def noise(p,seed=0):
    p=p+seed*17.31;i=np.floor(p);f=p-i;f=f*f*(3-2*f);o=0
    def h(q): return np.modf(np.abs(np.sin(q@np.array([127.1,311.7,74.7]))*43758.5453))[0]
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2]);o=o+w*h(i+np.array([a,b,c]))
    return o*2-1
def tris(q):
    q=np.asarray(q);t=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);return t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
def normals(v,t):
    n=np.zeros_like(v);f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3): np.add.at(n,t[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def compact(q,*arr):
    u,inv=np.unique(q,return_inverse=True);return inv.reshape(q.shape),[a[u] for a in arr],u
def subdiv(v,q,*att):
    e={};nv=[v];na=[[a] for a in att];n=len(v);E=[];out=[]
    def mid(a,b):
        k=(a,b) if a<b else (b,a)
        if k not in e: e[k]=n+len(E);E.append(k)
        return e[k]
    C=[];ed=[[mid(f[i],f[(i+1)%4]) for i in range(4)] for f in q];nE=len(E)
    for i,f in enumerate(q):
        c=n+nE+i
        for k in range(4): out.append([f[k],ed[i][k],c,ed[i][k-1]])
    E=np.array(E);f=lambda a:np.concatenate([a,(a[E[:,0]]+a[E[:,1]])/2,a[q].mean(1)])
    return f(v),np.array(out),[f(a) for a in att]
def smooth(v,q,it,lam=.5,fix=None):
    e=np.concatenate([q[:,[i,(i+1)%4]] for i in range(4)]);e=np.unique(np.sort(e,1),axis=0);e=e[e[:,0]!=e[:,1]];d=np.zeros(len(v));np.add.at(d,e.ravel(),1);v=v.copy()
    for _ in range(it):
        s=np.zeros_like(v);np.add.at(s,e[:,0],v[e[:,1]]);np.add.at(s,e[:,1],v[e[:,0]]);m=s/np.maximum(d,1)[:,None]-v
        if fix is not None: m[fix]=0
        v+=lam*m
    return v
DOM=W.argmax(1);NAME=np.array(BN,object)
def isb(*keys): return np.array([any(k in BN[d] for k in keys) for d in DOM])
HEADB=isb('head','jaw','neck','oculi','oris','levator','orbicularis','risorius','special','temporalis','tongue','eye')
HAND=isb('wrist','metacarpal','finger');FOOT=isb('foot','toe');ARM=isb('upperarm','lowerarm','shoulder01');LEG=isb('upperleg','lowerleg')
BQ=FG['body'];TQ=FG['helper-tights']
SKIN=['#dba585','#cf9672','#e6b595','#c58a66','#d9a68b'];HAIR=['#2b1f18','#4b3626','#171514','#765a3c','#8d8a86','#33261c']
KIT=dict(crew=dict(top='#22395a',leg='#1d324f',shoe='#1a1b1d',tuck=0),tech=dict(top='#2d4f74',leg='#274567',shoe='#1a1b1d',tuck=0),officer=dict(top='#7f9fbe',leg='#1c2432',shoe='#101112',tuck=1),
 cook=dict(top='#eceeea',leg='#56616b',shoe='#24282c',tuck=0),medic=dict(top='#f0f2f1',leg='#75a9a2',shoe='#dedfda',tuck=0),sport=dict(top='#eff1f0',leg='#25426d',shoe='#d5d7d4',tuck=0,short=1),
 deck=dict(top='#1a1d21',leg='#17191d',shoe='#0e0f10',tuck=0,glove=1),vest=dict(top='#e8ebeb',leg='#1d324f',shoe='#1a1b1d',tuck=1,stripe=1),bare=None)
def adir(q,s): # yelka va bilak yo'nalishi (gavda sanoq tizimida)
    r=rot([0,0,1],q[1]*R*s)@rot([1,0,0],-q[0]*R);u=r@np.array([0,-1.,0]);f=r@(rot([0,1,0],-(q[3] if len(q)>3 else 0)*R*s)@(rot([1,0,0],-q[2]*R)@np.array([0,-1.,0])));return u,f
def figure(kit='crew',pose={},seed=0,hat=None,extra=(),hold=None,closed=False,age=None):
    g=np.random.RandomState(seed*7+3);k=KIT[kit];bare=kit=='bare';P=pose;sh=V0.copy()
    def add(n,w):
        i,d=target(n)
        if len(i): sh[i]+=d*w
    old=age if age is not None else g.choice([0,.1,.2,.35,.5]);add('macrodetails/caucasian-male-young',1-old);add('macrodetails/caucasian-male-old',old)
    fat=g.uniform(-.35,.45);mus=g.uniform(0,.5)
    if fat>0:add('macrodetails/universal-male-young-averagemuscle-maxweight',fat)
    else:add('macrodetails/universal-male-young-averagemuscle-minweight',-fat)
    add('macrodetails/universal-male-young-maxmuscle-averageweight',mus)
    for a in [('head/head-oval','head/head-square','head/head-round','head/head-rectangular'),('nose/nose-hump-incr','nose/nose-curve-concave','nose/nose-curve-convex'),('nose/nose-scale-horiz-incr','nose/nose-scale-horiz-decr'),('chin/chin-width-incr','chin/chin-width-decr'),('chin/chin-prominent-incr','chin/chin-prominent-decr')]: add(a[g.randint(len(a))],g.uniform(.1,.55))
    if closed: add('expression/units/caucasian/eye-left-closure',1);add('expression/units/caucasian/eye-right-closure',1)
    if g.rand()<.4: add('expression/units/caucasian/mouth-corner-puller',.35)
    J={a:sh[b].mean(0) for a,b in SK['joints'].items()};H=np.array([J[SK['bones'][b]['head']] for b in BN]);T=np.array([J[SK['bones'][b]['tail']] for b in BN])
    # ---- suyaklarni burish
    G=[None]*len(BN);HP=np.zeros_like(H);bow=P.get('bow',0)*R;yaw,pit=[a*R for a in P.get('head',(0,0))];tw=P.get('twist',0)*R;lean=P.get('lean',0)*R
    loc={};
    for b in ['spine05','spine04','spine03','spine02','spine01']: loc[b]=rot([1,0,0],bow/5)@rot([0,1,0],tw/5)
    for b in ['neck01','neck02','neck03']: loc[b]=rot([0,1,0],yaw*.2)@rot([1,0,0],pit*.2)
    loc['head']=rot([0,1,0],yaw*.4)@rot([1,0,0],pit*.4);loc['root']=rot([1,0,0],lean)
    fin={}
    for s,sd in ((1,'L'),(-1,'R')):
        q=P.get('a'+sd,(4,9,12,0));i=lambda n:BI[n+'.'+sd]
        if 'ik'+sd in P:
            (tx,ty_,tz),(px,py,pz)=P['ik'+sd];S0=H[i('upperarm01')]+[0,.12,0];v=np.array([s*tx,ty_,tz])-S0;la=np.linalg.norm(H[i('lowerarm01')]-H[i('upperarm01')]);lb=np.linalg.norm(H[i('wrist')]-H[i('lowerarm01')]);dd=min(np.linalg.norm(v),(la+lb)*.99);v=v/np.linalg.norm(v);ca=(la*la+dd*dd-lb*lb)/(2*la*dd);po=np.array([s*px,py,pz],float);po-=po@v*v;po/=np.linalg.norm(po);u=v*ca+po*np.sqrt(max(0,1-ca*ca));f=v*dd-u*la;f/=np.linalg.norm(f)
        else: u,f=adir(q,s)
        el=max(0,(np.degrees(np.arccos(np.clip(-u[1],-1,1)))-50))/130*.45
        loc['clavicle.'+sd]=rot([0,0,1],s*(el-.05));C=loc['clavicle.'+sd]
        d0=H[i('lowerarm01')]-H[i('upperarm01')];e0=H[i('wrist')]-H[i('lowerarm01')]
        A=minrot(C@d0,u);loc['shoulder01.'+sd]=np.eye(3);loc['upperarm01.'+sd]=C.T@A@C  # umumiy = A*C
        B=minrot(A@C@e0,f);loc['lowerarm01.'+sd]=(A@C).T@B@A@C
        t=P.get('t'+sd,0)*R*s;ax=f/np.linalg.norm(f);M=B@A@C;loc['lowerarm02.'+sd]=M.T@rot(ax,t*.5)@M;M2=rot(ax,t*.5)@M;loc['wrist.'+sd]=M2.T@rot(ax,t*.5)@M2
        lat=H[i('finger2-1')]-H[i('finger5-1')];lat/=np.linalg.norm(lat);c=P.get('g'+sd,P.get('grip',.5))
        for fi in range(2,6):
            for j,m in ((1,.75),(2,1.),(3,.7)): loc[f'finger{fi}-{j}.{sd}']=rot(lat*s,-c*m*(1+.08*(fi-3))*1.0)
        loc['finger1-2.'+sd]=rot(lat*s,-c*.35);loc['finger1-3.'+sd]=rot(lat*s,-c*.5)
        l=P.get('l'+sd,(88,7,88) if P.get('sit') else (0,2,0));r=rot([0,0,1],l[1]*R*s);u=r@rot([1,0,0],-l[0]*R)@np.array([0,-1.,0]);f=rot([0,0,1],l[1]*R*s*.4)@rot([1,0,0],-(l[0]-l[2])*R)@np.array([0,-1.,0])
        Lr=loc['root'];u=Lr.T@u;f=Lr.T@f
        d0=H[i('lowerleg01')]-H[i('upperleg01')];e0=H[i('foot')]-H[i('lowerleg01')];A=minrot(d0,u);loc['upperleg01.'+sd]=A;B=minrot(A@e0,f);loc['lowerleg01.'+sd]=A.T@B@A
        M=Lr@B@A;tilt=P.get('f'+sd,0)*R;loc['foot.'+sd]=M.T@rot([1,0,0],tilt)@rot([0,1,0],s*7*R)
    order=[];done=set()
    while len(order)<len(BN):
        for b in range(len(BN)):
            if b not in done and (PAR[b]<0 or PAR[b] in done): order.append(b);done.add(b)
    for b in order:
        L=loc.get(BN[b],np.eye(3));p=PAR[b]
        if p<0: G[b]=L;HP[b]=H[b]
        else: G[b]=G[p]@L;HP[b]=G[p]@(H[b]-H[p])+HP[p]
    G=np.array(G)
    def skin(v,w): 
        o=np.zeros_like(v)
        for b in np.where(w.max(0)>1e-4)[0]: m=w[:,b]>1e-4;o[m]+=w[m,b][:,None]*((v[m]-H[b])@G[b].T+HP[b])
        return o
    parts=[]
    def emit(v,t,c,n=None): 
        if len(t): c=np.broadcast_to(np.asarray(c,float),v.shape).copy();parts.append((v,t,normals(v,t) if n is None else n,c))
    # ---- teri
    sk=hx(SKIN[seed%5]);hc=hx(HAIR[(seed*5+1)%6]) if old<.4 else hx('#8d8a86');ey=(J['eye.L____head']+J['eye.R____head'])/2;mo=(J['oris01____tail']+J['oris05____tail'])/2;hd=J['head____head']
    use=HEADB|HAND|(FOOT|LEG|ARM|True if bare else False)
    if kit=='sport': use=use|isb('upperarm02','lowerarm')
    hatted=hat in('peak','pilot','knit','cook','sauna')
    q=BQ[use[BQ].any(1)];v=sh.copy();n0=normals(sh,tris(BQ))
    col=np.tile(sk,(len(v),1));x,y,z=v.T;f=np.exp(-(((np.abs(x)-.62)/.3)**2+((y-ey[1]+.42)/.28)**2))*(z>.6);col=col*(1-.0*f[:,None])+f[:,None]*.35*(hx('#cf7a62')-col)
    f=np.exp(-((x/.18)**2+((y-ey[1]+.42)/.16)**2))*(z>1.4);col+=f[:,None]*.25*(hx('#c9705a')-col)
    if not closed or 1:
        f=np.clip(1-((np.abs(x)/.62)**2+((y-mo[1]+.18)/.55)**2),0,1)**.5*(z>.5)*HEADB;col+=f[:,None]*(.18+.1*g.rand())*(hx('#7d6a5c')-col) # soqol soyasi
    lip=((np.abs(x)/.27)**2+((y-mo[1])/.105)**2<1)&(z>1.2);col[lip]=sk*.45+hx('#a9524a')*.55
    f=np.exp(-(((np.abs(x)-.32)/.2)**2+((y-ey[1]-.05)/.13)**2))*(z>.8);col*=1-.16*f[:,None]
    ear=(np.abs(x)>.74)&(y>ey[1]-.42)&(y<ey[1]+.3)&(z>-.15)&(z<.75)
    hl=np.where(z>.95,ey[1]+.62-.10*np.cos(x*3),np.where(z>.55,ey[1]+.05+(z-.55)*1.4,np.where(z>.1,ey[1]-.12,hd[1]-.55)));m=np.clip((y-hl)/.07,0,1)*HEADB*(~ear)
    tone=(1+.25*noise(v*np.array([22,9,22]),seed))[:,None];col=col*(1-m[:,None])+m[:,None]*np.clip(hc*tone,0,1);v=v+n0*(m*(.03 if hatted else .07+.05*np.clip((y-ey[1]-.5)/.5,0,1))*(1+.5*noise(v*14,seed)))[:,None]
    if k and k.get('glove'): col[HAND]=hx('#1c1e21');v[HAND]+=n0[HAND]*.035
    if not bare: pass
    q2,(vv,ww,cc),_=compact(q,v,W,col);emit(skin(vv,ww),tris(q2),cc)
    # ---- ko'z, qosh
    hb=BI['head'];stick=lambda v,b:(v-H[b])@G[b].T+HP[b]
    for s,sd in ((1,'l'),(-1,'r')):
        e=sh[np.unique(FG[f'helper-{sd}-eye'])];c=(e.min(0)+e.max(0))/2;r=(e.max(0)-e.min(0)).mean()/2
        an=np.array([0,9,10,24,26,45,70,95])*R;cl=['#0b0b0c','#0b0b0c',['#4a331f','#54788f','#5b6e46'][seed%3],['#4a331f','#54788f','#5b6e46'][seed%3],'#e9e6e0','#ece9e3','#e6ddd6','#e6ddd6'];gz=rot([0,1,0],g.uniform(-.1,.1));V=[];C=[];Q=[];S=14
        for i,a in enumerate(an):
            for j in range(S): t=j/S*2*np.pi;V.append(c+r*1.0*(gz@np.array([np.sin(a)*np.cos(t),np.sin(a)*np.sin(t),np.cos(a)])));C.append(hx(cl[i]))
        for i in range(len(an)-1):
            for j in range(S): Q.append([i*S+j,(i+1)*S+j,(i+1)*S+(j+1)%S,i*S+(j+1)%S])
        emit(stick(np.array(V),hb),tris(np.array(Q)),np.array(C))
        fr=np.where(HEADB&(sh[:,2]>.7)&(np.arange(len(sh))<13380))[0];fp=sh[fr];V=[];Q=[]
        for i in range(8):
            t=i/7;xx=s*(.13+.44*t);yy=ey[1]+.215+.075*np.sin(t*2.3)-.05*t;h=.034*(1-.7*t**2)
            for dy in (-h,h): d=((fp[:,:2]-[xx,yy+dy])**2).sum(1);j=np.argsort(d)[:4];w=1/(d[j]+1e-4);V.append([xx,yy+dy,(fp[j,2]*w).sum()/w.sum()+.035])
        for i in range(7): a=i*2;Q.append([a,a+2,a+3,a+1] if s>0 else [a+1,a+3,a+2,a])
        emit(stick(np.array(V),hb),tris(np.array(Q)),hc*.8)
    # ---- kiyim
    prox={}
    def cloth(q,off,colf,it=2,fold=.05,name=None,clamp=None):
        q2,(vv,ww),_=compact(q,sh,W);vv=smooth(vv,q2,3,.5);vv,q2,(ww,)=subdiv(vv,q2,ww);vv=smooth(vv,q2,2,.5)
        if clamp is not None: vv[:,1]=np.maximum(vv[:,1],clamp)
        t=tris(q2);n=normals(vv,t);vv=vv+n*off(vv)[:,None];pr=(vv.copy(),ww)
        p=skin(vv,ww);p=smooth(p,q2,it,.4);n=normals(p,t);bend=noise(vv*np.array([2.2,6.5,2.2]),seed)+.6*noise(vv*np.array([5,12,5]),seed+3);p=p+n*(fold*bend)[:,None];n=normals(p,t);c=colf(vv)*(1+.05*bend[:,None]);emit(p,t,np.clip(c,0,1),n)
        if name: prox[name]=pr
        return pr
    wy=2.0 # bel sathi
    if not bare:
        top,leg=hx(k['top']),hx(k['leg']);c0=sh[TQ].mean(1);armq=ARM[TQ].any(1)|HAND[TQ].any(1)
        hem=wy-.15 if k['tuck'] else (.35 if kit!='medic' else .35)
        el={s:J[f'lowerarm01.{s}____head'] for s in 'LR'}
        ty=(c0[:,1]>hem-.12)
        if k.get('short'): ty&=~((np.abs(c0[:,0])>2.75))
        topf=lambda v:np.where(((np.sin(v[:,1]*17)>.1)&k.get('stripe',0)&(np.abs(v[:,0])<9))[:,None],hx('#2c4d86'),top)
        leg_off=lambda v:.13+.16*np.clip((-v[:,1]-1)/4,0,1)-.10*np.clip((-v[:,1]-6.3)/1,0,1)
        cloth(TQ[(c0[:,1]<wy+.15)&(c0[:,1]>(-7.35 if kit not in('medic','sport','officer') else -7.8))&~(FOOT[TQ].all(1)&(c0[:,1]<-7.55))],leg_off,lambda v:np.tile(leg,(len(v),1)),fold=.036,name='leg')
        dd=.10 if k['tuck'] else .2
        P0=cloth(TQ[ty],lambda v:dd+(.10 if k['tuck'] else .12)*np.exp(-((v[:,1]-2.2)/1.1)**2)*(np.abs(v[:,0])<2.4)+.05*(np.abs(v[:,0])>2.4),topf,fold=.036,name='top',clamp=hem+.05)
        tv,tw_=P0;torso=np.abs(tv[:,0])<2.25-.12*np.clip(tv[:,1]-4.6,0,2)*0
        body=tv[(np.abs(tv[:,0])<1.95)|(tv[:,1]<4.2)&(np.abs(tv[:,0])<2.15)];bw=tw_[(np.abs(tv[:,0])<1.95)|(tv[:,1]<4.2)&(np.abs(tv[:,0])<2.15)];lv,lw=prox['leg']
        def near(p,V=None,WW=None):
            V=body if V is None else V;WW=bw if WW is None else WW;o=np.zeros((len(p),WW.shape[1]),np.float32)
            for i,a in enumerate(p): j=np.argsort(((V-a)**2).sum(1))[:3];o[i]=WW[j].mean(0)
            return o/o.sum(1,keepdims=True)
        def ringr(y,V,S=28):
            m=V[np.abs(V[:,1]-y)<.28];a=np.arctan2(m[:,0],m[:,2]-.25);r=np.hypot(m[:,0],m[:,2]-.25);o=[]
            for j in range(S): t=j/S*2*np.pi;d=np.abs((a-t+np.pi)%(2*np.pi)-np.pi);u=r[d<.3];o.append(np.percentile(u,85) if len(u) else np.nan)
            o=np.array(o);ok=~np.isnan(o);o=np.interp(np.arange(S),np.where(ok)[0],o[ok]) if ok.any() else np.full(S,1.5);return (o+np.roll(o,1)+np.roll(o,-1))/3
        def band(rows,V=None,WV=None,S=28,arc=None,fold=0):
            VV=body if V is None else V;pts=[];cs=[];Q=[]
            for (y,o,c) in rows:
                r=ringr(y,VV,S)+o
                for j in range(S): t=j/S*2*np.pi;pts.append([r[j]*np.sin(t),y,.25+r[j]*np.cos(t)]);cs.append(hx(c))
            for i in range(len(rows)-1):
                for j in range(S):
                    if arc and not (min(j+.5,S-j-.5)/S*360<arc): continue
                    a,b=i*S+j,i*S+(j+1)%S;Q.append([a,b,b+S,a+S])
            p=np.array(pts);w=near(p,V,WV);pp=skin(p,w);t=tris(np.array(Q));n=normals(pp,t)
            if fold: pp=pp+n*(fold*noise(p*np.array([3,1.2,3]),seed))[:,None]
            emit(pp,np.concatenate([t]),np.array(cs))
        fz=body[body[:,2]>.2];fw=bw[body[:,2]>.2]
        def patch(x0,x1,y0,y1,c,o=.03,nx=4,ny=4,sl=0):
            p=[];Q=[]
            for i in range(ny+1):
                for j in range(nx+1):
                    yy=y0+(y1-y0)*i/ny;xx=x0+(x1-x0)*j/nx+sl*i/ny;d=((fz[:,:2]-[xx,yy])**2).sum(1);a=np.argsort(d)[:5];w=1/(d[a]+2e-3);p.append([xx,yy,(fz[a,2]*w).sum()/w.sum()+o+.045])
            for i in range(ny):
                for j in range(nx): a=i*(nx+1)+j;Q.append([a,a+1,a+nx+2,a+nx+1])
            p=np.array(p);emit(skin(p,near(p,fz,fw)),tris(np.array(Q)),hx(c))
        ds=lambda c,m:'#%02x%02x%02x'%tuple(int(255*max(0,min(1,a*m))) for a in hx(c))
        nk=J['neck01____head'];ny=nk[1]-.42
        # yoqa
        S=28;pts=[];cs=[];Q=[];cc=ds(k['top'],.86 if kit!='officer' else 1.03);nv=sh[(DOM==BI['neck01'])|(DOM==BI['neck02'])|(DOM==BI['spine01'])];nv=nv[(np.abs(nv[:,0])<.95)]
        if kit not in('sport','vest'):
            for (dy,rr,hh) in ((-.42,1.02,0),(-.05,.8,0),(.2,.74,0),(.24,.78,0),(.0,1.0,.12),(-.14,1.13,.26)):
                for j in range(S): t=j/S*2*np.pi;fr=max(0,np.cos(t));pts.append([rr*.92*np.sin(t),ny+.35+dy-fr*(.32+hh)+.12*(1-fr),nk[2]+.05+rr*np.cos(t)*1.0+fr*.12]);cs.append(hx(cc))
            for i in range(5):
                for j in range(S):
                    if i>=2 and (j in(0,S-1)): continue
                    a,b=i*S+j,i*S+(j+1)%S;Q.append([a,b,b+S,a+S] if i<3 else [b,a,a+S,b+S])
            p=np.array(pts);emit(stick(p,BI['spine01'])*.6+stick(p,BI['neck01'])*.4,tris(np.array(Q)),np.array(cs))
        if kit in('crew','tech','officer','cook','medic','deck'):
            bot=wy+.1 if k['tuck'] else .5;patch(-.13,.13,bot,ny+.0,ds(k['top'],.92),.015,2,14)
            for i in range(6): yy=bot+.35+i*(ny-bot-.6)/5;patch(-.035,.035,yy-.035,yy+.035,'#c8cbc6' if kit!='deck' else '#3a3d42',.055,2,2)
        if kit in('crew','tech','officer'):
            for s in(1,-1): patch(s*.55 if s>0 else -1.35,1.35 if s>0 else -.55,3.35,4.25,ds(k['top'],.9),.03);patch(s*.52 if s>0 else -1.38,1.38 if s>0 else -.52,4.12,4.38,ds(k['top'],.82),.05,4,2)
        if kit in('crew','tech'): patch(.58,1.32,4.5,4.74,'#e9ece8',.03,3,2);patch(-1.25,-.65,4.5,4.72,'#d6dcd8',.03,3,2)
        if kit=='officer': patch(-.17,.17,2.35,ny-.12,'#141b27',.06,2,12);patch(-.13,.13,3.4,3.5,'#c9a646',.09,2,1)
        if k['tuck']: band([(wy-.16,.0,'#101113'),(wy-.15,.05,'#101113'),(wy+.17,.05,'#101113'),(wy+.18,.0,'#101113')]);patch(-.24,.24,wy-.15,wy+.17,'#c4a24a' if kit=='officer' else '#8d9194',.12,2,2)
        if kit in('officer',):
            for s in(1,-1):
                hy=[max([q[1] for q in tv[(np.abs(tv[:,0]-s*xx)<.2)&(np.abs(tv[:,2]-.05)<.3)]]+[5.2]) for xx in(1.15,1.8)];yy=hy[0];L=np.array([[s*(1.15+.65*i),hy[i]+.03+dy*.06,.05+dz*.23] for i in(0,1) for dy in(0,1) for dz in(-1,1)]);Q=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];Lq=L[np.array(Q)].reshape(-1,3);emit(stick(Lq,BI['clavicle.'+('L' if s>0 else 'R')]),tris(np.arange(24).reshape(-1,4)),hx('#151d2a'))
                for u in(.3,.55): c=np.array([s*(1.15+.65*u),hy[0]*(1-u)+hy[1]*u+.1,.05]);o=c+np.array([[.06,0,0],[0,0,.06],[-.06,0,0],[0,0,-.06],[0,.04,0]]);emit(stick(o,BI['clavicle.'+('L' if s>0 else 'R')]),np.array([[0,4,1],[1,4,2],[2,4,3],[3,4,0]]),hx('#e8c768'))
        if kit=='medic': band([(-3.4,.55,k['top']),(-2.2,.5,k['top']),(-1,.38,k['top']),(.2,.2,k['top']),(.7,.05,k['top'])],np.concatenate([lv[(lv[:,1]<2)],body]),np.concatenate([lw[(lv[:,1]<2)],bw]),fold=.1)
        if kit=='cook': band([(-3.2,.5,'#dfe5e3'),(-1.5,.4,'#dfe5e3'),(.3,.25,'#dfe5e3'),(2,.12,'#dfe5e3'),(2.3,.13,'#dfe5e3')],np.concatenate([lv[(lv[:,1]<2)],body]),np.concatenate([lw[(lv[:,1]<2)],bw]),arc=95,fold=.08);patch(-.75,.75,2.3,4.6,'#dfe5e3',.08,5,6)
        if 'pdu' in extra and not P.get('sit'):
            S=16;pts=[];Q=[];cs=[];c=np.array([-2.35 if fat<.2 else -2.6,.9,.35])
            for (dy,r,cl) in((-.75,0,'#c94f28'),(-.75,.5,'#c94f28'),(.5,.5,'#d8582d'),(.52,.53,'#a3a9ab'),(.75,.53,'#a3a9ab'),(.76,0,'#a3a9ab')):
                for j in range(S): t=j/S*2*np.pi;pts.append(c+[r*np.cos(t)*.8,dy,r*np.sin(t)]);cs.append(hx(cl))
            for i in range(5):
                for j in range(S): a,b=i*S+j,i*S+(j+1)%S;Q.append([a,a+S,b+S,b])
            emit(stick(np.array(pts),BI['root']),tris(np.array(Q)),np.array(cs));patch(-1.75,-1.62,1.5,5.5,'#b9b39d',.05,1,14,sl=2.65)
        if 'life' in extra:
            o='#e8431f';w='#e4e3db';band([(1.9,.12,o),(2.0,.5,o),(2.6,.62,o),(2.62,.63,w),(2.95,.64,w),(2.97,.63,o),(3.8,.62,o),(3.82,.63,w),(4.15,.6,w),(4.17,.6,o),(4.9,.5,o),(5.5,.36,o),(5.9,.12,o)]);patch(-.05,.05,2.2,5.1,'#1a1a1a',.5,1,8)
        # poyabzal
        q=BQ[FOOT[BQ].all(1)];q2,(vv,ww),_=compact(q,sh,W);vv=smooth(vv,q2,14,.6);vv=vv+normals(vv,tris(q2))*.17;gy=vv[:,1].min();vv[:,1]=np.maximum(vv[:,1],gy+.1);c=np.where((vv[:,1]<gy+.24)[:,None],hx('#0a0a0b') if kit not in('medic','sport') else hx('#f4f4f1'),hx(k['shoe']));emit(skin(vv,ww),tris(q2),c)
        if kit not in('medic','sport','officer'): 
            m=(c0[:,1]<-6.35);q2,(vv,ww),_=compact(TQ[m],sh,W);t=tris(q2);vv=smooth(vv,q2,3,.4);vv+=normals(vv,t)*.2;emit(skin(vv,ww),t,hx(k['shoe']))
    else:
        c0=sh[TQ].mean(1);cloth(TQ[(c0[:,1]<2.0)&(c0[:,1]>-2.6)],lambda v:.16+.12*np.clip(-v[:,1]/2,0,1),lambda v:np.tile(hx('#ece7da'),(len(v),1)),fold=.06)
    # ---- bosh kiyim: bosh kesimiga aniq moslanadi
    hv=sh[HEADB&(np.arange(len(sh))<13380)&(~ear)]
    def hatr(y,S=36):
        m=hv[np.abs(hv[:,1]-y)<.12];a=np.arctan2(m[:,0],m[:,2]-.42);r=np.hypot(m[:,0],m[:,2]-.42);o=[]
        for j in range(S): t=j/S*2*np.pi;d=np.abs((a-t+np.pi)%(2*np.pi)-np.pi);u=r[d<.28];o.append(u.max() if len(u) else np.nan)
        o=np.array(o);ok=~np.isnan(o);return np.interp(np.arange(S),np.where(ok)[0],o[ok]) if ok.any() else np.full(S,.3)
    tp=hv[:,1].max();e=ey[1]
    def capm(rows,S=36,shape=None):
        pts=[];cs=[];Q=[];b=hatr(e+.62)
        for (y,o,c,m) in rows: # m: 1=bosh kesimi, 0=markaz
            for j in range(S):
                t=j/S*2*np.pi;r=(b[j]+o)*m;yy=y+(shape(t,m) if shape else 0);pts.append([r*np.sin(t),yy,.42+r*np.cos(t)]);cs.append(hx(c))
        for i in range(len(rows)-1):
            for j in range(S): a,bb=i*S+j,i*S+(j+1)%S;Q.append([a,bb,bb+S,a+S])
        emit(stick(np.array(pts),hb),tris(np.array(Q)),np.array(cs))
    if hat=='peak':
        capm([(e+.5,.02,'#10141a',1),(e+.5,.07,'#10141a',1),(e+.72,.08,'#10141a',1),(e+.73,.09,'#c99b3a',1),(e+.84,.09,'#c99b3a',1),(e+.85,.08,'#10141a',1),(e+.95,.1,'#12161d',1),(e+1.16,.46,'#12161d',1),(e+1.26,.5,'#12161d',1),(e+1.34,.42,'#12161d',1),(e+1.38,0,'#12161d',.6),(e+1.36,0,'#12161d',.01)],shape=lambda t,m:.12*np.cos(t)*(m>.5))
        S=16;pts=[];Q=[]
        for i in range(4):
            for j in range(S+1): t=(j/S-.5)*2.0;r=hatr(e+.62)[int(round(t/(2*np.pi)*36))%36]+.05+.46*i/3*max(0,np.cos(t*1.5))**.7;pts.append([r*np.sin(t),e+.56-.085*i+.12*np.cos(t)-.06*i*np.cos(t),.42+r*np.cos(t)])
        for i in range(3):
            for j in range(S): a=i*(S+1)+j;Q.append([a,a+1,a+S+2,a+S+1])
        t=tris(np.array(Q));p=stick(np.array(pts),hb);emit(p,np.concatenate([t[:,::-1]]),hx('#08090a'));emit(p-.02*G[hb][:,1],t,hx('#08090a'))
        b=hatr(e+.62)[0];c=np.array([0,e+1.0,.42+b+.2]);o=c+np.array([[.13,0,0],[0,.16,0],[-.13,0,0],[0,-.14,0],[0,0,.07]]);emit(stick(o,hb),np.array([[0,1,4],[1,2,4],[2,3,4],[3,0,4]]),hx('#dcb44c'))
    if hat=='pilot': capm([(e+.55,.03,'#12161c',1),(e+.55,.08,'#12161c',1),(e+.95,.06,'#12161c',1),(e+1.28,-.12,'#12161c',1),(e+1.42,0,'#12161c',.5),(e+1.4,0,'#12161c',.01)],shape=lambda t,m:.1*np.cos(t)**2*(m>.5));b=hatr(e+.62)[0];c=np.array([0,e+.85,.42+b+.1]);emit(stick(c+np.array([[.09,0,0],[0,.09,0],[-.09,0,0],[0,-.09,0],[0,0,.05]]),hb),np.array([[0,1,4],[1,2,4],[2,3,4],[3,0,4]]),hx('#dcb44c'))
    if hat=='knit': capm([(e+.28,.05,'#101215',1),(e+.28,.12,'#15181c',1),(e+.58,.13,'#15181c',1),(e+.6,.08,'#101215',1),(e+.95,.03,'#101215',.98),(e+1.2,-.05,'#101215',.78),(e+1.33,0,'#101215',.42),(e+1.37,0,'#101215',.01)],shape=lambda t,m:.13*np.cos(t)*(m>.9))
    if hat=='cook': capm([(e+.5,.02,'#f6f6f2',1),(e+.5,.07,'#f6f6f2',1),(e+1.05,.08,'#f6f6f2',1),(e+1.1,.35,'#fafaf7',1),(e+1.4,.42,'#fafaf7',1),(e+1.6,.2,'#fafaf7',.95),(e+1.66,0,'#fafaf7',.4),(e+1.64,0,'#fafaf7',.01)])
    if hat=='sauna': capm([(e+.45,.03,'#b9ab8a',1),(e+.45,.28,'#c9bc9b',1),(e+.62,.1,'#cfc3a4',1),(e+1.1,0,'#cfc3a4',.9),(e+1.5,0,'#cfc3a4',.45),(e+1.62,0,'#cfc3a4',.01)])
    if hat in('ear','phones'):
        cl='#e0ae2c' if hat=='ear' else '#1c1f23';S=18
        for s in(1,-1):
            pts=[];Q=[];cs=[];c=np.array([s*.86,e-.08,.3])
            for (d,r,cc) in((0,.33,'#17191b'),(.12,.36,'#17191b'),(.13,.36,cl),(.32,.3,cl),(.36,.18,cl),(.36,0.001,cl)):
                for j in range(S): t=j/S*2*np.pi;pts.append(c+[s*d,r*1.15*np.cos(t),r*np.sin(t)]);cs.append(hx(cc))
            for i in range(5):
                for j in range(S): a,b=i*S+j,i*S+(j+1)%S;Q.append([a,b,b+S,a+S] if s<0 else [a,a+S,b+S,b])
            emit(stick(np.array(pts),hb),tris(np.array(Q)),np.array(cs))
        pts=[];Q=[]
        for i in range(17):
            t=(i/16-.5)*np.pi
            for dz in(-.09,.09): pts.append([1.0*np.sin(t),e+.02+1.2*np.cos(t),.3+dz])
        for i in range(16): a=i*2;Q+= [[a,a+1,a+3,a+2]]
        t=tris(np.array(Q));p=stick(np.array(pts),hb);emit(p,np.concatenate([t]),hx('#1c1f23'));emit(p,t[:,::-1],hx('#1c1f23'))
        if hat=='phones': a=np.array([-.9,e-.3,.6]);b=np.array([-.15,mo[1]-.05,1.75]);ps=[];Q=[];[ps.extend([a+(b-a)*i/5+np.array([0,.03,0])+[-.18*np.sin(i/5*np.pi),0,0],a+(b-a)*i/5-np.array([0,.03,0])+[-.18*np.sin(i/5*np.pi),0,0]]) for i in range(6)];[Q.append([i*2,i*2+2,i*2+3,i*2+1]) for i in range(5)];t=tris(np.array(Q));p=stick(np.array(ps),hb);emit(p,t,hx('#111111'));emit(p,t[:,::-1],hx('#111111'))
    hands={s:HP[BI['wrist.'+s]]+(G[BI['wrist.'+s]]@(T[BI['metacarpal2.'+s]]-H[BI['wrist.'+s]])) for s in 'LR'};eye=stick(ey+[0,0,.55],hb)
    if hold: hold(emit,hands,eye,G,HP)
    # ---- yig'ish
    vs=[p[0] for p in parts];mn=min(p[:,1].min() for p in vs);org=np.array([HP[BI['root']][0],mn,HP[BI['root']][2]+.4])
    out=dict(parts=[((v-org)*.1,t,n,c) for v,t,n,c in parts],hip=(HP[BI['root']][1]-mn)*.1)
    return out
# ---- ushlab turilgan buyumlar
def bxm(emit,c,s,col,Rm=np.eye(3)):
    s=np.array(s)/2;L=np.array([[a,b,d] for a in(-1,1) for b in(-1,1) for d in(-1,1)])*s;Q=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];p=L[np.array(Q)].reshape(-1,3)@Rm.T+np.asarray(c);emit(p,tris(np.arange(24).reshape(-1,4)),hx(col))
def cyl(emit,a,b,r0,r1,col,S=14):
    a=np.array(a,float);b=np.array(b,float);M=minrot(np.array([0,1.,0]),b-a);L=np.linalg.norm(b-a);p=[];Q=[]
    for (y,r) in((0,0),(0,r0),(0,r0),(L,r1),(L,r1),(L,0)):
        for j in range(S): t=j/S*2*np.pi;p.append(M@np.array([r*np.cos(t),y,r*np.sin(t)])+a)
    for i in(0,2,4):
        for j in range(S): u,w=i*S+j,i*S+(j+1)%S;Q.append([u,u+S,w+S,w])
    emit(np.array(p),tris(np.array(Q)),hx(col))
HOLD=dict(
 binoc=lambda e,h,y,G,P:[cyl(e,y+np.array([s*.33,0,-.1]),y+np.array([s*.33,0,.75]),.22,.3,'#1c1f1d') for s in(1,-1)]+[bxm(e,y+np.array([0,0,.3]),(.5,.2,.4),'#1c1f1d')],
 tablet=lambda e,h,y,G,P:(bxm(e,(h['L']+h['R'])/2+[0,.45,.35],(2.3,.1,1.6),'#22282c',rot([1,0,0],.75)),bxm(e,(h['L']+h['R'])/2+[0,.51,.31],(2.0,.04,1.35),'#a8dcd8',rot([1,0,0],.75))),
 clip=lambda e,h,y,G,P:(bxm(e,h['L']+[-.5,.4,.3],(1.9,.08,2.6),'#7a5638',rot([1,0,0],.8)),bxm(e,h['L']+[-.5,.46,.27],(1.7,.04,2.3),'#f3f2ec',rot([1,0,0],.8))),
 mug=lambda e,h,y,G,P:cyl(e,h['R']+[0,-.1,.3],h['R']+[0,.8,.35],.36,.4,'#f0f1ee'),
 spoon=lambda e,h,y,G,P:cyl(e,h['R'],h['R']+[.6,.7,.5],.05,.05,'#cfd4d6',6),
 ladle=lambda e,h,y,G,P:(cyl(e,h['R']+[0,.4,0],h['R']+[.1,-2.2,1.0],.06,.06,'#cfd4d6',8),cyl(e,h['R']+[.1,-2.5,1.0],h['R']+[.1,-2.1,1.0],.25,.35,'#cfd4d6')),
 knife=lambda e,h,y,G,P:(bxm(e,h['R']+[0,-.1,1.4],(.06,.45,1.8),'#dfe4e6'),),
 box=lambda e,h,y,G,P:(bxm(e,(h['L']+h['R'])/2+[0,.9,.5],(3.6,2.4,2.8),'#b08a58'),bxm(e,(h['L']+h['R'])/2+[0,.95,1.91],(1.6,.8,.02),'#efe9da')),
 book=lambda e,h,y,G,P:(bxm(e,(h['L']+h['R'])/2+[.62,.3,.4],(1.3,.12,1.9),'#8f2f2b',rot([1,0,0],1.0)@rot([0,0,1],.25)),bxm(e,(h['L']+h['R'])/2+[-.62,.3,.4],(1.3,.12,1.9),'#8f2f2b',rot([1,0,0],1.0)@rot([0,0,1],-.25)),bxm(e,(h['L']+h['R'])/2+[0,.42,.34],(2.3,.1,1.75),'#f3efe2',rot([1,0,0],1.0))),
 rope=lambda e,h,y,G,P:[cyl(e,(h['L']*(1-i/8)+h['R']*i/8)+[0,-2.2*np.sin(i/8*np.pi),.3],(h['L']*(1-(i+1)/8)+h['R']*(i+1)/8)+[0,-2.2*np.sin((i+1)/8*np.pi),.3],.16,.16,'#c8b27c',8) for i in range(8)],
 bell=lambda e,h,y,G,P:[(cyl(e,h[s]+[-.9,0,.1],h[s]+[.9,0,.1],.12,.12,'#8f979b',8),cyl(e,h[s]+[-1.4,0,.1],h[s]+[-.8,0,.1],.5,.5,'#24282b'),cyl(e,h[s]+[.8,0,.1],h[s]+[1.4,0,.1],.5,.5,'#24282b')) for s in 'LR'])
def guitar(e,h,y,G,P):
    a=h['R']+np.array([.6,-.3,-.35]);b=h['L']+np.array([0,.1,0]);u=(b-a)/np.linalg.norm(b-a);n=np.array([0,0,1.])
    for (d,r) in((-1.0,1.35),(.55,1.05)): c=a+u*d;cyl(e,c-n*.45,c+n*.45,r,r,'#a8652c',24);cyl(e,c+n*.45,c+n*.47,r*.97,r*.97,'#d99a52',24)
    cyl(e,a+u*.5+n*.47,a+u*.5+n*.49,.42,.42,'#20120a',18);cyl(e,a+u*1.4+n*.4,a+u*5.4+n*.4,.22,.17,'#3a2214',8);cyl(e,a+u*5.4+n*.35,a+u*6.4+n*.3,.3,.33,'#3a2214',8)
HOLD['guitar']=guitar
POSE=dict(
 stand=dict(aL=(3,8,14),aR=(5,9,10),lL=(2,3,3),lR=(-2,4,2)),
 attention=dict(aL=(1,6,5),aR=(1,6,5),lL=(0,1,0),lR=(0,1,0),grip=.7),
 cross=dict(aL=(30,10,100,58),aR=(26,10,96,60),lL=(5,5,5),lR=(-3,5,2)),
 walk=dict(aL=(-22,7,18),aR=(24,7,28),lL=(24,2,8),lR=(-16,2,20),bow=3,fR=22),
 run=dict(aL=(-36,9,84),aR=(34,9,88),lL=(46,2,60),lR=(-20,2,44),bow=10,fR=45,fL=-5,grip=1.2),
 sit=dict(sit=1,aL=(28,8,48,6),aR=(26,8,46,6)),
 type=dict(sit=1,aL=(30,8,64,6),aR=(32,8,62,6),bow=8,head=(0,10),grip=.35),
 eat=dict(sit=1,aL=(36,14,58,34),aR=(42,18,92,30),bow=14,head=(0,18),grip=.9),
 talk=dict(sit=1,aL=(30,10,60,20),aR=(46,20,80,6),head=(26,0),bow=4),
 work=dict(aL=(34,9,58,16),aR=(38,9,52,14),bow=12,head=(0,24),lL=(4,4,4),lR=(-3,5,2),grip=.9),
 look=dict(ikL=((.72,7.75,2.35),(1,-.9,.1)),ikR=((.72,7.75,2.35),(1,-.9,.1)),lL=(2,5,2),lR=(-2,5,2),grip=1.),
 point=dict(aL=(80,4,8),aR=(4,9,16),lL=(5,5,4),lR=(-3,5,2),grip=.15),
 carry=dict(aL=(24,10,72,10),aR=(24,10,72,10),bow=-3,lL=(20,2,10),lR=(-12,2,16),grip=.3),
 hold=dict(aL=(24,10,82,26),aR=(24,10,82,26),head=(0,22),lL=(4,4,4),lR=(-3,5,2),grip=.7),
 salute=dict(ikR=((2.3,7.75,1.15),(1,-.45,-.1)),tR=-60,aL=(1,6,5),lL=(0,1,0),lR=(0,1,0),grip=.1),
 lie=dict(aL=(14,10,70,40),aR=(3,12,8),lL=(2,4,3),lR=(4,5,8),fL=35,fR=35,grip=.3),
 read=dict(aL=(40,10,92,24),aR=(40,10,92,24),lL=(34,5,62),lR=(6,5,8),fL=30,fR=30,head=(0,18),grip=.7),
 climb=dict(aL=(128,8,28),aR=(92,8,66),lL=(62,5,84),lR=(4,4,10),bow=4,grip=1.3),
 bike=dict(sit=1,aL=(58,8,22,8),aR=(58,8,22,8),lL=(82,4,84),lR=(38,4,48),bow=22,grip=1.2),
 wheel=dict(sit=1,aL=(46,6,34,4),aR=(46,6,34,4),head=(0,4),grip=1.2),
 peri=dict(ikL=((2.1,7.3,2.6),(1,-1,.1)),ikR=((2.1,7.3,2.6),(1,-1,.1)),bow=6,head=(0,4),lL=(6,8,6),lR=(-4,8,4),grip=1.2),
 guitar=dict(sit=1,aL=(30,38,78,0),aR=(6,24,84,44),head=(18,22),grip=.9),
 lift=dict(sit=1,aL=(20,16,118,0),aR=(24,16,40,0),bow=6,grip=1.4))
