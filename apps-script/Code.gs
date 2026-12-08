/**
 * ברלין 2026 – שרת הסנכרון
 * מדביקים בגיליון Google:  הרחבות ← Apps Script, ואז פורסים כ"אפליקציית אינטרנט".
 * הגיליון שומר את כל הסימונים המשותפים (ראינו / X / הזזה בין ימים).
 * תמונות: נשמרות בגוגל דרייב בתיקייה Claude/ברלין 2026 – תמונות, ונראות רק עם הקוד המשפחתי.
 */

/** הקוד המשפחתי לתמונות. בגיטהאב (ציבורי) הוא לא כתוב – רק בעותק שבעורך של Apps Script */
const FAMILY_CODE = 'CHANGE_ME';
const PHOTO_FOLDER = 'ברלין 2026 – תמונות';

const SHEET = 'sync';

/** מוצא את הגיליון – גם אם הסקריפט נוצר מחוץ לגיליון (אז הוא יוצר אחד ושומר אותו) */
function spreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('ברלין 2026 – סנכרון');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function sheet_() {
  const ss = spreadsheet_();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['key', 'value', 't', 'by', 'updated']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function readAll_() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const out = {};
  rows.forEach(r => { if (r[0] && String(r[0]).indexOf('photo:') !== 0) out[r[0]] = { v: JSON.parse(r[1] || 'null'), t: Number(r[2]) || 0 }; });
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** קריאה: כל המצב, או סטטוס טיסה */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'flight') return json_(flight_(p.code));
  if (p.action === 'photos') return json_(listPhotos_(p.key));
  return json_({ ok: true, data: readAll_(), now: Date.now() });
}

/** כתיבה: {by, changes:{key:{v,t}}} – השינוי החדש יותר מנצח */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.action === 'photo') return json_(savePhoto_(body));
    if (body.action === 'photodel') return json_(delPhoto_(body));
    const changes = body.changes || {};
    const sh = sheet_();
    const values = sh.getDataRange().getValues();
    const rowOf = {};
    values.forEach((r, i) => { if (i > 0 && r[0]) rowOf[r[0]] = i + 1; });
    const stamp = new Date();
    Object.keys(changes).forEach(k => {
      const c = changes[k];
      const row = rowOf[k];
      if (row) {
        const curT = Number(values[row - 1][2]) || 0;
        if (c.t >= curT) sh.getRange(row, 2, 1, 4).setValues([[JSON.stringify(c.v), c.t, body.by || '', stamp]]);
      } else {
        sh.appendRow([k, JSON.stringify(c.v), c.t, body.by || '', stamp]);
        rowOf[k] = sh.getLastRow();
      }
    });
    return json_({ ok: true, data: readAll_(), now: Date.now() });
  } finally {
    lock.releaseLock();
  }
}

/** סטטוס טיסה מלוח הטיסות של רשות שדות התעופה (data.gov.il) */
const FLIGHTS_RESOURCE = 'e83f763b-b7d7-479e-b172-ae981ddc6de5';

function flightsResource_() {
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty('FLIGHTS_RESOURCE');
  if (saved) return saved;
  try { // בדיקה שהמשאב הקבוע קיים, אחרת חיפוש
    const t = JSON.parse(UrlFetchApp.fetch('https://data.gov.il/api/3/action/datastore_search?limit=1&resource_id=' + FLIGHTS_RESOURCE, { muteHttpExceptions: true }).getContentText());
    if (t.success) { props.setProperty('FLIGHTS_RESOURCE', FLIGHTS_RESOURCE); return FLIGHTS_RESOURCE; }
  } catch (e) {}
  const s = JSON.parse(UrlFetchApp.fetch('https://data.gov.il/api/3/action/package_search?q=flydata', { muteHttpExceptions: true }).getContentText());
  for (const pkg of (s.result || {}).results || []) {
    for (const r of pkg.resources || []) if (r.datastore_active) { props.setProperty('FLIGHTS_RESOURCE', r.id); return r.id; }
  }
  return FLIGHTS_RESOURCE;
}

