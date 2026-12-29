// Culture : livres, films et séries.
let cultureTab="livres";
const tintsBook=["#f4a6b8","#f7dc5b","#bfeef5","#e9b9ea","#cfe0d6"];
// Pop-up aux couleurs du site, à la place des fenêtres du navigateur.
// rows : [[libellé, champ]] ; done est appelé quand on valide.
function popup(title,rows,ok,done,text){const dlg=el("dialog"),form=el("form");dlg.className="pop";dlg.setAttribute("aria-label",title);
form.append(el("h2",title));if(text)form.append(el("p",text));
for(const[t,i]of rows){if(!t){form.append(i);continue}const l=el("label",t);l.className="fl";l.append(i);form.append(l)}
const submit=el("button",ok);submit.className="p";const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()),submit);form.append(acts);
form.onsubmit=e=>{e.preventDefault();dlg.close();done()};dlg.onclose=()=>dlg.remove();
dlg.onpointerdown=e=>{if(e.target===dlg)dlg.close()};dlg.append(form);document.body.append(dlg);dlg.showModal()}
const number=(val,min)=>{const i=field("","number",val);i.min=min;i.step=1;i.inputMode="numeric";i.removeAttribute("placeholder");i.removeAttribute("aria-label");i.onfocus=()=>i.select();return i};

// Choix direct de la saison et de l'épisode.
function pickEpisode(x){const list=x.meta?.seasons||[];let season=number(x.season||1,1),ep=number(x.ep||1,1);season.required=ep.required=true;
// Avec TMDB, on ne propose que les saisons et épisodes qui existent.
if(list.length){const options=(s,label,values,val)=>{s.replaceChildren(...values.map(v=>{const o=el("option",label+" "+v);o.value=v;return o}));s.value=Math.min(val,values.at(-1));if(s.selectedIndex<0)s.selectedIndex=0};
season=el("select");ep=el("select");const fill=val=>options(ep,"Épisode",[...Array((list.find(v=>v.n===+season.value)||list[0]).count)].map((_,i)=>i+1),val);
options(season,"Saison",list.map(v=>v.n),x.season||1);fill(x.ep||1);season.onchange=()=>fill(1)}
popup(x.title,[["Saison",season],["Épisode",ep]],"Enregistrer",()=>{const now=data.items.find(i=>i.id===x.id);if(now)change(now,{season:+season.value,ep:+ep.value})},"Où en es-tu ?")}

// Case « Déjà vu » à l'ajout, avec la date (aujourd'hui par défaut).
function seenPick(){const box=el("div"),line=el("label"),chk=el("input"),label=el("label","Vu le"),date=field("","date",day(0));
box.className="seenpick";line.className="calrow";chk.type="checkbox";line.append(chk,el("span","Déjà vu"));label.className="fl";date.removeAttribute("placeholder");date.removeAttribute("aria-label");date.max=day(0);label.append(date);label.hidden=true;
chk.onchange=()=>{label.hidden=!chk.checked};box.append(line,label);return{box,read:()=>chk.checked?{done:true,seen:date.value||day(0),filed:day(0)}:{}}}

// Découpe une liste en pages ; la page choisie est gardée d'un affichage à l'autre.
const pageOf={};
function paged(key,items,size,show){const box=el("div"),out=el("div"),nav=el("div");nav.className="pager";box.className="paged";out.className="pages";
const count=Math.max(1,Math.ceil(items.length/size));
function draw(){const p=pageOf[key]=Math.min(pageOf[key]||0,count-1);out.replaceChildren(...[show(items.slice(p*size,(p+1)*size))].flat());
const go=(t,n,label)=>{const b=btn(t,()=>{pageOf[key]=n;draw();box.scrollIntoView({block:"nearest"});nav.querySelector("[aria-current]")?.focus({preventScroll:true})});b.setAttribute("aria-label",label);if(n<0||n>=count)b.disabled=true;return b};
// Première, dernière et voisines de la page courante.
const nums=[...Array(count).keys()].filter(n=>!n||n===count-1||Math.abs(n-p)<2);
nav.replaceChildren(go("‹",p-1,"Page précédente"),...nums.flatMap((n,i)=>{const b=go(String(n+1),n,"Page "+(n+1));if(n===p)b.setAttribute("aria-current","page");return i&&n-nums[i-1]>1?[el("span","…"),b]:[b]}),go("›",p+1,"Page suivante"))}
draw();box.append(out);if(count>1)box.append(nav);return box}

