// Détails des rappels, repas, bibliothèque, musique et import.
const add_=(o)=>{data.items.push({id:crypto.randomUUID(),done:false,del:false,u:Date.now(),...o});render();sync()};
const btn=(t,f)=>{const b=el("button",t,f);b.type="button";return b};
const field=(ph,type="text",val="")=>{const i=el("input");i.type=type;i.placeholder=ph;i.setAttribute("aria-label",ph);i.value=val;i.className="g";return i};
const card=(...c)=>{const d=el("div");d.className="c r";d.append(...c);return d};
function next(date,rep){const d=new Date(date+"T12:00");if(rep==="jour")d.setDate(d.getDate()+1);else if(rep==="semaine")d.setDate(d.getDate()+7);else{const n=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}return d.toLocaleDateString("sv")}
function finish(x,done){if(done&&x.rep&&x.date){const date=next(x.date,x.rep),id=x.id.split("@")[0]+"@"+date;if(!data.items.some(i=>i.id===id))data.items.push({...x,id,date,done:false,u:Date.now()})}change(x,{done})}
function details(x){const dlg=el("dialog"),f={title:field("Titre","text",x.title),notes:field("Notes","text",x.notes||""),date:field("Date","date",x.date),time:field("Heure","time",x.time||"")};
const pick=(label,opts,val)=>{const s=el("select");s.setAttribute("aria-label",label);for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}s.value=val||"";return s};
f.pri=pick("Priorité",[["","Priorité : aucune"],["haute","Haute"],["moyenne","Moyenne"],["basse","Basse"]],x.pri);
f.rep=pick("Répétition",[["","Ne pas répéter"],["jour","Chaque jour"],["semaine","Chaque semaine"],["mois","Chaque mois"]],x.rep);
f.list=pick("Liste",[...new Set([...[...$("list").options].map(o=>o.value),x.list])].map(v=>[v,v]),x.list);
const cal=btn("Ajouter à Google Agenda",()=>{if(!f.date.value)return alert("Choisis d’abord une date.");const d=f.date.value.replaceAll("-","");let dates;
if(f.time.value){const a=new Date(f.date.value+"T"+f.time.value),z=new Date(+a+36e5),fmt=v=>v.toISOString().replace(/[-:]|\.\d{3}/g,"");dates=fmt(a)+"/"+fmt(z)}else dates=d+"/"+next(f.date.value,"jour").replaceAll("-","");
open("https://calendar.google.com/calendar/render?"+new URLSearchParams({action:"TEMPLATE",text:f.title.value,dates,details:f.notes.value}),"_blank","noopener")});
const save=btn("Enregistrer",()=>{if(!f.title.value.trim())return;const p={};for(const k in f)p[k]=f[k].value.trim();dlg.close();change(x,p)});save.className="p";
const box=el("div");box.style.cssText="display:flex;flex-direction:column;gap:8px;width:min(80vw,380px)";box.append(...Object.values(f),cal,save,btn("Fermer",()=>dlg.close()));
dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
