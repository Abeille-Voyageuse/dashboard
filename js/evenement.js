// Ajout d'un événement à Google Agenda, dans un pop-up du site.
const CAL_SCOPE="https://www.googleapis.com/auth/calendar.events";
const askGoogle=()=>new Promise((ok,ko)=>{if(!window.google)return ko(Error("Google n’est pas chargé, réessaie."));
google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:CAL_SCOPE,callback:r=>r.access_token&&google.accounts.oauth2.hasGrantedAllScopes(r,CAL_SCOPE)?ok(r.access_token):ko(Error("Autorise l’accès à ton agenda pour ajouter l’événement.")),error_callback:()=>ko(Error("Connexion Google interrompue."))}).requestAccessToken()});

// Les 11 couleurs d'événement de Google Agenda (colorId 1 à 11).
const EV_COLORS=[["Lavande","#7986cb"],["Sauge","#33b679"],["Raisin","#8e24aa"],["Flamant","#e67c73"],["Banane","#f6bf26"],["Mandarine","#f4511e"],["Paon","#039be5"],["Graphite","#616161"],["Myrtille","#3f51b5"],["Basilic","#0b8043"],["Tomate","#d50000"]];
// Couleur d'un événement sur le site, en teinte claire pour rester lisible.
const evColor=(e,other)=>EV_COLORS[e.colorId-1]?EV_COLORS[e.colorId-1][1]+"55":other;
// Couleur proposée pour une tâche, proche de la sienne.
const fromTask={"#f4a6b8":"4","#bfeef5":"7","#f7dc5b":"5","#e9b9ea":"3","#cfe0d6":"2","#f7c531":"6"};

function colorPicker(value){const box=el("fieldset"),legend=el("legend","Couleur"),name=el("span");box.className="swatches";name.setAttribute("role","status");
const all=[["","Couleur de l’agenda",""],...EV_COLORS.map(([n,c],i)=>[String(i+1),n,c])];
const dots=all.map(([id,n,c])=>{const b=btn("",()=>{value=id;draw()});b.className="swatch"+(c?"":" none");if(c)b.style.background=c;b.setAttribute("aria-label",n);b.title=n;return b});
function draw(){dots.forEach((b,i)=>{const on=all[i][0]===value;b.setAttribute("aria-pressed",on);b.textContent=on?"✓":""});name.textContent=all.find(a=>a[0]===value)[1]}
box.append(legend,...dots,name);draw();return{box,read:()=>value}}

function eventBody(v){const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone,body={summary:v.title,location:v.place,description:v.notes};
if(v.time){const a=new Date(v.date+"T"+v.time);let z=v.end?new Date(v.date+"T"+v.end):new Date(+a+36e5);if(z<=a)z=new Date(+a+36e5);
const f=d=>d.toLocaleDateString("sv")+"T"+d.toTimeString().slice(0,8);body.start={dateTime:f(a),timeZone};body.end={dateTime:f(z),timeZone}}
else{body.start={date:v.date};body.end={date:next(v.date,"jour")}}
if(v.rep)body.recurrence=["RRULE:FREQ="+{jour:"DAILY",semaine:"WEEKLY",mois:"MONTHLY"}[v.rep]];
if(v.colorId)body.colorId=v.colorId;
if(v.alert)body.reminders={useDefault:false,overrides:[{method:"popup",minutes:+v.alert}]};return body}

function eventPopup(v={}){const dlg=el("dialog"),form=el("form"),status=el("p");dlg.className="pop";dlg.setAttribute("aria-label","Nouvel événement");status.setAttribute("role","status");
const inp=(type,val)=>{const i=el("input");i.type=type;i.value=val||"";return i};
const title=inp("text",v.title),date=inp("date",v.date||day(0)),start=inp("time",v.allday?"":v.time),end=inp("time",v.allday?"":v.end),place=inp("text",v.place),notes=inp("text",v.notes);
title.required=date.required=true;title.pattern=".*\\S.*";
const rep=choice([["","Jamais"],["jour","Chaque jour"],["semaine","Chaque semaine"],["mois","Chaque mois"]],v.rep||""),alerte=choice([["","Par défaut"],["10","10 minutes avant"],["30","30 minutes avant"],["60","1 heure avant"],["1440","La veille"]],v.alert||"");
const colour=colorPicker(fromTask[v.color]||"");
const submit=el("button","Ajouter");submit.className="p";const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()),submit);
form.append(el("h2","Nouvel événement"),lab("Titre",title),colour.box,lab("Date",date),pair(lab("Début",start),lab("Fin",end)),el("small","Sans heure de début, l’événement dure toute la journée."),lab("Répéter",rep),lab("Alerte",alerte),lab("Lieu",place),lab("Notes",notes),status,acts);
form.onsubmit=async e=>{e.preventDefault();if(submit.disabled)return;submit.disabled=true;status.textContent="Ajout en cours…";
try{if(!token)token=await askGoogle();if(!dlg.open)return;
const r=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(eventBody({title:title.value.trim(),date:date.value,time:start.value,end:end.value,rep:rep.value,alert:alerte.value,place:place.value.trim(),notes:notes.value.trim(),colorId:colour.read()}))});
if(r.status===401){token=null;throw Error("Accès expiré : appuie de nouveau sur Ajouter.")}
if(!r.ok)throw Error("Google a refusé l’ajout ("+r.status+").");
dlg.close();gmsg="";say("Événement ajouté à Google Agenda.");loadEvents()}
catch(err){status.textContent=err instanceof TypeError?"Agenda injoignable.":err.message;submit.disabled=false}};
dlg.onclose=()=>dlg.remove();dlg.append(form);document.body.append(dlg);dlg.showModal()}
