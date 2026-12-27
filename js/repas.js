// Repas de la semaine, liste de courses partagée et plats favoris.
let mealWeek=0,mealField="";
const mealId=(d,s)=>"meal:"+d+":"+s;
function setMeal(id,title){let x=data.items.find(y=>y.id===id);if(!x){x={id,k:"meal",list:"Repas",title:"",done:false,del:false};data.items.push(x)}x.title=title;x.u=Date.now()}
const norm=t=>t.trim().toLocaleLowerCase("fr");
const favOf=t=>of("fav").find(f=>norm(f.title)===norm(t));
function addDish(t){t=t.trim();if(!t||favOf(t))return;data.items.push({id:crypto.randomUUID(),k:"fav",list:"Favori",title:t,done:false,del:false,u:Date.now()});render();sync()}
function toggleFav(t){const f=favOf(t);if(f){f.del=true;f.u=Date.now();render();sync()}else addDish(t)}
// Favoris d'abord, puis les plats déjà écrits.
function dishes(q){const all=new Map();for(const x of[...of("fav"),...of("meal").sort((a,b)=>(b.u||0)-(a.u||0))])if(x.title&&!all.has(norm(x.title)))all.set(norm(x.title),x.title);return[...all.values()].filter(t=>norm(t).includes(norm(q))&&norm(t)!==norm(q)).slice(0,6)}
let mealTimer;const saveSoon=()=>{clearTimeout(mealTimer);mealTimer=setTimeout(sync,700)};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&uid)sync()});
// Glisser un favori sur une case (souris et doigt).
function draggable(chip,title){let start,ghost,over,dragged=false;
const end=drop=>{ghost?.remove();over?.classList.remove("over");if(drop&&ghost&&over){setMeal(over.dataset.id,title);mealField="";render();sync()}start=ghost=over=null};
chip.onpointerdown=e=>{start=[e.clientX,e.clientY];dragged=false;chip.setPointerCapture(e.pointerId)};
chip.onpointermove=e=>{if(!start)return;if(!ghost){if(Math.hypot(e.clientX-start[0],e.clientY-start[1])<8)return;dragged=true;ghost=el("div",title);ghost.className="ghost";document.body.append(ghost)}
ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";if(e.clientY<90)scrollBy(0,-14);else if(e.clientY>innerHeight-110)scrollBy(0,14);
over?.classList.remove("over");over=document.elementFromPoint(e.clientX,e.clientY)?.closest(".mslot");over?.classList.add("over")};
chip.onpointerup=()=>end(true);chip.onpointercancel=()=>end(false);
return()=>{const was=dragged;dragged=false;return was}}

// Une case : saisie, propositions et étoile.
function mealSlot(id,value,label,slots){const w=el("div"),i=el("input"),star=btn("",()=>toggleFav(i.value)),list=el("div"),fiche=btn("Fiche",()=>ficheDish(i.value.trim(),slots));fiche.className="fiche";w.className="mslot";w.dataset.id=id;list.className="sugg";list.hidden=true;
i.value=value;i.placeholder="+ Plat";i.autocomplete="off";i.setAttribute("aria-label",label);
const paint=()=>{const on=!!favOf(i.value);i.className=i.value?"filled":"";star.hidden=fiche.hidden=!i.value.trim();fiche.setAttribute("aria-label","Ouvrir la fiche : "+i.value);star.textContent=on?"★":"☆";star.className="star"+(on?" fav":"");star.setAttribute("aria-label",(on?"Retirer des favoris : ":"Ajouter aux favoris : ")+i.value)};
const save=()=>{setMeal(id,i.value.trim());paint();shownView=signature();saveSoon()};
const suggest=()=>{const found=dishes(i.value);list.replaceChildren(...found.map(t=>{const o=btn((favOf(t)?"★ ":"")+t,()=>{i.value=t;save();list.hidden=true;i.blur()});o.onpointerdown=e=>e.preventDefault();return o}));list.hidden=!list.children.length};
i.onfocus=()=>{mealField=id;suggest()};i.oninput=()=>{save();suggest()};i.onblur=()=>setTimeout(()=>list.hidden=true,200);
paint();w.append(i,fiche,star,list);return w}

