(() => {
const endpoint = "https://script.google.com/macros/s/AKfycby0kugXsy3wyGVvR1j4KtqjRH8XLQwATG1piRGPiH1cF6hMWDPF_JUOjAYpoGTtcVbd-Q/exec"; // Set to the separate partner directory Apps Script web app /exec URL.
const status = document.getElementById("partner-status"), list = document.getElementById("partner-list"), search = document.getElementById("partner-search"), rating = document.getElementById("partner-rating");
let players = [];
function render(){
 list.replaceChildren();
 const q=search.value.trim().toLowerCase(), band=rating.value;
 const matches=players.filter(p=>p.name.toLowerCase().includes(q)&&(!band||(p.rating!==null&&Math.floor(p.rating)===Number(band))));
 status.textContent=matches.length?matches.length+" player(s) looking for a partner.":players.length?"No players match your filters.":"No consenting players are currently listed.";
 for(const p of matches){
 const card=document.createElement("div");card.className="partner-entry";
 const h=document.createElement("h3");h.textContent=p.name;card.append(h);
 const info=document.createElement("p");info.textContent="Estimated rating: "+(p.rating??"Not provided");card.append(info);
 const a=document.createElement("a");a.textContent="Contact via "+p.method;
 if(p.method==="Email"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contact))a.href="mailto:"+encodeURIComponent(p.contact);
 else if(["WhatsApp","Text"].includes(p.method)&&/^\+?\d{7,15}$/.test(p.contact))a.href=p.method==="WhatsApp"?"https://wa.me/"+p.contact.replace(/^\+/,"").replace(/^0/,"44"):"sms:"+p.contact;
 if(a.hasAttribute("href")){a.rel="noopener noreferrer";card.append(a);}
 list.append(card);
 }
}
search.addEventListener("input",()=>{if(endpoint&&loaded)render()});rating.addEventListener("change",()=>{if(endpoint&&loaded)render()});
let loaded=false;
async function refresh(){try{const r=await fetch(endpoint,{cache:"no-store"});if(!r.ok)throw Error();const d=await r.json();if(!d.success||!Array.isArray(d.players))throw Error();players=d.players.filter(p=>typeof p.name==="string"&&typeof p.contact==="string"&&["Email","Text","WhatsApp"].includes(p.method));loaded=true;render();}catch(e){loaded=false;players=[];list.replaceChildren();status.textContent="Live directory temporarily unavailable. Please try again later.";}}
if(endpoint){status.textContent="Loading players…";refresh();setInterval(refresh,60000);}
})();