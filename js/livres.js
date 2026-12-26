// Livres : recherche Google Books et scan du code-barres (ISBN).
const gbKey=()=>typeof GOOGLE_BOOKS_KEY==="string"?GOOGLE_BOOKS_KEY.trim():"";
const isIsbn=c=>/^97[89]\d{10}$/.test(c)&&[...c].reduce((s,d,i)=>s+d*(i%2?3:1),0)%10===0;
async function gbSearch(text){const code=text.replace(/[\s-]/g,""),q=new URLSearchParams({q:/^(\d{9}[\dXx]|\d{13})$/.test(code)?"isbn:"+code:text,maxResults:8,printType:"books"});if(gbKey())q.set("key",gbKey());
const r=await fetch("https://www.googleapis.com/books/v1/volumes?"+q);
if(!r.ok)throw Error(r.status===429?"Trop de recherches pour Google Books : ajoute ta clé dans config.js ou réessaie plus tard.":"Google Books ne répond pas ("+r.status+").");
return(await r.json()).items||[]}
const gbCover=v=>(v.imageLinks?.thumbnail||v.imageLinks?.smallThumbnail||"").replace(/^http:/,"https:").replace("&edge=curl","");
function coverImg(src){const i=el("img");i.className="poster";i.alt="";i.loading="lazy";i.src=src;return i}
// Même forme que les fiches TMDB, pour partager l'affichage.
const gbMeta=v=>({cover:gbCover(v),poster:"",year:(v.publishedDate||"").slice(0,4),overview:(v.description||"").replace(/<[^>]*>/g," ").slice(0,1500),publisher:v.publisher||"",genres:[],runtime:0,score:0,people:[],cast:[],providers:[],seasons:[]});

function scanIcon(){const b=btn("",null);b.className="scan";b.setAttribute("aria-label","Scanner un code-barres");b.title="Scanner un code-barres";
b.innerHTML='<svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10V6a3 3 0 0 1 3-3h4M22 3h4a3 3 0 0 1 3 3v4M29 22v4a3 3 0 0 1-3 3h-4M10 29H6a3 3 0 0 1-3-3v-4M5 16h22"/><path d="M9 9v4M13 9v4M16 9v4M20 9v4M23 9v4M9 19v4M13 19v4M16 19v4M20 19v4M23 19v4"/></svg>';return b}

// Recherche par titre, auteur ou ISBN. Sans « target », ajoute un livre ; avec, complète une fiche.
function searchBook(target,start){const dlg=el("dialog"),box=el("div"),input=field("Titre, auteur ou ISBN","search",start||target?.title||""),list=el("div"),status=el("p");
dlg.className="pop";box.className="box";list.className="results";status.setAttribute("role","status");let timer_,run=0;
const label=el("label","Titre, auteur ou ISBN");label.className="fl";input.removeAttribute("placeholder");label.append(input);
const scan=scanIcon();scan.onclick=()=>{dlg.close();scanBook(target)};const line=el("div");line.className="searchline";line.append(label,scan);
const choose=res=>{const v=res.volumeInfo;if(of("book").some(x=>x.gb===res.id&&x.id!==target?.id)){status.textContent="Ce livre est déjà dans ta liste.";return}
const by=(v.authors||[]).join(", "),total=v.pageCount||0,meta=gbMeta(v);dlg.close();
if(target){const now=data.items.find(i=>i.id===target.id);if(now)change(now,{gb:res.id,meta,by:now.by||by,total:now.total||total})}else add_({k:"book",list:"Livre",title:v.title,by,gb:res.id,meta,total,page:0,season:1,ep:0})};
const search=async()=>{const q=input.value.trim(),n=++run;if(!q){list.replaceChildren();status.textContent="";return}status.textContent="Recherche…";
try{const items=await gbSearch(q);if(n!==run)return;status.textContent=items.length?"":"Aucun résultat. Essaie le titre, ou saisis le livre à la main.";
list.replaceChildren(...items.map(res=>{const v=res.volumeInfo,b=btn("",()=>choose(res));b.className="result";const t=el("span",v.title),src=gbCover(v);
t.append(el("br"),el("small",[(v.authors||[]).join(", "),(v.publishedDate||"").slice(0,4),v.pageCount&&v.pageCount+" p."].filter(Boolean).join(" · ")));b.append(src?coverImg(src):el("i"),t);return b}))}
catch(e){if(n===run){list.replaceChildren();status.textContent=e instanceof TypeError?"Google Books est injoignable.":e.message}}};
input.oninput=()=>{clearTimeout(timer_);timer_=setTimeout(search,450)};
const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()));if(!target)acts.append(btn("Saisir à la main",()=>{dlg.close();addManually("book")}));
box.append(el("h2",target?"Relier à Google Books":"Nouveau livre"),line,status,list,acts);
dlg.setAttribute("aria-label","Recherche de livre");dlg.onclose=()=>{clearTimeout(timer_);run++;dlg.remove()};dlg.onpointerdown=e=>{if(e.target===dlg)dlg.close()};
dlg.append(box);document.body.append(dlg);dlg.showModal();if(input.value)search()}

