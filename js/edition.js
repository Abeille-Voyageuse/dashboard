const layout=()=>data.items.find(x=>x.id==="layout")||{hide:[],order:["agenda","items","habits"]};
function saveLayout(p){let x=data.items.find(y=>y.id==="layout");if(!x){x={id:"layout",k:"layout",list:"",title:"",done:false,del:false,...layout()};data.items.push(x)}Object.assign(x,p,{u:Date.now()});render();sync()}
const panel=el("div");panel.className="c";panel.hidden=true;$("bar").before(panel);
const names={week:"Semaine",habits:"Habitudes",meals:"Repas",books:"Bibliothèque",music:"Musique"},blocks={agenda:"Mon agenda",habits:"Mes habitudes",items:"Mes tâches"};
function drawPanel(){const L=layout();panel.replaceChildren(el("h2","Onglets affichés"),...Object.entries(names).map(([v,t])=>{const l=el("label"),c=el("input");c.type="checkbox";c.checked=!L.hide.includes(v);c.onchange=()=>saveLayout({hide:c.checked?L.hide.filter(h=>h!==v):[...L.hide,v]});l.className="r";l.append(c,t);return l}),
el("h2","Ordre de la page Aujourd’hui"),...L.order.map((k,i)=>{const s=el("span",blocks[k]);s.className="g";const up=btn("Monter",()=>{const o=[...L.order];[o[i-1],o[i]]=[o[i],o[i-1]];saveLayout({order:o})});up.disabled=!i;return card(s,up)}),btn("Disposition d’origine",()=>saveLayout({hide:[],order:["agenda","items","habits"]})))}
$("export").before(btn("Mode édition",()=>{panel.hidden=!panel.hidden;drawPanel();panel.scrollIntoView()}));
