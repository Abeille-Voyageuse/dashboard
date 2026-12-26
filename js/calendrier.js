// Calendrier en grille horaire : vue Jour ou Semaine.
let calMode=innerWidth<700?"day":"week",calDay=0;
const HOUR=48,mins=d=>d.getHours()*60+d.getMinutes(),dow=()=>(new Date().getDay()+6)%7;
function calWeek(n){offset=n;events=[];render();if(token)loadEvents()}
function calMove(step){if(calMode==="week"){calWeek(offset+step);return}calDay+=step;const w=Math.floor((calDay+dow())/7);if(w!==offset)calWeek(w);else agenda()}
function ring(x){const c=el("input");c.type="checkbox";c.className="ring";c.checked=x.done;c.setAttribute("aria-label","Terminé : "+x.title);c.onchange=()=>finish(x,c.checked);return c}
function pill(text,x,color){const p=el("div");p.className="ev";p.style.background=color;const t=el("span",text);if(x){t.onclick=()=>details(x);if(x.done)t.style.textDecoration="line-through";p.append(t,ring(x))}else p.append(t);return p}
// Un événement Google s'ouvre au clic ou au clavier pour être modifié.
function editable(p,e){if(e.calColor)p.title=e.calName;if(e.readOnly)return p;const open=()=>eventPopup({ev:e});p.classList.add("edit");p.tabIndex=0;p.setAttribute("role","button");p.title="Modifier"+(e.calColor?" ("+e.calName+")":"");p.onclick=open;
p.onkeydown=k=>{if(k.key==="Enter"||k.key===" "){k.preventDefault();open()}};return p}
// Pop-up pour afficher ou masquer chaque agenda.
function calPicker(){const dlg=el("dialog"),box=el("div");dlg.className="pop";box.className="box";dlg.setAttribute("aria-label","Agendas affichés");box.append(el("h2","Agendas affichés"));
for(const c of myCals){const row=el("label"),check=el("input"),dot=el("i");row.className="calrow";check.type="checkbox";check.checked=!hiddenCals().includes(c.id);
check.onchange=()=>saveLayout({hideCals:check.checked?hiddenCals().filter(id=>id!==c.id):[...new Set([...hiddenCals(),c.id])]});
dot.style.background=c.backgroundColor||"#d6f6fb";row.append(check,dot,el("span",c.summaryOverride||c.summary||"Mon agenda"));box.append(row)}
const done=btn("Fermer",()=>dlg.close());done.className="p";box.append(done);dlg.onclose=()=>dlg.remove();dlg.append(box);document.body.append(dlg);dlg.showModal()}
function calendar(){const days=calMode==="week"?[...Array(7)].map((_,n)=>day(monday()+n)):[day(calDay)],todayStr=day(0);
const head=el("div");head.className="calhead";const label=el("h2",days.length>1?frd(days[0],{day:"numeric",month:"short"})+" – "+frd(days[6],{day:"numeric",month:"long"}):frd(days[0],{weekday:"long",day:"numeric",month:"long"}));
const prev=btn("‹",()=>calMove(-1)),after=btn("›",()=>calMove(1));prev.setAttribute("aria-label","Précédent");after.setAttribute("aria-label","Suivant");
const seg=el("div");seg.className="seg";for(const[m,t]of[["day","Jour"],["week","Semaine"]]){const b=btn(t,()=>{if(m==="day"&&calMode!=="day")calDay=offset?offset*7-dow():0;calMode=m;agenda()});b.className=calMode===m?"sel":"";seg.append(b)}
const add=btn("+ Événement",()=>gcal(days.includes(todayStr)?todayStr:days[0]));add.className="p";
head.append(label,prev,after,btn("Aujourd’hui",()=>{calDay=0;if(offset)calWeek(0);else agenda()}),seg);
if(myCals.length>1){const n=myCals.filter(c=>hiddenCals().includes(c.id)).length;head.append(btn(n?"Agendas ("+n+(n>1?" masqués)":" masqué)"):"Agendas",calPicker))}head.append(add);
const grid=el("div");grid.className="cal";grid.style.gridTemplateColumns="52px repeat("+days.length+",minmax("+(days.length>1?"92px":"0")+",1fr))";
grid.append(el("div"));for(const d of days){const h=el("div");h.className="dh"+(d===todayStr?" now":"");h.append(el("small",frd(d,{weekday:"short"}).replace(".","")),el("b",frd(d,{day:"numeric"})));grid.append(h)}
const mine=tasks().filter(x=>x.week&&!stored(x));
const all=el("small","Journée");grid.append(all);for(const d of days){const cell=el("div");cell.className="allday";events.filter(e=>e.start.date&&on_(e,d)).forEach(e=>cell.append(editable(pill(e.summary||"Sans titre",null,evColor(e,e.calColor?e.calColor+"55":"#fdf0b4")),e)));mine.filter(x=>x.date===d&&!x.time).forEach(x=>cell.append(pill(x.title,x,x.color||"#fde3e9")));grid.append(cell)}
const lists=days.map(d=>{const list=events.filter(e=>!e.start.date&&on_(e,d)).map(e=>{const a=new Date(e.start.dateTime),z=new Date(e.end.dateTime);return{s:day_(a)<d?0:mins(a),e:day_(z)>d?1440:mins(z),text:hm(e)+" "+(e.summary||"Sans titre"),color:evColor(e,e.calColor?e.calColor+"55":"#d6f6fb"),ev:e}});
mine.filter(x=>x.date===d&&x.time).forEach(x=>{const[h,m]=x.time.split(":"),s=h*60+ +m,[eh,em]=(x.end||"").split(":");list.push({s,e:x.end&&x.end>x.time?eh*60+ +em:s+60,text:clock(x.time)+" "+x.title,x,color:x.color||"#fde3e9"})});return list.sort((a,b)=>a.s-b.s)});
const flat=lists.flat(),first=Math.floor(Math.min(480,...flat.map(i=>i.s))/60),last=Math.ceil(Math.max(1260,...flat.map(i=>i.e))/60);
const hours=el("div");hours.className="hours";hours.style.height=(last-first)*HOUR+"px";for(let h=first;h<last;h++){const t=el("small",h+" h");t.style.top=(h-first)*HOUR+"px";hours.append(t)}grid.append(hours);
lists.forEach((list,i)=>{const col=el("div");col.className="col"+(days[i]===todayStr?" now":"");col.style.height=(last-first)*HOUR+"px";
const lanes=[];for(const it of list){let n=lanes.findIndex(end=>end<=it.s);if(n<0)n=lanes.push(0)-1;lanes[n]=Math.max(it.e,it.s+30);it.lane=n}
for(const it of list){const p=pill(it.text,it.x,it.color);if(it.ev)editable(p,it.ev);p.style.top=(it.s/60-first)*HOUR+"px";p.style.height=Math.max(26,(it.e-it.s)/60*HOUR-2)+"px";p.style.left=it.lane*100/lanes.length+"%";p.style.width="calc("+100/lanes.length+"% - 3px)";col.append(p)}
const n=mins(new Date())/60;if(days[i]===todayStr&&n>=first&&n<last){const line=el("div");line.className="nowline";line.style.top=(n-first)*HOUR+"px";col.append(line)}grid.append(col)});
const scroll=el("div");scroll.className="calscroll";scroll.append(grid);const box=el("div");box.className="c calbox";box.append(head,scroll);return box}
const day_=d=>d.toLocaleDateString("sv");
const plainAgenda=agenda;agenda=function(){plainAgenda();if(view!=="week")return;$("events").replaceChildren(calendar(),...(gmsg?[el("p",gmsg)]:[]))};
