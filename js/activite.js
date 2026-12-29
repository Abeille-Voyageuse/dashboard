// Onglet Activité : ce qu'on choisit de partager, à deux. Tables : voir activite.sql.
const EMOJIS=["❤️","😂","😮","😢","🔥","🐝"],CATS={film:"film",serie:"serie",book:"livre",disque:"album"};
const act={rows:[],members:{},share:{},reactions:[],state:"load",filtre:{qui:"",type:"",cat:""},open:new Set(),infoOk:true};

// État actuel d'un titre pour chaque type de partage ; null = rien à montrer.
function actSig(x,kind){if(x.del||!CATS[x.k])return null;
if(kind==="ratings")return x.rating||x.review?JSON.stringify([x.rating||0,x.review||"",!!x.spoiler]):null;
if(kind==="seen")return x.k!=="disque"&&x.done?String(x.seen||"vu"):null;
return (x.k==="disque"?x.want:!x.done&&!x.page&&!x.ep)?"envie":null}
const KIND={ratings:"rating",seen:"seen",wishlist:"wishlist"};
// Informations publiques de la fiche, recopiées pour que l'autre puisse la consulter.
function actInfo(x){const m=x.meta||{},o={by:x.by,total:x.total,media:x.media,dg:x.dg,year:m.year||x.own?.year,runtime:m.runtime,seasons:m.seasons?.length,score:m.score,genres:m.genres,overview:(m.overview||m.description||"").slice(0,3000),people:m.people,cast:m.cast,publisher:m.publisher};
return Object.fromEntries(Object.entries(o).filter(([,v])=>Array.isArray(v)?v.length:v))}
const stable=o=>JSON.stringify(Object.keys(o||{}).sort().map(k=>[k,o[k]]));

