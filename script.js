/* ============================================================
   CONFIGURATION SUPABASE — À COMPLÉTER
   Remplace la valeur de SUPA_KEY ci-dessous par ta clé
   « Publishable » (elle commence par sb_publishable_...).
   L'URL de ton projet est déjà renseignée.
   ============================================================ */
const SUPA_URL = "https://jhkoamrjshnyucupnejm.supabase.co";
const SUPA_KEY = "sb_publishable_RKw8L8_BVgNp3-0D49ITEQ_5mLMZ4PZ";

let sb=null;
function gateMsg(t){const m=document.getElementById('gate-msg');if(m)m.textContent=t||'';}
function showApp(on){
  const g=document.getElementById('gate');
  if(on){ g.classList.add('hidden'); document.body.classList.remove('locked'); }
  else { g.classList.remove('hidden'); document.body.classList.add('locked'); }
}
/* garde-fou : rejette une promesse qui ne se résout pas dans le délai imparti,
   pour ne jamais rester figé sur "Connexion…" si Supabase/le réseau ne répond pas */
function withTimeout(promise, ms, label){
  return Promise.race([
    promise,
    new Promise((_,rej)=>setTimeout(()=>rej(new Error(label||'timeout')), ms))
  ]);
}
let LOGIN_BUSY=false;
async function doLogin(){
  if(!sb||LOGIN_BUSY) return;
  const email=(document.getElementById('g-email').value||'').trim();
  const pass=document.getElementById('g-pass').value||'';
  if(!email||!pass){ gateMsg("Renseigne ton e-mail et ton mot de passe."); return; }
  LOGIN_BUSY=true;
  gateMsg("Connexion…");
  try{
    const {error}=await withTimeout(sb.auth.signInWithPassword({email,password:pass}), 10000, 'login-timeout');
    gateMsg(error ? "E-mail ou mot de passe incorrect." : "");
  } catch(e){
    gateMsg("La connexion met trop de temps ou a échoué. Vérifie ta connexion et réessaie.");
  } finally {
    LOGIN_BUSY=false;
  }
}
async function doLogout(){ if(sb) await sb.auth.signOut(); }

let ME={role:null,factions:[],progress:{}}; let ALLPROG={}; let CUR=routeFromHash();
/* Chargement de la progression : on lit tout dans des variables temporaires et on ne remplace ME
   qu'après une lecture complète réussie. Une relecture (retour d'onglet) ne doit jamais vider les compteurs. */
let LOAD_SEQ=0, LOAD_DONE=0;
const EDITS={}, UNSAVED={};   // modifications locales par faction
async function loadMe(uid){
  const seq=++LOAD_SEQ, before=Object.assign({},EDITS);
  if(ME.uid!==uid){   // autre compte : rien à conserver
    ME={uid:uid,role:null,factions:[],progress:{}}; ALLPROG={};
    Object.keys(UNSAVED).forEach(function(k){ delete UNSAVED[k]; });
  }
  const prof=await sb.from('profiles').select('role,factions').eq('id',uid).single();
  if(prof.error) throw prof.error;
  const mine=await sb.from('hero_progress').select('faction,data').eq('user_id',uid);
  if(mine.error) throw mine.error;
  const next={uid:uid,role:prof.data.role,factions:prof.data.factions||[],progress:{}}, others={};
  (mine.data||[]).forEach(function(r){ next.progress[r.faction]=r.data||{}; });
  if(next.role==='admin'){
    const all=await sb.from('hero_progress').select('user_id,faction,data');
    if(all.error) throw all.error;
    (all.data||[]).forEach(function(r){
      if(r.user_id===uid) return;                       // ignorer mes propres lignes (bac à sable)
      if(next.factions.indexOf(r.faction)>=0) return;   // pas mes factions
      others[r.faction]=r.data||{};
    });
  }
  if(seq<LOAD_DONE || ME.uid!==uid) return;             // une lecture plus récente est déjà passée
  LOAD_DONE=seq;
  Object.keys(ME.progress).forEach(function(f){         // un clic pendant la lecture ou non enregistré prime
    if(UNSAVED[f] || EDITS[f]!==before[f]) next.progress[f]=ME.progress[f];
  });
  ME=next; ALLPROG=others;
}
function saveWarning(t){
  let el=document.getElementById('saveWarn');
  if(!t){ if(el) el.remove(); return; }
  if(!el){
    el=document.createElement('div'); el.id='saveWarn'; el.setAttribute('role','alert');
    el.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;padding:10px 14px;background:#1c1410;color:#EBD9C0;border:1px solid #B5533C;border-radius:2px;text-align:center';
    document.body.appendChild(el);
  }
  el.textContent=t;
}
let ADMIN_VIEW='sandbox';   // 'sandbox' : édition test · 'supervise' : progression réelle des joueurs (lecture seule)
function heroMode(id){
  const own=(ME.factions||[]).indexOf(id)>=0;
  if(ME.role==='admin'){
    if(own) return 'edit';                            // mes propres factions : toujours éditables
    return ADMIN_VIEW==='sandbox' ? 'edit' : 'view';  // les autres : selon le toggle
  }
  if(own) return 'edit';
  return 'static';
}
function renderAdminToggle(){
  const na=document.getElementById('navAtelier'); if(na) na.style.display = ME.role==='admin' ? '' : 'none';   // onglet Atelier : admin seulement
  const b=document.getElementById('adminToggle'); if(!b) return;
  if(ME.role!=='admin'){ b.hidden=true; return; }
  b.hidden=false;
  const sandbox=ADMIN_VIEW==='sandbox';
  b.textContent = sandbox ? 'Bac à sable' : 'Supervision';
  b.title = sandbox
    ? 'Mode test — édite les effets sans toucher la progression réelle. Cliquer pour superviser la progression réelle des joueurs.'
    : 'Supervision — progression réelle des joueurs, en lecture seule. Cliquer pour repasser en bac à sable.';
  b.setAttribute('aria-pressed', sandbox ? 'true' : 'false');
  b.classList.toggle('is-supervise', !sandbox);
}
function toggleAdminView(){
  ADMIN_VIEW = ADMIN_VIEW==='sandbox' ? 'supervise' : 'sandbox';
  renderAdminToggle();
  if(CUR && CUR.indexOf('/factions/')===0) go(CUR,{keepScroll:true});   // re-render la faction affichée
}
async function onSession(session){
  if(session){
    try{
      await withTimeout(loadMe(session.user.id), 12000, 'loadme-timeout');
      if(!Object.keys(UNSAVED).length) saveWarning('');
    }catch(e){ saveWarning("Progression non rechargée. Vérifie ta connexion, puis recharge la page."); }
    renderAdminToggle();
    showApp(true); go(CUR,{keepScroll:true});
  }
  else { ME={role:null,factions:[],progress:{}}; renderAdminToggle(); showApp(false); }
}
function canTrack(id){ return ME.role==='admin' || (ME.factions||[]).indexOf(id)>=0; }
async function saveProgress(fac){
  if(!sb||!ME.progress[fac]) return;
  const stamp=EDITS[fac];
  try{
    const {data:{user}}=await sb.auth.getUser(); if(!user) throw new Error('no-user');
    const {error}=await sb.from('hero_progress').upsert({user_id:user.id,faction:fac,data:ME.progress[fac],updated_at:new Date().toISOString()},{onConflict:'user_id,faction'});
    if(error) throw error;
    if(EDITS[fac]===stamp) delete UNSAVED[fac];
    if(!Object.keys(UNSAVED).length) saveWarning('');
  }catch(e){ saveWarning("Modification non enregistrée. Vérifie ta connexion, puis clique à nouveau."); }
}
function paintEntry(row){
  const fac=row.dataset.fac,key=row.dataset.key,seuil=parseInt(row.dataset.seuil,10)||1;
  const c=(ME.progress[fac]&&ME.progress[fac][key])||0;
  row.classList.toggle('unlocked',c>=seuil);
  const v=row.querySelector('.cval'); if(v)v.textContent=c;
}
function updateCrown(fac){
  const crown=document.querySelector('.hrow.crown[data-fac="'+fac+'"]'); if(!crown) return;
  const rows=[].slice.call(document.querySelectorAll('.hrow.track[data-kind="v"][data-fac="'+fac+'"]'));
  const n=rows.filter(function(r){return r.classList.contains('unlocked');}).length, on=n>=3;
  crown.classList.toggle('unlocked',on); crown.classList.toggle('locked',!on);
  const st=crown.querySelector('.crownstate'); if(st)st.textContent = on?'✦ Couronnement débloqué — 3 titres obtenus':('Verrouillé — '+Math.min(n,3)+'/3 titres requis');
}
function buildRecap(fac, prog){
  const host=document.getElementById('recap-'+fac); if(!host) return;
  const h=HEROTABLE[fac]; if(!h) return; prog=prog||ME.progress[fac]||{};
  const actV=h.voie.filter(function(r,i){return (prog['v'+i]||0)>=(parseInt(r.seuil,10)||1);}).map(function(r){return r.titre;});
  const actM=h.malus.filter(function(r,i){return (prog['m'+i]||0)>=(parseInt(r.seuil,10)||1);}).map(function(r){return r.titre;});
  const crownOn=h.voie.filter(function(r,i){return (prog['v'+i]||0)>=(parseInt(r.seuil,10)||1);}).length>=3;
  let f='<div class="recap-h">État actuel</div><div class="recap-cols">';
  f+='<div class="recap-col"><span class="rc-lab">Faveurs actives</span>';
  if(actV.length||crownOn){ f+='<ul>'+actV.map(function(t){return '<li>'+t+'</li>';}).join(''); if(crownOn)f+='<li class="crownli">'+h.couronnement.titre+' — couronnement</li>'; f+='</ul>'; }
  else f+="<em>Aucune pour l'instant.</em>";
  f+='</div><div class="recap-col malus"><span class="rc-lab">Fardeaux subis</span>';
  if(actM.length) f+='<ul>'+actM.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>';
  else f+="<em>Aucun pour l'instant.</em>";
  f+='</div></div>';
  host.innerHTML=f;
}
function adjustEntry(row,delta){
  const fac=row.dataset.fac,key=row.dataset.key,seuil=parseInt(row.dataset.seuil,10)||1;
  ME.progress[fac]=ME.progress[fac]||{};
  const old=ME.progress[fac][key]||0;
  let c=old+delta; if(c<0)c=0;
  const crownEl=document.querySelector('.hrow.crown[data-fac="'+fac+'"]');
  const wasU=row.classList.contains('unlocked'), wasC=!!(crownEl&&crownEl.classList.contains('unlocked'));
  ME.progress[fac][key]=c;
  EDITS[fac]=(EDITS[fac]||0)+1; UNSAVED[fac]=true;
  paintEntry(row);
  updateCrown(fac); buildRecap(fac); saveProgress(fac);
  // effets de faction (fx-custodes.js) : ne fait rien si le module est absent
  if(window.CytFX) window.CytFX.onAdjust(row, delta, wasU, row.classList.contains('unlocked'), wasC, !!(crownEl&&crownEl.classList.contains('unlocked')), old, c);
}
function initAuth(){
  if(!window.supabase){ gateMsg("Service indisponible (connexion internet ?)."); return; }
  if(!SUPA_KEY || SUPA_KEY.indexOf('sb_')!==0){ gateMsg("Configuration à compléter dans le fichier (clé Supabase)."); return; }
  sb=window.supabase.createClient(SUPA_URL,SUPA_KEY);
  withTimeout(sb.auth.getSession(), 8000, 'session-timeout')
    .then(({data})=>onSession(data.session))
    .catch(()=>{ showApp(false); gateMsg("Impossible de vérifier la session. Recharge la page."); });
  sb.auth.onAuthStateChange((_e,s)=>onSession(s));
  const b=document.getElementById('g-login'); if(b) b.addEventListener('click',doLogin);
  const p=document.getElementById('g-pass'); if(p) p.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});
  const o=document.getElementById('logoutBtn'); if(o) o.addEventListener('click',e=>{e.preventDefault();doLogout();});
  const at=document.getElementById('adminToggle'); if(at) at.addEventListener('click',e=>{e.preventDefault();toggleAdminView();});
}
/* ------------------------------------------------------------
   CORRECTIF — resynchro de session après bfcache / retour navigateur
   Quand la page est restaurée depuis le cache de navigation
   (bouton précédent, onglet resté inactif), le script ne rejoue pas
   son initialisation : on force donc une relecture de la session
   Supabase pour éviter un écran de connexion figé sur "Connexion…".
   ------------------------------------------------------------ */
function resyncSession(){
  if(!sb) return;
  withTimeout(sb.auth.getSession(), 8000, 'resync-timeout')
    .then(({data})=>onSession(data.session))
    .catch(()=>{});
}
window.addEventListener('pageshow', function(e){
  if(e.persisted){ if(sb) resyncSession(); else location.reload(); }
});
document.addEventListener('visibilitychange', function(){
  if(document.visibilityState==='visible') resyncSession();
});

const FACTIONS = [
  { id:"necrons", name:"Les Éveillés", real:"Necrons — Dynastie inconnue", tag:"Xenos · Métal endormi", c:"#4FCF8A",
    lore:["Le Nœud n'a pas réveillé la dynastie : il l'a appelée. Sous la poussière de Cytherea, des légions de métal redressent la tête après des éons de stase, mues par un protocole que même leurs seigneurs-liches ne reconnaissent pas. Ils ne défendent pas un territoire. Ils répondent à une convocation.",
      "Là où ils passent, la lumière prend une teinte verte et froide, et les machines impériales se taisent comme par déférence. Les Éveillés ne haïssent pas les vivants — ils les classent."],
    leader:{name:"SZARETH", title:"le Premier Réveillé · Phaeron sans dynastie", bio:"Premier à s'être dressé quand la note a retenti, Szareth gouverne une légion qui n'apparaît dans aucune archive. Il avance vers le Nœud avec la certitude tranquille de celui qui se souvient d'une chose que la galaxie a oubliée.", traits:["Protocole inconnu","Indéfait depuis 60 M d'années"]},
    role:"Gardiens involontaires du Nœud : la faction qui en sait le plus, et qui en dira le moins." },
  { id:"red-choir", name:"Le Chœur Rouge", real:"World Eaters — Le Chœur Rouge", tag:"Chaos · Khorne", c:"#E2423E",
    lore:["Ils sont arrivés en silence — et c'est ce silence qui terrifie. Le Chœur Rouge a fait vœu de mutisme rituel jusqu'à ce que la note du Nœud se taise, et leurs gorges scellées rendent leur furie plus pure, plus totale. Pas de cri de guerre. Seulement le travail des chaînes et des haches.",
      "Khorne ne demande pas pourquoi le sang coule, seulement qu'il coule. Mais quelque chose, à Cytherea, a transformé la soif du Chœur en pèlerinage."],
    leader:{name:"VORTAK", title:"Gorge-Close · Maître du Chœur", bio:"Il n'a pas prononcé un mot depuis trois campagnes. Ses ordres passent par le geste, la lame, le regard. On dit que le jour où Vortak rompra le silence, ce sera pour hurler le nom de ce qui dort sous Cytherea.", traits:["Vœu de silence","Jamais vaincu en duel"]},
    role:"La marée qui ne négocie pas. Leur progression dicte le rythme brutal de la campagne." },
  { id:"treizieme-cantique", name:"Le Treizième Cantique", real:"Emperor's Children — Le Treizième Cantique", tag:"Chaos · Slaanesh", c:"#B97FDD",
    lore:["Si le Chœur Rouge s'est tu, le Treizième Cantique est venu pour écouter. La résonance du Nœud est, pour eux, la plus parfaite des sensations jamais offertes à la galaxie. Ils ne veulent pas la détruire. Ils veulent la posséder, la prolonger, s'y noyer.",
      "Leurs guerres sont des compositions. Chaque assaut module la douleur et l'extase comme un mouvement de symphonie, et leurs armes soniques font éclater la chair en accords."],
    leader:{name:"SIGRIM LE FOURBE", title:"l'Archisonneur · Maître de chapelle", bio:"Première oreille du Cantique, Sigrim le Fourbe entend dans la note du Nœud une œuvre inachevée qu'il compte terminer. Sa arme sonique, dit-on, a déjà fait s'agenouiller des compagnies entières d'extase et d'effroi mêlés.", traits:["Oreille parfaite","Arme sonique unique"]},
    role:"Les seuls à comprendre le Nœud comme une œuvre. Cela les rend imprévisibles — et patients." },
  { id:"custodes", name:"La Garde Cytheréenne", real:"Adeptus Custodes", tag:"Imperium · Talons d'or", c:"#DDB64F",
    lore:["Que des Custodes aient quitté Terra pour un système oublié dit assez la gravité de ce qui s'éveille. Ils ne sont qu'une poignée — mais chacun vaut une compagnie, et chacun sait précisément ce que le Nœud menace de défaire.",
      "Ils ne partagent rien, n'expliquent rien, ne reculent pas. Là où l'Astra Militarum tient des lignes, les Custodes tiennent des principes."],
    leader:{name:"AELRIC", title:"Capitaine-Bouclier · Porteur du Verdict", bio:"Envoyé de Terra avec un ordre scellé que nul autre n'a lu, Aelric agit comme s'il connaissait déjà la fin de cette campagne. Sa lame, le Verdict, n'a jamais tranché deux fois la même cause.", traits:["Serment de Terra","Connaît le secret du Nœud"]},
    role:"L'épée de l'Imperium et son secret. Ils savent quelque chose que Krieg ignore." },
  { id:"krieg", name:"La 88e de Krieg", real:"Death Korps of Krieg", tag:"Imperium · Astra Militarum", c:"#A9AE72",
    lore:["On ne les a pas envoyés vaincre. On les a envoyés durer. La 88e Compagnie de siège creuse Cytherea comme elle creuse toujours : en chiffrant le terrain en mètres et en morts, en transformant chaque crête en tranchée et chaque tranchée en cercueil patient.",
      "Ils ne questionnent pas le Nœud, ni les Talons d'or qui marchent à leurs côtés sans leur parler. Le devoir n'a pas besoin de comprendre."],
    leader:{name:"MARÉCHAL DE SIÈGE KESSLER", title:"Commandant de la 88e", bio:"On ignore son visage, comme celui de tous les siens. Kessler tient un registre où chaque mètre de Cytherea est inscrit au prix exact de vies qu'il a coûté. Il compte. Il avance. Il ne recule pas.", traits:["Ne recule jamais","Compte chaque mètre"]},
    role:"La colonne vertébrale humaine de la campagne. Ce qu'ils paient se compte en chiffres." },
];

