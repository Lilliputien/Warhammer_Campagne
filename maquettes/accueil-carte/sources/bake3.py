# textures 2048x1024 des mondes du dossier : portrait devant, le reste recousu par morceaux nets (pas de moyenne)
import numpy as np, base64, json, cv2, sys
D='/home/claude/warhammer_campagne/systeme/'
uri=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
C={'kharvos':(663,447,413),'solferrum':(672,448,399),'masalis':(677,446,388),'vulkanis-rho':(663,447,423),'occludus-rha':(673,449,418),'ossiana':(675,452,427),'naogeth':(664,445,412),'bastion-ashkar':(664,447,440),'tarn-voidus':(669,447,376),'frostmark-carcer':(669,447,438),'cytherea-minor':(478,440,376),'cendre-basse':(797,447,392),'lacrima':(668,447,338),'echos-shard':(676,434,306)}
# traits uniques (x,y,rayon en unités du disque, y vers le haut) : jamais recopiés ailleurs
U={'solferrum':[(.0,-.30,.36),(-.60,.05,.24),(.06,.32,.16),(-.12,.62,.13),(.05,.84,.2),(.46,.55,.26),(.85,.35,.2)],'bastion-ashkar':[(.22,.20,.74)],'echos-shard':[(.27,.7,.22),(.27,.4,.20),(.27,.1,.20),(.24,-.2,.20),(.18,-.5,.24),(.12,-.8,.25)],'lacrima':[(.52,-.21,.16)],'frostmark-carcer':[(-.45,.12,.52)],'cendre-basse':[(-.45,.22,.42),(.1,-.35,.4)]}
KEEP={'echos-shard':lambda X,Y:np.clip(1-np.abs(X-.25)/.32,0,1)>.25,'bastion-ashkar':lambda X,Y:np.hypot(X-.22,Y-.2)<.8,'solferrum':lambda X,Y:X<.8}
GREY={'lacrima','echos-shard','naogeth','cytherea-minor'}
RAW={'kharvos':.5,'cendre-basse':.25}
W,H=2048,1024;lon=(np.arange(W)+.5)/W*2*np.pi-np.pi;lat=np.pi/2-(np.arange(H)+.5)/H*np.pi;lo,la=np.meshgrid(lon,lat)
V=np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1).astype(np.float32)
blur=lambda a,s:cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rq(r):
    q=r.normal(size=4);w,x,y,z=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]],np.float32)
def noise(r,s):
    a=cv2.GaussianBlur(cv2.resize(r.standard_normal((H//8,W//8)).astype(np.float32),(W,H)),(0,0),s);return a/a.std()
for n in (sys.argv[1:] or C):
    x0,y0,R=C[n];P=cv2.imread(D+n+'.webp')[...,::-1].astype(np.float32);h,w=P.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=(xx-x0)/R;Y=(y0-yy)/R;rr=np.hypot(X,Y);m=(rr<.985).astype(np.float32)
    L=P.mean(2);s=60;bm=blur(m,s)+1e-3;bl=blur(L*m,s)/bm;p=np.percentile(bl[rr<.95],88)
    if n in RAW:A=P*((p/(bl+p*.12))**RAW[n])[...,None];conf=np.ones_like(bl)
    else:A=P*(108/(bl+p*.05+4))[...,None];conf=ss(.10,.42,bl/p)
    tint=0 if n in RAW or n=='tarn-voidus' else .3 if n=='frostmark-carcer' else .65
    if tint:
        lc=np.stack([blur(P[...,k]*m,90) for k in range(3)],-1)+.5;lc/=lc.mean(2,keepdims=True);mc=(P*(m*conf)[...,None]).sum((0,1));mc/=mc.mean();G=(mc/lc)**tint;A=A*G/G.mean(2,keepdims=True)
    if n in GREY:
        g=A.mean(2,keepdims=True);t=(P*(m*conf)[...,None]).sum((0,1));t=t/t.mean();k=.75;A=A*(1-k)+g*t*k
    A=np.clip(A,0,255)
    r=np.random.default_rng(abs(hash(n))%1000 if 0 else sum(map(ord,n)))
    get=lambda I,q:cv2.remap(I,(x0+q[...,0]*R).astype(np.float32),(y0-q[...,1]*R).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if n=='tarn-voidus':
        tri=np.abs(((lo/np.pi+1.5)%2)-1)*2-1;q=np.stack([np.cos(la)*np.sin(tri),np.sin(la)*.985],-1);O=get(A,q)
    else:
        cu=conf*m
        for ux,uy,ur in U.get(n,[]):cu=cu*ss(ur*.95,ur*1.25,np.hypot(X-ux,Y-uy))
        cf=conf.copy()
        if n in KEEP:cf=np.maximum(cf,KEEP[n](X,Y).astype(np.float32))
        cf=cv2.GaussianBlur(cf,(0,0),14)*m
        acc=np.zeros((H,W,3),np.float32);ws=np.full((H,W),1e-20,np.float32)
        for i in range(170):
            if i>=26 and (ws<1e-5).mean()==0:break
            q=V if i==0 else V@rq(r).T;z=q[...,2];lim=.22 if i==0 else .42;wz=ss(lim,lim+.3,z);c=get(cf if i==0 else cu,q).clip(0,1)*(z>.1)
            ww=(wz*c*(3.2 if i==0 else np.clip(1+.30*noise(r,46),.3,2)))**8
            acc+=get(A,q)*ww[...,None];ws+=ww
        O=acc/ws[...,None]
    O=np.clip(O+.55*(O-cv2.GaussianBlur(O,(0,0),1.6)),0,255);O=(O*{'naogeth':.70,'cytherea-minor':.82}.get(n,1)).astype(np.uint8)
    f=f'w/{n}.webp';cv2.imwrite(f,O[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,70]);open(f'w-{n}.js','w').write(f'(window.WTEX=window.WTEX||{{}})[{json.dumps(n)}]={json.dumps(uri(f))};\n');print(n,round(len(open(f,"rb").read())/1024),'Ko',float((ws<1e-12).mean()) if n!='tarn-voidus' else '')
ims=[cv2.resize(cv2.imread(f'w/{n}.webp'),(640,320)) for n in C];ims+=[ims[0]*0];cv2.imwrite('check.png',np.vstack([np.hstack(ims[i*3:i*3+3]) for i in range(5)]))
