/* ============================================================
   CYTHEREA — PAGE D'ACCUEIL
   1. Ouverture : la Plaine de Verre (illustration du dossier, traversée par
      une onde toutes les neuf secondes) ou le puits du Nœud (généré).
   2. État de la guerre : lu dans CHRONO_PARTS, BATTLES et campagne.js.
   3. Récit : l'illustration suit le paragraphe lu.
   Sans WebGL ou en mouvement réduit : images fixes, tout reste lisible.
   ============================================================ */
window.CytAccueil=(()=>{'use strict';
const ouv=document.getElementById('ouverture'),cv=document.getElementById('ouvCv');if(!ouv)return null;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const TETE='precision highp float;uniform vec2 R;uniform float t,s;uniform sampler2D T;const vec3 INK=vec3(.039,.047,.055);float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
/* L'onde part de l'échafaudage, s'étire sur le verre et trouble à peine le ciel */
const PLAINE=TETE+`
void main(){vec2 f=gl_FragCoord.xy/R;f.y=1.-f.y;float ar=R.x/R.y,ia=1.95;vec2 k=ar>ia?vec2(1.,ia/ar):vec2(ar/ia,1.);k*=.965-.02*sin(t*.05);
 vec2 c=vec2(mix(.36,.5,smoothstep(.7,1.6,ar)),.53),u=(f-.5)*k+c;u.x=clamp(u.x,k.x*.5*0.,1.);
 vec2 o=vec2(.395,.655),d=u-o;float sol=smoothstep(-.004,.02,d.y);vec2 g=vec2(d.x*ia,d.y*mix(1.,3.6,sol));float r=length(g),w=mod(t,9.),av=w*.34,e=r-av,e2=r-av*.72+.1;
 float ond=(sin(e*58.)*exp(-e*e*170.)+.5*sin(e2*90.)*exp(-e2*e2*420.))*exp(-w*.42);
 vec2 dir=g/max(r,.001);u+=dir*ond*mix(.0022,.0085,sol)*vec2(1.,.6);
 u.x+=sol*(n(vec2(u.y*90.,t*.25))-.5)*.0016;
 vec3 q=texture2D(T,vec2(u.x,.045+.91*clamp(u.y,0.,1.))).rgb;float l=dot(q,vec3(.3,.55,.15));
 q=mix(vec3(l)*vec3(.86,.95,1.02),q,.62);q=pow(q,vec3(1.18))*.74;q+=vec3(.62,.78,.88)*max(ond,0.)*(.05+.20*sol)*(.25+l);
 float v=smoothstep(.45,1.,f.y);q=mix(q,INK,v*v*.97);q=mix(q,INK,smoothstep(.16,0.,f.y)*.75);q*=1.-.42*smoothstep(.25,.75,abs(f.x-.5));
 q+=(h(gl_FragCoord.xy+t)-.5)*.02;gl_FragColor=vec4(q,1.);}`;
/* Le puits : on ne voit jamais le fond. Une lueur froide remonte toutes les neuf secondes ; défiler fait descendre */
const PUITS=TETE+`
float bande(float x,float w,float a){return smoothstep(w+a,w-a,abs(x));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.y,R.x*1.15);p+=vec2(sin(t*.11)*.018,cos(t*.09)*.014-.02);float ro=t*.012+s*.35;p=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*p;
 vec2 q=abs(p);float r=max(max(q.x,q.y),(q.x+q.y)*.7071);r=max(r,.0006);float a=atan(p.y,p.x)/6.2831853*8.,fa=fract(a+.5)-.5,id=floor(a+.5);
 float dz=.5/r,z=dz+t*.16+s*5.,px=.5/(r*r)/min(R.y,R.x*1.15),ax=8./6.2831/r/min(R.y,R.x*1.15);
 float fog=exp(-dz*.155),st=n(vec2(a*1.6,z*2.4))*.55+n(vec2(a*5.,z*9.))*.3+n(vec2(a*19.,z*31.))*.3*exp(-px*20.);
 float pr=n(vec2(id*3.1,floor(z)*1.7));vec3 c=mix(vec3(.066,.064,.062),vec3(.036,.042,.047),pr)*(.35+1.3*st);
 float jo=bande(fract(z*2.)-.5,.03,px*2.+.004)*.5;c*=1.-jo;
 float zf=fract(z)-.5,zi=floor(z),po=bande(zf,.055,px+.002),mo=bande(abs(fa)-.42,.035,ax+.002),
  di=bande(abs(fract(z)-.5)*.84-abs(fa),.016,ax*.7+px*.5+.002);
 float w=mod(t,9.)/9.,front=mix(34.,-2.,pow(w,.7)),df=(dz-front)*.34,on=exp(-df*df)*(1.-w*.45),bas=.42+.12*sin(t*.7);
 vec3 fr=vec3(.56,.72,.84);float lu=on*1.5+bas*(1.-fog);
 c+=c*fr*lu*7.;vec3 me=vec3(.05,.047,.042);float ec=smoothstep(-.055,.055,zf);
 c=mix(c,me*(.5+.5*st)+fr*(.05+.42*lu)*(1.-ec),po);c=mix(c,me*.8+fr*lu*.16,mo*(1.-po));c=mix(c,me*.7+fr*lu*.12,di*(1.-po)*(1.-mo)*step(.45,h(vec2(id,zi))));
 float la=step(.72,h(vec2(id*1.7+3.,zi*2.3)));vec2 lp=vec2((fa-.22)*r*.785,(zf-.10)*r*r*2.);float ll=la*exp(-dot(lp,lp)*9000./(.3+r*4.));c+=vec3(1.,.62,.26)*ll*.9*(.8+.2*sin(t*3.+id*7.+zi));
 c=c*fog*(.30+.70*smoothstep(.4,2.2,dz));c+=fr*(1.-smoothstep(0.,.30,r))*(.035+.16*on*smoothstep(12.,30.,front)+.03*bas);
 vec2 f=gl_FragCoord.xy/R;c=mix(c,INK,smoothstep(.34,0.,f.y));c=mix(c,INK,smoothstep(.86,1.,f.y)*.7);
 c+=(h(gl_FragCoord.xy+t)-.5)*.014;gl_FragColor=vec4(max(c,0.),1.);}`;
let x=null,P={},tex=null,mode=ouv.dataset.hero,raf=0,vu=false,t0=performance.now(),qual=1,mes=0,som=0,der=0;
function init(){x=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!x)return false;const b=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,b);x.bufferData(x.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),x.STATIC_DRAW);x.enableVertexAttribArray(0);x.vertexAttribPointer(0,2,x.FLOAT,false,0,0);return true}
function prog(m){if(P[m])return P[m];const p=x.createProgram();for(const[k,s]of[[x.VERTEX_SHADER,VS],[x.FRAGMENT_SHADER,m==='puits'?PUITS:PLAINE]]){const o=x.createShader(k);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(o));x.attachShader(p,o)}x.bindAttribLocation(p,0,'a');x.linkProgram(p);return P[m]={p,R:x.getUniformLocation(p,'R'),t:x.getUniformLocation(p,'t'),s:x.getUniformLocation(p,'s')}}
function taille(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,mode==='puits'?1.25:1.5)*qual,w=Math.round(r.width*d),h=Math.round(r.height*d);if(w<2)return false;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return true}
function dessine(t){if(!x||!taille()||mode==='plaine'&&!tex)return;const p=prog(mode);x.viewport(0,0,cv.width,cv.height);x.useProgram(p.p);x.uniform2f(p.R,cv.width,cv.height);x.uniform1f(p.t,t);x.uniform1f(p.s,Math.max(0,scrollY/innerHeight));x.drawArrays(x.TRIANGLES,0,3);ouv.classList.add('prete')}
function boucle(n){raf=0;if(!vu||document.hidden||still.matches)return;if(n-der>30){const a=performance.now();dessine((a-t0)/1000);der=n;if(mes<40){x.finish&&x.finish();som+=performance.now()-a;if(++mes===40&&som/40>18){qual=.6}}}raf=requestAnimationFrame(boucle)}
function va(){if(raf)cancelAnimationFrame(raf);raf=0;if(!vu||!x)return;if(still.matches)dessine(3.2);else raf=requestAnimationFrame(boucle)}
function charge(){if(mode!=='plaine'||tex||!x)return va();const im=new Image();im.onload=()=>{tex=x.createTexture();x.bindTexture(x.TEXTURE_2D,tex);x.texImage2D(x.TEXTURE_2D,0,x.RGB,x.RGB,x.UNSIGNED_BYTE,im);for(const[k,v]of[[x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE],[x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE],[x.TEXTURE_MIN_FILTER,x.LINEAR]])x.texParameteri(x.TEXTURE_2D,k,v);va()};im.src='systeme/plaine-de-verre.webp'}
let fait=false;new IntersectionObserver(e=>{vu=e[0].isIntersecting;if(vu&&!fait){fait=true;try{if(init())charge()}catch(q){console.error(q);x=null}}else if(vu)va()}).observe(ouv);
document.addEventListener('visibilitychange',va);still.addEventListener('change',va);addEventListener('resize',va);