// Filtres et tri des films et séries vus.
const seenF={film:{},serie:{}};
function seenShelf(kind,done){const f=seenF[kind],bar=el("div"),out=el("div");bar.className="filters";out.className="shelfout";
const uniq=v=>[...new Set(v.flat().filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),"fr"));
const menu=(key,name,opts)=>{const s=el("select");s.setAttribute("aria-label",name);for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}s.value=f[key]||opts[0][0];if(s.selectedIndex<0){s.selectedIndex=0;delete f[key]}s.onchange=()=>{f[key]=s.value;pageOf[kind+"-vus"]=0;draw()};bar.append(s)};
menu("note","Note",[["","Note"],...[5,4.5,4,3.5,3,2.5,2,1.5,1,.5].map(n=>[String(n),starText(n)]),["0","Sans note"]]);
menu("genre","Genre",[["","Genre"],...uniq(done.map(x=>x.meta?.genres||[])).map(g=>[g,g])]);
menu("tri","Trier par",[["vu","Vus récemment"],["sortie","Date de sortie"],["note","Ma note"],["tmdb","Note TMDB"],["titre","Titre"]]);
const keys={vu:x=>x.seen||"",sortie:x=>x.meta?.year||"",note:x=>x.rating||0,tmdb:x=>x.meta?.score||0};
function draw(){const tri=f.tri||"vu",key=keys[tri];
const list=done.filter(x=>(!f.note||(x.rating||0)===+f.note)&&(!f.genre||x.meta?.genres?.includes(f.genre))).reverse();
list.sort(tri==="titre"?(a,b)=>a.title.localeCompare(b.title,"fr"):(a,b)=>key(b)>key(a)?1:key(b)<key(a)?-1:0);
out.replaceChildren(list.length?paged(kind+"-vus",list,24,part=>wall(part,sheetFor)):el("p","Aucun titre avec ces filtres."))}
draw();const box=el("div");box.className="seenbox";box.append(bar,out);return box}

function addMedia(kind){if(kind==="book")searchBook();else if(tmdbKey())searchTmdb(kind);else addManually(kind)}
function addManually(kind){const book=kind==="book",serie=kind==="serie";
const title=field("","text"),by=field("","text"),total=number("",0);for(const i of[title,by])i.removeAttribute("placeholder");title.required=true;title.pattern=".*\\S.*";
const rows=[["Titre",title],[book?"Autrice ou auteur (facultatif)":"Réalisation ou plateforme (facultatif)",by]];if(book)rows.push(["Nombre de pages (facultatif)",total]);
const seen=book?null:seenPick();if(seen)rows.push(["",seen.box]);
popup(book?"Nouveau livre":serie?"Nouvelle série":"Nouveau film",rows,"Ajouter",()=>add_({k:kind,list:book?"Livre":serie?"Série":"Film",title:title.value.trim(),by:by.value.trim(),total:book?+total.value||0:0,page:0,season:1,ep:0,...seen?.read()}))}

