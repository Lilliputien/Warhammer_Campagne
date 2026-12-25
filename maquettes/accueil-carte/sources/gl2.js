/* ===== autres mondes : texture tirée du dossier, ou surface générée ===== */
const FSG=`precision highp float;varying vec2 v;uniform sampler2D T;uniform float mode,rot,px,emis,seed;uniform vec3 atm,cA,cB,cC;uniform vec4 k;
const vec3 L=vec3(-.80,.50,.30);
vec3 obj(vec3 n){float c=cos(.24),s=sin(.24);n=vec3(c*n.x+s*n.y,-s*n.x+c*n.y,n.z);float a=cos(rot),b=sin(rot);return vec3(a*n.x-b*n.z,n.y,b*n.x+a*n.z);}
vec3 tx(vec3 q){return texture2D(T,vec2(atan(q.x,q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.14159265)).rgb;}
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){float r=length(v);if(r>1.22)discard;vec3 l=normalize(L);float side=dot(v/max(r,.001),l.xy);
 float halo=exp(-max(r-1.,0.)*24.)*smoothstep(-.35,.85,side)*max(atm.r,max(atm.g,atm.b));vec3 hc=atm;
 if(r>1.){gl_FragColor=vec4(hc*halo*.6,halo*.6)*smoothstep(1.22,1.1,r);return;}
 float z=sqrt(max(1.-r*r,0.));vec3 n=vec3(v,z),q=obj(n);float nl=dot(n,l),sea=0.,cl=0.,li=0.;vec3 a,em=vec3(0.);
 if(mode<.5){vec3 t=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.3:.3,(i==0||i==2)?-.3:.3)*px,w=v+o;t+=tx(obj(vec3(w,sqrt(1.-min(dot(w,w),.999)))));}t*=.25;
  vec2 w=v+normalize(l.xy)*.012;float b=dot(t,vec3(.333)),b2=dot(w,w)<1.?dot(tx(obj(vec3(w,sqrt(1.-dot(w,w))))),vec3(.333)):b;nl+=(b-b2)*1.4;a=t*t*2.1+t*.25;
  em=emis>=0.?t*emis*smoothstep(.10,.42,t.r-max(t.g,t.b)*1.2)*3.:t*(-emis)*smoothstep(.42,.75,b)*2.4;}
 else{float f=fb(q*2.3+seed),g=fb(q*6.5+seed*2.1);
  if(k.w>.5){float y=q.y*8.+fb(vec3(q.x*2.2,q.y*7.,q.z*2.2)+seed)*2.4;f=.5+.5*sin(y*2.1);a=mix(cA,cB,f)*(.72+.6*g);}
  else{nl+=(g-fb(obj(normalize(n+l*.035))*6.5+seed*2.1))*2.2;a=mix(cB,cA,smoothstep(.32,.66,f*.65+g*.35))*(.6+.8*g);sea=k.x>0.?1.-smoothstep(k.x-.012,k.x+.012,f):0.;a=mix(a,cC,sea);
   cl=smoothstep(.50,.74,fb(vec3(q.x*2.6,q.y*4.4,q.z*2.6)+seed*3.))*k.y;li=k.z*(1.-sea)*(smoothstep(.50,.70,fb(q*5.2-seed))*(.10+.9*pow(ns(q*95.),3.)*pow(ns(q*41.+3.),1.5)*3.)+smoothstep(.028,.0,abs(fb(q*3.1+seed*4.)-.5))*.35*ns(q*60.));
   em=emis*vec3(1.,.36,.10)*smoothstep(.035,.0,abs(g-.47))*1.6;}}
 float day=smoothstep(-.10,1.,nl);vec3 c=a*day*2.3+em*(1.-.6*day);
 float sp=max(dot(n,normalize(l+vec3(0.,0.,1.))),0.);c+=vec3(1.,.93,.82)*pow(sp,40.)*.5*sea*(1.-cl);
 c=mix(c,vec3(.80,.77,.72)*day*1.25,cl*.85);c+=vec3(1.,.67,.32)*li*(1.-smoothstep(.0,.45,day))*1.25*(1.-cl*.7);
 float f=pow(1.-z,3.);c+=hc*f*smoothstep(-.3,.9,nl)*.95;c+=vec3(.12,.12,.13)*f*.3;
 c=1.-exp(-c*1.35);float A=smoothstep(1.,1.-px*1.6,r);gl_FragColor=vec4(mix(hc*halo*.6,c,A),mix(halo*.6,1.,A));}`;
