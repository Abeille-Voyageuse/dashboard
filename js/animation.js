// Rebond au clic : le bouton grossit puis reprend sa taille.
const POP="button,summary,header nav a,.menu a,#dock a";
addEventListener("click",e=>{const b=e.target.closest?.(POP);if(!b||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
if(b.closest(".seg"))return elastic(b.closest(".seg"));
const name=n=>n.getAttribute("aria-label")||n.textContent,key=name(b),old=b.getBoundingClientRect();
// Après le clic, la page a pu être redessinée : on anime alors le bouton qui a pris la place.
setTimeout(()=>{let n=b;if(!b.isConnected){const far=x=>{const r=x.getBoundingClientRect();return Math.hypot(r.x-old.x,r.y-old.y)};n=[...document.querySelectorAll(POP)].filter(x=>name(x)===key&&x.offsetParent).sort((a,c)=>far(a)-far(c))[0]}
if(!n||!n.offsetWidth)return;const big=1+Math.min(.15,16/n.offsetWidth); // les boutons larges grossissent moins
n.animate([{scale:1},{scale:big,offset:.45},{scale:1}],{duration:320,easing:"cubic-bezier(.3,.7,.4,1)"})})},true);

// Sélecteurs « Livres / Films… » et « Jour / Semaine » : la pastille s'étire vers le choix puis se cale.
function elastic(seg){const where=seg.classList.contains("cseg")?".seg.cseg":".calhead .seg",old=seg.querySelector(".sel");if(!old)return;const rank=[...document.querySelectorAll(where)].indexOf(seg);const x=old.offsetLeft,w=old.offsetWidth;
// Lancé dès la fin du clic, avant que l'écran soit redessiné : la pastille n'apparaît jamais à l'arrivée en avance.
addEventListener("click",()=>{const now=document.querySelectorAll(where)[rank],to=now?.querySelector(".sel");if(!to)return;const X=to.offsetLeft,W=to.offsetWidth;if(X===x)return;
now.querySelector(".thumb")?.remove();const t=el("span");t.className="thumb";t.style.left=x+"px";t.style.width=w+"px";t.style.top=to.offsetTop+"px";t.style.height=to.offsetHeight+"px";now.append(t);now.classList.add("moving");
const dir=Math.sign(X-x),at=(left,width,offset)=>({left:left+"px",width:width+"px",offset}),far=Math.max(x+w,X+W),near=Math.min(x,X);
t.animate([at(x,w,0),at(near+(dir>0?8:0),far-near-8,.38),at(X+dir*5,W-4,.64),at(X-dir*2,W+2,.82),at(X,W,1)],{duration:480,easing:"ease-in-out",fill:"forwards"}).onfinish=()=>{t.remove();now.classList.remove("moving")}},{once:true})}
