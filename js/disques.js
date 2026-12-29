// Culture : disques physiques (vinyles et CD), avec les données de Discogs.
// Ce qui est gardé : l’identifiant du pressage, le titre, l’artiste, le support, ta note et ton avis.
// La pochette et les détails Discogs ne sont jamais enregistrés : ils restent 6 heures au plus, sur l’appareil.
const DG_DUREE=6*36e5,DG_CLE="discogs-cache";
let dgCache={};try{dgCache=JSON.parse(sessionStorage.getItem(DG_CLE))||{}}catch{}
const dgFrais=id=>{const c=dgCache[id];if(c&&Date.now()-c.at<DG_DUREE)return c.d;delete dgCache[id]};
function dgGarder(d,at=Date.now()){dgCache[d.id]={at,d};for(const id in dgCache)dgFrais(id);try{sessionStorage.setItem(DG_CLE,JSON.stringify(dgCache))}catch{}}

async function dgAppel(body){const{data:d,error}=await sb.functions.invoke("discogs",{body});if(!error)return d;
const status=error.context?.status;let msg;try{msg=(await error.context.json()).error}catch{}
throw Object.assign(Error(msg||(status===404?"La fonction « discogs » n’est pas encore publiée dans Supabase.":"Recherche Discogs indisponible.")),{status})}

// Actualisation des fiches : une à la fois, espacées, et seulement pour les disques à l’écran.
const dgFile=new Map();let dgEnCours=false;
function dgFiche(id,node){return new Promise((ok,ko)=>{if(!dgFile.has(id))dgFile.set(id,[]);dgFile.get(id).push({node,ok,ko});if(!dgEnCours){dgEnCours=true;setTimeout(dgPompe,0)}})}
const dgAttendre=ms=>new Promise(r=>setTimeout(r,ms));
async function dgPompe(){while(dgFile.size){const[id,attente]=dgFile.entries().next().value;
if(!attente.some(a=>a.node.isConnected)){dgFile.delete(id);continue}
let d=dgFrais(id);
if(!d){try{d=await dgAppel({action:"release",id});dgGarder(d)}
catch(e){if(e.status===429){await dgAttendre(61000);continue}dgFile.delete(id);attente.forEach(a=>a.ko(e));continue}
await dgAttendre(1100)}
dgFile.delete(id);attente.forEach(a=>a.ok(d))}dgEnCours=false}

// Remplit un élément avec une fiche fraîche ; sans fiche fraîche, rien de Discogs n’est affiché.
function dgRemplir(node,id,draw){node.dataset.dg=id;node.fill=()=>{const d=dgFrais(id);draw(d);if(!d)dgFiche(id,node).then(draw,e=>draw(null,e))};node.fill()}
const dgActualiser=()=>document.querySelectorAll("[data-dg]").forEach(n=>{if(!dgFrais(+n.dataset.dg))n.fill()});
setInterval(dgActualiser,60000);document.addEventListener("visibilitychange",()=>!document.hidden&&dgActualiser());

// Mentions demandées par les conditions de l’API Discogs.
function dgSource(id){const a=el("a","Data provided by Discogs.");a.href="https://www.discogs.com/release/"+id;a.target="_blank";a.rel="noopener";a.className="dg-source";return a}
const dgMention=()=>{const s=el("small","This application uses Discogs’ API but is not affiliated with, sponsored or endorsed by Discogs. ‘Discogs’ is a trademark of Zink Media, LLC.");s.className="credit";return s};

function dgPochette(src,x,i=0){if(src){const img=coverImg(src);img.className="poster square";img.referrerPolicy="no-referrer";return img}
const p=el("span",x.title);p.className="poster square ph";p.style.background=tintsBook[i%5];return p}
const dgDetails=d=>[["Année",d.year],["Pays",d.country],["Label",d.label],["N° de catalogue",d.catno],["Format",d.format]].filter(v=>v[1]);
function dgListe(d){const dl=el("dl");dl.className="dg-infos";for(const[t,v]of dgDetails(d))dl.append(el("dt",t),el("dd",v));return dl}
const dgLigne=d=>[d.year,d.country,d.label,d.catno].filter(Boolean).join(" · ");

