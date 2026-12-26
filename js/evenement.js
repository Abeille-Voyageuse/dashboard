// Ajout et modification d'un événement Google Agenda, dans un pop-up du site.
const CAL_SCOPE="https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly";
const askGoogle=()=>new Promise((ok,ko)=>{if(!window.google)return ko(Error("Google n’est pas chargé, réessaie."));
google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:CAL_SCOPE,callback:r=>r.access_token&&google.accounts.oauth2.hasGrantedAllScopes(r,...CAL_SCOPE.split(" "))?ok(r.access_token):ko(Error("Autorise l’accès à ton agenda pour enregistrer l’événement.")),error_callback:()=>ko(Error("Connexion Google interrompue."))}).requestAccessToken()});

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

// Nombre de jours entre deux dates, et date décalée de n jours.
const gap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const shift=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
// Événement Google vers champs du formulaire.
function eventValues(e){const allday=!!e.start.date,a=new Date(e.start.dateTime),z=new Date(e.end.dateTime),f=d=>d.toTimeString().slice(0,5);
const r=e.reminders||{},o=r.overrides||[],known=o.length===1&&o[0].method==="popup"&&["10","30","60","1440"].includes(String(o[0].minutes));
return{title:e.summary||"",place:e.location||"",notes:e.description||"",colorId:e.colorId||"",alert:r.useDefault!==false?"":known?String(o[0].minutes):"autre",
date:allday?e.start.date:a.toLocaleDateString("sv"),last:allday?shift(e.end.date,-1):z.toLocaleDateString("sv"),time:allday?"":f(a),end:allday?"":f(z)}}
// Corps de la modification : seuls les champs changés sont envoyés à Google.
function eventPatch(v,old){const body={},span=gap(v.date,v.last);
if(v.title!==old.title)body.summary=v.title;if(v.place!==old.place)body.location=v.place;if(v.notes!==old.notes)body.description=v.notes;
if(v.colorId!==old.colorId)body.colorId=v.colorId||null;
if(v.alert!==old.alert)body.reminders=v.alert?{useDefault:false,overrides:[{method:"popup",minutes:+v.alert}]}:{useDefault:true,overrides:[]};
if(v.rep||["date","last","time","end"].some(k=>v[k]!==old[k])){const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
if(v.time){const a=new Date(v.date+"T"+v.time);let z=new Date(shift(v.date,span)+"T"+(v.end||v.time));if(z<=a)z=new Date(+a+36e5);
const f=d=>({dateTime:d.toLocaleDateString("sv")+"T"+d.toTimeString().slice(0,8),timeZone,date:null});body.start=f(a);body.end=f(z)}
else{const f=d=>({date:d,dateTime:null,timeZone:null});body.start=f(v.date);body.end=f(shift(v.date,Math.max(span,0)+1))}}
if(v.rep)body.recurrence=eventBody(v).recurrence;return body}

