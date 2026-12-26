/* ============================================================
   CYTHEREA — CARTE DE LA PAGE SYSTÈME
   Galaxie > sous-secteur Cythonis > système > planète, station ou champ.
   Chargée à la demande par script.js (loadCarte), seulement sur /systeme.
   - Textes et liens : lus dans systeme.js (SYSTEME). Rien de secret ici.
   - Mondes marqués « Corps non répertorié » : générés, sans fiche.
   - Images dans carte/ : monde-<id>.webp est chargée quand on s'approche du monde.
   - Sans WebGL : planètes en vignettes 2D. Mouvement réduit : carte fixe,
     mais on peut toujours se déplacer au clic.
   Ordre du fichier : données, WebGL, mondes, bâtiments, vaisseaux,
   système et sous-secteur, galaxie, lieux, navigation.
   ============================================================ */
window.CytCarte=(()=>{'use strict';
let C=null;
function monter(hero){
const $=i=>document.getElementById('carte-'+i),cv=$('cv'),g=cv.getContext('2d'),ttl=$('ttl');
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let W=0,H=0,D=2,t0=performance.now(),still=false,raf=0,seen=true,light=false;
/* fiches : lues dans systeme.js, jamais recopiées ici */
const DOS=(()=>{const o={},cut=s=>{s=(s||'').replace(/<[^>]+>/g,'');if(s.length<=300)return s;const p=s.slice(0,300),i=Math.max(p.lastIndexOf('. '),p.lastIndexOf(' : '));return i>120?p.slice(0,i+1):p.replace(/\s+\S*$/,'')+'…'},
  w=(e,par)=>{o[e.id]={n:e.nom,g:e.genre,t:e.type,p:e.pop,c:e.classe,x:cut((e.lore||[])[0]),par};(e.enfants||[]).forEach(k=>w(k,e.id))};
  SYSTEME.corps.forEach(e=>w(e,'sys-cytherea'));SYSTEME.sousSecteur.systemes.forEach(e=>w(e,'cythonis'));o.cythonis={n:'Sous-secteur Cythonis',g:'Sous-secteur',t:'Sept systèmes, Imperium Nihilus',p:null,x:cut(SYSTEME.sousSecteur.intro[0])};return o})();
const DIR='carte/',TEX={prime:DIR+'monde-cytherea-prime.webp',spr:DIR+'vignettes.webp',rift:DIR+'cicatrix.webp',gal:DIR+'galaxie.webp',meta:{"kharvos": [0, -0.682], "cytherea-prime": [1, -2.677], "solferrum": [2, -2.575], "masalis": [3, -2.401], "vulkanis-rho": [4, -0.78], "occludus-rha": [5, -2.797], "ossiana": [6, -1.127], "naogeth": [7, -2.318], "bastion-ashkar": [8, -2.875], "tarn-voidus": [9, -2.404], "frostmark-carcer": [10, -2.626], "cytherea-minor": [11, -0.381]},well:[-0.228, 0.2779, 0.9332]};
/* ===== Cytherea Prime en 3D : sphère texturée, flèches-ruches, Voidhold, Escadre de Picket ===== */
const M=1.95,SUN=(()=>{const v=[-.80,.50,.30],l=Math.hypot(...v);return v.map(x=>x/l)})(),TILT=.24;
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*1.22;gl_Position=vec4(a*1.22/'+M.toFixed(3)+',.999,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D T;uniform float rot,pulse,px;uniform vec3 well;
const vec3 L=vec3(-.80,.50,.30);
vec3 obj(vec3 n){float c=cos(.24),s=sin(.24);n=vec3(c*n.x+s*n.y,-s*n.x+c*n.y,n.z);float a=cos(rot),b=sin(rot);return vec3(a*n.x-b*n.z,n.y,b*n.x+a*n.z);}
vec3 tx(vec3 q){return texture2D(T,vec2(atan(q.x,q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.14159265)).rgb;}
void main(){float r=length(v);if(r>1.22)discard;vec3 l=normalize(L);float side=dot(v/max(r,.001),l.xy);
 float halo=exp(-max(r-1.,0.)*21.)*smoothstep(-.35,.85,side);vec3 hc=vec3(1.,.75,.43);
 if(r>1.){gl_FragColor=vec4(hc*halo*.6,halo*.6)*smoothstep(1.22,1.1,r);return;}
 float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(v,z),q=obj(n);
 vec3 t=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.3:.3,(i==0||i==2)?-.3:.3)*px;vec2 w=v+o;float k=min(dot(w,w),.999);t+=tx(obj(vec3(w,sqrt(1.-k))));}t*=.25;
 vec2 e=normalize(l.xy)*.006;vec2 w=v+e;float hb=dot(w,w)<1.?tx(obj(vec3(w,sqrt(1.-dot(w,w))))).r:t.r;
 float glass=smoothstep(.25,.6,t.b),crack=max(t.b-.79,0.)*4.7,nl=dot(n,l);
 float day=smoothstep(-.10,1.02,nl+(t.r-hb)*1.3*(1.-smoothstep(.02,.25,t.b)));
 vec3 ground=mix(vec3(.50,.40,.29),vec3(1.12,.97,.76),clamp(t.r*1.15,0.,1.))*t.r*1.95*day;
 float sp=max(dot(n,normalize(l+vec3(0.,0.,1.))),0.);
 vec3 gl=vec3(.017,.021,.025)+vec3(.80,.86,.88)*(pow(sp,30.)*.95+pow(sp,6.)*.12)*(1.-crack*.55)*step(0.,nl);
 vec3 c=mix(ground,gl,glass);
 c+=vec3(1.,.67,.31)*pow(t.g,1.25)*mix(1.75,.2,smoothstep(.0,.5,day))*(1.-glass);
 float d=distance(q,well);
 c+=vec3(.50,.80,.95)*glass*(exp(-d*15.)*.75+crack*exp(-d*5.)*1.5)*pulse;
 c=mix(c,vec3(.75,.94,1.)*pulse,smoothstep(.034,.026,d)*glass);c*=1.-smoothstep(.024,.017,d)*.93*glass;
 float f=pow(1.-z,3.);c+=hc*f*smoothstep(-.3,.9,nl)*1.1;c+=vec3(.14,.12,.10)*f*.35;
 c=1.-exp(-c*1.35);float a=smoothstep(1.,1.-px*1.6,r);gl_FragColor=vec4(mix(hc*halo*.6,c,a),mix(halo*.6,1.,a));}`;
const VM=`attribute vec3 p,n;attribute vec3 k;uniform mat3 B;uniform vec3 C;uniform float S;varying vec3 P,N,K;void main(){P=C+B*p*S;N=B*n;K=k;gl_Position=vec4(P.xy/${M.toFixed(3)},-P.z*.3,1.);}`;
/* K : u, v (longueurs), matière 0 pierre · 1 métal · 2 forge · 3 tuyères */
const FM=`precision highp float;varying vec3 P,N,K;uniform float haze,free,hk,gd,rk,pn;uniform vec3 ton,win,hz;uniform mat3 B;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cre(vec3 q){vec3 b=floor(q);float c=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int m=-1;m<2;m++){vec3 o=b+vec3(float(i),float(j),float(m));float u=h3(o+.5),R=.18+.36*u*u,d=distance(q,o+vec3(h3(o+3.1),h3(o+7.7),h3(o+5.3)))/R;if(u>.3&&d<1.6)c+=R*(min(d*d-1.,0.)*.8+.35*exp(-(d-1.)*(d-1.)*20.));}return c;}
float roc(vec3 p){return n3(p*3.1)*.30+n3(p*7.3)*.17+n3(p*16.)*.09+n3(p*37.)*.045+cre(p*2.4)*.34+cre(p*6.1)*.13;}
float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.54);}
void main(){float r2=dot(P.xy,P.xy);if(free<.5&&r2<1.&&P.z<sqrt(1.-r2))discard;
 vec3 l=normalize(vec3(-.80,.50,.30)),n=normalize(N);float b=dot(P,l),alt=length(P)-1.;
 float lit=smoothstep(-.05,.10,b+max(alt,0.)*.9);if(free>.5)lit=1.;else if(haze<.5)lit=(b<0.)?smoothstep(.96,1.06,dot(P,P)-b*b):1.;
 float d=max(dot(n,l),0.)*lit,al=1.;if(rk>.5){vec3 lo=l*B;float r0=roc(K*1.6+3.);d=clamp(dot(n,l)+(r0-roc(K*1.6+3.+lo*.05))*2.6,0.,1.)*smoothstep(-.12,.10,dot(n,l));al=.62+1.1*r0;}else if(pn>0.&&K.z<1.5){vec2 q=K.xy/pn,c1=floor(q),f1=fract(q),c2=floor(q*vec2(3.,2.)+h(c1)*7.);al=(.66+.44*h(c1))*(.86+.24*h(c2))*(1.-.42*(1.-step(.05,f1.x)*step(.07,f1.y)));if(free>.5)al*=.62+.38*smoothstep(-.6,.7,n.y);else al=.35+.72*al;d+=.30*pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),10.)*lit*h(c2);}vec3 base=(rk>.5||K.z<.5)?ton:mix(vec3(.31,.275,.25),ton,.5*step(gd,.01));
 vec2 g=vec2(K.x,K.y)/gd,c=floor(g),f=fract(g);
 base*=al;vec3 o=base*(d*2.7+.05+.11*max(n.z,0.)+.13*(1.-lit)*max(dot(n,vec3(.25,.35,.9)),0.))+vec3(.085,.079,.073)*win*(1.-lit)*exp(-max(alt,0.)*7.);if(rk<.5)o*=.78+.22*step(.16,f.y);
 float w=(1.-rk)*step(.66,h(c+3.))*step(.22,f.x)*step(f.x,.80)*step(.26,f.y)*step(f.y,.82);
 o+=win*w*(1.25-.95*clamp(d*1.6,0.,1.))*(.45+.8*h(c+9.));
 o+=ton*vec3(2.5,2.21,1.615)*pow(1.-abs(n.z),3.)*lit*.20*step(0.,dot(n,l)+.3);
 if(rk>.5)o+=0.;else if(K.z>2.5)o=vec3(.75,.90,1.)*1.7;else if(K.z>1.5)o=vec3(1.,.47,.14)*(1.2+.8*h(c));
 float s=haze*hk*exp(-max(alt,0.)*34.)*.8;o=mix(o,hz*(.07+.95*smoothstep(-.1,.9,b)),s);
 o=1.-exp(-o*1.35);gl_FragColor=vec4(o,1.);}`;
/* --- petit modeleur : tout est fait de fûts facettés --- */
const V3={a:(p,q,s=1)=>[p[0]+q[0]*s,p[1]+q[1]*s,p[2]+q[2]*s],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u:v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]}};
function tube(o,p0,p1,r0,r1,n,mat=0,ph=0){const ax=V3.u(V3.a(p1,p0,-1)),ref=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0],u=V3.u(V3.x(ref,ax)),w=V3.x(ax,u),H=Math.hypot(...V3.a(p1,p0,-1)),sd=o.length*.013;
  const at=(p,r,i)=>{const a=ph+i/n*TAU;return V3.a(V3.a(p,u,Math.cos(a)*r),w,Math.sin(a)*r)};
  const tri=(A,B,C,N,ka,kb,kc)=>{for(const[q,k]of[[A,ka],[B,kb],[C,kc]])o.push(...q,...N,...k)};
  for(let i=0;i<n;i++){const a=at(p0,r0,i),b=at(p0,r0,i+1),c=at(p1,r1,i+1),d=at(p1,r1,i),m=ph+(i+.5)/n*TAU,N=V3.u(V3.a(V3.a([ax[0]*(r0-r1)/H,ax[1]*(r0-r1)/H,ax[2]*(r0-r1)/H],u,Math.cos(m)),w,Math.sin(m)));
    const L=2*r0*Math.sin(Math.PI/n),e=sd+i*.31;tri(a,b,c,N,[e,0,mat],[e+L,0,mat],[e+L,H,mat]);if(r1>1e-5)tri(a,c,d,N,[e,0,mat],[e+L,H,mat],[e,H,mat]);
    if(r1>.0015)tri(d,c,p1,ax,[e+Math.cos(m)*r1,Math.sin(m)*r1,mat],[e+Math.cos(m+.7)*r1,Math.sin(m+.7)*r1,mat],[e,0,mat]);if(r0>.0015&&mat)tri(b,a,p0,ax.map(x=>-x),[0,0,mat],[0,0,mat],[0,0,mat])}}
function hive(o,lon,lat,s,r){const N=[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)],T=V3.u(V3.x([0,1,0],N)),B=V3.x(N,T);
  const at=(x,y,h)=>V3.a(V3.a(N.map(q=>q*(1+h-(x*x+y*y)/2)),T,x),B,y),col=(x,y,a,b,r0,r1,n,ph)=>tube(o,at(x*s,y*s,a*s),at(x*s,y*s,b*s),r0*s,r1*s,n,0,ph);
  col(0,0,-.12,.09,.56,.50,12,.2);col(0,0,.08,.17,.43,.39,10,.5);col(0,0,.16,.25,.31,.28,8,.1);
  [[.20,.24,.50,.185],[.155,.50,.72,.14],[.115,.72,.90,.10],[.072,.90,1.02,.060]].forEach(([a,h0,h1,b],i)=>{col(0,0,h0,h1,a,b,8,i*.39);if(i<3)for(let j=0;j<4;j++){const q=j*TAU/4+i*.39;col(Math.cos(q)*b*1.02,Math.sin(q)*b*1.02,h1-.16,h1+.10,.026,.022,4,q);col(Math.cos(q)*b*1.02,Math.sin(q)*b*1.02,h1+.10,h1+.19,.024,0,4,q)}});col(0,0,1.02,1.12,.05,.02,6,0);col(0,0,1.12,1.42,.011,0,4,0);
  const n=17+Math.floor(r()*6);for(let i=0;i<n;i++){const a=i/n*TAU*2.4+r(),q=.15+.33*Math.sqrt(r()),x=Math.cos(a)*q,y=Math.sin(a)*q,h=Math.max(.22,(1-q*1.55)*(.55+r()*.5)),w=.030+r()*.030;col(x,y,-.05,h*.80,w,w*.92,r()>.5?4:6,r());col(x,y,h*.80,h*.95,w*.70,w*.62,4,r());col(x,y,h*.95,h*1.13,w*.5,0,4,r())}}
const FLECHE=[.40,.03];
function meshHives(){const r=rnd(77),o=[],W=TEX.well;hive(o,...FLECHE,.36,r);
  for(let i=0;i<8;i++){const y=.82-1.5*(i+.5)/8,lat=Math.asin(y),lon=i*2.39996+.7,N=[Math.cos(lat)*Math.sin(lon),y,Math.cos(lat)*Math.cos(lon)];
    if(N[0]*W[0]+N[1]*W[1]+N[2]*W[2]>.80)continue;const F=[Math.cos(FLECHE[1])*Math.sin(FLECHE[0]),Math.sin(FLECHE[1]),Math.cos(FLECHE[1])*Math.cos(FLECHE[0])];if(N[0]*F[0]+N[1]*F[1]+N[2]*F[2]>.88)continue;hive(o,lon,lat,.17+r()*.09,r)}return new Float32Array(o)}
function meshVoid(){const o=[],r=rnd(12),t=(a,b,q,w,n,m,p)=>tube(o,a,b,q,w,n,m,p);
  t([0,-.02,0],[0,.004,0],.062,.07,10,1);t([0,.004,0],[0,.02,0],.052,.045,8,1);
  for(let i=0;i<13;i++){const a=i*2.4,q=.008+.0036*i,x=Math.cos(a)*q,z=Math.sin(a)*q,h=(.17-q*2)*(.6+r()*.5),w=.0085+r()*.006;t([x,.01,z],[x,h*.75,z],w,w*.8,6,1,r());t([x,h*.75,z],[x,h,z],w*.55,w*.35,5,1);t([x,h,z],[x,h*1.3,z],w*.22,0,4,1)}
  for(let i=0;i<7;i++){const a=i*2.4+1,q=.006*i,x=Math.cos(a)*q,z=Math.sin(a)*q,h=.05+r()*.075;t([x,-.015,z],[x,-h,z],.0095,.005,5,1);t([x,-h,z],[x,-h-.03,z],.003,0,4,1)}
  [0,2.25,4.05].forEach((an,k)=>{const D=[Math.cos(an),0,Math.sin(an)],E=[-D[2],0,D[0]],P=(l,s,y)=>[D[0]*l+E[0]*s,y,D[2]*l+E[2]*s];
    for(const s of[-.03,.03])t(P(.04,s,-.026),P(.30,s*.8,-.026),.0065,.005,4,1,.78);
    for(let l=.075;l<.3;l+=.028){t(P(l,-.03,-.026),P(l,.03,-.026),.0035,.0035,4,1);t(P(l,-.03,-.03),P(l,-.03,-.05-r()*.03),.0018,.0008,4,1);if(k){for(const s of[-1,1]){t(P(l,s*.031,-.026),P(l,s*.026,.012),.0026,.002,4,1);t(P(l,s*.026,.012),P(l,0,.03),.002,.002,4,1)}}}
    t(P(.075,0,-.020),P(.285,0,-.020),.0055,.0045,4,2);
    const seg=k==0?[[.066,.108],[.114,.156],[.162,.204],[.21,.25]]:k==1?[[.066,.108],[.114,.150]]:[];seg.forEach(([a,b],i)=>t(P(a,0,.008),P(b,0,.008),.0285-.001*i,.0275-.0015*i,10,1));
    if(!k){t(P(.254,0,.008),P(.305,0,.012),.024,.009,8,1);t(P(.10,0,.03),P(.10,0,.058),.007,.004,4,1);t(P(.12,0,.03),P(.12,0,.046),.005,.003,4,1)}});return new Float32Array(o)}
function meshShip(){const o=[],t=(a,b,q,w,n,m,p)=>tube(o,a,b,q,w,n,m,p);t([-.034,0,0],[.012,0,0],.0085,.0075,4,1,.78);t([.012,0,0],[.042,-.002,0],.0075,.0012,4,1,.78);t([-.026,.004,0],[-.026,.020,0],.0052,.0028,4,1);t([-.012,.004,0],[-.012,.012,0],.004,.0025,4,1);t([-.034,0,0],[-.039,0,0],.0062,.0045,6,3);return new Float32Array(o)}
let GL=null;const glc=document.createElement('canvas');
function initGL(im){const x=glc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true,preserveDrawingBuffer:true});if(!x)return;
  const prog=(a,b)=>{const p=x.createProgram();for(const[ty,s]of[[x.VERTEX_SHADER,a],[x.FRAGMENT_SHADER,b]]){const o=x.createShader(ty);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(o));x.attachShader(p,o)}x.linkProgram(p);return p};
  const A=prog(VS,FS),B=prog(VM,FM),buf=d=>{const b=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,b);x.bufferData(x.ARRAY_BUFFER,d,x.STATIC_DRAW);return{b,n:d.length/9}};
  const quad=buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));const tP=x.createTexture();x.bindTexture(x.TEXTURE_2D,tP);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,im);
  x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.REPEAT);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR);
  const ua=n=>x.getUniformLocation(A,n),ub=n=>x.getUniformLocation(B,n);x.useProgram(A);x.uniform3fv(ua('well'),TEX.well);
  GL={x,A,B,quad,hives:buf(meshHives()),voidh:buf(meshVoid()),ship:buf(meshShip()),rot:ua('rot'),pulse:ua('pulse'),px:ua('px'),uB:ub('B'),uC:ub('C'),uS:ub('S'),uH:ub('haze'),uF:ub('free'),uT:ub('ton'),uW:ub('win'),uZ:ub('hz'),uK:ub('hk'),uG:ub('gd'),uR:ub('rk'),uP:ub('pn'),aa:x.getAttribLocation(A,'a'),ap:x.getAttribLocation(B,'p'),an:x.getAttribLocation(B,'n'),ak:x.getAttribLocation(B,'k'),tP};
  const G=GL.G=prog(VS,FSG);GL.ga=x.getAttribLocation(G,'a');GL.gu={};for(const n of['mode','rot','px','emis','mic','atm','T','E','st'])GL.gu[n]=x.getUniformLocation(G,n)}
/* matrices en colonnes ; toView : repère planète -> écran */
const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o.push(a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]);return o},rY=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],rX=a=>[1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)],rZ=a=>[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],app=(m,v)=>[0,1,2].map(r=>m[r]*v[0]+m[3+r]*v[1]+m[6+r]*v[2]);
const toView=t=>mul(rZ(TILT),rY(-spin(t)));
const TURN={},turn=id=>TURN[id]?TURN[id].a:0,spin=t=>-.42+t*.05+turn('cytherea-prime'),beat=t=>.55+.45*Math.pow(.5+.5*Math.sin(t*TAU/6),2);
/* orbites autour de la planète, en rayons planétaires */
const orb=(m,rad,inc,roll)=>{const v=[Math.cos(m)*rad,0,Math.sin(m)*rad];return app(mul(rZ(roll),rX(inc)),v)};
const wide=()=>W>=640,voidAt=t=>orb(.62-t*.03,wide()?1.66:1.22,.30,.10),shipAt=(t,i)=>orb(2.45-t*.05+i*.125,(wide()?1.46:1.2)+i*.04,.36,-.18+i*.012),moonAt=t=>orb(3.75-t*.022,wide()?1.78:1.28,.42,.16);
function meshOn(){const{x}=GL;x.useProgram(GL.B);x.uniform3f(GL.uT,.40,.335,.26);x.uniform3f(GL.uW,1,.66,.30);x.uniform3f(GL.uZ,.66,.49,.28);x.uniform1f(GL.uK,1);x.uniform1f(GL.uG,.0105);x.uniform1f(GL.uR,0);x.uniform1f(GL.uP,0);x.enable(x.DEPTH_TEST);for(const a of[GL.ap,GL.an,GL.ak])x.enableVertexAttribArray(a)}
function drawMesh(m,B,C,S,h,free){const{x}=GL;x.bindBuffer(x.ARRAY_BUFFER,m.b);x.vertexAttribPointer(GL.ap,3,x.FLOAT,false,36,0);x.vertexAttribPointer(GL.an,3,x.FLOAT,false,36,12);x.vertexAttribPointer(GL.ak,3,x.FLOAT,false,36,24);x.uniformMatrix3fv(GL.uB,false,B);x.uniform3fv(GL.uC,C);x.uniform1f(GL.uS,S);x.uniform1f(GL.uH,h);x.uniform1f(GL.uF,free?1:0);x.drawArrays(x.TRIANGLES,0,m.n)}
function globe(cx,cy,R,t,al,orbiters){if(!GL){sprite('cytherea-prime',cx,cy,R,-2.4,al);return}
  const s=Math.round(Math.min(1700,R*2*M*D)),{x}=GL;if(glc.width!==s)glc.width=glc.height=s;
  x.viewport(0,0,s,s);x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT);x.disable(x.DEPTH_TEST);
  x.useProgram(GL.A);x.bindBuffer(x.ARRAY_BUFFER,GL.quad.b);x.enableVertexAttribArray(GL.aa);x.vertexAttribPointer(GL.aa,2,x.FLOAT,false,0,0);x.uniform1f(GL.rot,-spin(t));x.uniform1f(GL.pulse,beat(t));x.uniform1f(GL.px,2*M/s);x.drawArrays(x.TRIANGLES,0,6);
  meshOn();
  drawMesh(GL.hives,toView(t),[0,0,0],1,1);
  if(orbiters){drawMesh(GL.voidh,mul(mul(rZ(.10),rX(.38)),rY(2.75+t*.02)),voidAt(t),1.22,0);for(let i=0;i<3;i++){const a=shipAt(t,i),b=shipAt(t+.5,i);drawMesh(mesh(...[FR,DE,TR][i]),mul(rZ(Math.atan2(b[1]-a[1],b[0]-a[0])),rX(.4)),a,.20,0)}}
  g.globalAlpha=al;g.drawImage(glc,cx-R*M,cy-R*M,R*2*M,R*2*M);g.globalAlpha=1}
/* ===== autres mondes : texture tirée du dossier (mode 0) ou surface générée puis cuite en texture (mode 1) ===== */
const NZ=`float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FSG=`precision highp float;varying vec2 v;uniform sampler2D T,E;uniform float mode,rot,px,emis,mic;uniform vec3 atm;uniform vec4 st[4];
const vec3 L=vec3(-.80,.50,.30);
vec3 obj(vec3 n){float c=cos(.24),s=sin(.24);n=vec3(c*n.x+s*n.y,-s*n.x+c*n.y,n.z);float a=cos(rot),b=sin(rot);return vec3(a*n.x-b*n.z,n.y,b*n.x+a*n.z);}
vec2 uv(vec3 q){return vec2(atan(q.x,q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.14159265);}
${NZ}
void main(){float r=length(v);if(r>1.22)discard;vec3 l=normalize(L);float side=dot(v/max(r,.001),l.xy);
 float halo=exp(-max(r-1.,0.)*24.)*smoothstep(-.35,.85,side)*max(atm.r,max(atm.g,atm.b));vec3 hc=atm;
 if(r>1.){gl_FragColor=vec4(hc*halo*.6,halo*.6)*smoothstep(1.22,1.1,r);return;}
 float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(v,z),q=obj(n),lo=obj(l);float nl=dot(n,l),sea=0.,cl=0.;vec4 t=vec4(0.);
 for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.28:.28,(i==0||i==2)?-.28:.28)*px,w=v+o;t+=texture2D(T,uv(obj(vec3(w,sqrt(1.-min(dot(w,w),.999))))));}t*=.25;
 vec3 a,em=vec3(0.);float mi=mic*(ns(q*170.)-ns(q*170.+lo*.55)+.7*ns(q*390.)-.7*ns(q*390.+lo*.55));
 if(mode<.5){vec3 c=t.rgb;vec2 w=v+normalize(l.xy)*.0065;float b=dot(c,vec3(.333)),b2=dot(w,w)<1.?dot(texture2D(T,uv(obj(vec3(w,sqrt(1.-dot(w,w)))))).rgb,vec3(.333)):b;nl+=(b-b2)*1.25+mi;a=c*c*2.1+c*.25;
  em=emis>=0.?c*emis*smoothstep(.10,.42,c.r-max(c.g,c.b)*1.2)*3.:c*(-emis)*smoothstep(.62,.92,b)*2.4;}
 else{vec4 e=texture2D(E,uv(q));vec3 ea=normalize(vec3(q.z,0.,-q.x)+1e-5),no=cross(q,ea);vec2 d=e.rg*2.-1.;sea=t.a;cl=e.a;
  nl=dot(normalize(q+(ea*d.x+no*d.y)*1.1),lo)+mi*(1.-sea)*(1.-cl);a=t.rgb*t.rgb;
  float sh=texture2D(E,uv(normalize(q+lo*.014))).a;a*=1.-.45*sh*(1.-cl);em=(emis>0.?vec3(1.,.38,.11):vec3(1.,.70,.36))*e.b*1.7;}
 float oc=0.;for(int i=0;i<4;i++){float R=st[i].w;if(R<=0.)continue;vec3 D=st[i].xyz,d=q-D;float dl=dot(d,d);if(dl>R*R*22.)continue;vec3 lt=lo-D*dot(lo,D);float ln=max(length(lt),.001);vec3 U=-lt/ln;float xx=dot(d,U),yy=length(d-U*xx-D*dot(d,D)),le=R*(1.1+1.3*ln/max(dot(lo,D),.22));oc=max(oc,.62*exp(-dl/(R*R*1.1)));oc=max(oc,.72*smoothstep(R*.85,R*.25,yy)*smoothstep(-R*.6,R*.2,xx)*smoothstep(le,le*.35,xx)*smoothstep(-.05,.2,dot(lo,D)));}
 a*=1.-oc;float day=smoothstep(-.10,1.,nl);vec3 c=a*day*2.3+em*(1.-smoothstep(.05,.55,day)*(emis>.9||mode<.5?.55:.96));
 float sp=max(dot(n,normalize(l+vec3(0.,0.,1.))),0.);c+=vec3(1.,.93,.82)*pow(sp,40.)*.5*sea*(1.-cl);
 c=mix(c,vec3(.80,.77,.72)*smoothstep(-.10,1.,dot(n,l)+(cl-.5)*.12)*1.25,cl*.85);
 float f=pow(1.-z,3.);c+=hc*f*smoothstep(-.3,.9,dot(n,l))*.95;c+=vec3(.12,.12,.13)*f*.3;
 c=1.-exp(-c*1.35);float A=smoothstep(1.,1.-px*1.6,r);gl_FragColor=vec4(mix(hc*halo*.6,c,A),mix(halo*.6,1.,A));}`;
