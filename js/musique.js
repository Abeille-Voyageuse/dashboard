function embed(link){try{const u=new URL(link);if(u.protocol!=="https:"||u.hostname!=="music.apple.com")return;u.hostname="embed.music.apple.com";return u.href}catch{}}
function music(){const l=field("Lien d’une playlist Apple Music","url");return[card(l,btn("Ajouter",()=>{if(!embed(l.value))return alert("Colle un lien music.apple.com.");add_({k:"music",list:"Musique",title:l.value})})),
...of("music").map(x=>{const f=el("iframe");f.src=embed(x.title)||"about:blank";f.title="Lecteur Apple Music";f.allow="autoplay *; encrypted-media *";f.style.cssText="width:100%;height:320px;border:0";return card(f,btn("Retirer",()=>change(x,{del:true})))})]}
const pages={meals,books,music};let shownView;
function signature(){return view+JSON.stringify(data.items.filter(x=>x.k||x.list==="Courses"))}
