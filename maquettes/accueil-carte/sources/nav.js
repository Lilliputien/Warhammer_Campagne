/* ===== la galaxie : repères du lore, positions indicatives (x vers l'est, y vers le sud, rayon 1) ===== */
const GM=[['g-terra','Terra','Segmentum Solar',-.40,.12,0,"Le monde-trône de l'Empereur. La lumière de l'Astronomican, qui guide les navires, part d'ici."],
['g-oeil','Œil de la Terreur','Tempête warp',-.46,-.52,1,"La plus grande des tempêtes warp, au nord-ouest de la galaxie. Repaire des légions renégates."],
['g-nachmund','Passe de Nachmund','Vigilus',-.255,-.415,0,"Un passage étroit à travers la Cicatrix, gardé par Vigilus. L'un des rares liens stables avec l'Imperium Nihilus."],
['g-cicatrix','Cicatrix Maledictum','La Grande Faille',.66,-.125,1,"La faille warp qui coupe la galaxie en deux. Au sud, l'Imperium Sanctus. Au nord, l'Imperium Nihilus, où se trouve Cythonis."],
['g-baal','Baal','Blood Angels',.50,-.40,0,"Le monde des Blood Angels, isolé du côté Nihilus de la faille."],
['g-maelstrom','Maelström','Tempête warp',.25,.10,1,"La deuxième grande tempête warp, dans le Segmentum Ultima."],
['g-ultramar','Ultramar','Les Cinq Cents Mondes',.66,.50,0,"Le royaume des Ultramarines, au sud de la frange orientale. Sa capitale est Macragge."],
['g-tau',"Empire T'au",'Frange orientale',.88,.20,0,"Un empire xenos jeune et en expansion, à la bordure est de la galaxie."],
['g-krieg','Krieg','Segmentum Tempestus',-.12,.62,0,"Le monde natal des régiments de Krieg, dont vient la 88e."],
['cythonis','Sous-secteur Cythonis','Imperium Nihilus',-.10,-.70,0,'']].map(([id,n,ty,x,y,red,tx])=>({id,n,ty,x,y,red,tx}));
const SEG=[['SEGMENTUM OBSCURUS',.14,-.86],['SEGMENTUM PACIFICUS',-.78,-.05],['SOLAR',-.20,.27],['SEGMENTUM TEMPESTUS',-.30,.86],['SEGMENTUM ULTIMA',.60,.27]];
let galim=null;const ZG=15,CY=GM[9];
function galaxy(t,cam,L,al){const G=W<640?W*.47:W<1000?W*.40:Math.min(W*.40,L.T*.98),sy=Math.min(.60,L.T*(W<1000?.24:.455)/G),zm=cam.z,ox=cam.cx-CY.x*G*cam.f*zm,oy=cam.cy-CY.y*G*sy*cam.f*zm,S=(x,y)=>[ox+x*G*zm,oy+y*G*sy*zm],w=G*1.075*zm;
  g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky();g.globalAlpha=al;g.globalCompositeOperation='lighter';if(galim)g.drawImage(galim,ox-w,oy-w*sy,w*2,w*2*sy);g.globalCompositeOperation='source-over';g.globalAlpha=1;return{S,G,sy}}
