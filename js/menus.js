// Menus déroulants aux couleurs du site. Le <select> d'origine garde la valeur.
let pop=null,owner=null,ty=0;
function shut(focus){if(!pop)return;pop.remove();pop=null;owner.setAttribute("aria-expanded","false");if(focus&&owner.isConnected)owner.focus();owner=null}
function show(s){if(s.disabled)return;if(owner===s)return shut();shut();owner=s;s.setAttribute("aria-expanded","true");pop=el("div");pop.className="menu-pop";pop.setAttribute("role","listbox");
for(const o of s.options){const b=el("button",o.text,()=>{shut(true);if(s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event("change",{bubbles:true}))}});b.type="button";b.setAttribute("role","option");b.setAttribute("aria-selected",o.value===s.value);pop.append(b)}
(s.closest("dialog")||document.body).append(pop);const r=s.getBoundingClientRect(),below=innerHeight-r.bottom-12,up=below<200&&r.top>below;
pop.style.maxHeight=Math.min(300,up?r.top-12:below)+"px";pop.style.minWidth=r.width+"px";pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+"px";pop.style.top=(up?r.top-pop.offsetHeight-6:r.bottom+6)+"px";
pop.style.transformOrigin=(r.left+r.width/2-parseFloat(pop.style.left))+"px "+(up?"100%":"0");pop.classList.add("born");
pop.querySelector('[aria-selected="true"]')?.focus({preventScroll:true})}
const sel_=e=>e.target.closest?.("select");
addEventListener("mousedown",e=>{const s=sel_(e);if(s){e.preventDefault();s.focus();show(s)}else if(pop&&!pop.contains(e.target))shut()},true);
addEventListener("touchstart",e=>{ty=e.touches[0].clientY;if(pop&&!pop.contains(e.target)&&!sel_(e))shut()},true);
addEventListener("touchend",e=>{const s=sel_(e);if(s&&Math.abs(e.changedTouches[0].clientY-ty)<10){e.preventDefault();show(s)}},{capture:true,passive:false});
addEventListener("keydown",e=>{const s=sel_(e);if(s&&["Enter"," ","ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();return show(s)}if(!pop)return;if(e.key==="Escape"||e.key==="Tab")return shut(e.key==="Escape");
if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const b=[...pop.children],i=b.indexOf(document.activeElement);b[(i+(e.key==="ArrowDown"?1:b.length-1))%b.length].focus()}},true);
addEventListener("scroll",e=>{if(pop&&e.target!==pop)shut()},true);addEventListener("resize",()=>shut());