const ACTS = [
  { id:"1", num:"Acte I", title:"L'Appel", locked:false,
    teaser:"La note s'éveille. Cinq armées convergent vers un système qui n'aurait jamais dû compter.",
    lore:["La première résonance n'a duré qu'un battement de cœur. Assez pour que, d'un bout à l'autre du système, cinq forces lèvent la tête en même temps. Le Mechanicus, lui, a déjà compris qu'il avait ouvert quelque chose qu'il ne savait pas refermer.",
      "Cytherea n'est plus un nom oublié. C'est un point de convergence, et la course vers le Nœud a commencé avant que quiconque en saisisse l'enjeu."],
    state:["La Plaine de Verre est tombée aux mains du Chœur Rouge ; la 88e de Krieg s'y est saignée pour rien.","Les Éveillés progressent sans bruit vers la Ruche Sépulcre."] },
  { id:"2", num:"Acte II", title:"La Convergence", locked:true,
    teaser:"Les routes se croisent. Ce qui était course devient étreinte." },
  { id:"3", num:"Acte III", title:"La Réponse", locked:true,
    teaser:"Le Nœud répond. Et nul ne sait encore à qui." },
  { id:"4", num:"Acte IV", title:"Le Silence", locked:true,
    teaser:"La note s'achève — ou se tait à jamais. Le système retient son souffle." },
];

const DESTINEES=[
  { id:"red-choir", root:"Le Vœu — tant que le silence tient, la fureur grandit.",
    asc:[{tier:"Faveur I",name:"Le Silence Récompensé",trig:"Après 1 victoire.",eff:"Une relance d'assaut (charge) par bataille.",active:true},
         {tier:"Faveur II",name:"La Moisson",trig:"Après 3 victoires, ou la prise d'un site d'acte.",eff:"Au corps-à-corps, +1 pour toucher durant la première manche.",active:false}],
    ruin:[{tier:"Fardeau I",name:"La Note Brisée",trig:"Après 1 défaite.",eff:"Le vœu vacille : -1 au commandement la première manche.",active:false},
          {tier:"Fardeau II",name:"Gorges Ouvertes",trig:"Après 3 défaites, ou la perte du dirigeant.",eff:"Le silence se rompt : l'armée doit charger l'ennemi le plus proche si elle le peut.",active:false}] },
  { id:"necrons", root:"Le Protocole — chaque victoire révèle un fragment de l'ordre qui les a réveillés.",
    asc:[{tier:"Faveur I",name:"Réveil Échelonné",trig:"Après 1 victoire.",eff:"Une fois par bataille, relevez une unité détruite avec un tiers de ses figurines.",active:false},
         {tier:"Faveur II",name:"Convergence",trig:"Après la prise d'un site clé.",eff:"Une unité par bataille peut se redéployer à mi-partie.",active:false}],
    ruin:[{tier:"Fardeau I",name:"Phase Instable",trig:"Après 1 défaite.",eff:"-1 aux jets de réanimation jusqu'au prochain acte.",active:false},
          {tier:"Fardeau II",name:"Dormance",trig:"Après 3 défaites.",eff:"Une unité débute chaque bataille en stase et n'arrive qu'en renfort.",active:false}] },
  { id:"treizieme-cantique", root:"La Note — chaque excès rapproche le Cantique de la fréquence parfaite.",
    asc:[{tier:"Faveur I",name:"Crescendo",trig:"Après 1 victoire.",eff:"+1 au mouvement durant la première manche.",active:true},
         {tier:"Faveur II",name:"L'Accord Parfait",trig:"Après 3 victoires.",eff:"Une arme sonique par bataille impose un test de moral aggravé à sa cible.",active:false}],
    ruin:[{tier:"Fardeau I",name:"Dissonance",trig:"Après 1 défaite.",eff:"Distraite par sa propre douleur, l'armée perd une relance par manche.",active:false},
          {tier:"Fardeau II",name:"Saturation",trig:"Après la perte du dirigeant.",eff:"Une unité aléatoire, submergée d'extase, ne peut agir à la première manche.",active:false}] },
  { id:"custodes", root:"Le Verdict — les Talons d'or appliquent une sentence qu'eux seuls connaissent.",
    asc:[{tier:"Faveur I",name:"Sentence",trig:"Après 1 victoire.",eff:"Désignez un ennemi : relances pour blesser contre lui pendant une manche.",active:false},
         {tier:"Faveur II",name:"Inflexible",trig:"Après avoir défendu un site d'acte.",eff:"Sur un objectif tenu, l'unité ne peut être délogée qu'au corps-à-corps.",active:false}],
    ruin:[{tier:"Fardeau I",name:"Doute",trig:"Après 1 défaite.",eff:"L'ordre scellé vacille : perte d'une relance de commandement.",active:false},
          {tier:"Fardeau II",name:"Le Rite du Sang",trig:"Après la perte d'un site sacré.",eff:"Un Custode se retire pour un rite : -1 figurine d'élite à la prochaine bataille.",active:false}] },
  { id:"krieg", root:"Le Devoir — Krieg ne mesure pas la victoire, mais la durée.",
    asc:[{tier:"Faveur I",name:"Mètre par Mètre",trig:"Après 1 victoire.",eff:"Gagnez un retranchement (couvert) gratuit au déploiement.",active:false},
         {tier:"Faveur II",name:"Sacrifice Calculé",trig:"Après 3 batailles livrées.",eff:"Une fois par partie, sacrifiez une unité pour déclencher un tir d'artillerie.",active:false}],
    ruin:[{tier:"Fardeau I",name:"Saignée",trig:"Après 1 défaite.",eff:"Pertes lourdes : commencez la prochaine bataille avec une unité en moins.",active:true},
          {tier:"Fardeau II",name:"Le Registre s'allonge",trig:"Après 3 défaites.",eff:"Pour avancer, une unité doit subir une perte volontaire chaque manche.",active:false}] },
];

const ARMIES={
  "red-choir":{style:"Agression totale : tout converge vers le corps-à-corps le plus vite possible, pression dès le premier tour.",format:"≈ 2000 pts (provisoire)",roster:[
    {unit:"Vortak, Maître du Chœur",role:"Seigneur de guerre",pts:150},
    {unit:"Berzerkers de Khorne ×2",role:"Troupe",pts:200},
    {unit:"Eightbound",role:"Élite",pts:180},
    {unit:"Maître de meute (monture rapide)",role:"Attaque rapide",pts:160},
    {unit:"Forgefiend",role:"Soutien",pts:150}]},
  "necrons":{style:"Avance implacable et réanimation : encaisser, se relever, reprendre le terrain.",format:"≈ 2000 pts (provisoire)",roster:[
    {unit:"Szareth, Phaeron",role:"Seigneur de guerre",pts:170},
    {unit:"Guerriers Necrons ×2",role:"Troupe",pts:200},
    {unit:"Lychguard",role:"Élite",pts:170},
    {unit:"Spectres Skorpekh",role:"Attaque rapide",pts:150},
    {unit:"Monolithe",role:"Soutien",pts:250}]},
  "treizieme-cantique":{style:"Vitesse et frappes chirurgicales ; les armes soniques brisent le moral avant la lame.",format:"≈ 2000 pts (provisoire)",roster:[
    {unit:"Sigrim le Fourbe, Archisonneur",role:"Seigneur de guerre",pts:160},
    {unit:"Marines du Bruit ×2",role:"Troupe",pts:200},
    {unit:"Lames Sans Défaut",role:"Élite rapide",pts:180},
    {unit:"Extatiques",role:"Élite",pts:150},
    {unit:"Transport blindé",role:"Soutien",pts:200}]},
  "custodes":{style:"Peu de figurines, chacune redoutable : tenir, juger, ne jamais céder.",format:"≈ 2000 pts (provisoire)",roster:[
    {unit:"Aelric, Capitaine-Bouclier",role:"Seigneur de guerre",pts:170},
    {unit:"Garde Custodienne ×2",role:"Troupe",pts:260},
    {unit:"Custodiens Allarus",role:"Élite",pts:200},
    {unit:"Char Caladius",role:"Soutien",pts:200}]},
  "krieg":{style:"Masse d'infanterie et artillerie : creuser, tenir, payer chaque mètre.",format:"≈ 2000 pts (provisoire)",roster:[
    {unit:"Maréchal Kessler & état-major",role:"Seigneur de guerre",pts:100},
    {unit:"Infanterie du Death Korps ×3",role:"Troupe",pts:300},
    {unit:"Équipe d'artillerie",role:"Soutien",pts:120},
    {unit:"Char Leman Russ",role:"Soutien",pts:170},
    {unit:"Sentinelle de reconnaissance",role:"Attaque rapide",pts:80}]},
};

const HEROPATH={
  "red-choir":{intro:"Tant que Vortak n'a pas parlé, sa légende grandit. Chaque haut fait le rapproche du moment où il rompra le silence.",nodes:[
    {tier:"Échelon I",name:"La Première Offrande",trig:"Après avoir tué un personnage ennemi.",eff:"Une fois par bataille, Vortak relance ses jets pour blesser.",active:true},
    {tier:"Échelon II",name:"Le Silence Pèse",trig:"Après avoir survécu à 3 batailles.",eff:"Les ennemis à proximité subissent -1 au commandement.",active:false},
    {tier:"Échelon III",name:"La Parole Retenue",trig:"En atteignant un site du Nœud.",eff:"Une fois par campagne, Vortak « parle » : son unité gagne une activation supplémentaire.",active:false}]},
  "necrons":{intro:"À chaque victoire, un fragment du protocole qui anime Szareth se révèle.",nodes:[
    {tier:"Échelon I",name:"Fragment de Protocole",trig:"Après avoir remporté un objectif.",eff:"Les unités à portée de Szareth améliorent leur réanimation.",active:false},
    {tier:"Échelon II",name:"Commandement Éveillé",trig:"Après avoir survécu à un acte entier.",eff:"Une fois par bataille, relever une unité détruite près de lui.",active:false},
    {tier:"Échelon III",name:"Le Protocole Complet",trig:"À la révélation du Nœud.",eff:"Szareth se reconstitue à chaque manche : presque indestructible.",active:false}]},
  "treizieme-cantique":{intro:"Chaque champ de bataille est une répétition. Sigrim le Fourbe s'approche, mesure après mesure, de l'accord parfait.",nodes:[
    {tier:"Échelon I",name:"Première Mesure",trig:"Après avoir brisé une unité au moral.",eff:"La arme sonique de Sigrim le Fourbe ignore le couvert.",active:true},
    {tier:"Échelon II",name:"Contrepoint",trig:"Après 3 victoires.",eff:"Les unités amies à portée relancent les tests de moral ratés.",active:false},
    {tier:"Échelon III",name:"L'Accord Final",trig:"En atteignant le cœur du Nœud.",eff:"Une fois par campagne, les ennemis proches subissent un test de moral aggravé.",active:false}]},
  "custodes":{intro:"Aelric exécute une sentence dont lui seul connaît les termes. Chaque jugement rendu le rapproche du verdict.",nodes:[
    {tier:"Échelon I",name:"Première Sentence",trig:"Après avoir tué un personnage ennemi.",eff:"Désigner une cible : Aelric la touche et la blesse avec relances.",active:false},
    {tier:"Échelon II",name:"Jugement Rendu",trig:"Après avoir défendu un site.",eff:"Aelric ne peut être réduit à moins d'1 PV par une seule attaque.",active:false},
    {tier:"Échelon III",name:"Le Verdict Scellé",trig:"À l'ouverture de l'ordre de Terra.",eff:"Aelric révèle sa mission : effet de campagne majeur, à définir.",active:false}]},
  "krieg":{intro:"Kessler ne cherche pas la gloire. Il tient. Et tenir, assez longtemps, devient une forme de victoire.",nodes:[
    {tier:"Échelon I",name:"Le Premier Mètre",trig:"Après avoir tenu un objectif une bataille entière.",eff:"L'infanterie proche de Kessler tient les objectifs même en sous-nombre.",active:false},
    {tier:"Échelon II",name:"Inébranlable",trig:"Après avoir survécu à une défaite sans fuir.",eff:"L'état-major de Kessler ne rate jamais son premier test de moral.",active:false},
    {tier:"Échelon III",name:"Jusqu'au Dernier",trig:"À la fin du dernier acte.",eff:"Tant que Kessler vit, la 88e ne peut être contrainte à la retraite.",active:false}]},
};

