// Voyages (V1) : accueil, carte, programme, réservations, valise, budget.
// Tout est isolé ici pour ne pas entrer en conflit avec les noms des autres fichiers.
(()=>{
let tripId="",tripTab="carte";
const TRIP_TABS=[["programme","Programme"],["carte","Carte"],["resa","Réservations"],["check","CheckList"],["valise","Valise"],["budget","Budget"]];
const h=(tag,cls,...kids)=>{const e=el(tag);if(cls)e.className=cls;e.append(...kids.filter(v=>v!==null&&v!==undefined&&v!==false&&v!==""));return e};
const tripRows=(k,id=tripId)=>of(k).filter(x=>x.trip===id);
const tripAdd=(k,o)=>add_({k,list:"Voyage",trip:tripId,...o});
const euro=n=>(+n||0).toLocaleString("fr-FR",{minimumFractionDigits:Number.isInteger(+n||0)?0:2,maximumFractionDigits:2})+" €";
const when=d=>d?frd(d,{day:"numeric",month:"short",year:"numeric"}):"";
const card=(title,...kids)=>h("div","vcard",h("h2","",title),...kids);
// « + Ajouter » ne montre le formulaire qu'au clic, comme sur la maquette.
const addBox=(label,form,cls="")=>{const b=btn(label,()=>{b.hidden=true;form.hidden=false;form.querySelector("input,select")?.focus()});if(cls)b.className=cls;form.hidden=true;return h("div","vadd",b,form)};
const line=(left,right,...rest)=>h("div","vline",h("span","g",...left),right?h("b","",right):null,...rest);
const link=(text,url)=>{const a=h("a","tlink",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a};
// fields : [nom, libellé, type, obligatoire] ; un type tableau donne une liste déroulante.
function tripForm(fields,label,done){const f=h("form","tform"),inputs={};for(const[n,t,type="text",req]of fields){let i;if(Array.isArray(type)){i=el("select");for(const v of type){const o=el("option",v);o.value=v;i.append(o)}}else{i=el("input");i.type=type;i.placeholder=t;if(type==="number"){i.min=0;i.step="0.01"}}i.required=!!req;i.setAttribute("aria-label",t);inputs[n]=i;f.append(type==="date"||type==="time"?h("label","fl",t,i):i)}
const ok=el("button",label);ok.type="submit";ok.className="p";f.append(ok);f.onsubmit=e=>{e.preventDefault();done(Object.fromEntries(Object.entries(inputs).map(([n,i])=>[n,i.value.trim()])))};return f}
const removeBtn=(x,then)=>{const b=btn("✕",()=>{then?.();change(x,{del:true})});b.className="x";b.setAttribute("aria-label","Retirer "+x.title);return b};

function editBtn(x,fields,save){const b=btn("",()=>{const dlg=el("dialog"),box=h("div","box",h("h2","","Modifier"));dlg.className="pop";
const form=tripForm(fields,"Enregistrer",v=>{if(v.endDate&&v.date&&v.endDate<v.date)return tell("La fin est avant le début.");dlg.close();(save||(v=>change(x,v)))(v)});
fields.forEach(([n],i)=>form.elements[i].value=x[n]||"");box.append(form,btn("Annuler",()=>dlg.close()));dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()});
b.className="x";b.setAttribute("aria-label","Modifier "+x.title);b.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 2zM14.5 5.5l3 3"/></svg>';return b}

// Carte : Leaflet (copié dans vendor/), tuiles OpenStreetMap, lieux Overpass, adresses Nominatim. Aucune clé.
let leafletLoad;const loadLeaflet=()=>leafletLoad||=new Promise((ok,ko)=>{const css=el("link");css.rel="stylesheet";css.href="vendor/leaflet/leaflet.css";const js=el("script");js.src="vendor/leaflet/leaflet.js";js.onload=ok;js.onerror=()=>{leafletLoad=null;js.remove();ko(Error("reseau"))};document.head.append(css,js)});
// Nominatim demande au plus une requête par seconde.
let nextGeo=0;async function geocode(q){const wait=Math.max(0,nextGeo-Date.now());nextGeo=Date.now()+wait+1100;await new Promise(ok=>setTimeout(ok,wait));
const l=(await getJson("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=fr&q="+encodeURIComponent(q)))[0];return l?{lat:+l.lat,lon:+l.lon}:null}
// Loupe dépliante, la même que pour les films.
function loupeBar(name,submit){const box=h("form","finder"),lineBox=h("div","findline"),input=el("input");input.type="search";input.placeholder=name;input.setAttribute("aria-label",name);input.tabIndex=-1;
const loupe=btn("",()=>{const open=box.classList.contains("open");if(open&&input.value.trim())return submit(input.value.trim());box.classList.toggle("open",!open);loupe.setAttribute("aria-expanded",String(!open));input.tabIndex=open?-1:0;if(!open)input.focus()});
loupe.type="button";loupe.className="loupe";loupe.setAttribute("aria-label",name);loupe.setAttribute("aria-expanded","false");
loupe.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l5.5 5.5"/></svg>';
box.onsubmit=e=>{e.preventDefault();if(input.value.trim())submit(input.value.trim())};box.onkeydown=e=>{if(e.key==="Escape"){input.value="";box.classList.remove("open");loupe.focus()}};lineBox.append(input,loupe);box.append(lineBox);return box}

/* ---------- Envies de voyages ---------- */
const WISH=[["title","Destination","text",true],["note","Idée, saison, budget…"]];
// « Planifier » demande les dates, crée le voyage et retire l'envie.
function planWish(w){const dlg=el("dialog"),box=h("div","box",h("h2","","Partir à "+w.title));dlg.className="pop";
const form=tripForm([["start","Départ","date",true],["end","Retour","date",true]],"Créer le voyage",async v=>{if(v.end<v.start)return tell("Le retour est avant le départ.");dlg.close();
let pos=null;try{pos=await geocode(w.title)}catch{}w.del=true;w.u=Date.now();tripAdd("trip",{title:w.title,...v,trip:"",...pos})});
box.append(form,btn("Annuler",()=>dlg.close()));dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
function wishCard(){const rows=of("twish").map(w=>{const plan=btn("Planifier",()=>planWish(w));plan.className="p";
return h("div","vwish",h("strong","",w.title),w.note?h("span","",w.note):null,h("div","vwishacts",plan,editBtn(w,WISH),removeBtn(w)))});
const box=card("Envies de voyages",rows.length?h("div","trips",...rows):h("p","","Note ici les endroits qui te font rêver, avant d’avoir des dates."),addBox("+ Ajouter une envie",tripForm(WISH,"Ajouter",v=>tripAdd("twish",{...v,trip:""})),"p"));box.classList.add("vwishes");return box}

function tripsHome(){const t=day(0),all=of("trip").sort((a,b)=>(a.start||"").localeCompare(b.start||""));
const next=all.filter(x=>x.end>=t),past=all.filter(x=>x.end<t).reverse();
const days=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5),plural=(n,w)=>n+" "+w+(n>1?"s":"");
const open=(x,cls,...kids)=>{const b=btn("",()=>{tripId=x.id;tripTab="carte";render()});b.className=cls;b.append(...kids.filter(Boolean));return b};
const hex=x=>{const n=days(t,x.start);return h("span","vhex",h("b","",n>0?String(n):"J"+(1-n)),h("small","",n>0?(n>1?"jours":"jour"):"en cours"))};
const info=x=>h("span","vinfo",h("strong","",x.title),h("span","",when(x.start)+" au "+when(x.end)),h("span","",plural(days(x.start,x.end)+1,"jour")+" sur place"));
const hero=x=>{const l=checkList(x),tasks=l?data.items.filter(i=>!i.k&&!i.del&&!i.parent&&i.list===l.title):[],bee=document.querySelector("img.logo")?.cloneNode();if(bee){bee.className="vbee";bee.alt=""}
const facts=[plural(tripRows("tresa",x.id).length,"réservation"),plural(tripRows("tplace",x.id).length,"envie"),tasks.length?tasks.filter(i=>i.done).length+" sur "+plural(tasks.length,"tâche"):null];
return open(x,"vhero",info(x),hex(x),h("span","vfacts",...facts.filter(Boolean).map(f=>h("span","",f))),bee)};
const form=tripForm([["title","Destination","text",true],["start","Départ","date",true],["end","Retour","date",true]],"Créer",async v=>{
if(v.end<v.start)return tell("Le retour est avant le départ.");let pos=null;try{pos=await geocode(v.title)}catch{}
tripAdd("trip",{...v,trip:"",...pos})});
let create,ghosts=null;
if(next.length){create=card("Où part-on ensuite ?",addBox("+ Nouveau voyage",form,"p"));create.classList.add("vnew")}
else{// Aucun voyage prévu : un modèle de la carte du prochain départ, à remplir sur place.
create=h("div","vblank",h("div","vblankhead",h("div","",h("h2","","Ta prochaine destination"),h("p","","Remplis la carte pour lancer le voyage.")),h("span","vhex",h("b","","?"),h("small","","jours"))),form);
ghosts=h("div","trips",...[["Programme","Jour par jour, avec la météo"],["Réservations","Transports, hébergement et billets"],["CheckList et valise","Rien d’oublié avant de partir"]].map(([a,b])=>h("div","vghost",h("strong","",a),h("span","",b),h("i",""),h("i",""))))}
return[h("div","voyage",next.length?hero(next[0]):null,
next.length>1?h("div","trips",...next.slice(1).map(x=>open(x,"trip",hex(x),info(x)))):null,
create,
ghosts,
wishCard(),
past.length?card("Souvenirs",h("div","trips",...past.map(x=>open(x,"trip past",info(x))))):null)]}

/* ---------- Carte (OpenStreetMap) ---------- */
const PLACES={"Cafés":'"amenity"="cafe"',"Bars":'"amenity"~"^(bar|pub)$"',"Restaurants":'"amenity"="restaurant"',"Musées":'"tourism"="museum"',"Parcs":'"leisure"="park"'};
const maps={};
function openWith(p){const dlg=el("dialog"),at=p.lat+","+p.lon,name=encodeURIComponent(p.title);dlg.className="pop";
const box=h("div","box",h("h2","","Ouvrir « "+p.title+" » avec"),link("Plans","https://maps.apple.com/?ll="+at+"&q="+name),link("Google Maps","https://www.google.com/maps/search/?api=1&query="+name+"%20"+at),link("Waze","https://waze.com/ul?ll="+at+"&navigate=yes"),btn("Fermer",()=>dlg.close()));
box.querySelectorAll("a").forEach(a=>a.onclick=()=>dlg.close());dlg.append(box);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()}
const openBtn=p=>{const b=btn("Ouvrir",()=>openWith(p));b.setAttribute("aria-label","Ouvrir "+p.title);return b};
function savePlace(p){if(tripRows("tplace").some(x=>x.title===p.title&&Math.abs(x.lat-p.lat)<.001&&Math.abs(x.lon-p.lon)<.001))return say("Déjà dans tes envies.");tripAdd("tplace",p)}
// Mes points : lieux créés à la main, avec emoji et note.
const MINE="Mes points",EMOJIS=["📍","⭐","❤️","🍜","☕","🍷","📸","🛍️","🏨","🌳","🎵","🐝"];
const firstEmoji=v=>v?[...new Intl.Segmenter().segment(v)][0].segment:"📍";
function pointForm(old,done){const dlg=el("dialog"),picks=h("div","epicks"),emo=field("Emoji","text",old?.emoji||"📍"),name=field("Nom du point","text",old?.title||""),note=field("Note (facultatif)","text",old?.note||"");
dlg.className="pop";name.required=true;name.maxLength=80;note.maxLength=300;
const mark=()=>picks.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===emo.value));
for(const e of EMOJIS)picks.append(btn(e,()=>{emo.value=e;mark()}));emo.oninput=mark;mark();
const ok=el("button",old?"Enregistrer":"Ajouter");ok.type="submit";ok.className="p";
const form=h("form","box",h("h2","",old?"Modifier mon point":"Nouveau point"),name,picks,h("label","fl","Ou un autre emoji",emo),note,ok,btn("Annuler",()=>dlg.close()));
form.onsubmit=e=>{e.preventDefault();const title=name.value.trim();if(!title)return;dlg.close();done({title,emoji:firstEmoji(emo.value.trim()),note:note.value.trim()})};
dlg.append(form);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();name.focus()}
// Le jour du programme et la tâche liée suivent le nouveau nom.
const editPoint=p=>pointForm(p,v=>{for(const x of tripRows("tplan").filter(x=>x.title===p.title))Object.assign(x,{title:v.title,u:Date.now()});change(p,v)});
function popup(m,p,saved){if(saved?.mine)return h("div","tpop",h("b","",saved.emoji+" "+saved.title),saved.note?h("span","",saved.note):null,
btn("Modifier",()=>{m.map.closePopup();editPoint(saved)}),btn("Supprimer ce point",()=>{m.map.closePopup();change(saved,{del:true})}),openBtn(saved));
return h("div","tpop",h("b","",p.title),p.kind?h("span","",p.kind):null,p.address?h("span","",p.address):null,p.hours?h("small","","Horaires : "+p.hours):null,p.site&&/^https?:\/\//i.test(p.site)?link("Site web",p.site):null,
saved?btn("Retirer de mes envies",()=>{m.map.closePopup();change(saved,{del:true})}):btn("Ajouter à mes envies",()=>{m.map.closePopup();savePlace(p)}),openBtn(p))}
const marker=(m,p,saved)=>L.marker([p.lat,p.lon],{title:p.title,icon:L.divIcon({className:saved?"vpin saved":"vpin",html:saved?h("span","",saved.mine?saved.emoji:"🐝"):"",iconSize:saved?[30,30]:[18,18]})}).addTo(m.map).bindPopup(()=>popup(m,p,saved));
function drawSaved(m,id){m.saved.forEach(k=>k.remove());m.saved=tripRows("tplace",id).filter(x=>x.lat&&(m.current!==MINE||x.mine)).map(x=>marker(m,x,x))}
const clearFound=m=>{m.found.forEach(k=>k.remove());m.found=[]};
function mapFor(trip){let m=maps[trip.id];if(m){if(m.map)setTimeout(()=>{m.map.invalidateSize();drawSaved(m,trip.id)});if(!m.failed)return m.box}
const box=h("div","tmap"),canvas=h("div","tcanvas"),chips=h("div","seg cseg"),status=h("p","tstatus");status.setAttribute("role","status");
m=maps[trip.id]={box,found:[],saved:[],current:null,run:0};
const mark=b=>chips.querySelectorAll("button").forEach(c=>c.className=c===b?"sel":"");
const search=async name=>{if(!m.map)return;const run=++m.run;clearFound(m);drawSaved(m,trip.id);
if(name===MINE){const mine=tripRows("tplace",trip.id).filter(x=>x.mine);status.textContent=mine.length?mine.length+(mine.length>1?" points":" point"):"Aucun point : touche « + Mon point ».";
if(mine.length)m.map.fitBounds(mine.map(x=>[x.lat,x.lon]),{maxZoom:16,padding:[30,30]});return}if(m.map.getZoom()<13){status.textContent="Zoome davantage pour chercher.";return}
const b=m.map.getBounds(),area=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()].join(",");status.textContent="Recherche…";
try{const r=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:new URLSearchParams({data:"[out:json][timeout:20];nwr["+PLACES[name]+"][name]("+area+");out center 60;"})});if(!r.ok)throw Error(r.status);
const{elements}=await r.json();if(run!==m.run||m.current!==name)return;
m.found=elements.map(e=>{const t=e.tags,c=e.center||e;return marker(m,{title:t.name,kind:name,lat:c.lat,lon:c.lon,address:[t["addr:housenumber"],t["addr:street"]].filter(Boolean).join(" "),hours:t.opening_hours||"",site:t.website||""})});
status.textContent=elements.length?elements.length+(elements.length>1?" lieux":" lieu"):"Aucun lieu ici."}catch(e){console.error(e);if(run===m.run)status.textContent="Recherche indisponible, réessaie dans un instant."}};
const all=btn("Tout",()=>{m.current=null;m.run++;clearFound(m);if(m.map)drawSaved(m,trip.id);status.textContent="";mark(all)});all.className="sel";chips.append(all);
for(const name of[...Object.keys(PLACES),MINE]){const b=btn(name,()=>{m.current=name;mark(b);search(name)});chips.append(b)}
const zone=btn("Chercher dans cette zone",()=>m.current?search(m.current):(status.textContent="Choisis d’abord une catégorie."));zone.className="vyellow";
const find=loupeBar("Aller à une adresse",async q=>{if(!m.map)return;try{const p=await geocode(q+", "+trip.title);if(p){m.map.setView([p.lat,p.lon],16);status.textContent=""}else status.textContent="Adresse introuvable."}catch{status.textContent="Recherche indisponible."}});
// Sur la carte, la barre d'adresse reste ouverte : la loupe lance la recherche.
find.classList.add("open");const field=find.querySelector("input"),go=find.querySelector(".loupe");field.tabIndex=0;go.removeAttribute("aria-expanded");go.onclick=()=>find.requestSubmit();
find.onkeydown=e=>{if(e.key==="Escape")field.value=""};
// Un toucher sur la carte ne crée un point qu'après « + Mon point ».
const addPoint=btn("+ Mon point",()=>{if(!m.map)return;m.adding=!m.adding;addPoint.setAttribute("aria-pressed",m.adding);status.textContent=m.adding?"Touche la carte à l’emplacement du point.":""});addPoint.setAttribute("aria-pressed","false");
const onMap=e=>{if(!m.adding)return;m.adding=false;addPoint.setAttribute("aria-pressed","false");status.textContent="";const{lat,lng}=e.latlng.wrap();
pointForm(null,v=>add_({k:"tplace",list:"Voyage",trip:trip.id,mine:true,kind:"Mon point",lat,lon:lng,...v}))};
box.append(chips,h("div","vsearch",find,addPoint,zone),canvas,status);
(async()=>{await loadLeaflet();let pos=trip.lat?{lat:trip.lat,lon:trip.lon}:null;if(!pos){pos=await geocode(trip.title).catch(()=>null);if(pos){trip.lat=pos.lat;trip.lon=pos.lon;trip.u=Date.now();sync()}}
m.map=L.map(canvas).setView(pos?[pos.lat,pos.lon]:[46.6,2.4],pos?14:5);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,referrerPolicy:"strict-origin-when-cross-origin",attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m.map);m.map.on("click",onMap);drawSaved(m,trip.id)})()
.catch(e=>{console.error(e);m.failed=true;status.textContent="Carte indisponible (connexion ?)."});return box}
const tripDays=t=>{const out=[],d=new Date(t.start+"T12:00"),end=new Date(t.end+"T12:00");while(d<=end&&out.length<60){out.push(d.toLocaleDateString("sv"));d.setDate(d.getDate()+1)}return out};
function daySelect(trip,p){const s=el("select");s.setAttribute("aria-label","Jour pour "+p.title);for(const[v,t]of[["","+ Jour"],...tripDays(trip).map((d,i)=>[d,"Jour "+(i+1)])]){const o=el("option",t);o.value=v;s.append(o)}
s.onchange=()=>{if(s.value)tripAdd("tplan",{title:p.title,date:s.value,time:""})};return s}
function tabCarte(trip){const places=tripRows("tplace"),planned=tripRows("tplan");
const rows=places.map(p=>{const on=planned.find(x=>x.title===p.title),n=on?tripDays(trip).indexOf(on.date)+1:0;
return h("div","vline",h("span","g",h("b","vname",(p.mine?p.emoji+" ":"")+p.title),h("small","",(p.kind||"Lieu")+" · "+(n?"Jour "+n:"à placer"))),removeBtn(p),h("div","vacts",daySelect(trip,p),p.mine?btn("Modifier",()=>editPoint(p)):null,openBtn(p)))});
const side=card("Mes envies 🐝",...(rows.length?rows:[h("p","","Touche un lieu sur la carte pour l’ajouter.")]));side.classList.add("vside");
return[h("div","vmaprow",mapFor(trip),side)]}

