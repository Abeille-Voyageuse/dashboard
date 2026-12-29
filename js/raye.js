// Tâche cochée : l'abeille du site raye le titre, la ligne se grise, puis la tâche est enregistrée.
addEventListener("change",async e=>{const box=e.target;
if(box.type!=="checkbox"||!box.checked||!box.closest("#items")||box.dataset.vole||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const line=box.parentNode,title=line.querySelector(":scope>.g");if(!title?.firstChild)return;
e.stopImmediatePropagation();box.disabled=true;
const id=box.closest("[data-id]")?.dataset.id,label=box.getAttribute("aria-label"),extras=[];
const range=document.createRange();range.selectNodeContents(title.firstChild);
const add=(node,css)=>{node.style.cssText="position:absolute;pointer-events:none;z-index:40;"+css;document.body.append(node);extras.push(node);return node};
try{const bee=document.querySelector("img.logo").cloneNode();bee.removeAttribute("class");bee.alt="";
const rects=[...range.getClientRects()];
for(const r of rects){const x=r.left+scrollX,y=r.top+scrollY+r.height/2,time={duration:Math.min(900,350+r.width*2)/Math.sqrt(rects.length),easing:"ease-in-out",fill:"forwards"};
const trait=add(el("span"),`left:${x}px;top:${y-1}px;width:${r.width}px;height:3px;border-radius:3px;background:#f2ab1f;transform-origin:left`);
if(!bee.isConnected)add(bee,`width:44px;height:auto;left:0;top:0;z-index:41`);
const at=(px,dy)=>`translate(${px-22}px,${y-18+dy}px)`;
bee.animate([{transform:at(x,0)},{transform:at(x+r.width/4,-7)},{transform:at(x+r.width/2,3)},{transform:at(x+r.width*3/4,-5)},{transform:at(x+r.width,0)}],time);
await trait.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],time).finished}
line.classList.add("raye");
await bee.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:"40px -30px"}],{duration:350,fill:"forwards"}).finished}
catch{}
extras.forEach(n=>n.remove());
// La page a pu être redessinée pendant le vol : on reprend la case affichée.
const now=box.isConnected?box:[...document.querySelectorAll("#items input[type=checkbox]")].find(c=>c.getAttribute("aria-label")===label&&c.closest("[data-id]")?.dataset.id===id);
if(!now)return;now.disabled=false;now.checked=true;now.dataset.vole=1;now.onchange();delete now.dataset.vole},true);
