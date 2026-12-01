(() => {
const endpoint = "https://script.google.com/macros/s/AKfycby0kugXsy3wyGVvR1j4KtqjRH8XLQwATG1piRGPiH1cF6hMWDPF_JUOjAYpoGTtcVbd-Q/exec"; // Set to the separate partner directory Apps Script web app /exec URL.
const status = document.getElementById("partner-status"), list = document.getElementById("partner-list"), rating = document.getElementById("partner-rating");
let players = [];
function render(){
 list.replaceChildren();
 const band=rating.value, gender=document.getElementById("partner-gender").value;
 const matches=players.filter(p=>(!gender||p.gender===gender)&&(!band||(p.rating!==null&&Math.floor(p.rating)===Number(band))));
 status.textContent=matches.length?matches.length+" player(s) looking for a partner.":players.length?"No players match your filters.":"No consenting players are currently listed.";
 for(const p of matches){
 const card=document.createElement("div");card.className="partner-entry";
 const h=document.createElement("h3");h.textContent=p.name;card.append(h);
 const info=document.createElement("p");info.textContent=(["Male","Female"].includes(p.gender)?p.gender:"Gender not specified")+" · Estimated rating: "+(p.rating??"Not provided");card.append(info);
 const a=document.createElement("a");a.textContent="Contact via "+p.method;
 if(p.method==="Email"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contact))a.href="mailto:"+encodeURIComponent(p.contact);
 else if(["WhatsApp","Text"].includes(p.method)&&/^\+?\d{7,15}$/.test(p.contact))a.href=p.method==="WhatsApp"?"https://wa.me/"+p.contact.replace(/^\+/,"").replace(/^0/,"44"):"sms:"+p.contact;
 if(a.hasAttribute("href")){a.rel="noopener noreferrer";card.append(a);}
 list.append(card);
 }
}
document.getElementById("partner-gender").addEventListener("change",()=>{if(loaded)render()});
rating.addEventListener("change",()=>{if(endpoint&&loaded)render()});
let loaded=false;
const form=document.getElementById("partner-form"), formStatus=document.getElementById("partner-form-status");
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 const button=form.querySelector("button");
 if(button.disabled)return;
 if(data.method==="Email"?!data.email:!data.mobile){formStatus.textContent="Enter your preferred contact detail.";return;}
 button.disabled=true;formStatus.textContent="Registering…";
 try{
 const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({...data,action:"registerPartner",consent:form.elements.consent.checked})});
 const d=await r.json();if(!d.success)throw Error(d.message||"Registration failed.");
 form.reset();formStatus.textContent="Your interest has been registered.";await refresh();
 }catch(e){formStatus.textContent=e.message||"Registration unavailable. Please try again.";}
 finally{button.disabled=false;}
});
async function refresh(){try{const r=await fetch(endpoint,{cache:"no-store"});if(!r.ok)throw Error();const d=await r.json();if(!d.success||!Array.isArray(d.players))throw Error();players=d.players.filter(p=>typeof p.name==="string"&&typeof p.contact==="string"&&["Email","Text","WhatsApp"].includes(p.method));loaded=true;if(d.registrationEnabled===true&&d.genderEnabled===true){if(form.hidden){form.hidden=false;formStatus.textContent="";}}else{form.hidden=true;formStatus.textContent="Online registration is being connected.";}render();}catch(e){loaded=false;players=[];list.replaceChildren();status.textContent="Live directory temporarily unavailable. Please try again later.";}}
if(endpoint){status.textContent="Loading players…";refresh();setInterval(refresh,60000);}
})();