/* ---------- Météo (Open-Meteo, sans clé) ---------- */
const forecasts={};
const icon=c=>c===0?"☀️":c<3?"🌤️":c===3?"☁️":c<50?"🌫️":c<70?"🌧️":c<80?"❄️":c<85?"🌧️":c<95?"❄️":"⛈️";
const getJson=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.json()};
async function forecast(trip){let{lat,lon}=trip;if(!lat){const g=(await getJson("https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name="+encodeURIComponent(trip.title))).results?.[0];if(!g)throw Error("lieu");lat=g.latitude;lon=g.longitude}
return(await getJson("https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16")).daily}
async function weather(trip,sky,note){if(trip.end<day(0))return;if(trip.start>day(15)){note.textContent="La météo s’affichera environ 15 jours avant le départ.";return}
const id=trip.id+trip.title;try{let c=forecasts[id];if(!c||Date.now()-c.at>36e5)c=forecasts[id]={at:Date.now(),d:await forecast(trip)};const f=c.d;
f.time.forEach((d,i)=>{const max=f.temperature_2m_max[i],rain=f.precipitation_probability_max[i];if(sky[d]&&max!=null)sky[d].textContent=icon(f.weather_code[i])+" "+Math.round(f.temperature_2m_min[i])+"° / "+Math.round(max)+"°"+(rain==null?"":" · pluie "+rain+" %")});
note.replaceChildren(link("Météo : Open-Meteo.com","https://open-meteo.com/"))}catch{note.textContent="Météo indisponible pour le moment."}}

