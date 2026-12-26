/* ============================================================
   CYTHEREA — HOLOGRAMMES D'UNITÉS (voir carte.js, fiche des forces)
   Chaque unité est un petit modèle 3D dans holo/<id>.json : sommets, normales
   triangles, ombre des creux et usure des arêtes, en base64. Dessins originaux,
   faits pour la campagne à partir de l'équipement que le lore donne à chaque
   troupe. holo/socle.json est le piédestal commun à toutes les projections.
   Chargé seulement quand une fiche montre des unités. Sans WebGL : la fiche
   reste lisible, sans image. Mouvement réduit : modèle fixe, qu'on peut tourner.
   ============================================================ */
window.CytHolo=(()=>{'use strict';
const HV=`attribute vec3 p,n;attribute vec2 o;uniform mat3 B;uniform vec4 pos;uniform float asp,t,gl,sol;varying vec3 vn,vp;varying float vy;varying vec2 vo;
float hs(float x){return fract(sin(x*91.7)*43758.5);}
void main(){vec3 q=B*(p*pos.w+pos.xyz);float b=floor((p.y+1.)*14.),s=step(1.-gl*.16,hs(b+floor(t*9.)*3.1))*(hs(b*7.+floor(t*17.))-.5);q.x+=s*.14*gl;float w=1./(1.-q.z*.26);vn=B*n;vp=q;vy=p.y;vo=o;gl_Position=vec4(q.x*w/asp,q.y*w+sol,-q.z*.4,1.);}`;
/* deux passes de lumière sur les plaques : là où la normale lissée ment (arête vive), on prend celle de la facette */
const HF=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives:enable
#endif
precision highp float;varying vec3 vn,vp;varying float vy;varying vec2 vo;uniform float t,rev,gl,px,fond;uniform vec3 C;
void main(){vec3 n=normalize(vn);
#ifdef GL_OES_standard_derivatives
 vec3 f=normalize(cross(dFdx(vp),dFdy(vp)));if(f.z<0.)f=-f;n=normalize(mix(f,n,smoothstep(.62,.90,dot(f,n))));
#endif
 n.z=max(n.z,0.);n=normalize(n+vec3(0.,0.,1e-4));float oc=vo.x*vo.x,ar=smoothstep(.56,.92,vo.y),cr=1.-smoothstep(.12,.46,vo.y);
 float k=max(dot(n,normalize(vec3(-.55,.62,.46))),0.),b=max(dot(n,normalize(vec3(.86,.10,-.12))),0.),h=pow(max(dot(n,normalize(vec3(-.36,.46,.92))),0.),26.),rim=pow(1.-n.z,2.6);
 float up=rev*2.4-1.2,fr=exp(-abs(vy-up)*26.);if(vy>up)discard;
 float z=(vy-(fract(t*.16)*2.6-1.3))*9.,bal=exp(-z*z),sc=.90+.10*sin(gl_FragCoord.y*3.14159/px);
 float a=(.050+.78*k*k+.16*k)*mix(.10,1.,oc)*(1.-.55*cr)+.42*b*b*oc+.55*h*oc+.50*ar*(.25+k)*(.4+.6*oc)+.38*rim*oc+.16*bal*(.3+oc)+1.2*fr;
 a*=sc*(.96+.04*sin(t*31.)*sin(t*7.3));a*=mix(1.,.55+.45*fract(sin(floor(vy*60.)+floor(t*12.))*4375.),gl);a*=.80+.20*smoothstep(-.6,.25,vp.z);a*=fond;
 vec3 c=mix(vec3(.34,.10,.03),C,smoothstep(.0,.55,a))*min(a*1.25+.05,1.12)+vec3(1.,.90,.72)*pow(clamp(a-.52,0.,.9),1.6)*.95;gl_FragColor=vec4(c,1.);}`;
const box=document.createElement('div');box.className='ho-v';const c2=document.createElement('canvas'),c3=document.createElement('canvas');const pl=document.createElement('p');pl.className='ho-t';pl.setAttribute('aria-hidden','true');box.append(c2,c3,pl);box.setAttribute('role','img');
const g=c2.getContext('2d');let x=null,P=null,U={},M={},cur=null,vu=false,raf=0,yaw=-.45,vit=0,rev=0,t0=performance.now(),der=0,tire=null,num=0,tel='';
const still=matchMedia('(prefers-reduced-motion: reduce)'),TETE={garde:.86,skitarii:.745};let PIED=.825;   // PIED : hauteur du plateau dans le cadre ; TETE : la toise s'arrête à la tête, pas à l'antenne
function init(){x=c3.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power'});if(!x)return false;x.getExtension('OES_standard_derivatives');x.enable(x.DEPTH_TEST);x.depthFunc(x.LEQUAL);P=x.createProgram();for(const[k,s]of[[x.VERTEX_SHADER,HV],[x.FRAGMENT_SHADER,HF]]){const o=x.createShader(k);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(o));x.attachShader(P,o)}x.bindAttribLocation(P,0,'p');x.bindAttribLocation(P,1,'n');x.bindAttribLocation(P,2,'o');x.linkProgram(P);x.useProgram(P);for(const n of['B','pos','sol','asp','t','gl','rev','px','C','fond'])U[n]=x.getUniformLocation(P,n);x.enableVertexAttribArray(0);x.enableVertexAttribArray(1);x.enableVertexAttribArray(2);x.enable(x.BLEND);x.blendFunc(x.ONE,x.ONE_MINUS_SRC_ALPHA);x.clearColor(0,0,0,0);return true}
const buf=(k,d)=>{const b=x.createBuffer();x.bindBuffer(k,b);x.bufferData(k,d,x.STATIC_DRAW);return b};
async function charge(id){if(M[id])return M[id];
  const r=await fetch(`holo/${id}.json`);if(!r.ok)throw Error(r.status);const d=await r.json(),b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=new Int16Array(b(d.p)),n=new Int8Array(b(d.n)),i=new Uint16Array(b(d.i)),u=new Uint8Array(b(d.o)),o=new Float32Array(p.length/3*8);
  for(let j=0;j<p.length/3;j++)for(let q=0;q<3;q++){o[j*8+q]=p[j*3+q]/32000;o[j*8+3+q]=n[j*3+q]/127;if(q<2)o[j*8+6+q]=u[j*2+q]/255}
  return M[id]={v:buf(x.ARRAY_BUFFER,o),i:buf(x.ELEMENT_ARRAY_BUFFER,i),n:i.length,...gabarit(o,d),nef:/^(croiseur|fregate|destroyer|transport|moniteur|cotre|yacht|barge)$/.test(id)}}
/* gabarit : axe de rotation (celui du corps, pas le milieu de la boîte), rayon balayé en tournant, rayon au sol */
function gabarit(o,d){const h=1/d.e,nef=!d.c||d.h>=500,ax=nef?0:-d.c[0],az=nef?0:-d.c[2];let r=0,s=0;for(let i=0;i<o.length;i+=8){const q=Math.hypot(o[i]-ax,o[i+2]-az);if(q>r)r=q;if(o[i+1]<-h*.88&&q>s)s=q}return{large:h,ax,az,rayon:r,sol:s}}
function taille(){const r=c2.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width<20)return 0;const w=Math.round(r.width*d),h=Math.round(r.height*d);for(const c of[c2,c3])if(c.width!==w||c.height!==h){c.width=w;c.height=h}return d}
/* niche de projection : faisceau et fenêtre gothique, tracée derrière l'unité */
function lancette(X,y0,y1,w){const h=w*1.75;g.moveTo(X-w,y0);g.lineTo(X-w,y1+h);g.quadraticCurveTo(X-w,y1+h*.35,X,y1);g.quadraticCurveTo(X+w,y1+h*.35,X+w,y1+h);g.lineTo(X+w,y0)}
function socle(W,H,d,t,m,haut){g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const X=W/2,Y=H*PIED,R=Math.min(W*.40,H*.36);let q=g.createLinearGradient(0,Y,0,H*.08);q.addColorStop(0,'rgba(240,150,56,.26)');q.addColorStop(1,'rgba(240,150,56,0)');g.fillStyle=q;g.beginPath();g.moveTo(X-R*.80,Y);g.lineTo(X-R*1.12,H*.05);g.lineTo(X+R*1.12,H*.05);g.lineTo(X+R*.80,Y);g.fill();
  g.strokeStyle='#F0A040';for(const[a,w,k]of[[.34,1.5,1],[.20,1,.94]]){g.globalAlpha=a;g.lineWidth=w;g.beginPath();lancette(X,Y,H*(.03+(1-k)*.35),R*1.12*k);g.stroke()}
  g.globalAlpha=.15;g.lineWidth=1;g.beginPath();for(const u of[-1,1])lancette(X+u*R*.52,Y,H*.27,R*.48);const c=H*.19,o=R*.27;g.moveTo(X+o,c);g.arc(X,c,o,0,7);g.moveTo(X+o*.4,c);g.arc(X,c,o*.4,0,7);for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;g.moveTo(X+Math.cos(a)*o*.4,c+Math.sin(a)*o*.4);g.lineTo(X+Math.cos(a)*o,c+Math.sin(a)*o)}g.stroke();g.globalAlpha=1;g.lineWidth=1;
  if(tel){g.globalAlpha=.9;g.font="13px 'Share Tech Mono',monospace";g.fillStyle='#EBA956';g.strokeStyle='#EBA956';if(m&&m.nef){const w=Math.min(W*.74,R*1.9);g.beginPath();g.moveTo(X-w/2,H*.13-5);g.lineTo(X-w/2,H*.13+5);g.moveTo(X-w/2,H*.13);g.lineTo(X+w/2,H*.13);g.moveTo(X+w/2,H*.13-5);g.lineTo(X+w/2,H*.13+5);g.stroke();g.textAlign='center';g.fillText(tel,X,H*.13-10)}else{const y0=H*haut,x0=16;g.beginPath();g.moveTo(x0-4,y0);g.lineTo(x0+5,y0);g.moveTo(x0,y0);g.lineTo(x0,Y);g.moveTo(x0-4,Y);g.lineTo(x0+5,Y);for(let i=1;i<10;i++){const y=y0+(Y-y0)*i/10;g.moveTo(x0,y);g.lineTo(x0+(i===5?5:3),y)}g.stroke();g.textAlign='left';g.fillText(tel,x0+10,y0+5)}g.globalAlpha=1}}
function dessine(m,e,a,p,lum){const C=Math.cos(a),S=Math.sin(a),E=Math.cos(e),F=Math.sin(e);x.uniformMatrix3fv(U.B,false,[C,S*F,-S*E,0,E,F,S,-C*F,C*E]);x.uniform4fv(U.pos,p);x.uniform1f(U.fond,lum);
  x.bindBuffer(x.ARRAY_BUFFER,m.v);x.vertexAttribPointer(0,3,x.FLOAT,false,32,0);x.vertexAttribPointer(1,3,x.FLOAT,false,32,12);x.vertexAttribPointer(2,2,x.FLOAT,false,32,24);x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,m.i);x.drawElements(x.TRIANGLES,m.n,x.UNSIGNED_SHORT,0)}
/* l'unité et son socle forment une seule scène, sur le même plateau tournant : l'origine est au centre du plateau */
function image(t){const d=taille();if(!d||!x)return;const W=c3.width,H=c3.height,m=cur&&M[cur],p=M.socle,asp=W/H,nef=m&&m.nef,e=nef?.24:.13,y0=1-2*(PIED=nef?.80:.825),sp=Math.min(asp*.76,.62),h=m?m.large:1;
  const s=!m?1:nef?Math.min(asp*.92/m.rayon,.95):Math.min((.95-y0)/(2.24*h),asp*.97/m.rayon,sp/Math.max(m.sol,.05));
  socle(W/d,H/d,d,t,m,Math.max(.04,(1-y0-2.02*s*h*(TETE[cur]||1))/2));x.viewport(0,0,W,H);x.clear(x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT);
  x.uniform1f(U.asp,asp);x.uniform1f(U.sol,y0);x.uniform1f(U.t,t%600);x.uniform1f(U.px,1.5*d);x.uniform3f(U.C,1,.66,.29);
  if(p){x.uniform1f(U.rev,1.2);x.uniform1f(U.gl,0);dessine(p,e,yaw,[0,-p.large*sp,0,sp],.62)}
  if(!m)return;x.uniform1f(U.rev,rev);x.uniform1f(U.gl,cur==='ombre'?1:0);dessine(m,e,yaw,nef?[0,.70,0,s]:[-m.ax*s,h*s+.004,-m.az*s,s],1)}
function boucle(n){raf=0;if(!vu||document.hidden||!box.isConnected||still.matches)return;if(n-der>30){const dt=Math.min(.1,(n-der)/1000);der=n;if(!tire){yaw+=(.32+vit)*dt;vit*=Math.pow(.1,dt)}if(cur&&M[cur])rev=Math.min(1.1,rev+dt*.95);image((n-t0)/1000)}raf=requestAnimationFrame(boucle)}
function va(){if(!x)return;if(still.matches){rev=1.1;image(3)}else if(!raf)raf=requestAnimationFrame(boucle)}
new IntersectionObserver(e=>{vu=e[e.length-1].isIntersecting;if(vu)va()}).observe(box);document.addEventListener('visibilitychange',va);still.addEventListener('change',va);
box.addEventListener('pointerdown',e=>{tire={x:e.clientX,t:e.timeStamp};vit=0;try{box.setPointerCapture(e.pointerId)}catch(_){}e.stopPropagation()});
box.addEventListener('pointermove',e=>{if(!tire)return;const d=(e.clientX-tire.x)/90;yaw+=d;vit=vit*.5+d/Math.max(.008,(e.timeStamp-tire.t)/1000)*.5;tire={x:e.clientX,t:e.timeStamp};if(still.matches)va()});
for(const k of['pointerup','pointercancel'])box.addEventListener(k,()=>tire=null);
return{box,async montre(id,nom,taille_,type){pl.replaceChildren(Object.assign(document.createElement('b'),{textContent:nom}),Object.assign(document.createElement('span'),{textContent:type||''}));const k=++num;tel=taille_||'';box.setAttribute('aria-label','Hologramme : '+nom);try{if(!x&&!init())throw Error('webgl');charge('socle').then(va,()=>{});await charge(id);if(k!==num)return;cur=id;rev=0;yaw=M[id].nef?-.95:-.45;vit=0;box.classList.remove('vide');va()}catch(e){if(k===num){cur=null;box.classList.add('vide')}}},get test(){return{cur,M,x,pose:(y,r)=>{yaw=y;rev=r;image(2.1)}}}}})();