const REWARDS={
  "red-choir":[
    {obj:"Marée de sang",cond:"Remporter 3 combats au corps-à-corps dans l'acte.",reward:"Frénésie sanctifiée : une charge gratuite par bataille pour toute l'armée.",status:"active"},
    {obj:"Faire taire",cond:"Capturer un site de résonance.",reward:"Les ennemis proches du site capturé subissent la terreur du silence.",status:"todo"},
    {obj:"Pèlerinage",cond:"Atteindre le cœur du Nœud avant toute autre faction.",reward:"Bénédiction du Chœur : récompense de campagne majeure, à définir.",status:"todo"}],
  "necrons":[
    {obj:"Récupération",cond:"Tenir la Ruche Sépulcre durant un acte entier.",reward:"Réanimation accélérée pour toute l'armée.",status:"active"},
    {obj:"Cartographie du protocole",cond:"Remporter une bataille sur trois terrains différents.",reward:"Téléportation stratégique entre les sites contrôlés.",status:"todo"},
    {obj:"Éveil total",cond:"Contrôler 3 sites du Nœud simultanément.",reward:"Réveil d'une unité d'élite supplémentaire (renfort permanent).",status:"todo"}],
  "treizieme-cantique":[
    {obj:"Première sensation",cond:"Briser le moral de 3 unités ennemies.",reward:"Sonance partagée : une arme de l'armée ignore le couvert.",status:"active"},
    {obj:"Captation",cond:"S'emparer d'un site de résonance intact.",reward:"L'armée perçoit la note : avantage d'initiative durable.",status:"todo"},
    {obj:"L'œuvre",cond:"Atteindre le cœur du Nœud.",reward:"Récompense majeure liée à la note parfaite, à définir.",status:"todo"}],
  "custodes":[
    {obj:"Sentence rendue",cond:"Tuer le dirigeant d'une faction adverse.",reward:"Relances pour blesser contre la faction jugée.",status:"todo"},
    {obj:"Rempart",cond:"Défendre un site sacré sans le perdre durant un acte.",reward:"Un site fortifié devient imprenable hors corps-à-corps.",status:"todo"},
    {obj:"L'ordre de Terra",cond:"Survivre jusqu'à l'Acte IV avec Aelric en vie.",reward:"Ouverture de l'ordre scellé : effet décisif de fin de campagne.",status:"todo"}],
  "krieg":[
    {obj:"Premier sang versé",cond:"Tenir une tête de pont une bataille entière.",reward:"Retranchement gratuit à chaque déploiement.",status:"active"},
    {obj:"Guerre d'usure",cond:"Livrer 5 batailles, victoire ou défaite.",reward:"Renforts garantis : une unité d'infanterie revient chaque acte.",status:"todo"},
    {obj:"Le dernier ordre",cond:"Être présent à la résolution du Nœud.",reward:"Frappe d'artillerie de campagne, à définir selon le narratif.",status:"todo"}],
};

const RLAB={done:"Accompli",active:"En cours",todo:"À venir"};

const HEROTABLE={
  "custodes":{
    voie:[
      {fait:"Vaincre un personnage ennemi en combat.", seuil:"2", titre:"Maître-Duelliste", regle:"<b>Verdict Assuré</b> — Aelric gagne 2 Attaques supplémentaires, utilisables uniquement contre des unités de type PERSONNAGE."},
      {fait:"Terminer une bataille en tenant seul un objectif (aucune unité alliée à portée).", seuil:"3", titre:"Le Rempart Immobile", regle:"<b>Le Serment Ne Cède Pas</b> — Aelric ignore les résultats de test de Moral. Une fois par bataille, il ignore un résultat Hors de combat qu'il devrait subir."},
      {fait:"Survivre à une bataille où son unité a été réduite à lui seul.", seuil:"1", titre:"Le Dernier Talon", regle:"<b>Seul Face au Nombre</b> — +1 en Endurance ; son arme gagne Sustained Hits 1 (« Fléau des Multitudes ») tant qu'il combat sans allié à portée de 6&quot;."},
      {fait:"Infliger la mort finale au dirigeant d'une faction rivale.", seuil:"1", titre:"Porteur du Verdict Accompli", regle:"Aelric lit son ordre scellé. Effet unique débloqué narrativement — la scène de révélation détermine la règle exacte."}
    ],
    couronnement:{fait:"Verrouillé jusqu'à l'obtention de 3 des 4 titres ci-dessus.", titre:"Refus de la Terre", regle:"Une fois par bataille, lorsqu'Aelric est réduit à un tiers de ses PV ou moins, sur un 2+ il refuse la mort et récupère D6 PV."},
    malus:[
      {fait:"Voir sa propre unité entièrement détruite alors qu'il survit au combat.", seuil:"2", irr:true, titre:"Le Poids des Talons Perdus", effet:"<b>Le Serment Ne Suffit Plus</b> — Aelric ne peut plus rejoindre d'unité alliée (il combat toujours seul). En contrepartie, il ne peut plus perdre ce titre ; mais tant qu'il n'a pas vaincu un personnage ennemi dans la même bataille, il subit -1 pour toucher."},
      {fait:"Perdre une bataille où il était présent sur le champ.", seuil:"2", titre:"Le Verdict en Doute", effet:"Aelric doit relancer ses jets de Blessure réussis sur un 6 naturel — jusqu'à ce qu'il inflige la mort finale à un personnage ennemi ou détruise entièrement une unité ennemie, auquel cas ce malus est suspendu pour le reste de la campagne."},
      {fait:"Utiliser Refus de la Terre (le revive de son 5ᵉ fait d'arme).", seuil:"3", titre:"Le Prix de l'Immortalité", effet:"Aelric subit -1 en Endurance lors des deux prochaines batailles suivant l'utilisation."}
    ]
  },
  "krieg":{
    voie:[
      {fait:"Infliger la mort de modèles ennemis, cumulés sur toute la campagne, par Kessler lui-même ou son unité (tir et mêlée confondus).", seuil:"10", titre:"Les Chiffres Ne Mentent Pas", regle:"<b>Compte Rendu de Kessler</b> — 10+ kills : 1 unité KRIEG à 9&quot; reçoit 2 Ordres au lieu d'un ; 20+ : 2 unités à 9&quot; ; 40+ : 3 unités à 12&quot;."},
      {fait:"Exécuter sommairement un modèle de sa propre unité ayant échoué un test de Moral ou de Commandement.", seuil:"4", titre:"La Volonté de l'Empereur", regle:"<b>Discipline par l'Exemple</b> — Une fois par bataille, après une exécution : son unité et toute unité KRIEG à 9&quot; réussissent leur prochain test de Moral sur 3+."},
      {fait:"Survivre à une bataille où son unité a été entièrement détruite autour de lui.", seuil:"1", titre:"Le Dernier Homme Debout", regle:"<b>Il Reste Debout</b> — +1 en Endurance, ignore le premier Hors de combat, tant qu'aucune unité KRIEG n'est à 6&quot;."},
      {fait:"Une unité KRIEG de cavalerie commandée par Kessler réussit une charge et survit.", seuil:"4", titre:"Pour l'Empereur", regle:"<b>Le Compte de la Charge</b> — +1F / +1AP / +1D permanent pour cette unité de cavalerie précise."}
    ],
    couronnement:{fait:"Tenir la ligne jusqu'au bout d'une bataille perdue, et avoir débloqué 3 des 4 titres ci-dessus.", titre:"Le Dernier Mètre", regle:"Effet unique, débloqué narrativement."},
    malus:[
      {fait:"Perdre une bataille où Kessler était présent sur le champ.", seuil:"2", titre:"Le Registre S'Alourdit", effet:"-1 aux tests de Moral pour toutes les unités KRIEG à portée de 6&quot; de Kessler — suspendu dès qu'une unité KRIEG s'empare d'un objectif."},
      {fait:"Utiliser La Volonté de l'Empereur (exécution sommaire) un total de 5 fois cumulées sur la campagne.", seuil:"5", irr:true, titre:"Il N'écoute Plus Les Vivants", effet:"Kessler ne peut plus jamais être ciblé par un Ordre lancé par un autre personnage — il n'obéit plus qu'à son propre registre."},
      {fait:"Voir l'unité de cavalerie liée à Pour l'Empereur être entièrement détruite lors d'une bataille.", seuil:"1", titre:"Le Nom Rayé", effet:"Le bonus permanent de Pour l'Empereur (+1F/+1AP/+1D) est perdu pour le reste de la campagne — suspendu si une nouvelle unité de cavalerie KRIEG débloque Pour l'Empereur à son tour."}
    ]
  },
  "necrons":{
    voie:[
      {fait:"PV rendus à l'unité de Szareth par les Reanimation Protocols, cumulés sur toute la campagne.", seuil:"20", titre:"Le Protocole S'Affûte", regle:"<b>Réveil Perpétuel</b> — 20+ : +1 aux jets de Reanimation Protocols. 30+ : relance en plus les jets ratés. 50+ : les unités ÉVEILLÉS à 6&quot; ajoutent aussi 1."},
      {fait:"Détruire un modèle CHARACTER ennemi et « l'inscrire au recensement » (Szareth ou son unité porte le coup fatal).", seuil:"2", titre:"Le Recensement des Vivants", regle:"<b>Ils Sont Classés</b> — contre les CHARACTER, l'unité de Szareth gagne Lethal Hits."},
      {fait:"Terminer une bataille en ayant contrôlé un objectif en permanence, sans jamais le céder.", seuil:"2", titre:"L'Avance Ne Recule Pas", regle:"<b>Marche du Métal Ancien</b> — chaque modèle de l'unité de Szareth compte double pour le contrôle des objectifs (OC)."},
      {fait:"Szareth réduit à un tiers de ses PV ou moins, et survit jusqu'à la fin de la bataille.", seuil:"3", titre:"Le Métal Ne Meurt Pas", regle:"<b>Chair de Nécrodermis</b> — Szareth gagne Feel No Pain 5+, de façon permanente."}
    ],
    couronnement:{fait:"Verrouillé jusqu'à l'obtention de 3 des 4 titres ci-dessus.", titre:"La Convocation Répond", regle:"<b>Rappel Dynastique</b> — une fois par bataille, si Szareth est détruit, il se relève en fin de phase avec la moitié de ses PV, à 3&quot; de sa position (ni charge ni tir ce tour-là)."},
    malus:[
      {fait:"Szareth détruit et retiré du jeu sans se relever (Rappel Dynastique non déclenché ou pas encore débloqué).", seuil:"1", irr:true, titre:"Le Protocole a Failli", effet:"<b>Fêlure dans le Métal Éternel</b> — les jets de Reanimation Protocols de son unité subissent -1 en permanence."},
      {fait:"L'unité de Szareth Falls Back au cours d'une bataille.", seuil:"1", titre:"Le Recul Impensable", effet:"-1 OC lors de sa bataille suivante. Rédemption : levée si son unité contrôle un objectif du début à la fin de cette bataille suivante, sans jamais le céder."},
      {fait:"Un CHARACTER ennemi engagé au corps-à-corps avec Szareth survit et quitte le combat vivant.", seuil:"1", titre:"Le Recensement Inachevé", effet:"Son unité perd Lethal Hits contre les CHARACTER lors de sa bataille suivante. Rédemption : levée dès que Szareth ou son unité détruit un modèle CHARACTER."}
    ]
  },
  "red-choir":{
    voie:[
      {fait:"Infliger la mort de modèles ennemis en corps-à-corps, cumulés sur toute la campagne, par Vortak lui-même ou son unité.", seuil:"10", titre:"Le Chœur Compte Ses Morts", regle:"<b>Litanie du Sang</b> — 10+ : l'unité de Vortak gagne Sustained Hits 1 en mêlée. 20+ : passe à Sustained Hits 2. 40+ : les unités CHŒUR ROUGE à 9&quot; gagnent aussi Sustained Hits 1."},
      {fait:"Remporter un duel contre un modèle CHARACTER ennemi (combat singulier arbitré).", seuil:"2", titre:"Le Duel Ne Se Refuse Pas", regle:"<b>Le Sang Appelle le Sang</b> — contre les CHARACTER uniquement : les jets pour blesser de Vortak obtiennent un critique sur 5+ au lieu de 6+. Vortak gagne également Précision (Precision)."},
      {fait:"Terminer une bataille sans que son unité n'ait jamais Fallen Back.", seuil:"2", titre:"Le Geste Suffit", regle:"<b>Le Silence Commande</b> — aura permanente 6&quot; : les unités CHŒUR ROUGE amies relancent les tests de Battle-shock ratés."},
      {fait:"Terminer une bataille réduit à la moitié de ses blessures ou moins, et survivre jusqu'à la fin de la partie.", seuil:"3", titre:"Le Sang Paie Ses Dettes", regle:"<b>Endurci par le Sacrifice</b> — Vortak gagne Feel No Pain 5+, de façon permanente."}
    ],
    couronnement:{fait:"Verrouillé jusqu'à l'obtention de 3 des 4 titres ci-dessus.", titre:"Le Silence Devient Cri", regle:"<b>Le Cri du Chœur</b> — une fois par bataille, au début d'un round de combat, Vortak et son unité gagnent Fights First pour ce round."},
    malus:[
      {fait:"Vortak ou son unité effectue une attaque à distance au cours d'une bataille.", seuil:"1", irr:true, titre:"Le Silence Trahi", effet:"Vortak perd définitivement l'accès à « Le Silence Commande » (l'aura de relance de Battle-shock ne s'applique plus jamais, même si le titre reste débloqué narrativement)."},
      {fait:"L'unité de Vortak Falls Back alors qu'il est engagé au corps-à-corps avec un modèle CHARACTER ennemi (duel esquivé).", seuil:"1", titre:"Le Duel Refusé", effet:"Vortak subit -1 pour toucher contre les modèles CHARACTER. Rédemption : levée dès que Vortak remporte un duel contre un CHARACTER lors d'une bataille suivante."},
      {fait:"L'unité de Vortak termine une bataille sans avoir tué le moindre modèle ennemi.", seuil:"1", titre:"Le Chœur Muet", effet:"Vortak subit -1 en Force lors de sa bataille suivante. Rédemption : levée si Vortak ou son unité inflige 5 tués ou plus lors de cette bataille suivante."}
    ]
  },
  "treizieme-cantique":{
    voie:[
      {fait:"Détruire entièrement une unité ennemie au tir ou au corps à corps, au cours de la campagne.", seuil:"3", titre:"La Fréquence Parfaite", regle:"<b>Accord Dévastateur</b> — à chaque charge de Sigrim, sur un 4+ l'unité chargée subit D3 Blessures Mortelles."},
      {fait:"Faire rater un test de commandement à une unité ennemie au corps à corps (au contact de Sigrim ou de son unité).", seuil:"2", titre:"Le Cri Qui Fauche", regle:"<b>Terreur Mélodique</b> — une fois par bataille, Sigrim force une unité ennemie à 9&quot; à relancer un test de commandement réussi."},
      {fait:"Achever un PERSONNAGE ennemi (le réduire à 0 PV) au cours d'un même combat.", seuil:"2", titre:"Le Point d'Orgue", regle:"<b>Extase Assumée</b> — chaque fois que l'arme sonique de Sigrim blesse un PERSONNAGE ennemi, sur un 6 elle inflige une Blessure Mortelle supplémentaire."},
      {fait:"Infliger la mort finale au dirigeant d'une faction rivale.", seuil:"1", titre:"Porteur de la Dernière Note", regle:"<b>Symphonie Achevée</b> — une fois par bataille, quand Sigrim achève un PERSONNAGE ennemi ou détruit entièrement une unité, les unités TREIZIÈME CANTIQUE à 6&quot; gagnent +1 pour toucher jusqu'à la fin de la phase."}
    ],
    couronnement:{fait:"Verrouillé jusqu'à l'obtention de 3 des 4 titres ci-dessus.", titre:"L'Apothéose Sonore", regle:"Le rayon de Symphonie Achevée passe de 6&quot; à 9&quot;, et devient : les unités TREIZIÈME CANTIQUE dans le rayon gagnent +1 pour toucher et +1 en Force jusqu'à la fin de la phase."},
    malus:[
      {fait:"À la fin d'un tour du TREIZIÈME CANTIQUE, Sigrim contrôle un objectif.", seuil:"1", irr:true, titre:"Le Sourd à Tout le Reste", effet:"Sigrim n'entend plus que la Note. Il ne peut plus bénéficier des règles spéciales ni des auras d'unités alliées du TREIZIÈME CANTIQUE, et il n'en émet plus lui-même (Symphonie Achevée, L'Apothéose Sonore et tout autre bonus allié sont perdus). En échange, tant qu'il combat, Sigrim gagne +1 pour toucher, +1 pour blesser et +1 en Force."},
      {fait:"Terminer une bataille où l'unité de Sigrim n'a réussi à faire rater aucun test de commandement à l'ennemi.", seuil:"1", titre:"La Note Fausse", effet:"Sigrim doute de son oreille. Terreur Mélodique ne peut plus être utilisée tant que le malus est actif. Rédemption : effacé dès que Sigrim fait rater un test de commandement à une unité ennemie au corps à corps dans une bataille suivante."},
      {fait:"Voir Sigrim réduit Hors de Combat au cours d'une bataille.", seuil:"1", titre:"La Corde Rompue", effet:"Son arme sonique se tait. Accord Dévastateur (si débloqué) est inactif jusqu'à la fin de sa prochaine bataille. Rédemption : la règle revient dès que Sigrim achève un PERSONNAGE ennemi dans cette bataille suivante."}
    ]
  }
};

