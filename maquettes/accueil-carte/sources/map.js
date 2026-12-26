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
const SYS={cytherea:{id:'cytherea',nom:'Système Cytherea',pl:PL,fi:1,hi:1,main:'cytherea-prime',list:[BELT,...PL],head:['Cythonis-VII','Naine jaune de classe G','Solutio Extremis','~103,4 Md civils']}};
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
function sky(){for(const[x,y,a]of stars){g.fillStyle=`rgba(205,214,220,${.08+a*.5})`;const s=a>.86?1.8:1;g.fillRect(x*W,y*H,s,s)}}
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
function numTag(p,o,al){const[x,y]=o.S(p.x,p.y);txt(p.num,x,y-p.r-6,13,warn(p)||ST().name,al,{al:'center',halo:1});hit(p.k,x-20,y-p.r-20,x+20,y+20,1)}
function phone(o,_,al,L,t){const y0=L.T*.535,all=o.SY.list,nr=Math.max(4,Math.ceil(all.length/2)),rh=Math.min(44,(L.T-y0-14)/nr),s=ST(),cw=W/2-14;for(const p of o.P)numTag(p,o,al);
  all.forEach((p,i)=>{const x=i<nr?12:W/2+6,y=y0+(i%nr)*rh,k=al*sm(.5+i*.09,.9+i*.09,t);hit(p.k||p.id,x,y,x+cw,y+rh);txt((p.num?p.num+' · ':'')+p.n,x+2,y+rh*.42,13.5,warn(p)||s.name,k,{max:cw-10});txt(p.ty.replace(' du système','')+(cw>300&&p.pop?' · '+p.pop+(p.sat?' · + '+p.sat:''):''),x+2,y+rh*.80,cw>300?12.5:11.5,s.data,k,{max:cw-10,m:W>=640})})}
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
    if(i.mark){g.moveTo(i.x-7,i.y);g.lineTo(i.x,i.y-7);g.lineTo(i.x+7,i.y);g.lineTo(i.x,i.y+7);g.closePath();g.moveTo(i.x,i.y-12);g.lineTo(i.x,i.y-7);g.moveTo(i.x,i.y+7);g.lineTo(i.x,i.y+12)}
    else for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(i.x+u*r,i.y+v*(rv2-b));g.lineTo(i.x+u*r,i.y+v*rv2);g.lineTo(i.x+u*(r-b),i.y+v*rv2)}
    const ex=lx-sx*3,ey=ly-5;g.moveTo(i.x+sx*r,Math.abs(q.y)>rv2?i.y+Math.sign(q.y)*rv2:i.y);if(Math.abs(ex-i.x)>r+14)g.lineTo(ex-sx*9,ey);g.lineTo(ex,ey);g.stroke();g.globalAlpha=1;
    if(i.mark){g.fillStyle=`rgba(255,241,210,${k})`;g.fillRect(i.x-1.2,i.y-1.2,2.4,2.4)}
    i.ls.forEach((l,n)=>txt(deco(l,dk,j+n*3),lx,n?ly+n*13:ly-1,n?z2:z1,n?s.data:i.red?s.warn:s.name,k,{al:sx<0?'right':'left',halo:1,m:1}))})}
