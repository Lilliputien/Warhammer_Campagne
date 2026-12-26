/* ============================================================
   CYTHEREA — HOLOGRAMMES D'UNITÉS (voir carte.js, fiche des forces)
   Chaque unité est un petit modèle 3D dans holo/<id>.json : sommets, normales
   et triangles en base64. Dessins originaux, faits pour la campagne.
   Les vaisseaux déjà modélisés par la carte sont fournis par carte.js (sources).
   Chargé seulement quand une fiche montre des unités. Sans WebGL : la fiche
   reste lisible, sans image. Mouvement réduit : modèle fixe, qu'on peut tourner.
   ============================================================ */
window.CytHolo=(()=>{'use strict';
const HV=`attribute vec3 p,n;uniform mat3 B;uniform float asp,t,gl;uniform vec2 fit;varying vec3 vn,vp;varying float vy;
float hs(float x){return fract(sin(x*91.7)*43758.5);}
void main(){vec3 q=B*p;float b=floor((p.y+1.)*14.),s=step(1.-gl*.16,hs(b+floor(t*9.)*3.1))*(hs(b*7.+floor(t*17.))-.5);q.x+=s*.22*gl;float w=1./(1.-q.z*.17);vn=B*n;vp=q;vy=p.y;gl_Position=vec4(q.x*w*fit.x/asp,q.y*w*fit.x+fit.y,-q.z*.3,1.);}`;
const HF=`precision highp float;varying vec3 vn,vp;varying float vy;uniform float t,rev,gl,px,fond;uniform vec3 C;
void main(){vec3 n=normalize(vn);if(n.z<0.)n=-n;float rim=pow(1.-n.z,1.7),l=max(dot(n,normalize(vec3(-.55,.65,.52))),0.),d=max(dot(n,normalize(vec3(.8,-.1,.35))),0.);
 float tr=abs(fract(vy*46.)-.5)*2.,ln=mix(.66,1.,smoothstep(.2,.6,tr)),sc=.88+.12*sin(gl_FragCoord.y*3.14159/px),z=(vy-(fract(t*.16)*2.6-1.3))*9.,bal=exp(-z*z),up=rev*2.4-1.2,fr=exp(-abs(vy-up)*26.);
 if(vy>up)discard;float a=(.07+.66*l*l+.08*l+.18*d+.80*rim+.34*bal+1.2*fr)*ln*sc*(.94+.06*sin(t*31.)*sin(t*7.3));a*=mix(1.,.55+.45*fract(sin(floor(vy*60.)+floor(t*12.))*4375.),gl);a*=.80+.20*smoothstep(-1.,.3,vp.z+.4);a*=fond;
 vec3 c=mix(C*.72,C*1.05,min(a,1.))+vec3(1.,.95,.85)*pow(min(a,1.35),4.)*.32;gl_FragColor=vec4(c*a,min(a*.9+.12*fond,1.));}`;
const box=document.createElement('div');box.className='ho-v';const c2=document.createElement('canvas'),c3=document.createElement('canvas');box.append(c2,c3);box.setAttribute('role','img');
const g=c2.getContext('2d');let x=null,P=null,U={},M={},sources={},cur=null,vu=false,raf=0,yaw=-.45,vit=0,rev=0,t0=performance.now(),der=0,tire=null,num=0,tel='';
const still=matchMedia('(prefers-reduced-motion: reduce)');
function init(){x=c3.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power'});if(!x)return false;P=x.createProgram();for(const[k,s]of[[x.VERTEX_SHADER,HV],[x.FRAGMENT_SHADER,HF]]){const o=x.createShader(k);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(o));x.attachShader(P,o)}x.bindAttribLocation(P,0,'p');x.bindAttribLocation(P,1,'n');x.linkProgram(P);x.useProgram(P);for(const n of['B','asp','t','gl','fit','rev','px','C','fond'])U[n]=x.getUniformLocation(P,n);x.enableVertexAttribArray(0);x.enableVertexAttribArray(1);x.enable(x.BLEND);x.blendFunc(x.ONE,x.ONE_MINUS_SRC_ALPHA);x.clearColor(0,0,0,0);return true}
const buf=(k,d)=>{const b=x.createBuffer();x.bindBuffer(k,b);x.bufferData(k,d,x.STATIC_DRAW);return b};
async function charge(id){if(M[id])return M[id];
  if(sources[id]){const a=sources[id]();const N=a.length/9;let lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<N;i++)for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],a[i*9+q]);hi[q]=Math.max(hi[q],a[i*9+q])}const c=lo.map((v,q)=>(v+hi[q])/2),E=Math.max(...lo.map((v,q)=>hi[q]-v))/2,o=new Float32Array(N*6);
    for(let i=0;i<N;i++){const v=q=>(a[i*9+q]-c[q])/E,w=q=>a[i*9+3+q];o.set([v(2),v(1),v(0),w(2),w(1),w(0)],i*6)}   // l'avant passe de +x à +z
    return M[id]={v:buf(x.ARRAY_BUFFER,o),n:N,large:(hi[1]-lo[1])/2/E,nef:1}}
  const r=await fetch(`holo/${id}.json`);if(!r.ok)throw Error(r.status);const d=await r.json(),b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=new Int16Array(b(d.p)),n=new Int8Array(b(d.n)),i=new Uint16Array(b(d.i)),o=new Float32Array(p.length*2);
  for(let j=0;j<p.length/3;j++)for(let q=0;q<3;q++){o[j*6+q]=p[j*3+q]/32000;o[j*6+3+q]=n[j*3+q]/127}
  return M[id]={v:buf(x.ARRAY_BUFFER,o),i:buf(x.ELEMENT_ARRAY_BUFFER,i),n:i.length,large:1/d.e,nef:/^(croiseur|cotre|yacht|barge)$/.test(id)}}