function flight_(code) {
  const m = String(code || '').toUpperCase().match(/^([A-Z0-9]{2})(\d+)$/);
  if (!m) return { ok: false };
  const cache = CacheService.getScriptCache();
  const hit = cache.get('f:' + code);
  if (hit) return JSON.parse(hit);
  try {
    const url = 'https://data.gov.il/api/3/action/datastore_search?limit=20&resource_id=' + flightsResource_() +
      '&filters=' + encodeURIComponent(JSON.stringify({ CHOPER: m[1], CHFLTN: m[2] }));
    let res = JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText());
    let recs = (res.result || {}).records || [];
    if (!recs.length) { // מספר טיסה לפעמים נשמר כמספר ולא כטקסט
      const url2 = 'https://data.gov.il/api/3/action/datastore_search?limit=50&resource_id=' + flightsResource_() + '&q=' + encodeURIComponent(m[2]);
      res = JSON.parse(UrlFetchApp.fetch(url2, { muteHttpExceptions: true }).getContentText());
      recs = ((res.result || {}).records || []).filter(r => r.CHOPER === m[1] && String(r.CHFLTN).replace(/^0+/, '') === m[2]);
    }
    const out = { ok: true, at: Date.now(), records: recs.map(r => ({
      scheduled: r.CHSTOL, estimated: r.CHPTOL, terminal: r.CHTERM, counter: r.CHCINT, zone: r.CHCKZN,
      status: r.CHRMINH, statusEn: r.CHRMINE, direction: r.CHAORD
    })) };
    cache.put('f:' + code, JSON.stringify(out), 300);
    return out;
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

/* ---------- תמונות ---------- */
function okKey_(k) { return String(k || '').trim().toLowerCase() === FAMILY_CODE.toLowerCase(); }

/** התיקייה Claude/ברלין 2026 – תמונות בדרייב (נוצרת בפעם הראשונה) */
function photoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const roots = DriveApp.getRootFolder().getFoldersByName('Claude');
  const claude = roots.hasNext() ? roots.next() : DriveApp.getRootFolder().createFolder('Claude');
  const subs = claude.getFoldersByName(PHOTO_FOLDER);
  const f = subs.hasNext() ? subs.next() : claude.createFolder(PHOTO_FOLDER);
  props.setProperty('PHOTO_FOLDER_ID', f.getId());
  return f;
}

/** {key, item, at, name, data(base64 jpeg)} → נשמר בדרייב + שורה בגיליון */
function savePhoto_(b) {
  if (!okKey_(b.key)) return { ok: false, error: 'code' };
  const blob = Utilities.newBlob(Utilities.base64Decode(b.data), 'image/jpeg', (b.name || ('photo-' + Date.now())) + '.jpg');
  const file = photoFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  file.setDescription(b.item || '');
  sheet_().appendRow(['photo:' + file.getId(), JSON.stringify({ item: b.item, at: b.at || Date.now() }), Date.now(), b.by || '', new Date()]);
  return { ok: true, id: file.getId() };
}

function delPhoto_(b) {
  if (!okKey_(b.key)) return { ok: false, error: 'code' };
  const sh = sheet_(), values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === 'photo:' + b.id) {
      sh.getRange(i + 1, 2, 1, 3).setValues([['null', Date.now(), b.by || '']]);
      try { DriveApp.getFileById(b.id).setTrashed(true); } catch (e) {}
      return { ok: true };
    }
  }
  return { ok: false, error: 'not found' };
}

function listPhotos_(key) {
  if (!okKey_(key)) return { ok: false, error: 'code' };
  const rows = sheet_().getDataRange().getValues().slice(1);
  const photos = [];
  rows.forEach(r => {
    if (String(r[0]).indexOf('photo:') !== 0) return;
    const v = JSON.parse(r[1] || 'null'); if (!v) return;
    photos.push({ id: String(r[0]).slice(6), item: v.item, at: v.at });
  });
  photos.sort((a, b) => a.at - b.at);
  return { ok: true, photos: photos };
}
