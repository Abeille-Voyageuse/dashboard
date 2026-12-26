// Recherche de films et séries : la loupe s'élargit en barre de recherche.
// Ordre des réponses : déjà vus, puis à voir, puis le reste du catalogue TMDB.
const plain=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
function findBar(kind,seg){const top=el("div"),box=el("div"),line=el("div"),list=el("div"),input=el("input");
top.className="toprow";box.className="finder";line.className="findline";list.className="findlist";list.hidden=true;
const name=kind==="film"?"Rechercher un film":"Rechercher une série";input.type="search";input.placeholder=name;input.setAttribute("aria-label",name);input.tabIndex=-1;
let timer_,run=0;
const close=()=>{clearTimeout(timer_);run++;input.value="";input.tabIndex=-1;list.hidden=true;list.replaceChildren();box.classList.remove("open");loupe.setAttribute("aria-expanded","false")};
const loupe=btn("",()=>{if(box.classList.contains("open"))return close();box.classList.add("open");loupe.setAttribute("aria-expanded","true");input.tabIndex=0;input.focus()});
loupe.className="loupe";loupe.setAttribute("aria-label",name);loupe.setAttribute("aria-expanded","false");
loupe.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l5.5 5.5"/></svg>';
const row=(title,year,img,tag,open)=>{const b=btn("",open);b.className="found";const t=el("span",title);if(year)t.append(el("small"," ("+year+")"));b.append(img||el("i"),t,el("em",tag));return b};
const note=t=>{const p=el("p",t);p.setAttribute("role","status");return p};
const search=async()=>{const q=input.value.trim(),n=++run;if(!q){list.hidden=true;return}
const mine=of(kind).filter(x=>plain(x.title).includes(plain(q))).sort((a,b)=>!!b.done-!!a.done);
const rows=mine.map(x=>row(x.title,x.meta?.year,x.meta?.poster&&poster(x.meta.poster,"w92"),x.done?"Vu":"À voir",()=>{close();sheetFor(x)}));
list.hidden=false;list.replaceChildren(...rows);if(!tmdbKey()){if(!rows.length)list.append(note("Aucun résultat."));return}
const wait=note("Recherche…");list.append(wait);
try{const j=await tmdb("search/"+tmdbType(kind),{query:q});if(n!==run)return;
const other=j.results.filter(r=>!of(kind).some(x=>x.tmdb===r.id)).slice(0,6);wait.remove();
list.append(...other.map(r=>{const title=r.title||r.name;return row(title,(r.release_date||r.first_air_date||"").slice(0,4),r.poster_path&&poster(r.poster_path,"w92"),"Pas dans ta liste",async()=>{const m=++run;list.append(note("Chargement de la fiche…"));
try{const meta=await tmdbMeta(kind,r.id);if(m!==run||!box.isConnected)return;close();sheetFor({fresh:true,k:kind,list:kind==="film"?"Film":"Série",title,by:meta.people.join(", "),tmdb:r.id,meta,total:0,page:0,season:1,ep:0})}
catch{if(m===run)list.append(note("Fiche injoignable, réessaie."))}})}));
if(!rows.length&&!other.length)list.append(note("Aucun résultat."))}
catch{if(n===run)wait.textContent="TMDB est injoignable."}};
input.oninput=()=>{clearTimeout(timer_);run++;timer_=setTimeout(search,300)};
box.onkeydown=e=>{if(e.key==="Escape"){close();loupe.focus()}};
line.append(input,loupe);box.append(line,list);top.append(seg,box);return top}