function taille(){const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width<20)return 0;const w=Math.round(r.width*d),h=Math.round(r.height*d);for(const c of[c2,c3])if(c.width!==w||c.height!==h){c.width=w;c.height=h}return d}
/* socle de projection : anneaux, faisceau, échelle */
function socle(W,H,d,t,m,haut){g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const X=W/2,Y=H*.90,R=Math.min(W*.40,H*.36);let q=g.createLinearGradient(0,Y,0,H*.08);q.addColorStop(0,'rgba(240,160,64,.22)');q.addColorStop(1,'rgba(240,160,64,0)');g.fillStyle=q;g.beginPath();g.moveTo(X-R*.55,Y);g.lineTo(X-R*1.15,H*.06);g.lineTo(X+R*1.15,H*.06);g.lineTo(X+R*.55,Y);g.fill();
  g.strokeStyle='#F0A040';for(const[k,w,a]of[[1,1.6,.85],[.80,1,.45],[.56,1,.6]]){g.globalAlpha=a;g.lineWidth=w;g.beginPath();g.ellipse(X,Y,R*k,R*k*.2,0,0,7);g.stroke()}
  g.globalAlpha=.8;g.lineWidth=1;g.beginPath();for(let i=0;i<48;i++){const a=i/48*6.2832+t*.12,l=i%4?1.05:1.12;g.moveTo(X+Math.cos(a)*R*1.01,Y+Math.sin(a)*R*.202);g.lineTo(X+Math.cos(a)*R*l,Y+Math.sin(a)*R*.2*l)}g.stroke();
  q=g.createRadialGradient(X,Y,0,X,Y,R*.6);q.addColorStop(0,'rgba(255,220,150,.45)');q.addColorStop(1,'rgba(255,200,110,0)');g.globalAlpha=1;g.save();g.translate(0,Y*.8);g.scale(1,.2);g.fillStyle=q;g.beginPath();g.arc(X,Y,R*.6,0,7);g.fill();g.restore();
  if(tel){g.globalAlpha=.9;g.font="13px 'Share Tech Mono',monospace";g.fillStyle='#EBA956';g.strokeStyle='#EBA956';if(m&&m.nef){const w=Math.min(W*.74,R*1.9);g.beginPath();g.moveTo(X-w/2,H*.13-5);g.lineTo(X-w/2,H*.13+5);g.moveTo(X-w/2,H*.13);g.lineTo(X+w/2,H*.13);g.moveTo(X+w/2,H*.13-5);g.lineTo(X+w/2,H*.13+5);g.stroke();g.textAlign='center';g.fillText(tel,X,H*.13-10)}else{const y0=H*haut,x0=16;g.beginPath();g.moveTo(x0-4,y0);g.lineTo(x0+5,y0);g.moveTo(x0,y0);g.lineTo(x0,Y);g.moveTo(x0-4,Y);g.lineTo(x0+5,Y);for(let i=1;i<10;i++){const y=y0+(Y-y0)*i/10;g.moveTo(x0,y);g.lineTo(x0+(i===5?5:3),y)}g.stroke();g.textAlign='left';g.fillText(tel,x0+10,y0+5)}g.globalAlpha=1}}
