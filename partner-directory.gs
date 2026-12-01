// Deploy as a SEPARATE Apps Script web app, executing as the spreadsheet owner.
function doGet() {
  try {
    const sheet = SpreadsheetApp.openById('1yx2jNjIeJwLMU8yyHf9r9wzoPKAV-ID8k8qmIL3pvAk').getSheetByName('Looking for a Partner');
    const last = sheet.getLastRow();
    const players = [];
    if (last > 1) {
      const rows = sheet.getRange(2,1,last-1,7).getValues();
      for (const [name,mobile,email,method,consent,rating,gender] of rows) {
        if (consent !== true || !String(name).trim()) continue;
        const m = String(method).trim();
        if (!['WhatsApp','Text','Email'].includes(m)) continue;
        const contact = m === 'Email' ? String(email).trim() : String(mobile).replace(/[\s()-]/g,'');
        if (m === 'Email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) : !/^\+?\d{7,15}$/.test(contact)) continue;
        const n = Number(rating);
        players.push({name:String(name).trim(),method:m,contact:contact,gender:["Male","Female"].includes(gender)?gender:null,rating:rating!==''&&Number.isFinite(n)&&n>=1&&n<=7?n:null});
      }
    }
    return ContentService.createTextOutput(JSON.stringify({success:true,registrationEnabled:true,genderEnabled:true,players:players})).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({success:false,players:[]})).setMimeType(ContentService.MimeType.JSON);
  }
}
function doPost(e) {
  const reply = obj => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  let lock;
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.action !== 'registerPartner' || p.consent !== true) return reply({success:false,message:'Consent is required.'});
    const name = String(p.name || '').trim(), method = String(p.method || '');
    const rating = Number(p.rating), gender = String(p.gender || '');
    if (!['Male','Female'].includes(gender)) return reply({success:false,message:'Select your gender.'});
    const mobile = String(p.mobile || '').replace(/[\s()-]/g,'');
    const email = String(p.email || '').trim();
    if (!name || name.length > 100 || !['WhatsApp','Text','Email'].includes(method) || p.rating === '' || !Number.isFinite(rating) || rating < 1 || rating > 7) return reply({success:false,message:'Check your name, rating and contact preference.'});
    if (method === 'Email' ? email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) : !/^\+?\d{7,15}$/.test(mobile)) return reply({success:false,message:'Enter a valid preferred contact detail.'});
    lock = LockService.getScriptLock();
    lock.waitLock(10000);
    const sheet = SpreadsheetApp.openById('1yx2jNjIeJwLMU8yyHf9r9wzoPKAV-ID8k8qmIL3pvAk').getSheetByName('Looking for a Partner');
    const rows = sheet.getRange(2,1,Math.max(1,sheet.getLastRow()-1),7).getValues();
    const norm = x => String(x).trim().toLowerCase();
    if (rows.some(r => r[4] === true && norm(r[0]) === norm(name) && (method === 'Email' ? norm(r[2]) === norm(email) : String(r[1]).replace(/[\s()-]/g,'') === mobile))) return reply({success:false,message:'You already have an active listing.'});
    const free = rows.findIndex(r => !r[0] && !r[1] && !r[2] && !r[3] && r[4] !== true && !r[5] && !r[6]);
    const row = free >= 0 ? free+2 : Math.max(2,sheet.getLastRow()+1);
    if (row > sheet.getMaxRows()) return reply({success:false,message:'Directory full. Contact the league administrator.'});
    const safe = x => x ? "'" + x : '';
    sheet.getRange(row,1,1,7).setValues([[safe(name),method==='Email'?'':safe(mobile),method==='Email'?safe(email):'',method,true,rating,gender]]);
    SpreadsheetApp.flush();
    return reply({success:true,message:'Your interest has been registered.'});
  } catch(err) { return reply({success:false,message:'Registration unavailable. Please try again.'}); }
  finally { if(lock && lock.hasLock()) lock.releaseLock(); }
}
