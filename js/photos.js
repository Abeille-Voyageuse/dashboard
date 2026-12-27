// Photos de concert : réduites, chiffrées sur l'appareil, puis rangées dans Supabase Storage.
const BUCKET="concert-photos",photoCache=new Map();
async function photoUrl(path){
if(photoCache.has(path))return photoCache.get(path);
const{data:file,error}=await sb.storage.from(BUCKET).download(path);if(error)throw error;
const raw=new Uint8Array(await file.arrayBuffer());
const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},key,raw.slice(12));
const url=URL.createObjectURL(new Blob([clear],{type:"image/jpeg"}));photoCache.set(path,url);return url}

async function sendPhoto(file){
const img=await createImageBitmap(file),k=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement("canvas");
c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
const jpg=await new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(Error("image")),"image/jpeg",.82));
const iv=crypto.getRandomValues(new Uint8Array(12));
const secret=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,await jpg.arrayBuffer());
const path=uid+"/"+crypto.randomUUID();
const{error}=await sb.storage.from(BUCKET).upload(path,new Blob([iv,secret]),{contentType:"application/octet-stream"});
if(error)throw error;return path}

// Gabarit « polaroid » : photo, artiste, date et salle.
function photoBlock(x){
const box=el("div"),card=el("figure"),frame=el("div","Pas encore de photo"),cap=el("figcaption"),input=el("input"),status=el("p");
box.className="polabox";card.className="pola";frame.className="pola-img";status.setAttribute("role","status");
cap.append(el("b",x.title),el("span",[frd(x.date,{day:"numeric",month:"long",year:"numeric"}),x.place].filter(Boolean).join(" · ")));
card.append(frame,cap);input.type="file";input.accept="image/*";input.hidden=true;
let path=x.photo;
const pick=btn(path?"Changer la photo":"Ajouter une photo",()=>input.click());
const show=()=>{if(path)photoUrl(path).then(u=>{const i=el("img");i.src=u;i.alt="Photo du concert "+x.title;frame.replaceChildren(i)}).catch(()=>{status.textContent="Photo indisponible (connexion ?)."})};
input.onchange=async()=>{const file=input.files[0];if(!file)return;pick.disabled=true;status.textContent="Envoi de la photo…";
try{const next=await sendPhoto(file),now=data.items.find(i=>i.id===x.id),old=now.photo;
now.photo=x.photo=path=next;now.u=Date.now();render();sync();if(old)sb.storage.from(BUCKET).remove([old]);
status.textContent="";pick.textContent="Changer la photo";show()}
catch{status.textContent="Échec de l’envoi. Vérifie que le SQL a été lancé dans Supabase."}
pick.disabled=false;input.value=""};
box.append(card,pick,input,status);show();return box}