// Fiche d'un plat, rangée à part des favoris : retirer un favori ne perd pas la recette.
function ficheDish(title,slots){const old=of("dish").find(x=>norm(x.title)===norm(title)),dlg=el("dialog"),box=el("div"),form=el("form");
dlg.className="pop";box.className="box";dlg.setAttribute("aria-label",title);box.append(el("h2",title));
const inputs={};for(const[k,t,type]of[["ingredients","Ingrédients (un par ligne)","area"],["time","Temps de cuisson","text"],["link","Lien","url"],["tools","Ustensiles","area"],["recipe","Recette","area"]]){
const l=el("label",t),i=el(type==="area"?"textarea":"input");l.className="fl";if(type!=="area")i.type=type;else i.rows=k==="recipe"?8:k==="ingredients"?6:2;i.value=old?.[k]||"";inputs[k]=i;l.append(i);form.append(l)}
const go=el("a","Ouvrir le lien");go.target="_blank";go.rel="noopener noreferrer";const paint=()=>{go.hidden=!/^https?:\/\//i.test(inputs.link.value);if(!go.hidden)go.href=inputs.link.value};inputs.link.oninput=paint;paint();inputs.link.parentNode.after(go);
const save=()=>{const v=Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()]));if(!old&&!Object.values(v).some(Boolean))return;
let x=old;if(!x){x={id:"dish:"+norm(title),k:"dish",list:"Plat",title,done:false,del:false};data.items=data.items.filter(y=>y.id!==x.id);data.items.push(x)}Object.assign(x,v,{u:Date.now()})};
const when=el("select");when.setAttribute("aria-label","Jour et repas");for(const[id,i]of slots){const o=el("option",i.getAttribute("aria-label")+(i.value?" ("+i.value+")":""));o.value=id;when.append(o)}
when.value=slots.find(([id])=>id===mealField)?.[0]||slots.find(([,i])=>!i.value)?.[0]||slots[0][0];
const put=el("div");put.className="acts";put.append(when,btn("Mettre au menu",()=>{save();setMeal(when.value,title);mealField="";dlg.close();render();sync()}));
const acts=el("div");acts.className="acts";const ok=el("button","Enregistrer");ok.type="submit";ok.className="p";acts.append(btn("Fermer",()=>dlg.close()),btn(favOf(title)?"★ Favori":"☆ Favori",()=>{save();dlg.close();toggleFav(title)}),ok);
form.onsubmit=e=>{e.preventDefault();save();dlg.close();render();sync()};form.append(acts);
box.append(form,el("b","Au menu de la semaine affichée"),put);dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}

// Même loupe dépliante que pour les films.
function dishBar(slots){const box=el("div"),line=el("div"),list=el("div"),input=el("input"),name="Rechercher un plat";
box.className="finder";line.className="findline";list.className="findlist";list.hidden=true;input.type="search";input.placeholder=name;input.setAttribute("aria-label",name);input.tabIndex=-1;
const close=()=>{input.value="";input.tabIndex=-1;list.hidden=true;list.replaceChildren();box.classList.remove("open");loupe.setAttribute("aria-expanded","false")};
const loupe=btn("",()=>{if(box.classList.contains("open"))return close();box.classList.add("open");loupe.setAttribute("aria-expanded","true");input.tabIndex=0;input.focus()});
loupe.className="loupe";loupe.setAttribute("aria-label",name);loupe.setAttribute("aria-expanded","false");
loupe.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l5.5 5.5"/></svg>';
const row=(t,tag,fn)=>{const b=btn("",fn);b.className="found";b.append(el("span",t),el("em",tag));return b};
input.oninput=()=>{const q=input.value.trim();list.hidden=!q;if(!q)return;const all=new Map();
for(const x of[...of("fav"),...of("dish"),...of("meal")])if(x.title&&!all.has(norm(x.title)))all.set(norm(x.title),x.title);
const found=[...all.values()].filter(t=>plain(t).includes(plain(q))).slice(0,12);
list.replaceChildren(...found.map(t=>row(t,favOf(t)?"Favori":"Déjà saisi",()=>{close();ficheDish(t,slots)})));
if(!all.has(norm(q)))list.append(row(q,"Ajouter aux favoris",()=>{close();addDish(q)}))};
box.onkeydown=e=>{if(e.key==="Escape"){close();loupe.focus()}};
line.append(input,loupe);box.append(line,list);return box}

