// Mur d'affiches des films, séries et concerts vus, avec note sur 5 et petit avis.
const starText=n=>"★".repeat(Math.floor(n||0))+((n||0)%1?"½":"");
function favMark(node,x){if(!x.fav)return;const h=el("span","♥\uFE0E");h.className="favmark";h.setAttribute("aria-label","Favori");node.append(h)}
function wall(items,open){const w=el("div");w.className="wall";items.forEach((x,i)=>{const b=btn("",()=>open(x));b.className="tile";b.title=x.title;
b.setAttribute("aria-label",x.title+(x.rating?", noté "+String(x.rating).replace(".",",")+" sur 5":""));
if(x.meta?.poster||x.meta?.cover)b.append(artwork(x.meta));else{const p=el("span",x.title);p.className="poster ph";p.style.background=tintsBook[i%5];
if(x.k==="concert")p.append(el("small",frd(x.date,{day:"numeric",month:"short",year:"numeric"})));b.append(p)}
const s=el("span",starText(x.rating)+(x.review?" ≡":""));s.className="stars";favMark(s,x);b.append(s);w.append(b)});return w}

const artwork=(m,size)=>m.cover?coverImg(m.cover):poster(m.poster,size);

// Saisie de la note : toucher une étoile la choisit, la toucher de nouveau enlève une moitié.
function rater(x){let value=x.rating||0;const box=el("div"),row=el("div"),out=el("span"),review=el("textarea");box.className="rater";row.className="starrow";out.setAttribute("role","status");
const stars=[1,2,3,4,5].map(n=>{const s=btn("★",()=>{value=value===n?n-.5:n;draw()});s.setAttribute("aria-label",n+" sur 5");return s});
const clear=btn("Effacer",()=>{value=0;draw()});clear.className="clear";
function draw(){stars.forEach((s,i)=>{s.className="star"+(value>=i+1?" full":value>i?" half":"")});out.textContent=value?String(value).replace(".",",")+" / 5":"Pas encore noté";clear.hidden=!value}
row.append(...stars);
// Favori : le cœur s'enregistre tout de suite (pas pour un titre absent des listes).
if(data.items.some(i=>i.id===x.id)){const heart=btn("",()=>{const now=data.items.find(i=>i.id===x.id);if(!now)return;change(now,{fav:!now.fav});paint()});heart.className="star heart";
const paint=()=>{const on=!!data.items.find(i=>i.id===x.id)?.fav;heart.textContent="♥\uFE0E";heart.classList.toggle("full",on);heart.setAttribute("aria-pressed",on);heart.setAttribute("aria-label","Favori")};paint();row.append(heart)}
row.append(out,clear);review.value=x.review||"";review.maxLength=1000;review.placeholder="Ce que tu en as pensé…";
const l=el("label","Mon avis");l.className="fl";l.append(review);box.append(el("b","Ma note"),row,l);draw();
const spoil=el("label"),chk=el("input");spoil.className="calrow";chk.type="checkbox";chk.checked=!!x.spoiler;spoil.append(chk,el("span","Mon avis contient des spoilers"));if(["film","serie","book"].includes(x.k))box.append(spoil);
return{box,read:()=>({rating:value,review:review.value.trim(),spoiler:chk.checked})}}
