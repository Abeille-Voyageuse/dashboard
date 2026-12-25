// Habitudes : une alvéole par jour de la semaine en cours.
function habits(){const box=$("habits");box.hidden=view!=="today"&&view!=="habits";$("newh").hidden=view!=="habits";
const monday=-((new Date().getDay()+6)%7),list=data.items.filter(x=>x.days&&!x.del);
box.replaceChildren(...list.map(x=>{const card=el("div");card.className="c h";const head=el("div");head.className="r";const name=el("strong",x.title);name.className="g";head.append(name);
if(view==="habits")head.append(el("button","Supprimer",()=>change(x,{del:true})));
const row=el("div");row.className="r";row.style.flexWrap="nowrap";"LMMJVSD".split("").forEach((l,i)=>{const d=day(monday+i),on=x.days.includes(d);const b=el("button",l,()=>change(x,{days:on?x.days.filter(y=>y!==d):[...x.days,d]}));
b.className=on?"on":"";b.setAttribute("aria-label",x.title+", "+d);b.setAttribute("aria-pressed",on);b.disabled=d>day(0);row.append(b)});card.append(head,row);return card}))}
$("newh").onsubmit=e=>{e.preventDefault();data.items.push({id:crypto.randomUUID(),title:$("hname").value.trim(),list:"Habitude",days:[],done:false,del:false,u:Date.now()});$("hname").value="";render();sync()};
$("plus").onclick=()=>{view="all";render();$("title").focus()};