/* ----- où en est la guerre ----- */
const E=(t,c,k)=>{const e=document.createElement(t);if(c)e.className=c;if(k!=null)e.textContent=k;return e};
function front(){const z=document.getElementById('front');if(!z||typeof chronoGroups!=='function')return;const G=chronoGroups(),ouverts=G.filter(g=>!g.sealed),ac=ouverts[ouverts.length-1],J=G.flatMap(g=>g.parts.filter(p=>p.etat==='jouee').map(p=>({...p,g}))),b=J[J.length-1],actes=typeof CAMPAGNE!=='undefined'&&CAMPAGNE.actes,M=actes?CAMPAGNE.moments:[],ev=M.flatMap(m=>m.monde.filter(e=>!e.proposition)).pop(),nom=id=>{const s=sysFind(id);return s?s.e.nom:''};
  const carte=(eb,ti,tx,cible,lab,fac)=>{const a=E('article','front-c');if(fac)a.dataset.theme=fac;a.append(E('span','front-eb',eb),E('h3','',ti),E('p','',tx));const c=E('button','front-l',lab);c.type='button';if(cible.go)c.dataset.go=cible.go;else if(cible.carte)c.dataset.carte=cible.carte;else c.dataset.campagne=cible.id;a.append(c);return a};
  const reste=ac.parts.filter(p=>p.etat!=='jouee').length,w=E('div','front-g');
  w.append(carte(ac.num,ac.title,`${ac.teaser||''} ${ac.parts.length-reste} parties jouées sur ${ac.parts.length}.`,{go:'/actes'},'Voir la chronologie'));
  if(b){const f=facByName(b.vainqueur);w.append(carte('Dernière bataille',b.titre,`${b.camps.join(' contre ').replace(/ contre (L)/,(m,l)=>' contre '+l.toLowerCase())}, ${nom(b.lieu).replace(/^L(a|e) /,(m,q)=>'l'+q+' ')}. ${b.vainqueur==='Match nul'?'Match nul':'Vainqueur : '+b.vainqueur}.`,actes?{id:'bat-'+b.id}:{go:'/batailles'},'Voir la bataille',f&&f.id))}
  if(ev)w.append(carte('Pendant ce temps',ev.titre,ev.texte,{id:'evt-'+ev.id},'Voir sur la carte',ev.f));
  else w.append(carte('Sous-secteur Cythonis','Les autres systèmes',"Minerai, grain, coques neuves : ce qui arrive à Cytherea touche les six autres systèmes.",{carte:'cythonis'},'Voir sur la carte'));
  const l=E('ul','front-f');for(const f of FACTIONS){const i=E('li');i.dataset.theme=f.id;const a=E('a','',f.name);a.href='#/factions/'+f.id;a.dataset.go='/factions/'+f.id;const v=SCORES[f.name]||0;a.append(E('span','',v?v+(v>1?' victoires':' victoire'):'Aucune victoire'));i.append(a);l.append(i)}
  z.replaceChildren(w,l)}

