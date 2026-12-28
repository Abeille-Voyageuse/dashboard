// Voyages (V1) : accueil, carte, programme, réservations, valise, budget.
// Tout est isolé ici pour ne pas entrer en conflit avec les noms des autres fichiers.
(()=>{
let tripId="",tripTab="carte";
const TRIP_TABS=[["carte","Carte"],["programme","Programme"],["resa","Réservations"],["valise","Valise"],["budget","Budget"]];
const h=(tag,cls,...kids)=>{const e=el(tag);if(cls)e.className=cls;e.append(...kids.filter(v=>v!==null&&v!==undefined&&v!==false&&v!==""));return e};
const tripRows=(k,id=tripId)=>of(k).filter(x=>x.trip===id);
const tripAdd=(k,o)=>add_({k,list:"Voyage",trip:tripId,...o});
const euro=n=>(+n||0).toLocaleString("fr-FR",{maximumFractionDigits:2})+" €";
const when=d=>d?frd(d,{day:"numeric",month:"short",year:"numeric"}):"";
const card=(title,...kids)=>h("div","c",h("h2","",title),...kids);
const link=(text,url)=>{const a=h("a","tlink",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a};
// fields : [nom, libellé, type, obligatoire] ; un type tableau donne une liste déroulante.
function tripForm(fields,label,done){const f=h("form","tform"),inputs={};for(const[n,t,type="text",req]of fields){let i;if(Array.isArray(type)){i=el("select");for(const v of type){const o=el("option",v);o.value=v;i.append(o)}}else{i=el("input");i.type=type;i.placeholder=t;if(type==="number"){i.min=0;i.step="0.01"}}i.required=!!req;i.setAttribute("aria-label",t);inputs[n]=i;f.append(type==="date"||type==="time"?h("label","fl",t,i):i)}
const ok=el("button",label);ok.type="submit";ok.className="p";f.append(ok);f.onsubmit=e=>{e.preventDefault();done(Object.fromEntries(Object.entries(inputs).map(([n,i])=>[n,i.value.trim()])))};return f}
const removeBtn=(x,then)=>{const b=btn("✕",()=>{then?.();change(x,{del:true})});b.className="x";b.setAttribute("aria-label","Retirer "+x.title);return b};

async function geocode(q){const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=fr&q="+encodeURIComponent(q));const[p]=await r.json();return p?{lat:+p.lat,lon:+p.lon}:null}

function tripsHome(){const t=day(0),all=of("trip").sort((a,b)=>(a.start||"").localeCompare(b.start||""));
const tile=x=>{const b=btn("",()=>{tripId=x.id;tripTab="carte";render()});b.className="trip";const n=Math.round((new Date(x.start+"T12:00")-new Date(t+"T12:00"))/864e5);
b.append(h("b","",x.title),h("span","",when(x.start)+" au "+when(x.end)),h("em","",x.end<t?"Souvenir":n>0?"Dans "+n+(n>1?" jours":" jour"):"En cours"));return b};
const group=(title,list,empty)=>card(title,list.length?h("div","trips",...list.map(tile)):h("p","",empty));
return[group("À venir",all.filter(x=>x.end>=t),"Aucun voyage prévu."),group("Passés",all.filter(x=>x.end<t).reverse(),"Aucun voyage passé."),
card("Nouveau voyage",tripForm([["title","Destination","text",true],["start","Départ","date",true],["end","Retour","date",true]],"Créer",async v=>{
if(v.end<v.start)return tell("Le retour est avant le départ.");let pos=null;try{pos=await geocode(v.title)}catch{}
tripAdd("trip",{...v,trip:"",...pos})}))]}

/* ---------- Carte ---------- */
const PLACES={"Cafés":'["amenity"="cafe"]',"Restaurants":'["amenity"="restaurant"]',"Boulangeries":'["shop"="bakery"]',"Musées":'["tourism"="museum"]',"Parcs":'["leisure"="park"]'};
let leaflet;const loadLeaflet=()=>leaflet||=new Promise((ok,ko)=>{const c=el("link"),s=el("script");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=ok;s.onerror=()=>{leaflet=null;ko()};document.head.append(c,s)});
const maps={};
const gmaps=p=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.title+" "+p.lat+","+p.lon);
function savePlace(p){if(tripRows("tplace").some(x=>x.lat===p.lat&&x.lon===p.lon))return say("Déjà dans tes envies.");tripAdd("tplace",p)}
function popupFor(p,saved){const box=h("div","tpop",h("b","",p.title),p.kind?h("span","",p.kind):null,p.address?h("span","",p.address):null,p.hours?h("span","","Horaires : "+p.hours):null);
box.append(saved?btn("Retirer de mes envies",()=>change(saved,{del:true})):btn("Ajouter à mes envies",()=>savePlace(p)),link("Voir sur Google Maps",gmaps(p)));return box}
function drawSaved(m,id){m.saved.clearLayers();for(const x of tripRows("tplace",id))L.marker([x.lat,x.lon],{title:x.title,icon:L.divIcon({className:"tbee",html:"🐝",iconSize:[36,36]})}).bindPopup(()=>popupFor(x,x)).addTo(m.saved)}
function mapFor(trip){let m=maps[trip.id];if(m){setTimeout(()=>{m.map?.invalidateSize();if(m.map)drawSaved(m,trip.id)});return m.box}
const box=h("div","tmap"),canvas=h("div","tcanvas"),chips=h("div","tchips"),status=h("p","tstatus"),search=el("input"),find=h("form","tfind",search);
m=maps[trip.id]={box};search.type="search";search.placeholder="Aller à une adresse ou un quartier";search.setAttribute("aria-label",search.placeholder);status.setAttribute("role","status");
find.onsubmit=async e=>{e.preventDefault();try{const p=await geocode(search.value+", "+trip.title);p?m.map.setView([p.lat,p.lon],15):status.textContent="Adresse introuvable."}catch{status.textContent="Recherche indisponible."}};
for(const[name,filter]of Object.entries(PLACES)){const b=btn(name,async()=>{if(!m.map)return;if(m.map.getZoom()<13){status.textContent="Zoome sur un quartier, puis réessaie.";return}
chips.querySelectorAll("button").forEach(c=>c.classList.toggle("sel",c===b));status.textContent="Recherche…";const a=m.map.getBounds();
try{const q=`[out:json][timeout:20];nwr${filter}["name"](${a.getSouth()},${a.getWest()},${a.getNorth()},${a.getEast()});out center 60;`;
const r=await fetch("https://overpass-api.de/api/interpreter?data="+encodeURIComponent(q));if(!r.ok)throw 0;const found=(await r.json()).elements;m.found.clearLayers();
for(const e of found){const g=e.tags,p={title:g.name,kind:name,lat:e.lat??e.center.lat,lon:e.lon??e.center.lon,address:[g["addr:housenumber"],g["addr:street"]].filter(Boolean).join(" "),hours:g.opening_hours||""};
L.circleMarker([p.lat,p.lon],{radius:9,color:"#1f4d3a",weight:2,fillColor:"#f7c531",fillOpacity:1}).bindPopup(()=>popupFor(p)).addTo(m.found)}
status.textContent=found.length?found.length+(found.length>1?" lieux":" lieu"):"Aucun lieu ici."}catch{status.textContent="Serveur de recherche occupé, réessaie dans un moment."}});chips.append(b)}
box.append(find,h("div","twrap",canvas,chips),status);
loadLeaflet().then(()=>{m.map=L.map(canvas,{zoomControl:false}).setView(trip.lat?[trip.lat,trip.lon]:[46.6,2.4],trip.lat?14:5);L.control.zoom({position:"bottomright"}).addTo(m.map);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© contributeurs OpenStreetMap"}).addTo(m.map);
m.found=L.layerGroup().addTo(m.map);m.saved=L.layerGroup().addTo(m.map);drawSaved(m,trip.id);setTimeout(()=>m.map.invalidateSize(),200)}).catch(()=>{status.textContent="Carte indisponible (connexion ?)."});return box}
const tripDays=t=>{const out=[],d=new Date(t.start+"T12:00"),end=new Date(t.end+"T12:00");while(d<=end&&out.length<60){out.push(d.toLocaleDateString("sv"));d.setDate(d.getDate()+1)}return out};
function tabCarte(trip){const places=tripRows("tplace"),days=tripDays(trip);
const rows=places.map(p=>{const s=el("select");s.setAttribute("aria-label","Jour pour "+p.title);for(const[v,t]of[["","Placer un jour…"],...days.map((d,i)=>[d,"Jour "+(i+1)])]){const o=el("option",t);o.value=v;s.append(o)}
s.onchange=()=>{if(s.value)tripAdd("tplan",{title:p.title,date:s.value,time:""})};return h("div","trow",h("span","g",p.title),s,link("Maps",gmaps(p)),removeBtn(p))});
return[mapFor(trip),card("Mes envies",...(rows.length?rows:[h("p","","Touche un lieu sur la carte pour l’ajouter.")]))]}

/* ---------- Programme ---------- */
const calTask=x=>x.cal&&data.items.find(i=>i.id===x.cal&&!i.del);
function toCalendar(x){const id=crypto.randomUUID();data.items.push({id,title:x.title,list:"Boîte de réception",date:x.date,time:x.time||"",done:false,del:false,u:Date.now()});change(x,{cal:id})}
const dropCal=x=>{const t=calTask(x);if(t){t.del=true;t.u=Date.now()}};
function tabProgramme(trip){return[h("div","tdays",...tripDays(trip).map((d,n)=>{const rows=tripRows("tplan").filter(x=>x.date===d).sort((a,b)=>(a.time||"99").localeCompare(b.time||"99"));
return card("Jour "+(n+1),h("small","",frd(d,{weekday:"long",day:"numeric",month:"long"})),...rows.map(x=>{const on=!!calTask(x);return h("div","trow",h("b","",x.time||""),h("span","g",x.title),btn(on?"✓ Au calendrier":"Au calendrier",()=>on?(dropCal(x),change(x,{cal:""})):toCalendar(x)),...docs(x),removeBtn(x,()=>dropCal(x)))}),
tripForm([["title","Activité","text",true],["time","Heure","time"]],"Ajouter",v=>tripAdd("tplan",{...v,date:d})))}))]}

/* ---------- Réservations ---------- */
const TYPES=["Train","Bus","Vol","Hébergement","Autre"];
// Copie chiffrée des billets sur l'appareil, pour les lire sans réseau.
const vault=(mode,fn)=>new Promise((ok,ko)=>{const o=indexedDB.open("abeille-billets",1);o.onupgradeneeded=()=>o.result.createObjectStore("f");o.onerror=()=>ko(o.error);
o.onsuccess=()=>{const t=o.result.transaction("f",mode),r=fn(t.objectStore("f"));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=()=>ko(t.error)}});
const localFiles=new Set();
async function ticketBytes(path){let raw=await vault("readonly",s=>s.get(path)).catch(()=>null);if(!raw){const{data:f,error}=await sb.storage.from("concert-photos").download(path);if(error)throw error;raw=new Uint8Array(await f.arrayBuffer());await vault("readwrite",s=>s.put(raw,path)).catch(()=>{return})}else localFiles.add(path);return raw}
let fetching=false;
async function keepTickets(){if(fetching)return;fetching=true;let news=false;const live=new Set(of("trip").filter(t=>t.end>=day(0)).map(t=>t.id));
for(const x of[...of("tresa"),...of("tplan")])if(x.file&&live.has(x.trip)&&!localFiles.has(x.file)){try{await ticketBytes(x.file);localFiles.add(x.file);news=true}catch{}}
fetching=false;if(news&&view==="trips"){shownView="";render()}}
addEventListener("online",keepTickets);
async function sendTicket(file){if(file.size>2.9e6)throw Error("Fichier trop lourd (2,9 Mo maximum).");
const iv=crypto.getRandomValues(new Uint8Array(12)),secret=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,await file.arrayBuffer()),path=uid+"/"+crypto.randomUUID();
const{error}=await sb.storage.from("concert-photos").upload(path,new Blob([iv,secret]),{contentType:"application/octet-stream"});if(error)throw Error("Envoi impossible.");await vault("readwrite",s=>s.put(new Uint8Array([...iv,...new Uint8Array(secret)]),path)).then(()=>localFiles.add(path),()=>{});return path}
async function openTicket(x){try{const raw=await ticketBytes(x.file);
const url=URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},key,raw.slice(12))],{type:x.mime}));
const dlg=el("dialog"),box=h("div","box",h("h2","",x.title));dlg.className="pop";if(x.mime.startsWith("image/")){const i=el("img");i.src=url;i.alt="Billet";i.style.maxWidth="100%";box.append(i)}
const a=link(x.mime.startsWith("image/")?"Ouvrir en grand":"Ouvrir le PDF",url);box.append(a,btn("Fermer",()=>dlg.close()));dlg.append(box);dlg.onclose=()=>{dlg.remove();URL.revokeObjectURL(url)};document.body.append(dlg);dlg.showModal()}catch{tell("Billet indisponible : ouvre-le une fois avec du réseau.")}}
const docs=x=>[x.file?btn("Voir le billet",()=>openTicket(x)):null,x.file&&localFiles.has(x.file)?h("small","","✓ hors connexion"):null,ticketInput(x)];
function ticketInput(x){const i=el("input"),b=btn(x.file?"Remplacer":"Joindre image ou PDF",()=>i.click());i.type="file";i.accept="image/*,application/pdf";i.hidden=true;
i.onchange=async()=>{const file=i.files[0];if(!file)return;if(!/^image\/|^application\/pdf$/.test(file.type))return tell("Choisis une image ou un PDF.");b.disabled=true;b.textContent="Envoi…";
try{const path=await sendTicket(file);change(x,{file:path,mime:file.type})}catch(e){tell(e.message);b.disabled=false;b.textContent="Réessayer"}};return h("span","",b,i)}
function tabResa(){const rows=tripRows("tresa").sort((a,b)=>((a.date||"")+(a.time||"")).localeCompare((b.date||"")+(b.time||"")));
const searches=[["SNCF Connect","https://www.sncf-connect.com/"],["Flixbus","https://www.flixbus.fr/"],["Skyscanner","https://www.skyscanner.fr/"],["Booking.com","https://www.booking.com/searchresults.fr.html?ss="+encodeURIComponent(of("trip").find(t=>t.id===tripId).title)]];
return[card("Rechercher",h("div","tsearch",...searches.map(([n,u])=>link(n,u)))),
card("Mes billets et réservations",...(rows.length?rows.map(x=>h("div","trow",h("span","g",h("b","",x.type+" · "+x.title),h("small",""," "+[when(x.date),x.time,x.price&&euro(x.price)].filter(Boolean).join(" · "))),x.url&&/^https?:\/\//i.test(x.url)?link("Lien",x.url):null,...docs(x),removeBtn(x))):[h("p","","Aucune réservation.")])),
card("Ajouter",tripForm([["type","Type",TYPES],["title","Trajet ou hébergement","text",true],["date","Date","date"],["time","Heure","time"],["price","Prix (€)","number"],["url","Lien","url"]],"Ajouter",v=>tripAdd("tresa",v)))]}

/* ---------- Valise ---------- */
const MODELS={"Week-end":["Sous-vêtements","Pyjama","Brosse à dents","Chargeur"],"Plage":["Maillot de bain","Serviette","Crème solaire","Lunettes de soleil"],"Froid":["Manteau","Bonnet","Gants","Écharpe"]};
const packAdd=titles=>{const have=new Set(tripRows("tpack").map(x=>x.title.toLowerCase()));for(const title of titles)if(!have.has(title.toLowerCase()))data.items.push({id:crypto.randomUUID(),k:"tpack",list:"Voyage",trip:tripId,title,done:false,del:false,u:Date.now()});render();sync()};
function toTasks(trip){const name="Valise — "+trip.title,rows=tripRows("tpack");if(!rows.length)return tell("La valise est vide.");
if(!of("liste").some(x=>x.title===name))data.items.push({id:crypto.randomUUID(),k:"liste",list:"Liste",title:name,color:"#fdf0b4",done:false,del:false,u:Date.now()});
const have=new Set(data.items.filter(x=>!x.k&&!x.del&&x.list===name).map(x=>x.title));let n=0;
for(const x of rows)if(!x.done&&!have.has(x.title)){data.items.push({id:crypto.randomUUID(),title:x.title,list:name,date:"",done:false,del:false,u:Date.now()});n++}
render();sync();tell(n?n+" article(s) ajouté(s) dans « "+name+" »":"La liste est déjà à jour.")}
function tabValise(trip){const rows=tripRows("tpack");
return[h("div","tsearch",...Object.entries(MODELS).map(([n,l])=>btn("+ "+n,()=>packAdd(l))),btn("Créer la liste dans Mes tâches",()=>toTasks(trip))),
card("Ma valise",...rows.map(x=>{const l=h("label","trow"+(x.done?" fait":"")),c=el("input");c.type="checkbox";c.checked=x.done;c.onchange=()=>change(x,{done:c.checked});l.append(c,h("span","g",x.title),removeBtn(x));return l}),tripForm([["title","Article","text",true]],"Ajouter",v=>packAdd([v.title])))]}

/* ---------- Budget ---------- */
const CATS_T=["Transport","Hébergement","Repas","Visites","Autre"];
function tabBudget(trip){const spent=tripRows("tbud"),booked=tripRows("tresa").filter(x=>x.price).map(x=>({cat:x.type==="Hébergement"?"Hébergement":x.type==="Autre"?"Autre":"Transport",amount:x.price}));
const all=[...spent,...booked],total=all.reduce((s,x)=>s+(+x.amount||0),0),budget=+trip.budget||0,input=el("input");input.type="number";input.min=0;input.value=trip.budget||"";input.placeholder="Budget prévu (€)";input.setAttribute("aria-label",input.placeholder);input.onchange=()=>change(trip,{budget:input.value});
return[card("Total",h("p","tbig",euro(total)),h("p","",budget?(total>budget?"Dépassement de "+euro(total-budget):"Reste "+euro(budget-total)):"Aucun budget fixé."),input,h("small","","Les prix des réservations sont déjà comptés.")),
card("Par catégorie",...CATS_T.map(c=>{const v=all.filter(x=>x.cat===c).reduce((s,x)=>s+(+x.amount||0),0),bar=h("div","tbar",h("i",""));bar.firstChild.style.width=(total?v/total*100:0)+"%";return h("div","",h("div","trow",h("span","g",c),h("b","",euro(v))),bar)})),
card("Dépenses",...spent.map(x=>h("div","trow",h("span","g",x.title+" · "+x.cat),h("b","",euro(x.amount)),removeBtn(x))),tripForm([["cat","Catégorie",CATS_T],["title","Libellé","text",true],["amount","Montant (€)","number",true]],"Ajouter",v=>tripAdd("tbud",v)))]}

function editTrip(trip){const dlg=el("dialog"),box=h("div","box",h("h2","","Modifier le voyage"));dlg.className="pop";
const form=tripForm([["title","Destination","text",true],["start","Départ","date",true],["end","Retour","date",true]],"Enregistrer",async v=>{
if(v.end<v.start)return tell("Le retour est avant le départ.");
const out=tripRows("tplan",trip.id).filter(x=>x.date<v.start||x.date>v.end).length;
if(out&&!await sure(out+" activité(s) hors des nouvelles dates ne seront plus affichées. Elles reviennent si tu remets ces dates.","Continuer"))return;
if(v.title!==trip.title){let pos=null;try{pos=await geocode(v.title)}catch{}Object.assign(v,pos||{lat:null,lon:null});maps[trip.id]?.map?.remove();delete maps[trip.id]}
dlg.close();change(trip,v)});
const[a,b,c]=form.querySelectorAll("input");a.value=trip.title;b.value=trip.start;c.value=trip.end;
box.append(form,btn("Annuler",()=>dlg.close()));dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
function trips(){const trip=of("trip").find(x=>x.id===tripId);if(!trip)return tripsHome();
const seg=h("div","seg cseg");for(const[k,t]of TRIP_TABS){const b=btn(t,()=>{tripTab=k;render()});b.className=tripTab===k?"sel":"";seg.append(b)}
const head=h("div","thead",btn("‹ Mes voyages",()=>{tripId="";render()}),h("div","g",h("h2","",trip.title),h("small","",when(trip.start)+" au "+when(trip.end))),btn("Modifier",()=>editTrip(trip)),btn("Supprimer",async()=>{if(await sure("Supprimer le voyage « "+trip.title+" » ?","Supprimer")){tripId="";change(trip,{del:true})}}));
setTimeout(keepTickets);
return[head,seg,...({carte:tabCarte,programme:tabProgramme,resa:tabResa,valise:tabValise,budget:tabBudget})[tripTab](trip)]}

// Branchement dans le dashboard : page, onglet, titre.
pages.trips=trips;TABS.trips=titles.trips="Voyages";
{const b=btn("Voyages",()=>{view="trips";tripId="";render()});b.dataset.v="trips";more.append(b)}
{const base=signature;signature=()=>base()+tripId+tripTab}
{const base=render;render=function(){base();if(view==="trips"){$("add").hidden=true;document.querySelectorAll('[data-v="trips"]').forEach(b=>{if(b.style.order==="-1")b.style.order=99})}}}
})();