/* surfaces générées : terre haute, terre basse, mer, [niveau de mer, nuages, lumières, bandes], atmosphère, lave */
const KIND={capitale:[[.50,.44,.35],[.27,.25,.22],[.05,.08,.10],[.40,.45,1,0],[.95,.80,.60],0],forge:[[.42,.20,.11],[.14,.09,.08],[0,0,0],[0,.38,1,0],[1,.52,.28],.35],agricole:[[.50,.45,.20],[.24,.33,.14],[.05,.11,.15],[.38,.55,.12,0],[.75,.85,.70],0],
 tempere:[[.27,.36,.18],[.46,.41,.28],[.04,.12,.20],[.50,.62,.4,0],[.55,.75,1],0],roche:[[.40,.35,.30],[.17,.15,.14],[0,0,0],[0,0,0,0],[.25,.23,.20],0],poussiere:[[.60,.41,.25],[.36,.22,.13],[0,0,0],[0,.18,0,0],[.75,.52,.32],0],
 glace:[[.72,.82,.90],[.36,.50,.62],[0,0,0],[0,.2,0,0],[.55,.75,.95],0],gazeuse:[[.70,.55,.38],[.40,.28,.20],[0,0,0],[0,0,0,1],[.85,.68,.48],0],gazeuse2:[[.42,.56,.55],[.20,.31,.35],[0,0,0],[0,0,0,1],[.50,.75,.78],0],mort:[[.24,.24,.26],[.09,.09,.10],[0,0,0],[0,0,0,0],[.12,.12,.14],0],lave:[[.20,.11,.08],[.06,.05,.05],[0,0,0],[0,0,0,0],[.9,.35,.15],1]};
/* mondes du dossier : atmosphère, lumière propre */
const TXB={'kharvos':[[.55,.25,.12],1.2],'solferrum':[[.95,.45,.30],.12],'masalis':[[.72,.85,.68],0],'vulkanis-rho':[[.85,.55,.38],.7],'occludus-rha':[[.62,.70,.82],0],'ossiana':[[.60,.80,.98],0],'naogeth':[[.30,.33,.38],0],'bastion-ashkar':[[.62,.55,.44],0],'tarn-voidus':[[.45,.55,1],0],'frostmark-carcer':[[.65,.82,1],0],'cytherea-minor':[[.18,.20,.22],-1.2],'cendre-basse':[[.9,.28,.14],1.5],'lacrima':[[.22,.24,.26],0],'echos-shard':[[.20,.20,.22],0]};
const WT={},WL={};
function world(id){if(WT[id]||WL[id]||!TXB[id])return;WL[id]=1;const s=document.createElement('script');s.src='w-'+id+'.js';s.onload=()=>image(window.WTEX[id]).then(im=>{if(!GL)return;const x=GL.x,t=x.createTexture();x.bindTexture(x.TEXTURE_2D,t);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,im);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.REPEAT);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE);x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR);x.bindTexture(x.TEXTURE_2D,GL.tP);WT[id]=t;delete SPC[id];if(still)go()});s.onerror=()=>{WL[id]=0};document.head.appendChild(s)}
/* dessine un monde dans glc ; renvoie faux s'il n'est pas prêt */
function drawWorld(id,s,ph){if(!GL)return false;const x=GL.x,b=BODY[id]||{},sta=b.kind==='station';if(!sta&&!b.kind&&!WT[id]){world(id);return false}
  if(glc.width!==s)glc.width=glc.height=s;x.viewport(0,0,s,s);x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT);
  if(sta){meshOn();drawMesh(GL.voidh,mul(rX(.42),rY(ph*1.2+.5)),[0,.02,0],3.9,0,1);return true}
  const u=GL.gu;x.disable(x.DEPTH_TEST);x.useProgram(GL.G);x.bindBuffer(x.ARRAY_BUFFER,GL.quad.b);x.enableVertexAttribArray(GL.ga);x.vertexAttribPointer(GL.ga,2,x.FLOAT,false,0,0);
  const k=KIND[b.kind];x.uniform1f(u.mode,k?1:0);x.uniform1f(u.rot,-ph);x.uniform1f(u.px,2*M/s);x.uniform1f(u.seed,b.seed||0);x.uniform3fv(u.atm,k?k[4]:TXB[id][0]);x.uniform1f(u.emis,k?k[5]:TXB[id][1]);
  if(k){x.uniform3fv(u.cA,k[0]);x.uniform3fv(u.cB,k[1]);x.uniform3fv(u.cC,k[2]);x.uniform4fv(u.k,k[3])}else x.bindTexture(x.TEXTURE_2D,WT[id]);
  x.drawArrays(x.TRIANGLES,0,6);x.bindTexture(x.TEXTURE_2D,GL.tP);return true}
/* vignettes des mondes sans portrait dans la planche */
const SPC={};function thumb(id){if(SPC[id])return SPC[id];const s=420;if(!drawWorld(id,s,BODY[id]&&BODY[id].kind==='station'?.4:-.2))return null;const c=document.createElement('canvas'),q=s/M,st=BODY[id]&&BODY[id].kind==='station',w=st?s:q;c.width=c.height=200;c.getContext('2d').drawImage(glc,(s-w)/2,(s-w)/2,w,w,0,0,200,200);return SPC[id]=c}
