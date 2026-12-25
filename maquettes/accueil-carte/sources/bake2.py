import numpy as np, base64, math, json
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
D='/home/claude/warhammer_campagne/systeme/'
uri=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
# ---- textures des mondes, reprojetées depuis les portraits du dossier
C={'kharvos':(663,447,413),'solferrum':(672,448,399),'masalis':(677,446,388),'vulkanis-rho':(663,447,423),'occludus-rha':(673,449,418),'ossiana':(675,452,427),'naogeth':(664,445,412),'bastion-ashkar':(664,447,440),'tarn-voidus':(669,447,376),'frostmark-carcer':(669,447,438),'cytherea-minor':(478,440,376),'cendre-basse':(797,447,392),'lacrima':(668,447,338),'echos-shard':(676,434,306)}
W,H=1024,512;lon=(np.arange(W)+.5)/W*2*np.pi-np.pi;lat=np.pi/2-(np.arange(H)+.5)/H*np.pi;lo,la=np.meshgrid(lon,lat)
V=np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1);c,s=np.cos,np.sin
def rot(ay,ax,az):return np.array([[c(az),s(az),0],[-s(az),c(az),0],[0,0,1]])@np.array([[1,0,0],[0,c(ax),s(ax)],[0,-s(ax),c(ax)]])@np.array([[c(ay),0,-s(ay)],[0,1,0],[s(ay),0,c(ay)]])
VW=[(0,0,0),(1.75,.1,2.3),(-1.75,-.15,3.6),(3.14,.3,.9),(.6,1.4,1.2),(-.8,-1.4,4.4),(2.5,-.8,5.2),(-2.5,.8,2.9),(1.2,-.75,.4),(-1.2,.8,5.6),(-.9,-.7,1.9),(1.0,.8,3.3),(2.3,.55,4.9),(-2.4,-.5,.2),(0,-1.1,2.6),(3.1,-.55,3.9),(1.75,-.4,5.9),(-1.75,.45,1.1)]
for n,(x0,y0,R) in C.items():
    P=np.asarray(Image.open(D+n+'.webp').convert('RGB')).astype(np.float32);L=P.mean(2)
    yy,xx=np.mgrid[0:P.shape[0],0:P.shape[1]];m=(np.hypot(xx-x0,yy-y0)<R*.985).astype(np.float32)
    bl=gf(L*m,75)/(gf(m,75)+1e-3);col=np.stack([gf(P[...,k]*m,75)/(gf(m,75)+1e-3) for k in range(3)],-1).mean((0,1))
    if n in('kharvos','cendre-basse'):A=P*1.0       # mondes à lave : la lumière vient d'eux-mêmes
    else:A=P*(105/(bl+16))[...,None]
    A=np.clip(A,0,255)
    if n=='tarn-voidus':                            # bandes : méridiens repliés
        tri=np.abs(((lo/np.pi+1.5)%2)-1)*2-1;q=np.stack([np.cos(la)*np.sin(tri*1.0),np.sin(la)*.985],-1);O=np.stack([mc(A[...,k],[y0-q[...,1]*R,x0+q[...,0]*R],order=1) for k in range(3)],-1)
    else:
        acc=np.zeros((H,W,3));ws=np.zeros((H,W))+1e-6
        for i,v in enumerate(VW):
            q=V@rot(*v).T;z=q[...,2];w=np.clip((z-.36)/.42,0,1)**2*(5 if i==0 else 1)
            co=[y0-q[...,1]*R,x0+q[...,0]*R];ok=w>0
            acc+=np.stack([mc(A[...,k],co,order=1,mode='nearest') for k in range(3)],-1)*w[...,None];ws+=w
        O=acc/ws[...,None]
    Image.fromarray(np.clip(O,0,255).astype(np.uint8)).save(f'w/{n}.webp',quality=74,method=6);open(f'w-{n}.js','w').write(f'(window.WTEX=window.WTEX||{{}})[{json.dumps(n)}]={json.dumps(uri(f"w/{n}.webp"))};\n')