// Lecture du code-barres : fonction du navigateur si elle existe, sinon la bibliothèque ZXing.
const ZXING="https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js";
let zxingLoad;const loadZxing=()=>zxingLoad||=new Promise((ok,ko)=>{const s=el("script");s.src=ZXING;s.onload=ok;s.onerror=()=>{zxingLoad=null;s.remove();ko(Error("Lecteur de code-barres indisponible."))};document.head.append(s)});
// Le même lecteur sert aux livres (ISBN) et aux disques : o précise les codes acceptés.
async function barcodeReader(video,o){
if(window.BarcodeDetector){const connus=await BarcodeDetector.getSupportedFormats();if(o.formats.every(f=>connus.includes(f))){const d=new BarcodeDetector({formats:o.formats});return async()=>(await d.detect(video)).map(c=>c.rawValue).find(o.valid)}}
await loadZxing();const reader=new ZXing.MultiFormatReader(),canvas=el("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
reader.setHints(new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS,o.formats.map(f=>ZXing.BarcodeFormat[f.toUpperCase()])],[ZXing.DecodeHintType.TRY_HARDER,true]]));
return async()=>{if(!video.videoWidth)return;canvas.width=video.videoWidth;canvas.height=video.videoHeight;ctx.drawImage(video,0,0);
try{const code=reader.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(canvas)))).getText();return o.valid(code)?code:undefined}catch{}}}

const scanBook=target=>scanCode({title:"Scanner un livre",manual:"Taper l’ISBN",hint:"tape l’ISBN",formats:["ean_13"],valid:isIsbn,found:code=>searchBook(target,code)});
function scanCode(o){const dlg=el("dialog"),box=el("div"),view_=el("div"),video=el("video"),status=el("p","Ouverture de la caméra…");let stream,done=false;
dlg.className="pop";box.className="box";view_.className="viewfinder";video.muted=true;video.autoplay=true;video.playsInline=true;status.setAttribute("role","status");
const frame=el("div");frame.className="frame";view_.append(video,frame);
const stop=()=>{done=true;stream?.getTracks().forEach(t=>t.stop())};
const back=code=>{stop();dlg.close();o.found(code)};
const acts=el("div");acts.className="acts";acts.append(btn("Annuler",()=>dlg.close()),btn(o.manual,()=>back("")));
box.append(el("h2",o.title),view_,status,acts);dlg.setAttribute("aria-label",o.title);dlg.onclose=()=>{stop();dlg.remove()};dlg.append(box);document.body.append(dlg);dlg.showModal();
const secours=" "+o.hint[0].toUpperCase()+o.hint.slice(1)+".";
(async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280}}})}catch(e){status.textContent=e.name==="NotAllowedError"?"Autorise la caméra pour scanner, ou "+o.hint+".":"Aucune caméra disponible."+secours;return}
if(done)return stop();video.srcObject=stream;
try{await video.play();const read=await barcodeReader(video,o);status.textContent="Place le code-barres dans le cadre.";
while(!done){const code=await read();if(code&&!done)return back(code);await new Promise(r=>setTimeout(r,200))}}
catch(e){if(!done)status.textContent=(e.message||"Lecture impossible.")+secours}})()}

// Correction des pages (elles varient d'une édition à l'autre).
function pickPages(x){const page=number(x.page||0,0),total=number(x.total||0,0);
popup(x.title,[["Page actuelle",page],["Nombre de pages",total]],"Enregistrer",()=>{const now=data.items.find(i=>i.id===x.id);if(!now)return;const t=+total.value||0,p=+page.value||0;change(now,{total:t,page:t?Math.min(p,t):p})},"Où en es-tu ?")}
