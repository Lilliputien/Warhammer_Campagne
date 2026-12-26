/* ============================================================
   CYTHEREA — MUSIQUE D'AMBIANCE
   Coupée par défaut : un navigateur interdit le son avant un clic, et un
   joueur qui ouvre le site au bureau ne veut pas être surpris.
   Le choix est retenu : à la visite suivante, elle reprend au premier geste.
   Musique composée pour le site. Instruments : Sonatina Symphonic Orchestra
   (CC Sampling Plus 1.0) et VSCO 2 Community Edition (CC0).
   Chaque fichier contient une seconde de marge de chaque côté ; on boucle
   au milieu, là où le son est périodique, donc sans couture.
   ============================================================ */
window.CytSon=(()=>{'use strict';
const PISTES={croisade:{src:'ambiance/croisade.mp3',d:36*4*60/69}},CLE='cyt-ambiance',NIV=.55;
let ctx=null,gain=null,src=null,piste='croisade',on=false,cache={},n=0;
let voulu=false;try{voulu=localStorage.getItem(CLE)==='1'}catch(e){}
const b=document.createElement('button');b.type='button';b.className='son';b.id='son';
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.6L12 6v12l-4.4-3.5H4z"/><path class="o" d="M15 9.2a4 4 0 0 1 0 5.6M17.4 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
const etat=()=>{b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?"Couper la musique d'ambiance":"Lancer la musique d'ambiance");b.title=on?'Couper la musique':'Lancer la musique'};
async function joue(){const k=++n;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(!gain){gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}ctx.resume();const p=PISTES[piste];
    if(!cache[piste]){const r=await fetch(p.src);if(!r.ok)throw Error(r.status);const a=await r.arrayBuffer();cache={[piste]:await ctx.decodeAudioData(a)}}if(k!==n||!on)return;
    coupe(.6);src=ctx.createBufferSource();src.buffer=cache[piste];src.loop=true;src.loopStart=.5;src.loopEnd=.5+p.d;const g=ctx.createGain();g.gain.value=1;src.connect(g);g.connect(gain);src.g=g;src.start(0,.5);monte(NIV,3)}catch(e){on=false;etat()}}
function monte(v,s){const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(v,t+s)}
function coupe(s){if(!src)return;const o=src,t=ctx.currentTime;src=null;o.g.gain.setValueAtTime(1,t);o.g.gain.linearRampToValueAtTime(0,t+s);o.stop(t+s+.1)}
function regle(v){on=v;etat();try{localStorage.setItem(CLE,v?'1':'0')}catch(e){}if(v)joue();else{n++;if(gain){monte(0,.8);coupe(.8)}}}
b.addEventListener('click',()=>regle(!on));etat();const tete=document.querySelector('header.bar .wrap'),nav=document.getElementById('nav');tete&&nav?tete.insertBefore(b,nav.parentNode===tete?nav:[...tete.children].find(e=>e.contains(nav))):document.body.append(b);
/* reprise au premier geste si elle était allumée la dernière fois ; jamais sur l'écran de connexion */
const gate=()=>{const g=document.getElementById('gate');return g&&g.offsetWidth>0};
if(voulu){const f=e=>{if(gate()||e.target.closest&&e.target.closest('.son'))return;removeEventListener('pointerup',f);if(!on)regle(true)};addEventListener('pointerup',f)}
document.addEventListener('visibilitychange',()=>{if(ctx&&on)document.hidden?ctx.suspend():ctx.resume()});
return{PISTES,regle,choisir(p){piste=p;if(on)joue();else regle(true)},get on(){return on},get piste(){return piste},get test(){return{ctx,gain,src}}}})();