/* ---------- Checklist (les mêmes tâches que dans « Tâches ») ---------- */
const checkList=trip=>of("liste").find(l=>l.id===trip.check)||of("liste").find(l=>l.title==="Checklist — "+trip.title);
function addTasks(trip,titles){let l=checkList(trip);if(!l){l={id:crypto.randomUUID(),k:"liste",list:"Liste",title:"Checklist — "+trip.title,color:"#cfe5c8",done:false,del:false,u:Date.now()};data.items.push(l)}
if(trip.check!==l.id){trip.check=l.id;trip.u=Date.now()}
const have=new Set(data.items.filter(x=>!x.k&&!x.del&&x.list===l.title).map(x=>x.title));
for(const title of titles)if(!have.has(title))data.items.push({id:crypto.randomUUID(),title,list:l.title,date:"",done:false,del:false,u:Date.now()});render();sync()}
function tabCheck(trip){const l=checkList(trip),rows=l?data.items.filter(x=>!x.k&&!x.del&&!x.days&&!x.parent&&x.list===l.title).sort((a,b)=>a.done-b.done||(a.date||"9").localeCompare(b.date||"9")):[];
const item=x=>{const row=h("label","vcheck"+(x.done?" fait":"")),i=el("input");i.type="checkbox";i.checked=x.done;i.onchange=()=>finish(x,i.checked);
row.append(i,h("span","g",x.title,x.date?h("small","","Pour le "+when(x.date)):null),editBtn(x,[["title","Tâche","text",true],["date","Échéance","date"]]),removeBtn(x));return row};
return[card("CheckList",h("p","",l?"Aussi dans Tâches, liste « "+l.title+" ».":"Les tâches ajoutées ici apparaissent aussi dans Tâches."),...rows.map(item),
addBox("+ Ajouter",tripForm([["title","Tâche","text",true]],"Ajouter",v=>addTasks(trip,[v.title]))),
btn("Ajouter les essentiels",()=>addTasks(trip,["Vérifier la pièce d’identité","Enregistrement en ligne","Assurance voyage","Télécharger les billets","Arroser les plantes","Fermer l’eau et le gaz"])))]}

