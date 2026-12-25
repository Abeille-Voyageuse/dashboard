// Mise en page reprise de la maquette.
document.head.append(el("style",`
main{max-width:1200px}#app{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}#app>*{margin:0;min-width:0}#app>[hidden]{display:none}
#items>.c{box-shadow:none;border-bottom:1px solid #e3e5d4;border-radius:0;padding:8px 0;margin:0}
[data-view=today] #items,[data-view=all] #items{background:#fff;border-radius:22px;padding:18px;align-self:start}
[data-view=today] #items::before{content:"À faire";font:700 18px Poppins,Arial,sans-serif;color:#1f4d3a}
#items>.c>button{display:none}#items>.c>button.dots,#items>.c.open>button,[data-view=trash] #items>.c>button{display:inline-block}#items .dots{border:0;font-size:20px}
.hive{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.hive button{width:96px;height:106px;border:0;border-radius:0;padding:6px;font-size:13px;background:#e8ead8;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}.hive .on{background:#f7c531}
.h .r button{border:0;border-radius:0;height:48px;background:#e8ead8;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}.h .r .on{background:#f7c531}.h .r strong+button{clip-path:none;flex:0}
#habits>.c,#agenda h2{margin:0}#agenda h2{font-size:18px}#side{display:flex;flex-wrap:wrap;gap:6px}#side button{text-align:left}#side .on{background:#f7dc5b;border-color:#f7dc5b}
@media(min-width:900px){#app>*{grid-column:1/-1}
[data-view=today]{grid-template-columns:1.25fr 1fr 1fr!important}[data-view=today] #agenda,[data-view=today] #items,[data-view=today] #habits{grid-column:auto}
[data-view=all]{grid-template-columns:240px minmax(0,1fr)!important}[data-view=all]>#side{grid-column:1;grid-row:span 4;flex-direction:column;background:#fff;border-radius:22px;padding:14px}
[data-view=all]>#add,[data-view=all]>#items,[data-view=all]>.r:not(#bar):not(#more):not(#side),[data-view=all]>div.c{grid-column:2}}`));
const side=el("div");side.id="side";$("add").before(side);
let pickList="";
window.keep=x=>view!=="all"||(!pickList?true:pickList==="@today"?x.date&&x.date<=day(0):pickList==="@planned"?!!x.date:pickList==="@done"?x.done:x.list===pickList||x.list.startsWith(pickList+" › "));
const title=document.querySelector("h1"),titles={today:"Ta journée",week:"Ma semaine",all:"Mes tâches",habits:"Mes habitudes",trash:"Corbeille",meals:"Mes repas",books:"Bibliothèque",music:"Musique"};
const lookRender=render;render=function(){lookRender();$("app").dataset.view=view;title.textContent=titles[view];filter.hidden=true;side.hidden=view!=="all";
const lists=of("liste"),names=[...$("list").options].map(o=>o.value);
side.replaceChildren(...[["","Toutes"],["@today","Aujourd’hui"],["@planned","Programmées"],["@done","Terminées"],...names.map(n=>[n,n])].map(([v,t])=>{const b=btn(t,()=>{pickList=v;render()});b.className=pickList===v?"on":"";const l=lists.find(x=>x.title===v);if(l)b.style.borderLeft="8px solid "+l.color;return b}));
for(const row of $("items").children){if(!row.dataset.id)continue;const d=btn("⋯",()=>row.classList.toggle("open"));d.className="dots";d.setAttribute("aria-label","Actions");row.children[1].after(d)}
if(view==="today"){const hive=el("div");hive.className="hive";const t=day(0);
for(const x of data.items.filter(x=>x.days&&!x.del)){const on=x.days.includes(t),b=btn(x.title,()=>change(x,{days:on?x.days.filter(y=>y!==t):[...x.days,t]}));b.className=on?"on":"";b.setAttribute("aria-pressed",on);hive.append(b)}
const c=el("div");c.className="c";c.append(el("h2","Ma ruche d’habitudes"),hive.children.length?hive:el("p","Ajoute une habitude dans l’onglet Habitudes."));$("habits").replaceChildren(c)}};
if(uid)render();