const BATTLES = [
  { part:"Partie 1", date:"M42.018.036", act:"Acte I", a:"Le Treizième Cantique", b:"La 88e de Krieg", mission:"Saignée", winner:"Le Treizième Cantique", place:"Faille d'Écho" },
  { part:"Partie 2", date:"M42.018.039", act:"Acte I", a:"Les Éveillés", b:"La Garde Cytheréenne", mission:"Reconnaissance en force", winner:"Match nul", place:"Ruche Sépulcre" },
  { part:"Partie 3", date:"M42.018.041", act:"Acte I", a:"Le Chœur Rouge", b:"La 88e de Krieg", mission:"Tête de pont", winner:"Le Chœur Rouge", place:"Plaine de Verre" },
];

const JOURNAL = [
  { date:"M42.018.041", author:"— Rapport du Commissaire Haldenn, 88e de Krieg", title:"Ce que coûte un mètre",
    body:["Nous avons tenu la Plaine de Verre douze heures. Au matin, il n'en restait rien que je puisse appeler une ligne. Ils ne crient pas. C'est cela qu'aucun manuel ne prépare.",
      "J'ai inscrit trois cent quatorze noms au registre des pertes. Le Quartier-Maître m'a demandé si je voulais les arrondir. Je ne les arrondis pas."] },
  { date:"M42.018.036", author:"— Transcription, fréquence non identifiée", title:"La note qui ne s'éteint pas",
    body:["Le capteur a relevé un signal sous le champ de bataille bien après le silence des armes. Une seule note, soutenue, parfaite. Le Magos l'a fait taire trois fois. Trois fois elle est revenue.",
      "Il a fini par ordonner qu'on cesse d'essayer. Il a dit que c'était une réponse."] },
];

/* ------------------------------------------------------------
   CHRONOLOGIE (frise de la page Actes)
   Prologue (une partie par joueur) puis 4 actes de 4 parties.
   - Les actes scellés (ACTS[].locked) ne montrent qu'un jalon unique,
     sans titre de partie : rien de secret ne doit être écrit ici,
     ce fichier est public.
   - lieu : identifiant d'une entrée de systeme.js (image, nom, renvoi
     vers /systeme/<id> viennent de là).
   - etat : 'jouee' | 'en-cours' | 'a-venir'
   - Les embranchements (BRANCHES) ne sont PAS ici : ils viendront de
     Supabase (étape 2). Récit, lieu et photo sont visibles de tous une
     fois révélés ; le gain de jeu n'arrive que pour la faction concernée.
   ------------------------------------------------------------ */
const CHRONO_PALIERS={prologue:"Une partie par joueur","1":"500 à 1000 pts","2":"Jusqu'à 1500 pts","3":"1500 à 2000 pts","4":"2000 pts et plus"};
const CHRONO_PROLOGUE={num:"Prologue", title:"L'Arrivée", parts:[
  { id:"pro-necrons", faction:"necrons", label:"Éveillés", titre:"Monde abandonné", lieu:"strates-basses", etat:"a-venir",
    resume:"Une patrouille de la 88e, sous la supervision d'un Custodien, descend sur Naogeth en violation du Décret Lachrymae. Sous la Ruche Sépulcre, quelque chose a remarqué l'intrusion." },
  { id:"pro-red-choir", faction:"red-choir", label:"Chœur", etat:"a-venir" },
  { id:"pro-treizieme-cantique", faction:"treizieme-cantique", label:"Cantique", etat:"a-venir" },
  { id:"pro-custodes", faction:"custodes", label:"Garde", etat:"a-venir" },
  { id:"pro-krieg", faction:"krieg", label:"88e", etat:"a-venir" },
]};
const CHRONO_PARTS={
  "1":[
    { id:"a1p1", label:"Partie 1", titre:"Saignée", date:"M42.018.036", lieu:"faille-echo", camps:["Le Treizième Cantique","La 88e de Krieg"], vainqueur:"Le Treizième Cantique", etat:"jouee" },
    { id:"a1p2", label:"Partie 2", titre:"Reconnaissance en force", date:"M42.018.039", lieu:"ruche-sepulcre", camps:["Les Éveillés","La Garde Cytheréenne"], vainqueur:"Match nul", etat:"jouee" },
    { id:"a1p3", label:"Partie 3", titre:"Tête de pont", date:"M42.018.041", lieu:"plaine-de-verre", camps:["Le Chœur Rouge","La 88e de Krieg"], vainqueur:"Le Chœur Rouge", etat:"jouee",
      resume:"La Plaine de Verre est tombée aux mains du Chœur Rouge ; la 88e de Krieg s'y est saignée pour rien." },
    { id:"a1p4", label:"Partie 4", etat:"a-venir" },
  ],
};
/* Embranchements : rempli par loadBranches() (étape 2, Supabase).
   { id, part, faction, etat:'debloque'|'ferme', titre, lieu, recit, photo, gain }
   gain est absent si le joueur n'est pas de la faction concernée. */
let BRANCHES=[];
let CHRONO_SEL=null;

function sysFind(id){
  let hit=null;
  (function walk(list,parent){ (list||[]).forEach(e=>{ if(hit) return; if(e.id===id){hit={e,parent};return;} walk(e.enfants,e); }); })((typeof SYSTEME!=='undefined'&&SYSTEME.corps)||[],null);
  if(!hit) return null;
  const img=(hit.e.images&&hit.e.images[0])||(hit.parent&&hit.parent.images&&hit.parent.images[0])||null;
  return {e:hit.e, parent:hit.parent, img};
}
function aFaction(n){ return n.replace(/^Les /,'aux ').replace(/^Le /,'au ').replace(/^La /,'à la ').replace(/^(?!aux |au |à la )/,'à '); }
function facByName(n){ return FACTIONS.find(f=>f.name===n); }
function chronoGroups(){
  const g=[{id:'prologue', num:CHRONO_PROLOGUE.num, title:CHRONO_PROLOGUE.title, sealed:false, parts:CHRONO_PROLOGUE.parts}];
  ACTS.forEach(a=>g.push({id:a.id, num:a.num, title:a.title, sealed:!!a.locked, teaser:a.teaser,
    parts: a.locked ? [{id:'act'+a.id, label:'Scellé', etat:'scelle'}] : (CHRONO_PARTS[a.id]||[1,2,3,4].map(n=>({id:`a${a.id}p${n}`,label:'Partie '+n,etat:'a-venir'})))}));
  return g;
}
function chronoRef(id){ return 'CYT-'+String(id).toUpperCase().replace(/^PRO-/,'PRO·').replace(/P(\d)$/,'·P$1'); }
/* réticule de visée autour du jalon sélectionné (coins, non tourné) */
const CH_RET='<svg class="ch-ret" viewBox="0 0 34 34" aria-hidden="true"><path d="M1 9V1H9M25 1H33V9M33 25V33H25M9 33H1V25"/></svg>';
function chronoMark(cls){ return `<span class="ch-mark ${cls}" aria-hidden="true"></span>`; }
function renderChrono(){
  const host=document.getElementById('chrono'); if(!host) return;
  const groups=chronoGroups();
  const acts=groups.map(g=>`<div class="ch-act${g.sealed?' sealed':''}">
      <div class="ch-act-h"><div class="ch-act-t"><span class="ch-num">${g.num}</span><span class="ch-title">${g.title}</span><span class="ch-pal">${CHRONO_PALIERS[g.id]||''}</span><span class="ch-ref">Réf. ${chronoRef(g.id==='prologue'?'pro':'a'+g.id)}${g.sealed?' · accès restreint':''}</span></div></div>
      <div class="ch-parts">${g.parts.map(p=>{
        const br=BRANCHES.filter(b=>b.part===p.id);
        const facs=p.faction?[p.faction]:(p.camps||[]).map(n=>{const f=facByName(n);return f?f.id:null;}).filter(Boolean);
        const win=p.etat==='jouee'&&p.vainqueur?facByName(p.vainqueur):null;
        return `<div class="ch-col"${p.faction?` data-theme="${p.faction}"`:''} data-fac="${facs.join(' ')}"${win?` data-win="${win.id}"`:''}>
          <button type="button" class="ch-node" data-ch="${p.id}" aria-pressed="false" title="${g.num} · ${p.titre||p.label}">${CH_RET}${chronoMark(p.etat)}<span class="ch-lab">${p.label}</span>${p.titre?`<span class="ch-sub">${p.titre}</span>`:''}</button>
          ${br.length?`<div class="ch-brs">${br.map(b=>{
            const f=FACTIONS.find(x=>x.id===b.faction);
            const st=b.etat==='ferme'?'ferme':'debloque';
            const lab=st==='ferme'?'Voie scellée':b.titre;
            return `<button type="button" class="ch-br ${st}" data-ch="br:${b.id}" data-fac="${b.faction||''}"${f&&st!=='ferme'?` data-theme="${f.id}"`:''} aria-pressed="false">${chronoMark('b-'+st)}<span>${lab}</span></button>`;}).join('')}</div>`:''}
        </div>`;}).join('')}</div>
    </div>`).join('');
  const nParts=groups.flatMap(g=>g.parts).filter(p=>p.etat==='jouee').length, nSealed=groups.filter(g=>g.sealed).length;
  host.innerHTML=`<div class="ch-stage">
      <div class="ch-hud"><span>+++ Registre chronologique · Système Cytherea +++</span><span>Cythonis-VII · Imperium Nihilus</span></div>
      <div class="ch-plate" aria-hidden="true"><span>Chronologie</span></div>
      <span class="ch-corner tl" aria-hidden="true"></span><span class="ch-corner tr" aria-hidden="true"></span><span class="ch-corner bl" aria-hidden="true"></span><span class="ch-corner br" aria-hidden="true"></span>
      <div class="ch-readout" aria-hidden="true">Engagements consignés ${String(nParts).padStart(2,'0')} · Embranchements ${String(BRANCHES.filter(b=>b.etat!=='ferme').length).padStart(2,'0')} · Actes scellés ${String(nSealed).padStart(2,'0')}</div>
      <div class="ch-track" tabindex="-1"><div class="ch-rail">${acts}</div></div>
      <div class="ch-nav"><button type="button" class="ch-arrow" data-dir="-1" aria-label="Défiler vers la gauche">‹</button><span class="ch-hint">Faites glisser la frise</span><button type="button" class="ch-arrow" data-dir="1" aria-label="Défiler vers la droite">›</button>${(ME.factions||[]).length?'<button type="button" class="ch-mine-btn" aria-pressed="false">Ma route</button>':''}</div>
      <aside class="ch-panel" id="chPanel" aria-live="polite" hidden></aside>
    </div>
    <div class="wrap-in"><div class="ch-mini" aria-label="Aller à un acte">${groups.map(g=>`<button type="button" class="ch-mini-a${g.sealed?' sealed':''}" data-mini="${g.id}">${g.num}</button>`).join('')}<span class="ch-mini-view" aria-hidden="true"></span></div><p class="ch-legend"><span>${chronoMark('jouee')} Jouée</span><span>${chronoMark('en-cours')} En cours</span><span>${chronoMark('a-venir')} À venir</span><span>${chronoMark('scelle')} Scellé</span><span>${chronoMark('b-debloque')} Embranchement</span><span>${chronoMark('b-ferme')} Voie scellée</span></p></div>`;
  chronoDrag(host.querySelector('.ch-track'));
  host.querySelector('.ch-track').addEventListener('scroll',chronoMini,{passive:true});
  host.classList.remove('mine');
  if(!CHRONO_SEL){
    const all=groups.flatMap(g=>g.parts);
    const cur=all.find(p=>p.etat==='en-cours')||all.filter(p=>p.etat==='jouee').pop()||all[0];
    CHRONO_SEL=cur.id;
  }
  chronoSelect(CHRONO_SEL,true);
  document.getElementById('chPanel').hidden=true;   // panneau fermé tant qu'on n'a pas cliqué
  chronoLine();
}
/* glisser à la souris pour faire défiler la frise (le tactile défile nativement).
   Un glissement de plus de 5 px annule le clic sur le jalon relâché. */
/* ------------------------------------------------------------
   LIGNE ORGANIQUE
   Chaque colonne de jalon est décalée verticalement selon une
   ondulation fixe (même dessin à chaque visite), puis une courbe
   lissée (Catmull-Rom) est tracée à travers les losanges.
   Trait plein jusqu'au premier acte scellé, pointillé ensuite.
   Couleurs via currentColor : pilotées par style.css.
   ------------------------------------------------------------ */
function chronoWave(i, amp){ return Math.round(amp*(0.62*Math.sin(i*1.13+0.5)+0.38*Math.sin(i*0.41+2.1))); }
/* points de contrôle d'un filet d'embranchement : il quitte le jalon en biais,
   puis arrive à la verticale sur son losange (même forme au tracé et au placement) */