/* ---------- Programme ---------- */
const calTask=x=>x.cal&&data.items.find(i=>i.id===x.cal&&!i.del);
function toCalendar(x){const id=crypto.randomUUID();data.items.push({id,title:x.title,list:"Boîte de réception",date:x.date,time:x.time||"",done:false,del:false,u:Date.now()});change(x,{cal:id})}
const dropCal=x=>{const t=calTask(x);if(t){t.del=true;t.u=Date.now()}};
function tabProgramme(trip){const plan=tripRows("tplan"),todo=tripRows("tplace").filter(p=>!plan.some(x=>x.title===p.title));
const resa=tripRows("tresa"),sky={};
const days=tripDays(trip).map((d,n)=>{const rows=plan.filter(x=>x.date===d).sort((a,b)=>(a.time||"99").localeCompare(b.time||"99"));
const auto=[];for(const r of resa){const end=r.type==="Hébergement"?"Départ":typesOf(r.type)[0]==="Train"?"Arrivée":"Fin";
if(r.date===d)auto.push([r.time,r.title,r.type,r]);if(r.endDate===d&&r.endDate!==r.date)auto.push([r.endTime,r.title,end,r])}
const booked=auto.map(([time,title,tag,r])=>[time,h("div","vline vresa",h("span","g",title,h("small","",[tag,r.date===r.endDate&&r.endTime?"jusqu’à "+r.endTime:"",r.address,r.ref&&"n° "+r.ref].filter(Boolean).join(" · "))),h("b","",time||""),editBtn(r,resaFields(typesOf(r.type))),r.file?btn("Voir le billet",()=>openTicket(r)):null)]);
sky[d]=h("p","vsky");
const mine=rows.map(x=>{const on=!!calTask(x);return[x.time,h("div","vline",h("span","g",x.title),h("b","",x.time||""),editBtn(x,[["title","Activité","text",true],["date","Jour","date",true],["time","Heure","time"]],v=>{if(v.date<trip.start||v.date>trip.end)return tell("Ce jour est hors du voyage.");const t=calTask(x);if(t)Object.assign(t,v,{u:Date.now()});change(x,v)}),removeBtn(x,()=>dropCal(x)),h("div","vacts",btn(on?"✓ Au calendrier":"Au calendrier",()=>on?(dropCal(x),change(x,{cal:""})):toCalendar(x)),...docs(x)))]});
return card("Jour "+(n+1),h("small","",frd(d,{weekday:"long",day:"numeric",month:"long"})),sky[d],...[...booked,...mine].sort((a,b)=>(a[0]||"99").localeCompare(b[0]||"99")).map(e=>e[1]),
addBox("+ Ajouter",tripForm([["title","Activité","text",true],["time","Heure","time"]],"Ajouter",v=>tripAdd("tplan",{...v,date:d}))))});
const note=h("p","tstatus");weather(trip,sky,note);
return[note,h("div","tdays",...days),card("À placer",todo.length?h("div","tsearch",...todo.map(p=>h("span","vchip",h("b","",p.title),daySelect(trip,p)))):h("p","","Les lieux ajoutés depuis la carte apparaissent ici."))]}

