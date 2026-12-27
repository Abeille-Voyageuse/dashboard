// Films et séries : recherche, affiches et infos via TMDB (themoviedb.org).
const tmdbKey=()=>typeof TMDB_KEY==="string"?TMDB_KEY.trim():"";
async function tmdb(path,params={}){const key=tmdbKey(),token=key.startsWith("eyJ"),q=new URLSearchParams({language:"fr-FR",...params});if(!token)q.set("api_key",key);
const r=await fetch("https://api.themoviedb.org/3/"+path+"?"+q,token?{headers:{Authorization:"Bearer "+key}}:{});
if(!r.ok)throw Error(r.status===401?"Clé TMDB refusée : vérifie config.js.":"TMDB ne répond pas ("+r.status+").");return r.json()}
const tmdbType=kind=>kind==="film"?"movie":"tv";
function poster(path,size="w154"){const i=el("img");i.className="poster";i.alt="";i.loading="lazy";i.src="https://image.tmdb.org/t/p/"+size+path;return i}

// Seules les infos utiles sont gardées dans la base (chiffrée) du site.
async function tmdbMeta(kind,id){const film=kind==="film",j=await tmdb(tmdbType(kind)+"/"+id,{append_to_response:"credits,watch/providers"});
const offer=a=>[...new Set((a||[]).map(p=>p.provider_name))];
const names=(a,n)=>(a||[]).slice(0,n).map(p=>p.name),fr=j["watch/providers"]?.results?.FR;
return{poster:j.poster_path||"",year:(j.release_date||j.first_air_date||"").slice(0,4),overview:j.overview||"",genres:names(j.genres,3),runtime:j.runtime||0,score:j.vote_count?Math.round(j.vote_average*10)/10:0,
people:names(film?j.credits?.crew?.filter(p=>p.job==="Director"):j.created_by,3),cast:names(j.credits?.cast,5),providers:names(fr?.flatrate,6),
offers:{all:true,sub:offer(fr?.flatrate),free:offer([...(fr?.free||[]),...(fr?.ads||[])]),rent:offer(fr?.rent),buy:offer(fr?.buy),link:fr?.link||""},
seasons:film?[]:(j.seasons||[]).filter(s=>s.season_number>0&&s.episode_count>0).map(s=>({n:s.season_number,count:s.episode_count,air:s.air_date||""})),fetched:Date.now()}}

// Recherche par titre. Sans « target », ajoute une fiche ; avec, relie une fiche existante.
function searchTmdb(kind,target){const dlg=el("dialog"),box=el("div"),input=field("Titre à chercher","search",target?.title||""),list=el("div"),status=el("p");
dlg.className="pop";box.className="box";list.className="results";status.setAttribute("role","status");let timer_,run=0,busy=false;
const label=el("label","Titre");label.className="fl";input.removeAttribute("placeholder");label.append(input);const seen=target?null:seenPick();
const choose=async(res,title)=>{if(busy)return;if(of(kind).some(x=>x.tmdb===res.id&&x.id!==target?.id)){status.textContent="Ce titre est déjà dans ta liste.";return}
busy=true;status.textContent="Chargement de la fiche…";try{const meta=await tmdbMeta(kind,res.id);if(!dlg.open)return;const by=meta.people.join(", ");dlg.close();
if(target){const now=data.items.find(i=>i.id===target.id);if(now)change(now,{tmdb:res.id,meta,by:now.by||by})}else add_({k:kind,list:kind==="film"?"Film":"Série",title,by,tmdb:res.id,meta,total:0,page:0,season:1,ep:0,...seen.read()})}
catch(e){status.textContent=e instanceof TypeError?"TMDB est injoignable.":e.message}finally{busy=false}};
const search=async()=>{const query=input.value.trim(),n=++run;if(!query){list.replaceChildren();status.textContent="";return}status.textContent="Recherche…";
try{const j=await tmdb("search/"+tmdbType(kind),{query});if(n!==run)return;status.textContent=j.results.length?"":"Aucun résultat.";
list.replaceChildren(...j.results.slice(0,8).map(res=>{const title=res.title||res.name,year=(res.release_date||res.first_air_date||"").slice(0,4);const b=btn("",()=>choose(res,title));b.className="result";
const t=el("span",title);if(year)t.append(el("small"," ("+year+")"));b.append(res.poster_path?poster(res.poster_path,"w92"):el("i"),t);return b}))}
catch(e){if(n===run){list.replaceChildren();status.textContent=e instanceof TypeError?"TMDB est injoignable.":e.message}}};
input.oninput=()=>{clearTimeout(timer_);timer_=setTimeout(search,350)};
const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()));if(!target)acts.append(btn("Saisir à la main",()=>{dlg.close();addManually(kind)}));
box.append(el("h2",target?"Relier à TMDB":kind==="film"?"Nouveau film":"Nouvelle série"),label,...(seen?[seen.box]:[]),status,list,acts);
dlg.setAttribute("aria-label","Recherche TMDB");dlg.onclose=()=>{clearTimeout(timer_);run++;dlg.remove()};dlg.onpointerdown=e=>{if(e.target===dlg)dlg.close()};
dlg.append(box);document.body.append(dlg);dlg.showModal();if(target)search()}