function dgDialogue(titre){const dlg=el("dialog"),box=el("div");dlg.className="pop";box.className="box";dlg.setAttribute("aria-label",titre);box.append(el("h2",titre));
dlg.onclose=()=>dlg.remove();dlg.append(box);document.body.append(dlg);return{dlg,box}}
const dgActions=(...b)=>{const a=el("div");a.className="acts";a.append(...b);return a};
const dgPrincipal=(t,f)=>{const b=btn(t,f);b.className="p";return b};
const dgActuel=x=>data.items.find(i=>i.id===x.id);
const dgChanger=(x,patch)=>{const now=dgActuel(x);if(now)change(now,patch)};

// Fiche d’un disque de tes listes : détails du pressage, note et avis.
function dgFicheDisque(x){const{dlg,box}=dgDialogue(x.title);if(x.by)box.append(el("p",x.by));
const zone=el("div");zone.className="dg-zone";box.append(zone);
if(x.dg)dgRemplir(zone,x.dg,(d,e)=>{zone.replaceChildren(...(d?[dgPochette(d.cover,x),dgListe(d)]:[el("p",e?e.message:"Chargement de la fiche Discogs…")]),dgSource(x.dg))});
else{const d={...x.own,format:x.media};zone.append(dgListe(d))}
const rate=rater(x);box.append(rate.box);
const fini=patch=>{dlg.close();dgChanger(x,patch)};
box.append(dgActions(btn("Annuler",()=>dlg.close()),btn("Retirer",()=>fini({del:true})),
btn(x.want?"Je l’ai !":"Vers mes envies",()=>fini({...rate.read(),want:!x.want})),dgPrincipal("Enregistrer",()=>fini(rate.read()))));
dlg.showModal();dlg.scrollTop=0}

// Vérification du pressage choisi avant de l’ajouter (ou de le relier à un disque saisi à la main).
function dgConfirmer(r,target,retour){const{dlg,box}=dgDialogue(r.title);if(r.artist)box.append(el("p",r.artist));
const note=el("p");note.setAttribute("role","status");box.append(dgPochette(r.cover,r),dgListe(r),dgSource(r.id),note);
const ajouter=want=>{if(of("disque").some(x=>x.dg===r.id&&x.id!==target?.id)){note.textContent="Ce pressage est déjà dans tes listes.";return}
dlg.close();const fiche={title:r.title,by:r.artist,media:r.media.join(" + "),dg:r.id};
if(target)dgChanger(target,{...fiche,own:null});else add_({k:"disque",list:"Disque",...fiche,want,rating:0,review:""})};
box.append(dgActions(btn("Retour",()=>{dlg.close();retour()}),...(target?[dgPrincipal("Relier ce pressage",()=>ajouter(target.want))]:
[btn("Ajouter aux envies",()=>ajouter(true)),dgPrincipal("Ajouter à ma collection",()=>ajouter(false))])));
dlg.showModal();dlg.scrollTop=0}

