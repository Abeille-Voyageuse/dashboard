const more=el("div");more.className="r";const page=el("div");
for(const[v,t]of[["meals","Repas"],["books","Bibliothèque"],["music","Musique"]]){const b=btn(t,()=>{view=v;render()});b.dataset.v=v;more.append(b)}
$("bar").after(more);$("items").after(page);
const of=k=>data.items.filter(x=>x.k===k&&!x.del);