function chronoCtrl(x0,y0,x1,y1){ const dx=x1-x0, dy=y1-y0; return [x0+dx*.55, y0+dy*.35, x1, y1-dy*.5]; }
function chronoLine(){
  const rail=document.querySelector('#chrono .ch-rail'); if(!rail||!rail.offsetWidth) return;
  const small=window.innerWidth<760, amp=small?22:46;
  const cols=[...rail.querySelectorAll('.ch-col')];
  cols.forEach((c,i)=>{ c.style.transform=`translateY(${chronoWave(i,amp)}px)`; });
  /* embranchements : au-dessus ou au-dessous de leur jalon, en alternance.
     Placement de gauche à droite ; une position n'est retenue que si
     - son libellé ne touche aucun libellé, jalon ou titre d'acte déjà posé,
     - son filet ne coupe aucun autre filet ni aucun libellé.
     Sinon : l'autre côté, l'autre sens, puis un cran plus loin. */
  const tr=rail.parentElement, keep=tr.scrollLeft; tr.scrollLeft=0;   // mesures hors effet collant
  const R0=rail.getBoundingClientRect(), pad=8, boxes=[], lines=[];
  const rel=r=>({l:r.left-R0.left, r:r.right-R0.left, t:r.top-R0.top, b:r.bottom-R0.top});
  rail.querySelectorAll('.ch-act-t, .ch-node').forEach(n=>boxes.push(rel(n.getBoundingClientRect())));
  const inBox=(x,y,q)=>x>q.l-pad && x<q.r+pad && y>q.t-pad && y<q.b+pad;
  const overlap=(a,q)=>a.l<q.r+pad && a.r>q.l-pad && a.t<q.b+pad && a.b>q.t-pad;
  const curve=(x0,y0,x1,y1)=>{ const [c1x,c1y,c2x,c2y]=chronoCtrl(x0,y0,x1,y1), P=[];
    for(let t=0;t<=1.0001;t+=1/18){ const u=1-t;
      P.push({x:u*u*u*x0+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*x1, y:u*u*u*y0+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*y1}); }
    return P; };
  const cross=(a,b,c,d)=>{ const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));
    return o(a,b,c)!==o(a,b,d) && o(c,d,a)!==o(c,d,b); };
  const pathHits=(P,own)=>{
    for(let k=2;k<P.length-2;k++) if(boxes.some(q=>q!==own && inBox(P[k].x,P[k].y,q))) return true;
    for(const L of lines){ const same=Math.hypot(L[0].x-P[0].x, L[0].y-P[0].y)<6, s0=same?4:1;   // filets frères : même origine
      for(let k=s0;k<P.length-1;k++) for(let m=s0;m<L.length-1;m++) if(cross(P[k-1],P[k],L[m-1],L[m])) return true; }
    return false; };
  cols.forEach((c,i)=>{
    const brs=[...c.querySelectorAll('.ch-br')]; if(!brs.length) return;
    const cr=c.getBoundingClientRect(), m=c.querySelector('.ch-node .ch-mark').getBoundingClientRect(), nb=c.querySelector('.ch-node').getBoundingClientRect();
    const own=boxes.find(q=>Math.abs(q.t-(nb.top-R0.top))<1 && Math.abs(q.l-(nb.left-R0.left))<1);
    const ox=cr.left-R0.left, oy=cr.top-R0.top, mx=m.left+m.width/2-cr.left;
    const foot=nb.bottom-cr.top, head=m.top-cr.top-4;
    const base=small?36:46, lvl=small?38:44;
    brs.forEach((b,k)=>{
      const up0=k%2===1;                       // 1er vers le bas, 2e vers le haut, 3e vers le bas…
      const w=Math.max(24, b.querySelector('span:last-child').offsetWidth), h=b.offsetHeight, jit=chronoWave(i*3+k, small?5:9);
      let pos=null;
      // toujours vers la droite (le temps avance) : d'abord tout près du jalon,
      // quitte à s'éloigner de la ligne de plusieurs crans, puis un cran plus à droite
      for(const sx of [1,2,3]) for(let L=0; L<10 && !pos; L++) for(const up of [up0,!up0]) { if(pos) break;
        {
          const x=mx+(w/2+16)+(sx-1)*(w*.6+18)+Math.abs(jit);   // le libellé dégage l'axe du jalon
          const y=up ? head-base-L*lvl : foot+base+L*lvl;           // centre du losange
          const bx= up ? {l:ox+x-w/2, r:ox+x+w/2, t:oy+y-h+8, b:oy+y+8} : {l:ox+x-w/2, r:ox+x+w/2, t:oy+y-8, b:oy+y-8+h};
          if(bx.t<4 || bx.b>rail.offsetHeight-60) continue;          // reste dans la bande, au-dessus des flèches
          if(boxes.some(q=>overlap(bx,q))) continue;
          if(lines.some(Ln=>Ln.some(p=>inBox(p.x,p.y,bx)))) continue;
          const P=curve(ox+mx, oy+(up?head:foot), ox+x, oy+y+(up?8:-8));
          if(pathHits(P,own)) continue;
          pos={x,y,up,bx,P}; break;
        }
      }
      if(!pos){ const y=foot+base+10*lvl; pos={x:mx,y,up:false,bx:{l:ox+mx-w/2,r:ox+mx+w/2,t:oy+y-8,b:oy+y-8+h},P:[]}; }
      boxes.push(pos.bx); if(pos.P.length) lines.push(pos.P);
      b.classList.toggle('up',pos.up);
      b.style.left=Math.round(pos.x)+'px'; b.style.top=Math.round(pos.y)+'px';
    });
  });
  tr.scrollLeft=keep;
  const R=rail.getBoundingClientRect();
  const mid=el=>{ const r=el.getBoundingClientRect(); return {x:r.left+r.width/2-R.left, y:r.top+r.height/2-R.top}; };
  const pts=cols.map(c=>mid(c.querySelector('.ch-node .ch-mark')));
  const foot=cols.map(c=>c.querySelector('.ch-node').getBoundingClientRect().bottom-R.top);
  if(!pts.length) return;
  const W=rail.scrollWidth, H=rail.offsetHeight;
  const P=[{x:0,y:pts[0].y}, ...pts, {x:W,y:pts[pts.length-1].y}];
  let d=`M${P[0].x},${P[0].y}`;
  for(let i=0;i<P.length-1;i++){
    const a=P[i-1]||P[i], b=P[i], c=P[i+1], e=P[i+2]||c;
    d+=` C${(b.x+(c.x-a.x)/6).toFixed(1)},${(b.y+(c.y-a.y)/6).toFixed(1)} ${(c.x-(e.x-b.x)/6).toFixed(1)},${(c.y-(e.y-b.y)/6).toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`;
  }
  /* filets des embranchements : partent vers le bas du jalon puis s'infléchissent */
  const f=n=>n.toFixed(1);
  const branches=cols.flatMap((c,i)=>[...c.querySelectorAll('.ch-br')].map(b=>{
    const up=b.classList.contains('up');
    const p0={x:pts[i].x, y:up?pts[i].y-12:foot[i]-2}, p1=mid(b.querySelector('.ch-mark')), dy=p1.y-p0.y;
    const th=b.getAttribute('data-theme');
    const e={x:p1.x, y:p1.y+(up?8:-8)}, [c1x,c1y,c2x,c2y]=chronoCtrl(p0.x,p0.y,e.x,e.y);
    return `<path class="ch-l-br${b.classList.contains('ferme')?' ferme':''}" data-fac="${b.getAttribute('data-fac')}"${th?` data-theme="${th}"`:''} d="M${f(p0.x)},${f(p0.y)} C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(e.x)},${f(e.y)}"/>`;
  })).join('');
  /* segment qui mène à une partie jouée : couleur de la faction victorieuse */
  const seg=[]; let d2=''; 
  for(let i=0;i<P.length-1;i++){
    const a=P[i-1]||P[i], b=P[i], c=P[i+1], e=P[i+2]||c;
    seg.push(`M${b.x.toFixed(1)},${b.y.toFixed(1)} C${(b.x+(c.x-a.x)/6).toFixed(1)},${(b.y+(c.y-a.y)/6).toFixed(1)} ${(c.x-(e.x-b.x)/6).toFixed(1)},${(c.y-(e.y-b.y)/6).toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`);
  }
  /* graduation de cogitateur sous le bandeau du haut : petit cran tous les 40 px, grand tous les 200 */
  let ruler='<path class="ch-ruler" d="'; for(let x=0;x<W;x+=40) ruler+=`M${x},34v${x%200?4:9}`; ruler+='"/>';
  const wins=cols.map((c,i)=>{ const w=c.getAttribute('data-win'); return w?`<path class="ch-l-win" data-theme="${w}" d="${seg[i]}"/>`:''; }).join('');
  const sealed=rail.querySelector('.ch-act.sealed');
  const split=sealed ? sealed.getBoundingClientRect().left-R.left : W;
  let svg=rail.querySelector('svg.ch-line');
  if(!svg){ svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','ch-line'); svg.setAttribute('aria-hidden','true'); rail.prepend(svg); }
  svg.setAttribute('width',W); svg.setAttribute('height',H); svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<defs><clipPath id="chOpen"><rect x="0" y="0" width="${split}" height="${H}"/></clipPath>
      <clipPath id="chSealed"><rect x="${split}" y="0" width="${Math.max(0,W-split)}" height="${H}"/></clipPath></defs>
    <path class="ch-l-open" d="${d}" clip-path="url(#chOpen)"/>
    <path class="ch-l-sealed" d="${d}" clip-path="url(#chSealed)"/>${ruler}${wins}${branches}`;
  chronoMini();
  const host=document.getElementById('chrono');
  if(host&&host.classList.contains('mine')){ host.classList.remove('mine'); chronoMine(); }
}
window.addEventListener('resize',()=>{ if(CUR==='/actes') chronoLine(); });
/* réglette des actes : un repère par acte, largeur proportionnelle ; la fenêtre
   claire montre la portion de frise visible à l'écran */
function chronoMini(){
  const tr=document.querySelector('#chrono .ch-track'), mini=document.querySelector('#chrono .ch-mini'); if(!tr||!mini||!tr.scrollWidth) return;
  const acts=[...document.querySelectorAll('#chrono .ch-act')], W=tr.scrollWidth;
  mini.querySelectorAll('[data-mini]').forEach((b,i)=>{ if(acts[i]) b.style.flexGrow=acts[i].offsetWidth; });
  const v=mini.querySelector('.ch-mini-view');
  v.style.left=(tr.scrollLeft/W*100).toFixed(2)+'%'; v.style.width=(tr.clientWidth/W*100).toFixed(2)+'%';
}
/* « Ma route » : estompe ce qui ne concerne pas la ou les factions du joueur */
function chronoMine(){
  const host=document.getElementById('chrono'), btn=host.querySelector('.ch-mine-btn'); if(!btn) return;
  const on=!host.classList.contains('mine'), mine=ME.factions||[];
  host.classList.toggle('mine',on); btn.setAttribute('aria-pressed',on?'true':'false');
  host.querySelectorAll('[data-fac]').forEach(n=>{ const f=(n.getAttribute('data-fac')||'').split(' ');
    n.classList.toggle('is-mine', f.some(x=>mine.indexOf(x)>=0)); });
}
let CH_DRAG=null, CH_SWALLOW=false;
function chronoDrag(tr){
  if(!tr) return;
  tr.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0) return; CH_DRAG={tr,x:e.clientX,s:tr.scrollLeft,moved:false}; });
  tr.addEventListener('click',e=>{ if(CH_SWALLOW){ e.stopPropagation(); e.preventDefault(); CH_SWALLOW=false; } }, true);
  tr.addEventListener('dragstart',e=>e.preventDefault());
}
window.addEventListener('pointermove',e=>{ const d=CH_DRAG; if(!d) return; const dx=e.clientX-d.x;
  if(!d.moved && Math.abs(dx)>5){ d.moved=true; d.tr.classList.add('dragging'); }
  if(d.moved) d.tr.scrollLeft=d.s-dx; });
window.addEventListener('pointerup',()=>{ const d=CH_DRAG; if(!d) return; CH_SWALLOW=d.moved; CH_DRAG=null; d.tr.classList.remove('dragging'); setTimeout(()=>{CH_SWALLOW=false;},0); });
function chronoLieu(id){
  const s=id&&sysFind(id); if(!s) return '';
  const sub=[s.e.genre, s.parent?s.parent.nom:null].filter(Boolean).join(' · ');
  return `<div class="ch-lieu">
    ${s.img?`<img src="${s.img.src}" alt="${s.e.nom.replace(/"/g,'&quot;')}" loading="lazy" decoding="async">`:''}
    <div class="ch-lieu-t"><span class="ch-k">${sub}</span><strong>${s.e.nom}</strong>${s.e.type?`<em>${s.e.type}</em>`:''}
      <a class="ch-go" data-go="/systeme/${s.e.id}" href="#/systeme/${s.e.id}">Voir la fiche du Système →</a></div>
  </div>`;
}
function chronoSelect(key, silent){
  CHRONO_SEL=key;
  document.querySelectorAll('#chrono [data-ch]').forEach(b=>b.setAttribute('aria-pressed', b.getAttribute('data-ch')===key?'true':'false'));
  const pan=document.getElementById('chPanel'); if(!pan) return;
  pan.removeAttribute('data-theme'); pan.classList.remove('ferme');
  let html='', hdr='';
  if(key.indexOf('br:')===0){
    const b=BRANCHES.find(x=>'br:'+x.id===key); if(!b) return;
    const f=FACTIONS.find(x=>x.id===b.faction);
    if(f && b.etat!=='ferme') pan.setAttribute('data-theme', f.id);
    hdr=b.etat==='ferme'?'Données expurgées':'Embranchement · '+chronoRef(b.part)+'/'+String(BRANCHES.filter(x=>x.part===b.part).indexOf(b)+1).padStart(2,'0');
    if(b.etat==='ferme'){
      pan.classList.add('ferme');
      html=`<span class="eyebrow ch-ash">Embranchement · voie scellée</span><h3 class="ch-ash">Une porte s'est refermée</h3>
        <p class="ch-recit">Un objectif n'a pas été atteint. Ce qu'il aurait ouvert restera inconnu.</p>`;
    } else {
      html=`<span class="eyebrow">Embranchement · ${f?f.name:''}</span><h3>${b.titre}</h3>
        ${b.photo?`<figure class="ch-photo"><a href="${b.photo}" target="_blank" rel="noopener"><img src="${b.photo}" alt="Photo de la table : ${b.titre.replace(/"/g,'&quot;')}" loading="lazy"></a></figure>`:''}
        ${chronoLieu(b.lieu)}
        ${b.recit?`<p class="ch-recit">${b.recit}</p>`:''}
        ${b.gain?`<div class="ch-gain"><span class="ch-k">Débloqué · avantage de jeu</span><p>${b.gain}</p></div>`
          :`<div class="ch-gain cache"><span class="ch-k">Avantage de jeu</span><p>Réservé ${f?aFaction(f.name):"à l'armée concernée"}.</p></div>`}`;
    }
  } else {
    const g=chronoGroups().find(x=>x.parts.some(p=>p.id===key)); if(!g) return;
    const p=g.parts.find(x=>x.id===key);
    if(p.faction) pan.setAttribute('data-theme', p.faction);
    const pal=CHRONO_PALIERS[g.id]||'';
    hdr=g.sealed?'Accès refusé · archive scellée':(p.faction?'Arrivée':'Engagement')+' · '+chronoRef(p.id);
    if(g.sealed){
      html=`<span class="eyebrow ch-dim">${g.num} · ${pal}</span><h3 class="ch-dim">${g.title}</h3>
        <div class="seal locked">${LOCK} Données scellées</div><p class="ch-recit">${g.teaser||''}</p>`;
    } else {
      const f=p.faction&&FACTIONS.find(x=>x.id===p.faction);
      const eb=[g.num, p.faction?(f?f.name:''):p.label].filter(Boolean).join(' · ');
      const titre=p.titre||(p.etat==='a-venir'?'À venir':p.label);
      let res='';
      if(p.camps){
        const w=facByName(p.vainqueur);
        res=`<p class="ch-vs no-xref">${p.camps.join(' <span class="vs">contre</span> ')}</p>
          <p class="ch-win">${p.vainqueur==='Match nul'?'<span class="bdraw">Match nul</span>':`<span${w?` data-theme="${w.id}"`:''} class="win">Victoire · ${p.vainqueur}</span>`}</p>`;
      }
      const data=[p.date?['Date',p.date]:null, ['Palier',pal||'—'], ['Statut',{jouee:'Consigné','en-cours':'En cours','a-venir':'En attente'}[p.etat]||'—']].filter(Boolean);
      html=`<span class="eyebrow">${eb}</span><h3>${titre}</h3>
        <dl class="ch-data">${data.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${chronoLieu(p.lieu)}${res}
        ${p.resume?`<p class="ch-recit">${p.resume}</p>`:''}
        ${p.faction&&PROLOGUES[p.faction]?`<a class="ch-go" data-go="/actes/prologue-${p.faction}" href="#/actes/prologue-${p.faction}">Lire le prologue →</a>`:''}
        ${p.etat==='a-venir'&&!p.lieu?'<p class="ch-recit">Le lieu et les forces en présence seront révélés à l\'annonce de la partie.</p>':''}`;
      const br=BRANCHES.filter(b=>b.part===p.id);
      if(br.length) html+=`<p class="note">${br.length>1?br.length+' embranchements':'Un embranchement'} s'ouvre${br.length>1?'nt':''} depuis ce jalon.</p>`;
    }
  }
  pan.innerHTML='<button type="button" class="ch-close" aria-label="Fermer le détail">×</button>'
    +`<div class="ch-slate-h">+++ ${hdr} +++</div>`+html+'<div class="ch-slate-f">+++ Fin de transmission +++</div>'
    +'<span class="ch-corner tl" aria-hidden="true"></span><span class="ch-corner br" aria-hidden="true"></span>';
  pan.hidden=false;
  if(!silent) linkify(pan, CUR);
}
/* amène le jalon sélectionné au centre de la frise (saut instantané, sans animation) */
function chronoCenter(){
  const tr=document.querySelector('#chrono .ch-track'), n=document.querySelector('#chrono [aria-pressed="true"]');
  if(!tr||!n||!tr.clientWidth) return;
  chronoLine();
  const x=n.getBoundingClientRect().left-tr.getBoundingClientRect().left+tr.scrollLeft;
  tr.scrollLeft=Math.max(0, x-tr.clientWidth*0.4+n.offsetWidth/2);
}
document.addEventListener('click',e=>{
  if(e.target.closest('#chrono .ch-close')){ e.preventDefault(); document.getElementById('chPanel').hidden=true; return; }
  if(e.target.closest('#chrono .ch-mine-btn')){ e.preventDefault(); chronoMine(); return; }
  const mi=e.target.closest('#chrono [data-mini]');
  if(mi){ e.preventDefault(); const tr=document.querySelector('#chrono .ch-track'), acts=[...document.querySelectorAll('#chrono .ch-act')];
    const idx=[...document.querySelectorAll('#chrono [data-mini]')].indexOf(mi); if(acts[idx]) tr.scrollLeft=Math.max(0,acts[idx].offsetLeft-24); return; }
  const ar=e.target.closest('#chrono .ch-arrow');
  if(ar){ e.preventDefault(); const tr=document.querySelector('#chrono .ch-track');
    tr.scrollLeft+= (+ar.getAttribute('data-dir'))*Math.round(tr.clientWidth*0.6); return; }
  const n=e.target.closest('#chrono [data-ch]'); if(!n) return;
  e.preventDefault(); chronoSelect(n.getAttribute('data-ch'));
});

