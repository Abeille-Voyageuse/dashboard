// Repas de la semaine, liste de courses partagée et plats favoris.
let mealWeek=0,mealField="";
const mealId=(d,s)=>"meal:"+d+":"+s;
function setMeal(id,title){let x=data.items.find(y=>y.id===id);if(!x){x={id,k:"meal",list:"Repas",title:"",done:false,del:false};data.items.push(x)}x.title=title;x.u=Date.now()}
function meals(){const start=-((new Date().getDay()+6)%7)+mealWeek*7,fr=(d,o)=>new Date(d+"T12:00").toLocaleDateString("fr-FR",o);
const title_=id=>data.items.find(x=>x.id===id)?.title||"";
const bar=el("div");bar.className="mbar";const span=el("span",fr(day(start),{day:"numeric",month:"short"})+" au "+fr(day(start+6),{day:"numeric",month:"long"}));
const copy=btn("Copier la semaine",()=>{if(!confirm("Copier ces repas dans les cases vides de la semaine suivante ?"))return;for(let n=0;n<7;n++)for(const s of["Midi","Soir"]){const t=title_(mealId(day(start+n),s)),to=mealId(day(start+n+7),s);if(t&&!title_(to))setMeal(to,t)}mealWeek++;render();sync()});copy.className="p";
bar.append(btn("Semaine précédente",()=>{mealWeek--;mealField="";render()}),span,btn("Semaine suivante",()=>{mealWeek++;mealField="";render()}),copy);
const table=el("div");table.className="c mtable";table.append(el("span"),el("h2","Midi"),el("h2","Soir"));const slots=[];
for(let n=0;n<7;n++){const d=day(start+n),name=fr(d,{weekday:"long"});table.append(el("span",name[0].toUpperCase()+name.slice(1)));
for(const s of["Midi","Soir"]){const id=mealId(d,s),i=el("input");i.value=title_(id);i.placeholder="+ Plat";i.setAttribute("aria-label",name+" "+s);i.className=i.value?"filled":"";i.onfocus=()=>mealField=id;i.onchange=()=>{setMeal(id,i.value.trim());i.className=i.value?"filled":"";shownView=signature();sync()};slots.push([id,i]);table.append(i)}}
const small=(label,f)=>{const b=btn("✕",f);b.className="x";b.setAttribute("aria-label",label);return b};
const shop=el("div");shop.className="c";shop.append(el("h2","Liste de courses"));const items=data.items.filter(x=>x.list==="Courses"&&!x.k&&!x.del&&!x.parent);
for(const x of items){const l=el("div");l.className="r";const lab=el("label");lab.className="g r";const c=el("input");c.type="checkbox";c.checked=x.done;c.onchange=()=>change(x,{done:c.checked});lab.append(c,x.title);l.append(lab,small("Retirer "+x.title,()=>change(x,{del:true})));shop.append(l)}
const addItem=btn("+ Ajouter un article",()=>{const t=prompt("Article à acheter")?.trim();if(t)add_({title:t,list:"Courses",date:""})});addItem.className="wide";shop.append(addItem);
const favs=el("div");favs.className="c";favs.append(el("h2","Mes plats favoris"));
for(const f of of("fav")){const l=el("div");l.className="r";const b=btn(f.title,()=>{const target=slots.find(([id])=>id===mealField)||slots.find(([,i])=>!i.value);if(!target)return alert("Touche d’abord une case pour remplacer un plat.");setMeal(target[0],f.title);mealField="";render();sync()});b.classList.add("g");l.append(b,small("Retirer "+f.title,()=>change(f,{del:true})));favs.append(l)}
const addFav=btn("+ Ajouter",()=>{const t=prompt("Nom du plat favori")?.trim();if(t)add_({k:"fav",list:"Favori",title:t})});addFav.className="wide";favs.append(addFav);
const column=el("div");column.append(shop,favs);const grid=el("div");grid.className="mgrid";grid.append(table,column);return[bar,grid]}
