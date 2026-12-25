if(matchMedia("(min-width:900px)").matches)$("bar").append(...more.children);
(async()=>{const{data:{session}}=await sb.auth.getSession();if(!session)return;key=await idb("readonly",s=>s.get(session.user.id));if(key)await start(session.user)})().catch(()=>say("Reconnecte-toi."));