const SCORES=(()=>{const m={};FACTIONS.forEach(f=>m[f.name]=0);BATTLES.forEach(x=>{if(m[x.winner]!==undefined)m[x.winner]++;});return m;})();
function el(h){const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild;}
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const OPEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';

/* Dossiers de faction (dossiers.css) : un objet par faction, sur la liste et en tête de sa page.
   Textes : phrases et traits déjà présents dans FACTIONS, rien de nouveau. */
const DOSSIERS={
  necrons:{sous:"Necrons · Dynastie inconnue",phrase:"Ils ne défendent pas un territoire. Ils répondent à une convocation.",chef:"Szareth · le Premier Réveillé"},
  'red-choir':{sous:"World Eaters",phrase:"Pas de cri de guerre. Seulement le travail des chaînes et des haches.",chef:"Vortak, Gorge-Close"},
  'treizieme-cantique':{sous:"Emperor's Children",phrase:"Ils ne veulent pas la détruire. Ils veulent la posséder, la prolonger, s'y noyer.",chef:"Sigrim le Fourbe, l'Archisonneur"},
  custodes:{sous:"Adeptus Custodes",phrase:"Là où l'Astra Militarum tient des lignes, les Custodes tiennent des principes.",chef:"Aelric · Capitaine-Bouclier · Porteur du Verdict"},
  krieg:{sous:"Death Korps of Krieg",lignes:[["Unité","Death Korps of Krieg"],["Commandant","Maréchal de siège Kessler"],["Mention","Ne recule jamais"],["Observation","Compte chaque mètre"]]}
};
/* tete=false : lien de la liste ; tete=true : en-tête de la page.
   .eyebrow, h2, .accentbar et .meta .chip servent d'accroches aux modules fx-*.js. */
function dossierHTML(f, tete){
  const d=DOSSIERS[f.id]||{sous:f.real}, H=tete?'h2':'h3';
  const eb=tete?`<span class="eyebrow">${f.tag}</span>`:'';
  const titre=`<${H}>${f.name}${tete?'<span class="accentbar"></span>':''}</${H}>`;
  const sous=`<div class="meta"><span class="chip">${d.sous}</span></div>`;
  const phrase=d.phrase&&!tete?`<p>${d.phrase}</p>`:'', chef=d.chef?`<div class="chef">${d.chef}</div>`:'';
  const image='<div class="img" aria-hidden="true"></div>';
  const corps={
    necrons:()=>`${image}<div class="txt"><svg width="62" height="62" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M30 4 52 30 30 56 8 30Z"/><path d="M30 16v28M20 30h20"/></svg>${eb}${titre}${sous}${phrase}${chef}</div>`,
    'red-choir':()=>`<svg width="56" height="56" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="5" aria-hidden="true"><path d="M8 10 52 50M52 10 8 50M30 4v52"/></svg>${eb}${titre}${sous}${phrase}${chef}`,
    'treizieme-cantique':()=>`${'<i aria-hidden="true"></i>'.repeat(7)}<div class="voile"></div><div class="txt">${eb}${titre}${sous}${phrase}${chef}</div>`,
    custodes:()=>`<div class="cadre"><div class="txt">${eb}${titre}${sous}${phrase}${chef}</div>${image}</div>`,
    krieg:()=>`<div class="txt">${tete?eb:'<div class="cote">REGISTRE 88e · KRIEG</div>'}${titre}${tete?sous:''}<dl class="lignes">${d.lignes.slice(tete?1:0).map(l=>`<div><dt>${l[0]}</dt><dd>${l[1]}</dd></div>`).join('')}</dl></div><div class="photo" aria-hidden="true">${image}</div>`
  }[f.id];
  const dedans=corps?corps():eb+titre+sous;
  return tete?`<header class="dossier tete d-${f.id} no-xref">${dedans}</header>`
             :`<a class="dossier d-${f.id}" data-go="/factions/${f.id}" href="#/factions/${f.id}" data-theme="${f.id}">${dedans}</a>`;
}
function renderFactions(){
  const g=document.getElementById('factionGrid'); g.innerHTML='';
  FACTIONS.forEach(f=>g.appendChild(el(dossierHTML(f,false))));
}
function renderFactio(id){
  const f=FACTIONS.find(x=>x.id===id), d=document.getElementById('factioDetail');
  if(!f){d.className='sec factio';d.innerHTML='<a class="back" data-go="/factions">← Tous les dossiers</a><p>Dossier introuvable.</p>';return;}
  d.className='sec factio factio-'+id;
  const mode=heroMode(id);
  d.innerHTML=`<a class="back" data-go="/factions">← Tous les dossiers</a>
    ${dossierHTML(f,true)}
    <div class="subhead">Lore</div>
    <div class="lore">${f.lore.map(p=>`<p>${p}</p>`).join('')}</div>
    <div class="subhead">Dirigeant</div>
    <div class="leader" id="dirigeant">
      <div class="portrait"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".6"/><circle cx="12" cy="12" r="10.5" opacity=".3"/></svg></div>
      <div><div class="lname">${f.leader.name}</div><div class="ltitle">${f.leader.title}</div>
        <p class="lbio">${f.leader.bio}</p>
        <div class="traits">${f.leader.traits.map(t=>`<span>${t}</span>`).join('')}</div></div>
    </div>
    ${HEROTABLE[f.id] ? heroTableHTML(f.id, mode) : heroPathHTML(f.id)}
    ${armyHTML(f.id)}
    <div class="subhead">Récompenses de campagne</div>
    ${rewardsHTML(f.id)}
    <div class="subhead">Rôle dans la campagne</div>
    <div class="role"><p>${f.role}</p></div>
    <p class="note">Dirigeant, voie du héros, armée et récompenses provisoires — à valider.</p>`;
  if(mode!=='static' && HEROTABLE[id]) buildRecap(id, mode==='edit' ? (ME.progress[id]||{}) : (ALLPROG[id]||{}));
}
function renderActs(){
  const l=document.getElementById('actsList'); l.innerHTML='';
  ACTS.forEach(a=>{
    if(a.locked){
      l.appendChild(el(`<div class="act-card sealed" data-go="/actes/${a.id}">
        <div class="num">${a.num}</div><h3>${a.title}</h3><p>${a.teaser}</p>
        <div class="seal locked">${LOCK} Scellé</div></div>`));
    } else {
      l.appendChild(el(`<div class="act-card" data-go="/actes/${a.id}">
        <div class="num">${a.num}</div><h3>${a.title}</h3><p>${a.teaser}</p>
        <div class="seal open">${OPEN} Ouvert · lire</div></div>`));
    }
  });
}
/* ------------------------------------------------------------
   PROLOGUES DE FACTION
   Une partie d'introduction par joueur (Éveillés, Chœur Rouge,
   Treizième Cantique ; Max joue Krieg et Custodes).
   Route : /actes/prologue-<faction>. Contenu PUBLIC : rien qui soit
   réservé au maître de campagne (notes de cohérence, points à tester).
   ------------------------------------------------------------ */