const L0=()=>Math.round(topOf());
function binary(t,al){const B=bin('CYTHEREA');g.font=`12px ${MF}`;g.textAlign='left';const w=g.measureText('0').width;g.globalAlpha=.34*al;g.fillStyle=ST().data;for(let i=-1;i<W/w+1;i++)g.fillText(B[((i+Math.floor(t*3))%64+64)%64],i*w,13);g.globalAlpha=1}
function ausp(o,t,al,L,rv){const SY=o.SY,cy0=SY.id==='cytherea',it=[...o.P,...(cy0?[BELT,AQ]:[])].map(p=>{const[x,y]=p.k?o.S(p.x,p.y):p===BELT?o.belt:o.aq;
    return{id:p.k||p.id,x,y,r:p.k?p.r*(p.ring?1.5:1)+4:p===BELT?5:11,ls:[(p.num?p.num+' ':'')+p.n,p.ty.replace(', capitale du système',', capitale'),p.pop,p.sat&&'+ '+p.sat],red:p.red,mark:p===AQ}});
  if(SY.gates)it.push({id:SY.main,x:o.gt[0][0],y:o.gt[0][1],r:9,ls:['Seuils Mandeville','Trois points de translation'],mark:1});
  tags(it,'sys',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-28,sx:L.cx,sy:L.cy,sr:L.Rx*.05+4},cy0?[1,4,7,2,9,5,10,3,8,0,6,11,12]:it.map((_,i)=>i));if(cy0){const q=o.P[8],[x,y]=o.S(q.x-q.r*2.3,q.y+q.r*1.5);hit('seuil-ashkar',x-9,y-9,x+9,y+9,1);const tr=o.at(Math.atan2(o.P[9].z,o.P[9].x/L.Rx)+TAU/6,o.SY.pl[9].a),w=o.S(tr[0],tr[1]);hit('champ-tarn',w[0]-26,w[1]-16,w[0]+26,w[1]+16,1)}cap(L,al,L.T-4,SY.head)}

/* place les étiquettes : 12 mondes et lieux, chacun essaie plusieurs positions, on garde l'ensemble le moins encombré */
function solve(it,B,prev){const ov=(a,b,m)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)+m-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)+m-Math.max(a.y,b.y));
  const disc=it.map(i=>({x:i.x-i.r-6,y:i.y-i.r*(i.v||1)-6,w:i.r*2+12,h:i.r*2*(i.v||1)+12}));if(BACK)disc.push(BACK);disc.push({x:B.sx-B.sr,y:B.sy-B.sr,w:B.sr*2,h:B.sr*2},...(B.block||[]));
  const cand=i=>{const o=[];for(const s of[-1,1])for(const d of[16,34,56,84,116,150])for(const v of[0,-26,26,-48,48,-72,72,-98,98])o.push({s,dx:i.r+d,dy:v});return o};
  const box=(i,c)=>({x:c.s>0?i.x+c.dx:i.x-c.dx-i.w,y:i.y+c.dy-19,w:i.w,h:i.h+4});
  const seg=(i,c)=>[i.x+c.s*i.r,i.y,i.x+c.s*(c.dx-4),i.y+c.dy],cr=(a,b)=>{const f=(p,q,r,s,x,y)=>(r-p)*(y-q)-(s-q)*(x-p);return f(...a,b[0],b[1])*f(...a,b[2],b[3])<0&&f(...b,a[0],a[1])*f(...b,a[2],a[3])<0};
  const C=it.map(cand),cost=(n,c,S)=>{const i=it[n],b=box(i,c),sg=seg(i,c);let k=c.dx*.55+Math.abs(c.dy)*.45+(c.s*(i.x-B.sx)<0?34:0);const out=Math.max(0,B.x0-b.x)+Math.max(0,b.x+b.w-B.x1)+Math.max(0,B.y0-b.y)+Math.max(0,b.y+b.h-B.y1);k+=out*500;
    disc.forEach((d,m)=>{if(m!==n)k+=ov(b,d,2)*4;if(m!==n&&m<it.length){const e=it[m],L=Math.hypot(sg[2]-sg[0],sg[3]-sg[1])||1,u=cl(((e.x-sg[0])*(sg[2]-sg[0])+(e.y-sg[1])*(sg[3]-sg[1]))/L/L),q=Math.hypot(sg[0]+(sg[2]-sg[0])*u-e.x,sg[1]+(sg[3]-sg[1])*u-e.y);if(q<e.r+3)k+=60}});
    S.forEach((o,m)=>{if(m===n||!o)return;const bb=box(it[m],o);k+=ov(b,bb,5)*2.2;const s2=seg(it[m],o);if(cr(sg,s2))k+=90;
      for(const[p,q]of[[sg,bb],[s2,b]])for(const u of[.35,.6,.85]){const X=p[0]+(p[2]-p[0])*u,Y=p[1]+(p[3]-p[1])*u;if(X>q.x-2&&X<q.x+q.w+2&&Y>q.y&&Y<q.y+q.h)k+=45}});
    if(prev&&prev[n])k+=(Math.abs(prev[n].dy-c.dy)+Math.abs(prev[n].dx-c.dx))*.5+(prev[n].s!==c.s?60:0);return k};
  const S=Array(it.length).fill(null);let tot=0;for(let pass=0;pass<(B.pass||7);pass++){tot=0;for(let j=0;j<it.length;j++){const n=(j*(B.rot?(it.length%5?5:it.length%3?3:7):1)+(B.rot||0))%it.length;let b=1e18,bc=null;for(const c of C[n]){const k=cost(n,c,S);if(k<b){b=k;bc=c}}S[n]=bc;tot+=b}}
  return{S,tot}}
