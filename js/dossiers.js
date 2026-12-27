// Dossiers et sous-dossiers, entièrement gérés par l'utilisatrice.
maker.remove();manage.remove();
const INBOX="Boîte de réception",LOCKED="Courses",folded=new Set();let folderColor="#f4a6b8";
const base_=[["Maison","#1f4d3a"],["Courses","#d16fd6"],["Perso","#00a9c4"],["École","#f4a6b8"],["École › Révisions","#f4a6b8"],["École › Cours","#f4a6b8"]];
function seed(){for(const[title,color]of base_){const id="liste:"+title;if(!data.items.some(x=>x.id===id||(x.k==="liste"&&x.title===title)))data.items.push({id,k:"liste",list:"Liste",title,color,done:false,del:false,u:1})}}
let choosing=false;
const eye=f=>{const c=el("input");c.type="checkbox";c.checked=!f.off;c.setAttribute("aria-label","Afficher "+f.title);c.onchange=()=>change(f,{off:!c.checked});return c};
const inside=(l,f)=>l===f||l.startsWith(f+" › ");
const clean=n=>(n||"").replaceAll("›","").trim();
const taken=t=>of("liste").some(x=>x.title===t)||t===INBOX;
async function newFolder(parent,color){const n=clean(await ask(parent?"Nom de la sous-liste de « "+parent+" »":"Nom de la nouvelle liste"));if(!n)return;const title=parent?parent+" › "+n:n;if(taken(title))return tell("Ce nom existe déjà.");if(parent)folded.delete(parent);add_({k:"liste",list:"Liste",title,color})}
async function rename(f){const n=clean(await ask("Nouveau nom",f.title.split(" › ").pop()));if(!n)return;const old=f.title,title=old.includes(" › ")?old.split(" › ")[0]+" › "+n:n;if(title===old)return;if(taken(title))return tell("Ce nom existe déjà.");
for(const x of data.items){const key=x.k==="liste"?"title":"list";if(inside(x[key]||"",old)){x[key]=title+x[key].slice(old.length);x.u=Date.now()}}if(pickList===old)pickList=title;render();sync()}
async function removeFolder(f){if(!await sure("Supprimer « "+f.title+" » et ses sous-listes ? Les rappels vont dans la Boîte de réception.","Supprimer"))return;
for(const x of data.items){if(x.k==="liste"&&inside(x.title,f.title)){x.del=true;x.u=Date.now()}else if(!x.k&&!x.days&&inside(x.list||"",f.title)){x.list=INBOX;x.u=Date.now()}}pickList="";render();sync()}
sidebar=function(){const t=day(0),every=of("liste").sort((a,b)=>(a.pos??999)-(b.pos??999)||a.title.localeCompare(b.title,"fr")),all=choosing?every:every.filter(x=>!x.off);
const item=(v,label,n,color)=>{const b=btn("",()=>{pickList=v;render()});b.append(el("span",label),el("span",String(n)));if(v&&v[0]!=="@")b.dataset.folder=v;b.className="folder"+(pickList===v?" on":"");if(color)b.style.borderLeft="8px solid "+color;return b};
const count=f=>tasks().filter(x=>inside(x.list,f)&&shownIn(x,f)).length;
const out=[["@today","Aujourd’hui",x=>x.date&&x.date<=t],["@done","Terminées",x=>x.done],["","Toutes",()=>1]].map(([v,l,f])=>item(v,l,tasks().filter(x=>f(x)&&shownIn(x,v)).length));
const smarts=el("div");smarts.className="smarts";smarts.append(...out.splice(0));out.push(smarts,el("h2","Mes listes"));
for(const f of all.filter(x=>!x.title.includes(" › "))){const subs=all.filter(x=>x.title.startsWith(f.title+" › ")),shut=folded.has(f.title);
const line=el("div");line.className="line";const arrow=btn(shut?"▸":"▾",()=>{shut?folded.delete(f.title):folded.add(f.title);render()});arrow.className="mini";arrow.setAttribute("aria-label",(shut?"Déplier ":"Replier ")+f.title);arrow.setAttribute("aria-expanded",!shut);
line.append(arrow,item(f.title,"📁 "+f.title,count(f.title),f.color));out.push(line);
if(choosing)line.append(eye(f));if(!shut)for(const x of subs){const l=item(x.title,x.title.split(" › ")[1],count(x.title),x.color);l.classList.add("sub");if(choosing){const w=el("div");w.className="line";w.append(l,eye(x));out.push(w)}else out.push(l)}}
const cur=all.find(x=>x.title===pickList);
if(cur){const acts=el("div");acts.className="r";if(!cur.title.includes(" › "))acts.append(btn("+ Sous-liste",()=>newFolder(cur.title,cur.color)));
if(cur.title!==LOCKED){acts.append(btn("Renommer",()=>rename(cur)),btn("Supprimer",()=>removeFolder(cur)))}out.push(acts)}
const dots=el("div");dots.className="r";dots.setAttribute("aria-label","Couleur de la liste");
tints.forEach((c,n)=>{const b=btn(c===folderColor?"✓":"",()=>{folderColor=c;render()});b.className="tint";b.style.background=c;b.setAttribute("aria-label","Couleur "+(n+1));b.setAttribute("aria-pressed",c===folderColor);dots.append(b)});
const make=el("div");make.className="r";make.append(btn("+ Nouvelle liste",()=>newFolder("",folderColor)),dots);out.push(make);
out.push(btn(choosing?"Terminé":"Choisir les listes affichées",()=>{choosing=!choosing;render()}));side.replaceChildren(...out)};
const dirRender=render;render=function(){if(uid)seed();dirRender()};