// Recherche par artiste, titre, numéro de catalogue ou code-barres.
function searchDisc(target,start={}){const{dlg,box}=dgDialogue(target?"Relier à Discogs":"Nouveau disque"),form=el("form"),list=el("div"),status=el("p"),source=el("small");
form.className="dg-form";list.className="results";status.setAttribute("role","status");
const champ=(t,v)=>{const i=field("","search",v||"");i.removeAttribute("placeholder");i.removeAttribute("aria-label");i.maxLength=100;const l=el("label",t);l.className="fl";l.append(i);return[l,i]};
const[la,artist]=champ("Artiste",start.artist),[lt,title]=champ("Titre",start.title),[lc,catno]=champ("N° de catalogue",start.catno),[lb,barcode]=champ("Code-barres",start.barcode);
barcode.inputMode="numeric";
const format=el("select");format.setAttribute("aria-label","Support");for(const[v,t]of[["","Vinyles et CD"],["Vinyle","Vinyles"],["CD","CD"]]){const o=el("option",t);o.value=v;format.append(o)}
const scan=scanIcon();scan.onclick=()=>{dlg.close();scanDisc(target)};const line=el("div");line.className="searchline";line.append(lb,scan);
const go=el("button","Chercher");go.className="p";form.append(la,lt,lc,line,format,go);
const plus=btn("Plus de pressages",()=>chercher(page+1));plus.hidden=true;let page=1,run=0,query;
const reprendre=()=>searchDisc(target,{artist:artist.value,title:title.value,catno:catno.value,barcode:barcode.value});
const ligne=r=>{const w=el("div"),b=btn("",()=>{dlg.close();dgConfirmer(r,target,reprendre)});b.className="result";
const t=el("span",r.title);t.append(el("br"),el("small",[r.artist,dgLigne(r),r.format].filter(Boolean).join(" · ")));
b.append(dgPochette(r.thumb,{title:""}),t);w.append(b,dgSource(r.id));return w};
async function chercher(p){const n=++run;if(p===1){query={action:"search",artist:artist.value.trim(),title:title.value.trim(),catno:catno.value.trim(),barcode:barcode.value.replace(/\D/g,""),format:format.value};list.replaceChildren()}
plus.hidden=true;if(!query.artist&&!query.title&&!query.catno&&!query.barcode){status.textContent="Remplis au moins un champ.";return}
status.textContent="Recherche…";
try{let res=await dgAppel({...query,page:p});
// Un code américain (12 chiffres) est parfois lu avec un zéro devant.
if(p===1&&!res.results.length&&/^0\d{12}$/.test(query.barcode)){query.barcode=query.barcode.slice(1);res=await dgAppel({...query,page:1})}
if(n!==run||!dlg.open)return;page=p;
const items=res.results.filter(r=>r.media.length);items.forEach(r=>dgGarder(r));list.append(...items.map(ligne));
plus.hidden=p>=res.pages;status.textContent=list.children.length?"":plus.hidden?"Aucun vinyle ni CD trouvé. Essaie avec moins de champs, ou saisis-le à la main.":"Aucun vinyle ni CD sur cette page."}
catch(e){if(n===run){status.textContent=e.message;if(p>1)plus.hidden=false}}}
form.onsubmit=e=>{e.preventDefault();chercher(1)};
const acts=dgActions(btn("Annuler",()=>dlg.close()));if(!target)acts.append(btn("Saisir à la main",()=>{dlg.close();addDisc()}));
box.append(form,status,list,plus,acts,dgMention());dlg.showModal();if(start.barcode||start.title||start.artist||start.catno)chercher(1)}

const dgCodeValide=c=>/^\d{12,13}$/.test(c)&&[...c.padStart(14,"0")].reduce((s,d,i)=>s+d*(i%2?1:3),0)%10===0;
const scanDisc=target=>scanCode({title:"Scanner un disque",manual:"Taper le code",hint:"tape le code-barres",formats:["ean_13","upc_a"],valid:dgCodeValide,found:code=>searchDisc(target,{barcode:code})});

function addDisc(){const texte=()=>{const i=field("","text");i.removeAttribute("placeholder");i.removeAttribute("aria-label");return i};
const choix=(opts)=>{const s=el("select");for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}return s};
const by=texte(),title=texte(),year=texte(),country=texte(),label=texte(),catno=texte(),media=choix([["Vinyle","Vinyle"],["CD","CD"]]),want=choix([["","Ma collection"],["1","Envies"]]);
title.required=true;title.pattern=".*\\S.*";year.inputMode="numeric";
popup("Disque à la main",[["Artiste",by],["Titre",title],["Support",media],["Liste",want],["Année (facultatif)",year],["Pays (facultatif)",country],["Label (facultatif)",label],["N° de catalogue (facultatif)",catno]],"Ajouter",
()=>add_({k:"disque",list:"Disque",title:title.value.trim(),by:by.value.trim(),media:media.value,want:!!want.value,rating:0,review:"",own:{year:year.value.trim(),country:country.value.trim(),label:label.value.trim(),catno:catno.value.trim()}}))}

