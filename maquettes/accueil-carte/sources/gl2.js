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
  if(WT[id]||WL[id]||!TXB[id])return;WL[id]=1;const up=()=>image(window.WTEX[id]).then(im=>{const x=GL.x,t=x.createTexture();x.bindTexture(x.TEXTURE_2D,t);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,im);wrap(x);x.bindTexture(x.TEXTURE_2D,GL.tP);WT[id]=t;keep(id);delete SPC[id];if(still)go()});
  if(window.WTEX&&window.WTEX[id]){up();return}const s=document.createElement('script');s.src='w-'+id+'.js';s.onload=up;s.onerror=()=>{WL[id]=0};document.head.appendChild(s)}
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
  if(sta){if(!GL.hub){const d=meshHub(),f=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,f);x.bufferData(x.ARRAY_BUFFER,d,x.STATIC_DRAW);GL.hub={b:f,n:d.length/9}}meshOn();drawMesh(GL.hub,mul(rX(.46),rY(ph*1.2+.5)),[0,-.02,0],3.5,0,1);return true}
  const u=GL.gu;x.disable(x.DEPTH_TEST);x.useProgram(GL.G);x.bindBuffer(x.ARRAY_BUFFER,GL.quad.b);x.enableVertexAttribArray(GL.ga);x.vertexAttribPointer(GL.ga,2,x.FLOAT,false,0,0);
  const K=KIND[b.kind],X=TXB[id];x.uniform1i(u.T,0);x.uniform1i(u.E,1);x.uniform1f(u.mode,K?1:0);x.uniform1f(u.rot,-ph);x.uniform1f(u.px,2*M/s);x.uniform3fv(u.atm,K?K[4]:X[0]);x.uniform1f(u.emis,K?K[5]:X[1]);x.uniform1f(u.mic,K?(K[3][3]?0:.07):X[2]);
  if(K){const q=B.hi||B.lo;x.activeTexture(x.TEXTURE1);x.bindTexture(x.TEXTURE_2D,q.e);x.activeTexture(x.TEXTURE0);x.bindTexture(x.TEXTURE_2D,q.a)}else x.bindTexture(x.TEXTURE_2D,WT[id]);
  x.uniform4fv(u.st,bare?new Float32Array(16):sitesOf(id));x.drawArrays(x.TRIANGLES,0,6);x.bindTexture(x.TEXTURE_2D,GL.tP);if(!bare)structures(id,ph,t);return true}
/* vignettes des mondes sans portrait dans la planche */
const SPC={};function thumb(id){if(SPC[id])return SPC[id];const s=420;if(!drawWorld(id,s,BODY[id]&&BODY[id].kind==='station'?.4:-.2,1))return null;const c=document.createElement('canvas'),q=s/M,st=BODY[id]&&BODY[id].kind==='station',w=st?s:q;c.width=c.height=200;c.getContext('2d').drawImage(glc,(s-w)/2,(s-w)/2,w,w,0,0,200,200);return SPC[id]=c}
