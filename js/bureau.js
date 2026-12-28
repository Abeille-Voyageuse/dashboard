// Blocs de la page Aujourd'hui et mode édition.
const tabOrder=L=>[...new Set([...(L.tabs||[]),...Object.keys(TABS)])];
const KINDS={agenda:["Mon programme","Moments du jour"],items:["À faire","Tâches du jour"],habits:["Mes habitudes","Alvéoles"],lecture:["Ma lecture","Livre en cours"],musique:["Ma musique","Playlist"],notes:["Notes","Texte libre"],semaine:["Ma semaine","Tâches des 7 jours"],reception:["Boîte de réception","Rappels à trier"]};
const TABS={today:"Aujourd’hui",week:"Ma semaine",all:"Tâches",habits:"Habitudes",meals:"Repas",books:"Culture",music:"Musique"};
const base6=()=>["agenda","items","habits","lecture","musique"].map((id,i)=>({id,size:1,color:"#ffffff",name:"",off:i>2}));
const blocks_=()=>(layout().blocks||base6()).map(b=>({...b}));
const extras={};for(const id of["lecture","musique","notes","semaine","reception"]){const c=el("div");c.className="c";c.id="blk-"+id;$("items").parentNode.append(c);extras[id]=c}
const node=id=>extras[id]||$(id);
function fillExtra(id,name){const c=extras[id];if(c.contains(document.activeElement))return;const kids=[el("h2",name)];
if(id==="lecture"){const b=of("book").find(x=>!x.done);kids.push(el("p",b?b.title+" · "+(b.page||0)+" pages":"Aucun livre en cours."))}
if(id==="musique"){const m=of("music")[0],src=m&&embed(m.title);if(src){const f=el("iframe");f.src=src;f.title=name;f.style.cssText="width:100%;height:175px;border:0";kids.push(f)}else kids.push(el("p","Ajoute une playlist dans Musique."))}
if(id==="notes"){const n=data.items.find(x=>x.id==="notes"),a=el("textarea");a.value=n?n.title:"";a.setAttribute("aria-label",name);a.onchange=()=>{let x=data.items.find(y=>y.id==="notes");if(!x){x={id:"notes",k:"notes",list:"",title:"",done:false,del:false};data.items.push(x)}x.title=a.value;x.u=Date.now();sync()};kids.push(a)}
if(id==="semaine"||id==="reception"){const list=data.items.filter(x=>!x.k&&!x.days&&!x.del&&!x.done&&(id==="reception"?x.list==="Boîte de réception":x.date>=day(0)&&x.date<=day(6)));kids.push(...(list.length?list.map(x=>el("p",x.title)):[el("p","Rien pour le moment.")]))}
c.replaceChildren(...kids)}
const editor=el("div");editor.id="editor";$("app").after(editor);
let draft=null,tabs=null,home="",grab=null;
function drawEditor(){const top=el("div");top.className="r";const gap=el("span","Glisse les blocs pour les déplacer.");gap.className="g";const stop=()=>{draft=null;view="today"};
const ok=btn("Terminer",()=>{const p={blocks:draft,hide:tabs.hide,tabs:tabs.order,home};stop();saveLayout(p)});ok.className="p";
top.append(gap,btn("Annuler",()=>{stop();render()}),btn("Disposition d’origine",()=>{draft=base6();tabs={hide:[],order:Object.keys(TABS)};home="today";drawEditor()}),ok);
const grid=el("div");grid.className="egrid";for(const b of draft.filter(b=>!b.off)){const card=el("div");card.className="eblock";card.dataset.block=b.id;card.style.gridColumn="span "+b.size;card.style.background=b.color;
const grip=el("span","⠿");grip.className="grip";const name=field("Nom du bloc","text",b.name||KINDS[b.id][0]);name.onchange=()=>b.name=name.value.trim();const h=el("div");h.className="r";h.append(grip,name);
const acts=el("div");acts.className="r";const cols=["#ffffff","#fde3e9","#fdf0b4","#d6f6fb","#f4ddf4"];acts.append(btn("Taille",()=>{b.size=b.size%3+1;drawEditor()}),btn("Couleur",()=>{b.color=cols[(cols.indexOf(b.color)+1)%cols.length];drawEditor()}),btn("Masquer",()=>{b.off=true;drawEditor()}));
card.append(h,el("p",KINDS[b.id][1]),acts);grid.append(card)}
const side_=el("div");side_.className="c";side_.append(el("h2","Ajouter un bloc"));
for(const id in KINDS){const b=draft.find(x=>x.id===id);if(!b||b.off)side_.append(btn("+ "+KINDS[id][0],()=>{if(b)b.off=false;else draft.push({id,size:1,color:"#ffffff",name:""});drawEditor()}))}
side_.append(el("h2","Menu (onglets)"));tabs.order.forEach((v,i)=>{const l=el("div");l.className="r";const c=el("input");c.type="checkbox";c.checked=!tabs.hide.includes(v);c.disabled=v==="today";c.onchange=()=>tabs.hide=c.checked?tabs.hide.filter(h=>h!==v):[...tabs.hide,v];const n=el("span",TABS[v]);n.className="g";
const up=btn("↑",()=>{[tabs.order[i-1],tabs.order[i]]=[tabs.order[i],tabs.order[i-1]];drawEditor()});up.disabled=!i;up.setAttribute("aria-label","Monter "+TABS[v]);l.append(c,n,up);side_.append(l)});
const sel=el("select");sel.setAttribute("aria-label","Page d’accueil");for(const v in TABS){const o=el("option","Accueil : "+TABS[v]);o.value=v;sel.append(o)}sel.value=home;sel.onchange=()=>home=sel.value;side_.append(sel);
const wrap=el("div");wrap.className="ewrap";wrap.append(grid,side_);editor.replaceChildren(top,wrap)}
editor.addEventListener("pointerdown",e=>{const c=e.target.closest("[data-block]");if(c&&!e.target.closest("button,input"))  {grab=c.dataset.block;c.classList.add("drag");e.preventDefault()}});
addEventListener("pointerup",e=>{if(!grab||!draft)return;const to=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-block]")?.dataset.block,i=draft.findIndex(b=>b.id===grab),j=draft.findIndex(b=>b.id===to);grab=null;if(j>=0&&i!==j)draft.splice(j,0,...draft.splice(i,1));drawEditor()});
let homed=false;
const deskRender=render;render=function(){const L=layout();if(uid&&!homed){homed=true;if(L.home)view=L.home}
deskRender();$("app").hidden=!uid||view==="edit";editor.hidden=view!=="edit";$("msg").hidden=view==="week"&&$("msg").textContent==="Synchronisé.";sub.hidden=["week","edit","meals"].includes(view);$("export").parentNode.hidden=view==="week";
document.querySelectorAll("#bar [data-v],#more [data-v]").forEach(b=>b.style.order=tabOrder(L).indexOf(b.dataset.v));
$("bar").hidden=more.hidden=!uid||view==="edit";
if(view==="edit"){if(!draft){draft=blocks_();tabs={hide:[...L.hide],order:tabOrder(L)};home=L.home||"today"}h1.textContent="Mode édition";drawEditor();return}
const cfg=blocks_();for(const id in KINDS){const n=node(id);n.style.cssText="";if(extras[id])n.hidden=true}
if(view!=="today")return;for(const id in KINDS){const i=cfg.findIndex(b=>b.id===id),b=cfg[i],n=node(id);if(!b||b.off){n.hidden=true;continue}n.hidden=false;const name=b.name||(id==="habits"?"Ma ruche d’habitudes":KINDS[id][0]);if(extras[id])fillExtra(id,name);
n.style.order=i+1;n.style.gridColumn=innerWidth>=1000?"span "+b.size:"1/-1";const inner=id==="habits"?n.firstChild:n;if(inner)inner.style.background=b.color;const h=n.querySelector("h2");if(h)h.textContent=name}
$("export").parentNode.style.order=99};
// Sur téléphone, les pages du dashboard s'ouvrent depuis le bouton « Dashboard ».
dockDash.onclick=()=>{if(!uid)return;const L=layout();open_sheet("Dashboard",(L.tabs||Object.keys(TABS)).filter(v=>!L.hide.includes(v)).map(v=>[TABS[v],goto_(v)]))};
more.id="more";