function image(t){const d=taille();if(!d||!x)return;const W=c3.width,H=c3.height,m=cur&&M[cur],asp=W/H,h=m?m.large:1,s=m&&m.nef?Math.min(asp*.86,.9):Math.min(.80/Math.max(h,.35),asp*(h>.95?1.5:.80)),y=m&&m.nef?-.02:-.80+s*h*1.02;   // h : demi-hauteur du modèle
  socle(W/d,H/d,d,t,m,Math.max(.05,(1-y-s*h)/2));x.viewport(0,0,W,H);x.clear(x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT);if(!m)return;
  const e=m.nef?.34:.10,C=Math.cos(yaw),S=Math.sin(yaw),E=Math.cos(e),F=Math.sin(e);
  x.uniformMatrix3fv(U.B,false,[C,S*F,-S*E,0,E,F,S,-C*F,C*E]);x.uniform1f(U.asp,asp);x.uniform1f(U.t,t%600);x.uniform1f(U.rev,rev);x.uniform1f(U.gl,cur==='ombre'?1:0);x.uniform1f(U.px,1.5*d);x.uniform2f(U.fit,s,y);
  x.bindBuffer(x.ARRAY_BUFFER,m.v);x.vertexAttribPointer(0,3,x.FLOAT,false,24,0);x.vertexAttribPointer(1,3,x.FLOAT,false,24,12);if(m.i)x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,m.i);const D=()=>m.i?x.drawElements(x.TRIANGLES,m.n,x.UNSIGNED_SHORT,0):x.drawArrays(x.TRIANGLES,0,m.n);
  x.uniform3f(U.C,1,.70,.34);x.disable(x.DEPTH_TEST);x.uniform1f(U.fond,.16);D();   // l'envers, en transparence
  x.enable(x.DEPTH_TEST);x.depthFunc(x.LESS);x.colorMask(false,false,false,false);D();x.depthFunc(x.LEQUAL);x.colorMask(true,true,true,true);x.uniform1f(U.fond,1);D()}
function boucle(n){raf=0;if(!vu||document.hidden||!box.isConnected||still.matches)return;if(n-der>30){const dt=Math.min(.1,(n-der)/1000);der=n;if(!tire){yaw+=(.32+vit)*dt;vit*=Math.pow(.1,dt)}if(cur&&M[cur])rev=Math.min(1.1,rev+dt*.95);image((n-t0)/1000)}raf=requestAnimationFrame(boucle)}
function va(){if(!x)return;if(still.matches){rev=1.1;image(3)}else if(!raf)raf=requestAnimationFrame(boucle)}
new IntersectionObserver(e=>{vu=e[e.length-1].isIntersecting;if(vu)va()}).observe(box);document.addEventListener('visibilitychange',va);still.addEventListener('change',va);
box.addEventListener('pointerdown',e=>{tire={x:e.clientX,t:e.timeStamp};vit=0;try{box.setPointerCapture(e.pointerId)}catch(_){}e.stopPropagation()});
box.addEventListener('pointermove',e=>{if(!tire)return;const d=(e.clientX-tire.x)/90;yaw+=d;vit=vit*.5+d/Math.max(.008,(e.timeStamp-tire.t)/1000)*.5;tire={x:e.clientX,t:e.timeStamp};if(still.matches)va()});
for(const k of['pointerup','pointercancel'])box.addEventListener(k,()=>tire=null);
return{box,sources,async montre(id,nom,taille_){const k=++num;tel=taille_||'';box.setAttribute('aria-label','Hologramme : '+nom);try{if(!x&&!init())throw Error('webgl');await charge(id);if(k!==num)return;cur=id;rev=0;yaw=M[id].nef?-.95:-.45;vit=0;box.classList.remove('vide');va()}catch(e){if(k===num){cur=null;box.classList.add('vide')}}},get test(){return{cur,M,x,pose:(y,r)=>{yaw=y;rev=r;image(2.1)}}}}})();
