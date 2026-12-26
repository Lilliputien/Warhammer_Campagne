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
  [...SEG,...HALF].forEach((q,i)=>{const[x,y]=o.S(q.x,q.y),on=q.id===HOV||q.id===focus,big=W>=1000,z=big?(q.half?15:13):q.half?13:12,n=big?q.n.toUpperCase():q.half?q.n.split(' ')[1]:q.n.split(' ')[1];g.save();if('letterSpacing'in g)g.letterSpacing=big?(q.half?'3px':'2px'):'.5px';g.font=`${z}px ${DF}`;const w=g.measureText(n).width,X=cl(x,w/2+6,W-w/2-6);
    txt(n,X,y,z,on?'#FFF1D2':q.half?(q.id==='h-nihilus'?'#CDB4F2':'#F0D9A8'):'#BFD0DC',al*sm(.5+i*.08,1.3+i*.08,rv),{al:'center',halo:1});g.restore();hit(q.id,X-w/2-6,y-z-6,X+w/2+6,y+8);block.push({x:X-w/2-4,y:y-z-2,w:w+8,h:z+8})});if(BACK)block.push(BACK);
  const it=GM.map(m=>{const[x,y]=o.S(m.x,m.y),me=m.id==='cythonis';return{id:m.id,x,y,r:me?13:8,ls:[m.n,m.ty],red:m.red,big:me}});
  for(const i of it){const me=i.id==='cythonis',q=g.createRadialGradient(i.x,i.y,0,i.x,i.y,me?16:9),c=i.red?'255,140,150':'255,225,170';q.addColorStop(0,`rgba(${c},${al})`);q.addColorStop(.25,`rgba(${c},${.45*al})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(i.x-17,i.y-17,34,34)}
  if(W<1000){it.forEach((i,j)=>{hit(i.id,i.x-16,i.y-16,i.x+16,i.y+16,1)});const y0=L.T*.55,rh=(L.T-y0-10)/5,cw=W/2-14;const m=it.find(i=>i.id==='cythonis');txt('Cythonis',m.x,m.y-11,13,s.name,al,{al:'center',halo:1});GM.forEach((q,i)=>{const x=i<5?12:W/2+6,y=y0+(i%5)*rh,k=al*sm(.4+i*.08,.8+i*.08,rv);hit(q.id,x,y,x+cw,y+rh);txt(q.n,x+2,y+rh*.42,14,q.red?s.warn:s.name,k,{max:cw-8});txt(q.ty,x+2,y+rh*.80,12,s.data,k,{max:cw-8,m:W>=640})});return}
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
NODE.etoile&&(NODE.etoile.n="L'étoile de Cytherea");
const kids=id=>{const o=Object.keys(NODE).filter(k=>NODE[k].par===id);return id==='galaxie'?['cythonis',...o.filter(k=>k!=='cythonis')]:o};