/* cuisson d'un monde généré : passe 0 = couleur + mer, passe 1 = relief, lumières, nuages */
const VB='attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
const FB=`precision highp float;varying vec2 v;uniform float pass,emis,seed;uniform vec3 cA,cB,cC;uniform vec4 k,x;
${NZ}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float f3(vec3 p){return .57*ns(p)+.29*ns(p*2.03+7.1)+.14*ns(p*4.1+3.7);}
float rg(vec3 p){float a=.5,s=0.,w=1.;for(int i=0;i<6;i++){float n=1.-abs(2.*ns(p)-1.);n*=n*w;w=clamp(n*1.8,0.,1.);s+=a*n;p=p*2.07+3.3;a*=.5;}return s;}
float cr(vec3 q,float f){vec3 P=q*f+seed*1.3,b=floor(P);float c=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int m=-1;m<2;m++){vec3 o=b+vec3(float(i),float(j),float(m));float u=h(o),R=.12+.34*u*u,d=distance(P,o+vec3(h(o+3.1),h(o+7.7),h(o+5.3)))/R;if(u>.25&&d<1.7)c+=R*(min(d*d-1.,0.)*.55+.30*exp(-(d-1.)*(d-1.)*22.));}return c/f;}
vec3 W(vec3 q){return vec3(f3(q*1.7+seed),f3(q*1.7+seed+5.2),f3(q*1.7+seed+9.1))-.5;}
float H(vec3 q){vec3 w=W(q);float c=fb(q*1.5+w*1.1+seed);c+=(rg(q*2.4+w*.8+seed*1.7)-.35)*x.y*.20+(f3(q*21.+seed)-.5)*.03;if(x.x>0.)c+=x.x*(cr(q,2.6)*1.1+cr(q,6.5)*1.2+cr(q,15.)*1.3+cr(q,34.)*1.2);return c;}
void main(){float lo=v.x*3.14159265,la=-v.y*1.5707963;vec3 q=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)),w=W(q);vec3 ea=vec3(cos(lo),0.,-sin(lo)),no=cross(q,ea);
 if(k.w>.5){float y=q.y*6.5+(fb(vec3(q.x*1.6,q.y*7.,q.z*1.6)+seed)-.5)*2.3+(fb(q*vec3(4.,15.,4.)+w*2.4+seed)-.5)*1.2,b=.5+.5*sin(y*2.1+ns(vec3(y*.8,seed,1.))*3.5),s=fb(q*vec3(5.,38.,5.)+w*3.);
  vec2 d=vec2(atan(q.x,q.z)-.35,(la+.36)*2.1);float R=length(d)/.30,an=atan(d.y,d.x),st=smoothstep(1.,.75,R);vec3 a=mix(cA,cB,b)*(.62+.8*s);a=mix(a,mix(cA*1.15,cB*.75,.5+.5*sin(R*16.-an*2.+s*5.))*(.7+.6*s),st*.85);
  gl_FragColor=pass<.5?vec4(sqrt(clamp(a,0.,1.)),0.):vec4(.5,.5,0.,0.);return;}
 float c=H(q),sea=k.x>0.?1.-smoothstep(k.x-.004,k.x+.004,c):0.;
 if(pass<.5){float g=fb(q*8.+w*2.),rd=rg(q*2.4+w*.8+seed*1.7),lv=k.x>0.?k.x:.32;vec3 a=mix(cB,cA,smoothstep(lv,lv+.30,c+(g-.5)*.22))*(.50+1.0*g);a=mix(a,cA*1.3*(.6+.8*g),smoothstep(.45,.85,rd)*x.y*.45);
  if(x.z>0.){vec3 F=q*22.+w*3.;float fd=h(floor(F));a*=.78+.44*fd;a=mix(a,vec3(.40,.19,.07)*(.5+g),x.z*smoothstep(.50,.62,fb(q*3.1-seed)+(fd-.5)*.10));}
  vec3 o=mix(cC*2.6,cC,smoothstep(0.,.07,k.x-c));a=mix(a,o,sea);a=mix(a,vec3(.80,.86,.90)*(.75+.4*g),x.w*smoothstep(.80,.87,abs(q.y)+(g-.5)*.22));
  gl_FragColor=vec4(sqrt(clamp(a,0.,1.)),sea);return;}
 const float e=.0024;float dx=(H(normalize(q+ea*e))-c)/e,dy=(H(normalize(q+no*e))-c)/e;vec2 N=-vec2(dx,dy)*.30*(1.-sea);
 float pop=smoothstep(.50,.68,fb(q*3.4-seed)),li=k.z*(1.-sea)*pop*(smoothstep(.66,.95,ns(q*165.))*(.35+.65*ns(q*40.))+.20*smoothstep(.90,.99,1.-abs(2.*ns(q*26.+w*2.)-1.)));
 float lv=emis*smoothstep(.93,.995,1.-abs(2.*fb(q*3.6+w*2.)-1.))*(emis>.9?1.:pop);
 float cl=k.y>0.?smoothstep(.49,.74,fb(vec3(q.x*2.1,q.y*3.6,q.z*2.1)+w*2.6+seed*3.))*min(k.y*1.5,1.):0.;
 gl_FragColor=vec4(clamp(N*.5+.5,0.,1.),clamp(li+lv,0.,1.),cl);}`;
/* terre haute, terre basse, mer, [niveau de mer, nuages, lumières, bandes], atmosphère, lave, [cratères, montagnes, rouille-void, calottes] */
const KIND={capitale:[[.46,.41,.33],[.25,.23,.20],[.05,.08,.10],[.40,.42,1,0],[.95,.80,.60],0,[0,.8,0,.5]],forge:[[.36,.18,.10],[.13,.09,.08],[0,0,0],[0,.30,.75,0],[1,.52,.28],.30,[.5,.9,0,0]],agricole:[[.40,.36,.17],[.21,.27,.12],[.05,.11,.15],[.37,.48,.10,0],[.75,.85,.70],0,[0,.35,.85,.6]],
 tempere:[[.27,.32,.17],[.40,.37,.25],[.03,.10,.17],[.50,.55,.35,0],[.55,.75,1],0,[0,.8,0,1]],roche:[[.40,.35,.30],[.17,.15,.14],[0,0,0],[0,0,0,0],[.25,.23,.20],0,[1,.3,0,0]],poussiere:[[.56,.38,.23],[.33,.20,.12],[0,0,0],[0,.14,0,0],[.75,.52,.32],0,[.55,.8,0,.5]],
 glace:[[.70,.79,.87],[.33,.46,.58],[0,0,0],[0,.16,0,0],[.55,.75,.95],0,[.45,1,0,1]],gazeuse:[[.70,.55,.38],[.38,.25,.17],[0,0,0],[0,0,0,1],[.85,.68,.48],0,[0,0,0,0]],gazeuse2:[[.44,.58,.57],[.17,.28,.33],[0,0,0],[0,0,0,1],[.50,.75,.78],0,[0,0,0,0]],mort:[[.24,.24,.26],[.09,.09,.10],[0,0,0],[0,0,0,0],[.12,.12,.14],0,[1,.5,0,0]],lave:[[.20,.11,.08],[.06,.05,.05],[0,0,0],[0,0,0,0],[.9,.35,.15],1,[.4,.8,0,0]]};
/* mondes du dossier : atmosphère, lumière propre, grain du sol */
const TXB={'kharvos':[[.07,.04,.03],1.0,.10],'solferrum':[[.95,.45,.30],.12,.07],'masalis':[[.72,.85,.68],0,.03],'vulkanis-rho':[[.85,.55,.38],2.6,.02],'occludus-rha':[[.62,.70,.82],0,.08],'ossiana':[[.60,.80,.98],0,.06],'naogeth':[[.30,.33,.38],0,.08],'bastion-ashkar':[[.62,.55,.44],0,.06],'tarn-voidus':[[.45,.55,1],0,0],'frostmark-carcer':[[.65,.82,1],0,.04],'cytherea-minor':[[.07,.08,.09],-1.2,.07],'cendre-basse':[[.9,.28,.14],1.5,.05],'lacrima':[[.08,.09,.10],0,.07],'echos-shard':[[.08,.08,.09],0,.07]};
const WT={},WL={},WB={};let LRU=[],job=null;
/* au plus six grandes textures en mémoire */
function keep(id){LRU=LRU.filter(k=>k!==id);LRU.push(id);while(LRU.length>6){const o=LRU.shift(),x=GL.x;if(WT[o]){x.deleteTexture(WT[o]);delete WT[o];WL[o]=0}if(WB[o]&&WB[o].hi){x.deleteTexture(WB[o].hi.a);x.deleteTexture(WB[o].hi.e);WB[o].hi=null}}}
function world(id){if(!GL)return;const b=BODY[id];if(b&&b.kind){if(b.kind!=='station'&&!(WB[id]&&WB[id].hi)&&!(job&&job.id===id))job={id,y:0,o:null};return}
  if(WT[id]||WL[id]||!TXB[id])return;WL[id]=1;image(DIR+'monde-'+id+'.webp').then(im=>{const x=GL.x,t=x.createTexture();x.bindTexture(x.TEXTURE_2D,t);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,im);wrap(x);x.bindTexture(x.TEXTURE_2D,GL.tP);WT[id]=t;keep(id);delete SPC[id];if(still)go()}).catch(()=>{WL[id]=0})}
const wrap=x=>{x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.REPEAT);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR)};
function slot(w){const x=GL.x,mk=()=>{const t=x.createTexture();x.bindTexture(x.TEXTURE_2D,t);x.texImage2D(x.TEXTURE_2D,0,x.RGBA,w,w/2,0,x.RGBA,x.UNSIGNED_BYTE,null);wrap(x);return t};const o={w,a:mk(),e:mk()};x.bindTexture(x.TEXTURE_2D,GL.tP);return o}
function bake(o,id,y0,y1){const x=GL.x,b=BODY[id],K=KIND[b.kind];if(!GL.K){GL.K=prog2(VB,FB);GL.ka=x.getAttribLocation(GL.K,'a');GL.ku={};for(const n of['pass','emis','seed','cA','cB','cC','k','x'])GL.ku[n]=x.getUniformLocation(GL.K,n);GL.fb=x.createFramebuffer()}
  const u=GL.ku;x.disable(x.DEPTH_TEST);x.useProgram(GL.K);x.bindFramebuffer(x.FRAMEBUFFER,GL.fb);x.viewport(0,0,o.w,o.w/2);x.enable(x.SCISSOR_TEST);x.scissor(0,y0,o.w,y1-y0);x.bindBuffer(x.ARRAY_BUFFER,GL.quad.b);x.enableVertexAttribArray(GL.ka);x.vertexAttribPointer(GL.ka,2,x.FLOAT,false,0,0);
  x.uniform1f(u.seed,b.seed);x.uniform3fv(u.cA,K[0]);x.uniform3fv(u.cB,K[1]);x.uniform3fv(u.cC,K[2]);x.uniform4fv(u.k,K[3]);x.uniform1f(u.emis,K[5]);x.uniform4fv(u.x,K[6]);
  [o.a,o.e].forEach((t,i)=>{x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,t,0);x.uniform1f(u.pass,i);x.drawArrays(x.TRIANGLES,0,6)});x.disable(x.SCISSOR_TEST);x.bindFramebuffer(x.FRAMEBUFFER,null)}
/* la grande texture se cuit par bandes, une par image, pour ne pas saccader */
function bakeStep(all){while(job){const w=light?1024:2048;if(!job.o)job.o=slot(w);const y=Math.min(w/2,job.y+64);bake(job.o,job.id,job.y,y);job.y=y;if(y>=w/2){(WB[job.id]=WB[job.id]||{}).hi=job.o;keep(job.id);job=null}if(!all)break}}
/* station-relais d'Anselm : anneau d'amarrage autour d'une flèche, trois bras de guidage */
function meshHub(){const o=[],r=rnd(31),t=(a,b,q,w,n,m,p)=>tube(o,a,b,q,w,n,m,p),P=(a,q,y)=>[Math.cos(a)*q,y,Math.sin(a)*q],N=30,R=.185;
  t([0,-.05,0],[0,.03,0],.050,.058,10,1);t([0,.03,0],[0,.10,0],.040,.032,8,1);t([0,.10,0],[0,.19,0],.024,.016,8,1);t([0,.19,0],[0,.31,0],.009,0,6,1);t([0,-.05,0],[0,-.13,0],.036,.018,8,1);t([0,-.13,0],[0,-.24,0],.010,0,6,1);
  for(let i=0;i<7;i++){const a=i*.9,h=.09+r()*.09;t(P(a,.044,.0),P(a,.040,h),.009,.007,6,1);t(P(a,.040,h),P(a,.040,h+.05),.004,0,4,1)}
  for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;t(P(a,R,0),P(b,R,0),.017,.017,8,1);t(P(a,R*1.0,.021),P(b,R*1.0,.021),.005,.005,4,i%3?1:2);if(i%2===0){const h=.03+r()*.05;t(P(a,R,.012),P(a,R,h),.007,.004,5,1);t(P(a,R,h),P(a,R,h+.03),.002,0,4,1)}
    if(i%3===1){t(P(a,R+.01,0),P(a,R+.055,0),.004,.003,4,1);const T=[-Math.sin(a),0,Math.cos(a)],c=P(a,R+.064,0);if(r()>.3){t(V3.a(c,T,-.030),V3.a(c,T,.022),.0085,.0075,5,1);t(V3.a(c,T,.022),V3.a(c,T,.040),.0075,.001,5,1)}}}
  for(let k=0;k<6;k++){const a=k/6*TAU+.2;t(P(a,.045,0),P(a,R,0),.007,.006,6,1)}
  for(let k=0;k<3;k++){const a=k/3*TAU+.5;t(P(a,R,0),P(a,.31,0),.010,.004,6,1);t(P(a,.31,-.03),P(a,.31,.045),.006,.002,5,1);t(P(a,.31,.045),P(a,.31,.053),.005,.005,6,2)}return new Float32Array(o)}
function prog2(a,b){const x=GL.x,p=x.createProgram();for(const[ty,s]of[[x.VERTEX_SHADER,a],[x.FRAGMENT_SHADER,b]]){const o=x.createShader(ty);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(o));x.attachShader(p,o)}x.linkProgram(p);return p}
/* dessine un monde dans glc ; renvoie faux s'il n'est pas prêt */
function drawWorld(id,s,ph,bare,t=0){if(!GL)return false;const x=GL.x,b=BODY[id]||{},sta=b.kind==='station';if(!sta&&!b.kind&&!WT[id]){world(id);return false}
  let B=null;if(b.kind&&!sta){B=WB[id]=WB[id]||{};if(!B.lo){B.lo=slot(512);bake(B.lo,id,0,256)}}
  if(glc.width!==s)glc.width=glc.height=s;x.viewport(0,0,s,s);x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT);
  if(sta&&OBJ[id]){drawScene(id,t);return true}
  if(sta){if(!GL.hub){const d=meshHub(),f=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,f);x.bufferData(x.ARRAY_BUFFER,d,x.STATIC_DRAW);GL.hub={b:f,n:d.length/9}}meshOn();drawMesh(GL.hub,mul(rX(.46),rY(ph*1.2+.5)),[0,-.02,0],3.5,0,1);structures(id,ph,t);return true}
  const u=GL.gu;x.disable(x.DEPTH_TEST);x.useProgram(GL.G);x.bindBuffer(x.ARRAY_BUFFER,GL.quad.b);x.enableVertexAttribArray(GL.ga);x.vertexAttribPointer(GL.ga,2,x.FLOAT,false,0,0);
  const K=KIND[b.kind],X=TXB[id];x.uniform1i(u.T,0);x.uniform1i(u.E,1);x.uniform1f(u.mode,K?1:0);x.uniform1f(u.rot,-ph);x.uniform1f(u.px,2*M/s);x.uniform3fv(u.atm,K?K[4]:X[0]);x.uniform1f(u.emis,K?K[5]:X[1]);x.uniform1f(u.mic,K?(K[3][3]?0:.07):X[2]);
  if(K){const q=B.hi||B.lo;x.activeTexture(x.TEXTURE1);x.bindTexture(x.TEXTURE_2D,q.e);x.activeTexture(x.TEXTURE0);x.bindTexture(x.TEXTURE_2D,q.a)}else x.bindTexture(x.TEXTURE_2D,WT[id]);
  x.uniform4fv(u.st,bare?new Float32Array(16):sitesOf(id));x.drawArrays(x.TRIANGLES,0,6);x.bindTexture(x.TEXTURE_2D,GL.tP);if(!bare)structures(id,ph,t);return true}
/* vignettes des mondes sans portrait dans la planche */
const SPC={};function thumb(id){if(SPC[id])return SPC[id];const s=420;if(!drawWorld(id,s,BODY[id]&&BODY[id].kind==='station'?.4:-.2,1))return null;const c=document.createElement('canvas'),q=s/M,st=BODY[id]&&BODY[id].kind==='station',w=st?s:q;c.width=c.height=200;c.getContext('2d').drawImage(glc,(s-w)/2,(s-w)/2,w,w,0,0,200,200);return SPC[id]=c}
/* ===== constructions visibles depuis l'orbite : seulement ce que le dossier décrit, à une échelle volontairement agrandie ===== */
/* lon, lat : place sur le monde ; r : emprise au sol (ombre). build reçoit un outillage local : x est, y nord, h altitude, en rayons planétaires */
const kit=(o,lon,lat,rot=0,z=1)=>{const N=[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)],T0=V3.u(V3.x([0,1,0],N)),B0=V3.x(N,T0),c=Math.cos(rot),s=Math.sin(rot),T=T0.map((v,i)=>v*c+B0[i]*s),B=B0.map((v,i)=>v*c-T0[i]*s);
  const at=(x,y,h)=>{x*=z;y*=z;h*=z;return V3.a(V3.a(N.map(q=>q*(1+h-(x*x+y*y)/2)),T,x),B,y)},seg=(p,q,r0,r1,n=4,m=0,ph=.785)=>tube(o,at(...p),at(...q),r0*z,r1*z,n,m,ph);
  return{seg,col:(x,y,a,b,r0,r1,n,m,ph)=>seg([x,y,a],[x,y,b],r0,r1,n,m,ph),
    /* bloc long : poutre carrée posée au sol */
    bloc:(x,y,len,w,a,m=0)=>{const u=Math.cos(a)*len/2,v=Math.sin(a)*len/2;seg([x-u,y-v,w*.35],[x+u,y+v,w*.35],w,w,4,m)},
    dome:(x,y,r,m=0,k=1)=>{seg([x,y,-.02],[x,y,r*.18*k],r,r,10,m);[[1,.92,.18,.50],[.92,.68,.50,.80],[.68,.30,.80,.97],[.30,.0,.97,1.02]].forEach(([a,b,c,d])=>seg([x,y,r*c*k],[x,y,r*d*k],r*a,r*b,10,m))},
    /* cheminée d'usine, gueule rougie si elle tourne */
    chem:(x,y,h,r,on)=>{seg([x,y,-.02],[x,y,h*.30],r*1.25,r,7,0);seg([x,y,h*.30],[x,y,h],r,r*.72,7,0);seg([x,y,h],[x,y,h+r*.35],r*.86,r*.86,7,on?2:1)},
    /* grue à contrepoids : mât, flèche au-dessus du puits, câble */
    grue:(x,y,a,h)=>{const X=Math.cos(a),Y=Math.sin(a),e=.0100,w=h/.062;for(const s of[-1,1]){seg([x-Y*e*s,y+X*e*s,-.02],[x-Y*e*s*.6,y+X*e*s*.6,h],.0030*w,.0024*w,4,1)}for(let i=0;i<4;i++){const z=h*(.12+i*.22),k=i%2?1:-1;seg([x-Y*e*k,y+X*e*k,z],[x+Y*e*k*.8,y-X*e*k*.8,z+h*.2],.0016*w,.0016*w,3,1)}
      seg([x-X*h*.55,y-Y*h*.55,h*.98],[x+X*h*1.25,y+Y*h*1.25,h*1.04],.0040*w,.0022*w,4,1);seg([x,y,h],[x,y,h*1.28],.0030*w,.0012*w,4,1);seg([x,y,h*1.27],[x+X*h*1.0,y+Y*h*1.0,h*1.03],.0011*w,.0011*w,3,1);seg([x,y,h*1.27],[x-X*h*.5,y-Y*h*.5,h*.99],.0011*w,.0011*w,3,1);
      seg([x-X*h*.52,y-Y*h*.52,h*.80],[x-X*h*.52,y-Y*h*.52,h*.97],.0085*w,.0085*w,4,0);seg([x+X*h*1.15,y+Y*h*1.15,h*1.02],[x+X*h*1.15,y+Y*h*1.15,h*.10],.0011*w,.0011*w,3,1);seg([x+X*h*1.15,y+Y*h*1.15,h*.22],[x+X*h*1.15,y+Y*h*1.15,h*.10],.0060*w,.0050*w,4,1);seg([x,y,h*1.28],[x,y,h*1.31],.0030*w,.0030*w,4,2)},
    /* tour gothique à gradins */
    tour:(x,y,h,r,n=8)=>{const t=[[1,.96,0,.34],[.78,.72,.34,.58],[.56,.50,.58,.76],[.36,.30,.76,.88]];seg([x,y,-.03],[x,y,.004],r*1.5,r*1.4,n);t.forEach(([a,b,c,d],i)=>{seg([x,y,h*c],[x,y,h*d],r*a,r*b,n);if(i<3)for(let k=0;k<4;k++){const q=k*TAU/4+.39,X=x+Math.cos(q)*r*b*1.04,Y=y+Math.sin(q)*r*b*1.04;seg([X,Y,h*(d-.16)],[X,Y,h*d],r*.15,r*.13,4);seg([X,Y,h*d],[X,Y,h*(d+.10)],r*.13,0,4)}});seg([x,y,h*.88],[x,y,h*1.16],r*.20,0,6)}}};
const WHITE=[.92,.96,1],AMB=[1,.66,.30];
/* ton : pierre ; win : couleur des fenêtres (0 = éteint) ; hz : brume au pied, k : sa densité */
const STR={
'solferrum':{ph:0.70,ton:[.36,.21,.15],win:[1,.60,.26],hz:[.62,.27,.16],k:.75,sites:[[0,-.305,.05],[-.605,.05,.04],[.50,.56,.05]],build(o){   // plateformes, rails, grues à contrepoids autour des Gueules
  let K=kit(o,0,-.305);const R=.272;[.35,1.9,3.3,4.75].forEach((a,i)=>K.grue(Math.cos(a)*R,Math.sin(a)*R,a+Math.PI,i%2?.140:.165));
  for(let i=0;i<22;i++){const a=i/22*TAU,b=(i+.82)/22*TAU,q=R+.030;if(i%5===4)continue;K.seg([Math.cos(a)*q,Math.sin(a)*q,.003],[Math.cos(b)*q,Math.sin(b)*q,.003],.0034,.0034,4,1)}
  [[.80,.335],[2.6,.33],[4.4,.33]].forEach(([a,q],i)=>{const x=Math.cos(a)*q,y=Math.sin(a)*q;K.bloc(x,y,.050,.013,a+1.57);K.bloc(x+Math.cos(a)*.026,y+Math.sin(a)*.026,.034,.010,a+1.57);K.chem(x+Math.cos(a+1.57)*.032,y+Math.sin(a+1.57)*.032,.060,.0062,1)});
  K=kit(o,-.605,.05);[.6,2.5,4.4].forEach(a=>K.grue(Math.cos(a)*.165,Math.sin(a)*.165,a+Math.PI,.125));K=kit(o,.50,.56);[1.4,3.4,5.2].forEach(a=>K.grue(Math.cos(a)*.18,Math.sin(a)*.18,a+Math.PI,.125))}},
'vulkanis-rho':{ph:1.17,ton:[.27,.215,.18],win:[1,.52,.18],hz:[.50,.33,.22],k:1.0,sites:[[.20,.12,0.176],[-.30,-.34,0.144]],build(o){   // seules les cheminées percent le plafond de fumée
  [[.20,.12,1,3],[-.30,-.34,.8,8]].forEach(([lo,la,k,sd])=>{const K=kit(o,lo,la,.4,1.6),r=rnd(sd);for(let i=0;i<11;i++){const a=i*2.4,q=.017*Math.sqrt(i)*2.1*k,x=Math.cos(a)*q*1.35,y=Math.sin(a)*q;i%3===2?K.tour(x,y,(.085+r()*.05)*k,.0125*k,6):K.chem(x,y,(.075+r()*.075)*k,(.0085+r()*.004)*k,r()>.25)}})}},
'cendre-basse':{ph:1.32,ton:[.19,.13,.11],win:[1,.42,.12],hz:[.45,.10,.04],k:.55,sites:[[.42,.42,0.128]],build(o){   // lune-fonderie
  const K=kit(o,.42,.42,0,1.6),r=rnd(5);for(let i=0;i<9;i++){const a=i*2.4,q=.034*Math.sqrt(i),x=Math.cos(a)*q,y=Math.sin(a)*q;i%4===1?(K.seg([x,y,-.02],[x,y,.028],.017,.0115,10),K.seg([x,y,.028],[x,y,.052],.0115,.0140,10),K.seg([x,y,.052],[x,y,.054],.0125,.0125,10,2)):K.chem(x,y,.055+r()*.055,.0070,1)}K.bloc(.05,-.045,.07,.011,.5);K.bloc(-.05,.05,.06,.010,.9)}},
'occludus-rha':{ph:1.02,ton:[.30,.285,.26],win:WHITE.map(v=>v*.75),hz:[.40,.42,.45],k:.35,sites:[[.30,1.02,0.090],[-.10,.30,0.075],[.52,-.02,0.075],[.10,-.52,0.068]],build(o){   // tours-temples isolées, la plus au nord abrite le Choralis
  kit(o,.30,1.02,0,1.5).tour(0,0,.235,.030);[[-.10,.30,.165,.022],[.52,-.02,.150,.021],[.10,-.52,.135,.019]].forEach(([a,b,h,r])=>kit(o,a,b,.5,1.5).tour(0,0,h,r));
  const K=kit(o,.30,1.02,0,1.5);for(let i=0;i<5;i++){const a=i/5*TAU+.3;K.seg([Math.cos(a)*.052,Math.sin(a)*.052,-.02],[Math.cos(a)*.052,Math.sin(a)*.052,.052],.0055,.0040,5);K.seg([Math.cos(a)*.052,Math.sin(a)*.052,.052],[Math.cos(a)*.052,Math.sin(a)*.052,.078],.0040,0,5)}}},
'ossiana':{ph:0.84,ton:[.30,.345,.385],win:[1,.74,.40],hz:[.44,.60,.72],k:.55,sites:[[-.12,.30,0.195],[.30,.72,0.090]],build(o){   // pics creusés en cathédrales, escalier des pèlerins
  const pic=(lo,la,s,main)=>{const K=kit(o,lo,la,0,1.5),r=rnd(main?4:Math.round(lo*90+7)),H=.215*s;K.seg([0,0,-.05],[0,0,H*.28],.155*s,.108*s,9,0,.2);K.seg([0,0,H*.28],[0,0,H*.60],.108*s,.060*s,8,0,.6);K.seg([0,0,H*.60],[0,0,H*.86],.060*s,.034*s,8,0,.1);
      [[.112,.02,.40,10],[.074,.26,.64,8],[.043,.56,.90,6]].forEach(([q,a,b,n],j)=>{for(let i=0;i<n;i++){const t=i/n*TAU+j*.4,x=Math.cos(t)*q*s,y=Math.sin(t)*q*s,w=(.0105-.002*j)*s,h=H*(b+(r()-.5)*.05);K.seg([x,y,H*a-.03],[x,y,h],w,w*.8,5);K.seg([x,y,h],[x,y,h+.034*s],w*.85,0,5)}});
      for(let i=0;i<8;i++){const t=i/8*TAU;K.seg([Math.cos(t)*.024*s,Math.sin(t)*.024*s,H*.84],[Math.cos(t)*.024*s,Math.sin(t)*.024*s,H*1.04],.0030*s,.0026*s,4)}K.seg([0,0,H*.86],[0,0,H*.875],.031*s,.031*s,10);
      if(main){let p=null;for(let i=0;i<=54;i++){const u=i/54,t=2.6+u*TAU*2.1,q=(.150-.118*u)*s,z=H*(.02+.84*u),c=[Math.cos(t)*q,Math.sin(t)*q,z];if(p)K.seg(p,c,.0034,.0034,3);p=c}}};
  pic(-.12,.30,1,1);pic(.30,.72,.46)}},
'lacrima':{ph:1.32,ton:[.36,.36,.37],win:[1,.72,.38],hz:[0,0,0],k:0,sites:[[.545,-.21,0.076]],build(o){   // une chapelle unique, taillée dans la roche
  const K=kit(o,.545,-.21,-.2,1.9);K.bloc(0,0,.052,.020,0);K.seg([0,-.018,.0],[0,-.018,.056],.013,.012,4);K.seg([0,-.018,.056],[0,-.018,.086],.012,0,4);for(const s of[-1,1]){K.seg([s*.024,-.016,-.01],[s*.024,-.016,.036],.0056,.0050,4);K.seg([s*.024,-.016,.036],[s*.024,-.016,.055],.0050,0,4)}for(let i=0;i<4;i++)K.bloc(0,-.034-i*.009,.036+i*.008,.0040,0)}},
'naogeth':{ph:1.07,ton:[.155,.16,.17],win:[0,0,0],hz:[.10,.11,.13],k:.45,sites:[[.10,-.10,0.232]],build(o){   // Ruche Sépulcre : même modèle que Cytherea Prime, éteinte et rompue
  const K=kit(o,.10,-.10,.3,1.55),r=rnd(66),s=.27;[[-.12,.09,.56,.50,12],[.08,.17,.43,.39,10],[.16,.25,.31,.28,8],[.24,.46,.20,.185,8]].forEach(([a,b,p,q,n])=>K.seg([0,0,a*s],[0,0,b*s],p*s,q*s,n,0,.2));
  K.seg([0,0,.44*s],[.05*s,.03*s,.66*s],.15*s,.125*s,8);K.seg([.05*s,.03*s,.66*s],[.13*s,.05*s,.74*s],.115*s,.03*s,6);K.seg([.22*s,-.10*s,.20*s],[.52*s,-.26*s,.10*s],.075*s,.045*s,6);
  for(let i=0;i<20;i++){const a=i/20*TAU*2.4+r(),q=.17+.33*Math.sqrt(r()),x=Math.cos(a)*q*s,y=Math.sin(a)*q*s,h=Math.max(.14,(1-q*1.5)*(.45+r()*.5))*s,w=(.028+r()*.026)*s,cut=r();K.seg([x,y,-.02],[x,y,h],w,w*.92,cut>.5?4:6,0,r());if(cut>.62)K.seg([x,y,h],[x+(r()-.5)*.05*s,y+(r()-.5)*.05*s,h+.16*s],w*.6,w*.12,4,0,r())}}},
'bastion-ashkar':{ph:1.12,ton:[.29,.265,.225],win:[1,.86,.62],hz:[.40,.34,.26],k:.30,sites:[[.226,.20,0.195]],build(o){   // Redoute : murailles étagées, silos dans la roche, canons entretenus
  const K=kit(o,.226,.20,0,1.5),ring=(R,h0,h1,n,w)=>{for(let i=0;i<n;i++){const a=i/n*TAU+.2,b=(i+1)/n*TAU+.2,z=(h0+h1)/2;K.seg([Math.cos(a)*R,Math.sin(a)*R,z],[Math.cos(b)*R,Math.sin(b)*R,z],w,w,4);K.seg([Math.cos(a)*R,Math.sin(a)*R,-.03],[Math.cos(a)*R,Math.sin(a)*R,h1+.016],w*1.35,w*1.2,6)}};
  K.seg([0,0,-.04],[0,0,.012],.128,.122,8,0,.2);ring(.126,.0,.020,8,.0105);K.seg([0,0,.012],[0,0,.034],.092,.086,8,0,.2);ring(.090,.026,.044,8,.0085);K.seg([0,0,.034],[0,0,.060],.056,.050,8,0,.2);ring(.053,.052,.068,6,.0065);K.seg([0,0,.060],[0,0,.100],.030,.025,8);K.seg([0,0,.100],[0,0,.124],.018,.015,6);K.seg([0,0,.124],[0,0,.160],.0045,0,4);
  for(let i=0;i<8;i++){const a=i/8*TAU+.59,X=Math.cos(a),Y=Math.sin(a);K.seg([X*.108,Y*.108,.012],[X*.108,Y*.108,.036],.0095,.0080,6,1);for(const s of[-1,1])K.seg([X*.108-Y*.004*s,Y*.108+X*.004*s,.032],[X*.150-Y*.004*s,Y*.150+X*.004*s,.052],.0026,.0022,5,1)}
  for(const a of[.39,1.96,3.53,5.10])for(let i=0;i<2;i++)for(let j=-1;j<2;j++){const q=.180+i*.026,x=Math.cos(a)*q-Math.sin(a)*j*.022,y=Math.sin(a)*q+Math.cos(a)*j*.022;K.seg([x,y,-.01],[x,y,.0055],.0078,.0074,8,1)}}},
'cytherea-minor':{ph:1.12,ton:[.27,.28,.29],win:WHITE,hz:[0,0,0],k:0,sites:[[.05,.10,0.171],[.56,-.36,0.133]],build(o){   // hab-dômes soudés à la roche, batteries de macro-canons
  let K=kit(o,.05,.10,0,1.9);[[0,0,.034],[.062,.018,.024],[-.050,.034,.026],[.022,-.060,.022],[-.040,-.045,.019],[.050,.066,.017]].forEach(([x,y,r],i,A)=>{K.dome(x,y,r,0,.85);if(i)K.seg([x,y,.004],[A[0][0],A[0][1],.004],.0048,.0048,5,1)});
  K=kit(o,.56,-.36,.5,1.9);[[-.050,0],[0,.010],[.050,0]].forEach(([x,y])=>{K.seg([x,y,-.02],[x,y,.022],.0205,.0175,8);K.seg([x,y,.022],[x,y,.036],.0140,.0120,6,1);for(const s of[-1,1])K.seg([x+s*.0055,y,.030],[x+s*.0055+.018,y+.040,.112],.0044,.0034,6,1)});K.bloc(0,-.034,.130,.0095,0)}},
'echos-shard':{ph:0.92,ton:[.33,.33,.34],win:WHITE,hz:[0,0,0],k:0,sites:[[.055,.15,0.080]],build(o){   // petite station de techno-augures au bord de la Faille
  const K=kit(o,.055,.15,0,2.0);K.bloc(0,0,.044,.0100,1.4);K.bloc(-.024,.008,.030,.0080,1.4);K.dome(.004,-.036,.0115,0,.9);[[.014,.024,.066],[-.018,-.022,.048],[.018,-.006,.040]].forEach(([x,y,h])=>{K.seg([x,y,0],[x,y,h],.0024,.0010,4,1);K.seg([x,y,h],[x,y,h+.003],.0022,.0022,4,3)});K.seg([.012,.004,.012],[.040,.006,.030],.0020,.0020,4,1);K.seg([.040,.006,.030],[.046,.006,.024],.0040,.0095,8,1)}},
'frostmark-carcer':{ph:1.20,ton:[.30,.32,.34],win:[1,.80,.52],hz:[.62,.74,.86],k:.85,sites:[[.30,-.20,0.144]],build(o){   // bâtiments pénitentiaires dans les ruines d'une colonie minière
  const K=kit(o,.30,-.20,.35,1.8);[[0,0,.105],[0,.036,.090],[0,-.036,.098],[.012,.070,.060]].forEach(([x,y,l])=>K.bloc(x,y,l,.0105,0));K.seg([-.074,0,-.02],[-.074,0,.050],.0110,.0095,6);K.seg([.068,.052,-.02],[.068,.052,.040],.0085,.0072,6);K.seg([.078,-.050,-.01],[.100,-.040,.078],.0040,.0030,4,1);K.seg([.098,-.062,-.01],[.100,-.040,.078],.0036,.0028,4,1);K.seg([.100,-.040,.078],[.128,-.030,.050],.0030,.0022,4,1);K.bloc(.100,-.060,.040,.0080,1.0)}},
'w-vharn-solace':{ph:1.17,ton:[.33,.30,.25],win:[1,.76,.42],hz:[.55,.48,.38],k:.45,sites:[[.05,.18,0.170],[.50,-.14,0.153]],build(o){   // palais administratifs ; entrepôts du Munitorum qui débordent
  let K=kit(o,.05,.18,.2,1.7);K.seg([0,0,-.04],[0,0,.008],.086,.082,8);K.bloc(0,0,.130,.0190,0);K.bloc(0,0,.105,.0165,1.57);K.dome(0,0,.036,0,1.7);K.seg([0,0,.062],[0,0,.110],.0055,0,6);for(const x of[-1,1])for(const y of[-1,1])K.tour(x*.062,y*.052,.100,.0125,6);
  K=kit(o,.50,-.14,.5,1.7);for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(i*3+j!==7)K.bloc((j-1)*.058,(i-1.5)*.030,.050,.0092,0);K.seg([.106,0,-.02],[.106,0,.062],.0085,.0070,6)}},
'w-draev-kolt':{ph:1.17,ton:[.27,.20,.16],win:[1,.50,.18],hz:[.52,.26,.14],k:.70,sites:[[.12,.10,0.181],[.55,-.40,0.132]],build(o){   // manufactorum à capacité réduite : une cheminée sur trois tourne encore
  [[.12,.10,1,21],[.55,-.40,.72,9]].forEach(([lo,la,k,sd])=>{const K=kit(o,lo,la,.3,1.65),r=rnd(sd);K.seg([0,0,-.04],[0,0,.030*k],.066*k,.058*k,8);K.seg([0,0,.030*k],[0,0,.070*k],.042*k,.034*k,8);K.seg([0,0,.070*k],[0,0,.073*k],.013*k,.013*k,8,2);for(let i=0;i<8;i++){const a=i/8*TAU,q=.086*k;K.chem(Math.cos(a)*q,Math.sin(a)*q,(.085+r()*.055)*k,.0100*k,i%3===0)}K.bloc(.125*k,.01,.085*k,.0125*k,1.4);K.bloc(-.125*k,-.01,.085*k,.0125*k,1.7)})}},
'w-vorn-tessine':{ph:1.02,ton:[.42,.39,.34],win:[1,.82,.52],hz:[.55,.66,.80],k:.40,sites:[[.06,.16,0.133]],build(o){   // ancienne villégiature de la noblesse
  const K=kit(o,.06,.16,.3,1.9);[[0,0,.024,1.3],[.046,.022,.016,1.2],[-.042,.026,.015,1.2],[.020,-.044,.014,1.1]].forEach(([x,y,r,k])=>K.dome(x,y,r,0,k));[[.026,.034,.072],[-.026,-.018,.060],[.056,-.016,.052]].forEach(([x,y,h])=>K.tour(x,y,h,.0072,6));K.bloc(0,-.022,.070,.0050,.2);K.bloc(-.010,.044,.060,.0045,-.2)}}};