function eventPopup(v={}){const ev=v.ev,old=ev&&eventValues(ev);if(ev)v=old;
const heading=ev?"Modifier l’événement":"Nouvel événement",action=ev?"Enregistrer":"Ajouter";
const dlg=el("dialog"),form=el("form"),status=el("p");dlg.className="pop";dlg.setAttribute("aria-label",heading);status.setAttribute("role","status");
const inp=(type,val)=>{const i=el("input");i.type=type;i.value=val||"";return i};
const title=inp("text",v.title),date=inp("date",v.date||day(0)),start=inp("time",v.allday?"":v.time),end=inp("time",v.allday?"":v.end),place=inp("text",v.place),notes=el("textarea"),last=inp("date",v.last);notes.value=v.notes||"";notes.rows=3;
let from=date.value;date.onchange=()=>{if(date.value&&last.value)last.value=shift(last.value,gap(from,date.value));from=date.value||from};
title.required=date.required=true;title.pattern=".*\\S.*";
const rep=choice([["","Jamais"],["jour","Chaque jour"],["semaine","Chaque semaine"],["mois","Chaque mois"]],v.rep||""),alerte=choice([["","Par défaut"],["10","10 minutes avant"],["30","30 minutes avant"],["60","1 heure avant"],["1440","La veille"]],v.alert||"");
const colour=colorPicker(ev?v.colorId:fromTask[v.color]||"");
if(v.alert==="autre"){const o=el("option","Personnalisée (conservée)");o.value="autre";alerte.append(o);alerte.value="autre"}
const several=ev&&old.last>old.date;
const submit=el("button",action);submit.className="p";const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()),submit);
if(ev){const remove=btn("Supprimer",()=>popup("Supprimer l’événement ?",[],"Supprimer",()=>deleteEvent(ev,dlg,status,[remove,submit]),
"« "+(old.title||"Sans titre")+" » sera supprimé de Google Agenda."+(ev.recurringEventId?" Seule cette date sera supprimée.":"")));remove.className="danger";acts.append(remove)}
form.append(el("h2",heading),lab("Titre",title),colour.box,lab("Date",date),...(several?[lab("Date de fin",last)]:[]),pair(lab("Début",start),lab("Fin",end)),el("small","Sans heure de début, l’événement dure toute la journée."),ev&&ev.recurringEventId?el("small","Événement répété : seule cette date sera modifiée."):lab("Répéter",rep),lab("Alerte",alerte),lab("Lieu",place),lab("Notes",notes),status,acts);
form.onsubmit=async e=>{e.preventDefault();if(submit.disabled)return;submit.disabled=true;status.textContent=ev?"Enregistrement…":"Ajout en cours…";
try{if(!token)token=await askGoogle();if(!dlg.open)return;
const val={title:title.value.trim(),date:date.value,time:start.value,end:end.value,rep:rep.value,alert:alerte.value,place:place.value.trim(),notes:notes.value.trim(),colorId:colour.read()};
// La date de fin suit la date de début quand elle n'est pas affichée.
val.last=several?last.value:ev?shift(val.date,gap(old.date,old.last)):val.date;
if(ev&&val.last<val.date)throw Error("La date de fin est avant la date de début.");
const body=ev?eventPatch(val,{...old,title:old.title.trim(),place:old.place.trim(),notes:old.notes.replace(/\r\n/g,"\n").trim()}):eventBody(val);
if(ev&&!Object.keys(body).length)return dlg.close();
const r=await fetch("https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(ev&&ev.calId||"primary")+"/events"+(ev?"/"+encodeURIComponent(ev.id):""),{method:ev?"PATCH":"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});
if(r.status===401){token=null;throw Error("Accès expiré : appuie de nouveau sur "+action+".")}
if(!r.ok)throw Error("Google a refusé "+(ev?"la modification":"l’ajout")+" ("+r.status+").");
dlg.close();gmsg="";say(ev?"Événement modifié dans Google Agenda.":"Événement ajouté à Google Agenda.");loadEvents()}
catch(err){status.textContent=err instanceof TypeError?"Agenda injoignable.":err.message;submit.disabled=false}};
dlg.onclose=()=>dlg.remove();dlg.append(form);document.body.append(dlg);dlg.showModal()}

// Suppression, toujours après confirmation. Pour un événement répété, seule la date ouverte est supprimée.
async function deleteEvent(ev,dlg,status,buttons){buttons.forEach(b=>b.disabled=true);status.textContent="Suppression…";
try{if(!token)token=await askGoogle();
const r=await fetch("https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(ev.calId||"primary")+"/events/"+encodeURIComponent(ev.id),{method:"DELETE",headers:{Authorization:"Bearer "+token}});
if(r.status===401){token=null;throw Error("Accès expiré : appuie de nouveau sur Supprimer.")}
if(!r.ok&&r.status!==410)throw Error("Google a refusé la suppression ("+r.status+").");
events=events.filter(e=>!(e.id===ev.id&&e.calId===ev.calId));dlg.close();gmsg="";say("Événement supprimé de Google Agenda.");agenda();loadEvents()}
catch(err){status.textContent=err instanceof TypeError?"Agenda injoignable.":err.message;buttons.forEach(b=>b.disabled=false)}}
