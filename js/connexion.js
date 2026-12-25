// Écran de connexion, repris de la maquette.
(()=>{const form=$("login"),mail=$("mail"),pw=$("pw"),submit=form.querySelector("button.p"),signup=$("signup");
const label=(text,input)=>{const l=el("label",text);l.className="fl";input.removeAttribute("placeholder");l.append(input);return l};
const note=el("p","Tes titres et tes notes sont chiffrés sur ton appareil. Si tu oublies ton mot de passe, ils sont perdus : garde un export.");
let pending=null;const file=el("input");file.type="file";file.accept=".json";file.hidden=true;
const imp=el("button","Importer une sauvegarde",()=>file.click());imp.type="button";imp.className=note.className="only-phone";
file.onchange=async()=>{try{const o=JSON.parse(await file.files[0].text());if(!o.items.every(x=>typeof x.id==="string"&&typeof x.title==="string"&&typeof x.u==="number"))throw 0;pending=o;say("Sauvegarde prête : connecte-toi pour l’importer.")}catch{say("Fichier de sauvegarde non valide.")}file.value=""};
form.className="";form.replaceChildren(el("h1","Ton espace"),label("Adresse mail",mail),label("Mot de passe (12 caractères minimum)",pw),submit,signup,note,imp,file);
const loginRender=render;render=function(){loginRender();if(uid&&pending){const o=pending;pending=null;merge(o);loginRender();sync()}}})();
$("signup").onclick=(go=>()=>{if($("login").reportValidity()&&confirm("Si tu oublies ton mot de passe, tes données seront perdues. Créer le compte ?"))go()})($("signup").onclick);