/* engins en orbite : satellites-augures de Masalis, plateforme de coulée de Cendre-Basse, navettes de Vulkanis Rho */
function meshAugur(){const o=[],t=(a,b,q,w,n,m,p)=>tube(o,a,b,q,w,n,m,p);t([0,-.022,0],[0,.020,0],.0095,.0085,6,1);t([0,.020,0],[0,.046,0],.0020,.0008,4,1);for(const s of[-1,1]){t([s*.009,0,0],[s*.024,0,0],.0022,.0022,4,1);t([s*.024,0,-.0001],[s*.074,0,0],.0140,.0140,4,1,0)}t([0,-.022,0],[0,-.030,0],.0030,.0030,5,1);t([0,-.030,0],[0,-.040,0],.0040,.0185,10,1);t([0,.046,0],[0,.049,0],.0024,.0024,4,3);return new Float32Array(o)}
function meshCoulee(){const o=[],t=(a,b,q,w,n,m,p)=>tube(o,a,b,q,w,n,m,p);t([-.085,0,0],[.085,0,0],.0090,.0090,4,1,.78);t([0,0,-.055],[0,0,.055],.0075,.0075,4,1,.78);for(const x of[-.056,0,.056]){t([x,-.010,0],[x,.022,0],.0150,.0190,10,1);t([x,.022,0],[x,.0235,0],.0165,.0165,10,2);t([x+.018,0,.004],[x+.018,.052,.004],.0036,.0026,5,1)}t([0,-.006,0],[0,-.060,0],.0055,.0018,5,1);return new Float32Array(o)}
const ORB={'masalis':[['augur',meshAugur,.60,1.42,.42,.10,2.1],['augur',meshAugur,2.55,1.55,.30,-.22,1.7]],'cendre-basse':[['coulee',meshCoulee,.62,1.52,.34,.12,2.0]]};
/* vaisseaux du dossier, en orbite près de leur monde. Une seule échelle pour toutes les coques : leur longueur réelle.
   (Face à la planète ils sont grossis, sinon on ne verrait rien : un croiseur fait 4,5 km, un monde 12 000.)
   Chaque rôle a son orbite, et tout le monde tourne dans le même sens, plus vite quand il est plus bas :
   moniteurs au ras du monde et répartis tout autour, patrouilleurs sur un plan incliné, escadres groupées
   autour de leur croiseur, transports puis barges en file sur les orbites hautes. */
const KM={croiseur:4.5,moniteur:2.4,transport:2,barge:1.9,fregate:1.6,destroyer:1.5,cotre:.82,yacht:.61},COQUE={fregate:[meshFregate,.87],destroyer:[meshDestroyer,.62],transport:[meshTransport,.75],moniteur:[meshMoniteur,1.95]},DESSIN={croiseur:'fregate',cotre:'destroyer',yacht:'destroyer',barge:'transport'},GROSSI=.082;
const VOL={moniteur:[1.16,2.9,0],cotre:[1.25,.35,0],destroyer:[1.30,1.0,.16],croiseur:[1.38,1.02,0],fregate:[1.38,1.02,0],yacht:[1.38,1.3,.17],transport:[1.52,2.15,.22],barge:[1.68,3.3,.19]},AUTOUR=[.27,-.25,-.38,.40];   // rayon, phase, écart en file
const vol=(m,i,n,seul)=>{const[R,p,e]=VOL[m],tour=m==='moniteur'||m==='cotre';return{R:R+(m==='fregate'&&!seul?[.07,.07,-.06,-.06][i%4]:0),a:p+(tour?i*TAU/n:m==='fregate'?(seul?i*.15:AUTOUR[i%4]):i*e)}};
if(typeof FORCES!=='undefined')for(const[id,f]of Object.entries(FORCES.lieux)){if(!f.fl||/^(voidhold|seuil-)/.test(id))continue;const seul=!f.fl.some(q=>q.m==='croiseur'),vus={};for(const q of f.fl){const n=Math.min(q.q,6),k=DESSIN[q.m]||q.m,[mesh,lg]=COQUE[k];for(let i=0;i<n;i++){const j=vus[q.m]=(vus[q.m]??-1)+1,v=vol(q.m,j,n,seul);(ORB[id]=ORB[id]||[]).push([k,mesh,v.a,v.R,q.m==='cotre'?.95:.34,q.m==='cotre'?.25:-.10,KM[q.m]*GROSSI/lg,q,i])}}}
const orbAt=(q,t)=>{const R=W>=640?q[3]:1+(q[3]-1)*.60;return orb(q[2]-t*(q[7]?.034*Math.pow(1.3/q[3],1.5):.03),R,q[4],q[5])};
/* cap d'un vaisseau : l'étrave dans le sens de l'orbite, le pont vers le haut du plan de vol */
const etrave=(q,t)=>{const a=orbAt(q,t),b=orbAt(q,t+.2),f=V3.u(V3.a(b,a,-1)),u=app(mul(rZ(q[5]),rX(q[4])),[0,1,0]),z=V3.x(f,u);return[...f,...u,...z]};
/* les mondes bâtis se balancent lentement, pour garder leurs sites en vue de profil ; les autres tournent */
const PH=(id,t)=>(STR[id]?STR[id].ph-.10+.30*Math.sin(t*.055):t*.035-.25)+turn(id),VIEW=ph=>mul(rZ(TILT),rY(-ph));
/* ombres portées au sol : (direction, emprise) transmises au rendu de la surface */
function sitesOf(id){const S=STR[id],a=new Float32Array(16);if(S)S.sites.slice(0,4).forEach(([lo,la,r],i)=>a.set([Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo),r],i*4));return a}
const buf2=d=>{const x=GL.x,b=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,b);x.bufferData(x.ARRAY_BUFFER,d,x.STATIC_DRAW);return{b,n:d.length/9}};
function structures(id,ph,t){const S=STR[id],O=ORB[id];if(!S&&!O&&id!=='vulkanis-rho')return;const x=GL.x;meshOn();GL.ms=GL.ms||{};
  if(S){if(!GL.ms[id]){const o=[];S.build(o);GL.ms[id]=buf2(new Float32Array(o))}x.uniform3fv(GL.uT,S.ton.map(v=>v*1.22));x.uniform3fv(GL.uW,S.win.map(v=>v*.8));x.uniform3fv(GL.uZ,S.hz);x.uniform1f(GL.uK,S.k);x.uniform1f(GL.uG,.0098);x.uniform1f(GL.uP,.036);drawMesh(GL.ms[id],VIEW(ph),[0,0,0],1,1);
    if(id==='vulkanis-rho'){S.sites.forEach(([lo,la],i)=>{const u=((t*.055+i*.5)%1+1)%1,n=app(VIEW(ph),[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)]),h=1.13+.75*u*u,a=Math.atan2(n[1],n[0]);if(n[2]>-.05)drawMesh(GL.ship,mul(rZ(a),rX(.4)),n.map(v=>v*h),.75*Math.min(1,u*9)*(1-sm(.75,1,u)),0)})}}
  if(O){meshOn();O.forEach(q=>{if(!GL.ms[q[0]])GL.ms[q[0]]=buf2(q[1]());const a=orbAt(q,t);let B=mul(mul(rZ(.15),rX(.35)),rY(.6+t*.05));if(q[7]){if(CAMP||!FC.flo)return;B=etrave(q,t)}drawMesh(GL.ms[q[0]],B,a,q[6],0)})}}
/* ===== vaisseaux, balise, plateforme, astéroïdes : dessins originaux dans la veine gothique de la Marine Impériale ===== */
const quad=(o,a,b,c,d,m=1)=>{const e=V3.a(b,a,-1),f=V3.a(d,a,-1),g2=V3.a(c,a,-1);let N=V3.x(e,Math.hypot(...f)>1e-6?f:g2);N=V3.u(N);const L=Math.hypot(...e),H=Math.hypot(...f)||Math.hypot(...g2),s=o.length*.0137%7;for(const[p,u,v]of[[a,0,0],[b,L,0],[c,L,H],[a,0,0],[c,L,H],[d,0,H]])o.push(...p,...N,s+u,v,m)};
/* tronçon de coque : de x0 à x1, sections [demi-largeur, bas, haut] ; z décalé pour les flancs */
const slab=(o,x0,A,x1,B,m=1,z=0)=>{const p=(x,S,s,h)=>[x,h?S[2]:S[1],z+s*S[0]*(S[3]&&!h?S[3]:1)],a=[p(x0,A,-1,0),p(x0,A,-1,1),p(x0,A,1,1),p(x0,A,1,0)],b=[p(x1,B,-1,0),p(x1,B,-1,1),p(x1,B,1,1),p(x1,B,1,0)];
  quad(o,a[3],b[3],b[2],a[2],m);quad(o,b[0],a[0],a[1],b[1],m);quad(o,a[2],b[2],b[1],a[1],m);quad(o,a[0],b[0],b[3],a[3],m);quad(o,b[3],b[0],b[1],b[2],m);quad(o,a[0],a[3],a[2],a[1],m)};
const fleche=(o,x,y,h,r,z=0)=>{tube(o,[x,y,z],[x,y+h*.62,z],r,r*.72,5,1);tube(o,[x,y+h*.62,z],[x,y+h,z],r*.72,0,5,1)};
const tuyere=(o,x,y,z,r)=>{tube(o,[x,y,z],[x-r*1.1,y,z],r*.80,r*1.05,9,1);tube(o,[x-r*1.1,y,z],[x-r*1.16,y,z],r*.86,r*.86,9,3)};
function meshFregate(){const o=[],r=rnd(17);   // longueur 1 : étrave blindée, batteries de flanc, château arrière
  slab(o,-.34,[.052,-.050,.030,.7],.16,[.048,-.044,.030,.7]);slab(o,-.30,[.030,-.078,-.050,.5],.02,[.022,-.066,-.044,.5]);
  slab(o,.14,[.060,-.060,.048,.6],.21,[.062,-.066,.052,.6]);slab(o,.21,[.055,-.058,.046,.5],.36,[.020,-.050,.020,.4]);slab(o,.31,[.010,-.074,.040],.44,[.0025,-.044,-.006]);
  slab(o,-.32,[.034,.030,.058],.10,[.026,.030,.050]);slab(o,-.31,[.026,.058,.084],-.06,[.020,.050,.074]);slab(o,-.29,[.022,.080,.132],-.19,[.017,.074,.122]);slab(o,-.275,[.013,.130,.166],-.215,[.011,.120,.156]);slab(o,-.262,[.026,.140,.150],-.232,[.024,.140,.149]);
  [[-.245,.164,.060,.0050],[-.285,.128,.056,.0040],[-.20,.120,.050,.0040],[-.15,.078,.058,.0046],[-.105,.074,.046,.0042],[-.06,.050,.050,.0042],[-.01,.050,.038,.0038],[.045,.050,.030,.0036]].forEach(q=>fleche(o,...q));for(const s of[-1,1])for(let i=0;i<5;i++)fleche(o,-.27+i*.045,.056,.030,.0028,s*.026);
  for(const s of[-1,1]){slab(o,-.19,[.017,-.030,.018],.11,[.015,-.028,.016],1,s*.060);for(let i=0;i<8;i++){const x=-.172+i*.037;tube(o,[x,-.004,s*.070],[x,-.004,s*.104],.0062,.0048,6,1);tube(o,[x,.018,s*.062],[x,.030,s*.050],.0036,.0020,4,1);tube(o,[x+.018,-.030,s*.058],[x+.018,-.052,s*.040],.0040,.0030,4,1)}
    slab(o,-.33,[.010,-.044,.040],-.24,[.008,-.034,.028],1,s*.064);tuyere(o,-.405,-.006,s*.040,.0215);tuyere(o,-.395,-.046,s*.026,.0125)}
  slab(o,-.405,[.058,-.056,.048,.8],-.33,[.062,-.060,.052,.8]);tuyere(o,-.405,.022,0,.0165);
  for(const x of[.075,.125]){tube(o,[x,.048,0],[x,.062,0],.0150,.0125,8,1);for(const s of[-1,1])tube(o,[x,.060,s*.005],[x+.044,.066,s*.005],.0030,.0024,5,1)}
  tube(o,[-.12,-.074,0],[-.13,-.150,0],.0040,.0008,4,1);tube(o,[-.20,-.076,0],[-.205,-.122,0],.0034,.0008,4,1);return new Float32Array(o)}
function meshDestroyer(){const o=[];   // plus court et plus fin : tubes lance-torpilles à l'étrave, gros moteurs
  slab(o,-.22,[.034,-.036,.026,.6],.12,[.030,-.032,.024,.6]);slab(o,.10,[.042,-.046,.036,.7],.26,[.036,-.040,.028,.7]);slab(o,.26,[.036,-.040,.028,.7],.285,[.028,-.032,.020,.7]);
  for(const y of[-.020,.006])for(const s of[-1,1]){tube(o,[.27,y,s*.014],[.302,y,s*.014],.0098,.0098,8,1);tube(o,[.302,y,s*.014],[.304,y,s*.014],.0060,.0060,8,2)}
  slab(o,-.20,[.022,.026,.050],.04,[.016,.024,.040]);slab(o,-.19,[.016,.048,.090],-.12,[.012,.044,.080]);slab(o,-.178,[.020,.072,.080],-.150,[.018,.072,.079]);[[-.155,.086,.050,.0038],[-.10,.044,.040,.0034],[-.05,.040,.030,.0032]].forEach(q=>fleche(o,...q));
  for(const s of[-1,1]){slab(o,-.28,[.005,-.030,.020],-.12,[.003,-.010,.010],1,s*.050);tube(o,[-.16,-.006,s*.040],[-.24,.016,s*.098],.0065,.0030,4,1);tuyere(o,-.285,-.004,s*.027,.0225)}
  slab(o,-.285,[.044,-.042,.034,.8],-.21,[.046,-.044,.036,.8]);tube(o,[.06,.026,0],[.06,.040,0],.0125,.0105,8,1);for(const s of[-1,1])tube(o,[.06,.038,s*.004],[.098,.043,s*.004],.0026,.0021,5,1);return new Float32Array(o)}
function meshTransport(){const o=[];   // cargo : épine, conteneurs, château arrière
  slab(o,-.30,[.014,-.014,.014],.26,[.014,-.014,.014]);slab(o,.24,[.050,-.050,.034,.7],.36,[.034,-.036,.018,.6]);for(let i=0;i<5;i++)for(const s of[-1,1])for(const h of[0,1])if(!(i===3&&s>0&&h))slab(o,-.19+i*.084,[.0225,h?.004:-.046,h?.046:-.004],-.112+i*.084,[.0225,h?.004:-.046,h?.046:-.004],1,s*.0270);
  slab(o,-.36,[.052,-.052,.046,.8],-.21,[.046,-.046,.044,.8]);slab(o,-.34,[.030,.046,.092],-.25,[.024,.044,.080]);slab(o,-.32,[.038,.076,.086],-.29,[.036,.076,.085]);[[-.31,.090,.050,.0036],[-.26,.080,.036,.0032]].forEach(q=>fleche(o,...q));for(const s of[-1,1])tuyere(o,-.36,-.004,s*.026,.0200);return new Float32Array(o)}
function meshBalise(){const o=[],t=(a,b,q,w,n=6,m=1,p=0)=>tube(o,a,b,q,w,n,m,p),P=(a,q,y)=>[Math.cos(a)*q,y,Math.sin(a)*q];   // Seuil de l'Aquila : flèche astropathique
  t([0,-.34,0],[0,-.24,0],.030,.100,8);t([0,-.24,0],[0,-.20,0],.108,.098,8);t([0,-.62,0],[0,-.34,0],0,.022,6);t([0,-.20,0],[0,.02,0],.050,.040,8);t([0,.02,0],[0,.24,0],.034,.025,8);t([0,.24,0],[0,.46,0],.020,.013,6);t([0,.46,0],[0,.92,0],.0085,.0012,5);
  for(let i=0;i<8;i++){const a=i/8*TAU;t(P(a,.092,-.22),P(a,.080,-.06),.0095,.0080,5);t(P(a,.080,-.06),P(a,.080,.0),.0075,0,4);t(P(a,.080,-.08),P(a,.044,.0),.0040,.0032,4);if(i%2){t(P(a,.044,.02),P(a,.040,.15),.0062,.0050,4);t(P(a,.040,.15),P(a,.040,.20),.0050,0,4)}else t(P(a,.105,-.22),P(a,.190,-.215),.0055,.0030,4);t(P(a,.075,-.24),P(a,.060,-.34-(i%3)*.05),.0050,.0010,4)}
  t([0,.225,0],[0,.245,0],.040,.040,10);t([0,.455,0],[0,.470,0],.026,.026,10);t([0,.92,0],[0,.928,0],.0045,.0045,5,2);return new Float32Array(o)}
function meshReseau(){const o=[],t=(a,b,q,w,n=4,m=1)=>tube(o,a,b,q,w,n,m),P=(a,q,y)=>[Math.cos(a)*q,y,Math.sin(a)*q],N=20;   // réseau tournant de la balise
  for(const[R,y]of[[.150,0],[.095,.115]]){for(let i=0;i<N;i++)t(P(i/N*TAU,R,y),P((i+1)/N*TAU,R,y),.0050,.0050,4);for(let i=0;i<4;i++){const a=i/4*TAU;t(P(a,.012,y),P(a,R,y),.0036,.0036);t(P(a,R,y),P(a,R,y+.050),.0042,.0010);t(P(a,R,y),P(a,R,y-.034),.0032,.0010);t(P(a,R+.004,y),P(a,R+.010,y),.0046,.0046,5,2)}}return new Float32Array(o)}
function meshMoniteur(){const o=[],r=rnd(8);   // Seuil Ashkar : plateforme militaire tous feux éteints
  slab(o,-.80,[.105,-.110,.070,.7],.62,[.090,-.100,.052,.7]);slab(o,.62,[.112,-.125,.074,.8],.80,[.100,-.112,.060,.8]);slab(o,-.92,[.128,-.120,.092,.8],-.70,[.130,-.126,.096,.8]);slab(o,-.60,[.140,-.080,.030],.50,[.126,-.076,.020]);
  slab(o,-.74,[.070,.070,.128],-.10,[.056,.056,.100]);slab(o,-.58,[.056,.120,.170],-.34,[.048,.110,.160]);slab(o,-.52,[.026,.165,.290],-.44,[.024,.160,.280]);slab(o,-.56,[.052,.278,.312],-.41,[.048,.274,.306]);for(let i=0;i<7;i++)tube(o,[-.545+i*.020,.308,(i%2-.5)*.05],[-.545+i*.020,.38+r()*.14,(i%2-.5)*.05],.0036,.0010,4,1);
  for(let i=0;i<15;i++){const x=-.62+i*.082,h=.05+r()*.10;tube(o,[x,-.10,(i%3-1)*.05],[x,-.13-h,(i%3-1)*.05],.0046,.0012,4,1);if(i%2)tube(o,[x,.05,(i%3-1)*.05],[x,.08+h*.8,(i%3-1)*.05],.0038,.0010,4,1)}
  for(const s of[-1,1])for(let i=0;i<9;i++){const x=-.54+i*.120;slab(o,x,[.018,-.056,.012],x+.066,[.018,-.056,.012],1,s*.142);for(const y of[-.006,-.030])tube(o,[x+.033,y,s*.150],[x+.033,y,s*.212],.0075,.0060,6,1)}
  for(const x of[-.02,.22,.45]){tube(o,[x,.052,0],[x,.092,0],.050,.042,8,1);for(const s of[-1,1])tube(o,[x,.080,s*.016],[x+.150,.098,s*.016],.0095,.0075,6,1)}for(const[y,z]of[[-.02,.045],[-.02,-.045],[-.062,0]])tube(o,[.80,y,z],[1.0,y,z],.0150,.0115,8,1);for(const s of[-1,1])tuyere(o,-.92,-.02,s*.060,.034);return new Float32Array(o)}
/* rocher irrégulier : le grain et les cratères sont dans l'ombrage */
function meshRoc(sd,A=[1,.8,.9]){const o=[],r=rnd(sd),n1=20,n2=32,bl=[];for(let i=0;i<14;i++)bl.push([V3.u([r()-.5,r()-.5,r()-.5]),.22+r()*.60,(r()-.58)*.62]);
  const F=(la,lo)=>{const d=[Math.cos(la)*Math.cos(lo),Math.sin(la),Math.cos(la)*Math.sin(lo)];let q=1;for(const[c,w,h]of bl){const s=Math.acos(cl(c[0]*d[0]+c[1]*d[1]+c[2]*d[2],-1,1));q+=h*Math.exp(-s*s/(w*w))}q+=.05*Math.sin(d[0]*9+sd)*Math.sin(d[1]*11+sd*2)+.03*Math.sin(d[2]*21+sd)*Math.sin(d[0]*17);return[d[0]*q*A[0],d[1]*q*A[1],d[2]*q*A[2]]},V=[],N=[],e=.03;
  for(let i=0;i<=n1;i++){V.push([]);N.push([]);for(let j=0;j<=n2;j++){const la=(i/n1-.5)*3.1,lo=j%n2/n2*TAU,p=F(la,lo);let n=V3.x(V3.a(F(la+e,lo),F(la-e,lo),-1),V3.a(F(la,lo+e/Math.max(.1,Math.cos(la))),F(la,lo-e/Math.max(.1,Math.cos(la))),-1));n=V3.u(n);if(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]<0)n=n.map(v=>-v);V[i].push(p);N[i].push(n)}}
  for(let i=0;i<n1;i++)for(let j=0;j<n2;j++)for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])o.push(...V[a][b],...N[a][b],...V[a][b]);return o}
function meshHabitat(){const o=[],r=rnd(23),t=(a,b,q,w,n=6,m=1,p=0)=>tube(o,a,b,q,w,n,m,p),N=16;   // astéroïde creusé : anneau de tôles dépareillées, quais, mâts de fortune
  const F=(a,q,x)=>[x,Math.sin(a)*q,Math.cos(a)*q];t([.50,0,0],[.60,0,0],.42,.44,16,1);for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+.9)/N*TAU,w=.052+r()*.034;t(F(a,.42,.62+r()*.07),F(b,.42,.62+r()*.07),w,w,4,1,.4);if(r()>.35)t(F(a,.46,.52),F(a,.50+r()*.14,.60),.016,.009,4,1)}
  for(let i=0;i<13;i++){const a=r()*TAU,q=.08+r()*.24,s=.030+r()*.030;t(F(a,q,.58),F(a,q,.63+r()*.09),s,s*.9,4,1,.78)}for(let i=0;i<9;i++){const x=-.35+r()*.75,z=(r()-.5)*.4;t([x,.55,z],[x+.02,.82+r()*.30,z],.012,.0024,4,1)}return new Float32Array(o)}