/* ===== vue rapprochée ===== */
const rest=()=>{const T=topOf();return{x:W/2,y:T*.555,R:Math.min(T*.40,W*.335)}};
function veil(al=1){const T=topOf(),q=g.createLinearGradient(0,T-T*.12,0,T+ttl.offsetHeight*1.05);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(.6,'rgba(10,12,14,.7)');q.addColorStop(1,'#0A0C0E');g.globalAlpha=al;g.fillStyle=q;g.fillRect(0,T-T*.12,W,H);g.globalAlpha=1}
function lab(id,x,y,r,sd,name,l2,l3,al,dy=0){if(al<.02)return;if(sd<0&&x-r-250<0)sd=x>250?-1:1;const s=ST(),m=s.mono;g.font=`16px ${m?MF:DF}`;let w=g.measureText(name).width;g.font=`12.5px ${m?MF:DF}`;for(const q of[l2,l3])if(q)w=Math.max(w,g.measureText(q).width);w+=22;const h=l3?56:l2?41:27;
  let lx=x+sd*(r+30);if(sd>0&&lx+w>W-6)lx=W-6-w;if(sd<0&&lx-w<6)lx=6+w;const bx=sd>0?lx:lx-w,by=cl(y+dy-h/2,6,topOf()-h-4),ex=sd>0?bx:bx+w,ey=by+h/2;
  g.globalAlpha=al;g.strokeStyle=`rgb(${s.line})`;g.lineWidth=1.2;const c=r+4,b=Math.min(8,c*.5);g.beginPath();for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(x+u*c,y+v*(c-b));g.lineTo(x+u*c,y+v*c);g.lineTo(x+u*(c-b),y+v*c)}if((ex-x)*sd<c){const dn=ey>y?1:-1,X=cl(x,bx+8,bx+w-8);g.moveTo(cl(X,x-c,x+c),y+dn*c);g.lineTo(X,dn>0?by:by+h)}else{g.moveTo(x+sd*c,y);g.lineTo(ex-sd*8,ey);g.lineTo(ex,ey)}g.stroke();
  hit(id,bx,by,bx+w,by+h);hit(id,x-c,y-c,x+c,y+c,1);const on=id&&id===HOV;cut(bx,by,w,h,6);g.fillStyle=on?'rgba(70,48,20,.92)':'rgba(16,12,8,.78)';g.fill();g.strokeStyle=`rgba(${s.line},.7)`;g.stroke();g.globalAlpha=1;txt(name,bx+11,by+18,16,s.name,al,{m});txt(l2,bx+11,by+33,12.5,s.data,al,{m});txt(l3,bx+11,by+47,12.5,s.data,al,{m})}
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
const sat1=t=>orb(.55-t*.03,W>=640?1.70:1.30,.34,.12);
function bodyAt(id,cx,cy,R,t,al){const b=BODY[id]||{},st=b.kind==='station',rc=id==='tarn-voidus'?'158,172,214':'198,178,146',ring=f=>{if(!b.ring)return;g.save();g.globalAlpha=al;g.translate(cx,cy);g.rotate(-.30);g.scale(1,.27);for(const[q,w,gs,a]of[[1.42,.10,[[.1,.9],[1.02,2.2],[2.45,3.1]],.5],[1.62,.17,[[.05,1.3],[1.42,2.5],[2.62,3.12]],.75],[1.86,.09,[[.3,1.7],[1.95,2.9]],.55]])for(const[u,v]of gs){g.strokeStyle=`rgba(${rc},${a})`;g.lineWidth=R*w;g.beginPath();g.arc(0,0,R*q,u+(f?0:Math.PI),v+(f?0:Math.PI));g.stroke()}g.restore()};
  ring(0);const s=Math.round(Math.min(1500,R*2*M*D));if(drawWorld(id,s,st?.3+t*.09:PH(id,t),0,t)){g.globalAlpha=al;g.drawImage(glc,cx-R*M,cy-R*M,R*2*M,R*2*M);g.globalAlpha=1}else if(!st)sprite(id,cx,cy,R,-2.58,al,.7);ring(1)}
