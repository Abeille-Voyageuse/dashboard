// Culture : livres, films et séries.
let cultureTab="livres";
const tintsBook=["#f4a6b8","#f7dc5b","#bfeef5","#e9b9ea","#cfe0d6"];
function books(){const box=(t,...c)=>{const d=el("div");d.className="c";d.append(el("h2",t),...c);return d};
const seg=el("div");seg.className="seg cseg";for(const[k,t]of[["livres","Livres"],["films","Films"],["series","Séries"],["concerts","Concerts"]]){const b=btn(t,()=>{cultureTab=k;render()});b.className=cultureTab===k?"sel":"";seg.append(b)}
if(cultureTab==="concerts")return[seg,concerts(box)];
const kind=cultureTab==="livres"?"book":cultureTab==="films"?"film":"serie",all=of(kind),book=kind==="book",serie=kind==="serie";
const act=(t,f,c)=>{const b=btn(t,f);if(c)b.className=c;return b};
const current=all.filter(x=>!x.done&&(book?x.page>0:serie&&x.ep>0)),todo=all.filter(x=>!x.done&&!current.includes(x)),done=all.filter(x=>x.done);
const info=x=>book?x.page+(x.total?" / "+x.total:"")+" pages":serie?"Saison "+x.season+", épisode "+x.ep:"";
const step=x=>{if(book)change(x,{page:x.total?Math.min(x.page+10,x.total):x.page+10});else change(x,{ep:x.ep+1})};
const card=x=>{const d=el("div");d.className="media";const n=el("b",x.title);d.append(n);if(x.by)d.append(el("small",x.by));
if(book||(serie&&x.ep>0))d.append(el("span",info(x)));if(book&&x.total){const p=el("progress");p.max=x.total;p.value=x.page;d.append(p)}
const r=el("div");r.className="r";if(book)r.append(act("+ 10 pages",()=>step(x),"p"));if(serie){r.append(act(x.ep>0?"+ 1 épisode":"Commencer",()=>step(x),"p"));if(x.ep>0)r.append(act("Saison suivante",()=>change(x,{season:x.season+1,ep:1})))}
r.append(act(book?"J’ai fini":serie?"Série terminée":"J’ai vu",()=>change(x,{done:true})),act("Retirer",()=>change(x,{del:true})));d.append(r);return d};
const add=act("+ Ajouter "+(book?"un livre":kind==="film"?"un film":"une série"),()=>{const title=prompt("Titre")?.trim();if(!title)return;const by=prompt(book?"Autrice ou auteur (facultatif)":"Réalisation ou plateforme (facultatif)")?.trim()||"";const total=book?Math.max(0,parseInt(prompt("Nombre de pages (facultatif)"))||0):0;
add_({k:kind,list:book?"Livre":serie?"Série":"Film",title,by,total,page:0,season:1,ep:0})},"wide");
const shelf=el("div");shelf.className="shelf";done.forEach((x,i)=>{const s=btn(x.title,()=>{if(confirm("Remettre « "+x.title+" » dans la liste à "+(book?"lire":"voir")+" ?"))change(x,{done:false,page:0,ep:0})});s.className="spine";s.style.background=tintsBook[i%5];s.style.height=140+(i%3)*20+"px";shelf.append(s)});
const left=el("div");if(kind!=="film")left.append(box("En ce moment",...(current.length?current.map(card):[el("p",book?"Aucun livre en cours.":"Aucune série en cours.")])));
left.append(box(book?"À lire":"À voir",...(todo.length?todo.map(card):[el("p","Rien pour le moment.")]),add));
const right=box(book?"Lus":kind==="film"?"Vus":"Terminées",done.length?shelf:el("p","L’étagère est vide."));
const grid=el("div");grid.className="cgrid";grid.append(left,right);return[seg,grid]}

function concerts(box){const t=day(0),all=of("concert").sort((a,b)=>a.date.localeCompare(b.date));
const card=x=>{const d=el("div");d.className="media";const left=Math.round((new Date(x.date+"T12:00")-new Date(t+"T12:00"))/864e5);
d.append(el("b",x.title),el("span",new Date(x.date+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})+(x.time?", "+clock(x.time):"")),el("small",[x.place,left>1?"Dans "+left+" jours":left===1?"Demain":left===0?"Aujourd’hui":""].filter(Boolean).join(" · ")));
const r=el("div");r.className="r";if(left>=0){const c=btn("Ajouter au calendrier",()=>gtask({title:"Concert : "+x.title,date:x.date,time:x.time,place:x.place,notes:"",rep:""}));c.className="p";r.append(c)}r.append(btn("Retirer",()=>change(x,{del:true})));d.append(r);return d};
const artist=field("Artiste"),date=field("Date","date"),time=field("Heure","time"),place=field("Salle");
const form=el("form");form.className="cform";const ok=el("button","+ Ajouter un concert");ok.className="wide";
for(const[n,i]of[["Artiste",artist],["Date",date],["Heure (facultatif)",time],["Salle (facultatif)",place]]){const l=el("label",n);l.className="fl";l.append(i);form.append(l)}
artist.required=date.required=true;form.append(ok);form.onsubmit=e=>{e.preventDefault();if(artist.value.trim())add_({k:"concert",list:"Concert",title:artist.value.trim(),date:date.value,time:time.value,place:place.value.trim()})};
const next_=all.filter(x=>x.date>=t),past=all.filter(x=>x.date<t).reverse();
const grid=el("div");grid.className="cgrid";const left=el("div");left.append(box("À venir",...(next_.length?next_.map(card):[el("p","Aucun concert prévu.")])),box("Nouveau concert",form));
grid.append(left,box("Déjà vus",...(past.length?past.map(card):[el("p","Rien pour le moment.")])));return grid}
