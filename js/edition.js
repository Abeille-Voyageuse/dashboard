// Réglages de disposition, synchronisés avec le reste.
const layout=()=>data.items.find(x=>x.id==="layout")||{hide:[],order:["agenda","items","habits"]};
function saveLayout(p){let x=data.items.find(y=>y.id==="layout");if(!x){x={id:"layout",k:"layout",list:"",title:"",done:false,del:false,...layout()};data.items.push(x)}Object.assign(x,p,{u:Date.now()});render();sync()}
const panel=el("div");panel.hidden=true;function drawPanel(){}
$("export").before(btn("Mode édition",()=>{view="edit";render();scrollTo(0,0)}));
