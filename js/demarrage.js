if(matchMedia("(min-width:900px)").matches)$("bar").append(...more.children);
(async()=>{const{data:{session}}=await sb.auth.getSession();// Sans réseau, la session ne peut pas être renouvelée : on rouvre la copie locale.
const id=session?.user.id||(!navigator.onLine&&localStorage.getItem("dash:last"));if(!id)return;key=await idb("readonly",s=>s.get(id));if(key)await start(session?.user||{id})})().catch(()=>say("Reconnecte-toi."));
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
