import re
g=open('gl.js').read()
def rg(a,b,n=1):
    global g
    assert g.count(a)==n,(g.count(a),a[:80]);g=g.replace(a,b)
rg("x.bindTexture(x.TEXTURE_2D,x.createTexture());x.texImage2D","const tP=x.createTexture();x.bindTexture(x.TEXTURE_2D,tP);x.texImage2D")
rg("ak:x.getAttribLocation(B,'k')}}","ak:x.getAttribLocation(B,'k'),tP};\n  const G=GL.G=prog(VS,FSG);GL.ga=x.getAttribLocation(G,'a');GL.gu={};for(const n of['mode','rot','px','emis','mic','atm','T','E'])GL.gu[n]=x.getUniformLocation(G,n)}")
rg("function globe(cx,cy,R,t,al,orbiters){if(!GL){sprite('cytherea-prime',cx,cy,R,-2.4,al);return}","""function meshOn(){const{x}=GL;x.useProgram(GL.B);x.enable(x.DEPTH_TEST);for(const a of[GL.ap,GL.an,GL.ak])x.enableVertexAttribArray(a)}
function drawMesh(m,B,C,S,h,free){const{x}=GL;x.bindBuffer(x.ARRAY_BUFFER,m.b);x.vertexAttribPointer(GL.ap,3,x.FLOAT,false,36,0);x.vertexAttribPointer(GL.an,3,x.FLOAT,false,36,12);x.vertexAttribPointer(GL.ak,3,x.FLOAT,false,36,24);x.uniformMatrix3fv(GL.uB,false,B);x.uniform3fv(GL.uC,C);x.uniform1f(GL.uS,S);x.uniform1f(GL.uH,h);x.uniform1f(GL.uF,free?1:0);x.drawArrays(x.TRIANGLES,0,m.n)}
function globe(cx,cy,R,t,al,orbiters){if(!GL){sprite('cytherea-prime',cx,cy,R,-2.4,al);return}""")
i=g.index("  x.useProgram(GL.B);x.enable(x.DEPTH_TEST);for(const a of[GL.ap",g.index("function globe("));j=g.index("  draw(GL.hives",i)
g=g[:i]+"  meshOn();\n"+g[j:].replace("draw(GL.","drawMesh(GL.")
rg("uniform float haze;\nfloat h(","uniform float haze,free;\nfloat h(")
rg("float r2=dot(P.xy,P.xy);if(r2<1.&&","float r2=dot(P.xy,P.xy);if(free<.5&&r2<1.&&")
rg("if(haze<.5)lit=","if(free>.5)lit=1.;else if(haze<.5)lit=")
rg("uH:ub('haze'),","uH:ub('haze'),uF:ub('free'),")
open('gl.js','w').write(g)