function other(id,t,al){const c=rest(),b=BODY[id]||{};if(b.ring)c.R*=.74;const mo=(b.mo||[]).map(m=>({m,v:sat1(t)})),pt=v=>[c.x+v[0]*c.R,c.y-v[1]*c.R,v[2]],hid=v=>v[2]<0&&Math.hypot(v[0],v[1])<1.03,mr=c.R*.13,md=q=>{world(q.m);sprite(q.m,...pt(q.v).slice(0,2),mr,-2.58,al,.7)};
  const veille=f=>{if(id!=='frostmark-carcer')return;const v=sat1(t),q=pt(v);if((v[2]<0)===f)sprite('w-anselms-reach',q[0],q[1],c.R*.07,0,al,0)};
  if(OBJ[id])backdrop(id,c,t,al);veille(true);mo.filter(q=>q.v[2]<0).forEach(md);bodyAt(id,c.x,c.y,c.R,t,al);mo.filter(q=>q.v[2]>=0).forEach(md);veille(false);veil();
  const k=mo.filter(q=>!hid(q.v)).map(q=>[q.m,pt(q.v),mr,DOS[q.m].n,DOS[q.m].t,DOS[q.m].p,0]),vw=VIEW(PH(id,t));
  if(OBJ[id])for(const q of OBJ[id](t))if(q.lb){const w=q.lb[3]?V3.a(q.C,app(q.B,q.lb[3].map(v=>v*(q.lb[3].length?1:1)))):q.C;k.push([q.lb[4]||id,pt(w),c.R*q.lb[2],q.lb[0],q.lb[1],'',w[1]>0?-26:26])}
  for(const p of PLC[id]||[]){const v=app(vw,[Math.cos(p[4])*Math.sin(p[3]),Math.sin(p[4]),Math.cos(p[4])*Math.cos(p[3])]);if(v[2]>.12)k.push([p[0],pt(v.map(q=>q*(1+p[5]*.5))),Math.max(12,c.R*(id==='solferrum'?.30:Math.max(.07,p[5]*.62))),p[1],p[2],'',v[1]>.1?-30:26,sm(.12,.32,v[2])])}
  if(ORB[id])(id==='masalis'?ORB[id]:ORB[id].slice(0,1)).forEach((q,i)=>{const v=orbAt(q,t);if(!i&&!hid(v))k.push([id,pt(v),c.R*(id==='masalis'?.10:.15),id==='masalis'?'Augure orbital':'Fonderie orbitale',id==='masalis'?'Surveillance des troupeaux':'Alliages coulés en orbite','',0])});
  if(id==='tarn-voidus')k.push(['champ-tarn',[c.x-c.R*2.4,c.y+c.R*.5,1],7,'Champ de Tarn','Débris aux points trojans','',0]);
  if(id==='bastion-ashkar')k.push(['seuil-ashkar',[c.x+c.R*1.7,c.y-c.R*.5,1],7,'Seuil Ashkar','Translation militaire','',0]);
  if(id==='frostmark-carcer'){const v=sat1(t),q=pt(v);if(!hid(v))k.push(['frostmark-carcer',q,c.R*.09,'Station de veille','Siège administratif','de la colonie pénale',0])}
  labels(k,t,al,c)}

/* ===== le sous-secteur Cythonis : sept systèmes, six routes (textes de systeme.js) =====
   Le dossier ne donne pas de positions : seules les liaisons font foi, tout passe par Anselm's Reach. */