function meshEpave(){const o=[],r=rnd(91),N=17;   // Champ de Tarn : coque nervurée d'aucun modèle connu, rompue
  for(let k=0;k<30;k++){const x=-1.05+k*.066,q=.30*Math.sqrt(Math.max(.03,1-Math.pow((x+.05)/1.15,2)))*(1+.08*Math.sin(k*.8)),gap=k>19&&k<23,y0=-.10*x*x;for(let i=0;i<N;i++){const a=i/N*TAU*.76+.65,b=(i+1)/N*TAU*.76+.65;if(gap||(k%7===3&&i>9)||r()<.05)continue;const P=(t)=>[x+Math.sin(t)*.03,y0+Math.cos(t)*q,Math.sin(t)*q*.86];tube(o,P(a),P(b),.0135,.0135,4,0,.4);if(k<29&&k%3===0&&!gap&&i%2===0)tube(o,P(a),V3.a(P(a),[.17,0,0]),.0095,.0090,4,0)}}
  const sec=x=>.30*Math.sqrt(Math.max(.03,1-Math.pow((x+.05)/1.15,2)));for(let k=0;k<29;k++)for(let i=0;i<14;i++){if(k>17&&k<24||r()<(i<8?.10:.42)+(k>23?.2:0))continue;const x=-1.05+k*.066,P=(x,t)=>[x+Math.sin(t)*.03,-.10*x*x+Math.cos(t)*sec(x)*1.02,Math.sin(t)*sec(x)*.88],a=-.55+i*.135-.9,b=a+.128;quad(o,P(x,b),P(x+.064,b),P(x+.064,a),P(x,a),1)}
  for(let k=0;k<13;k++){if(k===8)continue;const x=-.98+k*.152,y=-.10*x*x+.29*Math.sqrt(Math.max(.03,1-Math.pow((x+.05)/1.15,2)));slab(o,x,[.044,y-.010,y+.036],x+.142,[.044,y-.010,y+.034],0)}return new Float32Array(o)}