function actOpen(row){
const x=row.user_id===uid&&data.items.find(i=>i.id===row.item_id&&!i.del);
if(x)return x.k==="disque"?dgFicheDisque(x):sheetFor(x);
const i=row.info||{},dlg=el("dialog"),box=el("div");dlg.className="pop";box.className="box";dlg.setAttribute("aria-label",row.title);box.append(el("h2",row.title));
const line=(...v)=>{const t=v.filter(Boolean).join(" · ");if(t)box.append(el("p",t))};
line(i.by,i.publisher,i.total&&i.total+" pages",i.media);
if(row.image_url){const img=coverImg(row.image_url.replace("/w154","/w342"));img.classList.add("big");box.append(img)}
line(i.year||row.year,i.runtime&&Math.floor(i.runtime/60)+" h "+String(i.runtime%60).padStart(2,"0"),i.seasons&&i.seasons+(i.seasons>1?" saisons":" saison"),i.score&&"★ "+String(i.score).replace(".",",")+" / 10");
if(i.genres)line(...i.genres);if(i.overview)box.append(el("p",i.overview));
for(const[t,v]of[[row.category==="film"?"Réalisation":"Création",i.people],["Avec",i.cast]])if(v?.length)box.append(el("b",t),el("p",v.join(", ")));
if(i.dg){const zone=el("div");zone.className="dg-zone";box.append(zone);dgRemplir(zone,i.dg,(d,e)=>zone.replaceChildren(d?dgListe(d):el("p",e?e.message:"Chargement de la fiche Discogs…"),dgSource(i.dg)))}
const acts=el("div");acts.className="acts";acts.append(btn("Fermer",()=>dlg.close()));box.append(acts);
dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
const actBase=()=>data.items.find(i=>i.id==="share-base");

// Profil : totaux et favoris. Jamais de pochette Discogs ni de photo de concert.
const PROFIL=[["film","Films vus",x=>x.done],["serie","Séries vues",x=>x.done],["concert","Concerts vus",x=>x.date<day(0)],["book","Livres lus",x=>x.done],["disque","Disques obtenus",x=>!x.want]];
function actProfil(){const o={counts:{},favs:{}};for(const[k,,ok]of PROFIL){const all=of(k);o.counts[k]=all.filter(ok).length;
o.favs[k]=all.filter(x=>x.fav).slice(0,50).map(x=>({title:x.title.slice(0,300),by:(k==="book"||k==="disque")&&x.by||"",image:x.meta?.poster?"https://image.tmdb.org/t/p/w154"+x.meta.poster:/^https:/.test(x.meta?.cover||"")?x.meta.cover:""}))}return o}
const profilStable=p=>JSON.stringify(PROFIL.map(([k])=>[p?.counts?.[k],(p?.favs?.[k]||[]).map(f=>[f.title,f.by,f.image])]));
async function actPublishProfil(){if(!act.profiles)return false;const old=act.profiles[uid];
if(!actBase()?.profil){if(!old)return false;return !(await sb.from("activity_profile").delete().eq("user_id",uid)).error}
const next=actProfil();if(old&&profilStable(old)===profilStable(next))return false;
return !(await sb.from("activity_profile").upsert({user_id:uid,data:next,updated_at:new Date().toISOString()},{onConflict:"user_id"})).error}
function actToggleProfil(on){let b=actBase();if(!b){b={id:"share-base",k:"sharebase",list:"",title:"",done:false,del:false,base:{}};data.items.push(b)}
b.profil=on;b.u=Date.now();sync();actRefresh(true)}

function actShowProfil(id){const who=act.members[id]||"?",p=act.profiles?.[id];const{dlg,box}=dgDialogue("Profil de "+who);
if(!act.profiles)box.append(el("p","Profils indisponibles : la table n’est pas encore créée dans Supabase."));
else if(!p)box.append(el("p",who+" ne partage pas encore son profil."));
else{const stats=el("dl");stats.className="stats";for(const[k,t]of PROFIL){const d=el("div");d.append(el("dt",t),el("dd",String(p.counts?.[k]??0)));stats.append(d)}box.append(stats,el("h3","Favoris"));
let any=false;for(const[k,,]of PROFIL){const favs=p.favs?.[k]||[];if(!favs.length)continue;any=true;
const wallBox=el("div");wallBox.className="wall";for(const f of favs){const t=el("div");t.className="fav";if(/^https:/.test(f.image||"")){const i=coverImg(f.image);i.alt=f.title;t.append(i)}t.append(el("small",[f.title,f.by].filter(Boolean).join(" – ")));wallBox.append(t)}
box.append(el("b",{film:"Films",serie:"Séries",concert:"Concerts",book:"Livres",disque:"Disques"}[k]),wallBox)}
if(!any)box.append(el("p","Aucun favori pour le moment."))}
box.append(dgActions(btn("Fermer",()=>dlg.close())));dlg.showModal();dlg.scrollTop=0}

// Photographie au moment où l'on allume : rien d'antérieur n'est publié.
function actSnapshot(k){let b=actBase();if(!b){b={id:"share-base",k:"sharebase",list:"",title:"",done:false,del:false,base:{}};data.items.push(b)}
b.base={...b.base,[k]:Object.fromEntries(data.items.map(x=>[x.id,actSig(x,k)]).filter(e=>e[1]))};b.u=Date.now();sync()}

async function actLoad(){
const m=await sb.from("activity_members").select("user_id,pseudo");if(m.error)throw m.error;
act.members=Object.fromEntries(m.data.map(v=>[v.user_id,v.pseudo]));
if(!act.members[uid]){act.state="refus";return}
const[s,a,r]=await Promise.all([sb.from("activity_share").select("*"),
sb.from("activity").select("*").order("created_at",{ascending:false}).limit(200),sb.from("activity_reactions").select("*")]);
for(const q of[s,a,r])if(q.error)throw q.error;
act.share=s.data.find(v=>v.user_id===uid)||{};
// Table facultative : si elle manque, le fil continue de fonctionner.
const pr=await sb.from("activity_profile").select("user_id,data");act.profiles=pr.error?null:Object.fromEntries(pr.data.map(v=>[v.user_id,v.data]));act.rows=a.data;act.reactions=r.data;act.state="ok"}

// Aligne mes lignes partagées sur mes titres. Un titre inconnu sur cet appareil n'est jamais supprimé.
async function actPublish(){
if(act.state!=="ok")return false;let changed=await actPublishProfil();const base=actBase()?.base||{};
for(const[k,kind]of Object.entries(KIND)){if(!act.share[k]||!base[k])continue;
for(const x of data.items){if(!CATS[x.k])continue;
const sig=actSig(x,k),old=act.rows.find(v=>v.user_id===uid&&v.item_id===x.id&&v.kind===kind);
if(!sig){if(old){const q=await sb.from("activity").delete().eq("id",old.id);if(!q.error)changed=true}continue}
if(!old&&base[k][x.id]===sig)continue;
const image=x.meta?.poster?"https://image.tmdb.org/t/p/w154"+x.meta.poster:/^https:/.test(x.meta?.cover||"")?x.meta.cover:null;
const row={user_id:uid,item_id:x.id,category:CATS[x.k],kind,title:x.title.slice(0,300),year:String(x.meta?.year||x.own?.year||"")||null,image_url:image,
rating:kind==="rating"?x.rating||null:null,review:kind==="rating"?(x.review||"").slice(0,1000)||null:null,spoiler:kind==="rating"&&!!x.spoiler,info:actInfo(x)};
const same=fields=>old&&fields.every(f=>String(old[f]??"")===String(row[f]??""));
if(same(["title","year","image_url","rating","review","spoiler"])&&(!act.infoOk||stable(old.info)===stable(row.info)))continue;
// Une simple mise à jour de la fiche ne fait pas remonter l'élément dans le fil.
row.created_at=same(["rating","review","spoiler"])?old.created_at:new Date().toISOString();
if(!act.infoOk)delete row.info;
let q=await sb.from("activity").upsert(row,{onConflict:"user_id,item_id,kind"});
if(q.error&&/info/.test(q.error.message)){act.infoOk=false;delete row.info;q=await sb.from("activity").upsert(row,{onConflict:"user_id,item_id,kind"})}if(!q.error)changed=true}}
return changed}

let actTimer,actBusy=false,actAt=0;
function actRefresh(force){clearTimeout(actTimer);actTimer=setTimeout(async()=>{if(!uid||actBusy)return;actBusy=true;
try{if(force||Date.now()-actAt>15000){await actLoad();actAt=Date.now()}if(await actPublish()){await actLoad()}}
catch{act.state="erreur"}actBusy=false;actDraw()},force?0:900)}

async function actToggle(k,on){
if(on)actSnapshot(k);
const next={user_id:uid,ratings:!!act.share.ratings,seen:!!act.share.seen,wishlist:!!act.share.wishlist,[k]:on};
const q=await sb.from("activity_share").upsert(next,{onConflict:"user_id"});
if(q.error)return say("Réglage non enregistré : "+q.error.message);
if(!on)await sb.from("activity").delete().eq("user_id",uid).eq("kind",KIND[k]);
actRefresh(true)}

async function actReact(row,emoji){const mine=act.reactions.find(v=>v.activity_id===row.id&&v.user_id===uid);
const q=mine?.emoji===emoji?await sb.from("activity_reactions").delete().eq("activity_id",row.id).eq("user_id",uid)
:await sb.from("activity_reactions").upsert({activity_id:row.id,user_id:uid,emoji},{onConflict:"activity_id,user_id"});
if(q.error)say("Réaction non enregistrée.");act.open.delete("e"+row.id);actRefresh(true)}

function actCard(row){const who=act.members[row.user_id]||"?",mine=row.user_id===uid,a=el("article");a.className="it";
let pic;if(row.image_url){pic=coverImg(row.image_url)}else{pic=el("div",row.category)}pic.classList.add("po");pic.onclick=()=>actOpen(row);
const body=el("div"),h=el("h3"),titre=btn(row.title,()=>actOpen(row)),meta=el("div"),av=mine?el("span",who[0]):btn(who[0],()=>actShowProfil(row.user_id));if(!mine)av.setAttribute("aria-label","Voir le profil de "+who);titre.className="lien";h.append(titre);if(row.year)h.append(el("span",row.year));
meta.className="meta";av.className="av"+(who==="Inès"?" rose":"");meta.append(av);
if(row.rating){const s=el("span",starText(+row.rating));s.className="stars";s.setAttribute("aria-label",row.rating+" sur 5");meta.append(s)}
const verb={rating:"Noté par ",seen:row.category==="livre"?"Lu par ":"Vu par ",wishlist:"Ajouté à la wishlist par "}[row.kind];
meta.append(el("span",verb+who+" · "+new Date(row.created_at).toLocaleDateString("fr-FR",{day:"numeric",month:"short"})));
body.append(h,meta);
if(row.review){if(row.spoiler&&!mine&&!act.open.has(row.id))body.append(btn("Contient des spoilers : afficher",()=>{act.open.add(row.id);actDraw()}));
else{const t=el("p",row.review);t.className="txt";body.append(t)}}
const rx=el("div");rx.className="rx";const list=act.reactions.filter(v=>v.activity_id===row.id);
for(const e of EMOJIS){const n=list.filter(v=>v.emoji===e);if(!n.length&&!act.open.has("e"+row.id))continue;
const b=btn(e+(n.length?" "+n.length:""),()=>actReact(row,e));if(n.some(v=>v.user_id===uid))b.className="on";rx.append(b)}
if(!act.open.has("e"+row.id)){const p=btn("🙂 +",()=>{act.open.add("e"+row.id);actDraw()});p.setAttribute("aria-label","Ajouter une réaction");rx.append(p)}
if(mine)rx.append(btn(row.hidden?"Afficher à nouveau":"Masquer",async()=>{await sb.from("activity").update({hidden:!row.hidden}).eq("id",row.id);actRefresh(true)}));
if(row.hidden)a.classList.add("cache");body.append(rx);a.append(pic,body);return a}

let actBox;
function actDraw(){const box=actBox;if(!box?.isConnected||box.contains(document.activeElement)&&document.activeElement.tagName==="SELECT")return;
const note=t=>{const p=el("p",t);p.className="c";return p};
if(act.state!=="ok")return box.replaceChildren(note({load:"Chargement de l’activité…",refus:"Ce compte n’a pas encore accès au fil.",erreur:"Activité indisponible (connexion ?)."}[act.state]));
const set=el("details"),sum=el("summary","Mes réglages de partage");set.className="c partage";set.open=act.open.has("set");set.ontoggle=()=>set.open?act.open.add("set"):act.open.delete("set");set.append(sum);
for(const[k,t]of[["ratings","Mes notes et avis"],["seen","Ce que j’ai vu ou lu"],["wishlist","Ma wishlist"]]){const l=el("label"),c=el("input");l.className="calrow";c.type="checkbox";c.checked=!!act.share[k];c.onchange=()=>actToggle(k,c.checked);l.append(c,el("span",t));set.append(l)}
set.append(el("small","Seul ce que tu fais après avoir coché est partagé. Décocher retire du fil."));
{const l=el("label"),c=el("input");l.className="calrow";c.type="checkbox";c.checked=!!actBase()?.profil;c.disabled=!act.profiles;c.onchange=()=>actToggleProfil(c.checked);l.append(c,el("span","Mon profil : totaux et favoris"));set.append(l,el("small","Le profil inclut tout ton historique, même antérieur."))}
const bar=el("div");bar.className="fbar";const f=act.filtre;
for(const[key,name,opts]of[["qui","Tout le monde",Object.entries(act.members)],["type","Tous les types",[["rating","Notes et avis"],["seen","Vus et lus"],["wishlist","Wishlist"]]],["cat","Toutes les catégories",[["film","Films"],["serie","Séries"],["livre","Livres"],["album","Albums"]]]]){
const s=el("select");s.setAttribute("aria-label",name);for(const[v,t]of[["",name],...opts]){const o=el("option",t);o.value=v;s.append(o)}s.value=f[key];s.onchange=()=>{f[key]=s.value;pageOf.activite=0;s.blur();actDraw()};bar.append(s)}
const list=act.rows.filter(v=>(!f.qui||v.user_id===f.qui)&&(!f.type||v.kind===f.type)&&(!f.cat||v.category===f.cat));
const feed=list.length?paged("activite",list,10,part=>part.map(actCard)):el("p","Rien à afficher pour le moment.");feed.classList.add("feed");
box.replaceChildren(set,bar,feed)}

function activityView(){actBox=el("div");actBox.className="actbox";queueMicrotask(()=>{actDraw();actRefresh()});return actBox}
// Après chaque affichage (donc chaque changement), on met le partage à jour.
const actRender=render;render=function(){actRender();if(uid)actRefresh()};
