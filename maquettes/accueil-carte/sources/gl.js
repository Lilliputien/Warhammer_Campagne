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
const spin=t=>-.42+t*.05,beat=t=>.55+.45*Math.pow(.5+.5*Math.sin(t*TAU/6),2);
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
  if(orbiters){drawMesh(GL.voidh,mul(mul(rZ(.10),rX(.38)),rY(2.75+t*.02)),voidAt(t),1.22,0);for(let i=0;i<3;i++){const a=shipAt(t,i),b=shipAt(t+.5,i);drawMesh(mesh(...FR),mul(rZ(Math.atan2(b[1]-a[1],b[0]-a[0])),rX(.4)),a,.20,0)}}
  g.globalAlpha=al;g.drawImage(glc,cx-R*M,cy-R*M,R*2*M,R*2*M);g.globalAlpha=1}
