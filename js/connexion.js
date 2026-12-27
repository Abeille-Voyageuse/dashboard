// Écran de connexion, repris de la maquette.
(()=>{const form=$("login"),mail=$("mail"),pw=$("pw"),submit=form.querySelector("button.p"),signup=$("signup");
const label=(text,input)=>{const l=el("label",text);l.className="fl";input.removeAttribute("placeholder");l.append(input);return l};
const note=el("p","Tes titres et tes notes sont chiffrés sur ton appareil. Si tu oublies ton mot de passe, ils sont perdus : garde un export.");
let pending=null;const file=el("input");file.type="file";file.accept=".json";file.hidden=true;
const imp=el("button","Importer une sauvegarde",()=>file.click());imp.type="button";imp.className=note.className="only-phone";
file.onchange=async()=>{try{const o=JSON.parse(await file.files[0].text());if(!o.items.every(x=>typeof x.id==="string"&&typeof x.title==="string"&&typeof x.u==="number"))throw 0;pending=o;say("Sauvegarde prête : connecte-toi pour l’importer.")}catch{say("Fichier de sauvegarde non valide.")}file.value=""};
form.className="";form.replaceChildren(el("h1","Ton espace"),label("Adresse mail",mail),label("Mot de passe (12 caractères minimum)",pw),submit,signup,note,imp,file);
const loginRender=render;render=function(){loginRender();if(uid&&pending){const o=pending;pending=null;merge(o);loginRender();sync()}}})();
$("signup").onclick=(go=>async()=>{if($("login").reportValidity()&&await sure("Si tu oublies ton mot de passe, tes données seront perdues. Créer le compte ?","Créer le compte"))go()})($("signup").onclick);
// Carte de connexion attirée par la souris qui s'approche.
(()=>{const card=$("login"),ok=matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)");let x=0,y=0;
const move=(nx,ny)=>{x=nx;y=ny;card.style.translate=nx+"px "+ny+"px"};
addEventListener("pointermove",e=>{if(!ok.matches||card.hidden||card.contains(document.activeElement))return;const r=card.getBoundingClientRect(),left=r.left-x,top=r.top-y;
const out=Math.hypot(Math.max(left-e.clientX,0,e.clientX-left-r.width),Math.max(top-e.clientY,0,e.clientY-top-r.height)),pull=Math.max(0,1-out/220);
const limit=v=>Math.max(-22,Math.min(22,v));move(limit((e.clientX-left-r.width/2)*.09*pull),limit((e.clientY-top-r.height/2)*.09*pull))});
card.addEventListener("focusin",()=>move(0,0));document.documentElement.addEventListener("pointerleave",()=>move(0,0))})();
