import numpy as np, base64, json
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
uri=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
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
core=np.exp(-(rr/.15)**1.5)*.80+np.exp(-(rr/.30)**2)*.42
warm=np.clip(1.15-rr*1.5,0,1)[...,None];colr=np.array([255,214,158])*warm+np.array([150,172,196])*(1-warm)
G=(I[...,None]*colr*1.25+core[...,None]*np.array([255,196,122]))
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
G=255*(1-np.exp(-np.maximum(G,0)/np.array([205,215,235])))
Image.fromarray(np.clip(G,0,255).astype(np.uint8)).resize((1200,1200),Image.LANCZOS).save('w/galaxy.webp',quality=72,method=6)
open('gal.js','w').write('window.GALTEX='+json.dumps(uri('w/galaxy.webp'))+';\n')
