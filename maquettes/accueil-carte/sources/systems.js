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
