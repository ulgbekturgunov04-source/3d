# Ekipajni ish joylariga qo'yib, .work/ ga xom geometriya yozadi. Tartib: ./fetch-assets.sh, python3 crew.py, npm ci, node simplify.mjs
from mhfig import *
import json,os
WORK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.work');os.makedirs(WORK,exist_ok=True);w=lambda n:os.path.join(WORK,n)
U,M,D=2.3,-.35,-3.0
# guruh, x, y, z, yo'nalish, kiyim, holat, bosh kiyim, qo'shimcha, buyum
C=[]
def a(g,x,y,z,f,kit,pose,hat=None,ex=(),hold=None,**k): C.append(dict(g=g,x=x,y=y,z=z,f=f,kit=kit,pose=pose,hat=hat,ex=ex,hold=hold,**k))
a('med',20.95,U,-1.1,215,'medic','hold',None,(),'tablet');a('med',19.2,U+.62,-2.35,-90,'crew','lie',lie=1,cover='#e9eeec',closed=False)
for i,x in enumerate((24,25.6,27.2,28.8)): a('post',x,U,-1.62,180+(-14,8,-6,16)[i],'crew','type',(None,'phones','phones',None)[i])
a('post',33.0,U,-1.55,90,'crew','wheel');a('post',33.0,U,-.25,90,'crew','wheel','pilot')
a('post',30.7,U,.55,72,'officer','talk','peak');a('post',31.55,U,-1.62,90,'officer','peri')
a('post',26.1,U,.42,0,'officer','point',None,(),None,age=.35);a('post',24.7,U,1.45,80,'officer','cross','pilot')
a('radio',37,U,-1.45,186,'crew','type','phones');a('radio',39.1,U,-1.45,172,'crew','type','phones')
a('cabin',42.9,U,-1.55,180,'vest','type');a('cabin',46.4,U+.52,-2.45,-90,'crew','read',lie=1,hold='book')
a('sauna',18.9,M+.46,-3.35,8,'bare','sit','sauna');a('sauna',20.1,M+.02,-2.72,-20,'bare','talk',None)
a('gym',23.1,M+.2,-1.3,90,'sport','run');a('gym',24.95,M+.42,.75,90,'sport','bike');a('gym',22.7,M,1.25,20,'sport','lift',None,(),'bell')
for x,z,f,p in((26.83,-2.15,90,'eat'),(26.83,-1.15,90,'talk'),(28.37,-1.65,270,'eat'),(29.63,-1.15,90,'eat'),(31.17,-2.1,270,'talk'),(31.17,-1.15,270,'eat'),(32.43,-1.9,90,'eat'),(33.97,-1.25,270,'eat')): a('mess',x,M,z,f,'crew' if x<33 else 'tech',p,None,(),'spoon' if p=='eat' else 'mug')
a('galley',36.1,M,-2.55,180,'cook','work','cook',(),'ladle');a('galley',38.3,M,-2.15,0,'cook','work','cook',(),'knife')
a('crewcab',41.0,M+.46,-3.5,-90,'crew','read',lie=1,hold='book');a('crewcab',41.0,M+1.56,-3.5,-90,'crew','lie',lie=1,cover='#355f86',closed=True)
a('crewcab',45.0,M,-2.95,-12,'vest','guitar',None,(),'guitar');a('crewcab',47.5,M,-2.3,180,'sport','work')
a('store',23.4,D,-1.7,90,'crew','carry',None,('pdu',),'box');a('store',26.4,D,-1.9,215,'tech','hold','pilot',(),'clip')
a('store',31.9,D,-2.55,180,'vest','work')
BX=[33.9,36.75,39.6,42.45,45.3];TY=[.36,1.1,1.84]
for i,t,cv in((0,1,1),(1,0,1),(2,2,1),(3,1,1),(4,0,1),(4,2,1)): a('berth',BX[i]+1,D+TY[t],-3.2,-90 if i%2 else 90,'vest','lie',lie=1,cover=('#355f86','#4a6b58','#7a4a3f')[i%3],closed=True)
a('berth',BX[2]+1,D+TY[0],-3.2,90,'vest','read',lie=1,hold='book');a('berth',36.25,D+.42,-2.62,180,'vest','climb')
a('berth',41.95,D,-1.35,62,'crew','stand',None,('pdu',));a('berth',42.95,D,-1.2,-70,'crew','cross')
a('berth',29.02,D+.75,1.42,-90,'crew','climb',None,('pdu',))
a('missile',-10.2,-2.1,3.55,165,'tech','hold','pilot',(),'clip');a('missile',3.2,-2.1,3.5,90,'tech','walk',None,('pdu',))
a('torpedo',51.3,-1.6,2.75,150,'tech','cross');a('torpedo',58,-1.6,2.6,-70,'tech','hold','ear',(),'tablet')
a('turbine',-43.6,-2.45,1.3,-90,'tech','hold','ear',(),'tablet');a('turbine',-51.6,-2.45,1.5,150,'tech','work','ear')
# suv yuzasidagi paluba jamoasi (y ni sahna qo'shadi)
for i,x in enumerate((51.5,54.2,56.6,59,61.6,64,66.2,69)): a('deck',x,0,(.35,-.3)[i%2],(0,12,-8,5,180,-6,0,40)[i],'deck',('attention','stand','cross','stand','stand','attention','stand','point')[i],'knit',('life',),'rope' if i in(1,6) else None)
for x,z,f,p in((-27.8,.7,20,'stand'),(-29,-.4,70,'cross'),(-41,.2,-30,'stand')): a('deck',x,0,z,f,'deck',p,'knit',('life',))
for x,z,f,p,h,o in((42.45,.32,80,'look','knit','binoc'),(42.45,-.34,96,'stand','peak',None),(41.55,.34,20,'point','knit',None),(41.2,-.34,150,'cross','knit',None)): a('bridge',x,10.95,z,f,'deck',p,h,(),o)
H=[];P=[];N=[];K=[];I=[];off=0;ti=0
for n,c in enumerate(C):
    f=figure(c['kit'],POSE[c['pose']],n+1,c['hat'],c['ex'],HOLD.get(c['hold']),c.get('closed',False),c.get('age'))
    pp=f['parts'];v=np.concatenate([q[0] for q in pp]);nn=np.concatenate([q[2] for q in pp]);cc=np.clip(np.concatenate([q[3] for q in pp]),0,1);o=0;tt=[];cls=[]
    for q in pp: tt.append(q[1]+o);cls+= [len(q[1])];o+=len(q[0])
    t=np.concatenate(tt);sc=(1,.985,1.015,.97,1.02)[n%5]*1.0;v=v*sc;Mx=np.eye(3)
    if c.get('lie'):
        A=np.array([[1,0,0],[0,0,1],[0,-1,0]],float);v=v@A.T;nn=nn@A.T;v[:,1]-=np.percentile(v[:,1],1.5);v[:,2]-=(v[:,2].min()+v[:,2].max())/2 # bosh -z tomonda
        if c.get('cover'):
            xs=np.linspace(-.42,.42,18);zs=np.linspace(v[:,2].min()+.52,v[:,2].max()+.06,34);hh=np.zeros((34,18))
            for i,z in enumerate(zs):
                for j,x in enumerate(xs): m=(np.abs(v[:,0]-x)<.045)&(np.abs(v[:,2]-z)<.045);hh[i,j]=v[m,1].max() if m.any() else 0
            for _ in range(5): h2=np.pad(hh,1,mode='edge');hh=np.maximum(hh,(h2[:-2,1:-1]+h2[2:,1:-1]+h2[1:-1,:-2]+h2[1:-1,2:])/4)
            gp=[];gc=[];Q=[]
            for i,z in enumerate(zs):
                for j,x in enumerate(xs): gp.append([x,max(.01,hh[i,j]+.02+.008*np.sin(x*31+z*17)),z]);gc.append(hx('#f2f1ec') if i<3 else hx(c['cover'])*(1.12 if i%11==5 else 1))
            for i in range(33):
                for j in range(17): u=i*18+j;Q.append([u,u+18,u+19,u+1])
            gp=np.array(gp);qt=tris(np.array(Q));gn=normals(gp,qt);t=np.concatenate([t,qt+len(v)]);cls.append(len(qt));v=np.concatenate([v,gp]);nn=np.concatenate([nn,gn]);cc=np.concatenate([cc,np.array(gc)])
    Mx=rot([0,1,0],c['f']*R);v=v@Mx.T;nn=nn@Mx.T
    H.append(dict(g=c['g'],p=[round(c['x'],3),round(c['y'],3),round(c['z'],3)],nv=len(v),nt=len(t),head=cls[0]))
    P.append(v);N.append(nn);K.append(cc);I.append(t)
np.concatenate(P).astype('<f4').tofile(w('cp.bin'));np.concatenate(N).astype('<f4').tofile(w('cn.bin'));np.concatenate(K).astype('<f4').tofile(w('cc.bin'));np.concatenate(I).astype('<u4').tofile(w('ci.bin'));json.dump(H,open(w('ch.json'),'w'));print(len(H),'odam',sum(h['nt'] for h in H))
