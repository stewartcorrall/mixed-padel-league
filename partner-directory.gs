// Deploy as a SEPARATE Apps Script web app, executing as the spreadsheet owner.
function doGet() {
  try {
    const sheet = SpreadsheetApp.openById('1yx2jNjIeJwLMU8yyHf9r9wzoPKAV-ID8k8qmIL3pvAk').getSheetByName('Looking for a Partner');
    const last = sheet.getLastRow();
    const players = [];
    if (last > 1) {
      const rows = sheet.getRange(2,1,last-1,6).getValues();
      for (const [name,mobile,email,method,consent,rating] of rows) {
        if (consent !== true || !String(name).trim()) continue;
        const m = String(method).trim();
        if (!['WhatsApp','Text','Email'].includes(m)) continue;
        const contact = m === 'Email' ? String(email).trim() : String(mobile).replace(/[\s()-]/g,'');
        if (m === 'Email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) : !/^\+?\d{7,15}$/.test(contact)) continue;
        const n = Number(rating);
        players.push({name:String(name).trim(),method:m,contact:contact,rating:rating!==''&&Number.isFinite(n)&&n>=1&&n<=7?n:null});
      }
    }
    return ContentService.createTextOutput(JSON.stringify({success:true,players:players})).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({success:false,players:[]})).setMimeType(ContentService.MimeType.JSON);
  }
}