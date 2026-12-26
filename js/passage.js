// Passage entre le site et le dashboard : la fleur efface la page, l’abeille la poursuit.
// Même animation que entre les pages du site. Ce fichier est identique dans les deux dépôts.
(function(){
  var reduit=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var racine=document.documentElement,CIBLES="body>header,body>main,body>footer,body>#dock,body>.sheet",raf=0,secours=0,calque=null;
  var style=document.createElement("style");
  style.textContent="#passage{position:fixed;inset:0;z-index:60;overflow:hidden;pointer-events:none}"
    +"#passage>*{position:absolute;left:0;top:0;transform:translate3d(-999px,-999px,0)}"
    +"#passage svg{width:100%;height:100%;display:block;filter:drop-shadow(0 .5rem 1rem rgba(20,43,5,.22))}"
    +"#passage img{display:block;max-width:none;height:auto;filter:drop-shadow(0 .3rem .6rem rgba(20,43,5,.25))}"
    +"@keyframes passage-arrive{from{opacity:0}}"
    +".arrive body>header,.arrive body>main{animation:passage-arrive .45s ease-out backwards}"
    +".arrive #chargement{display:none}";
  document.head.appendChild(style);
  /* Arrivée depuis l’autre page : apparition en douceur, sans l’écran de chargement. */
  try{if(sessionStorage.getItem("passage")){sessionStorage.removeItem("passage");racine.classList.add("arrive");}}catch(e){}
  var FLEUR='<svg viewBox="-114 -114 228 228" focusable="false"><defs><radialGradient id="pp-petale" cx="50%" cy="48%" r="58%"><stop offset=".7" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e1d1"/></radialGradient><radialGradient id="pp-coeur" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fbc93d"/><stop offset="1" stop-color="#f29a14"/></radialGradient></defs><g fill="url(#pp-petale)"><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(0)"/><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(60)"/><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(120)"/><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(180)"/><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(240)"/><ellipse cx="0" cy="-62" rx="41" ry="43" transform="rotate(300)"/></g><circle cx="0" cy="0" r="50" fill="url(#pp-coeur)"/><g fill="none" stroke="#142b05" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M-27 -3q9-11 18 0"/><path d="M9 -3q9-11 18 0"/><path d="M-9 13q9 9 18 0"/></g><circle cx="-35" cy="9" r="7.5" fill="#f4a6b8" opacity=".9"/><circle cx="35" cy="9" r="7.5" fill="#f4a6b8" opacity=".9"/></svg>';
  function abeille(){
    var deLaPage=document.querySelector("#transition .bee");   /* sur le site : suit déjà la Pollinisation */
    if(deLaPage)return deLaPage.src;
    var P=window.POLLEN,cocci=false;
    try{cocci=!!P&&localStorage.getItem(P.cle)==="1";}catch(e){}
    return cocci?P.coccinelle:"img/abeille-transition.png";
  }
  function effacer(){
    cancelAnimationFrame(raf);clearTimeout(secours);
    if(calque){calque.remove();calque=null;}
    [].forEach.call(document.querySelectorAll(CIBLES),function(e){e.style.clipPath="";});
  }
  function partir(url){
    try{sessionStorage.setItem("passage","1");}catch(e){}
    location.assign(url);
    secours=setTimeout(effacer,5000);   /* hors connexion : on ne reste pas sur une page vide */
  }
  window.passer=function(url){
    if(calque)return;
    if(reduit){location.assign(url);return;}
    var avance=document.createElement("link");avance.rel="prefetch";avance.href=url;document.head.appendChild(avance);
    calque=document.createElement("div");calque.id="passage";calque.setAttribute("aria-hidden","true");
    calque.innerHTML="<div>"+FLEUR+"</div><img alt=''>";
    var fleur=calque.firstChild,bee=calque.lastChild;bee.src=abeille();
    document.body.appendChild(calque);
    var W=innerWidth,H=innerHeight,horiz=W>640,L=horiz?W:H,cross=horiz?H:W;
    var S=Math.max(120,Math.min(Math.min(W,H)*.36,260)),bw=S*.72,bh=bw*274/360,gap=S*.85;
    fleur.style.width=fleur.style.height=S+"px";bee.style.width=bw+"px";
    var f0=-S/2,D=L+gap+bw-f0,T=1600,t0=null;
    function image(now){
      if(t0===null)t0=now;
      var sec=(now-t0)/1000,p=Math.min(1,(now-t0)/T),f=f0+D*(.5-.5*Math.cos(Math.PI*p)),bord=Math.max(0,Math.min(L,f));
      [].forEach.call(document.querySelectorAll(CIBLES),function(e){
        var r=e.getBoundingClientRect(),c=Math.max(0,bord-(horiz?r.left:r.top));
        e.style.clipPath=c?(horiz?"inset(0 0 0 "+c+"px)":"inset("+c+"px 0 0 0)"):"";
      });
      var fx=horiz?f:cross/2,fy=horiz?cross/2:f;
      fleur.style.transform="translate3d("+(fx-S/2)+"px,"+(fy-S/2)+"px,0) rotate("+(f/S*110)+"deg)";
      var g=gap*(1+.1*Math.sin(sec*8)),sway=Math.sin(sec*6.5)*S*.14,tilt=Math.cos(sec*6.5)*9,bp=f-g;
      var bx=horiz?bp:cross/2+sway,by=horiz?cross/2+sway:bp;
      bee.style.transform="translate3d("+(bx-bw/2)+"px,"+(by-bh/2)+"px,0) rotate("+(horiz?tilt:-90+tilt)+"deg)"+(horiz?" scaleX(-1)":"");
      if(p<1)raf=requestAnimationFrame(image);else partir(url);
    }
    raf=requestAnimationFrame(image);
  };
  /* Liens qui mènent d’une des deux applications à l’autre. */
  document.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest("a[href]");
    if(!a||a.target||a.origin!==location.origin)return;
    var app=function(c){return c.split("/")[1];},d=app(a.pathname);
    if(d===app(location.pathname)||(d!=="dashboard"&&d!=="abeille-voyageuse"))return;
    e.preventDefault();window.passer(a.href);
  });
  addEventListener("pageshow",function(e){if(e.persisted){racine.classList.remove("arrive");effacer();}});
})();