// Fiche détaillée. Pour un titre vu (ou un concert passé), on peut aussi le noter.
function sheetFor(x){const m=x.meta,concert=x.k==="concert",seen=x.done||concert,dlg=el("dialog"),box=el("div");dlg.className="pop";box.className="box";dlg.setAttribute("aria-label",x.title);box.append(el("h2",x.title));
const line=(...v)=>{const t=v.filter(Boolean).join(" · ");if(t)box.append(el("p",t))};
if(concert)line(frd(x.date,{day:"numeric",month:"long",year:"numeric"}),x.time&&clock(x.time),x.place);else if(!m||x.k==="book")line(x.by,m?.publisher,x.total&&x.total+" pages");
const media=x.k==="film"||x.k==="serie",rate=(seen||media)&&rater(x);if(rate)box.append(rate.box);
const when=media?field("","date",x.done?x.seen||"":day(0)):null;if(when){const l=el("label","Vu le");l.className="fl";when.removeAttribute("placeholder");when.removeAttribute("aria-label");when.max=day(0);l.append(when);box.append(l)}
const read=()=>({...rate.read(),...(when?{seen:when.value}:{})});
if(concert)box.append(photoBlock(x));
if(x.k==="film"&&x.rewatch?.length)line("Vu "+(x.rewatch.length+1)+" fois","avant : "+x.rewatch.filter(Boolean).map(d=>frd(d,{day:"numeric",month:"short",year:"numeric"})).join(", "));
if(m){if(m.poster||m.cover){const i=artwork(m,"w342");i.classList.add("big");box.append(i)}
line(m.year,m.runtime&&Math.floor(m.runtime/60)+" h "+String(m.runtime%60).padStart(2,"0"),m.seasons.length&&m.seasons.length+(m.seasons.length>1?" saisons":" saison"),m.score&&"★ "+String(m.score).replace(".",",")+" / 10");
line(...m.genres);if(m.overview)box.append(el("p",m.overview));
for(const[t,v]of[[x.k==="film"?"Réalisation":"Création",m.people],["Avec",m.cast]])if(v.length)box.append(el("b",t),el("p",v.join(", ")));
if(media){const o=m.offers||{sub:m.providers};box.append(el("b","Où regarder en France (source JustWatch)"));let any=false;
for(const[t,v]of[["Abonnement",o.sub],["Gratuit ou avec publicité",o.free],["Location",o.rent],["Achat",o.buy]])if(v?.length){any=true;box.append(el("p",t+" : "+v.join(", ")))}
if(!any)box.append(el("p","Aucune offre connue."));
if(o.link){const a=el("a","Voir les offres");a.href=o.link;a.target="_blank";a.rel="noopener";box.append(a)}}}
const current=()=>data.items.find(i=>i.id===x.id),apply=patch=>{dlg.close();const now=current();if(now)change(now,patch)};
const acts=el("div");acts.className="acts";acts.append(btn(seen?"Annuler":"Fermer",()=>dlg.close()));
if(concert)acts.append(btn("Retirer",()=>apply({del:true})));else if(x.done)acts.append(btn("Remettre",()=>apply({...rate.read(),seen:"",filed:"",done:false,page:0,season:1,ep:0})));
// Titre trouvé par la recherche : il n'est pas encore dans la liste.
const save=patch=>{if(!x.fresh)return apply(patch);dlg.close();const{fresh,...item}=x;if(!of(x.k).some(i=>i.tmdb===x.tmdb))add_({...item,...patch})};
if(x.k==="film"&&x.done){const again=btn("Vu à nouveau",()=>apply({...rate.read(),seen:day(0),rewatch:[...(x.rewatch||[]),x.seen||""]}));if(x.seen===day(0)){again.disabled=true;again.title="Déjà marqué vu aujourd’hui"}acts.append(again)}
if(x.fresh)acts.append(btn("Ajouter à voir",()=>save({})));
if(rate){const b=btn(seen?"Enregistrer":"Marquer vu",()=>save(seen?read():{...read(),done:true,...(x.k==="serie"?{filed:day(0)}:{})}));b.className="p";acts.append(b)}
box.append(acts);dlg.onclose=()=>dlg.remove();if(!seen)dlg.onpointerdown=e=>{if(e.target===dlg)dlg.close()};dlg.append(box);document.body.append(dlg);dlg.showModal();dlg.scrollTop=0}