const SX=[   // clé, nom, monde principal, population, statut, x, z, hauteur, taille, rayon du dessin
['anselm',"Système Anselm's Reach",'Relais warp, 3 seuils','~800 M','Actif, saturé',-.20,-.14,.10,.9,17],
['cytherea','Système Cytherea',"11 planètes, 4 lunes","2 champs d'astéroïdes",'~103,4 Md civils',.44,.50,-.06,1.7,0],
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
let rift=null;
/* cam : z zoom, f avance du centrage vers Cytherea */
function sector(t,cam,L,al,rv){const{Rx}=L,sp=L.sp*1.06,zm=cam.z,s=ST(),R=Rx*.98;
  const at=(x,z,h=0)=>{return[x*R,z*sp*R,z]};
  const c0=SX.find(q=>q.k===sel.sys)||SX[1],f0=at(c0.x,c0.z,c0.h),ox=cam.cx-f0[0]*cam.f*zm,oy=cam.cy-f0[1]*cam.f*zm,S=v=>[ox+v[0]*zm,oy+v[1]*zm],P={};SX.forEach(q=>P[q.k]={...q,v:at(q.x,q.z,q.h),b:at(q.x,q.z,0)});
  if(rift){const w=Math.max(W*1.12,1300)*(1+(zm-1)*.10),h=w*720/1600;if(!cam.over){g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky()}g.globalAlpha=al*.95;g.globalCompositeOperation='lighter';g.drawImage(rift,L.cx-w*.5-(zm-1)*6,L.T*.47-h*.55,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const ys=W<1000?L.T*.40:L.T*.62,q=g.createLinearGradient(0,ys,0,W<1000?L.T*.55:L.T+30);q.addColorStop(0,'rgba(10,12,14,0)');q.addColorStop(1,'#0A0C0E');g.globalAlpha=al;g.fillStyle=q;g.fillRect(0,ys,W,H);g.globalAlpha=1}
  /* routes */
  const mids=[];RT.forEach(([a,b,n,d,st,bw],i)=>{const A=S(P[a].v),B=b?S(P[b].v):S(at(-.13,-1.12,.10)),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,bow=bw,mx=(A[0]+B[0])/2-dy*bow,my=(A[1]+B[1])/2+dx*bow,k=al*sm(.5+i*.16,1.2+i*.16,rv);if(k<.01)return;
    const red=st===2||st===3,sec=st===4;g.strokeStyle=red?`rgba(255,120,84,${.75*k})`:`rgba(255,196,110,${(sec?.75:st?.6:.85)*k})`;g.lineWidth=sec?1.5:st?1.4:1.9;g.setLineDash(sec?[2,5]:st===3?[3,9]:st===2?[7,7]:st===1?[10,6]:[]);g.beginPath();g.moveTo(...A);g.quadraticCurveTo(mx,my,...B);g.stroke();g.setLineDash([]);
    const qp=u=>[(1-u)*(1-u)*A[0]+2*u*(1-u)*mx+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*my+u*u*B[1]];
    if(!red)for(let j=0;j<(st?1:2);j++){let u=((t*(sec?.035:st?.05:.075)+j*.5+i*.23)%1);const back=(i+j)%2;if(back)u=1-u;const q=qp(u),w=qp(cl(u+(back?-.02:.02))),an=Math.atan2(w[1]-q[1],w[0]-q[0]),z=sec?3.2:4.6;g.save();g.translate(q[0],q[1]);g.rotate(an);g.fillStyle=`rgba(255,240,208,${(sec?.7:.95)*k*Math.min(1,12*u*(1-u))})`;g.beginPath();g.moveTo(z*1.5,0);g.lineTo(-z,z*.62);g.lineTo(-z*.5,0);g.lineTo(-z,-z*.62);g.closePath();g.fill();g.restore()}
    else{const q=qp(st===3?.55:.5),c=5;g.lineWidth=1.8;g.strokeStyle=`rgba(255,120,84,${k})`;g.beginPath();g.moveTo(q[0]-c,q[1]-c);g.lineTo(q[0]+c,q[1]+c);g.moveTo(q[0]+c,q[1]-c);g.lineTo(q[0]-c,q[1]+c);g.stroke()}
    if(n){const q=qp(st===3?.86:st===1?.36:a==='anselm'&&b==='tessine'?.58:.5);mids.push({x:q[0],y:q[1],n,d,red,k})}});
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
function sectorTags(o,t,al,L,rv){const it=SX.map(q=>{const[x,y]=o.S(o.P[q.k].v);return{id:'sys-'+q.k,x,y,r:q.i===1?L.Rx/ZS+6:q.m*1.4+6,v:q.i===1?.42:.62,ls:[q.n,q.ty,q.pop,q.i!==1?'':q.cl],red:q.i===6,big:q.i===1}});
  if(W<1000){it.forEach(i=>hit(i.id,i.x-26,i.y-22,i.x+26,i.y+18,1));it.forEach((i,j)=>txt(i.ls[0].slice(8),cl(i.x,50,W-50),BACK&&i.x<BACK.x+BACK.w+34&&i.y-i.r*.4-20<BACK.y+BACK.h?i.y+i.r*.4+17:i.y-i.r*.4-5,13,i.red?ST().warn:ST().name,al*sm(.4+j*.1,.9+j*.1,rv),{al:'center',halo:1}));
    const y0=L.T*.535,rh=(L.T-y0-14)/4,cw=W/2-14;SX.forEach((q,i)=>{const x=i<4?12:W/2+6,y=y0+(i%4)*rh;hit('sys-'+q.k,x,y,x+cw,y+rh);const k=al*sm(.5+i*.1,.9+i*.1,rv);txt(q.n.slice(8),x+2,y+rh*.36,14.5,q.i===6?ST().warn:ST().name,k,{max:cw-10});txt(q.ty,x+2,y+rh*.62,W<640?11.8:12.5,ST().data,k,{max:cw-10,m:W>=640});txt(q.pop,x+2,y+rh*.88,W<640?11.8:12.5,ST().data,k,{max:cw-10,m:W>=640})});return}
  /* noms des routes d'abord : ils occupent leur place, les étiquettes s'écartent */
  const rs=o.mids.map(m=>{g.font=`12.5px ${MF}`;const w=Math.max(g.measureText(m.n).width,g.measureText(m.d).width);return{x:cl(m.x-w/2,8,W-8-w),y:cl(m.y-29,16,L.T-60),w,h:28,m}});
  tags(it,'sec',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-44,sx:-99,sy:-99,sr:0,block:rs},it.map((_,i)=>i));
  rs.forEach((r,i)=>{if(/^Passages/.test(r.m.n))hit('contrebande',r.x-4,r.y-4,r.x+r.w+4,r.y+r.h+4);const c=r.m.red?ST().warn:HOV==='contrebande'&&/^Passages/.test(r.m.n)?'#FFF1D2':'#F3C27C',k=r.m.k*sm(1.4+i*.15,1.9+i*.15,rv),x=r.x+r.w/2;txt(r.m.n,x,r.y+11,12.5,c,k,{al:'center',halo:1,m:1});txt(r.m.d,x,r.y+24,12,ST().data,k*.95,{al:'center',halo:1,m:1})});
  {const lg=[['Route principale',[],'255,196,110',1.8],['Instable',[10,6],'255,196,110',1.3],['Contrebande',[2,5],'255,196,110',1.5],['Interdite ou coupée',[7,7],'255,120,84',1.4]];g.font=`12.5px ${MF}`;let w=0;for(const q of lg)w+=g.measureText(q[0]).width+62;let x=L.cx-w/2+10;for(const[n,d,c,z]of lg){g.strokeStyle=`rgba(${c},${al})`;g.lineWidth=z;g.setLineDash(d);g.beginPath();g.moveTo(x,L.T-27);g.lineTo(x+30,L.T-27);g.stroke();g.setLineDash([]);x+=37+txt(n,x+37,L.T-23,12.5,ST().data,al,{halo:1,m:1})+25}}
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