/* scènes : liste d'objets {m, B, C, S, ton, win, lb:[nom, nature, rayon]} */
const MM={},mesh=(k,f)=>MM[k]||(MM[k]=buf2(f()instanceof Float32Array?f():new Float32Array(f())));
const STEEL=[.25,.245,.24],scn=(L,V)=>L.map(q=>({...q,B:q.R?mul(V,q.R):V,C:app(V,q.p||[0,0,0])}));
const FR=['fregate',meshFregate],DE=['destroyer',meshDestroyer],TR=['transport',meshTransport],roc=(i,A)=>['roc'+i,()=>new Float32Array(meshRoc(i,A))];
const OBJ={
'voidhold':t=>scn([{m:['voidh',meshVoid],p:[0,.02,0],S:3.5,ton:[.31,.255,.20],win:AMB,lb:['Trois cales sèches','Seul chantier de coques neuves',.12,[.62,-.02,.0]]},{m:FR,p:[.55,-.62,.62],R:rY(.5),S:.30,ton:STEEL,win:AMB,lb:['Escadre de Picket','Basée à Voidhold',.10,null,'escadre']},{m:DE,p:[-.70,-.66,.50],R:rY(.5),S:.215,ton:[.23,.235,.245],win:AMB},{m:TR,p:[1.02,.52,-.55],R:rY(.5),S:.435,ton:[.27,.235,.185],win:AMB},{m:['moniteur',meshMoniteur],p:[.10,-1.02,.50],R:rY(-.4),S:.20,ton:[.25,.23,.20],win:AMB,lb:['Moniteurs de défense','Aucun moteur Warp',.11]}],mul(rX(.40),rY(.55+t*.05))),
'escadre':t=>{const b=i=>Math.sin(t*.5+i*1.7)*.012;return scn([{m:FR,p:[.08,.10+b(0),.42],S:1.12,ton:STEEL,win:AMB,lb:['Frégates Sword','3 bâtiments',.16]},{m:FR,p:[-.66,.60+b(1),-.40],S:1.12,ton:STEEL,win:AMB},{m:FR,p:[-.70,-.42+b(2),.10],S:1.12,ton:STEEL,win:AMB},{m:DE,p:[.94,-.52+b(3),.0],S:1.47,ton:[.23,.235,.245],win:AMB,lb:['Destroyers Cobra','2 bâtiments',.13]},{m:DE,p:[.86,.70+b(4),-.50],S:1.47,ton:[.23,.235,.245],win:AMB},{m:TR,p:[-1.42,.10+b(5),-.60],S:1.62,ton:[.27,.235,.185],win:AMB,lb:['Transport','1 bâtiment',.13]}],mul(rX(.30),rY(.62+.16*Math.sin(t*.09))))},
'seuil-aquila':t=>{const V=mul(rX(.16),rY(.4+t*.03));return[...scn([{m:['balise',meshBalise],p:[-.62,.10,0],S:1.12,ton:[.29,.26,.22],win:AMB,lb:['Balise astropathique','Elle tourne en permanence',.10,[0,.32,0]]}],mul(rX(.16),rZ(0))),...scn([{m:['reseau',meshReseau],p:[-.62,.10+.36*1.12,0],R:rY(t*.35),S:1.12,ton:[.29,.26,.22],win:AMB}],mul(rX(.16),rZ(0))),...scn([{m:FR,p:[.16,-.50+Math.sin(t*.4)*.012,.45],R:rY(.35),S:.42,ton:STEEL,win:AMB,lb:['Deux frégates','En rotation permanente',.13]},{m:FR,p:[-.22,-.72+Math.sin(t*.4+2)*.012,.70],R:rY(.35),S:.42,ton:STEEL,win:AMB}],rX(.22))]},
'seuil-ashkar':t=>scn([{m:['moniteur',meshMoniteur],p:[0,.26,0],S:.92,ton:[.105,.125,.145],win:[0,0,0],lb:['Plateforme de surveillance','Garnison d’Ashkar, tous feux éteints',.12,[-.52,.30,0]]},{m:DE,p:[.60,-.46,.55],R:rY(-.35),S:1.70,ton:[.10,.12,.14],win:[0,0,0],lb:['Destroyers Cobra','La paire de l’Escadre de Picket',.12]},{m:DE,p:[-.66,-.66,.30],R:rY(-.35),S:1.70,ton:[.10,.12,.14],win:[0,0,0]}],mul(rX(.30),rY(-.50+.22*Math.sin(t*.07)))),
'ceinture-kharvos':t=>{const R=(i,p,S,A)=>({rk:1,m:roc(i,A),p,R:mul(rY(t*(.03+i%3*.02)+i),rX(i*.7)),S,ton:[.27,.205,.155],win:[0,0,0]});return[...scn([{rk:1,m:roc(3,[1.05,.72,.80]),S:.66,p:[0,0,0],ton:[.27,.205,.155],win:[0,0,0]},{m:['habitat',meshHabitat],p:[0,0,0],S:.86,ton:[.24,.19,.145],win:[1,.70,.24],lb:['Habitat clandestin','Creusé à même la roche',.16,[.58,0,0]]}],mul(rX(.18),rY(-.72+.10*Math.sin(t*.10)))),...scn([R(5,[-1.16,.62,-.6],.26,[1,.8,.9]),R(7,[1.18,-.52,-.4],.20,[1,.7,.8]),R(9,[1.06,.68,-.7],.14,[1,.8,.7]),R(11,[-1.05,-.62,.2],.17,[1.1,.7,.8]),R(12,[-.60,.92,-.5],.075,[1,.9,.8]),R(13,[.42,.96,-.5],.055,[1,.8,.8]),R(14,[.34,-.90,.6],.085,[1,.7,.9]),R(15,[-.52,-.96,.5],.050,[1,.8,.8]),R(16,[1.44,.10,-.3],.060,[1,.8,.8]),R(17,[-1.50,.02,-.3],.070,[1,.7,.8]),{m:TR,p:[.98,-.04+Math.sin(t*.3)*.02,.75],R:rY(2.7),S:.40,ton:[.27,.215,.16],win:AMB,lb:['Cargo sans pavillon','Contrebandiers, mineurs illégaux',.12]}],rX(0))]},
'champ-tarn':t=>{const R=(i,p,S,A)=>({rk:1,m:roc(i,A),p,R:mul(rY(t*(.02+i%3*.012)+i),rX(i*.9)),S,ton:[.20,.24,.31],win:[0,0,0]});return[...scn([{m:['epave',meshEpave],p:[0,.10,0],S:1.02,ton:[.21,.25,.33],win:[0,0,0],lb:['Épave non identifiée','Antérieure à la colonie ?',.15,[-.45,.24,0]]}],mul(rX(.30),mul(rY(.42+t*.012),rZ(-.20)))),...scn([R(21,[-1.10,-.52,.5],.24,[1,.7,.9]),R(22,[1.16,.58,-.6],.20,[1,.8,.8]),R(23,[1.02,-.66,.5],.17,[1.1,.7,.8]),R(24,[-.92,.82,-.5],.10,[1,.8,.8]),R(25,[.16,-.80,.7],.11,[1,.7,.9]),R(26,[.38,.94,-.6],.060,[1,.8,.8]),R(27,[-1.46,.20,-.3],.065,[1,.8,.7]),R(28,[1.50,-.08,-.3],.055,[1,.8,.8])],rX(0))]}};
function drawScene(id,t){const x=GL.x;for(const q of OBJ[id](t)){meshOn();x.uniform3fv(GL.uT,q.ton);x.uniform3fv(GL.uW,q.win.map(v=>v*.7));const w=/^(balise|reseau)/.test(q.m[0])?.8:1;x.uniform1f(GL.uG,Math.max(.0042,.0100/Math.max(1,q.S*1.1)));x.uniform1f(GL.uR,q.rk||0);x.uniform1f(GL.uP,q.rk?0:Math.min(.060,.034/Math.sqrt(q.S)*w));drawMesh(mesh(...q.m),q.B,q.C,q.S,0,1)}}
/* décor peint derrière la scène */
function backdrop(id,c,t,al){const sun=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r*7);q.addColorStop(0,`rgba(255,236,190,${a})`);q.addColorStop(.10,`rgba(255,220,150,${a*.55})`);q.addColorStop(1,'rgba(220,150,70,0)');g.fillStyle=q;g.fillRect(x-r*7,y-r*7,r*14,r*14);g.fillStyle=`rgba(255,246,222,${a})`;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  g.save();g.globalAlpha=al;if(id==='seuil-aquila'){sun(c.x+c.R*1.55,c.y-c.R*.72,c.R*.040,.95);const X=c.x+c.R*.74,Y=c.y+c.R*.10;g.lineWidth=1.1;for(let i=0;i<15;i++){const u=(i/15+t*.018)%1,R=c.R*(.05+u*.62),k=Math.sin(u*Math.PI);g.strokeStyle=`rgba(206,220,236,${.20*k})`;g.beginPath();for(let j=0;j<=64;j++){const a=j/64*TAU,q=R*(1+.035*Math.sin(a*5+t*.7+i)+.025*Math.sin(a*9-t*.5));const p=[X+Math.cos(a)*q,Y+Math.sin(a)*q*.30];j?g.lineTo(...p):g.moveTo(...p)}g.stroke()}
    const q=g.createLinearGradient(X-c.R*.7,0,X+c.R*.7,0);q.addColorStop(0,'rgba(255,220,170,0)');q.addColorStop(.5,`rgba(255,232,200,${.55+.2*Math.sin(t*1.1)})`);q.addColorStop(1,'rgba(255,220,170,0)');g.fillStyle=q;g.fillRect(X-c.R*.7,Y-.8,c.R*1.4,1.6)}
  else if(id==='ceinture-kharvos')sun(c.x-c.R*1.72,c.y-c.R*.62,c.R*.085,1);else if(id==='seuil-ashkar')sun(c.x-c.R*1.7,c.y-c.R*.55,c.R*.028,.8);
  else if(id==='champ-tarn'){const x=c.x+c.R*2.3,y=c.y-c.R*1.5,r=c.R*1.9,q=g.createRadialGradient(x-r*.3,y+r*.3,0,x,y,r);q.addColorStop(0,'rgba(74,92,190,.40)');q.addColorStop(.9,'rgba(58,60,140,.26)');q.addColorStop(1,'rgba(58,60,140,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.restore()}
/* lieux du système sans planète à eux : la caméra plonge à leur propre place */
const SPOT={'seuil-aquila':1,'ceinture-kharvos':1,'champ-tarn':1,'seuil-ashkar':1};
/* ===== le système ===== */
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,b,x)=>a+(b-a)*x,image=src=>{const m=new Image;m.src=src;return m.decode().then(()=>m)};
let spr=null,stars=[],belt=[],troj=[];
function sprite(n,x,y,r,ls,al=1,dark=.8){if(!spr||r<.4)return;const sh=TEX.meta[n],tb=sh?null:thumb(n),la=sh?sh[1]:-2.58,i=sh?sh[0]:0;if(BODY[n]&&BODY[n].kind==='station'){if(tb){g.globalAlpha=al;g.drawImage(tb,x-r*2.4,y-r*2.4,r*4.8,r*4.8);g.globalAlpha=1}return}
  g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(ls-la);if(sh)g.drawImage(spr,i%4*176,(i>>2)*176,176,176,-r,-r,r*2,r*2);else if(tb)g.drawImage(tb,-r,-r,r*2,r*2);else{g.fillStyle='#5b5650';g.beginPath();g.arc(0,0,r,0,TAU);g.fill()}g.rotate(la);
  const q=g.createLinearGradient(-r,0,r,0);q.addColorStop(0,`rgba(4,6,8,${dark})`);q.addColorStop(.62,'rgba(4,6,8,.06)');q.addColorStop(1,'rgba(4,6,8,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.005,0,TAU);g.fill();g.restore()}
/* textes repris de systeme.js : nom, type, population, classe, corps rattachés. a : rayon d'orbite, p : phase en degrés */
const PL0=[
['kharvos','I','Kharvos','Monde sans fonction','Aucune population','Dead World','',.55,0.19,140],
['cytherea-prime','II','Cytherea Prime','Monde-ruche, capitale du système','~52 Md civils','Populous Extremis','Cytherea Minor, Voidhold',1.2,0.271,23],
['solferrum','III','Solferrum','Monde minier','~1,4 Md civils','Moderate','',.85,0.352,172],
['masalis','IV','Masalis','Monde agricole','~8 Md civils','Populous, rurale','',.98,0.433,93],
['vulkanis-rho','V','Vulkanis Rho','Monde industriel militarisé','~31 Md civils','Populous Extremis','Cendre-Basse',1.05,0.514,259],
['occludus-rha','VI','Occludus Rha','Monde Mechanicus','~2 M civils','Low, spécialisée','',.72,0.595,347],
['ossiana','VII','Ossiana','Monde religieux','~11 Md civils','Populous, cultuelle','Lacrima',.98,0.676,128],
['naogeth','VIII','Naogeth','Monde-ruche mort','Aucune population','Mundus Damnatus','',1.1,0.757,283],
['bastion-ashkar','IX','Bastion Ashkar','Monde-garnison','~600 000 civils','Militaire','Seuil Ashkar',.8,0.838,142],
['tarn-voidus','X','Tarn Voidus','Géante gazeuse','Aucune population','Sans fonction',"Echo's Shard, Champ de Tarn",1.75,0.919,53],
['frostmark-carcer','XI','Frostmark Carcer','Colonie pénale','~14 M condamnés','Pénale','',.8,1,187]]
.map(([k,num,n,ty,pop,cl,sat,s,a,p],i)=>({k,num,n,ty,pop,cl,sat,s,a,p:p*Math.PI/180,i}));
const BELT={k:'',id:'ceinture-kharvos',num:'',n:'Ceinture de Kharvos',ty:"Champ d'astéroïdes",pop:'~200 000 clandestins',cl:'Non recensé',sat:'',i:11};
/* ===== les sept systèmes ===== Cytherea vient du dossier. Ailleurs, seul le monde principal est documenté : le reste est généré. */
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const BODY={};   // réglages d'affichage par monde
const PL=PL0.map(p=>({...p,red:p.k==='naogeth',ring:p.k==='tarn-voidus',seuil:p.k==='bastion-ashkar',mo:{'cytherea-prime':['cytherea-minor'],'vulkanis-rho':['cendre-basse'],'ossiana':['lacrima'],'tarn-voidus':['echos-shard']}[p.k]}));
PL.forEach(p=>BODY[p.k]={ring:p.ring,mo:p.mo});for(const m of['cytherea-minor','cendre-basse','lacrima','echos-shard'])BODY[m]={};
const SYS={cytherea:{id:'cytherea',nom:'Système Cytherea',pl:PL,fi:1,hi:1,main:'cytherea-prime',list:[BELT,...PL],head:['Cythonis-VII','Naine jaune de classe G','Solutio Extremis','~104,4 Md civils']}};
/* mondes : [genre, taille] ; « * » marque le monde documenté */
function make(id,doc,nom,court,seed,start,L,o={}){let hi=0;const pl=L.map(([kind,s,m],i)=>{const main=m==='*',k=main?'w-'+doc:id+'-'+(i+1),d=DOS[doc];if(main)hi=i;
    BODY[k]={kind,seed:seed+i*3.7,ring:m==='o'};
    return{k,num:main&&!/ [IVX]+$/.test(o.main||'')?ROM[i]:'',n:main?(o.main||court+' '+ROM[i]):court+' '+ROM[i],ty:main?(o.ty||d.t.split(',')[0]):o.dead?'Monde mort':'Corps non répertorié',sta:kind==='station',pop:main?(kind==='station'?'':d.p&&d.p!=='Aucune'?d.p:'Aucune population'):'',cl:'',sat:'',s,i,ring:m==='o',main,red:!!o.dead,a:.27+.73*(i+.0)/(Math.max(L.length-1,1)),p:start+i*2.42+(i%2)*.35}});
  SYS[id]={id,nom,pl,fi:hi,hi,main:pl[hi].k,doc,list:pl,head:o.head,gates:o.gates,dead:o.dead}}
make('solace','vharn-solace','Système Solace','Solace',3.1,.6,[['roche',.7],['poussiere',.85],['capitale',1.2,'*'],['roche',.8],['gazeuse',1.7,'o'],['glace',.9]],{main:'Vharn Solace',ty:'Capitale sous-sectorielle',head:['Capitale du sous-secteur','~40 Md','Actif, autorité affaiblie']});
make('draev','draev-kolt','Système Draev Kolt','Draev Kolt',11.4,2.2,[['lave',.75],['forge',1.25,'*'],['roche',.7],['poussiere',.95],['gazeuse2',1.5]],{main:'Draev Kolt',head:['Monde-forge','~28 Md','Actif, exsangue']});
make('hesper','hesper','Système Hesper','Hesper',21.7,4.0,[['roche',.7],['agricole',1.2,'*'],['glace',.8],['gazeuse',1.6]],{main:'Hesper',head:['Grenier du sous-secteur','~6 Md','Rendement en chute']});
make('tessine','vorn-tessine','Système Vorn Tessine','Vorn Tessine',33.2,1.2,[['poussiere',.7],['roche',.8],['tempere',1.15,'*'],['gazeuse2',1.6,'o'],['glace',.75]],{main:'Vorn Tessine',head:['Monde civilisé mineur','~4 Md','Actif, replié']});
make('anselm','anselms-reach',"Système Anselm's Reach",'Anselm',47.9,.9,[['roche',.7],['station',1.1,'*'],['poussiere',.8],['glace',.85]],{main:'Anselm Waystation',ty:'Station-relais',gates:[3.9,5.5,1.2],head:['Nœud de transit','~800 M','Trois seuils Mandeville']});
make('kelmoradh','kelmoradh','Système Kelmoradh','Kelmoradh',58.3,.4,[['mort',.8],['mort',1.05,'*'],['mort',.9]],{main:'Kelmoradh II',ty:'Monde mort',dead:true,head:['Perdita','Silence depuis 60 ans','Interdit de navigation']});
let BACK=null,sel={sys:'cytherea',pl:'cytherea-prime',body:null},HIT=[],HOV=null;const cur=()=>SYS[sel.sys];
for(const k of Object.keys(OBJ))BODY[k]={kind:'station'};
function seed(){const r=rnd(41);stars=[];belt=[];troj=[];for(let i=0;i<230;i++)stars.push([r(),r(),r()]);
  for(let i=0;i<300;i++)belt.push([r()*TAU,.112+r()*.04,(r()-.5)*.012,r()]);
  for(let i=0;i<110;i++){const q=(r()+r()+r()-1.5)*.32;troj.push([(i%2?1:-1)*TAU/6+q,(r()-.5)*.055*(1.2-Math.abs(q)),(r()-.5)*.02,r()])}}
/* calque gardé d'une image à l'autre : redessiné seulement quand sa clé change, sinon simplement posé */
const CALQ={};function calque(nom,cle,dessin,al=1,mode='source-over'){const c=CALQ[nom]||(CALQ[nom]={c:document.createElement('canvas'),k:''});cle=W+'x'+H+'@'+D+cle;if(c.k!==cle){c.k=cle;if(c.c.width!==cv.width||c.c.height!==cv.height){c.c.width=cv.width;c.c.height=cv.height}const x=c.c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.c.width,c.c.height);x.setTransform(D,0,0,D,0,0);dessin(x)}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=al;g.globalCompositeOperation=mode;g.drawImage(c.c,0,0);g.restore()}
function sky(){calque('ciel',stars.length,x=>{for(const[u,v,a]of stars){x.fillStyle=`rgba(205,214,220,${.08+a*.5})`;const s=a>.86?1.8:1;x.fillRect(u*W,v*H,s,s)}},g.globalAlpha)}
const LUEUR={};function lueur(c){if(LUEUR[c])return LUEUR[c];const o=document.createElement('canvas');o.width=o.height=48;const x=o.getContext('2d'),q=x.createRadialGradient(24,24,0,24,24,24);q.addColorStop(0,c+'99');q.addColorStop(1,c+'00');x.fillStyle=q;x.fillRect(0,0,48,48);return LUEUR[c]=o}
const topOf=()=>ttl.getBoundingClientRect().top-hero.getBoundingClientRect().top;
/* place réservée à la carte, selon l'habillage */
function layout(){const T=topOf();if(W<1000)return{T,cx:W/2,cy:T*.265,Rx:W*.42,sp:Math.min(.5,T*.2/(W*.42)),b:W<640?7:8};
  const Rx=Math.min(W*.5-120,540);return{T,cx:W/2,cy:T*.475,Rx,sp:Math.min(.56,T*.36/Rx),b:cl(Rx*.03,7,12.5)}}
function system(t,cam,Lx,SY=cur()){const cy0=SY.id==='cytherea';const{Rx,sp,b:bs}=Lx,zm=cam.z,dim=cam.dim;
  const at=(a,r,h=0)=>{const X=Math.cos(a)*r,Z=Math.sin(a)*r,q=1+Z*.14;return[X*Rx,(Z*sp-h)*Rx,Z,q]};
  const an=p=>p.p+t*.009*Math.pow(.6/p.a,.8),P=SY.pl.map(p=>{const v=at(an(p),p.a);return{...p,x:v[0],y:v[1],z:v[2],q:v[3],r:p.s*bs*v[3]}});
  const sq=SY.spot,av=sq==='seuil-aquila'?at(an(SY.pl[1])-.10,1.14):sq==='ceinture-kharvos'?at(5.637,.132):sq==='champ-tarn'?at(an(SY.pl[9])+TAU/6,SY.pl[9].a):null,f=av?{x:av[0],y:av[1]}:sq==='seuil-ashkar'?{x:P[8].x-P[8].r*2.3,y:P[8].y+P[8].r*1.5}:P[SY.fi],ox=cam.cx-f.x*cam.f*zm,oy=cam.cy-f.y*cam.f*zm,S=(x,y)=>[ox+x*zm,oy+y*zm];
  if(cam.under)cam.under(S,at);
  const orbit=(p,fr)=>{g.beginPath();for(let i=0;i<=70;i++){const v=at((fr?0:Math.PI)+i/70*Math.PI,p.a),s=S(v[0],v[1]);i?g.lineTo(...s):g.moveTo(...s)}
    const o=ST().orbit;g.strokeStyle=`rgba(${p.i===SY.hi?ST().hot:o},${(fr?.5:.27)*dim*(p.i===SY.hi?1.4:1)})`;g.lineWidth=p.i===SY.hi?1.4:1;g.stroke()};
  const dots=(list,b0,b1,fr,col)=>{for(const[a,r,h,k]of list){const v=at(a+b0,r+b1,h);if((v[2]>0)!==fr)continue;const s=S(v[0],v[1]),w=(.7+k*1.3)*Math.min(2.2,zm);g.fillStyle=`rgba(${col},${(.25+k*.55)*dim})`;if(w<2)g.fillRect(s[0],s[1],w,w);else{g.beginPath();g.arc(s[0],s[1],w/2,0,TAU);g.fill()}}};
  const ta=cy0?an(SY.pl[9]):0,half=fr=>{for(const p of SY.pl)orbit(p,fr);if(cy0)dots(belt,t*.03,0,fr,'201,178,140');if(cy0)dots(troj,ta,SY.pl[9].a,fr,'150,165,190');
    for(const p of P.filter(p=>(p.z>0)===fr).sort((a,b)=>a.z-b.z)){const[x,y]=S(p.x,p.y),r=p.r*zm,st=Math.atan2(oy-y,ox-x);if(x<-r*3||x>W+r*3||y<-r*3||y>H+r*3)continue;const d=cl(.5+p.z*.28,.25,.8)*(cy0&&!p.i?.55:1);
      const ring=b=>{if(!p.ring)return;g.save();g.translate(x,y);g.rotate(-.32);g.scale(1,.3);g.strokeStyle=`rgba(150,166,205,${.62*dim})`;for(const[q,w,gs]of[[1.55,.13,[[.1,.9],[1.05,2.2],[2.5,3.1]]],[1.85,.08,[[.3,1.7],[1.95,2.9]]]])for(const[u,v]of gs){g.lineWidth=r*w;g.beginPath();g.arc(0,0,r*q,u+(b?Math.PI:0),v+(b?Math.PI:0));g.stroke()}g.restore()};
      ring(true);const m=t*.5+p.i,mx=x+Math.cos(m)*r*1.9,my=y+Math.sin(m)*r*.62,mr=Math.max(1.3,r*.18),mv=()=>{if(!p.mo)return;if(p.k==='cytherea-prime')sprite('cytherea-minor',mx,my,mr*1.2,st,dim,d);else{g.fillStyle=`rgba(190,190,188,${.85*dim})`;g.beginPath();g.arc(mx,my,mr,0,TAU);g.fill()}};
      if(Math.sin(m)<0)mv();sprite(p.k,x,y,r,st,p.i===SY.fi?cam.prime:dim,d);if(p.seuil&&zm<2){const u=x-r*2.3,w=y+r*1.5;g.globalAlpha=dim;g.strokeStyle='rgb(240,160,64)';g.lineWidth=1.2;g.beginPath();g.moveTo(u-4,w);g.lineTo(u,w-4);g.lineTo(u+4,w);g.lineTo(u,w+4);g.closePath();g.stroke();g.globalAlpha=1}if(Math.sin(m)>=0)mv();ring(false)}};
  half(false);
  const R=Math.max(9,Rx*.05)*zm*(SY.dead?.55:1);if(ox>-R*9&&ox<W+R*9){let q=g.createRadialGradient(ox,oy,R*.5,ox,oy,R*7);q.addColorStop(0,`rgba(${SY.dead?'170,150,160':'255,196,110'},${.6*dim})`);q.addColorStop(.18,`rgba(${SY.dead?'120,100,112':'240,160,76'},${.24*dim})`);q.addColorStop(1,`rgba(${SY.dead?'100,90,100':'220,130,60'},0)`);g.fillStyle=q;g.fillRect(ox-R*7.5,oy-R*7.5,R*15,R*15);
    q=g.createRadialGradient(ox-R*.1,oy-R*.1,0,ox,oy,R);q.addColorStop(0,`rgba(${SY.dead?'186,176,182':'255,248,224'},${dim})`);q.addColorStop(.6,`rgba(${SY.dead?'140,128,136':'255,222,150'},${dim})`);q.addColorStop(1,`rgba(${SY.dead?'92,82,90':'238,158,70'},${dim})`);g.fillStyle=q;g.beginPath();g.arc(ox,oy,R,0,TAU);g.fill()}
  half(true);const gt=(SY.gates||[]).map(a=>{const v=at(a,1.1),q=S(v[0],v[1]);g.globalAlpha=dim;g.strokeStyle='rgb(255,214,140)';g.lineWidth=1.3;const z=6*Math.min(zm,1.6);g.beginPath();g.moveTo(q[0]-z,q[1]);g.lineTo(q[0],q[1]-z);g.lineTo(q[0]+z,q[1]);g.lineTo(q[0],q[1]+z);g.closePath();g.stroke();g.globalAlpha=1;return q});const bv=at(5.637,.132),aq=cy0?at(an(SY.pl[1])-.10,1.14):[0,0];return{P,f,S,at,ox,oy,SY,gt,belt:S(bv[0],bv[1]),aq:S(aq[0],aq[1])}}

/* ===== campagne : qui tient quoi, batailles, le monde qui avance (campagne.js + CHRONO_PARTS) ===== */
const KF=(()=>{const o={imperium:{n:'Imperium',c:'#CFC3A8'}};if(typeof FACTIONS!=='undefined')FACTIONS.forEach(f=>o[f.id]={n:f.name.replace(/^(Le|La|Les) /,''),N:f.name,c:f.c});if(typeof CHRONO_PROLOGUE!=='undefined')CHRONO_PROLOGUE.parts.forEach(p=>{if(o[p.faction])o[p.faction].s=p.label});return o})(),FID=n=>Object.keys(KF).find(k=>KF[k].N===n);
let CAMP=null,CA=0;const COUCHE={ctl:1,bat:1,evt:1};
const MOM=[];if(typeof CAMPAGNE!=='undefined'&&CAMPAGNE.actes&&typeof chronoGroups==='function'){let c={};const G=chronoGroups();for(const q of G){const m=CAMPAGNE.moments.find(x=>x.id===q.id);if(m&&!q.sealed)c={...c,...m.controle};
  MOM.push({id:q.id,num:q.num,titre:q.title,clos:q.sealed||!m,ctl:c,mv:m?m.mouvements||[]:[],evt:m?m.monde:[],bat:q.parts.filter(p=>p.etat==='jouee'&&p.lieu)})}}
const ctl=id=>!CAMP||!COUCHE.ctl?undefined:id in CAMP.ctl?CAMP.ctl[id]:{f:['imperium']};
const ctxt=c=>!c?'Personne':c.f.length>1?'Disputé : '+c.f.map(f=>KF[f].n).join(' / '):c.mode==='ravage'?'Ravagé : '+KF[c.f[0]].n:c.mode==='emprise'?'Emprise : '+KF[c.f[0]].n:KF[c.f[0]].n;
const ccourt=c=>c&&c.f.length>1?c.f.map(f=>KF[f].s||KF[f].n).join(' / ')+', disputé':ctxt(c);
const ccol=c=>!c?'#A99C82':KF[c.f.find(f=>f!=='imperium')||'imperium'].c;
const anc=id=>{const o=[];while(id&&NODE[id]){o.push(id);id=NODE[id].par}return o};
/* tout ce qui touche un lieu, ses lunes et ses sites compris */
const sous=(id,k)=>CAMP&&COUCHE[k]?CAMP[k].filter(e=>anc(e.lieu).includes(id)):[];
/* ===== état des forces : vue par défaut (FORCES, campagne.js) ===== */
const FO=typeof FORCES!=='undefined'?FORCES:{lieux:{},systemes:{},flux:[],modeles:{}},FC={gar:1,flo:1,dep:1},FT={tendu:'#EBA956',menace:'#FF8E66'},LUI='#FFF1D2',CIV='#DDA96A';
/* un monde porte aussi les vaisseaux de ses stations */
const ORBITE={'cytherea-prime':'voidhold'},force=id=>CAMP?null:FO.lieux[id]||null,flotte=id=>{const f=force(ORBITE[id]||id);return f&&f.fl||[]},nbv=(l,civ)=>l.reduce((a,q)=>a+(!!q.civ===!!civ?q.q:0),0);
const fligne=id=>{const f=force(id);return f&&FC.gar&&f.ab||''};   // ligne courte sous le nom d'un monde
const GAB=Object.fromEntries(Object.entries(KM).map(([k,v])=>[k,Math.max(3.4,v*3.7)/3.05]));   // même échelle entre eux que sur la vue rapprochée
/* les vaisseaux tournent autour de leur monde, au nombre exact quand la place le permet : mêmes rôles, mêmes orbites */
function escorte(id,x,y,r,t,al){const l=flotte(id);if(CAMP||!FC.flo||!l.length||al<.02)return;const m=W<640?.75:1,seul=!l.some(q=>q.m==='croiseur'),RR=q=>r+(5+(VOL[q.m][0]-1.15)*52)*m,rs=l.map(RR);g.save();g.translate(x,y);g.rotate(-.26);
  g.globalAlpha=al*.20;g.strokeStyle=LUI;g.lineWidth=.8;for(const R of new Set([Math.min(...rs),Math.max(...rs)])){g.beginPath();g.ellipse(0,0,R,R*.36,0,0,TAU);g.stroke()}
  const vus={};l.forEach(q=>{const n=Math.min(q.q,6),z=GAB[q.m]*m;for(let i=0;i<n;i++){const j=vus[q.m]=(vus[q.m]??-1)+1,v=vol(q.m,j,n,seul),R=RR(q)+(v.R-VOL[q.m][0])*52*m,serre=q.m==='moniteur'||q.m==='cotre'?1:1.9,a=(still?0:t*.17*Math.pow(1.3/VOL[q.m][0],1.5))+VOL[q.m][1]+(v.a-VOL[q.m][1])*serre,c=Math.cos(a),d=Math.sin(a),X=c*R,Y=d*R*.36;if(d<0&&Math.hypot(X,Y)<r*.96)continue;g.save();g.globalAlpha=al*(d<0?.62:1);g.translate(X,Y);g.rotate(Math.atan2(c*.36,-d));g.scale(z*(.45+.55*Math.abs(d)+.1),z);g.fillStyle='#0A0C0E';g.beginPath();g.moveTo(1.9,0);g.lineTo(.5,.85);g.lineTo(-1.5,.85);g.lineTo(-1.5,-1.0);g.lineTo(.5,-.85);g.fill();
    g.fillStyle=q.civ?CIV:LUI;g.beginPath();if(q.m==='barge'){g.rect(-1.1,-.42,.5,.84);g.rect(-.45,-.42,.5,.84);g.rect(.2,-.42,.5,.84);g.rect(.8,-.18,.5,.36)}else{g.moveTo(1.55,0);g.lineTo(.55,.34);g.lineTo(-1.15,.42);g.lineTo(-1.15,-.42);g.lineTo(-.85,-.42);g.lineTo(-.70,-.85);g.lineTo(-.35,-.42);g.lineTo(.55,-.34);g.closePath()}g.fill();g.restore()}});g.restore()}
function insigne(k,x,y,n,al,id){if(al<.02)return;g.save();g.globalAlpha=al;g.translate(x,y);if(W<640)g.scale(.78,.78);g.lineJoin='round';g.lineWidth=1.5;g.fillStyle=HOV===id?'#46301A':'#120D08';g.strokeStyle=LUI;g.beginPath();
  if(k==='gar'){g.moveTo(-8,-9);g.lineTo(8,-9);g.lineTo(8,2);g.quadraticCurveTo(7,8,0,11);g.quadraticCurveTo(-7,8,-8,2);g.closePath();g.fill();g.stroke();g.beginPath();for(let i=0;i<n;i++){const y=(n===1?1:n===2?-1.5:-4)+i*4.4;g.moveTo(-4.4,y);g.lineTo(0,y-3);g.lineTo(4.4,y)}g.stroke()}
  g.restore();if(al>.5)hit(id,x-15,y-14,x+15,y+14,-1)}
/* places des insignes, connues avant les étiquettes pour qu'elles s'écartent */
const places=(id,x,y,r)=>{if(CAMP)return[];const o=[],f=force(id),R=r+4;if(FC.gar&&f&&f.c)o.push(['gar',x-R*.72-7,y+R*.72+8,f.c<1e6?1:f.c<5e7?2:3,id]);return o};
function troupes(id,x,y,r,al){for(const[k,X,Y,n,q]of places(id,x,y,r))insigne(k,X,Y,n,al,q)}
/* échanges : chaque marchandise a sa voie, à droite de son sens de marche, et ses convois */
const VOIES=(()=>{const o={};for(const f of FO.flux)for(const[a,b]of f.l)for(const[u,v]of a==='anselm'||b==='anselm'?[[a,b]]:[[a,'anselm'],['anselm',b]]){const k=u+'>'+v;(o[k]=o[k]||new Set).add(f)}return Object.entries(o).map(([k,v])=>[...k.split('>'),[...v]])})();
/* une route entre deux systèmes, dans le sens a vers b : point au rang u, écarté de e pixels sur la droite. L'écart suit un fuseau, les voies se rejoignent aux deux bouts */
function route(P,S,a,b){const R=RT.find(q=>q[4]<4&&(q[0]===a&&q[1]===b||q[0]===b&&q[1]===a)),v=R[0]!==a,A=S(P[R[0]].v),B=S(P[R[1]].v),dx=B[0]-A[0],dy=B[1]-A[1],mx=(A[0]+B[0])/2-dy*R[5],my=(A[1]+B[1])/2+dx*R[5],q=P[a].v,r=P[b].v;
  return{A:v?B:A,B:v?A:B,len:Math.hypot(dx,dy)||1,vrai:Math.max(60,Math.hypot(q[0]-r[0],q[1]-r[1])),pt:(u,e)=>{const w=v?1-u:u,k=1-w,x=k*k*A[0]+2*w*k*mx+w*w*B[0],y=k*k*A[1]+2*w*k*my+w*w*B[1];let tx=2*k*(mx-A[0])+2*w*(B[0]-mx),ty=2*k*(my-A[1])+2*w*(B[1]-my);if(v){tx=-tx;ty=-ty}const l=Math.hypot(tx,ty)||1,z=Math.sin(Math.PI*cl(u)),n=e*z*(1.35-.35*z);return[x-ty/l*n,y+tx/l*n,Math.atan2(ty,tx)]}}}
const ECART=()=>W<640?2.6:W<1000?3.8:5.2,larg=(a,b)=>{const q=VOIES.find(o=>o[0]===a&&o[1]===b);return q?(q[2].length+.35)*ECART():0};
let ISO=null;   // marchandise isolée par un clic sur la légende
const force_=f=>{const k=ISO??(HOV&&HOV.startsWith('flux-')?HOV:null);return k?k==='flux-'+FO.flux.indexOf(f)?1:.10:.72};
/* chaque route est une nappe de lumière ; chaque marchandise y tire un fil, et ses convois passent comme des comètes */
function convois(P,S,al,t){if(CAMP||!FC.dep||al<.02)return;const m=W<640?.6:W<1000?.8:1,pas=ECART(),N=30;g.save();g.lineCap='round';g.lineJoin='round';
  const iso=ISO||(HOV&&HOV.startsWith('flux-')?HOV:''),seule=!!iso,z0=S([0,0]),z1=S([100,0]);g.globalCompositeOperation='lighter';
  calque('voies',[...z0,z1[0],iso].map(q=>+q===q?q.toFixed(1):q).join(),g=>{g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='lighter';RT.filter(q=>q[4]<2&&q[1]).forEach(([a,b])=>{const l1=larg(a,b),l2=larg(b,a);if(!l1&&!l2)return;const r=route(P,S,a,b);
    for(const[f,o]of[[2.2,.015],[1.8,.019],[1.45,.024],[1.12,.028],[.8,.030]]){const q=g.createLinearGradient(r.A[0],r.A[1],r.B[0],r.B[1]);for(const[u,z]of[[0,.25],[.22,1],[.78,1],[1,.25]])q.addColorStop(u,`rgba(255,190,110,${o*z*(seule?.5:1)})`);g.fillStyle=q;g.beginPath();for(let i=0;i<=N;i++){const p=r.pt(i/N,l1*f+3);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}for(let i=N;i>=0;i--){const p=r.pt(i/N,-l2*f-3);g.lineTo(p[0],p[1])}g.closePath();g.fill()}});
    VOIES.forEach(([a,b,L])=>{const r=route(P,S,a,b);L.forEach((f,j)=>{const q=g.createLinearGradient(r.A[0],r.A[1],r.B[0],r.B[1]);q.addColorStop(0,f.c+'10');q.addColorStop(.25,f.c+'A8');q.addColorStop(.75,f.c+'A8');q.addColorStop(1,f.c+'10');g.strokeStyle=q;g.globalAlpha=force_(f)*.95;g.lineWidth=1.1;g.beginPath();for(let i=0;i<=N;i++){const p=r.pt(i/N,(j+.85)*pas);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()})})},al,'lighter');
  VOIES.forEach(([a,b,L],n)=>{const r=route(P,S,a,b);L.forEach((f,j)=>{const e=(j+.85)*pas,k=al*force_(f);
    /* tout est réglé sur la longueur de la route hors zoom : se rapprocher n'accélère ni les grains ni les convois */
    const dur=(12+3*((n+j)%4))*Math.sqrt(r.vrai/200),ng=Math.max(5,Math.round(r.vrai/24)),dg=still?0:t/dur*.6*ng%1,cote_=1.5*m;
    g.fillStyle=f.c;g.globalAlpha=k*.55;for(let i=0;i<ng;i++){const p=r.pt((i+dg)/ng,e);if(p[0]>-9&&p[0]<W+9&&p[1]>-9&&p[1]<H)g.fillRect(p[0]-cote_/2,p[1]-cote_/2,cote_,cote_)}
    const nb_=r.vrai>380&&L.length<3?2:1;for(let i=0;i<nb_;i++){const u=((still?.31:t/dur)+i/nb_+j*.382+n*.21)%1,o=k*sm(0,.10,u)*(1-sm(.90,1,u)),lg=Math.min(.30,(W<640?46:78)/r.len),M=12;if(o<.01)continue;{const c=r.pt(u,e);if(c[0]<-90||c[0]>W+90||c[1]<-90||c[1]>H+90)continue}
      const G=[],D=[];let p;for(let z=0;z<=M;z++){p=r.pt(Math.max(0,u-lg*(1-z/M)),e);const w=1.9*m*Math.pow(z/M,1.5),sx=-Math.sin(p[2])*w,sy=Math.cos(p[2])*w;G.push([p[0]+sx,p[1]+sy]);D.push([p[0]-sx,p[1]-sy])}
      const c=g.createLinearGradient(G[0][0],G[0][1],p[0],p[1]);c.addColorStop(0,f.c+'00');c.addColorStop(.55,f.c+'77');c.addColorStop(1,f.c);g.fillStyle=c;g.globalAlpha=o;g.beginPath();[...G,...D.reverse()].forEach((v,z)=>z?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill();
      const h=11*m;g.drawImage(lueur(f.c),p[0]-h,p[1]-h,h*2,h*2);
      g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.scale(m,m);g.globalCompositeOperation='source-over';g.fillStyle=f.c;g.beginPath();g.moveTo(6.5,0);g.lineTo(-.6,-2.9);g.lineTo(-3.4,0);g.lineTo(-.6,2.9);g.closePath();g.fill();g.fillStyle='#FFF6E2';g.beginPath();g.moveTo(4,0);g.lineTo(-.2,-1.1);g.lineTo(-1.6,0);g.lineTo(-.2,1.1);g.closePath();g.fill();g.restore()}})});g.restore()}
const PORTE={'tarn-voidus':'echos-shard'},mctl=id=>ctl(PORTE[id]||id);
function anneau(x,y,r,c,al){if(!c||al<.02)return;const a0=still?0:T0*.12,n=c.f.length;g.save();g.lineCap='butt';const arc=(a,b,f,w)=>{g.strokeStyle=KF[f].c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()};g.globalAlpha=al;
  if(n>1){const N=n*3,d=TAU/N;for(let i=0;i<N;i++)arc(a0+i*d+.07,a0+(i+1)*d-.07,c.f[i%n],3)}
  else if(c.mode==='ravage')for(const[a,b]of[[.1,.5],[.8,1.05],[1.5,2.5],[2.8,2.95],[3.4,4.3],[4.7,4.9],[5.3,6]])arc(a+a0,b+a0,c.f[0],2.6);
  else if(c.mode==='emprise'){g.setLineDash([3,6]);arc(0,TAU,c.f[0],2);g.setLineDash([])}
  else arc(0,TAU,c.f[0],c.f[0]==='imperium'?1.3:2.8);g.restore()}
/* sceaux : épées croisées pour une bataille, losange pour un événement du récit */
function sceau(k,x,y,l,al,id){if(al<.02||!l.length)return;const s=9.5,b=k==='bat',e=l[l.length-1],w=b?FID(e.vainqueur):e.f,c=w?KF[w].c:b?'#E8DEC8':'#F0A040';g.save();g.globalAlpha=al;g.translate(x,y);g.fillStyle=HOV===id?'#46301A':'#120D08';g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();
  if(b)g.rect(-s,-s,s*2,s*2);else{g.moveTo(0,-s*1.25);g.lineTo(s*1.25,0);g.lineTo(0,s*1.25);g.lineTo(-s*1.25,0);g.closePath()}g.fill();g.stroke();
  if(b&&l.length<2){g.lineWidth=1.8;for(const q of[-1,1]){g.beginPath();g.moveTo(-q*5.4,5.4);g.lineTo(q*5.4,-5.4);g.moveTo(-q*5.6,1.4);g.lineTo(-q*1.4,5.6);g.stroke()}}
  else if(l.length<2){g.fillStyle=c;g.beginPath();g.arc(0,0,2.6,0,TAU);g.fill()}
  else{g.fillStyle=c;g.font=`13px ${MF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(l.length,0,1)}g.restore();if(al>.5)hit(id,x-16,y-16,x+16,y+16,-1)}
/* tout ce qui se pose autour d'un monde dans la vue du système */
function marques(id,x,y,r,al){if(!CAMP)return;const k=al*CA,R=r+6;anneau(x,y,R,mctl(id),k);const b=sous(id,'bat'),e=sous(id,'evt');if(b.length)sceau('bat',x+R*.72+7,y-R*.72-7,b,k,b.length>1?id:'bat-'+b[0].id);if(e.length)sceau('evt',x-R*.72-7,y-R*.72-7,e,k,e.length>1?id:'evt-'+e[0].id)}
function trajets(o,L,al,t){if(!CAMP||!COUCHE.evt)return;const pos=id=>{if(id==='ceinture-kharvos')return[...o.belt,12];if(id==='seuil-aquila')return[...o.aq,16];const p=o.P.find(q=>q.k===id);return p&&[...o.S(p.x,p.y),p.r+12]};
  if(CAMP.id==='prologue'||CAMP.ctl['seuil-aquila']&&CAMP.ctl['seuil-aquila'].mode==='emprise'){const[x,y]=o.aq,R=L.Rx*.13,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(185,127,221,${.42*al*CA})`);q.addColorStop(.5,`rgba(140,84,190,${.2*al*CA})`);q.addColorStop(1,'rgba(120,70,170,0)');g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)}
  for(const m of CAMP.mv){const B=pos(m.a);if(!B)continue;let A=pos(m.de);if(!A){const d=Math.hypot(B[0]-o.ox,(B[1]-o.oy)/L.sp)||1,k=(L.Rx*1.2)/d;A=[o.ox+(B[0]-o.ox)*k,o.oy+(B[1]-o.oy)*k,0];if(d>L.Rx*1.1)A=[B[0]+46,B[1]-30,0]}
    const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,mx=(A[0]+B[0])/2-dy*.22,my=(A[1]+B[1])/2+dx*.22,q=u=>[(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1]],u0=Math.min(.4,A[2]/l),u1=1-Math.min(.45,B[2]/l),e=sm(.2,1.6,CA*1.6);
    g.save();g.globalAlpha=al*CA*.9;g.strokeStyle=g.fillStyle=KF[m.f].c;g.lineWidth=1.8;g.setLineDash([7,5]);g.lineDashOffset=still?0:-t*14;g.beginPath();for(let i=0;i<=24;i++){const v=q(u0+(u1-u0)*e*i/24);i?g.lineTo(...v):g.moveTo(...v)}g.stroke();g.setLineDash([]);
    const v=q(u0+(u1-u0)*e),w=q(u0+(u1-u0)*e-.05);g.translate(...v);g.rotate(Math.atan2(v[1]-w[1],v[0]-w[0]));g.beginPath();g.moveTo(7,0);g.lineTo(-5,5);g.lineTo(-5,-5);g.closePath();g.fill();g.restore()}}
/* ce qu'on dit d'un lieu sur les étiquettes de la vue rapprochée */
function etat(id){if(!CAMP||!COUCHE.ctl||!NODE[id])return null;const c=id in CAMP.ctl?CAMP.ctl[id]:DOS[id]&&/Planète|Lune|Station/.test(DOS[id].g)?{f:['imperium']}:undefined,b=CAMP.bat.filter(q=>q.lieu===id&&COUCHE.bat).pop();return c===undefined&&!b?null:{l:c===undefined?'':ctxt(c),b:b?'Bataille : '+b.titre:'',c:c===undefined?'#FFDDA6':ccol(c)}}

/* ===== habillages Mechanicus ===== */
const STY={orbit:'190,126,52',hot:'255,190,96',line:'240,160,64',name:'#FFDDA6',data:'#EBA956',warn:'#FF8E66',mono:1},ST=()=>STY;
const DF="Marcellus,Georgia,serif",MF="'Share Tech Mono','Courier New',monospace";
function txt(s,x,y,px,col,al,o={}){if(al<.02||!s)return 0;let z=px;const fm=o.m?MF:DF;g.font=`${z}px ${fm}`;let w=g.measureText(s).width;if(o.max&&w>o.max){z=Math.max(11.5,z*o.max/w);g.font=`${z}px ${fm}`;w=g.measureText(s).width;while(o.max&&w>o.max&&s.length>4){s=s.replace(/.…?$/,'…');w=g.measureText(s).width}}
  g.globalAlpha=al;g.textAlign=o.al||'left';g.textBaseline='alphabetic';if(o.halo){g.lineJoin='round';g.lineWidth=4;g.strokeStyle='rgba(10,10,11,.88)';g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y);g.globalAlpha=1;return w}
const cut=(x,y,w,h,c)=>{g.beginPath();g.moveTo(x+c,y);g.lineTo(x+w-c,y);g.lineTo(x+w,y+c);g.lineTo(x+w,y+h-c);g.lineTo(x+w-c,y+h);g.lineTo(x+c,y+h);g.lineTo(x,y+h-c);g.lineTo(x,y+c);g.closePath()};
const bin=s=>[...s].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('');
const deco=(s,k,sd)=>{if(k>=1)return s;const n=Math.floor(s.length*k);let o=s.slice(0,n);for(let i=n;i<Math.min(s.length,n+9);i++)o+=(Math.floor(sd*7+i*13+T0*17)%3)?'1':'0';return o};let T0=0;
const warn=p=>p.red?ST().warn:null;
const hit=(id,x0,y0,x1,y1,z=0)=>{if(id)HIT.push({id,x0,y0,x1,y1,z})};
function numTag(p,o,al){const[x,y]=o.S(p.x,p.y);marques(p.k,x,y,p.r,al);escorte(p.k,x,y,p.r+2,T0||0,al);troupes(p.k,x,y,p.r,al);txt(p.num,x,y-p.r-(CAMP?12:6),13,warn(p)||ST().name,al,{al:'center',halo:1});hit(p.k,x-20,y-p.r-20,x+20,y+20,1)}
function phone(o,_,al,L,t){T0=_;const y0=L.T*.535,all=o.SY.list,nr=Math.max(4,Math.ceil(all.length/2)),rh=Math.min(44,(L.T-y0-14)/nr),s=ST(),cw=W/2-14;trajets(o,L,al,t);for(const p of o.P)numTag(p,o,al);if(CAMP)for(const[i,q]of[['ceinture-kharvos',o.belt],['seuil-aquila',o.aq]])marques(i,q[0],q[1],6,al);else if(o.SY.id==='cytherea')escorte('seuil-aquila',o.aq[0],o.aq[1],5,t,al);
  all.forEach((p,i)=>{const x=i<nr?12:W/2+6,y=y0+(i%nr)*rh,k=al*sm(.5+i*.09,.9+i*.09,t);hit(p.k||p.id,x,y,x+cw,y+rh);txt((p.num?p.num+' · ':'')+p.n,x+2,y+rh*.42,13.5,warn(p)||s.name,k,{max:cw-10});CAMP&&COUCHE.ctl?txt(ccourt(mctl(p.k||p.id)),x+2,y+rh*.80,12.5,ccol(mctl(p.k||p.id)),k,{max:cw-10}):fligne(p.k||p.id)?txt(fligne(p.k||p.id),x+2,y+rh*.80,12.5,LUI,k,{max:cw-10}):txt(p.ty.replace(' du système','')+(cw>300&&p.pop?' · '+p.pop+(p.sat?' · + '+p.sat:''):''),x+2,y+rh*.80,cw>300?12.5:11.5,s.data,k,{max:cw-10,m:W>=640})})}
function cap(L,al,y,h){txt(h.join('   ·   '),L.cx,y,14,ST().data,al,{al:'center',halo:1,m:ST().mono,max:W-40})}
/* 2. auspex : balayage, relevés collés aux mondes, décodés du binaire */
function auspexUnder(L,t,al){return(S,at)=>{const{Rx,sp}=L,q=[L.cx,L.cy],R=Rx*1.14;g.save();g.translate(q[0],q[1]);g.scale(1,sp);const a=t*.7;
  const gr=g.createConicGradient?g.createConicGradient(a-1.1,0,0):null;if(gr){gr.addColorStop(0,'rgba(240,150,50,0)');gr.addColorStop(1.1/TAU,`rgba(240,150,50,${.26*al})`);gr.addColorStop(1.1/TAU+.001,'rgba(240,150,50,0)');gr.addColorStop(1,'rgba(240,150,50,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()}
  g.strokeStyle=`rgba(240,160,64,${.42*al})`;g.lineWidth=1.2;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.beginPath();for(let i=0;i<120;i++){const b=i/120*TAU,k=i%10?.015:.04;g.moveTo(Math.cos(b)*R,Math.sin(b)*R);g.lineTo(Math.cos(b)*R*(1+k),Math.sin(b)*R*(1+k))}for(let i=0;i<4;i++){const b=i*Math.PI/2;g.moveTo(Math.cos(b)*Rx*.16,Math.sin(b)*Rx*.16);g.lineTo(Math.cos(b)*R,Math.sin(b)*R)}g.stroke();g.restore()}}
let place={};   // positions calculées à l'arrivée sur une vue, puis révisées en douceur
const AQ={k:'',id:'seuil-aquila',num:'',n:"Seuil de l'Aquila",ty:'Entrée civile',pop:'',sat:'',i:12};
function tags(it,id,t,rv,al,box,ord){const s=ST(),z1=15.5,z2=12.5,key=W+'x'+L0()+it.map(i=>i.id).join();T0=t;
  it.forEach(i=>{i.ls=[i.ls[0],...i.ls.slice(1).filter(Boolean)];g.font=`${z1}px ${MF}`;i.w=g.measureText(i.ls[0]).width;g.font=`${z2}px ${MF}`;for(const q of i.ls.slice(1))i.w=Math.max(i.w,g.measureText(q).width);i.h=19+(i.ls.length-1)*13});
  let P=place[id];if(!P||P.key!==key||t<P.t){let S=null,m=1e18;for(let i=0;i<4;i++){const q=solve(it,{...box,pass:5,rot:i*4});if(q.tot<m){m=q.tot;S=q.S}}P=place[id]={key,t,S,cur:S.map(c=>({x:c.s*c.dx,y:c.dy}))}}
  else if(t-P.t>3.5&&!still){P.S=solve(it,{...box,pass:2},P.S).S;P.t=t}
  it.forEach((i,j)=>{const c=P.S[j],q=P.cur[j],o=ord.indexOf(j),k=al*sm(.4+o*.16,.8+o*.16,rv),dk=cl((rv-.5-o*.16)/1);q.x+=(c.s*c.dx-q.x)*.06;q.y+=(c.dy-q.y)*.06;if(k<.02)return;
    const rv2=i.r*(i.v||1),sx=c.s,lx=sx>0?Math.min(i.x+q.x,W-10-i.w):Math.max(i.x+q.x,i.w+10),ly=cl(i.y+q.y,38,box.y1+19-i.h),r=i.r,b=Math.min(7,r*.6),col=i.red?s.warn:`rgb(${s.line})`,on=i.id&&i.id===HOV;
    {const bx=sx>0?lx:lx-i.w;hit(i.id,bx-6,ly-17,bx+i.w+6,ly+i.h-14);hit(i.id,i.x-r-4,i.y-rv2-4,i.x+r+4,i.y+rv2+4,1);if(on){g.globalAlpha=k*.16;g.fillStyle='#FFC46A';g.fillRect(bx-6,ly-17,i.w+12,i.h+3);g.globalAlpha=1}}
    g.globalAlpha=k*.9;g.strokeStyle=on?'#FFF1D2':col;g.lineWidth=on||i.big?1.9:1.2;g.beginPath();
    if(i.camp){g.stroke();marques(i.wid,i.x,i.y,i.r-13,k);g.globalAlpha=k*.9;g.strokeStyle=on?'#FFF1D2':i.lc||col;g.lineWidth=1.2;g.beginPath()}else if(i.mark){g.moveTo(i.x-7,i.y);g.lineTo(i.x,i.y-7);g.lineTo(i.x+7,i.y);g.lineTo(i.x,i.y+7);g.closePath();g.moveTo(i.x,i.y-12);g.lineTo(i.x,i.y-7);g.moveTo(i.x,i.y+7);g.lineTo(i.x,i.y+12)}
    else for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(i.x+u*r,i.y+v*(rv2-b));g.lineTo(i.x+u*r,i.y+v*rv2);g.lineTo(i.x+u*(r-b),i.y+v*rv2)}
    const ex=lx-sx*3,ey=ly-5;if(sx>0&&lx<i.x&&lx+i.w>i.x){g.moveTo(i.x,i.y+rv2);g.lineTo(i.x,ly-15)}else{g.moveTo(i.x+sx*r,Math.abs(q.y)>rv2?i.y+Math.sign(q.y)*rv2:i.y);if(Math.abs(ex-i.x)>r+14)g.lineTo(ex-sx*9,ey);g.lineTo(ex,ey)}g.stroke();g.globalAlpha=1;
    if(i.mark){g.fillStyle=`rgba(255,241,210,${k})`;g.fillRect(i.x-1.2,i.y-1.2,2.4,2.4)}
    if(i.tr){escorte(i.tr,i.x,i.y,i.r-2,t,k);troupes(i.tr,i.x,i.y,i.r,k)}
    i.ls.forEach((l,n)=>txt(deco(l,dk,j+n*3),lx,n?ly+n*13:ly-1,n?z2:z1,n?i.lf&&n===i.ls.length-1?i.lf:i.lc||s.data:i.red?s.warn:s.name,k,{al:sx<0?'right':'left',halo:1,m:1}))})}
const L0=()=>Math.round(topOf());
function binary(t,al){const B=bin('CYTHEREA');g.font=`12px ${MF}`;g.textAlign='left';const w=g.measureText('0').width;g.globalAlpha=.34*al;g.fillStyle=ST().data;for(let i=-1;i<W/w+1;i++)g.fillText(B[((i+Math.floor(t*3))%64+64)%64],i*w,13);g.globalAlpha=1}
function ausp(o,t,al,L,rv){const SY=o.SY,cy0=SY.id==='cytherea',it=[...o.P,...(cy0?[BELT,AQ]:[])].map(p=>{const[x,y]=p.k?o.S(p.x,p.y):p===BELT?o.belt:o.aq;
    return{id:p.k||p.id,x,y,r:p.k?p.r*(p.ring?1.5:1)+4:p===BELT?5:11,ls:CAMP&&cy0?[(p.num?p.num+' ':'')+p.n,COUCHE.ctl?(p.k==='tarn-voidus'?"Echo's Shard, ":'')+ctxt(mctl(p.k||p.id)):'']:[(p.num?p.num+' ':'')+p.n,p.ty.replace(', capitale du système',', capitale'),p.pop,...(fligne(p.k||p.id)?[fligne(p.k||p.id)]:[p.sat&&'+ '+p.sat])],lf:fligne(p.k||p.id)?LUI:null,lc:CAMP&&cy0&&COUCHE.ctl?ccol(mctl(p.k||p.id)):null,red:p.red&&!CAMP,mark:p===AQ&&!CAMP,camp:CAMP&&cy0,wid:p.k||p.id}});if(CAMP&&cy0){it.forEach(i=>i.r+=9);trajets(o,L,al,t)}else it.forEach(i=>{i.tr=i.id})
  if(SY.gates)it.push({id:SY.main,x:o.gt[0][0],y:o.gt[0][1],r:9,ls:['Seuils Mandeville','Trois points de translation'],mark:1});
  if(cy0&&!CAMP){const q=o.P[8],[x,y]=o.S(q.x-q.r*2.3,q.y+q.r*1.5);escorte('seuil-ashkar',x,y,4,t,al*sm(.4,.9,rv))}
  tags(it,CAMP?'syc':'sys'+FC.gar+FC.flo,t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-28,sx:L.cx,sy:L.cy,sr:L.Rx*.05+4,block:it.flatMap(i=>[...places(i.id,i.x,i.y,i.r).map(q=>({x:q[1]-15,y:q[2]-12,w:30,h:26})),...(FC.flo&&flotte(i.id).length?[{x:i.x-i.r-16,y:i.y-i.r*.5-6,w:i.r*2+32,h:i.r+12}]:[])])},cy0?[1,4,7,2,9,5,10,3,8,0,6,11,12]:it.map((_,i)=>i));if(cy0){const q=o.P[8],[x,y]=o.S(q.x-q.r*2.3,q.y+q.r*1.5);hit('seuil-ashkar',x-9,y-9,x+9,y+9,1);const tr=o.at(Math.atan2(o.P[9].z,o.P[9].x/L.Rx)+TAU/6,o.SY.pl[9].a),w=o.S(tr[0],tr[1]);hit('champ-tarn',w[0]-26,w[1]-16,w[0]+26,w[1]+16,1)}cap(L,al,L.T-4,SY.head)}

/* place les étiquettes : 12 mondes et lieux, chacun essaie plusieurs positions, on garde l'ensemble le moins encombré */
function solve(it,B,prev){const ov=(a,b,m)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)+m-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)+m-Math.max(a.y,b.y));
  const disc=it.map(i=>({x:i.x-i.r-6,y:i.y-i.r*(i.v||1)-6,w:i.r*2+12,h:i.r*2*(i.v||1)+12}));if(BACK)disc.push(BACK);disc.push({x:B.sx-B.sr,y:B.sy-B.sr,w:B.sr*2,h:B.sr*2},...(B.block||[]));
  const cand=i=>{const o=[];for(const s of[-1,1])for(const d of[16,34,56,84,116,150])for(const v of[0,-26,26,-48,48,-72,72,-98,98])o.push({s,dx:i.r+d,dy:v});if(i.sous)for(const v of[52,62,72,84,96])for(const d of[-24,-44,-64,-90])o.push({s:1,dx:d,dy:v});return o};
  const box=(i,c)=>({x:c.s>0?i.x+c.dx:i.x-c.dx-i.w,y:i.y+c.dy-19,w:i.w,h:i.h+4});
  const seg=(i,c)=>c.dx<0?[i.x,i.y,i.x,i.y+c.dy-16]:[i.x+c.s*i.r,i.y,i.x+c.s*(c.dx-4),i.y+c.dy],cr=(a,b)=>{const f=(p,q,r,s,x,y)=>(r-p)*(y-q)-(s-q)*(x-p);return f(...a,b[0],b[1])*f(...a,b[2],b[3])<0&&f(...b,a[0],a[1])*f(...b,a[2],a[3])<0};
  const C=it.map(cand),cost=(n,c,S)=>{const i=it[n],b=box(i,c),sg=seg(i,c);let k=(c.dx<0?12:c.dx*.55)+Math.abs(c.dy)*.45+(c.s*(i.x-B.sx)<0?34:0);const out=Math.max(0,B.x0-b.x)+Math.max(0,b.x+b.w-B.x1)+Math.max(0,B.y0-b.y)+Math.max(0,b.y+b.h-B.y1);k+=out*500;
    disc.forEach((d,m)=>{if(m!==n)k+=ov(b,d,2)*4;if(m!==n&&m<it.length){const e=it[m],L=Math.hypot(sg[2]-sg[0],sg[3]-sg[1])||1,u=cl(((e.x-sg[0])*(sg[2]-sg[0])+(e.y-sg[1])*(sg[3]-sg[1]))/L/L),q=Math.hypot(sg[0]+(sg[2]-sg[0])*u-e.x,sg[1]+(sg[3]-sg[1])*u-e.y);if(q<e.r+3)k+=60}});
    S.forEach((o,m)=>{if(m===n||!o)return;const bb=box(it[m],o);k+=ov(b,bb,5)*2.2;const s2=seg(it[m],o);if(cr(sg,s2))k+=90;
      for(const[p,q]of[[sg,bb],[s2,b]])for(const u of[.35,.6,.85]){const X=p[0]+(p[2]-p[0])*u,Y=p[1]+(p[3]-p[1])*u;if(X>q.x-2&&X<q.x+q.w+2&&Y>q.y&&Y<q.y+q.h)k+=45}});
    if(prev&&prev[n])k+=(Math.abs(prev[n].dy-c.dy)+Math.abs(prev[n].dx-c.dx))*.5+(prev[n].s!==c.s?60:0);return k};
  const S=Array(it.length).fill(null);let tot=0;for(let pass=0;pass<(B.pass||7);pass++){tot=0;for(let j=0;j<it.length;j++){const n=(j*(B.rot?(it.length%5?5:it.length%3?3:7):1)+(B.rot||0))%it.length;let b=1e18,bc=null;for(const c of C[n]){const k=cost(n,c,S);if(k<b){b=k;bc=c}}S[n]=bc;tot+=b}}
  return{S,tot}}