// Épisode suivant, en passant à la saison d'après ; null s'il n'y en a plus.
function nextEpisode(x){const s=x.meta?.seasons||[];if(!x.ep)return{season:x.season||1,ep:1};
const i=s.findIndex(v=>v.n===x.season);if(i<0||x.ep<s[i].count)return{ep:x.ep+1};return s[i+1]?{season:s[i+1].n,ep:1}:null}
const hasNextSeason=x=>!x.meta?.seasons?.length||x.meta.seasons.some(v=>v.n>x.season);

// Retour d’une série terminée : une saison a commencé APRÈS le jour où elle a été classée (« filed »).
// Renvoie les champs à modifier, ou null. La position est gardée ; sans suivi, tout ce qui précède est considéré vu.
function comeback(x,today){const s=x.meta?.seasons||[];if(!x.done||!x.filed)return null;
const fresh=s.find(v=>v.air&&v.air>x.filed&&v.air<=today&&!(x.ep>0&&(x.season>v.n||x.season===v.n&&x.ep>=v.count)));
if(!fresh)return null;const before=x.ep>0?null:s.filter(v=>v.n<fresh.n).at(-1);
return{done:false,filed:"",...(before?{season:before.n,ep:before.count}:{})}}

// Met à jour les fiches de plus de 7 jours (nouvelles saisons, plateformes), puis ramène les séries concernées.
const checked=new Map(),WEEK=7*864e5;let refreshing=false;
const outdated=x=>Date.now()-(x.meta?.fetched||0)>WEEK||(x.k!=="book"&&!x.meta?.offers?.all)||(x.k==="serie"&&!!x.meta?.seasons?.some(v=>v.air===undefined));
// Une mise à jour automatique d’une série avance à peine son horodatage : une action faite sur un autre appareil l’emporte.
const auto=(x,patch)=>Object.assign(x,patch,{u:x.k==="serie"?x.u+1:Date.now()});
async function refreshTmdb(){if(!tmdbKey()||refreshing)return;refreshing=true;
try{await queue;let changed=false;
const old=data.items.filter(x=>x.tmdb&&!x.del&&Date.now()-(checked.get(x.id)||0)>36e5&&outdated(x)),got=[];
for(const x of old){checked.set(x.id,Date.now());try{got.push([x.id,await tmdbMeta(x.k,x.tmdb)])}catch{}}
await queue;
for(const[id,meta]of got){const x=data.items.find(i=>i.id===id);if(!x||x.del)continue;
// Réponse incomplète : on garde les saisons déjà connues.
if(x.k==="serie"){const known=x.meta?.seasons||[];if(meta.seasons.length<known.length||!meta.seasons.length)meta.seasons=known;
if(!meta.poster)meta.poster=x.meta?.poster||""}
auto(x,{meta});changed=true}
const today=day(0),back=[];
for(const x of data.items){if(x.k!=="serie"||x.del||!x.done||!x.tmdb)continue;
// Classée avant cette nouveauté : on part d’aujourd’hui, pour qu’elle ne revienne pas à tort.
if(!x.filed){auto(x,{filed:today});changed=true;continue}
if(Date.now()-(x.meta?.fetched||0)>WEEK)continue;
const patch=comeback(x,today);if(patch){auto(x,patch);back.push(x.title);changed=true}}
if(changed){render();sync();if(back.length)say("De retour dans « En ce moment » : "+back.join(", ")+".")}}
finally{refreshing=false}}
