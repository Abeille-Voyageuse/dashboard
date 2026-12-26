// Google Agenda : lecture seule, le jeton reste en mémoire.
let token,events=[],gmsg="",myCals=[];
// Agendas masqués sur le site : réglage synchronisé avec le reste.
const hiddenCals=()=>layout().hideCals||[];
const local=d=>new Date(d).toLocaleDateString("sv");
function on_(e,d){if(hiddenCals().includes(e.calId))return false;return e.start.date?e.start.date<=d&&d<e.end.date:local(e.start.dateTime)<=d&&local(new Date(e.end.dateTime)-1)>=d}
function agenda(){$("agenda").hidden=view!=="today"&&view!=="week";$("google").textContent=token?"Actualiser":"Connecter Google Agenda";
const rows=[];for(let n=0;n<(view==="week"?7:1);n++){const d=day(n);if(view==="week")rows.push(el("h2",new Date(d+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})));
const list=events.filter(e=>on_(e,d));list.forEach(e=>rows.push(el("p",(e.start.date?"Toute la journée":new Date(e.start.dateTime).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))+" · "+(e.summary||"Sans titre"))));
if(!list.length&&token)rows.push(el("p","Aucun événement."))}
if(gmsg)rows.push(el("p",gmsg));$("events").replaceChildren(...rows)}
async function loadEvents(){const a=new Date();a.setHours(0,0,0,0);const b=new Date(a);b.setDate(b.getDate()+7);
const q=new URLSearchParams({timeMin:a.toISOString(),timeMax:b.toISOString(),singleEvents:true,orderBy:"startTime",maxResults:250});
try{const r=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?"+q,{headers:{Authorization:"Bearer "+token}});
if(r.status===401){token=null;events=[];gmsg="Accès expiré, reconnecte-toi."}else if(!r.ok)gmsg="Google a refusé la demande ("+r.status+").";else{events=(await r.json()).items;gmsg=""}}catch{gmsg="Agenda injoignable."}agenda()}
$("google").onclick=()=>{if(typeof CLIENT_ID!=="string"||CLIENT_ID.startsWith("REMPLACE")){gmsg="Identifiant Google manquant dans config.js.";return agenda()}if(token)return loadEvents();if(!window.google){gmsg="Google n’est pas chargé, réessaie.";return agenda()}
google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:CAL_SCOPE,callback:r=>{if(r.access_token){token=r.access_token;loadEvents()}},error_callback:()=>{gmsg="Connexion Google interrompue.";agenda()}}).requestAccessToken()};
