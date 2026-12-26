// Icônes du dossier img/ : « Mes listes » et page Culture uniquement.
(function(){
const CULTURE={"Culture":"culture","Livres":"livres","Concerts":"billet","En ce moment":"livres","À lire":"livres","À voir":"billet","Lus":"culture","À venir":"billet","Nouveau concert":"billet","Déjà vus":"billet"};
const texte=e=>(e.firstChild&&e.firstChild.nodeType===3?e.firstChild.data:"").trim();
function icone(e){const t=texte(e);if(t==="Mes listes"&&e.closest("#side"))return"dossier";
return $("app").dataset.view==="books"&&!e.closest("#bar,#more,.sheet")?CULTURE[t]:""}
function decorer(){for(const e of document.querySelectorAll("h1,#app h2,#app .cseg button")){const i=icone(e)||"";if((e.dataset.ico||"")!==i){if(i)e.dataset.ico=i;else delete e.dataset.ico}}}
new MutationObserver(decorer).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["data-view"]});decorer();
})();
