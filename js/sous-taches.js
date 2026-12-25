// Sous-tâches : un seul niveau, affiché sous le rappel.
const opened=new Set();
const children=id=>data.items.filter(x=>x.parent===id&&!x.del);
const subRender=render;render=function(){subRender();if(view!=="today"&&view!=="all")return;
for(const row of $("items").children){const x=data.items.find(i=>i.id===row.dataset.id);if(!x)continue;
const subs=children(x.id),box=el("div");box.style.cssText="flex-basis:100%;margin-left:28px;border-left:3px solid #d5d8c4;padding-left:10px";
for(const c of subs){const line=el("div");line.className="r";const k=el("input");k.type="checkbox";k.checked=c.done;k.setAttribute("aria-label","Terminé : "+c.title);k.onchange=()=>change(c,{done:k.checked});
const t=el("span",c.title);t.className="g";if(c.done)t.style.textDecoration="line-through";line.append(k,t,btn("Retirer",()=>change(c,{del:true})));box.append(line)}
if(opened.has(x.id)){const f=el("form");f.className="r";const i=field("Nouvelle sous-tâche"),ok=el("button","Ajouter");i.id="sub-"+x.id;f.append(i,ok);
f.onsubmit=e=>{e.preventDefault();if(i.value.trim())add_({parent:x.id,title:i.value.trim(),list:x.list,date:""})};box.append(f)}
const count=subs.length?" ("+subs.filter(c=>c.done).length+"/"+subs.length+")":"";
row.append(btn((opened.has(x.id)?"Fermer":"+ Sous-tâche")+count,()=>{const was=opened.delete(x.id);if(!was)opened.add(x.id);render();if(!was)$("sub-"+x.id).focus()}),box)}};
// Un rappel répété reprend ses sous-tâches, décochées.
const baseFinish=finish;finish=function(x,done){baseFinish(x,done);if(!done||!x.rep||!x.date)return;
const date=next(x.date,x.rep),parent=x.id.split("@")[0]+"@"+date;let added=false;
for(const c of children(x.id)){const id=c.id.split("@")[0]+"@"+date;if(!data.items.some(i=>i.id===id)){data.items.push({...c,id,parent,done:false,u:Date.now()});added=true}}
if(added){render();sync()}};
