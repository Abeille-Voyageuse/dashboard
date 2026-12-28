// Fenêtres aux couleurs de l'abeille, à la place de prompt, confirm et alert.
function fenetre(message,{input=false,cancel=true,ok="OK",no="Annuler"}={}){return new Promise(done=>{
const dlg=el("dialog"),form=el("form"),field_=el("input"),acts=el("div");dlg.className="pop";dlg.setAttribute("aria-label",message);
const bee=document.querySelector("img.logo")?.cloneNode();if(bee){bee.className="popbee";form.append(bee)}
form.append(el("h2",message));if(input){field_.value=typeof input==="string"?input:"";field_.setAttribute("aria-label",message);form.append(field_)}
acts.className="acts";let result=input?null:false;
if(cancel)acts.append(btn(no,()=>dlg.close()));
const yes=el("button",ok);yes.type="submit";yes.className="p";acts.append(yes);form.append(acts);
form.onsubmit=e=>{e.preventDefault();result=input?field_.value:true;dlg.close()};
dlg.onclose=()=>{dlg.remove();done(result)};dlg.append(form);document.body.append(dlg);dlg.showModal();(input?field_:yes).focus()})}
const ask=(message,value=true)=>fenetre(message,{input:value||true});
const sure=(message,ok)=>fenetre(message,{ok});
const tell=message=>fenetre(message,{cancel:false});