s=open('sys.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep("if(!spr||r<.4)return;const[i,la]=TEX.meta[n];","if(!spr||r<.4)return;const sh=TEX.meta[n],tb=sh?null:thumb(n),la=sh?sh[1]:-2.58,i=sh?sh[0]:0;if(BODY[n]&&BODY[n].kind==='station'){if(tb){g.globalAlpha=al;g.drawImage(tb,x-r*2.4,y-r*2.4,r*4.8,r*4.8);g.globalAlpha=1}return}")
rep("g.drawImage(spr,i%4*176,(i>>2)*176,176,176,-r,-r,r*2,r*2);","if(sh)g.drawImage(spr,i%4*176,(i>>2)*176,176,176,-r,-r,r*2,r*2);else if(tb)g.drawImage(tb,-r,-r,r*2,r*2);else{g.fillStyle='#5b5650';g.beginPath();g.arc(0,0,r,0,TAU);g.fill()}")
# --- données des systèmes
i=s.index("const ALL=[BELT");j=s.index("function seed(){",i)
s=s[:i]+open('systems.js').read()+s[j:]
rep("const PL=[\n","const PL0=[\n")
# --- vue système, pour n'importe quel système
i=s.index("function system(t,cam,Lx){");j=s.index("/* ===== habillages",i);b=s[i:j]
def rb(a,c,n=1):
    global b
    assert b.count(a)==n,(b.count(a),a[:80]);b=b.replace(a,c)
rb("function system(t,cam,Lx){","function system(t,cam,Lx,SY=cur()){const cy0=SY.id==='cytherea';")
rb("P=PL.map(","P=SY.pl.map(");rb("const f=P[1],","const f=P[SY.fi],")
rb("p.i===1?ST().hot:o","p.i===SY.hi?ST().hot:o");rb("(p.i===1?1.4:1)})`","(p.i===SY.hi?1.4:1)})`");rb("g.lineWidth=p.i===1?1.4:1","g.lineWidth=p.i===SY.hi?1.4:1")
rb("const ta=an(PL[9]),half=fr=>{for(const p of PL)orbit(p,fr);dots(belt","const ta=cy0?an(SY.pl[9]):0,half=fr=>{for(const p of SY.pl)orbit(p,fr);if(cy0)dots(belt")
rb("dots(troj,ta,PL[9].a","if(cy0)dots(troj,ta,SY.pl[9].a")
rb("*(p.i?1:.55)","*(cy0&&!p.i?.55:1)");rb("if(p.i!==9)return;","if(!p.ring)return;");rb("if(!MOON[p.i])return;if(p.i===1)","if(!p.mo)return;if(p.k==='cytherea-prime')")
rb("p.i===1?cam.prime:dim,d);if(p.i===8&&","p.i===SY.fi?cam.prime:dim,d);if(p.seuil&&")
rb("const R=Math.max(9,Rx*.05)*zm;","const R=Math.max(9,Rx*.05)*zm*(SY.dead?.55:1);")
rb("rgba(255,196,110,${.6*dim})","rgba(${SY.dead?'170,150,160':'255,196,110'},${.6*dim})");rb("rgba(240,160,76,${.24*dim})","rgba(${SY.dead?'120,100,112':'240,160,76'},${.24*dim})");rb("rgba(220,130,60,0)","rgba(${SY.dead?'100,90,100':'220,130,60'},0)".replace("'rgba","`rgba"))
b=b.replace("'rgba(${SY.dead?'100,90,100':'220,130,60'},0)'","`rgba(${SY.dead?'100,90,100':'220,130,60'},0)`")
rb("rgba(255,248,224,${dim})","rgba(${SY.dead?'186,176,182':'255,248,224'},${dim})");rb("rgba(255,222,150,${dim})","rgba(${SY.dead?'140,128,136':'255,222,150'},${dim})");rb("rgba(238,158,70,${dim})","rgba(${SY.dead?'92,82,90':'238,158,70'},${dim})")
rb("aq=at(4.363,1.14)","aq=cy0?at(an(SY.pl[1])-.10,1.14):[0,0]");rb("half(true);const bv","half(true);const gt=(SY.gates||[]).map(a=>{const v=at(a,1.1),q=S(v[0],v[1]);g.globalAlpha=dim;g.strokeStyle='rgb(255,214,140)';g.lineWidth=1.3;const z=6*Math.min(zm,1.6);g.beginPath();g.moveTo(q[0]-z,q[1]);g.lineTo(q[0],q[1]-z);g.lineTo(q[0]+z,q[1]);g.lineTo(q[0],q[1]+z);g.closePath();g.stroke();g.globalAlpha=1;return q});const bv")
rb("return{P,S,at,ox,oy,","return{P,S,at,ox,oy,SY,gt,")
s=s[:i]+b+s[j:]
rep("const warn=p=>p.i===7?","const warn=p=>p.red?")
i=s.index("function numTag(");j=s.index("/* 2. auspex",i)
s=s[:i]+"""const hit=(id,x0,y0,x1,y1,z=0)=>{if(id)HIT.push({id,x0,y0,x1,y1,z})};
function numTag(p,o,al){const[x,y]=o.S(p.x,p.y);txt(p.num,x,y-p.r-6,13,warn(p)||ST().name,al,{al:'center',halo:1});hit(p.k,x-20,y-p.r-20,x+20,y+20,1)}
function phone(o,_,al,L,t){const y0=L.T*.535,all=o.SY.list,nr=Math.max(4,Math.ceil(all.length/2)),rh=Math.min(44,(L.T-y0-14)/nr),s=ST(),cw=W/2-14;for(const p of o.P)numTag(p,o,al);
  all.forEach((p,i)=>{const x=i<nr?12:W/2+6,y=y0+(i%nr)*rh,k=al*sm(.5+i*.09,.9+i*.09,t);hit(p.k||p.id,x,y,x+cw,y+rh);txt((p.num?p.num+' · ':'')+p.n,x+2,y+rh*.42,13.5,warn(p)||s.name,k,{max:cw-10});txt(p.ty.replace(' du système','')+(cw>300&&p.pop?' · '+p.pop+(p.sat?' · + '+p.sat:''):''),x+2,y+rh*.80,cw>300?12.5:11.5,s.data,k,{max:cw-10,m:W>=640})})}
function cap(L,al,y,h){txt(h.join('   ·   '),L.cx,y,14,ST().data,al,{al:'center',halo:1,m:ST().mono,max:W-40})}
"""+s[j:]
rep("const AQ={k:'',num:''","const AQ={k:'',id:'seuil-aquila',num:''")
rep("const BELT={k:'',num:''","const BELT={k:'',id:'ceinture-kharvos',num:''")
rep('const n=(j*(B.rot?5:1)+(B.rot||0))%it.length;','const n=(j*(B.rot?(it.length%5?5:it.length%3?3:7):1)+(B.rot||0))%it.length;')
rep("key=W+'x'+L0()","key=W+'x'+L0()+it.map(i=>i.id).join()")
rep("['tessine','cytherea','','',4,.13]","['tessine','cytherea','Passages de contrebande','Lents, non cartographiés',4,.13]")
rep("['Secondaire',[2,5]","['Contrebande',[2,5]")
rep("disc.push({x:B.sx-B.sr,","if(BACK)disc.push(BACK);disc.push({x:B.sx-B.sr,")
rep("rs.forEach((r,i)=>{const c=r.m.red?ST().warn:'#F3C27C',","rs.forEach((r,i)=>{if(/^Passages/.test(r.m.n))hit('contrebande',r.x-4,r.y-4,r.x+r.w+4,r.y+r.h+4);const c=r.m.red?ST().warn:HOV==='contrebande'&&/^Passages/.test(r.m.n)?'#FFF1D2':'#F3C27C',")
rep("/* st : 0 principale, 1 instable, 2 interdite, 3 coupée, 4 secondaire","/* st : 0 principale, 1 instable, 2 interdite, 3 coupée, 4 contrebande")
rep("cl(i.x,50,W-50),i.y-i.r*.4-5,13,","cl(i.x,50,W-50),BACK&&i.x<BACK.x+BACK.w+34&&i.y-i.r*.4-20<BACK.y+BACK.h?i.y+i.r*.4+17:i.y-i.r*.4-5,13,")
# --- étiquettes cliquables, survol
rep("rgb(${s.line})`;\n    g.globalAlpha=k*.9;g.strokeStyle=col;g.lineWidth=i.big?1.8:1.2;","rgb(${s.line})`,on=i.id&&i.id===HOV;\n    {const bx=sx>0?lx:lx-i.w;hit(i.id,bx-6,ly-17,bx+i.w+6,ly+i.h-14);hit(i.id,i.x-r-4,i.y-rv2-4,i.x+r+4,i.y+rv2+4,1);if(on){g.globalAlpha=k*.16;g.fillStyle='#FFC46A';g.fillRect(bx-6,ly-17,i.w+12,i.h+3);g.globalAlpha=1}}\n    g.globalAlpha=k*.9;g.strokeStyle=on?'#FFF1D2':col;g.lineWidth=on||i.big?1.9:1.2;")
i=s.index("function ausp(o,t,al,L,rv){");j=s.index("/* place les étiquettes",i)
s=s[:i]+"""function ausp(o,t,al,L,rv){const SY=o.SY,cy0=SY.id==='cytherea',it=[...o.P,...(cy0?[BELT,AQ]:[])].map(p=>{const[x,y]=p.k?o.S(p.x,p.y):p===BELT?o.belt:o.aq;
    return{id:p.k||p.id,x,y,r:p.k?p.r*(p.ring?1.5:1)+4:p===BELT?5:11,ls:[(p.num?p.num+' ':'')+p.n,p.ty.replace(', capitale du système',', capitale'),p.pop,p.sat&&'+ '+p.sat],red:p.red,mark:p===AQ}});
  if(SY.gates)it.push({id:SY.main,x:o.gt[0][0],y:o.gt[0][1],r:9,ls:['Seuils Mandeville','Trois points de translation'],mark:1});
  tags(it,'sys',t,rv,al,{x0:8,x1:W-8,y0:20,y1:L.T-28,sx:L.cx,sy:L.cy,sr:L.Rx*.05+4},cy0?[1,4,7,2,9,5,10,3,8,0,6,11,12]:it.map((_,i)=>i));cap(L,al,L.T-4,SY.head)}

"""+s[j:]
# --- vue planète : HIT + générique
rep("function lab(x,y,r,sd,name,l2,l3,al,dy=0){","function lab(id,x,y,r,sd,name,l2,l3,al,dy=0){")
rep("cut(bx,by,w,h,6);g.fillStyle='rgba(16,12,8,.78)'","hit(id,bx,by,bx+w,by+h);hit(id,x-c,y-c,x+c,y+c,1);const on=id&&id===HOV;cut(bx,by,w,h,6);g.fillStyle=on?'rgba(70,48,20,.92)':'rgba(16,12,8,.78)'")
i=s.index("  const k=[!hid(vo)&&[vp");j=s.index("/* ===== le sous-secteur",i)
s=s[:i]+"""  labels([!hid(vo)&&['voidhold',vp,c.R*.27,'Voidhold','Chantier naval','~9 M civils',0],!hid(mo)&&['cytherea-minor',mp,mr,'Cytherea Minor','Lune industrielle','~900 M civils',0],!hid(sh)&&['voidhold',sp,c.R*.13,'Escadre de Picket','Flotte système, basée à Voidhold','',0],
    fd[2]>.05&&['trone-fer-blanc',fp,9,'Flèche Primaire','Siège du Conseil Système','',-26,sm(.05,.2,fd[2])],wl[2]>.25&&['plaine-de-verre',wp,11,'Plaine de Verre','Emplacement du Nœud','',30,sm(.25,.45,wl[2])]],t,al,c)}
function labels(k,t,al,c){k=k.filter(Boolean);if(!k.length)return;const side=p=>p[0]<c.x?-1:1;for(const q of k)hit(q[0],q[1][0]-q[2]-5,q[1][1]-q[2]-5,q[1][0]+q[2]+5,q[1][1]+q[2]+5,1);
  if(W<1000){const i=Math.floor(t/3.4)%k.length,h=t/3.4%1,q=k[i];lab(q[0],q[1][0],q[1][1],q[2]*.8,side(q[1]),q[3],q[4],q[5],al*sm(0,.12,h)*(1-sm(.9,1,h))*(q[7]??1),q[1][1]<c.y?-44:44);return}
  for(const sd of[-1,1]){const q=k.filter(o=>side(o[1])===sd);q.forEach(o=>o.y=o[1][1]+o[6]);q.sort((a,b)=>a.y-b.y);for(let n=0;n<40;n++)for(let i=1;i<q.length;i++){const d=58-(q[i].y-q[i-1].y);if(d>0){q[i].y+=d/2;q[i-1].y-=d/2}}q.forEach(o=>o[6]=o.y-o[1][1])}
  k.forEach((q,i)=>lab(q[0],q[1][0],q[1][1],q[2],side(q[1]),q[3],q[4],q[5],al*sm(.3+i*.3,.8+i*.3,t-1.4)*(q[7]??1),q[6]))}
/* tout autre monde : surface, lunes, lieux du dossier */
const PLC={'solferrum':['gueules-solferrum','Gueules de Solferrum',0,-.305],'ossiana':['cathedrale-saint-vhalen','Cathédrale-Montagne',-.37,.26],'naogeth':['ruche-sepulcre','Ruche Sépulcre',-.42,-.12],'bastion-ashkar':['redoute-ashkar',"Redoute d'Ashkar",.226,.20],'echos-shard':['faille-echo',"Faille d'Écho",.24,.05]};
const sat1=t=>orb(.55-t*.03,W>=640?1.70:1.30,.34,.12);
function bodyAt(id,cx,cy,R,t,al){const b=BODY[id]||{},st=b.kind==='station',rc=id==='tarn-voidus'?'158,172,214':'198,178,146',ring=f=>{if(!b.ring)return;g.save();g.globalAlpha=al;g.translate(cx,cy);g.rotate(-.30);g.scale(1,.27);for(const[q,w,gs,a]of[[1.42,.10,[[.1,.9],[1.02,2.2],[2.45,3.1]],.5],[1.62,.17,[[.05,1.3],[1.42,2.5],[2.62,3.12]],.75],[1.86,.09,[[.3,1.7],[1.95,2.9]],.55]])for(const[u,v]of gs){g.strokeStyle=`rgba(${rc},${a})`;g.lineWidth=R*w;g.beginPath();g.arc(0,0,R*q,u+(f?0:Math.PI),v+(f?0:Math.PI));g.stroke()}g.restore()};
  ring(0);const s=Math.round(Math.min(1500,R*2*M*D));if(drawWorld(id,s,(st?.3:0)+t*(st?.09:.035))){g.globalAlpha=al;g.drawImage(glc,cx-R*M,cy-R*M,R*2*M,R*2*M);g.globalAlpha=1}else if(!st)sprite(id,cx,cy,R,-2.58,al,.7);ring(1)}
function other(id,t,al){const c=rest(),b=BODY[id]||{};if(b.ring)c.R*=.74;const mo=(b.mo||[]).map(m=>({m,v:sat1(t)})),pt=v=>[c.x+v[0]*c.R,c.y-v[1]*c.R,v[2]],hid=v=>v[2]<0&&Math.hypot(v[0],v[1])<1.03,mr=c.R*.13,md=q=>{world(q.m);sprite(q.m,...pt(q.v).slice(0,2),mr,-2.58,al,.7)};
  const veille=f=>{if(id!=='frostmark-carcer')return;const v=sat1(t),q=pt(v);if((v[2]<0)===f)sprite('w-anselms-reach',q[0],q[1],c.R*.07,0,al,0)};
  veille(true);mo.filter(q=>q.v[2]<0).forEach(md);bodyAt(id,c.x,c.y,c.R,t,al);mo.filter(q=>q.v[2]>=0).forEach(md);veille(false);veil();
  const k=mo.filter(q=>!hid(q.v)).map(q=>[q.m,pt(q.v),mr,DOS[q.m].n,DOS[q.m].t,DOS[q.m].p,0]),p=PLC[id];
  if(p){const v=app(mul(rZ(TILT),rY(-t*.035)),[Math.cos(p[3])*Math.sin(p[2]),Math.sin(p[3]),Math.cos(p[3])*Math.cos(p[2])]);if(v[2]>.15)k.push([p[0],pt(v),11,p[1],DOS[p[0]].t,'',-24,sm(.15,.35,v[2])])}
  if(id==='tarn-voidus')k.push(['champ-tarn',[c.x-c.R*2.4,c.y+c.R*.5,1],7,'Champ de Tarn','Débris aux points trojans','',0]);
  if(id==='bastion-ashkar')k.push(['seuil-ashkar',[c.x+c.R*1.7,c.y-c.R*.5,1],7,'Seuil Ashkar','Translation militaire','',0]);
  if(id==='frostmark-carcer'){const v=sat1(t),q=pt(v);if(!hid(v))k.push(['frostmark-carcer',q,c.R*.09,'Station de veille','Siège administratif','de la colonie pénale',0])}
  labels(k,t,al,c)}

"""+s[j:]
rep("side=p=>p[0]<c.x?-1:1;\n  labels([","zz=0;\n  labels([")
# --- sous-secteur : cible quelconque, une seule version
s=re.sub(r"\n  if\(sv===1\).*?g\.restore\(\)\}\n  if\(sv===2\)[^\n]*\n","\n",s,flags=re.S)
s=re.sub(r"\n    if\(sv===2\)\{const b=S\(q\.b\)[^\n]*","",s)
rep("const c0=SX[1],f0","const c0=SX.find(q=>q.k===sel.sys)||SX[1],f0")
rep("if(sv===3&&rift){","if(rift){");rep("g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky();g.globalAlpha=al*.95;","if(!cam.over){g.fillStyle='#0A0C0E';g.fillRect(0,0,W,H);sky()}g.globalAlpha=al*.95;")
rep("g.fillStyle=q;g.fillRect(0,ys,W,H)}","g.globalAlpha=al;g.fillStyle=q;g.fillRect(0,ys,W,H);g.globalAlpha=1}")
rep("yaw=sv===2?.10*Math.sin(t*.13)-.12:0,ca=Math.cos(yaw),sa=Math.sin(yaw),","");rep("const X=x*ca-z*sa,Z=x*sa+z*ca;return[X*R,Z*sp*R-(sv===2?h*R*.62:0),Z]","return[x*R,z*sp*R,z]")
rep("bow=sv===2?bw*.35:bw","bow=bw");rep("*(me?1-cam.hide:1);if(k<.01)continue;","*(q.k===c0.k?1-cam.hide:1);if(k<.01)continue;")
rep("return{x,y,r:q.i===1?","return{id:'sys-'+q.k,x,y,r:q.i===1?");rep("sv===3&&q.i!==1?'':q.cl","q.i!==1?'':q.cl");rep("let sv=3,rift=null;","let rift=null;")
rep("SX.forEach((q,i)=>{const x=i<4?12:W/2+6,y=y0+(i%4)*rh,","SX.forEach((q,i)=>{const x=i<4?12:W/2+6,y=y0+(i%4)*rh;hit('sys-'+q.k,x,y,x+cw,y+rh);const ")
rep("  if(W<1000){it.forEach((i,j)=>txt(","  if(W<1000){it.forEach(i=>hit(i.id,i.x-26,i.y-22,i.x+26,i.y+18,1));it.forEach((i,j)=>txt(")
i=s.index("/* ===== enchaînement");s=s[:i]+open('nav.js').read()
assert 'sv' not in re.findall(r"\bsv\b",s),1
open('map.js','w').write(s)