/* ===== vue rapprochée ===== */
const rest=()=>{const T=topOf();return{x:W/2,y:T*.555,R:Math.min(T*.40,W*.335)}};
function veil(al=1){const T=topOf(),q=g.createLinearGradient(0,T-T*.12,0,T+ttl.offsetHeight*1.05);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(.6,'rgba(10,12,14,.7)');q.addColorStop(1,'#0A0C0E');g.globalAlpha=al;g.fillStyle=q;g.fillRect(0,T-T*.12,W,H);g.globalAlpha=1}
function lab(id,x,y,r,sd,name,l2,l3,al,dy=0){if(al<.02)return;const nid=id&&id.split('@')[0],et=etat(nid);if(et){l2=et.l||et.b;l3=et.l&&et.b}else if(!l3&&FC.gar&&FO.lieux[nid]&&!CAMP&&nid!==(sel.body||sel.pl))l3=FO.lieux[nid].ab;if(sd<0&&x-r-250<0)sd=x>250?-1:1;const s=ST(),m=s.mono;g.font=`16px ${m?MF:DF}`;let w=g.measureText(name).width;g.font=`12.5px ${m?MF:DF}`;for(const q of[l2,l3])if(q)w=Math.max(w,g.measureText(q).width);w+=22;const h=l3?56:l2?41:27;
  let lx=x+sd*(r+30);if(sd>0&&lx+w>W-6)lx=W-6-w;if(sd<0&&lx-w<6)lx=6+w;const bx=sd>0?lx:lx-w,by=cl(y+dy-h/2,6,topOf()-h-4),ex=sd>0?bx:bx+w,ey=by+h/2;
  g.globalAlpha=al;g.strokeStyle=et?et.c:`rgb(${s.line})`;g.lineWidth=et?1.8:1.2;const c=r+4,b=Math.min(8,c*.5);g.beginPath();for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(x+u*c,y+v*(c-b));g.lineTo(x+u*c,y+v*c);g.lineTo(x+u*(c-b),y+v*c)}if((ex-x)*sd<c){const dn=ey>y?1:-1,X=cl(x,bx+8,bx+w-8);g.moveTo(cl(X,x-c,x+c),y+dn*c);g.lineTo(X,dn>0?by:by+h)}else{g.moveTo(x+sd*c,y);g.lineTo(ex-sd*8,ey);g.lineTo(ex,ey)}g.stroke();
  hit(id,bx,by,bx+w,by+h);hit(id,x-c,y-c,x+c,y+c,1);const on=id&&id===HOV;cut(bx,by,w,h,6);g.fillStyle=on?'rgba(70,48,20,.92)':'rgba(16,12,8,.78)';g.fill();g.strokeStyle=et?et.c:`rgba(${s.line},.7)`;g.lineWidth=1.2;g.stroke();g.globalAlpha=1;txt(name,bx+11,by+18,16,s.name,al,{m});txt(l2,bx+11,by+33,12.5,et?et.c:s.data,al,{m});txt(l3,bx+11,by+47,12.5,et?'#E8DEC8':s.data,al,{m})}
function prime(t,al){const c=rest(),pt=v=>[c.x+v[0]*c.R,c.y-v[1]*c.R,v[2]],hid=v=>v[2]<0&&Math.hypot(v[0],v[1])<1.03;
  const mo=moonAt(t),mp=pt(mo),mr=c.R*(W<640?.085:.105),moon=()=>sprite('cytherea-minor',mp[0],mp[1],mr,-2.58,al,.7);
  if(mo[2]<0)moon();globe(c.x,c.y,c.R,t,1,true);if(mo[2]>=0)moon();veil();
  const V=toView(t),vo=voidAt(t),vp=pt(vo),sh=shipAt(t,1),sp=pt(sh),wl=app(V,TEX.well),wp=pt(wl),fd=app(V,[Math.cos(FLECHE[1])*Math.sin(FLECHE[0]),Math.sin(FLECHE[1]),Math.cos(FLECHE[1])*Math.cos(FLECHE[0])]),fp=pt(fd.map(q=>q*1.22)),zz=0;
  labels([!hid(vo)&&['voidhold',vp,c.R*.27,'Voidhold','Chantier naval','~9 M civils',0],!hid(mo)&&['cytherea-minor',mp,mr,'Cytherea Minor','Lune industrielle','~900 M civils',0],!hid(sh)&&['escadre',sp,c.R*.13,'Escadre de Picket','Flotte système, basée à Voidhold','',0],
    fd[2]>.05&&['trone-fer-blanc',fp,9,'Flèche Primaire','Siège du Conseil Système','',-26,sm(.05,.2,fd[2])],wl[2]>.25&&['plaine-de-verre',wp,11,'Plaine de Verre','Emplacement du Nœud','',30,sm(.25,.45,wl[2])]],t,al,c)}
function labels(k,t,al,c){k=k.filter(Boolean);if(!k.length)return;const side=p=>p[0]<c.x?-1:1;for(const q of k)hit(q[0],q[1][0]-q[2]-5,q[1][1]-q[2]-5,q[1][0]+q[2]+5,q[1][1]+q[2]+5,1);
  if(W<1000){const i=Math.floor(t/3.4)%k.length,h=t/3.4%1,q=k[i];lab(q[0],q[1][0],q[1][1],q[2]*.8,side(q[1]),q[3],q[4],q[5],al*sm(0,.12,h)*(1-sm(.9,1,h))*(q[7]??1),q[1][1]<c.y?-44:44);return}
  for(const sd of[-1,1]){const q=k.filter(o=>side(o[1])===sd);q.forEach(o=>o.y=o[1][1]+o[6]);q.sort((a,b)=>a.y-b.y);for(let n=0;n<40;n++)for(let i=1;i<q.length;i++){const d=58-(q[i].y-q[i-1].y);if(d>0){q[i].y+=d/2;q[i-1].y-=d/2}}q.forEach(o=>o[6]=o.y-o[1][1])}
  k.forEach((q,i)=>lab(q[0],q[1][0],q[1][1],q[2],side(q[1]),q[3],q[4],q[5],al*sm(.3+i*.3,.8+i*.3,t-1.4)*(q[7]??1),q[6]))}
/* tout autre monde : surface, lunes, lieux du dossier */
/* repères : [fiche, nom, nature, longitude, latitude, hauteur] ; seulement des lieux et des faits du dossier */
const PLC={'solferrum':[['gueules-solferrum','Gueules de Solferrum',"Puits d'extraction",0,-.305,.06]],'ossiana':[['cathedrale-saint-vhalen','Cathédrale-Montagne',"Siège du Cardinal d'Ossiana",-.12,.30,.26]],'naogeth':[['ruche-sepulcre','Ruche Sépulcre','Ruche morte de Naogeth',.10,-.10,.24]],'bastion-ashkar':[['redoute-ashkar',"Redoute d'Ashkar",'Fortification de garnison',.226,.20,.15]],
'echos-shard':[['faille-echo',"Faille d'Écho",'Crevasse à résonance acoustique',.24,-.16,0],['faille-echo','Station de techno-augures','Étude de la Faille',.055,.15,.05]],'cytherea-minor':[['cytherea-minor','Hab-dômes','Soudés à la roche',.05,.10,.03],['cytherea-minor','Macro-canons','Défenses orbitales',.56,-.36,.08]],
'occludus-rha':[['occludus-rha','Choralis Cytherea','Tour-temple la plus au nord',.30,1.02,.28],['occludus-rha','Tour-temple','Archives cogitées',.52,-.02,.17]],'lacrima':[['lacrima','Chapelle de Lacrima','Halte obligée des pèlerins',.545,-.21,.05]],'vulkanis-rho':[['vulkanis-rho','Districts-manufactorum','Au-dessus du plafond de fumée',.20,.12,.18]],
'cendre-basse':[],'frostmark-carcer':[['frostmark-carcer','Complexe pénitentiaire','Ancienne colonie minière',.30,-.20,.04]],'w-vharn-solace':[['w-vharn-solace','Palais administratifs','Siège du Gouverneur',.05,.18,.15],['w-vharn-solace','Entrepôts du Munitorum','Dîme que personne ne vient chercher',.50,-.14,.03]],
'w-draev-kolt':[['w-draev-kolt','Manufactorum','À capacité réduite',.12,.10,.17]],'w-vorn-tessine':[['w-vorn-tessine','Ancienne villégiature','Noblesse du sous-secteur',.06,.16,.05]]};
/* ce que désigne une étiquette posée sur un monde : l'unité de la fiche à montrer. Identifiant d'un clic : lieu, ou lieu@unité */
const LIEN={'voidhold|Trois cales sèches':['douane','Fusiliers de bord'],'voidhold|Moniteurs de défense':['moniteur','Moniteurs de défense'],'seuil-aquila|Balise astropathique':['douane','Détachement de la balise'],'seuil-aquila|Deux frégates':['fregate','Frégates Sword'],'seuil-ashkar|Plateforme de surveillance':['moniteur','Plateforme de surveillance'],'seuil-ashkar|Destroyers Cobra':['destroyer','Destroyers Cobra'],
'escadre|Frégates Sword':['fregate','Frégates Sword'],'escadre|Destroyers Cobra':['destroyer','Destroyers Cobra'],'escadre|Transport':['transport',"Transport de l'Escadre"],'cytherea-minor|Hab-dômes':['garde','Servants et artilleurs'],'cytherea-minor|Macro-canons':['macro','Batteries de macro-canons'],'occludus-rha|Tour-temple':['skitarii',"Skitarii d'Occludus Rha"],'vulkanis-rho|Districts-manufactorum':['garde','Gardes des districts'],
'frostmark-carcer|Complexe pénitentiaire':['gardien','Gardiens de Frostmark'],'echos-shard|Station de techno-augures':['augure','Station de la Faille'],'masalis|Augure orbital':['augure','Augures orbitaux'],'w-vharn-solace|Palais administratifs':['parade','Garde des palais administratifs'],'w-vharn-solace|Entrepôts du Munitorum':['garde','Garde planétaire de Solace'],'w-draev-kolt|Manufactorum':['servitor','Servitors de la forge'],'w-vorn-tessine|Ancienne villégiature':['parade','Gardes des grandes familles']};
const lien=(id,nom,sinon=id)=>{const q=!CAMP&&LIEN[id+'|'+nom];return q?id+'@'+q[0]+q[1]:sinon};
const sat1=t=>orb(.55-t*.03,W>=640?1.70:1.30,.34,.12);
function bodyAt(id,cx,cy,R,t,al){const b=BODY[id]||{},st=b.kind==='station',rc=id==='tarn-voidus'?'158,172,214':'198,178,146',ring=f=>{if(!b.ring)return;g.save();g.globalAlpha=al;g.translate(cx,cy);g.rotate(-.30);g.scale(1,.27);for(const[q,w,gs,a]of[[1.42,.10,[[.1,.9],[1.02,2.2],[2.45,3.1]],.5],[1.62,.17,[[.05,1.3],[1.42,2.5],[2.62,3.12]],.75],[1.86,.09,[[.3,1.7],[1.95,2.9]],.55]])for(const[u,v]of gs){g.strokeStyle=`rgba(${rc},${a})`;g.lineWidth=R*w;g.beginPath();g.arc(0,0,R*q,u+(f?0:Math.PI),v+(f?0:Math.PI));g.stroke()}g.restore()};
  ring(0);const s=Math.round(Math.min(1500,R*2*M*D));if(drawWorld(id,s,st?.3+t*.09:PH(id,t),0,t)){g.globalAlpha=al;g.drawImage(glc,cx-R*M,cy-R*M,R*2*M,R*2*M);g.globalAlpha=1}else if(!st)sprite(id,cx,cy,R,-2.58,al,.7);ring(1)}
function other(id,t,al){const c=rest(),b=BODY[id]||{};if(b.ring)c.R*=.74;const mo=(b.mo||[]).map(m=>({m,v:sat1(t)})),pt=v=>[c.x+v[0]*c.R,c.y-v[1]*c.R,v[2]],hid=v=>v[2]<0&&Math.hypot(v[0],v[1])<1.03,mr=c.R*.13,md=q=>{world(q.m);sprite(q.m,...pt(q.v).slice(0,2),mr,-2.58,al,.7)};
  const veille=f=>{if(id!=='frostmark-carcer')return;const v=sat1(t),q=pt(v);if((v[2]<0)===f)sprite('w-anselms-reach',q[0],q[1],c.R*.07,0,al,0)};
  if(OBJ[id])backdrop(id,c,t,al);veille(true);mo.filter(q=>q.v[2]<0).forEach(md);bodyAt(id,c.x,c.y,c.R,t,al);mo.filter(q=>q.v[2]>=0).forEach(md);veille(false);veil();
  const k=mo.filter(q=>!hid(q.v)).map(q=>[q.m,pt(q.v),mr,DOS[q.m].n,DOS[q.m].t,DOS[q.m].p,0]),vw=VIEW(PH(id,t));
  if(OBJ[id])for(const q of OBJ[id](t))if(q.lb){const w=q.lb[3]?V3.a(q.C,app(q.B,q.lb[3].map(v=>v*(q.lb[3].length?1:1)))):q.C;k.push([q.lb[4]||lien(id,q.lb[0]),pt(w),c.R*q.lb[2],q.lb[0],q.lb[1],'',w[1]>0?-26:26])}
  for(const p of PLC[id]||[]){const v=app(vw,[Math.cos(p[4])*Math.sin(p[3]),Math.sin(p[4]),Math.cos(p[4])*Math.cos(p[3])]);if(v[2]>.12)k.push([lien(id,p[1],p[0]),pt(v.map(q=>q*(1+p[5]*.5))),Math.max(12,c.R*(id==='solferrum'?.30:Math.max(.07,p[5]*.62))),p[1],p[2],'',v[1]>.1?-30:26,sm(.12,.32,v[2])])}
  if(ORB[id])ORB[id].forEach((q,i)=>{const v=orbAt(q,t);if(q[7]){const e=q[7];if(!q[8]&&FC.flo&&!CAMP&&!hid(v))k.push([id+'@'+e.m+e.n,pt(v),Math.max(9,c.R*KM[e.m]*GROSSI*.62),e.n,e.q>1?nb(e.q)+' en service':e.noms?'« '+e.noms[0]+' »':'','',0]);return}if(!i&&!hid(v))k.push([lien(id,id==='masalis'?'Augure orbital':''),pt(v),c.R*(id==='masalis'?.10:.15),id==='masalis'?'Augure orbital':'Fonderie orbitale',id==='masalis'?'Surveillance des troupeaux':'Alliages coulés en orbite','',0])});
  if(id==='tarn-voidus')k.push(['champ-tarn',[c.x-c.R*2.4,c.y+c.R*.5,1],7,'Champ de Tarn','Débris aux points trojans','',0]);
  if(id==='bastion-ashkar')k.push(['seuil-ashkar',[c.x+c.R*1.7,c.y-c.R*.5,1],7,'Seuil Ashkar','Translation militaire','',0]);
  if(id==='frostmark-carcer'){const v=sat1(t),q=pt(v);if(!hid(v))k.push(['frostmark-carcer',q,c.R*.09,'Station de veille','Siège administratif','de la colonie pénale',0])}
  labels(k,t,al,c)}

/* ===== le sous-secteur Cythonis : sept systèmes, six routes (textes de systeme.js) =====
   Le dossier ne donne pas de positions : seules les liaisons font foi, tout passe par Anselm's Reach. */
const SX=[   // clé, nom, monde principal, population, statut, x, z, hauteur, taille, rayon du dessin
['anselm',"Système Anselm's Reach",'Relais warp, 3 seuils','~800 M','Actif, saturé',-.20,-.14,.10,.9,17],
['cytherea','Système Cytherea',"11 planètes, 4 lunes","2 champs d'astéroïdes",'~104,4 Md civils',.44,.50,-.06,1.7,0],
['solace','Système Solace','Capitale : Vharn Solace','~40 Md','Autorité affaiblie',-.70,-.60,.20,1.3,27],
['draev','Système Draev Kolt','Monde-forge militarisé','~28 Md','Actif, exsangue',.16,-.80,.04,1.1,22],
['hesper','Système Hesper','Monde agricole, grenier','~6 Md','Rendement en chute',-1.0,.46,-.12,1,25],
['tessine','Système Vorn Tessine','Monde civilisé mineur','~4 Md','Actif, replié',-.40,.40,.16,.85,18],
['kelmoradh','Système Kelmoradh','3 mondes, système mort','Aucune population','Silence depuis 60 ans',.93,-.10,.22,.7,23]].map(([k,n,ty,pop,cl,x,z,h,s,m],i)=>({k,n,ty,pop,cl,x,z,h,s,m,i}));
/* st : 0 principale, 1 instable, 2 interdite, 3 coupée, 4 contrebande ; dernier nombre : courbure */
const RT=[['solace','anselm','Voie Aquilarum','4 à 7 semaines',0,.09],['anselm','cytherea','','',0,-.10],['anselm','draev','Voie Ferrique','3 à 6 semaines',0,.13],['hesper','anselm','Voie Messis','5 à 9 semaines, instable',1,-.10],['anselm','tessine','Passe de Tessine','2 à 4 semaines',0,-.16],['anselm','kelmoradh','Voie Kelmoradh','Interdit de navigation',2,-.07],['anselm',null,'Corridor Vharnaal','Coupé depuis la Cicatrix',3,.05],
['solace','hesper','','',4,.16],['hesper','tessine','','',4,.12],['tessine','cytherea','Passages de contrebande','Lents, non cartographiés',4,.13],['cytherea','draev','','',4,.20],['solace','draev','','',4,-.14]];
const WORLD={solace:'214,206,190',draev:'214,112,70',hesper:'150,176,112',tessine:'128,170,196'};
const HSEC=['Sous-secteur Cythonis','Secteur Vharnaal','Imperium Nihilus'];
let rift=null,VOIE=null;   // VOIE : trajet demandé, {legs:[[a,b],…],t}
/* cam : z zoom, f avance du centrage vers Cytherea */
function sector(t,cam,L,al,rv){const{Rx}=L,sp=L.sp*1.06,zm=cam.z,s=ST(),R=Rx*.98;
  const at=(x,z,h=0)=>{return[x*R,z*sp*R,z]};
  const c0=SX.find(q=>q.k===sel.sys)||SX[1],f0=at(c0.x,c0.z,c0.h),ox=cam.cx-f0[0]*cam.f*zm,oy=cam.cy-f0[1]*cam.f*zm,S=v=>[ox+v[0]*zm,oy+v[1]*zm],P={};SX.forEach(q=>P[q.k]={...q,v:at(q.x,q.z,q.h),b:at(q.x,q.z,0)});
  if(rift){const w=Math.max(W*1.12,1300)*(1+(zm-1)*.10),h=w*720/1600;if(!cam.over){g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky()}g.globalAlpha=al*.95;g.globalCompositeOperation='lighter';g.drawImage(rift,L.cx-w*.5-(zm-1)*6,L.T*.47-h*.55,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const ys=W<1000?L.T*.40:L.T*.62,q=g.createLinearGradient(0,ys,0,W<1000?L.T*.55:L.T+30);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(1,'#0A0C0E');g.globalAlpha=al;g.fillStyle=q;g.fillRect(0,ys,W,H);g.globalAlpha=1}
  /* routes */
  const cote=(a,b,n,d)=>{const r=route(P,S,a,b),p=r.pt(b==='tessine'?.6:b==='draev'?.62:.5,0),nx=-Math.sin(p[2]),ny=Math.cos(p[2]),s=ny>0?-1:1,w=Math.max(n.length,d.length)*3.3,e=(s>0?larg(a,b):larg(b,a))+8+Math.abs(nx)*w+Math.abs(ny)*14;return{x:p[0]+nx*e*s,y:p[1]+ny*e*s+14}};
  const mids=[];RT.forEach(([a,b,n,d,st,bw],i)=>{const A=S(P[a].v),B=b?S(P[b].v):S(at(-.13,-1.12,.10)),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,bow=bw,mx=(A[0]+B[0])/2-dy*bow,my=(A[1]+B[1])/2+dx*bow,k=al*sm(.5+i*.16,1.2+i*.16,rv);
    if(k<.01){if(n){const u=st===3?.86:st===1?.36:a==='anselm'&&b==='tessine'?.58:.5;mids.push({x:(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],y:(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1],n,d,red:st===2||st===3,k:0,...(!CAMP&&FC.dep&&st<2?cote(a,b,n,d):null)})}return}   // la place du nom est réservée avant que la route apparaisse
   
    const red=st===2||st===3,sec=st===4,ech=!CAMP&&FC.dep&&!sec&&!red;g.strokeStyle=red?`rgba(255,120,84,${.75*k})`:`rgba(255,196,110,${(sec?.75:st?.6:.85)*k})`;g.lineWidth=ech?.8:sec?1.5:st?1.4:1.9;if(ech)g.globalAlpha=.22;g.setLineDash(sec?[2,5]:st===3?[3,9]:st===2?[7,7]:st===1?[10,6]:[]);g.beginPath();g.moveTo(...A);g.quadraticCurveTo(mx,my,...B);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    const qp=u=>[(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1]];
    if(!red&&!ech)for(let j=0;j<(st?1:2);j++){let u=((t*(sec?.035:st?.05:.075)+j*.5+i*.23)%1);const back=(i+j)%2;if(back)u=1-u;const q=qp(u),w=qp(cl(u+(back?-.02:.02))),an=Math.atan2(w[1]-q[1],w[0]-q[0]),z=sec?3.2:4.6;g.save();g.translate(q[0],q[1]);g.rotate(an);g.fillStyle=`rgba(255,240,208,${(sec?.7:.95)*k*Math.min(1,12*u*(1-u))})`;g.beginPath();g.moveTo(z*1.5,0);g.lineTo(-z,z*.62);g.lineTo(-z*.5,0);g.lineTo(-z,-z*.62);g.closePath();g.fill();g.restore()}
    else if(red){const q=qp(st===3?.55:.5),c=5;g.lineWidth=1.8;g.strokeStyle=`rgba(255,120,84,${k})`;g.beginPath();g.moveTo(q[0]-c,q[1]-c);g.lineTo(q[0]+c,q[1]+c);g.moveTo(q[0]+c,q[1]-c);g.lineTo(q[0]-c,q[1]+c);g.stroke()}
    if(n){const q=qp(st===3?.86:st===1?.36:a==='anselm'&&b==='tessine'?.58:.5);mids.push({x:q[0],y:q[1],n,d,red,k,...(ech?cote(a,b,n,d):null)})}});
  if(VOIE)VOIE.legs.forEach(([a,b],i)=>{const R=RT.find(q=>q[4]<4&&(q[0]===a&&q[1]===b||q[0]===b&&q[1]===a));if(!R)return;const rev=R[0]!==a,A=S(P[R[0]].v),B=S(P[R[1]].v),dx=B[0]-A[0],dy=B[1]-A[1],mx=(A[0]+B[0])/2-dy*R[5],my=(A[1]+B[1])/2+dx*R[5],e=sm(i*.9,i*.9+.9,t-VOIE.t),pt=u=>{u=rev?1-u:u;return[(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1]]};g.globalAlpha=al;g.strokeStyle='#FFF1D2';g.lineWidth=4;g.lineCap='round';g.beginPath();for(let j=0;j<=30;j++){const v=pt(e*j/30);j?g.lineTo(...v):g.moveTo(...v)}g.stroke();g.lineCap='butt';if(e>0&&e<1){const v=pt(e);g.fillStyle='#FFF1D2';g.beginPath();g.arc(v[0],v[1],6,0,TAU);g.fill()}g.globalAlpha=1});
  if(!VOIE)convois(P,S,al,t);
  /* systèmes */
  for(const q of Object.values(P).sort((a,b)=>a.v[2]-b.v[2])){const[x,y]=S(q.v),me=q.i===1,k=al*sm(.1+q.i*.1,.7+q.i*.1,rv)*(q.k===c0.k?1-cam.hide:1);if(k<.01)continue;
    const u=W<640?.55:W<1000?.75:1,m=q.m*u*zm,dead=q.i===6,r=(dead?2.2:q.s*3.1)*u*Math.min(zm,4),G=r*(me?9:5.5),gc=dead?'150,150,160':'255,205,140';
    if(x<-G-m*2||x>W+G+m*2)continue;const e=g.createRadialGradient(x,y,0,x,y,G);e.addColorStop(0,`rgba(${gc},${(dead?.2:me?.42:.55)*k})`);e.addColorStop(1,`rgba(${gc},0)`);g.fillStyle=e;g.fillRect(x-G,y-G,G*2,G*2);
    if(me)continue;   // Cytherea : le vrai système, en miniature, est dessiné par-dessus
    const e2=.42,ring=(R,a,d)=>{g.setLineDash(d||[]);g.strokeStyle=`rgba(${dead?'190,150,150':'240,180,100'},${a*k})`;g.lineWidth=1;g.beginPath();g.ellipse(x,y,R,R*e2,0,0,TAU);g.stroke();g.setLineDash([])},
      dot=(R,a,z,c)=>{g.fillStyle=`rgba(${c},${k})`;g.beginPath();g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R*e2,z*u*Math.min(zm,4),0,TAU);g.fill()},star=()=>{g.globalAlpha=k;g.fillStyle=dead?'#77717A':'#FFF3D6';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1};
    if(dead){[.5,.78,1.06].forEach((f,n)=>ring(m*f,.38));star();[.5,.78,1.06].forEach((f,n)=>dot(m*f,n*2.3+.6+t*.02,1.9,'150,142,150'))}
    else if(q.k==='anselm'){ring(m*1.05,.5);star();for(let n=0;n<3;n++){const a=n*TAU/3+.5+t*.05,X=x+Math.cos(a)*m*1.05,Y=y+Math.sin(a)*m*1.05*e2,z=3.4*u*Math.min(zm,4);g.fillStyle='#0A0C0E';g.strokeStyle=`rgba(255,214,140,${k})`;g.lineWidth=1.2;g.beginPath();g.moveTo(X-z,Y);g.lineTo(X,Y-z);g.lineTo(X+z,Y);g.lineTo(X,Y+z);g.closePath();g.fill();g.stroke()}}
    else{ring(m,.55);ring(m*1.4,.22,[2,4]);const a=q.i*1.7+t*.12,f=Math.sin(a)<0;if(f)dot(m,a,3.1,WORLD[q.k]);star();if(!f)dot(m,a,3.1,WORLD[q.k])}}
  return{P,S,mids}}
