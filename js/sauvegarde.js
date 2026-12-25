$("export").onclick=()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));a.download="dashboard-sauvegarde.json";a.click()};
const file=el("input");file.type="file";file.accept=".json";file.hidden=true;
file.onchange=async()=>{try{const o=JSON.parse(await file.files[0].text());if(!o.items.every(x=>typeof x.id==="string"&&typeof x.title==="string"&&typeof x.u==="number"))throw 0;merge(o);render();await sync()}catch{say("Fichier de sauvegarde non valide.")}file.value=""};
$("export").after(btn("Importer",()=>file.click()),file);
