// Formulaire de création et de modification d'une tâche (colonne de droite).
const tints=["#f4a6b8","#bfeef5","#f7dc5b","#e9b9ea","#cfe0d6","#f7c531"];
let sig="",formOpen=false;
const lab=(t,input)=>{const l=el("label",t);l.className="fl";l.append(input);return l};
const pair=(a,b)=>{const d=el("div");d.className="pair";d.append(a,b);return d};
const choice=(opts,val)=>{const s=el("select");for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}s.value=val;return s};
const input=(type,val)=>{const i=el("input");i.type=type;i.value=val||"";return i};
function gtask(v){if(!v.date)return alert("Choisis d’abord une date.");const day_=v.date.replaceAll("-","");let dates=day_+"/"+next(v.date,"jour").replaceAll("-","");
if(!v.allday&&v.time){const a=new Date(v.date+"T"+v.time);let z=v.end?new Date(v.date+"T"+v.end):new Date(+a+36e5);if(z<=a)z=new Date(+a+36e5);const f=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,"");dates=f(a)+"/"+f(z)}
const q=new URLSearchParams({action:"TEMPLATE",text:v.title,dates,details:v.notes,location:v.place});if(v.rep)q.set("recur","RRULE:FREQ="+{jour:"DAILY",semaine:"WEEKLY",mois:"MONTHLY"}[v.rep]);window.open("https://calendar.google.com/calendar/render?"+q,"_blank","noopener")}
panel_=function(){if(view!=="all"){chosen="";formOpen=false;sig=""}else $("add").hidden=true;
const x=tasks().find(i=>i.id===chosen);detail.hidden=view!=="all"||(innerWidth<1000&&!x&&!formOpen);if(detail.hidden)return;
const folders=[...$("list").options].map(o=>o.value);
const now=JSON.stringify([x?x.id+x.u:"new",folders]);if(now===sig&&detail.childElementCount)return;sig=now;
const v=x||{list:folders.includes(pickList)?pickList:folders[0],color:tints[1]};
const title=input("text",v.title);title.id="ptitle";title.required=true;
const date=input("date",v.date),all=choice([["","Non"],["1","Oui"]],v.allday?"1":""),start=input("time",v.time),end=input("time",v.end);
const list=choice([...new Set([...folders,v.list])].map(n=>[n,n]),v.list),rep=choice([["","Jamais"],["jour","Chaque jour"],["semaine","Chaque semaine"],["mois","Chaque mois"]],v.rep||"");
const place=input("text",v.place),notes=input("text",v.notes),alerte=choice([["","Aucune"],["10","10 minutes avant"],["30","30 minutes avant"],["60","1 heure avant"],["1440","La veille"]],v.alert||"");
const inweek=input("checkbox");inweek.checked=!!v.week;const wl=el("label");wl.className="r";wl.append(inweek,"Afficher dans Ma semaine");
all.onchange=()=>start.disabled=end.disabled=!!all.value;all.onchange();
let color=v.color||tints[1];const dots=el("div");dots.className="r";tints.forEach((c,i)=>{const b=btn(c===color?"✓":"",()=>{color=c;for(const o of dots.children)o.textContent="";b.textContent="✓"});b.className="tint";b.style.background=c;b.setAttribute("aria-label","Couleur "+(i+1));dots.append(b)});
const read=()=>({title:title.value.trim(),date:date.value,allday:!!all.value,time:all.value?"":start.value,end:all.value?"":end.value,color,list:list.value,rep:rep.value,place:place.value.trim(),notes:notes.value.trim(),alert:alerte.value,week:inweek.checked});
const form=el("form"),close=btn("✕",()=>{chosen="";sig="";formOpen=false;render()}),head_=el("div");head_.className="r";const h=el("h2",x?"Modifier la tâche":"Nouvelle tâche");h.className="g";head_.append(h,close);
const cal=btn("Ajouter au calendrier",()=>gtask(read()));cal.className="pink";const save=el("button","Enregistrer");save.className="p";
const dup=btn("Dupliquer",()=>{const p=read();if(p.title){chosen="";sig="";formOpen=false;add_({...p,title:p.title+" (copie)"})}}),del=btn("Supprimer",()=>{chosen="";sig="";formOpen=false;if(x)change(x,{del:true});else render()});
form.append(head_,lab("Titre",title),pair(lab("Date",date),lab("Toute la journée",all)),pair(lab("Début",start),lab("Fin",end)),el("span","Couleur"),dots,pair(lab("Catégorie",list),lab("Répéter",rep)),wl,lab("Lieu",place),lab("Notes",notes),lab("Alerte dans le calendrier",alerte),el("small","L’alerte n’est pas transmise à Google : règle-la dans Google Agenda."),cal,save,pair(dup,del));
form.onsubmit=e=>{e.preventDefault();const p=read();if(!p.title)return;if(p.week&&!p.date)return alert("Choisis une date pour l’afficher dans Ma semaine.");sig="";if(innerWidth<1000){chosen="";formOpen=false}if(x)change(x,p);else add_(p)};
detail.replaceChildren(form)};
details=function(x){chosen=x.id;view="all";render();detail.scrollIntoView({behavior:"smooth"})};
const openForm=()=>{chosen="";sig="";formOpen=true;render();$("ptitle").focus()};
$("title").focus=openForm;
const tintRender=render;render=function(){tintRender();for(const row of $("items").children){const x=data.items.find(i=>i.id===row.dataset.id);if(x&&x.color)row.style.background=x.color+"40"}};
