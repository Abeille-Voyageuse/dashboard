// Appui long sur une tâche, puis glisser vers un dossier.
let drag=null,timer_=null;
const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-folder]");
const clear_=()=>{clearTimeout(timer_);document.querySelectorAll(".drop").forEach(n=>n.classList.remove("drop"));drag?.ghost.remove();drag=null};
$("items").addEventListener("pointerdown",e=>{const row=e.target.closest("[data-id]");if(!row||view!=="all"||e.button||e.target.closest("button,input,select,form"))return;
const x=data.items.find(i=>i.id===row.dataset.id),sx=e.clientX,sy=e.clientY;clear_();
const early=m=>{if(!drag&&Math.hypot(m.clientX-sx,m.clientY-sy)>8)clearTimeout(timer_)};addEventListener("pointermove",early);addEventListener("pointerup",()=>removeEventListener("pointermove",early),{once:true});
timer_=setTimeout(()=>{const ghost=el("div",x.title);ghost.className="ghost";ghost.style.left=sx+"px";ghost.style.top=sy+"px";document.body.append(ghost);drag={x,ghost};navigator.vibrate?.(30)},400)});
addEventListener("pointermove",e=>{if(!drag)return;drag.ghost.style.left=e.clientX+"px";drag.ghost.style.top=e.clientY+"px";document.querySelectorAll(".drop").forEach(n=>n.classList.remove("drop"));target(e)?.classList.add("drop");
if(e.clientY<60)scrollBy(0,-12);else if(e.clientY>innerHeight-90)scrollBy(0,12)});
addEventListener("pointerup",e=>{if(!drag)return clearTimeout(timer_);const x=drag.x,to=target(e)?.dataset.folder;clear_();if(!to||to===x.list)return;
for(const c of data.items)if(c.parent===x.id){c.list=to;c.u=Date.now()}change(x,{list:to})});
addEventListener("pointercancel",clear_);
addEventListener("touchmove",e=>{if(drag)e.preventDefault()},{passive:false});
$("items").addEventListener("contextmenu",e=>e.preventDefault());