function books(){const box=(t,...c)=>{const d=el("div");d.className="c";d.append(el("h2",t),...c);return d};
const seg=el("div");seg.className="seg cseg";for(const[k,t]of[["activite","Activité"],["livres","Livres"],["films","Films"],["series","Séries"],["concerts","Concerts"],["disques","Disques"]]){const b=btn(t,()=>{cultureTab=k;render()});b.className=cultureTab===k?"sel":"";seg.append(b)}
if(cultureTab==="activite")return[seg,activityView()];
if(cultureTab==="concerts")return[seg,concerts(box)];
if(cultureTab==="disques")return[seg,discs(box)];
const kind=cultureTab==="livres"?"book":cultureTab==="films"?"film":"serie",all=of(kind),book=kind==="book",serie=kind==="serie";
const act=(t,f,c)=>{const b=btn(t,f);if(c)b.className=c;return b};
const current=all.filter(x=>!x.done&&(book?x.page>0:serie&&x.ep>0)),todo=all.filter(x=>!x.done&&!current.includes(x)),done=all.filter(x=>x.done);
const info=x=>book?x.page+(x.total?" / "+x.total:"")+" pages":serie?"Saison "+x.season+", épisode "+x.ep:"";
const step=x=>{if(book)change(x,{page:x.total?Math.min(x.page+10,x.total):x.page+10});else change(x,nextEpisode(x))};
const card=x=>{const d=el("div");d.className="media";const n=el("b",x.title);if(x.meta?.poster||x.meta?.cover){d.classList.add("with-poster");d.append(artwork(x.meta))}d.append(n);if(x.by)d.append(el("small",x.by));
if(book){const pages=act(info(x)+" ✎",()=>pickPages(x),"pick");pages.title="Modifier les pages";d.append(pages)}if(serie){const pick=act((x.ep>0?"Saison "+x.season+" · Épisode "+x.ep:"Choisir la saison et l’épisode")+" ✎",()=>pickEpisode(x),"pick");pick.title="Choisir la saison et l’épisode";d.append(pick)}if(book&&x.total){const p=el("progress");p.max=x.total;p.value=x.page;d.append(p)}
const r=el("div");r.className=serie&&current.includes(x)?"r oneline":"r";if(book)r.append(act("+ 10 pages",()=>step(x),"p"));if(serie){if(nextEpisode(x))r.append(act(x.ep>0?"+ 1 épisode":"Commencer",()=>step(x),"p"));if(x.ep>0&&hasNextSeason(x))r.append(act("Saison suivante",()=>change(x,{season:x.meta?.seasons?.find(v=>v.n>x.season)?.n||x.season+1,ep:1})))}
if(x.meta)r.append(act("Fiche",()=>sheetFor(x)));else if(book)r.append(act("Relier à Google Books",()=>searchBook(x)));else if(tmdbKey())r.append(act("Relier à TMDB",()=>searchTmdb(kind,x)));
r.append(act(book?"J’ai fini":serie?"Série terminée":"J’ai vu",()=>change(x,book?{done:true}:{done:true,seen:day(0),...(serie?{filed:day(0)}:{})})),act("Retirer",()=>change(x,{del:true})));d.append(r);return d};
const add=act("+ Ajouter "+(book?"un livre":kind==="film"?"un film":"une série"),()=>addMedia(kind),"wide");
const shelf=book?paged("book-vus",[...done].reverse(),24,part=>wall(part,sheetFor)):seenShelf(kind,done);
let adder=add;if(book){const scan=scanIcon();scan.onclick=()=>scanBook();adder=el("div");adder.className="addline";adder.append(add,scan)}
if(kind==="film"&&todo.length){const hasard=act("Choisir un film au hasard",()=>pickRandomFilm(),"wide");adder=el("div");adder.append(hasard,add)}
const left=el("div");if(kind!=="film")left.append(box("En ce moment",...(current.length?[paged(kind+"-cours",current,5,part=>part.map(card))]:[el("p",book?"Aucun livre en cours.":"Aucune série en cours.")])));
left.append(box(book?"À lire":"À voir",...(todo.length?[paged(kind+"-voir",todo,3,part=>part.map(card))]:[el("p","Rien pour le moment.")]),adder));
const right=box(book?"Lus":kind==="film"?"Vus":"Terminées",done.length?shelf:el("p","L’étagère est vide."));
// Les menus se placent sur la ligne du titre.
if(!book&&done.length){const head=el("div");head.className="vushead";head.append(right.querySelector("h2"),shelf.firstChild);right.prepend(head)}
const grid=el("div");grid.className="cgrid"+(book?"":" equal");grid.append(left,right);if(book){const g=el("small","Données et couvertures : Google Books.");g.className="credit";return[seg,grid,g]}refreshTmdb();
const credit=el("small",tmdbKey()?"This product uses the TMDB API but is not endorsed or certified by TMDB.":"Ajoute ta clé TMDB dans config.js pour afficher les affiches et les infos.");credit.className="credit";return[findBar(kind,seg),grid,credit]}