function sectorTags(o,t,al,L,rv){const it=SX.map(q=>{const[x,y]=o.S(o.P[q.k].v);return{id:'sys-'+q.k,x,y,r:q.i===1?L.Rx/ZS+6:q.m*1.4+6,v:q.i===1?.42:.62,ls:[q.n,q.ty,q.pop,q.i!==1?'':q.cl],red:q.i===6,big:q.i===1,sous:/anselm|tessine|hesper/.test(q.k)&&!CAMP&&FC.dep}});
  if(!CAMP&&FC.dep)for(const i of it){const f=FO.systemes[i.id];if(f&&f.st){i.ls=[i.ls[0],i.ls[1],i.ls[2],f.st];i.lf=FT[f.etat]}}
  if(CAMP)for(const i of it){const l=i.id==='sys-cytherea'?[]:sous(i.id,'evt');if(l.length){sceau('evt',i.x+i.r*.5+6,i.y-i.r*.4-8,l,al*CA,l.length>1?i.id:'evt-'+l[0].id);i.ls=[i.ls[0],i.ls[1],l.length>1?l.length+' événements':l[0].titre]}}
  if(W<1000){it.forEach(i=>hit(i.id,i.x-26,i.y-22,i.x+26,i.y+18,1));it.forEach((i,j)=>txt(i.ls[0].slice(8),cl(i.x,50,W-50),BACK&&i.x<BACK.x+BACK.w+34&&i.y-i.r*.4-20<BACK.y+BACK.h?i.y+i.r*.4+17:i.y-i.r*.4-5,13,i.red?ST().warn:ST().name,al*sm(.4+j*.1,.9+j*.1,rv),{al:'center',halo:1}));
    const y0=L.T*.535,rh=(L.T-y0-14)/4,cw=W/2-14;SX.forEach((q,i)=>{const x=i<4?12:W/2+6,y=y0+(i%4)*rh;hit('sys-'+q.k,x,y,x+cw,y+rh);const k=al*sm(.5+i*.1,.9+i*.1,rv);txt(q.n.slice(8),x+2,y+rh*.36,14.5,q.i===6?ST().warn:ST().name,k,{max:cw-10});txt(q.ty,x+2,y+rh*.62,W<640?11.8:12.5,ST().data,k,{max:cw-10,m:W>=640});{const f=!CAMP&&FC.dep&&FO.systemes['sys-'+q.k];f&&f.st?txt(f.st,x+2,y+rh*.88,12.5,FT[f.etat],k,{max:cw-10}):txt(q.pop,x+2,y+rh*.88,W<640?11.8:12.5,ST().data,k,{max:cw-10,m:W>=640})}});return}
  /* noms des routes d'abord : ils occupent leur place, les étiquettes s'écartent */
  const rs=o.mids.map(m=>{g.font=`12.5px ${MF}`;const w=Math.max(g.measureText(m.n).width,g.measureText(m.d).width);return{x:cl(m.x-w/2,8,W-8-w),y:cl(/^Passages/.test(m.n)&&!CAMP&&FC.dep?m.y+7:m.y-29,16,L.T-60),w,h:28,m}});
  tags(it,'sec',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-(!CAMP&&FC.dep?64:44),sx:-99,sy:-99,sr:0,block:[...rs,...(!CAMP&&FC.dep?RT.filter(q=>q[4]<2&&q[1]).flatMap(([a,b])=>{const r=route(o.P,o.S,a,b),z=[];for(let u=.14;u<.9;u+=.07){const p=r.pt(u,0),h=(larg(a,b)+larg(b,a))*.5*Math.sin(Math.PI*u)+5;z.push({x:p[0]-h,y:p[1]-h,w:h*2,h:h*2})}return z}):[])]},it.map((_,i)=>i));
  rs.forEach((r,i)=>{if(/^Passages/.test(r.m.n))hit('contrebande',r.x-4,r.y-4,r.x+r.w+4,r.y+r.h+4);const c=r.m.red?ST().warn:HOV==='contrebande'&&/^Passages/.test(r.m.n)?'#FFF1D2':'#F3C27C',k=r.m.k*sm(1.4+i*.15,1.9+i*.15,rv),x=r.x+r.w/2;txt(r.m.n,x,r.y+11,12.5,c,k,{al:'center',halo:1,m:1});txt(r.m.d,x,r.y+24,12,ST().data,k*.95,{al:'center',halo:1,m:1})});
  {const lg=[['Route principale',[],'255,196,110',1.8],['Instable',[10,6],'255,196,110',1.3],['Contrebande',[2,5],'255,196,110',1.5],['Interdite ou coupée',[7,7],'255,120,84',1.4]];g.font=`12.5px ${MF}`;let w=0;for(const q of lg)w+=g.measureText(q[0]).width+62;let x=L.cx-w/2+10;for(const[n,d,c,z]of lg){g.strokeStyle=`rgba(${c},${al})`;g.lineWidth=z;g.setLineDash(d);g.beginPath();g.moveTo(x,L.T-27);g.lineTo(x+30,L.T-27);g.stroke();g.setLineDash([]);x+=37+txt(n,x+37,L.T-23,12.5,ST().data,al,{halo:1,m:1})+25}}
  if(!CAMP&&FC.dep){g.font=`12.5px ${MF}`;let w=-20;for(const f of FO.flux)w+=g.measureText(f.n).width+38;let x=L.cx-w/2;FO.flux.forEach((f,i)=>{const x0=x,k=al*Math.max(.38,force_(f)>.9||!ISO?1:0),c=g.createLinearGradient(x-4,0,x+13,0);c.addColorStop(0,f.c+'00');c.addColorStop(1,f.c);g.globalAlpha=k;g.fillStyle=c;g.beginPath();g.moveTo(x-4,L.T-46.5);g.lineTo(x+11,L.T-48.4);g.lineTo(x+15,L.T-46.5);g.lineTo(x+11,L.T-44.6);g.fill();g.globalAlpha=1;x+=20+txt(f.n,x+20,L.T-42,12.5,f.c,k,{halo:1,m:1})+18;hit('flux-'+i,x0-6,L.T-57,x-12,L.T-37)})}
  txt(HSEC.join('   ·   '),L.cx,L.T-4,14,ST().data,al,{al:'center',halo:1,m:1})}

/* ===== la galaxie : repères du lore, positions indicatives (x vers l'est, y vers le sud, rayon 1) ===== */
const GM=[['g-terra','Terra','Monde-trône',-.40,.12,0,"Le monde-trône de l'Empereur. La lumière de l'Astronomican, qui guide les navires, part d'ici."],
['g-oeil','Œil de la Terreur','Tempête warp',-.46,-.52,1,"La plus grande des tempêtes warp, au nord-ouest de la galaxie. Repaire des légions renégates."],
['g-nachmund','Passe de Nachmund','Vigilus',-.255,-.415,0,"Un passage étroit à travers la Cicatrix, gardé par Vigilus. L'un des rares liens stables avec l'Imperium Nihilus."],
['g-cicatrix','Cicatrix Maledictum','La Grande Faille',.66,-.125,1,"La faille warp qui coupe la galaxie en deux. Au sud, l'Imperium Sanctus. Au nord, l'Imperium Nihilus, où se trouve Cythonis."],
['g-baal','Baal','Blood Angels',.50,-.40,0,"Le monde des Blood Angels, dans le Segmentum Ultima, isolé du côté Nihilus de la faille."],
['g-maelstrom','Maelström','Tempête warp',-.13,.10,1,"Une tempête warp majeure, dans le Segmentum Ultima, entre la frontière du Segmentum Solar et le centre de la galaxie."],
['g-ultramar','Ultramar','Les Cinq Cents Mondes',.66,.50,0,"Le royaume des Ultramarines, dans le Segmentum Ultima. Sa capitale est Macragge."],
['g-tau',"Empire T'au",'Frange orientale',.88,.20,0,"Un empire xenos jeune et en expansion, à la bordure est de la galaxie, dans le Segmentum Ultima."],
['g-krieg','Krieg','Death Korps',-.16,.58,0,"Dans le Segmentum Tempestus. Le monde natal des régiments de Krieg, dont vient la 88e."],
['cythonis','Sous-secteur Cythonis','Imperium Nihilus',-.10,-.70,0,'']].map(([id,n,ty,x,y,red,tx])=>({id,n,ty,x,y,red,tx}));
/* les cinq Segmentae Majoris et les deux moitiés de l'Imperium : noms, bases et situation du lore, tracé simplifié */
const SEG=[['s-obscurus','Segmentum Obscurus',-.66,-.76,'Le nord','Cypra Mundi',"L'Œil de la Terreur s'y ouvre. Le secteur Vharnaal, donc Cythonis, en fait partie."],['s-pacificus','Segmentum Pacificus',-.80,.20,"L'ouest",'Hydraphur',"Il borde le Segmentum Solar et reste entièrement dans l'Imperium Sanctus."],['s-solar','Segmentum Solar',-.42,.265,'Le centre administratif','Mars',"Il entoure Terra. C'est le cœur de l'Imperium."],['s-tempestus','Segmentum Tempestus',-.42,.80,'Le sud','Bakka',"Krieg s'y trouve. Il reste entièrement dans l'Imperium Sanctus."],['s-ultima','Segmentum Ultima',.34,.52,"L'est",'Kar Duniash',"De loin le plus vaste des cinq. Il contient Ultramar, Baal et l'Empire T'au."]].map(([id,n,x,y,w,b,tx])=>({id,n,x,y,m:w+' · Base navale : '+b,tx}));
const HALF=[['h-nihilus','Imperium Nihilus',.22,-.50,"Au nord de la Grande Faille","La moitié coupée de Terra, où la lumière de l'Astronomican ne parvient plus. Elle couvre une grande partie des Segmenta Obscurus et Ultima. Cythonis s'y trouve."],['h-sanctus','Imperium Sanctus',.42,.16,"Au sud et à l'ouest de la Grande Faille","La moitié encore éclairée par l'Astronomican. Elle comprend les Segmenta Solar, Pacificus et Tempestus, et une partie d'Obscurus et d'Ultima."]].map(([id,n,x,y,m,tx])=>({id,n,x,y,m,tx,half:1}));
const RIFT=[[-.46,-.52],[-.34,-.47],[-.20,-.36],[-.04,-.22],[.12,-.09],[.30,-.05],[.50,-.10],[.70,-.13],[.93,-.10]];
const BORD=[[[-.25,.02],[-.19,.13],[-.24,.25],[-.36,.325],[-.49,.31],[-.575,.21],[-.575,.06],[-.50,-.04],[-.38,-.085],[-.29,-.05],[-.25,.02]],
  [[-.55,0],[-.70,-.12],[-.80,-.27],[-.915,-.36]],[[-.29,-.05],[-.17,-.17],[-.06,-.33],[.07,-.54],[.19,-.74],[.30,-.935]],[[-.545,.265],[-.64,.42],[-.72,.53],[-.81,.565]],[[-.24,.25],[-.13,.37],[.0,.50],[.05,.70],[.13,.97]]];
const PASSAGES="Des passages courts et incertains relient quelques systèmes sans passer par Anselm's Reach. Ils ne figurent sur aucune carte officielle, prennent bien plus de temps que les voies tracées, et aucun convoi ne peut les emprunter. Un contrebandier y fait passer une cargaison ou un fugitif, jamais une dîme.";
let galim=null;const ZG=15,CY=GM[9];
function galaxy(t,cam,L,al){const G=W<640?W*.47:W<1000?W*.40:Math.min(W*.40,L.T*.98),sy=Math.min(.60,L.T*(W<1000?.24:.455)/G),zm=cam.z,ox=cam.cx-CY.x*G*cam.f*zm,oy=cam.cy-CY.y*G*sy*cam.f*zm,S=(x,y)=>[ox+x*G*zm,oy+y*G*sy*zm],w=G*1.075*zm;
  g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky();g.globalAlpha=al;g.globalCompositeOperation='lighter';if(galim)g.drawImage(galim,ox-w,oy-w*sy,w*2,w*2*sy);g.globalCompositeOperation='source-over';g.globalAlpha=1;return{S,G,sy}}
const smooth=(P,cl)=>{g.moveTo(...P[0]);for(let i=1;i<P.length-1;i++){const m=i<P.length-2||cl?[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2]:P[i+1];g.quadraticCurveTo(...P[i],...m)}if(cl)g.lineTo(...P[P.length-1])};
const VL=[];function veilOf(n){if(VL[n])return VL[n];const c=document.createElement('canvas'),N=512,q=c.getContext('2d'),X=v=>(v/1.075+1)*N/2,arc=(a,b)=>{for(let i=0;i<=50;i++){const t=a+(b-a)*i/50;q.lineTo(X(Math.cos(t)),X(Math.sin(t)))}};c.width=c.height=N;q.beginPath();RIFT.forEach((p,i)=>i?q.lineTo(X(p[0]),X(p[1])):q.moveTo(X(p[0]),X(p[1])));arc(-.08,n?-2.42:3.70);q.closePath();q.fillStyle=n?'#6E48B8':'#D6AA5A';q.fill();
  q.globalCompositeOperation='destination-in';let r=q.createRadialGradient(N/2,N/2,N*.30,N/2,N/2,N*.45);r.addColorStop(0,'#000');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,N,N);if(n){r=q.createLinearGradient(X(-.55),0,X(-.12),0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'#000');q.fillStyle=r;q.fillRect(0,0,N,N)}return VL[n]=c}
function borders(o,al,rv){const S=p=>o.S(p[0],p[1]),k=al*sm(.2,1.4,rv);if(k<.01)return;
  /* côté Nihilus : voile froid, fondu à l'ouest car la limite n'y est pas fixée */
  const c0=S([0,0]),w=o.G*1.075,on=h=>HOV===h||focus===h;g.save();g.globalAlpha=k*(on('h-nihilus')?.50:.27);g.drawImage(veilOf(1),c0[0]-w,c0[1]-w*o.sy,w*2,w*2*o.sy);if(on('h-sanctus')){g.globalAlpha=k*.24;g.drawImage(veilOf(0),c0[0]-w,c0[1]-w*o.sy,w*2,w*2*o.sy)}g.globalAlpha=1;
  g.lineWidth=1.4;g.lineJoin='round';BORD.forEach((B,i)=>{g.beginPath();smooth(B.map(S),!i);g.setLineDash([]);g.strokeStyle=`rgba(10,10,12,${.55*k})`;g.lineWidth=3.4;g.stroke();g.setLineDash([9,5]);g.strokeStyle=`rgba(255,200,120,${.72*k})`;g.lineWidth=1.4;g.stroke()});g.restore()}