function galaxyTags(o,t,al,L,rv){const s=ST();g.save();if('letterSpacing'in g)g.letterSpacing='3px';for(const[n,x,y]of SEG)if(W>=1000){const p=o.S(x,y);txt(n,p[0],p[1],13,'#B9C7D2',al*.55*sm(.3,1.2,rv),{al:'center',halo:1})}g.restore();
  const it=GM.map(m=>{const[x,y]=o.S(m.x,m.y),me=m.id==='cythonis';return{id:m.id,x,y,r:me?13:8,ls:[m.n,m.ty],red:m.red,big:me}});
  for(const i of it){const me=i.id==='cythonis',q=g.createRadialGradient(i.x,i.y,0,i.x,i.y,me?16:9),c=i.red?'255,140,150':'255,225,170';q.addColorStop(0,`rgba(${c},${al})`);q.addColorStop(.25,`rgba(${c},${.45*al})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(i.x-17,i.y-17,34,34)}
  if(W<1000){it.forEach((i,j)=>{hit(i.id,i.x-16,i.y-16,i.x+16,i.y+16,1)});const y0=L.T*.55,rh=(L.T-y0-10)/5,cw=W/2-14;const m=it.find(i=>i.id==='cythonis');txt('Cythonis',m.x,m.y-11,13,s.name,al,{al:'center',halo:1});GM.forEach((q,i)=>{const x=i<5?12:W/2+6,y=y0+(i%5)*rh,k=al*sm(.4+i*.08,.8+i*.08,rv);hit(q.id,x,y,x+cw,y+rh);txt(q.n,x+2,y+rh*.42,14,q.red?s.warn:s.name,k,{max:cw-8});txt(q.ty,x+2,y+rh*.80,12,s.data,k,{max:cw-8,m:W>=640})});return}
  tags(it,'gal',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-28,sx:L.cx,sy:L.cy,sr:o.G*.10},[9,0,1,3,2,6,7,4,5,8]);txt(['Voie lactée','M42','Imperium de l’Humanité'].join('   ·   '),L.cx,L.T-4,14,s.data,al,{al:'center',halo:1,m:1})}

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
  const SY=cur();SY.fi=Math.max(0,SY.pl.findIndex(p=>p.k===sel.pl));const e=u-2,F=SY.pl[SY.fi],pr=F.k==='cytherea-prime',R1=c.R*(F.ring?.74:1),r0=F.s*L.b,zz=Math.exp(Math.log(R1/r0)*e),f=sm(0,.42,e),dim=1-sm(.62,.95,e),x=sm(.42,.68,e),oa=1-sm(0,.10,e);
  const o=system(ts,{z:zz,f,cx:mix(L.cx,c.x,e),cy:mix(L.cy,c.y,e),dim,prime:1-sm(.58,.78,e),under:oa>.01?auspexUnder(L,ts,oa):null},L);
  const p=o.P[SY.fi],s=o.S(p.x,p.y),tp=t-clk.pri+1.4,rr=mix(p.r*zz,R1,sm(.55,1,e));if(x>0){if(pr)globe(s[0],s[1],rr,tp,x,e>.6);else bodyAt(F.k,s[0],s[1],rr,Math.max(0,tp),x)}
  if(oa>.01){const rv=e>0?99:t-clk.sys;(W<1000?phone:ausp)(o,ts,oa,L,rv);if(W>=1000)binary(t,oa)}
  veil(sm(.5,1,e))}

/* ===== lieux : où mène chaque clic ===== */
const NODE={'galaxie':{lv:0,n:'La galaxie',m:'Imperium de l’Humanité, M42',x:"L'Imperium, coupé en deux par la Cicatrix Maledictum. Choisis un repère, ou descends vers Cythonis."}};
GM.forEach(m=>{if(m.id!=='cythonis')NODE[m.id]={lv:0,n:m.n,m:m.ty,x:m.tx,stay:1,par:'galaxie'}});
NODE.cythonis={lv:1,n:DOS.cythonis.n,m:DOS.cythonis.t,x:DOS.cythonis.x,doc:'cythonis',par:'galaxie'};
const meta=d=>[d.t,d.p&&d.p!=='Aucune'?d.p:d.p?'Aucune population':'',d.c].filter(Boolean).join(' · ');
for(const y of Object.values(SYS)){const d=DOS[y.doc];NODE['sys-'+y.id]={lv:2,sys:y.id,n:y.nom,m:y.head.join(' · '),x:d?d.x:"Onze planètes, quatre lunes, un chantier naval et deux champs d'astéroïdes. Le moteur du sous-secteur, et le théâtre de la campagne.",doc:y.doc||'etoile',par:'cythonis'};
  for(const p of y.pl){const q=DOS[p.k],m=p.main&&d;NODE[p.k]={lv:3,sys:y.id,pl:p.k,n:p.n,m:q?meta(q):m?meta(d):p.ty,x:q?q.x:m?d.x:y.dead?d.x:"Pas encore de fiche dans le dossier. Ce monde est généré par la carte.",doc:q?p.k:m||y.dead?y.doc:null,par:'sys-'+y.id};
    for(const o of p.mo||[])NODE[o]={lv:3,sys:y.id,pl:p.k,body:o,n:DOS[o].n,m:meta(DOS[o]),x:DOS[o].x,doc:o,par:p.k}}}
/* lieux documentés sans vue propre : la fiche s'ouvre, la caméra va au monde qui les porte */
for(const[id,d]of Object.entries(DOS))if(!NODE[id]&&d.par&&!Object.values(SYS).some(y=>y.doc===id)){let a=d.par;while(a&&!NODE[a])a=DOS[a]&&DOS[a].par;const h=NODE[a||'sys-cytherea'];NODE[id]={...h,n:d.n,m:meta(d),x:d.x,doc:id,par:a||'sys-cytherea',place:1}}
NODE.etoile&&(NODE.etoile.n="L'étoile de Cytherea");
const kids=id=>{const o=Object.keys(NODE).filter(k=>NODE[k].par===id);return id==='galaxie'?['cythonis',...o.filter(k=>k!=='cythonis')]:o};