// Tire un film de la liste « À voir », différent du précédent.
function pickRandomFilm(previous){const list=of("film").filter(x=>!x.done);if(!list.length)return;
const pool=list.length>1?list.filter(x=>x.id!==previous):list,x=pool[Math.floor(Math.random()*pool.length)];
const{dlg,box}=dgDialogue(x.title);if(x.meta?.poster){const i=artwork(x.meta,"w342");i.classList.add("big");box.append(i)}
const infos=[x.meta?.year,x.meta?.runtime&&x.meta.runtime+" min",x.by].filter(Boolean).join(" · ");if(infos)box.append(el("p",infos));
const acts=dgActions(btn("Fermer",()=>dlg.close()));if(list.length>1)acts.append(btn("Un autre",()=>{dlg.close();pickRandomFilm(x.id)}));
if(x.meta)acts.append(dgPrincipal("Voir la fiche",()=>{dlg.close();sheetFor(x)}));box.append(acts);dlg.showModal()}

function concerts(box){const t=day(0),all=of("concert").sort((a,b)=>a.date.localeCompare(b.date));
const card=x=>{const d=el("div");d.className="media";const left=Math.round((new Date(x.date+"T12:00")-new Date(t+"T12:00"))/864e5);
d.append(el("b",x.title),el("span",new Date(x.date+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})+(x.time?", "+clock(x.time):"")),el("small",[x.place,left>1?"Dans "+left+" jours":left===1?"Demain":left===0?"Aujourd’hui":""].filter(Boolean).join(" · ")));
const r=el("div");r.className="r";if(left>=0){const c=btn("Ajouter au calendrier",()=>gtask({title:"Concert : "+x.title,date:x.date,time:x.time,place:x.place,notes:"",rep:""}));c.className="p";r.append(c)}if(left===0)r.append(btn("Ouvrir la fiche",()=>sheetFor(x)));r.append(btn("Retirer",()=>change(x,{del:true})));d.append(r);return d};
const artist=field("Artiste"),date=field("Date","date"),time=field("Heure","time"),place=field("Salle");
const form=el("form");form.className="cform";const ok=el("button","+ Ajouter un concert");ok.className="wide";
for(const[n,i]of[["Artiste",artist],["Date",date],["Heure (facultatif)",time],["Salle (facultatif)",place]]){const l=el("label",n);l.className="fl";l.append(i);form.append(l)}
artist.required=date.required=true;form.append(ok);form.onsubmit=e=>{e.preventDefault();if(artist.value.trim())add_({k:"concert",list:"Concert",title:artist.value.trim(),date:date.value,time:time.value,place:place.value.trim()})};
const next_=all.filter(x=>x.date>=t),past=all.filter(x=>x.date<t).reverse();
const grid=el("div");grid.className="cgrid";const left=el("div");left.append(box("À venir",...(next_.length?[paged("concert-avenir",next_,5,part=>part.map(card))]:[el("p","Aucun concert prévu.")])),box("Nouveau concert",form));
grid.append(left,box("Déjà vus",past.length?paged("concert-vus",past,24,part=>wall(part,sheetFor)):el("p","Rien pour le moment.")));return grid}
