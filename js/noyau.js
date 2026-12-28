const sb=supabase.createClient("https://tsdilkupupyrmihbaqgm.supabase.co","sb_publishable_orPfv1AkysgjGulNNSTREQ_Q1LFCo-4",{auth:{storageKey:"dashboard-auth"}});
const $=id=>document.getElementById(id),enc=new TextEncoder(),say=t=>$("msg").textContent=t;
let key,uid,data={items:[]},version=0,view="today",last,timer;
const b64=u=>{let s="";u.forEach(c=>s+=String.fromCharCode(c));return btoa(s)},unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// Le mot de passe reste sur l'appareil : on en dérive deux clés distinctes.
async function derive(mail,pw){const base=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveBits"]);
const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",iterations:600000,salt:enc.encode("abeille-dashboard:"+mail)},base,512));
return{auth:b64(bits.slice(0,32)),key:await crypto.subtle.importKey("raw",bits.slice(32),"AES-GCM",false,["encrypt","decrypt"])}}
function idb(mode,fn){return new Promise((ok,ko)=>{const o=indexedDB.open("dashboard",1);o.onupgradeneeded=()=>o.result.createObjectStore("k");o.onerror=()=>ko(o.error);
o.onsuccess=()=>{const t=o.result.transaction("k",mode),r=fn(t.objectStore("k"));t.oncomplete=()=>ok(r.result);t.onerror=()=>ko(t.error)}})}
async function seal(){const iv=crypto.getRandomValues(new Uint8Array(12));const c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(data))));return b64(iv)+"."+b64(c)}
async function open_(s){const[i,c]=s.split(".");return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:unb(i)},key,unb(c))))}
// Fusion élément par élément : la modification la plus récente gagne.
function merge(o){const m=new Map(data.items.map(x=>[x.id,x]));for(const x of o.items){const y=m.get(x.id);if(!y||x.u>y.u)m.set(x.id,x)}data.items=[...m.values()]}
let queue=Promise.resolve();
// Copie chiffrée sur l’appareil avant tout appel réseau : rien n’est perdu hors ligne.
const keep_=async()=>{if(uid&&key)localStorage.setItem("dash:"+uid,await seal())};
const sync=()=>queue=queue.then(async()=>{await keep_();await doSync()}).catch(()=>say("Hors ligne ou erreur : gardé sur cet appareil."));
async function doSync(){for(let n=0;n<3;n++){
const{data:row,error}=await sb.from("dashboard_data").select("blob,version").eq("user_id",uid).maybeSingle();if(error)throw error;
if(row){merge(await open_(row.blob));version=row.version}
const blob=await seal();localStorage.setItem("dash:"+uid,blob);
const q=row?sb.from("dashboard_data").update({blob,version:version+1,updated_at:new Date().toISOString()}).eq("user_id",uid).eq("version",version):sb.from("dashboard_data").insert({blob});
const r=await q.select("version");if(!r.error&&r.data.length){say("Synchronisé.");render();return}}
throw Error("conflit")}
async function start(user){uid=user.id;try{localStorage.setItem("dash:last",uid)}catch{}const local=localStorage.getItem("dash:"+uid);if(local)data=await open_(local);
$("login").hidden=true;$("app").hidden=false;render();await sync()}
async function enter(isNew){if(!$("login").reportValidity())return;say("Un instant…");const mail=$("mail").value.trim().toLowerCase(),d=await derive(mail,$("pw").value);
const cred={email:mail,password:d.auth},{data:r,error}=isNew?await sb.auth.signUp(cred):await sb.auth.signInWithPassword(cred);
if(error||!r.session)return say(error?"Échec : "+error.message:"Confirme ton adresse mail puis connecte-toi.");
key=d.key;await idb("readwrite",s=>s.put(key,r.user.id));$("pw").value="";await start(r.user)}
$("login").onsubmit=e=>{e.preventDefault();enter(false)};$("signup").onclick=()=>enter(true);
function el(tag,text,fn){const e=document.createElement(tag);if(text)e.textContent=text;if(fn)e.onclick=fn;return e}
function change(x,patch){last={id:x.id,old:{...x}};Object.assign(x,patch,{u:Date.now()});$("toast").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("toast").hidden=true,6000);render();sync()}
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString("sv")};
function render(){document.querySelectorAll("[data-v]").forEach(b=>b.className=b.dataset.v===view?"on":"");$("add").hidden=["trash","week","habits"].includes(view);habits();agenda();
const today=day(0),shown=data.items.filter(x=>view==="trash"?x.del:!x.days&&!x.k&&!x.parent&&!x.del&&(view==="all"||x.date&&x.date<=today&&!x.done)).filter(x=>!window.keep||keep(x)).sort((a,b)=>a.done-b.done||(window.cmp?cmp(a,b):0)||(a.date||"9").localeCompare(b.date||"9"));
$("items").hidden=view==="week"||view==="habits";$("items").replaceChildren(...shown.map(x=>{const row=el("div");row.className="c r";row.dataset.l=x.list;row.dataset.id=x.id;const box=el("input");box.type="checkbox";box.checked=x.done;box.setAttribute("aria-label","Terminé : "+x.title);box.onchange=()=>finish(x,box.checked);
const t=el("span",x.title);t.className="g";t.append(el("br"),el("small",x.list+(x.date?" · "+(x.date<today?"En retard, ":"")+x.date.split("-").reverse().join("/"):"")));
if(view==="trash")row.append(t,el("button","Restaurer",()=>change(x,{del:false})));else row.append(box,t,el("button","Détails",()=>details(x)),el("button","Demain",()=>change(x,{date:day(1)})),el("button","Supprimer",()=>change(x,{del:true})));return row}));
if(!shown.length)$("items").append(el("p",view==="today"?"Rien de prévu aujourd’hui. Ajoute un rappel avec une date.":"Rien ici pour le moment."))}
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{view=b.dataset.v;render()});
$("add").onsubmit=e=>{e.preventDefault();data.items.push({id:crypto.randomUUID(),title:$("title").value.trim(),list:$("list").value,date:$("date").value||(view==="today"?day(0):""),done:false,del:false,u:Date.now()});$("title").value="";$("date").value="";render();sync()};
$("undo").onclick=()=>{const x=data.items.find(i=>i.id===last.id);Object.assign(x,last.old,{u:Date.now()});$("toast").hidden=true;render();sync()};
$("out").onclick=async()=>{await queue;await idb("readwrite",s=>s.delete(uid));await sb.auth.signOut();location.reload()};
addEventListener("online",()=>uid&&sync());document.addEventListener("visibilitychange",()=>!document.hidden&&uid&&sync());