# ---- galaxie vue de dessus
N=1400;r=np.random.default_rng(40);y,x=np.mgrid[0:N,0:N];X=(x-N/2)/(N/2*.93);Y=(y-N/2)/(N/2*.93);rr=np.hypot(X,Y);th=np.arctan2(Y,X)
def fbm(b,o=6):
    a=np.zeros((N,N));k=1
    for i in range(o):
        q=gf(r.standard_normal((N,N)),b/2**i,mode='wrap');a+=k*q/q.std();k*=.6
    return a/a.std()
n1,n2=fbm(60),fbm(26)
ph=th-3.1*np.log(rr+.09)+n1*.16
arm=np.exp(-((1-np.cos(2*ph))/.55)**1.1)+.62*np.exp(-((1-np.cos(2*ph+2.6))/.45)**1.1)
edge=1/(1+np.exp((rr-.90+n1*.03)*26))
dust=np.clip(1-.75*np.exp(-((1-np.cos(2*ph-.75))/.16)),0,1)
I=(arm*(.55+.32*n2.clip(-1,2))*np.exp(-rr*1.25)*1.15+.16*np.exp(-rr*1.4))*edge*dust
core=np.exp(-(rr/.15)**1.5)*1.15+np.exp(-(rr/.30)**2)*.45
warm=np.clip(1.15-rr*1.5,0,1)[...,None];colr=np.array([255,214,158])*warm+np.array([150,172,196])*(1-warm)
G=(I[...,None]*colr*1.25+core[...,None]*np.array([255,222,170]))
st=(r.random((N,N))<(.0012+.02*I.clip(0,1)))*r.random((N,N))**2;G+=gf(st,.55)[...,None]*900*np.array([1,.95,.88])*edge[...,None]
# Cicatrix Maledictum : de l'Œil de la Terreur à l'est galactique
pts=np.array([(-.46,-.52),(-.34,-.47),(-.20,-.36),(-.04,-.22),(.12,-.09),(.30,-.05),(.50,-.10),(.70,-.13),(.90,-.10)])
from scipy.interpolate import CubicSpline
u=np.linspace(0,1,len(pts));cs=CubicSpline(u,pts);cu=cs(np.linspace(0,1,260));rift=np.zeros((N,N))
wx=X+gf(n2,2)*.012+n1*.014;wy=Y+n1*.018
for i,(a,b) in enumerate(cu):
    f=i/259;w=.020+.020*np.sin(f*9)**2+.045*np.exp(-(f/.09)**2)
    if .16<f<.20:w*=.35                              # passe de Nachmund
    rift=np.maximum(rift,np.exp(-(((wx-a)**2+(wy-b)**2)/w**2)))
rift*=(.55+.35*n2.clip(-1.2,1.6));rift=rift.clip(0,1);halo=gf(rift,22)
hot=np.clip(rift*1.5-.75,0,1)[...,None]
G=G*(1-.75*rift[...,None])+rift[...,None]*(np.array([172,44,104])*(1-hot)+np.array([255,176,190])*hot)*1.1+halo[...,None]*np.array([120,30,96])*1.1
Image.fromarray(np.clip(G,0,255).astype(np.uint8)).resize((1200,1200),Image.LANCZOS).save('w/galaxy.webp',quality=72,method=6)
open('gal.js','w').write('window.GALTEX='+json.dumps(uri('w/galaxy.webp'))+';\n')
fs=list(C)+['galaxy'];sh=Image.new('RGB',(1536,5*256+500))
for i,n in enumerate(fs[:-1]):sh.paste(Image.open(f'w/{n}.webp').resize((512,256)),(i%3*512,i//3*256))
sh.paste(Image.open('w/galaxy.webp').resize((900,500)),(300,1280));sh.save('check.png')
