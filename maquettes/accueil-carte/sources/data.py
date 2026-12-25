import subprocess,json
js=r'''
const fs=require("fs"),vm=require("vm");const c={};vm.createContext(c);vm.runInContext(fs.readFileSync("/home/claude/warhammer_campagne/systeme.js","utf8")+";this.S=SYSTEME",c);const S=c.S,o={};
const cut=s=>{s=(s||"").replace(/<[^>]+>/g,"");if(s.length<=300)return s;const p=s.slice(0,300);const i=Math.max(p.lastIndexOf(". "),p.lastIndexOf(" : "));return i>120?p.slice(0,i+1):p.replace(/\s+\S*$/,"")+"…"};
const w=(e,par)=>{o[e.id]={n:e.nom,g:e.genre,t:e.type,p:e.pop,c:e.classe,x:cut((e.lore||[])[0]),par};(e.enfants||[]).forEach(k=>w(k,e.id))};
S.corps.forEach(e=>w(e,"sys-cytherea"));S.sousSecteur.systemes.forEach(e=>w(e,"cythonis"));o.cythonis={n:"Sous-secteur Cythonis",g:"Sous-secteur",t:"Sept systèmes, Imperium Nihilus",p:null,x:cut(S.sousSecteur.intro[0])};
console.log(JSON.stringify(o))'''
open('dos.js','w').write('/* fiches lues dans systeme.js */\nconst DOS='+subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout.strip()+';\n')
