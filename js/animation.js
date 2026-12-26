// Rebond au clic : le bouton grossit puis reprend sa taille.
const POP="button,summary,header nav a,.menu a,#dock a";
addEventListener("click",e=>{const b=e.target.closest?.(POP);if(!b||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const name=n=>n.getAttribute("aria-label")||n.textContent,key=name(b),old=b.getBoundingClientRect();
// Après le clic, la page a pu être redessinée : on anime alors le bouton qui a pris la place.
setTimeout(()=>{let n=b;if(!b.isConnected){const far=x=>{const r=x.getBoundingClientRect();return Math.hypot(r.x-old.x,r.y-old.y)};n=[...document.querySelectorAll(POP)].filter(x=>name(x)===key&&x.offsetParent).sort((a,c)=>far(a)-far(c))[0]}
if(!n||!n.offsetWidth)return;const big=1+Math.min(.15,16/n.offsetWidth); // les boutons larges grossissent moins
n.animate([{scale:1},{scale:big,offset:.45},{scale:1}],{duration:320,easing:"cubic-bezier(.3,.7,.4,1)"})})},true);
