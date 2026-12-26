// Menu déroulant et bouton Pollinisation de l'en-tête (même réglage que sur L’abeille voyageuse).
(function(){
const menu=document.querySelector(".menu-btn"),liste=document.getElementById("menu-liste");
const fermer=()=>{liste.hidden=true;menu.setAttribute("aria-expanded","false")};
menu.addEventListener("click",()=>{const ouvrir=liste.hidden;liste.hidden=!ouvrir;menu.setAttribute("aria-expanded",ouvrir)});
document.addEventListener("click",e=>{if(!e.target.closest(".menu-mobile"))fermer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")fermer()});
const P=window.POLLEN,logo=document.querySelector("header .logo"),abeille=logo.getAttribute("src");
let on=false;try{on=localStorage.getItem(P.cle)==="1"}catch{}
function appliquer(){logo.src=on?P.coccinelle:abeille;document.querySelectorAll(".pollin").forEach(b=>b.setAttribute("aria-pressed",on));
let icone=document.querySelector('link[rel="icon"]');if(!icone){icone=document.createElement("link");icone.rel="icon";document.head.append(icone)}icone.href=on?P.icone:abeille}
window.polliniser=()=>{on=!on;try{localStorage.setItem(P.cle,on?"1":"0")}catch{}appliquer()};
document.querySelectorAll(".pollin").forEach(b=>{b.querySelector("img").src=P.icone;b.addEventListener("click",window.polliniser)});
appliquer();
})();