/* ---------- Réservations ---------- */
const TYPES=["Train","Bus","Vol","Hébergement","Visite","Autre"];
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
function resaFields(types){const hot=types[0]==="Hébergement",move=types[0]==="Train";
return[["type","Type",types],["title",hot?"Logement":move?"Trajet":"Visite","text",true],["date",hot?"Arrivée":move?"Date de départ":"Date","date"],["time",hot?"Heure d’arrivée":"Heure","time"],
["endDate",hot?"Départ":move?"Date d’arrivée":"Date de fin","date"],["endTime",hot?"Heure de départ":move?"Heure d’arrivée":"Heure de fin","time"],
["address",move?"Gare, aéroport, arrêt":"Adresse"],["ref","N° de réservation"],["price","Prix (€)","number"],["url","Lien","url"]]}
const typesOf=t=>t==="Hébergement"||t==="Visite"?[t]:["Train","Bus","Vol","Autre"];
const endText=x=>x.endDate||x.endTime?(x.type==="Hébergement"?"Départ : ":typesOf(x.type)[0]==="Train"?"Arrivée : ":"Fin : ")+[x.endDate&&when(x.endDate),x.endTime].filter(Boolean).join(" à "):"";
const details=x=>[endText(x)?h("small","",endText(x)):null,x.address?h("small","",x.address):null,x.ref?h("small","","Réservation n° "+x.ref):null];
function tabResa(){const rows=tripRows("tresa").sort((a,b)=>((a.date||"")+(a.time||"")).localeCompare((b.date||"")+(b.time||"")));
const searches=[["SNCF Connect","https://www.sncf-connect.com/"],["Flixbus","https://www.flixbus.fr/"],["Skyscanner","https://www.skyscanner.fr/"],["Booking.com","https://www.booking.com/searchresults.fr.html?ss="+encodeURIComponent(of("trip").find(t=>t.id===tripId).title)]];
const item=x=>h("div","vline",h("span","g",x.title,h("small","",x.type+(x.date?" · "+when(x.date):"")),...details(x)),h("b","",[x.time,x.price&&euro(x.price)].filter(Boolean).join(" · ")),editBtn(x,resaFields(typesOf(x.type))),removeBtn(x),h("div","vacts",x.url&&/^https?:\/\//i.test(x.url)?link("Ouvrir la réservation",x.url):null,...docs(x)));
const box=(title,types,label)=>{const list=rows.filter(x=>types.includes(x.type));return card(title,...(list.length?list.map(item):[h("p","","Rien pour le moment.")]),addBox(label,tripForm(resaFields(types),"Ajouter",v=>tripAdd("tresa",v))))};
const prices=tripRows("tprice").sort((a,b)=>a.price-b.price);
return[h("div","vrow",box("Transports",["Train","Bus","Vol","Autre"],"+ Réservation"),box("Hébergement",["Hébergement"],"+ Hébergement"),box("Visites",["Visite"],"+ Visite")),
card("Prix relevés",h("div","tsearch",...searches.map(([n,u])=>link("Chercher sur "+n,u))),...prices.map(x=>line([x.title+" · relevé le "+frd(x.noted,{day:"numeric",month:"short"})],euro(x.price),editBtn(x,[["title","Transport","text",true],["price","Prix (€)","number",true],["url","Lien","url"]]),x.url&&/^https?:\/\//i.test(x.url)?link("Lien",x.url):null,removeBtn(x))),
addBox("+ Noter un prix",tripForm([["title","Transport (ex. Train du matin)","text",true],["price","Prix (€)","number",true],["url","Lien","url"]],"Noter",v=>tripAdd("tprice",{...v,noted:day(0)})),"p"))]}

/* ---------- Valise ---------- */
const PACK=["Vêtements","Toilette","Papiers et appareils"];
const MODELS={"Week-end":[["Sous-vêtements",0],["Pyjama",0],["Brosse à dents",1],["Pièce d’identité",2],["Chargeur",2]],"Plage":[["Maillot de bain",0],["Serviette",1],["Crème solaire",1],["Lunettes de soleil",0]],"Froid":[["Manteau",0],["Bonnet",0],["Gants",0],["Écharpe",0]]};
const packAdd=entries=>{const have=new Set(tripRows("tpack").map(x=>x.title.toLowerCase()));for(const[title,c]of entries)if(!have.has(title.toLowerCase()))data.items.push({id:crypto.randomUUID(),k:"tpack",list:"Voyage",trip:tripId,title,cat:PACK[c],done:false,del:false,u:Date.now()});render();sync()};
function toTasks(trip){const name="Valise — "+trip.title,rows=tripRows("tpack");if(!rows.length)return tell("La valise est vide.");
if(!of("liste").some(x=>x.title===name))data.items.push({id:crypto.randomUUID(),k:"liste",list:"Liste",title:name,color:"#fdf0b4",done:false,del:false,u:Date.now()});
const have=new Set(data.items.filter(x=>!x.k&&!x.del&&x.list===name).map(x=>x.title));let n=0;
for(const x of rows)if(!x.done&&!have.has(x.title)){data.items.push({id:crypto.randomUUID(),title:x.title,list:name,date:"",done:false,del:false,u:Date.now()});n++}
render();sync();tell(n?n+" article(s) ajouté(s) dans « "+name+" »":"La liste est déjà à jour.")}
function tabValise(trip){const rows=tripRows("tpack");
const make=btn("Créer la liste dans Mes tâches",()=>toTasks(trip));make.className="vyellow";
const column=(name,c)=>card(name,...rows.filter(x=>(PACK.includes(x.cat)?x.cat:PACK[0])===name).map(x=>{const l=h("label","vcheck"+(x.done?" fait":"")),i=el("input");i.type="checkbox";i.checked=x.done;i.onchange=()=>change(x,{done:i.checked});l.append(i,h("span","g",x.title),editBtn(x,[["title","Article","text",true]]),removeBtn(x));return l}),addBox("+ Ajouter",tripForm([["title","Article","text",true]],"Ajouter",v=>packAdd([[v.title,c]]))));
return[h("div","tbarline",h("div","tsearch",...Object.entries(MODELS).map(([n,l])=>btn(n,()=>packAdd(l)))),make),h("div","vrow",...PACK.map(column))]}

/* ---------- Budget ---------- */
const CATS_T=["Transport","Hébergement","Repas","Visites","Autre"];
function tabBudget(trip){const spent=tripRows("tbud"),booked=tripRows("tresa").filter(x=>x.price).map(x=>({cat:x.type==="Hébergement"?"Hébergement":x.type==="Visite"?"Visites":x.type==="Autre"?"Autre":"Transport",amount:x.price}));
const all=[...spent,...booked],sum=l=>l.reduce((s,x)=>s+(+x.amount||0),0),total=sum(all),plans=trip.plans||{},planned=Object.values(plans).reduce((s,v)=>s+(+v||0),0)||+trip.budget||0;
const main=card("Total",h("p","tbig",euro(total)),h("p","",planned?"dépensés sur "+euro(planned)+" prévus":"dépensés · aucun budget fixé"),addBox("+ Dépense",tripForm([["cat","Catégorie",CATS_T],["title","Libellé","text",true],["amount","Montant (€)","number",true]],"Ajouter",v=>tripAdd("tbud",v)),"p"),h("small","","Les prix des réservations sont comptés."));
const cats=card("Par catégorie",...CATS_T.map(c=>{const v=sum(all.filter(x=>x.cat===c)),max=+plans[c]||0,bar=h("div","tbar",h("i","")),i=el("input");i.type="number";i.min=0;i.value=plans[c]||"";i.placeholder="prévu";i.setAttribute("aria-label","Prévu pour "+c);i.onchange=()=>change(trip,{plans:{...plans,[c]:i.value}});
bar.firstChild.style.width=Math.min(100,max?v/max*100:0)+"%";if(max&&v>max)bar.classList.add("over");return h("div","vcat",h("div","vcathead",h("span","g",c),h("b","",euro(v)+" sur"),i,h("b","","€")),bar)}));
main.classList.add("vtotal");cats.classList.add("vcats");
return[h("div","vrow",main,cats),spent.length?card("Dépenses",...spent.map(x=>line([x.title+" · "+x.cat],euro(x.amount),editBtn(x,[["cat","Catégorie",CATS_T],["title","Libellé","text",true],["amount","Montant (€)","number",true]]),removeBtn(x)))):null].filter(Boolean)}

async function deleteTrip(trip){if(!await sure("Supprimer le voyage « "+trip.title+" » ?","Supprimer"))return;
const lists=[checkList(trip),of("liste").find(l=>l.title==="Valise — "+trip.title)].filter(Boolean);
if(lists.length&&await fenetre("Supprimer aussi dans Tâches : "+lists.map(l=>"« "+l.title+" »").join(" et ")+" ?",{ok:"Supprimer aussi",no:"Garder"})){
const names=lists.map(l=>l.title),ids=new Set(data.items.filter(x=>!x.k&&names.includes(x.list)).map(x=>x.id));
for(const x of[...lists,...data.items.filter(x=>ids.has(x.id)||ids.has(x.parent))]){x.del=true;x.u=Date.now()}}
tripId="";change(trip,{del:true})}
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
const tools=h("div","vtools",btn("‹ Mes voyages",()=>{tripId="";render()}),btn("Modifier",()=>editTrip(trip)),btn("Supprimer",async()=>{deleteTrip(trip)}));
const head=h("div","vhead",h("div","",h("h2","",trip.title),h("em","",when(trip.start)+" au "+when(trip.end)),tools),seg);
setTimeout(keepTickets);
return[h("div","voyage",head,...({carte:tabCarte,programme:tabProgramme,resa:tabResa,check:tabCheck,valise:tabValise,budget:tabBudget})[tripTab](trip))]}

// Branchement dans le dashboard : page, onglet, titre.
pages.trips=trips;TABS.trips=titles.trips="Voyages";
{const b=btn("Voyages",()=>{view="trips";tripId="";render()});b.dataset.v="trips";more.append(b)}
{const base=signature;signature=()=>base()+tripId+tripTab}
{const base=render;render=function(){base();document.body.classList.toggle("intrip",view==="trips"&&!!tripId);if(view==="trips"){$("add").hidden=true}}}
})();
