// Mise en page de la maquette.
const side=el("div");side.id="side";$("add").before(side);
const detail=el("div");detail.id="detail";detail.className="c";$("items").after(detail);
const head=el("div");head.id="titlebar";const h1=document.querySelector("h1"),htext=el("div"),sub=el("i");h1.before(head);htext.append(h1,sub);head.append(htext,$("bar"));
document.querySelector('[data-v="week"]').textContent="Ma semaine";$("plus").remove();
const wide=(t,f)=>{const b=btn(t,f);b.className="wide";return b};
const colors=["#fde3e9","#fdf0b4","#d6f6fb","#f4ddf4"];
const gcal=d=>eventPopup({date:d});
const clock=t=>{const[h,m]=t.split(":");return +h+" h"+(m==="00"?"":" "+m)};
const hm=e=>e.start.date?"Journée":clock(new Date(e.start.dateTime).toTimeString().slice(0,5));
let offset=0,pickList="",chosen="";
const monday=()=>-((new Date().getDay()+6)%7)+offset*7;
const frd=(d,o)=>new Date(d+"T12:00").toLocaleDateString("fr-FR",o);
agenda=function(){$("agenda").hidden=view!=="today"&&view!=="week";const out=[],g=$("google");g.textContent=token?"Actualiser":"Connecter Google Agenda";g.className="wide";g.hidden=view==="week"&&!!token;
if(view==="week"){const nav=el("div");nav.className="r";const s=el("span",frd(day(monday()),{day:"numeric",month:"long"})+" au "+frd(day(monday()+6),{day:"numeric",month:"long"}));s.className="g";s.style.textAlign="center";
const go=n=>{offset+=n;events=[];agenda();if(token)loadEvents()};nav.append(btn("Semaine précédente",()=>go(-1)),s,btn("Semaine suivante",()=>go(1)));
const grid=el("div");grid.className="week";for(let n=0;n<7;n++){const d=day(monday()+n),col=el("div");col.className="c";const l=frd(d,{weekday:"short",day:"numeric"}).replace(".","");col.append(el("h2",l[0].toUpperCase()+l.slice(1)));
events.filter(e=>on_(e,d)).forEach((e,i)=>{const c=el("div",hm(e)+" "+(e.summary||"Sans titre"));c.className="chip";c.style.background=colors[i%4];col.append(c)});tasks().filter(x=>x.week&&x.date===d).forEach(x=>{const c=btn((x.time?clock(x.time)+" ":"")+x.title,()=>details(x));c.className="chip";c.style.background=(x.color||colors[0])+"80";if(x.done)c.style.textDecoration="line-through";col.append(c)});col.append(btn("+",()=>gcal(d)));grid.append(col)}out.push(nav,grid)}
else{out.push(el("h2","Mon programme"));const list=events.filter(e=>on_(e,day(0)));list.forEach((e,i)=>{const r=el("div");r.className="slot";const t=el("span",e.summary||"Sans titre");t.style.background=evColor(e,e.calColor?e.calColor+"55":colors[i%4]);r.append(el("b",hm(e)),t);out.push(r)});
if(token&&!list.length)out.push(el("p","Aucun événement."));out.push(wide("+ Ajouter un moment",()=>gcal(day(0))))}
if(gmsg)out.push(el("p",gmsg));$("events").replaceChildren(...out)};
document.querySelector("#agenda h2").remove();
// Lit tous les agendas cochés dans Google Agenda, y compris ceux partagés avec moi.
let loadRun=0;
loadEvents=async function(){const run=++loadRun,a=new Date(day(monday())+"T00:00"),b=new Date(day(monday()+13)+"T00:00");
const q=new URLSearchParams({timeMin:a.toISOString(),timeMax:b.toISOString(),singleEvents:true,orderBy:"startTime",maxResults:250});
const get=async path=>{const r=await fetch("https://www.googleapis.com/calendar/v3/"+path,{headers:{Authorization:"Bearer "+token}}),j=await r.json();if(!r.ok)throw{status:r.status,message:j.error.message};return j.items||[]};
try{let cals,warn="";try{cals=(await get("users/me/calendarList?maxResults=250")).filter(c=>c.primary||c.selected)}
catch(err){if(err.status!==403)throw err;cals=[{id:"primary",primary:true,accessRole:"owner"}];warn="Agendas partagés non lus : "+err.message}
const res=await Promise.allSettled(cals.map(async c=>(await get("calendars/"+encodeURIComponent(c.id)+"/events?"+q)).map(e=>({...e,calId:c.id,calName:c.summaryOverride||c.summary,calColor:c.primary?"":c.backgroundColor,readOnly:!["owner","writer"].includes(c.accessRole)}))));
if(run!==loadRun)return;myCals=cals;const bad=res.filter(r=>r.status==="rejected");if(bad.length===res.length)throw bad[0].reason;
if(bad.length)warn="Certains agendas n’ont pas pu être lus.";const at=e=>+new Date(e.start.dateTime||e.start.date+"T00:00");
events=res.flatMap(r=>r.value||[]).sort((x,y)=>at(x)-at(y));gmsg=warn}
catch(err){if(run!==loadRun)return;if(err.status===401){token=null;gmsg="Accès expiré, reconnecte-toi."}else gmsg=err.status?"Google ("+err.status+") : "+err.message:"Agenda injoignable."}agenda()};
window.keep=x=>view!=="all"||shownIn(x,pickList)&&(!pickList?true:pickList==="@today"?x.date&&x.date<=day(0):pickList==="@planned"?!!x.date:pickList==="@done"?x.done:x.list===pickList||x.list.startsWith(pickList+" › "));
const titles={today:"Ta journée, Inès",week:"Ma semaine",all:"Mes tâches",habits:"Mes habitudes",trash:"Corbeille",meals:"Mes repas",books:"Culture",music:"Musique"};
const tasks=()=>data.items.filter(x=>!x.days&&!x.k&&!x.parent&&!x.del);
function sidebar(){const lists=of("liste"),t=day(0),names=[...$("list").options].map(o=>o.value);
const all=[["","Toutes",x=>1],["@today","Aujourd’hui",x=>x.date&&x.date<=t],["@planned","Programmées",x=>x.date],["@done","Terminées",x=>x.done],...names.map(n=>[n,n,x=>x.list===n])];
side.replaceChildren(...all.map(([v,l,f])=>{const b=btn("",()=>{pickList=v;render()});b.append(el("span",l),el("span",String(tasks().filter(f).length)));b.className=pickList===v?"on":"";const c=lists.find(x=>x.title===v);if(c)b.style.borderLeft="8px solid "+c.color;return b}))}
function panel_(){const x=tasks().find(i=>i.id===chosen);detail.hidden=view!=="all"||!x;if(detail.hidden)return;
const f=(k,v)=>{const r=el("div");r.className="field";r.append(el("span",k),el("b",v));return r};
detail.replaceChildren(el("h2",x.title),f("Date",x.date?frd(x.date,{day:"numeric",month:"short"})+(x.time?", "+x.time:""):"Aucune"),f("Répéter",x.rep?"Chaque "+x.rep:"Jamais"),f("Priorité",x.pri||"Aucune"),f("Liste",x.list),f("Notes",x.notes||""),wide("Modifier / calendrier",()=>details(x)),wide("Supprimer",()=>change(x,{del:true})))}
function group(){const t=day(0),rows=[...$("items").children].filter(r=>r.dataset.id);if(!rows.length)return;const G=[["En retard",d=>d&&d<t],["Aujourd’hui",d=>d===t],["À venir",d=>d>t],["Sans date",d=>!d]],out=[];
for(const[n,f]of G){const m=rows.filter(r=>f(data.items.find(x=>x.id===r.dataset.id).date));if(m.length)out.push(el("h2",n),...m)}$("items").replaceChildren(...out)}
const lookRender=render;render=function(){lookRender();$("app").dataset.view=view;h1.textContent=titles[view];sub.textContent=frd(day(0),{weekday:"long",day:"numeric",month:"long"});$("bar").hidden=!uid;filter.hidden=true;side.hidden=view!=="all";if(view==="today")$("add").hidden=true;sidebar();
for(const row of $("items").children){const id=row.dataset.id;if(!id)continue;const d=btn("⋯",()=>row.classList.toggle("open"));d.className="dots";d.setAttribute("aria-label","Actions");row.children[1].after(d);
if(id===chosen&&view==="all")row.classList.add("sel");row.children[1].onclick=()=>{chosen=id;render()}}
if(view==="all"&&pickList!=="@done")group();panel_();
if(view==="today"){if(!$("items").querySelector("[data-id]"))$("items").replaceChildren(el("p","Rien de prévu aujourd’hui."));
$("items").prepend(el("h2","À faire"));$("items").append(wide("+ Ajouter une tâche",()=>{view="all";render();$("title").focus()}));
const t=day(0),hs=data.items.filter(x=>x.days&&!x.del),hive=el("div");hive.className="hive";
for(const x of hs){const on=x.days.includes(t),b=btn(x.title,()=>change(x,{days:on?x.days.filter(y=>y!==t):[...x.days,t]}));b.className=on?"on":"";hive.append(b)}
const c=el("div");c.className="c";c.append(el("h2","Ma ruche d’habitudes"),hive,el("p",hs.filter(x=>x.days.includes(t)).length+" alvéoles remplies sur "+hs.length),wide("+ Ajouter une habitude",()=>{view="habits";render();$("hname").focus()}));$("habits").replaceChildren(c)}
dockDash.setAttribute("aria-current","page")};
// Barre du bas sur téléphone.
const dock=el("nav");dock.id="dock";const sheet=el("div");sheet.className="sheet";
const open_sheet=(title,list)=>{const same=sheet.classList.contains("show")&&sheet.dataset.t===title;sheet.dataset.t=title;sheet.replaceChildren(el("h2",title),...list.map(([t,f])=>btn(t,()=>{sheet.classList.remove("show");f()})));sheet.classList.toggle("show",!same)};
const goto_=(v,id)=>()=>{if(!uid)return;view=v;render();if(id)$(id).focus()};
const link=(t,h)=>{const a=el("a",t);a.href="/abeille-voyageuse/#"+h;return a};
const plus_=btn("+",()=>open_sheet("Ajouter",[["Un rappel",goto_("all","title")],["Un moment au calendrier",()=>gcal(day(0))],["Une habitude",goto_("habits","hname")],["Un livre, film ou série",goto_("books")]]));plus_.className="plus";plus_.setAttribute("aria-label","Ajouter");
const dockDash=btn("Dashboard",goto_("today"));
dock.append(link("Accueil","accueil"),link("Jeux","jeux"),plus_,dockDash,btn("Plus",()=>open_sheet("Plus",[["Pièce de théâtre",()=>location.href="/abeille-voyageuse/#theatre"],["e-Miel",()=>location.href="/abeille-voyageuse/#archives"],["Avent",()=>location.href="/abeille-voyageuse/#a-venir"],["Pollinisation",()=>polliniser()]])));
document.body.append(sheet,dock);
// Icônes de la barre du bas.
["M3 11l9-8 9 8v10H3z","M3 7h18v11H3zM8 10v5M5.5 12.5h5",null,"M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z","M4 6h16M4 12h16M4 18h16"].forEach((d,i)=>{if(!d)return;dock.children[i].insertAdjacentHTML("afterbegin",'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+d+'"/></svg>')});
dockDash.setAttribute("aria-current","page");
// Sur la page Tâches, le + ouvre directement le formulaire.
plus_.onclick=(menu=>()=>{if(uid&&view==="all"){sheet.classList.remove("show");openForm()}else menu()})(plus_.onclick);
