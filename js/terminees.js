// Tâches terminées : rangement dans « Terminées » et masquage.
// Une tâche faite dont la date est passée, ou rangée, ne se voit plus que dans « Terminées ».
const past=x=>x.done&&!!x.date&&x.date<day(0);
const stored=x=>past(x)||!!(x.done&&x.filed);
// Les sous-tâches suivent toujours leur tâche principale : elles ne sont jamais filtrées ici.
const shownIn=(x,list)=>list==="@done"?x.done:!stored(x)&&!(list===""&&x.done&&layout().hideDone);

function donePopup(id){const dlg=el("dialog"),box=el("div"),always=el("input"),row=el("label");dlg.className="pop";box.className="box";dlg.setAttribute("aria-label","Tâche terminée");
always.type="checkbox";row.className="calrow";row.append(always,el("span","Toujours masquer les tâches terminées dans « Toutes »"));
const close=file=>{const hide=always.checked,x=data.items.find(i=>i.id===id);dlg.close();if(hide)saveLayout({hideDone:true});if(file&&x)change(x,{filed:true})};
const yes=btn("Ranger dans Terminées",()=>close(true));yes.className="p";
box.append(el("h2","Tâche terminée"),row,yes,btn("Laisser ici",()=>close(false)));dlg.onclose=()=>dlg.remove();dlg.append(box);document.body.append(dlg);dlg.showModal()}

const doneFinish=finish;finish=function(x,done){const id=x.id,main=!x.parent;if(!done)x.filed=false;doneFinish(x,done);
const now=data.items.find(i=>i.id===id);if(done&&main&&(view==="all"||view==="today")&&now&&!past(now)&&!layout().hideDone)donePopup(id)};

// Case pour réafficher ou masquer les terminées dans « Toutes ».
const hideBox=el("input"),hideRow=el("label");hideBox.type="checkbox";hideRow.className="r";hideRow.append(hideBox,"Masquer les terminées");tools.append(hideRow);
hideBox.onchange=()=>saveLayout({hideDone:hideBox.checked});
const doneRender=render;render=function(){doneRender();hideBox.checked=!!layout().hideDone;hideRow.hidden=pickList!==""};