const PROLOGUES={
  necrons:{
    title:"Reconnaissance d'un monde abandonné",
    texte:[
      "Le Lord avait fait retirer les relais d'Ashkar au troisième cycle de sa veille, sans attendre qu'on lui confie la régence de Naogeth. Dix-sept stations d'écoute, alignées le long de l'arc qui faisait face au huitième corps, s'étaient éteintes dans l'ordre exact où il les avait désignées, chacune au milieu d'une transmission de routine que personne, à l'autre bout, ne songea à trouver incomplète. Depuis des siècles, des optiques humaines restaient braquées sur son monde comme on surveille une tombe qu'on a soi-même scellée, et il avait suffi d'un ordre pour que ce regard se ferme. Dans les Strates Basses, l'éveil reprit ensuite son cours, strate après strate, sous la garde de nobles encore engourdis par soixante millions d'années de sommeil, dont certains ne retrouvaient pas tout à fait leur nom. Puis un capteur enfoui sous un puits de service de la Ruche Sépulcre enregistra une variation de masse qu'aucune table ne prévoyait : quelque chose descendait, à la verticale, à la vitesse régulière d'un câble que l'on déroule. L'alerte parvint jusqu'à sa salle d'audience. Le Lord venait d'aveugler ces créatures, et ses archives, closes au seuil du Grand Sommeil, ne leur consacraient pas même une entrée : à l'époque, ce n'était qu'une vermine sans langage sur un monde qu'aucun Phaeron n'avait jugé digne d'être moissonné. Dans toute l'histoire de la dynastie, aucune espèce mineure n'avait forcé l'entrée d'un monde-tombeau avant d'y être convoquée pour la moisson. Le Lord fit répéter la mesure trois fois, comme si l'erreur pouvait venir des instruments plutôt que de l'univers qu'il croyait retrouver.",
      "Le Lord ne descendit pas. Un noble de son rang ne se déplace pas pour constater une infraction : il délègue, puis il juge. Les Scarabs de la troisième strate veillaient déjà dans les galeries, et il les lança au-devant des intrus en essaims serrés, pour aller mesurer ce que les capteurs ne savaient pas nommer. Leurs images arrivèrent par fragments. Des corps de chair, enveloppés de manteaux épais, le visage caché sous des masques à filtre, progressaient en colonne dans des corridors que leur espèce n'avait jamais cartographiés, s'arrêtant à chaque embranchement pour tracer des signes à la craie sur les parois. Parmi eux avançait une silhouette qu'aucune classification ne parvenait à ranger avec les autres, trop dense pour de la chair, trop souple pour une machine, et les Scarabs qui s'en approchèrent cessèrent de transmettre l'un après l'autre. Le Lord ordonna qu'on réveille la première phalange. Il ignorait ce qu'était cette chose dorée. Il comptait l'apprendre en la démontant."
    ],
    cadre:[
      ["Camps","Les Éveillés contre une patrouille de la 88e de Krieg, sous la supervision d'un Custodien."],
      ["Lieu","Les Strates Basses, sous la Ruche Sépulcre, là où les corridors de la ruche morte cèdent la place aux galeries de la tombe."],
      ["Format","40K V11, 500 pts par camp, sans véhicule ni monstre. Base Boarding Actions adaptée, table d'environ 44\" x 30\", durée variable à partir du round 4."]
    ],
    imperium:[
      "Escouades Death Korps of Krieg, 10 figurines au plus par unité, composition libre dans la limite des points.",
      "1 Commissar.",
      "1 Krieg Heavy Weapons Squad (Krieg heavy flamer ou twin Krieg heavy stubber), scindée en 3 unités d'un servant.",
      "1 Custodien superviseur (Blade Champion ou Shield-Captain).",
      "Chaque contingent garde sa règle d'armée et un seul détachement, sans stratagème croisé.",
      "Toute la patrouille est déployée au départ, autour du puits de descente."
    ],
    eveilles:"Un contingent global de 500 pts, découpé librement en petites unités : 3 figurines aux rounds 1 et 2, 4 aux rounds 3 et 4, 5 ensuite. Chaque unité coûte sa part du prix de référence (par exemple 27 pts pour 3 Necron Warriors). Les Scarabs, par 3 socles, sont déjà sur la table au début de la partie. Les personnages entrent seuls.",
    entrees:[["Départ","—","Scarabs déjà en jeu"],["1","3","3 figurines"],["2","4","3 figurines"],["3","5","4 figurines"],["4","Le reste","4 figurines"],["5 et +","—","5 figurines"]],
    table:[
      ["A. Puits de descente","Centre de la table","Zone de déploiement de la patrouille et seule sortie de la carte."],
      ["B. Corridors de la ruche","Autour du puits","Murs humains effondrés, 2 points de relevé."],
      ["C. Galeries des crypte-stases","Ailes de la table","Couloirs étroits, 6 niches numérotées le long des murs, 2 points de relevé."],
      ["D. Seuil","Entre C et E","Porte scellée à la géométrie non humaine."],
      ["E. Salle haute","Un bord court","Les lentilles oculaires, 1 point de relevé majeur."]
    ],
    tableNotes:[
      "Toutes les portes sont fermées au départ. La patrouille les ouvre selon les règles Boarding Actions ; une porte s'ouvre d'elle-même quand une unité nécronne arrive par une niche voisine.",
      "Les murs coupent les lignes de vue. Les niches restent sur la table même inutilisées : la patrouille ne sait jamais lesquelles sont vides."
    ],
    regles:[
      ["Éveil par strates","Toute l'armée nécronne commence en réserve, sauf les Scarabs, placés dans les galeries (C) à plus de 6\" du puits avant le déploiement de la patrouille. Elle entre au maximum 3 unités au round 1, 4 au round 2, 5 au round 3, puis tout le reste au round 4. Chaque unité qui arrive lance 1D6 : sur 1 à 3, elle est placée mais reste inactive jusqu'au round suivant (elle ne bouge, ne tire et ne charge pas, mais peut être ciblée) ; sur 4 à 6, elle agit normalement."],
      ["Niches secrètes","Avant la partie, le joueur nécron note sur papier la niche d'arrivée de chaque unité et révèle chaque ligne au moment de l'arrivée. L'unité se place à 1\" de sa niche et à plus de 3\" de toute unité ennemie."],
      ["Le scan qui réveille","Chaque relevé réussi par la patrouille fait monter l'éveil d'un cran : au round suivant, le joueur nécron peut faire entrer une unité de plus que le maximum prévu."],
      ["Sous le regard de l'or","Une unité Krieg à 6\" ou moins du Custodien relance ses tests de Battle-shock."],
      ["Réanimation plafonnée","Les Protocoles de Réanimation ramènent seulement des figurines détruites, jamais au-delà de l'effectif d'entrée de l'unité."]
    ],
    actions:[
      ["Relevé","Une unité Krieg qui n'est pas en Battle-shock, à 1\" d'un point de relevé sans ennemi à portée d'engagement, commence l'action à sa phase de tir et la réussit à la fin du tour. Chaque point ne peut être relevé qu'une fois."],
      ["Sceller","Une unité Krieg non engagée, à 1\" d'une niche, lance 1D6 à sa phase de tir. Sur 5+, la niche est scellée jusqu'à la fin de la partie, mais l'unité subit -1 à la touche jusqu'à la fin du tour. Une unité nécronne prévue sur une niche scellée arrive par une autre niche ouverte, au choix du joueur nécron. Une unité ne peut pas sceller et faire un relevé dans le même tour."],
      ["La Brèche","Dès que toutes les niches sont scellées, la tombe se rouvre elle-même. Au début de son tour suivant, le joueur nécron place un pion Brèche contre un mur de bord de table, à plus de 6\" de toute unité Imperium. Toutes les unités encore en réserve arrivent par là, et la Brèche ne peut pas être scellée."]
    ],
    points:[
      ["Imperium","Relevé dans les corridors (B)","1 par point"],
      ["Imperium","Relevé dans les galeries (C)","2 par point"],
      ["Imperium","Relevé de la salle haute (E)","4"],
      ["Imperium","Custodien sorti par le puits","2"],
      ["Éveillés","Unité Imperium détruite","2 par unité (les 3 servants d'arme lourde comptent comme une seule)"],
      ["Éveillés","Custodien détruit","3 de plus"],
      ["Éveillés","Aucun témoin : aucune unité Imperium sortie à la fin","3"]
    ],
    fin:[
      "Les relevés ne comptent que si au moins une unité Imperium sort par le puits. Sans témoin, rien de ce qui a été vu n'existe.",
      "À partir du round 3, une unité entièrement dans la zone A à la fin de sa phase de mouvement peut quitter la table. Elle ne revient pas.",
      "Durée variable : à la fin du round 4, lancez 1D6 ; sur 4+, la partie continue. Il faut ensuite 5+ à la fin du round 5, puis 6+ à la fin de chaque round suivant. La partie s'arrête aussi dès que toutes les unités Imperium restantes sont sorties. Le camp qui a le plus de PV l'emporte."
    ],
    enjeux:[
      ["Victoire des Éveillés","1 point dans la Voie du héros de Szareth, ou un trait mineur de faction.","La tombe s'est refermée"],
      ["Victoire de l'Imperium","Un avantage de préparation à usage unique, utilisable seulement contre les Éveillés, au plus tard à la fin de l'Acte II.","Les relevés de la salle haute"],
      ["Égalité","Aucun.","Les deux voies restent scellées"]
    ]
  }
};
function renderPrologue(fid, d){
  const P=PROLOGUES[fid], f=FACTIONS.find(x=>x.id===fid);
  if(!P||!f){ d.innerHTML='<a class="back" data-go="/actes">← Tous les actes</a><p>Prologue introuvable.</p>'; return; }
  d.setAttribute('data-theme', fid);
  const tbl=(head,rows)=>`<div class="tablewrap sys-table pro-table"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const dl=list=>`<dl class="pro-list">${list.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  d.innerHTML=`<a class="back" data-go="/actes">← Tous les actes</a>
    <span class="eyebrow">Prologue · ${f.name}</span><h2>${P.title}<span class="accentbar"></span></h2>
    <div class="subhead">Ouverture · lore canonique</div>
    <div class="lore block">${P.texte.map(p=>`<p>${p}</p>`).join('')}</div>
    <div class="subhead">La mission</div>
    <div class="panel">${dl(P.cadre)}</div>
    <div class="subhead">Forces en présence</div>
    <div class="panel"><h4 class="pro-h">Imperium</h4><ul class="pro-ul">${P.imperium.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h4 class="pro-h">${f.name}</h4><p>${P.eveilles}</p></div>
    ${tbl(['Round','Unités max','Taille des unités'],P.entrees)}
    <div class="subhead">La table</div>
    ${tbl(['Zone','Position','Contenu'],P.table)}
    <div class="panel">${P.tableNotes.map(x=>`<p>${x}</p>`).join('')}</div>
    <div class="subhead">Règles spéciales</div>
    <div class="panel">${dl(P.regles)}</div>
    <div class="subhead">Actions et Brèche</div>
    <div class="panel">${dl(P.actions)}</div>
    <div class="subhead">Objectifs et points</div>
    ${tbl(['Camp','Condition','PV'],P.points)}
    <div class="panel">${P.fin.map(x=>`<p>${x}</p>`).join('')}</div>
    <div class="subhead">Enjeux</div>
    ${tbl(['Issue','Bonus de jeu','Embranchement'],P.enjeux)}
    <p class="adapt">Le récit reste le même quel que soit le résultat : seuls le bonus et l'embranchement de la chronologie en dépendent. Une fois débloqué, l'embranchement est visible de tous ; l'avantage de jeu qu'il porte n'est affiché qu'à la faction concernée.</p>`;
}
function renderActe(id){
  const a=ACTS.find(x=>x.id===id), d=document.getElementById('acteDetail');
  d.removeAttribute('data-theme');
  if(id.indexOf('prologue-')===0){ renderPrologue(id.slice(9), d); return; }
  if(!a){d.innerHTML='<a class="back" data-go="/actes">← Tous les actes</a><p>Acte introuvable.</p>';return;}
  if(a.locked){
    d.innerHTML=`<a class="back" data-go="/actes">← Tous les actes</a>
      <span class="eyebrow">${a.num}</span><h2 style="color:var(--bone-dim)">${a.title}</h2><span class="accentbar" style="background:var(--bone-dim);box-shadow:none"></span>
      <div class="block"><div class="seal locked" style="font-size:.8rem">${LOCK} Acte scellé</div>
      <p style="color:var(--bone-dim);max-width:680px;margin-top:14px">${a.teaser}</p>
      <p class="note">Cet acte n'est pas encore ouvert. Son contenu n'existera côté joueurs qu'au moment où le maître de campagne le publiera.</p></div>`;
    return;
  }
  d.innerHTML=`<a class="back" data-go="/actes">← Tous les actes</a>
    <span class="eyebrow">${a.num}</span><h2>${a.title}<span class="accentbar"></span></h2>
    <div class="subhead">Ouverture · lore canonique</div>
    <div class="lore block">${a.lore.map(p=>`<p>${p}</p>`).join('')}</div>
    <div class="subhead">État de campagne · conséquences</div>
    <div class="panel">${a.state.map(s=>`<p>${s}</p>`).join('')}</div>
    <p class="adapt">Cette section évolue selon les résultats des batailles ; l'ouverture, elle, reste fixe.</p>`;
}
function renderBattles(){
  const host=document.getElementById('battleHistory'); host.innerHTML='';
  ACTS.forEach(a=>{
    const list=BATTLES.filter(b=>b.act===a.num);
    let rows;
    if(list.length){
      rows=list.map(x=>{const draw=x.winner==='Match nul';
        return `<div class="brow">
          <div class="bpart">${x.part||''}</div>
          <div class="bmain"><div class="bvs">${x.a} <span class="vs">vs</span> ${x.b}</div>
            <div class="bmeta">${x.mission} · ${x.place} · ${x.date}</div></div>
          <div class="bres">${draw?'<span class="bdraw">Match nul</span>':`<span class="win">${x.winner}</span>`}</div>
        </div>`;}).join('');
    } else {
      rows=`<div class="bempty">Aucune bataille consignée${a.locked?' · acte scellé':''}.</div>`;
    }
    host.appendChild(el(`<div class="bact"><div class="bact-h"><span class="ba-num">${a.num}</span><span class="ba-title">${a.title}</span></div>${rows}</div>`));
  });
  const s=document.getElementById('standings'); s.innerHTML='';
  const max=Math.max(1,...Object.values(SCORES));
  FACTIONS.forEach(f=>{const v=SCORES[f.name]||0,w=Math.round(v/max*100);
    s.appendChild(el(`<div data-theme="${f.id}"><div class="standrow"><div class="nm"><span class="dot"></span>${f.name}</div><span class="v">${v} V</span></div>
      <div class="bar-bg"><i style="width:${Math.max(4,w)}%"></i></div></div>`));});
}
function renderJournal(){
  const j=document.getElementById('journalBody'); j.innerHTML='';
  JOURNAL.forEach(e=>j.appendChild(el(`<article class="entry"><div class="ehead"><span class="edate">${e.date}</span><span class="eauth">${e.author}</span></div>
    <h3>${e.title}</h3>${e.body.map(p=>`<p>${p}</p>`).join('')}</article>`)));
}

function heroTableHTML(id, mode){
  const h=HEROTABLE[id]; if(!h) return '';
  const track = mode==='edit' || mode==='view';
  const editable = mode==='edit';
  const prog = mode==='edit' ? (ME.progress[id]||{}) : (mode==='view' ? (ALLPROG[id]||{}) : {});
  const entry=(r,kind,i)=>{
    const isM=kind==='m';
    if(!track){
      return `<div class="hrow ${isM?'malusrow':''}">
        <div class="hrow-h"><span class="htitre">${r.titre}</span><span class="hseuil ${isM?'malseuil':''}">Seuil ${r.seuil}${r.irr?' · irréversible':''}</span></div>
        <div class="hfait"><span class="hlab">Fait d'arme${isM?' négatif':''}</span>${r.fait}</div>
        <div class="hregle">${isM?r.effet:r.regle}</div></div>`;
    }
    const key=kind+i, seuil=parseInt(r.seuil,10)||1, count=prog[key]||0;
    const unlocked=count>=seuil;
    const ctrl = editable ? `<button class="tbtn minus" aria-label="Retirer">−</button><button class="tbtn plus" aria-label="Ajouter">+</button>` : '';
    return `<div class="hrow ${isM?'malusrow':''} track ${unlocked?'unlocked':''}" data-fac="${id}" data-kind="${kind}" data-key="${key}" data-seuil="${seuil}">
      <div class="hrow-h">
        <span class="htitre">${r.titre}</span>
        <span class="hstate">
          <span class="hbadge">${isM?'Subi':'Débloqué'}</span>
          <span class="hcount"><b class="cval">${count}</b> / ${seuil}</span>
          ${ctrl}
        </span>
      </div>
      <div class="hseuil-line"><span class="hseuil ${isM?'malseuil':''}">Seuil ${r.seuil}${r.irr?' · irréversible':''}</span></div>
      <div class="hfait"><span class="hlab">Fait d'arme${isM?' négatif':''}</span>${r.fait}</div>
      <div class="hregle">${isM?r.effet:r.regle}</div></div>`;
  };
  const voie=h.voie.map((r,i)=>entry(r,'v',i)).join('');
  const malus=h.malus.map((r,i)=>entry(r,'m',i)).join('');
  const cr=h.couronnement; let crown='';
  if(cr){
    if(track){
      const n=h.voie.reduce((a,r,i)=>a+(((prog['v'+i]||0)>=(parseInt(r.seuil,10)||1))?1:0),0), on=n>=3;
      crown=`<div class="hrow crown ${on?'unlocked':'locked'}" data-fac="${id}" data-kind="crown">
        <div class="hrow-h"><span class="htitre">${cr.titre}</span><span class="hseuil crownseuil">Couronnement</span></div>
        <div class="hfait"><span class="hlab">Déblocage</span>${cr.fait}</div>
        <div class="hregle">${cr.regle}</div>
        <div class="crownstate">${on?'✦ Couronnement débloqué — 3 titres obtenus':('Verrouillé — '+Math.min(n,3)+'/3 titres requis')}</div></div>`;
    } else {
      crown=`<div class="hrow crown">
        <div class="hrow-h"><span class="htitre">${cr.titre}</span><span class="hseuil crownseuil">Couronnement</span></div>
        <div class="hfait"><span class="hlab">Déblocage</span>${cr.fait}</div>
        <div class="hregle">${cr.regle}</div></div>`;
    }
  }
  const adminOther = ME.role==='admin' && (ME.factions||[]).indexOf(id)<0;
  const banner = mode==='view'
    ? `<div class="gmview">Vue maître de campagne — progression réelle du joueur · lecture seule</div>`
    : (adminOther && mode==='edit'
        ? `<div class="gmview">Bac à sable — test des effets · sans impact sur la progression réelle du joueur</div>`
        : '');
  const recap = track ? `<div id="recap-${id}" class="recap"></div>` : '';
  return `<div class="subhead">Voie du héros</div>
    ${banner}${recap}
    <div class="herotable" data-fac="${id}">${voie}${crown}</div>
    <div class="subhead">Tableau des malus</div>
    <div class="herotable" data-fac="${id}">${malus}</div>`;
}
function heroPathHTML(id){
  const h=HEROPATH[id]; if(!h) return '';
  const node=n=>`<div class="node hero ${n.active?'active':'locked'}">
    <div class="tier"><span>${n.tier}</span><span class="state">${n.active?'Atteint':'À débloquer'}</span></div>
    <div class="nm">${n.name}</div><p class="trig">${n.trig}</p><p class="eff">${n.eff}</p></div>`;
  return `<div class="subhead">Voie du héros</div>
    <p class="hero-intro">${h.intro}</p>
    <div class="heropath"><div class="path">${h.nodes.map(node).join('')}</div></div>`;
}
function rewardsHTML(id){
  const r=REWARDS[id]; if(!r) return '';
  return `<div class="rewards">${r.map(o=>`<div class="reward ${o.status}">
    <div class="rhead"><span class="rstatus">${RLAB[o.status]}</span><span class="robj">${o.obj}</span></div>
    <p class="rcond">${o.cond}</p>
    <div class="rgain"><span class="rg-l">Récompense</span>${o.reward}</div></div>`).join('')}</div>`;
}
function armyHTML(id){
  const a=ARMIES[id]; if(!a) return '';
  const tot=a.roster.reduce((s,u)=>s+u.pts,0);
  const rows=a.roster.map(u=>`<div class="rrow"><div class="rleft"><span class="ru">${u.unit}</span><span class="rr">${u.role}</span></div><span class="rp">${u.pts} pts</span></div>`).join('');
  return `<div class="subhead">Armée</div>
    <p class="army-style">${a.style}</p>
    <div class="army-meta">Ordre de bataille · ${a.format} · total indicatif ${tot} pts</div>
    <div class="roster">${rows}</div>`;
}
function destineeHTML(id){
  const d=DESTINEES.find(x=>x.id===id); if(!d) return '';
  const node=(n,kind)=>`<div class="node ${kind} ${n.active?'active':'locked'}">
    <div class="tier"><span>${n.tier}</span><span class="state">${n.active?'Atteint':'À débloquer'}</span></div>
    <div class="nm">${n.name}</div><p class="trig">${n.trig}</p><p class="eff">${n.eff}</p></div>`;
  return `<div class="rootnode"><span class="rl">Racine</span>${d.root}</div>
    <div class="branches">
      <div class="branch asc"><h4>Voie de l'Ascension · Faveurs</h4><div class="path">${d.asc.map(n=>node(n,'asc')).join('')}</div></div>
      <div class="branch ruin"><h4>Voie de la Ruine · Fardeaux</h4><div class="path">${d.ruin.map(n=>node(n,'ruin')).join('')}</div></div>
    </div>`;
}
const VIEWS={'/':'v-accueil','/systeme':'v-systeme','/factions':'v-factions','/actes':'v-actes','/batailles':'v-batailles'};
/* Cartes de bataille (tables.js + tables.css), chargées à la demande :
   - /atelier : éditeur réservé à l'admin (la RLS Supabase fait la vraie protection) ;
   - /batailles : cartes publiées, en lecture seule. */
let TABLES_P=null;
function loadTables(){
  if(window.CytTables) return Promise.resolve(window.CytTables);
  if(TABLES_P) return TABLES_P;
  TABLES_P=new Promise((res,rej)=>{
    const l=document.createElement('link'); l.rel='stylesheet'; l.href='tables.css'; document.head.appendChild(l);
    const s=document.createElement('script'); s.src='tables.js';
    s.onload=()=>res(window.CytTables); s.onerror=()=>{ TABLES_P=null; rej(new Error('tables.js')); };
    document.head.appendChild(s);
  });
  return TABLES_P;
}
function mountTables(viewId){
  if(viewId==='v-atelier'&&ME.role==='admin') loadTables().then(T=>T&&T.mountAtelier(document.getElementById('atelierBody'),{sb,systeme:(typeof SYSTEME!=='undefined'?SYSTEME:null)})).catch(()=>{});
  else if(viewId==='v-batailles'&&sb) loadTables().then(T=>T&&T.renderPublished(document.getElementById('battleMaps'),{sb})).catch(()=>{});
}
/* Carte interactive de la page Système (carte.js, images dans carte/), chargée à la demande.
   On attend la session : rien n'est téléchargé derrière l'écran de connexion. */
let CARTE_P=null;
function loadCarte(){
  if(CARTE_P) return CARTE_P;
  const hote=document.getElementById('carte');
  CARTE_P=new Promise((res,rej)=>{
    const s=document.createElement('script'); s.src='carte.js';
    s.onload=()=>res(window.CytCarte); s.onerror=()=>rej(new Error('carte.js'));
    document.head.appendChild(s);
  }).then(C=>{ C.mount(hote); return C; });
  CARTE_P.catch(()=>{ CARTE_P=null; hote.classList.add('absente'); });
  return CARTE_P;
}
function show(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id===id));}
function setActive(r){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('data-go')===r));}