// Étagère de la collection : filtre par support et tri, comme pour les films vus.
const dgF={media:"",tri:"ajout"};
function dgEtagere(items){const box=el("div"),bar=el("div"),out=el("div");box.className="seenbox";bar.className="filters";out.className="shelfout";
const menu=(key,name,opts)=>{const s=el("select");s.setAttribute("aria-label",name);for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}s.value=dgF[key];s.onchange=()=>{dgF[key]=s.value;pageOf["disque-collection"]=0;draw()};bar.append(s)};
menu("media","Support",[["","Support"],["Vinyle","Vinyles"],["CD","CD"]]);menu("tri","Trier par",[["ajout","Ajouts récents"],["artiste","Artiste"],["titre","Titre"],["note","Ma note"]]);
const tuile=(x,i)=>{const w=el("div"),b=btn("",()=>dgFicheDisque(x)),img=el("span"),s=el("span",starText(x.rating)+(x.review?" ≡":"")),nom=el("small",x.title);
w.className="dg-tile";b.className="tile";b.title=[x.title,x.by].filter(Boolean).join(" – ");b.setAttribute("aria-label",b.title+(x.rating?", noté "+String(x.rating).replace(".",",")+" sur 5":""));
s.className="stars";favMark(s,x);nom.className="dg-nom";b.append(img,nom,s);w.append(b);
if(x.dg){dgRemplir(img,x.dg,d=>img.replaceChildren(dgPochette(d?.cover||d?.thumb,x,i)));w.append(dgSource(x.dg))}else img.append(dgPochette("",x,i));return w};
function draw(){const list=items.filter(x=>!dgF.media||x.media?.includes(dgF.media)).reverse(),fr=(a,b)=>(a||"").localeCompare(b||"","fr");
if(dgF.tri==="titre")list.sort((a,b)=>fr(a.title,b.title));if(dgF.tri==="artiste")list.sort((a,b)=>fr(a.by,b.by)||fr(a.title,b.title));if(dgF.tri==="note")list.sort((a,b)=>(b.rating||0)-(a.rating||0));
out.replaceChildren(list.length?paged("disque-collection",list,12,part=>{const w=el("div");w.className="wall dg-wall";w.append(...part.map(tuile));return w}):el("p","Aucun disque avec ce filtre."))}
draw();box.append(bar,out);return box}

function discs(box){const all=of("disque"),envies=all.filter(x=>x.want),mine=all.filter(x=>!x.want);
const carte=(x,i)=>{const d=el("div"),img=el("span"),info=el("small");d.className="media with-poster";img.className="dg-img";
d.append(img,el("b",x.title));if(x.by)d.append(el("small",x.by));d.append(info);
const r=el("div");r.className="r";r.append(dgPrincipal("Je l’ai !",()=>dgChanger(x,{want:false})),btn("Fiche",()=>dgFicheDisque(x)));
if(!x.dg)r.append(btn("Relier à Discogs",()=>searchDisc(x,{artist:x.by,title:x.title})));r.append(btn("Retirer",()=>dgChanger(x,{del:true})));
if(x.dg){dgRemplir(img,x.dg,(v,e)=>{img.replaceChildren(dgPochette(v?.thumb,x,i));info.textContent=v?[dgLigne(v),v.format].filter(Boolean).join(" · "):e?e.message:"Chargement…"});d.append(dgSource(x.dg))}
else{img.append(dgPochette("",x,i));info.textContent=[x.media,x.own?.year,x.own?.country,x.own?.label,x.own?.catno].filter(Boolean).join(" · ")}
d.append(r);return d};
const add=btn("+ Ajouter un disque",()=>searchDisc());add.className="wide";const scan=scanIcon();scan.onclick=()=>scanDisc();
const adder=el("div");adder.className="addline";adder.append(add,scan);
const left=box("Envies",...(envies.length?[paged("disque-envies",[...envies].reverse(),5,part=>part.map(carte))]:[el("p","Rien pour le moment.")]),adder);
const right=box("Ma collection",mine.length?dgEtagere(mine):el("p","L’étagère est vide."));
if(mine.length){const head=el("div");head.className="vushead";head.append(right.querySelector("h2"),right.querySelector(".filters"));right.prepend(head)}
const wrap=el("div"),grid=el("div");grid.className="cgrid equal";grid.append(left,right);wrap.append(grid,dgMention());return wrap}
