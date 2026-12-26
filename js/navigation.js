const baseSignature=signature;signature=()=>baseSignature()+mealWeek+cultureTab;
const baseRender=render;render=function(){baseRender();const p=pages[view];if(p){$("add").hidden=$("items").hidden=true}
// Ne pas reconstruire les lecteurs ou une saisie en cours à chaque synchronisation.
const sig=signature();if(sig!==shownView){shownView=sig;page.replaceChildren(...(p?p():[]))}};
