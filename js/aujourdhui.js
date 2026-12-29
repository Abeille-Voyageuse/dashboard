// Page Aujourd'hui : bandeau identique à celui des voyages et retards en évidence.
const hero=el("div");hero.id="hero";$("app").prepend(hero);
function drawHero(){hero.hidden=view!=="today";if(hero.hidden)return;
const t=day(0),list=tasks().filter(x=>x.date&&(x.date===t||x.date<t&&!x.done)),habs=data.items.filter(x=>x.days&&!x.del);
const faits=list.filter(x=>x.done).length+habs.filter(x=>x.days.includes(t)).length,total=list.length+habs.length;
const now=new Date(),moment=events.filter(e=>on_(e,t)&&!e.start.date&&new Date(e.end.dateTime)>now)[0];
// Même composition que le bandeau du prochain voyage : texte, alvéole, pastilles, abeille.
const info=el("div");info.className="vinfo";info.append(el("span",moment?"Prochain moment à "+hm(moment):"Ta récolte du jour"),
el("strong",moment?moment.summary||"Sans titre":!total?"Journée libre":faits===total?"Tout est fait":"Encore "+(total-faits)+" à faire"));
const hex=el("span");hex.className="vhex";const pct=total?Math.round(faits/total*100):0;hex.style.setProperty("--p",pct+"%");hex.append(el("b",pct+"%"),el("small","accompli"));hex.hidden=!total;
const facts=el("span");facts.className="vfacts";const n=list.filter(x=>x.done).length,h=habs.filter(x=>x.days.includes(t)).length,r=list.filter(x=>!x.done&&x.date<t).length,p=events.filter(e=>on_(e,t)).length;
for(const v of[list.length&&"Tâches : "+n+" sur "+list.length,habs.length&&"Habitudes : "+h+" sur "+habs.length,r&&r+" en retard",token&&p+" au programme"])if(v)facts.append(el("span",v));
const bee=document.querySelector("img.logo")?.cloneNode();if(bee){bee.className="vbee";bee.alt=""}
hero.replaceChildren(info,hex,facts,...bee?[bee]:[]);
for(const row of $("items").children){const x=data.items.find(i=>i.id===row.dataset.id);if(x)row.classList.toggle("retard",!x.done&&!!x.date&&x.date<t)}}
const heroRender=render;render=function(){heroRender();drawHero()};
const heroAgenda=agenda;agenda=function(){heroAgenda();drawHero()};