/* ------------------------------------------------------------
   ROUTEUR
   La route est écrite dans l'adresse (#/systeme/naogeth) :
   - le bouton retour du navigateur ramène à la page précédente,
     à la position de lecture où on l'avait quittée ;
   - une adresse peut être partagée ou ouverte dans un nouvel onglet.
   Formes : /  /systeme  /systeme/<id>  /factions  /factions/<id>
            /factions/<id>/dirigeant  /actes  /actes/<id>  /batailles
            /atelier (admin seulement)
   ------------------------------------------------------------ */
function routeFromHash(){
  const h=location.hash||'';
  return h.indexOf('#/')===0 ? decodeURIComponent(h.slice(1)) : '/';
}
function go(route, opts){
  opts=opts||{};
  if(!route) route='/';
  const p=route.split('/').filter(Boolean);
  let viewId, active, anchor=null;
  if(p[0]==='factions'&&p[1]){ renderFactio(p[1]); viewId='v-factio'; active='/factions'; if(p[2]) anchor=p[2]; }
  else if(p[0]==='actes'&&p[1]){ renderActe(p[1]); viewId='v-acte'; active='/actes'; }
  else if(p[0]==='systeme'){ viewId='v-systeme'; active='/systeme'; if(p[1]) anchor='ancre-'+p[1]; }
  else if(p[0]==='atelier'){ viewId = ME.role==='admin' ? 'v-atelier' : 'v-accueil'; active = ME.role==='admin' ? '/atelier' : '/'; }
  else { const base='/'+(p[0]||''); viewId=VIEWS[base]||'v-accueil'; active=VIEWS[base]?base:'/'; }
  show(viewId); setActive(active);
  if(viewId==='v-actes') chronoCenter();
  const fac = (p[0]==='factions' && p[1] && FACTIONS.some(f=>f.id===p[1])) ? p[1] : 'hub';
  document.body.setAttribute('data-theme', fac);   // un thème de couleur par page (voir style.css)
  linkify(document.getElementById(viewId), route);
  CUR=route;
  try{ history[opts.push?'pushState':'replaceState']({route:route,y:0}, '', '#'+route); }catch(e){}
  document.querySelectorAll('.is-target').forEach(n=>n.classList.remove('is-target'));
  const target = anchor ? document.getElementById(anchor) : null;
  if(target) target.classList.add('is-target');
  // sauts instantanés : html a scroll-behavior:smooth, qui animerait des milliers de pixels
  const jump=y=>{ try{ window.scrollTo({top:y,left:0,behavior:'instant'}); }catch(e){ window.scrollTo(0,y); } };
  if(typeof opts.y==='number') jump(opts.y);
  else if(opts.keepScroll) {}
  else if(target){ const bar=document.querySelector('header.bar'); jump(target.getBoundingClientRect().top + window.scrollY - (bar?bar.offsetHeight:70) - 14); }
  else jump(0);
  if(viewId==='v-systeme' && !document.body.classList.contains('locked') && document.getElementById('gate').classList.contains('hidden')) loadCarte().catch(()=>{});   // carte interactive (carte.js)
  mountTables(viewId);   // cartes de bataille (tables.js), chargées à la demande
  if(window.CytFX) window.CytFX.onView(fac, viewId, opts);   // effets de faction (fx-custodes.js)
}
/* navigation déclenchée par un clic : mémorise la position de lecture actuelle */
function navigate(route){
  if(route===CUR){ go(route); return; }
  try{ history.replaceState({route:CUR,y:window.scrollY}, '', '#'+CUR); }catch(e){}
  go(route,{push:true});
}
window.addEventListener('popstate', function(e){
  const st=e.state||{};
  go(st.route||routeFromHash(), {y: typeof st.y==='number' ? st.y : 0});
});

/* ------------------------------------------------------------
   RENVOIS AUTOMATIQUES
   Les noms de personnages, planètes, lunes et lieux importants
   deviennent des liens vers leur fiche. Les termes viennent de
   systeme.js (SYSTEME[].termes, PERSONNAGES).
   XREF_MODE : 'paragraphe' = première mention dans chaque paragraphe
               'toutes'     = chaque mention
   Pas de lien vers la fiche où l'on se trouve déjà.
   ------------------------------------------------------------ */
const XREF_MODE='paragraphe';
const XREF_BLOCKS='p,li,td,dd,.hregle,.hfait,.rcond,.rgain,.bmeta';
const XREF_SKIP='a,button,h1,h2,h3,h4,.hero,.eyebrow,.chip,.subhead,.hlab,.htitre,.note,.gmview,.recap-h,.no-xref';
let XREF=null, XREF_RE=null;
function buildXref(){
  const list=[];
  const add=(termes,route,indice,theme)=>(termes||[]).forEach(t=>list.push({t:t,route:route,indice:indice,theme:theme||null}));
  FACTIONS.forEach(f=>{
    const termes=PERSONNAGES[f.id]||[];
    if(termes.length) add(termes,'/factions/'+f.id+'/dirigeant', termes[0]+', '+f.leader.title, f.id);
  });
  const walk=e=>{ add(e.termes,'/systeme/'+e.id, e.nom.replace(/^(La |Le |Les |L')/,'')+(e.type?', '+e.type.charAt(0).toLowerCase()+e.type.slice(1):'')); (e.enfants||[]).forEach(walk); };
  SYSTEME.corps.forEach(walk);
  SYSTEME.sousSecteur.systemes.forEach(walk);
  add(SYSTEME.sousSecteur.termes,'/systeme/cythonis','Le sous-secteur Cythonis');
  list.sort((a,b)=>b.t.length-a.t.length);
  XREF={}; list.forEach(x=>{ if(!XREF[x.t]) XREF[x.t]=x; });
  const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]");
  const L="A-Za-z0-9_À-ÖØ-öø-ÿŒœ";
  XREF_RE=new RegExp('(^|[^'+L+'-])('+list.map(x=>esc(x.t)).join('|')+')(?!['+L+'-])','g');   // pas de lien dans « Cythonis-VII »
}
function pageOf(route){ return route.split('/').filter(Boolean).slice(0,2).join('/'); }
function linkify(root, route){
  if(!root || typeof SYSTEME==='undefined') return;
  if(XREF_RE===null){ try{ buildXref(); }catch(e){ XREF_RE=false; } }
  if(!XREF_RE) return;
  const page=pageOf(route||'/');
  const walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes=[]; let n; while((n=walker.nextNode())) nodes.push(n);
  const used=new Map();
  nodes.forEach(node=>{
    const par=node.parentElement; if(!par || par.closest(XREF_SKIP)) return;
    const blk=par.closest(XREF_BLOCKS); if(!blk || !root.contains(blk)) return;
    const txt=node.nodeValue;
    XREF_RE.lastIndex=0; if(!XREF_RE.test(txt)) return;
    let set=used.get(blk);
    if(!set){ set=new Set([].map.call(blk.querySelectorAll('a.xref'),a=>a.getAttribute('data-go'))); used.set(blk,set); }
    const selfEl=par.closest('[data-xref-self]'), self=selfEl?selfEl.getAttribute('data-xref-self'):null;
    const frag=document.createDocumentFragment(); let last=0, m, changed=false;
    XREF_RE.lastIndex=0;
    while((m=XREF_RE.exec(txt))){
      const term=m[2], start=m.index+m[1].length, x=XREF[term.replace(/’/g,"'")];
      if(!x || x.route===self) continue;
      if(x.route.indexOf('/factions/')===0 && pageOf(x.route)===page) continue;   // personnage sur sa propre page
      if(XREF_MODE!=='toutes' && set.has(x.route)) continue;
      set.add(x.route);
      frag.appendChild(document.createTextNode(txt.slice(last,start)));
      const a=document.createElement('a');
      a.className='xref'; a.href='#'+x.route; a.setAttribute('data-go',x.route); a.title=x.indice;
      if(x.theme) a.setAttribute('data-theme',x.theme);
      a.textContent=term; frag.appendChild(a);
      last=start+term.length; changed=true;
    }
    if(!changed) return;
    frag.appendChild(document.createTextNode(txt.slice(last)));
    par.replaceChild(frag,node);
  });
}

/* ------------------------------------------------------------
   PAGE SYSTÈME (rendue une fois, depuis systeme.js)
   ------------------------------------------------------------ */
function sysEntry(e, depth){
  const route='/systeme/'+e.id;
  const meta=[];
  if(e.pop) meta.push(`<div><dt>Population</dt><dd>${e.pop}</dd></div>`);
  if(e.classe) meta.push(`<div><dt>${e.genre==='Système'?'Statut':'Classification'}</dt><dd><em>${e.classe}</em></dd></div>`);
  if(e.ref) meta.push(`<div><dt>Référence</dt><dd>${e.ref}</dd></div>`);
  const head = depth===0
    ? `<div class="corps-h">${e.num?`<span class="corps-num">${e.num}</span>`:''}<h3>${e.nom}</h3></div>`
    : `<div class="corps-h"><span class="corps-genre">${e.genre}${e.num?' '+e.num:''}</span><h4>${e.nom}</h4></div>`;
  return `<article class="corps${depth?' enfant':''}" id="ancre-${e.id}" data-xref-self="${route}">
    ${head}
    ${e.type?`<div class="corps-type">${e.type}</div>`:''}
    ${meta.length?`<dl class="corps-meta">${meta.join('')}</dl>`:''}
    ${sysImages(e)}
    <button class="corps-carte" type="button" data-carte="${e.id}">Voir sur la carte</button>
    ${(e.lore||[]).length?`<div class="sys-lore">${e.lore.map(t=>`<p>${t}</p>`).join('')}</div>`:''}
    ${(e.enfants||[]).length?`<div class="corps-enfants">${e.enfants.map(c=>sysEntry(c,depth+1)).join('')}</div>`:''}
  </article>`;
}
/* Illustrations d'un corps : e.images = [{src, w, h, legende?}], fichiers dans systeme/.
   Clic = image en grand dans un nouvel onglet. Chargement différé : la page
   Système rend toutes les fiches d'un coup. */
function sysImages(e){
  const L=e.images||[]; if(!L.length) return '';
  const nom=e.nom.replace(/"/g,'&quot;');
  return `<div class="corps-imgs${L.length>1?' duo':''}">${L.map(im=>{
    const alt=nom+(im.legende?', '+im.legende.toLowerCase():'');
    return `<figure class="corps-img"><a href="${im.src}" target="_blank" rel="noopener" title="${alt} (ouvrir en grand)"><img src="${im.src}" alt="${alt}"${im.w?` width="${im.w}" height="${im.h}"`:''} loading="lazy" decoding="async"></a>${im.legende?`<figcaption>${im.legende}</figcaption>`:''}</figure>`;
  }).join('')}</div>`;
}
function sysTable(head, rows){
  return `<div class="tablewrap sys-table"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function renderSysteme(){
  const host=document.getElementById('systemeBody'); if(!host || typeof SYSTEME==='undefined') return;
  const S=SYSTEME, ss=S.sousSecteur;
  const index=S.corps.map(e=>`<li><a data-go="/systeme/${e.id}" href="#/systeme/${e.id}">${e.num?`<span class="n">${e.num}</span>`:''}${e.nom}</a></li>`).join('')
    + `<li><a data-go="/systeme/institutions" href="#/systeme/institutions">Institutions et décrets</a></li>`
    + `<li><a data-go="/systeme/cythonis" href="#/systeme/cythonis">Le sous-secteur Cythonis</a></li>`;
  host.innerHTML=`<dl class="fiche">${S.fiche.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
    <ol class="sys-index">${index}</ol>
    <div class="subhead">Les orbites</div>
    ${S.corps.map(e=>sysEntry(e,0)).join('')}
    <section class="sys-block" id="ancre-institutions" data-xref-self="/systeme/institutions">
      <div class="subhead">Institutions</div>
      ${sysTable(['Acteur','Siège','Nature'], S.institutions)}
      <div class="subhead">Décrets et interdits en vigueur</div>
      ${sysTable(['Décret','Objet','Émetteur'], S.decrets)}
    </section>
    <section class="sys-block" id="ancre-cythonis" data-xref-self="/systeme/cythonis">
      <div class="sec-head sys-sec-head"><span class="eyebrow">Au-delà du système</span><h2>Le sous-secteur Cythonis</h2></div>
      <div class="sys-lore">${ss.intro.map(t=>`<p>${t}</p>`).join('')}</div>
      <dl class="fiche">${ss.position.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
      <div class="subhead">Pourquoi Cytherea compte</div>
      <div class="sys-lore"><p>${ss.compte.intro}</p><ol class="sys-points">${ss.compte.points.map(t=>`<li>${t}</li>`).join('')}</ol><p>${ss.compte.conclusion}</p></div>
      <div class="subhead">Les autres systèmes</div>
      ${ss.systemes.map(e=>sysEntry(e,0)).join('')}
      <div class="subhead">Routes warp</div>
      ${sysTable(['Route','Trajet','Durée','Statut'], ss.routes)}
      <div class="sys-lore">${ss.routesNote.map(t=>`<p>${t}</p>`).join('')}</div>
    </section>`;
}
document.addEventListener('click',e=>{
  const tb=e.target.closest('.tbtn');
  if(tb){ e.preventDefault(); const row=tb.closest('.hrow.track'); if(row) adjustEntry(row, tb.classList.contains('plus')?1:-1); return; }
  const vc=e.target.closest('[data-carte]');
  if(vc){ e.preventDefault(); navigate('/systeme'); loadCarte().then(C=>C.voir(vc.getAttribute('data-carte'))).catch(()=>{}); return; }
  const ca=e.target.closest('[data-campagne]');   // accueil : ouvre la carte sur l'acte en cours
  if(ca){ e.preventDefault(); navigate('/systeme'); loadCarte().then(C=>C.guerre(ca.getAttribute('data-campagne'))).catch(()=>{}); return; }
  const j=e.target.closest('[data-jump]');
  if(j){e.preventDefault();const t=document.getElementById(j.getAttribute('data-jump'));if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const t=e.target.closest('[data-go]');if(!t)return;
  if(t.tagName==='A' && t.getAttribute('href') && (e.ctrlKey||e.metaKey||e.shiftKey)) return;
  e.preventDefault();navigate(t.getAttribute('data-go'));
});
renderSysteme();renderFactions();renderActs();renderChrono();renderBattles();go(CUR);initAuth();
