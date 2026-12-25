// Listes personnalisées, tri, filtre et mode édition.
const tools=el("div");tools.className="r";
const sel=(label,opts)=>{const s=el("select");s.setAttribute("aria-label",label);for(const[v,t]of opts){const o=el("option",t);o.value=v;s.append(o)}return s};
const filter=sel("Liste affichée",[["","Toutes les listes"]]),sort=sel("Trier par",[["date","Trier : échéance"],["pri","Trier : priorité"],["title","Trier : titre"]]);
const rank={haute:0,moyenne:1,basse:2},defaults=[...$("list").options].map(o=>o.value);
window.cmp=(a,b)=>sort.value==="pri"?(rank[a.pri]??3)-(rank[b.pri]??3):sort.value==="title"?a.title.localeCompare(b.title,"fr"):0;
window.keep=x=>view!=="all"||!filter.value||x.list===filter.value||x.list.startsWith(filter.value+" › ");
const lname=field("Nouvelle liste"),parent=sel("Dans la catégorie",[["","Liste principale"]]),color=field("Couleur","color","#d16fd6");color.className="";
const create=btn("Créer la liste",()=>{const n=lname.value.trim();if(!n)return;lname.value="";add_({k:"liste",list:"Liste",title:parent.value?parent.value+" › "+n:n,color:color.value})});
const manage=el("div");manage.className="c";const maker=card(lname,parent,color,create);
tools.append(filter,sort);filter.onchange=sort.onchange=()=>render();$("add").after(tools);page.after(maker,manage);
function fill(s,first,values){const v=s.value;s.replaceChildren(...[...(first?[["",first]]:[]),...values.map(x=>[x,x])].map(([a,b])=>{const o=el("option",b);o.value=a;return o}));s.value=v;if(s.selectedIndex<0)s.selectedIndex=0}
const prevRender=render;render=function(){
const lists=of("liste"),all=[...defaults,...lists.map(x=>x.title).filter(t=>!defaults.includes(t))];
fill($("list"),"",all);fill(filter,"Toutes les listes",all);fill(parent,"Liste principale",all.filter(t=>!t.includes(" › ")));
prevRender();tools.hidden=maker.hidden=view!=="all";manage.hidden=view!=="all"||!lists.length;
manage.replaceChildren(el("h2","Mes listes"),...lists.map(x=>{const s=el("span",x.title);s.className="g";s.style.borderLeft="6px solid "+x.color;s.style.paddingLeft="8px";return card(s,btn("Supprimer",()=>change(x,{del:true})))}));
for(const row of $("items").children){const l=lists.find(x=>x.title===row.dataset.l);if(l)row.style.borderLeft="8px solid "+l.color}
const L=layout();document.querySelectorAll("[data-v]").forEach(b=>b.hidden=L.hide.includes(b.dataset.v));
L.order.map($).forEach(n=>page.before(n));if(!panel.hidden)drawPanel()};