// Liste de courses : regroupe par ingrédient sans additionner les quantités.
const ingKey=t=>norm(t).replace(/œ/g,"oe").replace(/^[\d.,\/½¼¾ ]+(x )?((kg|g|mg|cl|ml|l|c\. ?à ?[sc]\.?|cuillères? à \S+|pincées?|sachets?|boîtes?|tranches?|gousses?)(?![\p{L}]))?\s*(de |d['’])?/u,"").replace(/s$/,"");
function prepareShopping(titles){const count=new Map(),lines=new Map(),missing=[];
for(const t of titles.filter(Boolean)){const k=norm(t),c=count.get(k);if(c)c.n++;else count.set(k,{t,n:1})}
for(const{t,n}of count.values()){const list=(of("dish").find(x=>norm(x.title)===norm(t))?.ingredients||"").split("\n").map(v=>v.trim()).filter(Boolean);
if(!list.length){missing.push(t);continue}
for(const v of list){const k=ingKey(v)||norm(v);if(!lines.has(k))lines.set(k,[]);lines.get(k).push(v+" ("+t+(n>1?" ×"+n:"")+")")}}
if(!lines.size)return tell(missing.length?"Aucun ingrédient : remplis d’abord les fiches de "+missing.join(", ")+".":"Aucun plat au menu cette semaine.");
const have=data.items.filter(x=>x.list==="Courses"&&!x.k&&!x.del).flatMap(x=>x.title.split(" · ")).map(v=>ingKey(v.replace(/ \([^()]*\)$/,"")));
const dlg=el("dialog"),form=el("form"),acts=el("div"),boxes=[];dlg.className="pop";dlg.setAttribute("aria-label","Préparer les courses");form.append(el("h2","Préparer les courses"));
if(missing.length)form.append(el("p","Sans ingrédients, à ajouter à la main : "+missing.join(", ")));
for(const[k,v]of lines){const l=el("label"),c=el("input"),there=have.includes(k);l.className="calrow";c.type="checkbox";c.checked=!there;l.append(c,el("span",v.join(" · ")+(there?" : déjà dans la liste":"")));form.append(l);boxes.push([c,v.join(" · ")])}
acts.className="acts";const ok=el("button","Ajouter");ok.type="submit";ok.className="p";acts.append(btn("Annuler",()=>dlg.close()),ok);form.append(acts);
form.onsubmit=e=>{e.preventDefault();for(const[c,title]of boxes)if(c.checked)data.items.push({id:crypto.randomUUID(),title,list:"Courses",date:"",done:false,del:false,u:Date.now()});dlg.close();render();sync()};
dlg.append(form);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}

function meals(){const start=-((new Date().getDay()+6)%7)+mealWeek*7,fr=(d,o)=>new Date(d+"T12:00").toLocaleDateString("fr-FR",o);
const title_=id=>data.items.find(x=>x.id===id)?.title||"";
const bar=el("div");bar.className="mweek";const seg=el("div");seg.className="seg cseg";
for(const[t,go,sel]of[["Précédente",()=>mealWeek-1,mealWeek<0],["Cette semaine",()=>0,mealWeek===0],["Suivante",()=>mealWeek+1,mealWeek>0]]){const b=btn(t,()=>{mealWeek=go();mealField="";render()});b.className=sel?"sel":"";seg.append(b)}
const span=el("span",fr(day(start),{day:"numeric",month:"short"})+" au "+fr(day(start+6),{day:"numeric",month:"long"}));
const copy=btn("Copier la semaine",async()=>{if(!await sure("Copier ces repas dans les cases vides de la semaine suivante ?","Copier"))return;for(let n=0;n<7;n++)for(const s of["Midi","Soir"]){const t=title_(mealId(day(start+n),s)),to=mealId(day(start+n+7),s);if(t&&!title_(to))setMeal(to,t)}mealWeek++;render();sync()});copy.className="p";
const prep=btn("Préparer les courses",()=>prepareShopping(slots.map(([,i])=>i.value.trim()))),tools=el("div");tools.className="mtools";tools.append(prep,copy);
bar.append(seg,span,tools);
const table=el("div");table.className="c mtable";table.append(el("span"),el("h2","Midi"),el("h2","Soir"));const slots=[];
for(let n=0;n<7;n++){const d=day(start+n),name=fr(d,{weekday:"long"});table.append(el("span",name[0].toUpperCase()+name.slice(1)));
for(const s of["Midi","Soir"]){const id=mealId(d,s),w=mealSlot(id,title_(id),name+" "+s,slots);slots.push([id,w.firstChild]);table.append(w)}}
const small=(label,f)=>{const b=btn("✕",f);b.className="x";b.setAttribute("aria-label",label);return b};
const shop=el("div");shop.className="c";shop.append(el("h2","Liste de courses"));const items=data.items.filter(x=>x.list==="Courses"&&!x.k&&!x.del&&!x.parent);
for(const x of items){const l=el("div");l.className="r";const lab=el("label");lab.className="g r"+(x.done?" fait":"");const c=el("input");c.type="checkbox";c.checked=x.done;c.onchange=()=>change(x,{done:c.checked});lab.append(c,x.title);l.append(lab,small("Retirer "+x.title,()=>change(x,{del:true})));shop.append(l)}
const addItem=btn("+ Ajouter un article",async()=>{const t=(await ask("Article à acheter"))?.trim();if(t)add_({title:t,list:"Courses",date:""})});addItem.className="wide";shop.append(addItem);
const favs=el("div");favs.className="c";const head=el("div");head.className="toprow";head.append(el("h2","Mes plats favoris"),dishBar(slots));
favs.append(head,el("small","Touche un plat pour ouvrir sa fiche, ou glisse-le sur une case."));
const all=[...of("fav")].sort((a,b)=>a.title.localeCompare(b.title,"fr"));
const chip=f=>{const l=el("span");l.className="favchip";let moved;const b=btn(f.title,()=>{if(!moved())ficheDish(f.title,slots)});moved=draggable(b,f.title);l.append(b,small("Retirer "+f.title,()=>change(f,{del:true})));return l};
favs.append(all.length?paged("favoris",all,8,part=>{const c=el("div");c.className="favchips";c.append(...part.map(chip));return[c]}):el("p","Aucun favori pour le moment."));
const column=el("div");column.append(shop);const main_=el("div");main_.className="mmain";main_.append(bar,table,favs);const grid=el("div");grid.className="mgrid";grid.append(main_,column);return[grid]}
