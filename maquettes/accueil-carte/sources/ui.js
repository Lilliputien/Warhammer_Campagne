/* ===== boucle, voyage, fiche ===== */
function size(){const r=hero.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,light?1:2);cv.width=W*D;cv.height=H*D;seed()}
function paint(u,t){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.save();render(u,t);g.restore();const q=g.createLinearGradient(0,H-60,0,H);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(1,'#0A0C0E');g.fillStyle=q;g.fillRect(0,H-60,W,60)}
const now=()=>(performance.now()-t0)/1000,HOLD=[8,9,9],KEY=['gal','sec','sys','pri'],SITE='https://lilliputien.github.io/Warhammer_Campagne/#/systeme/';
let past=[],u=0,legs=[],mv=null,auto=true,focus='galaxie',last=0,slow=0,cnt=0;
function arrive(k,t){clk[KEY[k]]=t;if(k<3)delete place[KEY[k]]}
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
  $('bc').replaceChildren(...path.flatMap((k,i)=>{const b=document.createElement(i<path.length-1?'button':'span');b.textContent=NODE[k].n;if(b.tagName==='BUTTON'){b.type='button';b.dataset.go=k}else b.setAttribute('aria-current','location');const s=document.createElement('i');s.textContent='›';s.ariaHidden=true;return i?[s,b]:[b]}));
  $('ct').textContent=n.n;$('cm').textContent=n.m||'';$('cx').textContent=n.x||'';const l=$('cl');l.hidden=!n.doc;if(n.doc)l.href=SITE+n.doc;
  const ks=kids(n.place?n.par:focus).filter(k=>k!==focus);$('ex').replaceChildren(...ks.map(k=>{const b=document.createElement('button');b.type='button';b.dataset.go=k;b.textContent=NODE[k].n.replace(/^Système (?!Cyth)/,'');return b}));$('exl').hidden=!ks.length;bk()}
/* retour : l'étape d'avant, ou l'échelon du dessus si l'on n'a encore rien cliqué */
const prev=()=>past.length?past[past.length-1]:NODE[focus].par;
function back(){const p=prev();if(!p)return;past.pop();show(p,2)}
function bk(){const b=$('bk'),p=prev();b.hidden=!p;if(p){$('bkn').textContent=NODE[p].n;b.setAttribute('aria-label','Retour : '+NODE[p].n)}const h=hero.getBoundingClientRect(),r=b.getBoundingClientRect();BACK=p?{x:r.left-h.left-6,y:r.top-h.top-4,w:r.width+12,h:r.height+8}:null}
function loop(n){raf=0;if(still||!seen||document.hidden)return;
  if(!light||n-last>32){const t=now(),a=performance.now();step(t);bakeStep();paint(u,t);if(cnt<80){slow+=performance.now()-a;if(++cnt===80&&slow/80>15){light=true;size()}}last=n}raf=requestAnimationFrame(loop)}
function go(){if(raf)cancelAnimationFrame(raf);raf=0;if(still)bakeStep(1);if(still)paint(u,20);else raf=requestAnimationFrame(loop)}
function start(){sel={sys:'cytherea',pl:'cytherea-prime',body:null};u=0;legs=[];mv=null;swap=null;auto=true;past=[];t0=performance.now();place={};for(const k of KEY)clk[k]=still?-20:0;clk.body=0;focus='galaxie';card();size();go()}
/* clic et survol sur la carte */
const at=e=>{const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const h of HIT)if(x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1){const k=h.z*1e7+(h.x1-h.x0)*(h.y1-h.y0)*(h.z?1:1);if(!b||k<b.k)b={id:h.id,k}}return b&&b.id};
const free=e=>!e.target.closest('button,a,#card');
hero.addEventListener('pointermove',e=>{const h=free(e)&&e.pointerType!=='touch'?at(e):null;if(h!==HOV){HOV=h;hero.style.cursor=h?'pointer':'';if(still)go()}});hero.addEventListener('pointerleave',()=>{HOV=null;hero.style.cursor=''});
hero.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){show(b.dataset.go,1);return}if(!free(e))return;const h=at(e);if(h)show(h,1)});
$('re').addEventListener('click',start);$('bk').addEventListener('click',back);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&prev()){e.preventDefault();back()}});
const mq=matchMedia('(prefers-reduced-motion: reduce)');still=mq.matches;mq.addEventListener('change',e=>{still=e.matches;start()});
const ro=new ResizeObserver(()=>{const r=hero.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1){size();go()}});ro.observe(hero);
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)go()});io.observe(hero);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
Promise.all([image(TEX.prime),image(TEX.spr),image(TEX.rift),image(GALTEX),Promise.all(['16px "Share Tech Mono"','16px Marcellus'].map(f=>document.fonts.load(f))).catch(()=>0)]).then(([a,b,c,d])=>{spr=b;rift=c;galim=d;try{initGL(a)}catch(e){console.error(e)}start()});
window.__map={show,paint:(id,uu,t)=>{cancelAnimationFrame(raf);raf=0;seen=false;const n=NODE[id];focus=id;card();sel={sys:n.sys||'cytherea',pl:n.pl||SYS[n.sys||'cytherea'].main,body:n.body||null};place={};for(const k of KEY)clk[k]=0;clk.body=0;swap=null;size();world(sel.body||sel.pl);bakeStep(1);paint(uu,t)},back,hits:()=>HIT,state:()=>({u,focus,sel,legs:legs.length}),nodes:NODE};