/* ----- le récit et ses illustrations ----- */
function recit(){const z=document.getElementById('recitVue'),ps=[...document.querySelectorAll('#recit [data-vue]')];if(!z||!ps.length)return;const I={};
  const info=v=>{if(v.startsWith('f:')){const f=FACTIONS.find(q=>q.id===v.slice(2));return{src:`fond-${f.id}.webp`,n:f.name}}const s=sysFind(v),l=s.e.images||[];return{src:(l[1]||l[0]).src,n:s.e.nom}};
  const mk=(v,lazy)=>{const i=info(v),f=E('figure','rv'),im=new Image();im.alt='';if(lazy)im.loading='lazy';im.src=i.src;f.append(im,E('figcaption','',i.n));return f};
  /* petit écran : l'image vient avant le paragraphe, dans le texte */
  for(const p of ps){const f=mk(p.dataset.vue,true);f.classList.add('dedans','no-xref');f.setAttribute('aria-hidden','true');p.before(f)}
  const grand=matchMedia('(min-width:1000px)');let cur=null;
  const montre=v=>{if(v===cur||!grand.matches)return;cur=v;if(!I[v]){I[v]=mk(v);z.append(I[v])}const im=I[v].firstChild,ok=()=>{if(cur!==v)return;for(const k in I)I[k].classList.toggle('on',k===v)};im.complete?ok():im.onload=ok;const n=ps[ps.findIndex(p=>p.dataset.vue===v)+1];if(n&&!I[n.dataset.vue])new Image().src=info(n.dataset.vue).src};
  const suit=()=>{if(!z.offsetWidth)return;const y=innerHeight*.45;let v=ps[0];for(const p of ps)if(p.getBoundingClientRect().top<y)v=p;montre(v.dataset.vue)};let at=0;
  addEventListener('scroll',()=>{if(!at)at=requestAnimationFrame(()=>{at=0;suit()})},{passive:true});new IntersectionObserver(suit).observe(z);grand.addEventListener('change',suit);suit()}
front();recit();
return{choisir(m){mode=ouv.dataset.hero=m;ouv.classList.remove('prete');mes=som=0;qual=1;charge()},dessine}})();