function galaxyTags(o,t,al,L,rv){const s=ST(),block=[];borders(o,al,rv);
  [...SEG,...HALF].forEach((q,i)=>{let[x,y]=o.S(q.x,q.y);const on=q.id===HOV||q.id===focus,big=W>=1000,z=big?(q.half?15:13):q.half?13:12,n=big?q.n.toUpperCase():q.half?q.n.split(' ')[1]:q.n.split(' ')[1];g.save();if('letterSpacing'in g)g.letterSpacing=big?(q.half?'3px':'2px'):'.5px';g.font=`${z}px ${DF}`;const w=g.measureText(n).width,X=cl(x,w/2+6,W-w/2-6);if(BACK&&X-w/2<BACK.x+BACK.w&&y-z<BACK.y+BACK.h)y=BACK.y+BACK.h+z+4;
    txt(n,X,y,z,on?'#FFF1D2':q.half?(q.id==='h-nihilus'?'#CDB4F2':'#F0D9A8'):'#BFD0DC',al*sm(.5+i*.08,1.3+i*.08,rv),{al:'center',halo:1});g.restore();hit(q.id,X-w/2-6,y-z-6,X+w/2+6,y+8);block.push({x:X-w/2-4,y:y-z-2,w:w+8,h:z+8})});if(BACK)block.push(BACK);
  const it=GM.map(m=>{const[x,y]=o.S(m.x,m.y),me=m.id==='cythonis';return{id:m.id,x,y,r:me?13:8,ls:[m.n,m.ty],red:m.red,big:me}});
  for(const i of it){const me=i.id==='cythonis',q=g.createRadialGradient(i.x,i.y,0,i.x,i.y,me?16:9),c=i.red?'255,140,150':'255,225,170';q.addColorStop(0,`rgba(${c},${al})`);q.addColorStop(.25,`rgba(${c},${.45*al})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(i.x-17,i.y-17,34,34)}
  if(W<1000){it.forEach((i,j)=>{hit(i.id,i.x-13,i.y-13,i.x+13,i.y+13)});const y0=L.T*.55,rh=(L.T-y0-10)/5,cw=W/2-14;const m=it.find(i=>i.id==='cythonis');txt('Cythonis',m.x,m.y-11,13,s.name,al,{al:'center',halo:1});GM.forEach((q,i)=>{const x=i<5?12:W/2+6,y=y0+(i%5)*rh,k=al*sm(.4+i*.08,.8+i*.08,rv);hit(q.id,x,y,x+cw,y+rh);txt(q.n,x+2,y+rh*.42,14,q.red?s.warn:s.name,k,{max:cw-8});txt(q.ty,x+2,y+rh*.80,12,s.data,k,{max:cw-8,m:W>=640})});return}
  tags(it,'gal',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-28,sx:L.cx,sy:L.cy,sr:o.G*.05,block},[9,0,1,3,2,6,7,4,5,8]);txt(['Voie lactée','M42','Imperium de l’Humanité'].join('   ·   '),L.cx,L.T-4,14,s.data,al,{al:'center',halo:1,m:1})}

/* ===== enchaînement : u = 0 galaxie, 1 sous-secteur, 2 système, 3 planète ===== */
const clk={gal:0,sec:0,sys:0,pri:0},ZS=11;let swap=null;
function near(t){const tp=t-clk.pri+1.4,a=id=>(al,k)=>{if(id==='cytherea-prime')prime(tp,al);else other(id,Math.max(0,t-(clk.body||clk.pri))+1.4,al)},id=sel.body||sel.pl;
  if(swap){const e=(t-swap.t)/1.1;if(e>=1)swap=null;else{const first=e<.5;HIT=[];a(first?swap.from:id)(0);g.fillStyle=`rgba(10,12,14,${first?sm(0,.5,e):1-sm(.5,1,e)})`;g.fillRect(0,0,W,H);HIT=[];return}}
  a(id)(sm(0,.8,t-Math.max(clk.pri,clk.body||0)))}
function secStage(v,t,L,o2){const al=o2?o2.al:sm(0,.9,t-clk.sec+(v>0?9:0))*(1-sm(.62,.98,v)),f=sm(0,.7,v),z=o2?o2.z:Math.exp(Math.log(ZS)*v),rv=o2||v>0?99:t-clk.sec,foc=sel.sys,cyt=foc==='cytherea',ts=Math.max(0,t-clk.sys)+4;
  const o=sector(t,{z,f:o2?0:f,cx:o2?o2.cx:L.cx,cy:o2?o2.cy:L.cy,over:!!o2,hide:o2?0:cyt?sm(.3,.7,v):sm(.12,.45,v)},L,al,rv);
  const k0=z/ZS,mini=(sy,dm)=>{const p=o.S(o.P[sy].v);if(dm>.01)system(ts,{z:k0*(W<1000&&!o2?1.35-.35*v:1),f:0,cx:p[0],cy:p[1],dim:dm,prime:dm,under:v>.6&&sy===foc?auspexUnder(L,ts,sm(.9,1,v)):null},L,SYS[sy])};
  mini('cytherea',o2?al*.85:cyt?mix(.85,1,v)*(v>0?1:sm(.2,.9,t-clk.sec)):.85*al*(1-sm(.3,.6,v)));if(!cyt)mini(foc,sm(.15,.55,v));return{o,al,rv}}
function render(u,t){HIT=[];const T=topOf(),c=rest(),L=layout();sky();const ts=Math.max(0,t-clk.sys)+4;
  if(u>=3){near(t);return}
  if(u<1){const f=sm(0,.7,u),z=Math.exp(Math.log(ZG)*u),al=1-sm(.28,.78,u),cx=L.cx,cy=mix(W<1000?T*.27:T*.485,L.cy,f),o=galaxy(t,{z,f,cx,cy},L,al*sm(0,1,t-clk.gal+(u>0?9:0)));
    if(u>.15){const p=o.S(CY.x,CY.y);secStage(0,t,L,{al:sm(.22,.85,u),z:Math.exp(-Math.log(ZG)*(1-u)),cx:p[0],cy:p[1]})}
    const oa=1-sm(0,.09,u);if(oa>.01){galaxyTags(o,t,oa*sm(0,.8,t-clk.gal+(u>0?9:0)),L,u>0?99:t-clk.gal);if(W>=1000)binary(t,oa)}if(u>.02)veil(sm(.02,.3,u)*(1-sm(.7,1,u))*.8);return}
  if(u<2){const v=u-1,{o,al,rv}=secStage(v,t,L),oa=al*(1-sm(0,.09,v));if(oa>.01){sectorTags(o,t,oa,L,rv);if(W>=1000)binary(t,oa)}if(v>.02)veil(sm(.02,.3,v)*(1-sm(.7,1,v))*.8);return}
  const SY=cur();SY.spot=SPOT[sel.pl]?sel.pl:null;SY.fi=SY.spot?-1:Math.max(0,SY.pl.findIndex(p=>p.k===sel.pl));const e=u-2,F=SY.spot?{k:sel.pl,s:.5}:SY.pl[SY.fi],pr=F.k==='cytherea-prime',R1=c.R*(F.ring?.74:1),r0=F.s*L.b,zz=Math.exp(Math.log(R1/r0)*e),f=sm(0,.42,e),dim=1-sm(.62,.95,e),x=sm(.42,.68,e),oa=1-sm(0,.10,e);
  const o=system(ts,{z:zz,f,cx:mix(L.cx,c.x,e),cy:mix(L.cy,c.y,e),dim,prime:1-sm(.58,.78,e),under:oa>.01?auspexUnder(L,ts,oa):null},L);
  const p=SY.spot?{...o.f,r:F.s*L.b}:o.P[SY.fi],s=o.S(p.x,p.y),tp=t-clk.pri+1.4,rr=mix(p.r*zz,R1,sm(.55,1,e));if(x>0){if(pr)globe(s[0],s[1],rr,tp,x,e>.6);else bodyAt(F.k,s[0],s[1],rr,Math.max(0,tp),x)}
  if(oa>.01){const rv=e>0?99:t-clk.sys;(W<1000?phone:ausp)(o,ts,oa,L,rv);if(W>=1000)binary(t,oa)}
  veil(sm(.5,1,e))}

/* ===== lieux : où mène chaque clic ===== */
const NODE={'galaxie':{lv:0,n:'La galaxie',m:'Imperium de l’Humanité, M42',x:"L'Imperium, coupé en deux par la Cicatrix Maledictum. Les pointillés délimitent les cinq Segmenta, le voile violet l'Imperium Nihilus. Choisis un repère, ou descends vers Cythonis."}};
for(const q of[...SEG,...HALF])NODE[q.id]={lv:0,n:q.n,m:q.m,x:q.tx,stay:1,par:'galaxie'};
GM.forEach(m=>{if(m.id!=='cythonis')NODE[m.id]={lv:0,n:m.n,m:m.ty,x:m.tx,stay:1,par:'galaxie'}});
NODE.contrebande={lv:1,n:'Passages de contrebande',m:'Lents, non cartographiés, clandestins',x:PASSAGES,doc:'cythonis',par:'cythonis',place:1};
NODE.cythonis={lv:1,n:DOS.cythonis.n,m:DOS.cythonis.t,x:DOS.cythonis.x,doc:'cythonis',par:'galaxie'};
const meta=d=>[d.t,!d.p?'':/^Aucune/.test(d.p)?d.p.replace('Aucune','Aucune population'):d.p,d.c].filter(Boolean).join(' · ');
for(const y of Object.values(SYS)){const d=DOS[y.doc];NODE['sys-'+y.id]={lv:2,sys:y.id,n:y.nom,m:y.head.join(' · '),x:d?d.x:"Onze planètes, quatre lunes, une station orbitale, deux champs d'astéroïdes et deux seuils warp. Le moteur du sous-secteur, et le théâtre de la campagne.",doc:y.doc||'etoile',par:'cythonis'};
  for(const p of y.pl){const q=DOS[p.k],m=p.main&&d;NODE[p.k]={lv:3,sys:y.id,pl:p.k,n:p.n,m:q?meta(q):p.sta?'Station-relais · Seul endroit où louer encore un Navigateur':m?meta(d):p.ty,x:q?q.x:m?d.x:y.dead?d.x:"Pas encore de fiche dans le dossier. Ce monde est généré par la carte.",doc:q?p.k:m||y.dead?y.doc:null,par:'sys-'+y.id};
    for(const o of p.mo||[])NODE[o]={lv:3,sys:y.id,pl:p.k,body:o,n:DOS[o].n,m:meta(DOS[o]),x:DOS[o].x,doc:o,par:p.k}}}
/* lieux documentés sans vue propre : la fiche s'ouvre, la caméra va au monde qui les porte */
for(const[id,d]of Object.entries(DOS))if(!NODE[id]&&d.par&&!Object.values(SYS).some(y=>y.doc===id)){let a=d.par;while(a&&!NODE[a])a=DOS[a]&&DOS[a].par;const h=NODE[a||'sys-cytherea'];NODE[id]={...h,n:d.n,m:meta(d),x:d.x,doc:id,par:a||'sys-cytherea',place:1}}
for(const[id,par]of[['seuil-aquila','sys-cytherea'],['ceinture-kharvos','sys-cytherea'],['champ-tarn','tarn-voidus'],['seuil-ashkar','bastion-ashkar']])Object.assign(NODE[id]={},{lv:3,sys:'cytherea',pl:id,n:DOS[id].n,m:meta(DOS[id]),x:DOS[id].x,doc:id,par});
NODE.voidhold={lv:3,sys:'cytherea',pl:'cytherea-prime',body:'voidhold',n:DOS.voidhold.n,m:meta(DOS.voidhold),x:DOS.voidhold.x,doc:'voidhold',par:'cytherea-prime'};
NODE.escadre={lv:3,sys:'cytherea',pl:'cytherea-prime',body:'escadre',n:'Escadre de Picket Cytherea',m:'3 frégates Sword · 2 destroyers Cobra · 1 transport',x:"La flotte du système, basée à Voidhold. Deux frégates stationnent en rotation au Seuil de l'Aquila. Une fois par an, elle patrouille dans la Ceinture de Kharvos, la même semaine, avec la même trajectoire, et ne trouve jamais rien.",doc:'institutions',par:'cytherea-prime'};
/* batailles et événements : la caméra va au lieu, la fiche raconte */
for(const q of MOM)for(const[k,l]of[['bat',q.bat],['evt',q.evt]])for(const e of l){const h=NODE[e.lieu];if(!h){console.warn('campagne.js : lieu inconnu',e.lieu);continue}
  const gr=q.num+(k==='bat'?' · '+e.label:' · Le monde avance');NODE[k+'-'+e.id]={...h,n:e.titre,m:[gr,e.date||e.quand,DOS[e.lieu]?DOS[e.lieu].n:h.n].filter(Boolean).join(' · '),x:e.resume||e.texte||'',doc:h.doc,par:e.lieu,place:1,camp:q.id,k,e}}
NODE.etoile&&(NODE.etoile.n="L'étoile de Cytherea");
/* ===== boucle, voyage, fiche ===== */
/* la toile s'arrête sous le titre : la fiche, parfois très longue, n'a pas à être repeinte à chaque image */
const haut=()=>Math.ceil(Math.min(hero.getBoundingClientRect().height,topOf()+ttl.offsetHeight+70));
function size(){const r=hero.getBoundingClientRect();if(r.width<50)return;W=r.width;H=haut();D=Math.min(devicePixelRatio||1,light?1:2);cv.width=W*D;cv.height=H*D;cv.style.height=H+'px';seed()}
function paint(u,t){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.save();render(u,t);g.restore();const q=g.createLinearGradient(0,H-60,0,H);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(1,'#0A0C0E');g.fillStyle=q;g.fillRect(0,H-60,W,60)}
const now=()=>(performance.now()-t0)/1000,HOLD=[8,9,9],KEY=['gal','sec','sys','pri'];
let past=[],u=0,legs=[],mv=null,auto=true,focus='galaxie',last=0,slow=0,cnt=0;
function arrive(k,t){clk[KEY[k]]=t;if(k<3)delete place[KEY[k]];if(k===2)place={sec:place.sec}}
/* trajet : on remonte jusqu'au parent commun, puis on redescend */
function plan(id){const n=NODE[id];legs=[];mv=null;let v=u;if(sel.body&&(n.lv<3||n.pl!==sel.pl||n.sys!==sel.sys))legs.push({body:null});
  if(n.sys&&n.sys!==sel.sys){if(v>1){legs.push({to:1});v=1}legs.push({set:{sys:n.sys,pl:n.pl||SYS[n.sys].main}})}else if(n.pl&&n.pl!==sel.pl){if(v>2){legs.push({to:2});v=2}legs.push({set:{pl:n.pl}})}
  if(v!==n.lv)legs.push({to:n.lv});if(n.lv===3&&(n.body||null)!==sel.body)legs.push({body:n.body||null});if(n.pl)world(n.pl);if(n.body)world(n.body)}
function step(t){for(let i=0;i<6&&!mv&&!swap&&legs.length;i++){const l=legs.shift();
    if(l.set)Object.assign(sel,l.set);
    else if('body'in l){if(l.body===sel.body)continue;swap={from:sel.body||sel.pl,t};sel.body=l.body;clk.body=l.body?t+.5:0}
    else{const d=Math.abs(l.to-u)*(l.to>u?3.6:2.3);if(l.to>u){if(u<=2&&l.to>=2)clk.sys=t+3.6*(2-u);if(l.to===3)clk.pri=t+d}mv={from:u,to:l.to,t,d}}}
  if(mv){const e=sm(0,mv.d,t-mv.t);u=mv.from+(mv.to-mv.from)*e;if(e>=1){u=mv.to;mv=null;if(!legs.length||legs[0].to===undefined)arrive(u,t)}}
  else if(auto&&!legs.length&&!swap&&u<3&&t-clk[KEY[u]]>HOLD[u])show(['cythonis','sys-cytherea','cytherea-prime'][u])}
/* aller quelque part, ou seulement ouvrir la fiche d'un repère */
function show(id,user){const n=NODE[id];if(!n)return;if(user){auto=false;if(user!==2&&id!==focus)past.push(focus);if(past.length>60)past.shift()}focus=id;card();if(n.stay&&u===0){return}plan(n.stay?'galaxie':id);if(still){for(let i=0;i<20&&(legs.length||mv||swap);i++){mv=null;swap=null;const l=legs.shift();if(!l)break;if(l.set)Object.assign(sel,l.set);else if('body'in l){sel.body=l.body;clk.body=0}else u=l.to}for(const k of KEY)clk[k]=-20;clk.body=0;place={};go()}}
function card(){const n=NODE[focus],path=[];let a=focus;while(a){path.unshift(a);a=NODE[a].par}
  $('bc').replaceChildren(...path.flatMap((k,i)=>{const b=document.createElement(i<path.length-1?'button':'span');b.textContent=NODE[k].n;if(b.tagName==='BUTTON'){b.type='button';b.dataset.lieu=k}else b.setAttribute('aria-current','location');const s=document.createElement('i');s.textContent='›';s.ariaHidden=true;return i?[s,b]:[b]}));
  $('ct').textContent=n.n;$('cm').textContent=n.m||'';$('cx').textContent=n.x||'';const l=$('cl');l.hidden=!n.doc;if(n.doc){l.href='#/systeme/'+n.doc;l.dataset.go='/systeme/'+n.doc}
  photo(n);situation(n);majTemps();bk()}
/* illustration du dossier : pour un lieu, ou la vue rapprochée d'un monde */
const IMG=(()=>{const o={};(function w(l){(l||[]).forEach(e=>{const i=e.images||[],v=/Planète|Lune/.test(e.genre)?i[1]:i[0]||((e.enfants||[]).map(k=>k.images&&k.images[0]&&{...k.images[0],leg:k.nom}).find(Boolean));if(v)o[e.id]={src:v.src,w:v.w,h:v.h,n:v.leg||e.nom};w(e.enfants)})})(SYSTEME.corps);return o})();
function photo(n){const i=IMG[n.camp?n.e.lieu:focus],f=$('im');f.hidden=!i;if(!i){f.replaceChildren();return}const im=new Image();im.src=i.src;im.width=i.w;im.height=i.h;im.alt=i.n;const c=document.createElement('figcaption');c.textContent=i.n;f.replaceChildren(im,c)}
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const PROP=()=>E('span','cp-prop','Proposition'),nb=n=>n.toLocaleString('fr-BE').replace(/\s/g,' ');
function ligne(k,e){const b=E('button','cp-li '+k);b.type='button';b.dataset.lieu=k+'-'+e.id;const f=k==='bat'?FID(e.vainqueur):e.f;b.style.setProperty('--f',f?KF[f].c:k==='bat'?'#E8DEC8':'#F0A040');
  const d=E('span','cp-m',[k==='bat'?e.label:e.quand,DOS[e.lieu]?DOS[e.lieu].n:NODE[e.lieu]&&NODE[e.lieu].n,k==='bat'?e.date:null].filter(Boolean).join(' · ')),t=E('span','cp-t',e.titre);if(e.proposition)t.append(' ',PROP());b.append(t,d);
  if(k==='bat')b.append(E('span','cp-v',e.vainqueur==='Match nul'?'Match nul : '+e.camps.join(' et '):'Vainqueur : '+e.vainqueur));return b}
function bloc(t,intro,l,vide,seul){const s=E('section','cp-bl'+(seul?' seul':''));s.append(E('h4','',t));if(intro)s.append(E('p','cp-in',intro));l.length?s.append(...l):s.append(E('p','cp-vide',vide));return s}
const REL=()=>typeof CAMPAGNE!=='undefined'&&CAMPAGNE.releves||{},val=v=>v&&typeof v==='object'?v:{n:v};
function pertes(l){const o={};let ex=false;for(const b of l){const q=(REL()[b.id]||{}).pertes||{};for(const c of b.camps||[]){const f=FID(c);o[f]=o[f]||{n:0,vu:0,sur:0};o[f].sur++;if(q[f]!=null){const v=val(q[f]);o[f].n+=v.n;o[f].vu++;ex=ex||v.exemple}}}
  const s=E('section','cp-bl cp-pertes'),m=Math.max(1,...Object.values(o).map(v=>v.n));s.append(E('h4','','Relevé des pertes'));if(ex)s.append(E('p','cp-in','Chiffres d’exemple, à remplacer par les vrais.'));
  for(const[f,v]of Object.entries(o).sort((a,b)=>b[1].n-a[1].n)){const d=E('div','cp-pe');d.style.setProperty('--f',KF[f].c);d.style.setProperty('--l',v.n/m);d.append(E('span','cp-n',KF[f].N||KF[f].n),E('span','cp-q',v.vu?nb(v.n)+(v.vu<v.sur?' au moins':''):'Pas encore consigné'));const j=E('i');j.ariaHidden=true;d.append(j);s.append(d)}return s}
function bataille(e){const r=REL()[e.id]||{},w=E('div','cp-camps');for(const c of e.camps){const f=FID(c),k=E('section','cp-camp');k.style.setProperty('--f',KF[f].c);k.append(E('h4','',c),E('p','cp-r',e.vainqueur===c?'Vainqueur':e.vainqueur==='Match nul'?'Match nul':'Défaite'));
    const F=(r.forces||{})[f],P=(r.pertes||{})[f],dl=E('dl'),add=(a,b)=>dl.append(E('dt','',a),E('dd','',b));add('Forces en présence',F?[F.pts&&F.pts+' pts',...(F.liste||[])].filter(Boolean).join(', '):'Pas encore consigné');add('Pertes',P!=null?nb(val(P).n):'Pas encore consigné');k.append(dl);if(F&&F.exemple||P!=null&&val(P).exemple)k.append(E('p','cp-in','Exemple, à remplacer.'));w.append(k)}return w}
/* fiche sans acte choisi : garnisons, flottes, échanges */
function liste(l){const u=E('ul','fo-l');for(const q of l)u.append(E('li','',q));return u}
const nl=n=>n>=1e6?nb(Math.round(n/1e5)/10)+' M':nb(n);
function rang(id,nom,val,sous,l){const b=E('button','fo-b');b.type='button';b.dataset.lieu=id;b.append(E('span','',nom),E('span','',val));if(sous)b.append(E('small','',sous));if(l!=null){const i=E('i');i.style.setProperty('--l',l);b.append(i)}return b}
/* hologrammes : holo.js est chargé quand une fiche a quelque chose à projeter */
let HO=null;function holo(){return HO||(HO=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='holo.js';s.onload=()=>ok(window.CytHolo);s.onerror=()=>{HO=null;ko()};document.head.append(s)}))}
const VEHI=/^(char|blinde|rupture|chasseur|obusier|marcheur|semi|porteur|arpenteur)$/,TITAN=/^t(eclaireur|bataille|siege)$/;
let PRIS='';   // unité choisie, gardée tant qu'on reste sur la même fiche
function troupe(l){const w=E('div','ho'),L=E('div','ho-l'),V=E('div','ho-p'),D=E('div','ho-d'),val=q=>q.q==null?'Inconnu':nb(q.q);
  const choix=(q,b)=>{PRIS=focus+'|'+q.m+q.n;for(const c of L.querySelectorAll('button'))c.setAttribute('aria-pressed',String(c===b));const m=FO.modeles[q.m]||{},eq=E('ul');for(const e of m.eq||[])eq.append(E('li','',e));
    D.replaceChildren(E('h5','',q.n),E('p','ho-q',q.q==null?q.un:nb(q.q)+(q.un?' '+q.un:q.q>1?' en service':'')),...(q.noms?[E('p','ho-n',q.noms.map(n=>'«\u00a0'+n+'\u00a0»').join(', '))]:[]),E('p','',q.d),eq);holo().then(H=>{if(!V.isConnected)return;V.append(H.box);H.montre(q.m,q.n,m.t,q.noms&&q.noms.length<3?q.noms.map(n=>'«\u00a0'+n+'\u00a0»').join(', '):m.n!==q.n?m.n:'')}).catch(()=>w.classList.add('sans'))};
  const TI=['Troupes et défenses','Véhicules','Titans','Vaisseaux','Vaisseaux civils'],gr=q=>q.civ?4:GAB[q.m]?3:TITAN.test(q.m)?2:VEHI.test(q.m)?1:0;let titre=null,B=[];for(const q of[...l].sort((a,b)=>gr(a)-gr(b))){const t=TI[gr(q)];if(t!==titre){titre=t;L.append(E('h4','',t))}const b=E('button','ho-b');b.type='button';b.append(E('span','',q.n),E('span','',val(q)));b.addEventListener('click',()=>choix(q,b));B.push([q,b]);L.append(b)}
  w.append(L,V,D);const d=B.find(([q])=>PRIS===focus+'|'+q.m+q.n)||B[0];if(d)queueMicrotask(()=>choix(...d));return w}
/* ce qu'un système envoie et reçoit */
function echanges(k){const li=(f,x)=>{const e=E('li','ex');e.style.setProperty('--f',f.c);e.append(E('b','',f.n),E('span','',x));return e},nom=q=>NS[q].replace('Vharn ',''),un=(t,F)=>{const s=E('section','cp-bl'),u=E('ul','fo-l');s.append(E('h4','',t));for(const f of FO.flux){const v=F(f);if(v.length)u.append(li(f,v.map(nom).join(', ')))}s.append(u.childNodes.length?u:E('p','cp-vide','Rien de régulier.'));return s};
  return[un('Envoie',f=>f.l.filter(q=>q[0]===k).map(q=>q[1])),un('Reçoit',f=>f.l.filter(q=>q[1]===k).map(q=>q[0]))]}
function etatForces(n){const id=n.k?null:focus,L=FO.lieux,bl=(t,intro,...e)=>{const s=E('section','cp-bl');s.append(E('h4','',t));if(intro)s.append(E('p','cp-in',intro));s.append(...e);return s},cols=(...e)=>{const w=E('div','cp-cols');w.append(...e);return w};
  const compte=f=>{const p=E('p','fo-c');if(f.c)p.append(E('b','','~'+nl(f.c)),' militaires et administratifs au recensement');return p};
  if(id==='sys-cytherea'){const g=Object.entries(L).filter(([k,f])=>f.u&&!/^w-/.test(k)),som=f=>f.u.reduce((a,u)=>a+((/macro|artillerie|augure|servitor|automate/.test(u.m)||VEHI.test(u.m)||TITAN.test(u.m))?0:u.q||0),0),R=g.map(([k,f])=>[k,som(f),f]).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]),m=R[0][1],fl=['voidhold','seuil-aquila','seuil-ashkar','bastion-ashkar','solferrum','masalis','vulkanis-rho'];
    return[cols(bl('Garnisons','Combattants en service. Le recensement compte environ 265 millions de militaires et d’administratifs.',...R.map(([k,q,f])=>rang(k,DOS[k].n,nl(q),f.u.map(u=>u.n).slice(0,3).join(', '),q/m))),
      bl('Vaisseaux','L’Escadre de Picket compte six vaisseaux, répartis entre Voidhold et les deux seuils. Les moniteurs et les patrouilleurs n’ont pas de moteur Warp : ils ne quittent jamais le système.',...fl.map(k=>rang(k,DOS[k].n,nb(nbv(L[k].fl)+nbv(L[k].fl,1)),L[k].fl.map(q=>nb(q.q)+' × '+q.n+(q.civ?' (civil)':'')).join(', '))))),cols(...echanges('cytherea'))]}
  if(id==='cythonis')return[cols(bl('Les échanges','Tout passe par Anselm’s Reach.',(()=>{const u=E('ul','fo-l');for(const f of FO.flux){const e=E('li','ex');e.style.setProperty('--f',f.c);e.append(E('b','',f.n),E('span','',f.d));u.append(e)}return u})()),
    bl('Ce que la guerre change ailleurs','Ce qui arrive à Cytherea touche tous les autres.',...Object.entries(FO.systemes).filter(([,f])=>f.st).map(([k,f])=>{const b=rang(k,NODE[k].n.replace(/^Système /,''),f.st,f.dep[0]);b.children[1].className='fo-e '+f.etat;return b})))];
  const k=n.lv===2?id:FO.systemes['sys-'+n.sys]&&FO.systemes['sys-'+n.sys].m===id?'sys-'+n.sys:null,s=k&&FO.systemes[k],f=id==='escadre'?{fl:['voidhold','seuil-aquila','seuil-ashkar'].flatMap(q=>L[q].fl.filter(v=>/^(fregate|destroyer|transport)$/.test(v.m)).map(v=>({...v,d:(q==='voidhold'?'Basé à Voidhold. ':q==='seuil-aquila'?'Au Seuil de l’Aquila. ':'Au Seuil Ashkar. ')+v.d})))}:L[s?s.m:id],o=[];
  if(s){o.push(cols(bl('Son lien avec Cytherea','',liste(s.dep)),...(s.im?[bl('Ce que la guerre y change','',liste(s.im))]:[])))}
  if(f){if(f.c)o.push(compte(f));const l=[...f.u||[],...f.fl||[]];if(l.length)o.push(troupe(l));if(f.t)o.push(liste(f.t))}else if(s&&s.t)o.push(liste(s.t));
  if(s&&s.m)o.push(cols(...echanges(k.slice(4))));return o}
function situation(n){const z=$('si'),fi=$('fi');fi.classList.toggle('large',!!CAMP);if(!CAMP){const q=etatForces(n);z.replaceChildren(...q);fi.classList.toggle('large',q.length>0);return}const id=focus,o=[];
  if(n.k==='bat'){o.push(bataille(n.e))}
  else if(n.k==='evt'){if(n.e.proposition){const p=E('p','cp-in');p.append(PROP(),' Texte à valider avant la mise en ligne.');o.push(p)}if(n.e.bilan)o.push(E('p','cp-bilan',n.e.bilan))}
  else{const c=id in CAMP.ctl?CAMP.ctl[id]:n.lv===3&&n.sys==='cytherea'&&!n.place?{f:['imperium']}:undefined;if(c!==undefined&&!PORTE[id]){const p=E('p','cp-ctl');p.style.setProperty('--f',ccol(c));p.append(E('b','','Contrôle '),ctxt(c));o.push(p)}
    const b=CAMP.bat.filter(e=>anc(e.lieu).includes(id)),v=CAMP.evt.filter(e=>anc(e.lieu).includes(id)),tout=n.lv<3,w=E('div','cp-cols');
    if(tout||v.length)w.append(bloc('Le monde avance',tout?'Ce qui arrive sans les joueurs.':'',v.map(e=>ligne('evt',e)),'Rien n’est encore rapporté.',!b.length));
    if(tout||b.length){const s=bloc('Les batailles',tout?'Ce que les joueurs ont changé.':'',b.map(e=>ligne('bat',e)),'Aucune bataille n’a encore été livrée.');w.append(s);if(b.length)s.append(pertes(b))}
    if(w.childNodes.length)o.push(w)}
  z.replaceChildren(...o)}
/* barre du temps : le dossier, puis chaque moment ouvert de la campagne */
function temps(){const z=$('tp');z.replaceChildren();z.hidden=!MOM.length;if(!MOM.length)return;const mk=(id,a,b,clos)=>{const q=E('button',clos?'clos':'');q.type='button';q.dataset.moment=id;q.append(E('span','',a),E('b','',clos?'Scellé':b));if(clos)q.disabled=true;q.setAttribute('aria-pressed','false');return q};
  z.append(mk('','La carte','Le dossier'),...MOM.map(m=>mk(m.id,m.num,m.titre,m.clos)));
}
let COK='';
function majTemps(){for(const b of $('tp').children)b.setAttribute('aria-pressed',String((CAMP?CAMP.id:'')===b.dataset.moment));const c=CAMP?[['ctl','Contrôle'],['bat','Batailles'],['evt','Le monde']]:!NODE[focus].lv?[]:NODE[focus].lv<2?[['dep','Échanges']]:[['gar','Garnisons'],['flo','Vaisseaux']],k=c.map(q=>q[0]).join();
  if(k!==COK){COK=k;$('co').replaceChildren(...c.map(([k,t])=>{const b=E('button','',t);b.type='button';b.dataset.couche=k;return b}))}$('co').hidden=!c.length;for(const b of $('co').children)b.setAttribute('aria-pressed',String(!!(CAMP?COUCHE:FC)[b.dataset.couche]))}
function moment(id){const m=MOM.find(q=>q.id===id&&!q.clos)||null;if(m!==CAMP){CAMP=m;CA=still||!m?1:0;delete place.syc;delete place.sec}auto=false;
  const n=NODE[focus];if(CAMP&&(u<2||legs.length||n.lv<2||n.sys!=='cytherea'&&!n.camp))show('sys-cytherea',1);else if(n.camp&&(!CAMP||n.camp!==CAMP.id))show(n.par,1);else{card();go()}}
/* trajet entre deux systèmes : seulement les durées écrites dans le dossier */
const DUR=[[['solace','anselm','cytherea'],4,7,'Voie Aquilarum'],[['cytherea','anselm','draev'],3,6,'Voie Ferrique'],[['hesper','anselm','cytherea'],5,9,'Voie Messis'],[['anselm','tessine'],2,4,'Passe de Tessine']],NS={solace:'Vharn Solace',cytherea:'Cytherea',draev:'Draev Kolt',hesper:'Hesper',anselm:"Anselm's Reach",tessine:'Vorn Tessine',kelmoradh:'Kelmoradh'};
function trajet(){const a=$('ta').value,b=$('tb').value,z=$('tr');VOIE=null;if(!a||!b||a===b){z.textContent=a&&a===b?'Choisis deux systèmes différents.':'';if(still)go();return}
  if(a==='kelmoradh'||b==='kelmoradh'){z.textContent='Voie Kelmoradh : interdit de navigation. Deux expéditions envoyées, aucune revenue.';if(still)go();return}
  const ch=a==='anselm'||b==='anselm'?[a,b]:[a,'anselm',b],legs=ch.slice(1).map((q,i)=>[ch[i],q]),inc=(R,l)=>{const i=R.indexOf(l[0]),j=R.indexOf(l[1]);return i>=0&&j>=0&&Math.abs(i-j)===1},whole=DUR.find(d=>d[0].length===ch.length&&(d[0].join()===ch.join()||d[0].join()===[...ch].reverse().join()));let tx;
  if(whole)tx=`${whole[3]} : ${whole[1]} à ${whole[2]} semaines${whole[3]==='Voie Messis'?', instable, retards fréquents':''}.`;
  else{const v=legs.map(l=>DUR.filter(d=>inc(d[0],l)).sort((p,q)=>p[2]-q[2])[0]),t=v.reduce((p,q)=>p+q[2],0);tx=`${t} semaines au plus, par ${v.map(q=>'la '+q[3]).filter((q,i,l)=>l.indexOf(q)===i).join(' puis ')}. Le dossier ne donne que la durée des voies entières.`}
  const cb=['solace','hesper','tessine','cytherea','draev'],p=RT.some(q=>q[4]===4&&(q[0]===a&&q[1]===b||q[0]===b&&q[1]===a));
  z.textContent=tx+(p&&cb.includes(a)?' Un passage de contrebande évite Anselm’s Reach : plus long, jamais garanti.':'');auto=false;VOIE={legs,t:still?-20:Math.max(now(),0)};if(u!==1||legs2())show('cythonis',1);else go();const y=hero.getBoundingClientRect().top;if(y<-150)window.scrollTo({top:0,behavior:'instant'})}
const legs2=()=>legs.length||mv;
/* retour : l'étape d'avant, ou l'échelon du dessus si l'on n'a encore rien cliqué */
const prev=()=>past.length?past[past.length-1]:NODE[focus].par;
function back(){const p=prev();if(!p)return;past.pop();show(p,2)}
function bk(){const b=$('bk'),p=prev();b.hidden=!p;if(p){$('bkn').textContent=NODE[p].n;b.setAttribute('aria-label','Retour : '+NODE[p].n)}const h=hero.getBoundingClientRect(),r=b.getBoundingClientRect();BACK=p?{x:r.left-h.left-6,y:r.top-h.top-4,w:r.width+12,h:r.height+8}:null}
function loop(n){raf=0;if(still||!seen||document.hidden||!hero.offsetWidth)return;
  if(!light||n-last>32){const t=now(),dt=Math.min(.05,(n-last)/1000||0);if(CAMP&&CA<1)CA=Math.min(1,CA+dt*.9);for(const k in TURN){const o=TURN[k];if(o.v&&!(TIR&&TIR.id===k)){o.a+=o.v*dt;o.v*=Math.pow(.12,dt);if(Math.abs(o.v)<.01)o.v=0}}step(t);bakeStep();paint(u,t);
    /* mode allégé : jugé sur la cadence réellement affichée, sur toute vue, pas seulement sur les premières images */
    const ec=n-last;if(!light&&!job&&ec<200){slow+=ec;if(++cnt===70){if(slow/70>25){light=true;size()}slow=cnt=0}}last=n}raf=requestAnimationFrame(loop)}
function go(){if(raf)cancelAnimationFrame(raf);raf=0;if(!hero.offsetWidth)return;if(still)bakeStep(1);if(still)paint(u,20);else raf=requestAnimationFrame(loop)}
/* première visite : le voyage complet. Ensuite, on arrive directement sur le système */
let pret=false,attente=null;const quand=f=>{if(pret)f();else attente=f};   // demandes arrivées avant la fin du chargement
const VU='cyt-carte-vue';let vu=false;try{vu=localStorage.getItem(VU)==='1'}catch(e){}
function debut(){if(!vu&&!still){start();try{localStorage.setItem(VU,'1')}catch(e){}return}start();u=2;auto=false;focus='sys-cytherea';for(const k of KEY)clk[k]=still?-20:0;card();go()}
function start(){VOIE=null;sel={sys:'cytherea',pl:'cytherea-prime',body:null};u=0;legs=[];mv=null;swap=null;auto=true;past=[];t0=performance.now();place={};for(const k of KEY)clk[k]=still?-20:0;clk.body=0;focus='galaxie';card();size();go()}
/* clic sur la carte : on va au lieu ; si on y est déjà, on montre dans la fiche ce qu'on vient de toucher */
function vise(h){if(h.startsWith('flux-')){ISO=ISO===h?null:h;if(still)go();return}const i=h.indexOf('@'),id=i<0?h:h.slice(0,i),un=i<0?'':h.slice(i+1);if(un)PRIS=id+'|'+un;if(id!==focus)return show(id,1);if(un)card();const f=(un&&$('si').querySelector('.ho'))||$('fi');requestAnimationFrame(()=>{const b=f.getBoundingClientRect(),bar=document.querySelector('header.bar'),t=(bar?bar.offsetHeight:0)+16;if(b.top<t||b.top+Math.min(b.height,520)>innerHeight)window.scrollTo({top:Math.max(0,scrollY+b.top-t),behavior:still?'instant':'smooth'})})}
/* clic et survol sur la carte */
/* deux repères qui se chevauchent : c'est le plus proche du doigt qui répond, pas le plus petit */
const at=e=>{const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const h of HIT)if(x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1){const cx=x-(h.x0+h.x1)/2,cy=y-(h.y0+h.y1)/2,k=(h.z?1e7:0)+(h.z?cx*cx+cy*cy:(h.x1-h.x0)*(h.y1-h.y0));if(!b||k<b.k)b={id:h.id,k}}return b&&b.id};
const free=e=>!e.target.closest('button,a,summary,select,label,.carte-fiche');
hero.addEventListener('pointermove',e=>{const h=free(e)&&e.pointerType!=='touch'?at(e):null;if(!TIR&&h!==HOV){HOV=h;hero.style.cursor=h?'pointer':'';if(still)go()}});hero.addEventListener('pointerleave',()=>{HOV=null;hero.style.cursor=''});
hero.addEventListener('click',e=>{const b=e.target.closest('[data-lieu]');if(b){show(b.dataset.lieu,1);const y=hero.getBoundingClientRect().top;if(y<-150)window.scrollTo({top:0,behavior:'instant'});return}if(!free(e)||GLISSE)return;const h=at(e);if(h)vise(h)});
$('re').addEventListener('click',()=>{CAMP=null;start();window.scrollTo({top:0,behavior:'instant'})});
$('tp').addEventListener('click',e=>{const b=e.target.closest('[data-moment]');if(b)moment(b.dataset.moment)});
$('co').addEventListener('click',e=>{const b=e.target.closest('[data-couche]');if(!b)return;(CAMP?COUCHE:FC)[b.dataset.couche]^=1;place={};card();go()});
for(const k of['ta','tb']){$(k).append(new Option(k==='ta'?'Départ':'Arrivée',''),...Object.entries(NS).map(([v,t])=>new Option(t,v)));$(k).addEventListener('change',trajet)}
/* tourner un monde à la main : horizontal seulement, le défilement vertical reste à la page */
let TIR=null,GLISSE=false;const tourne=()=>{const id=sel.body||sel.pl;return u>=3&&!swap&&!OBJ[id]&&(BODY[id]||{}).kind!=='station'?id:null};
hero.addEventListener('pointerdown',e=>{GLISSE=false;const id=e.button===0&&free(e)&&tourne();if(!id)return;const h=hero.getBoundingClientRect(),c=rest(),x=e.clientX-h.left-c.x,y=e.clientY-h.top-c.y;if(Math.hypot(x,y)>c.R*1.15)return;TURN[id]=TURN[id]||{a:0,v:0};TURN[id].v=0;TIR={id,x:e.clientX,x0:e.clientX,R:c.R,p:e.pointerId,t:e.timeStamp};auto=false});
hero.addEventListener('pointermove',e=>{if(!TIR||e.pointerId!==TIR.p)return;if(!GLISSE){if(Math.abs(e.clientX-TIR.x0)<6)return;GLISSE=true;try{hero.setPointerCapture(e.pointerId)}catch(_){}hero.style.cursor='grabbing'}const d=-(e.clientX-TIR.x)/TIR.R,o=TURN[TIR.id],dt=Math.max(8,e.timeStamp-TIR.t);o.a+=d;o.v=o.v*.6+d/dt*1000*.4;TIR.x=e.clientX;TIR.t=e.timeStamp;if(still)go()});
for(const k of['pointerup','pointercancel'])hero.addEventListener(k,e=>{if(!TIR||e.pointerId!==TIR.p)return;if(still||e.timeStamp-TIR.t>90)TURN[TIR.id].v=0;TIR=null;hero.style.cursor='';if(GLISSE)setTimeout(()=>GLISSE=false,60)});
hero.addEventListener('mousedown',e=>{if(TIR)e.preventDefault()});hero.addEventListener('dragstart',e=>e.preventDefault());$('bk').addEventListener('click',back);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&seen&&hero.offsetWidth&&prev()&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)){e.preventDefault();back()}});
const mq=matchMedia('(prefers-reduced-motion: reduce)');still=mq.matches;mq.addEventListener('change',e=>{still=e.matches;start()});
const ro=new ResizeObserver(()=>{const r=hero.getBoundingClientRect();if(r.width<50)return;if(Math.abs(r.width-W)>1||Math.abs(haut()-H)>1){size();go()}});ro.observe(hero);
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)go()});io.observe(cv);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
Promise.all([image(TEX.prime),image(TEX.spr),image(TEX.rift),image(TEX.gal),Promise.all(['16px "Share Tech Mono"','16px Marcellus'].map(f=>document.fonts.load(f))).catch(()=>0)]).then(([a,b,c,d])=>{spr=b;rift=c;galim=d;try{initGL(a)}catch(e){console.error(e)}temps();debut();pret=true;const f=attente;attente=null;if(f)f()});
/* appelé par « Voir sur la carte » dans les fiches */
const SYSDOC={};for(const y of Object.values(SYS))if(y.doc)SYSDOC[y.doc]='sys-'+y.id;
return{voir:id=>quand(()=>show(SYSDOC[id]||(NODE[id]?id:'sys-cytherea'),1)),guerre:id=>quand(()=>{const m=MOM.filter(q=>!q.clos).pop();if(!m){show('sys-cytherea',1);return}moment(m.id);if(id&&NODE[id])show(id,1)}),
  test:{trame:(uu,t)=>paint(uu,t),show,back,moment,fo:FC,turn:TURN,mom:MOM,hits:()=>HIT,state:()=>({u,focus,sel,legs:legs.length}),nodes:NODE,paint:(id,uu,t)=>{cancelAnimationFrame(raf);raf=0;seen=false;const n=NODE[id];focus=id;card();sel={sys:n.sys||'cytherea',pl:n.pl||SYS[n.sys||'cytherea'].main,body:n.body||null};place={};CA=1;for(const k of KEY)clk[k]=0;clk.body=0;swap=null;size();world(sel.body||sel.pl);bakeStep(1);paint(uu,t)}}};
}
return{mount:h=>C||(C=monter(h)),voir:id=>C&&C.voir(id),guerre:id=>C&&C.guerre(id),get test(){return C&&C.test}};
})();
