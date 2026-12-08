/**
 * ברלין 2026 – שרת הסנכרון
 * מדביקים בגיליון Google:  הרחבות ← Apps Script, ואז פורסים כ"אפליקציית אינטרנט".
 * הגיליון שומר את כל הסימונים המשותפים (ראינו / X / הזזה בין ימים).
 * תמונות: נשמרות בגיליון photos באותו קובץ, ונראות רק עם הקוד המשפחתי.
 */

/** הקוד המשפחתי לתמונות. בגיטהאב (ציבורי) הוא לא כתוב – רק בעותק שבעורך של Apps Script */
const FAMILY_CODE = 'CHANGE_ME';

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
  if (p.action === 'img') return json_(getPhoto_(p.key, p.id));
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
    if (body.action === 'photoreplace') return json_(replacePhoto_(body));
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

/* ---------- תמונות ----------
   נשמרות בגיליון נפרד "photos" באותו קובץ (בלי הרשאות נוספות): שורה לתמונה, והתמונה עצמה
   (JPEG ב-base64) מחולקת לכמה תאים של עד 45,000 תווים. רואים רק עם הקוד המשפחתי. */
const PHOTOS = 'photos', CHUNK = 45000;
/* כל חתיכה נשמרת עם # בהתחלה – אחרת חתיכה שמתחילה ב-= / + / - נהפכת בגיליון לנוסחה ונהרסת */
const toChunks_ = data => { const parts = []; for (let i = 0; i < data.length; i += CHUNK) parts.push('#' + data.slice(i, i + CHUNK)); return parts; };
/* קריאה: מורידים את ה-#. בשורות ישנות בלי #, תא שנהפך לנוסחה – לוקחים את טקסט הנוסחה */
function readChunks_(range) {
  const vals = range.getValues()[0], fs = range.getFormulas()[0];
  return vals.map((v, i) => {
    const f = fs[i];
    if (f) return /^=[+\-]/.test(f) ? f.slice(1) : f;
    const s = String(v); return s.charAt(0) === '#' ? s.slice(1) : s;
  }).join('');
}
function okKey_(k) { return String(k || '').trim().toLowerCase() === FAMILY_CODE.toLowerCase(); }

function photoSheet_() {
  const ss = spreadsheet_();
  let sh = ss.getSheetByName(PHOTOS);
  if (!sh) { sh = ss.insertSheet(PHOTOS); sh.appendRow(['id', 'item', 'at', 'by', 'deleted', 'chunks']); sh.setFrozenRows(1); }
  return sh;
}
function photoRow_(sh, id) {
  const hit = sh.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

/** {key, item, at, by, data(base64 jpeg)} */
function savePhoto_(b) {
  if (!okKey_(b.key)) return { ok: false, error: 'code' };
  const data = String(b.data || ''); if (!data) return { ok: false, error: 'empty' };
  /* בלי כפילויות: אותה תמונה לאותו מקום (גם אם ההעלאה נשלחה פעמיים) – מחזירים את הקיימת */
  const hash = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, data));
  const sh = photoSheet_(), last = sh.getLastRow();
  if (last > 1) {
    const rows = sh.getRange(2, 1, last - 1, 5).getValues();
    for (const r of rows) if (!r[4] && String(r[1]) === String(b.item || '') && String(r[3]).split('|')[1] === hash) return { ok: true, id: String(r[0]), dup: true };
  }
  const parts = toChunks_(data);
  const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  sh.appendRow([id, b.item || '', Number(b.at) || Date.now(), (b.by || '') + '|' + hash, '', parts.length].concat(parts));
  return { ok: true, id: id };
}

function delPhoto_(b) {
  if (!okKey_(b.key)) return { ok: false, error: 'code' };
  const sh = photoSheet_(), row = photoRow_(sh, b.id);
  if (!row) return { ok: false, error: 'not found' };
  const n = Number(sh.getRange(row, 6).getValue()) || 0;
  sh.getRange(row, 5).setValue(new Date());
  if (n) sh.getRange(row, 7, 1, n).clearContent();
  return { ok: true };
}

function listPhotos_(key) {
  if (!okKey_(key)) return { ok: false, error: 'code' };
  const sh = photoSheet_(), last = sh.getLastRow();
  const rows = last > 1 ? sh.getRange(2, 1, last - 1, 5).getValues() : [];
  const photos = rows.filter(r => r[0] && !r[4]).map(r => ({ id: String(r[0]), item: String(r[1]), at: Number(r[2]) || 0 }));
  photos.sort((a, b) => a.at - b.at);
  return { ok: true, photos: photos };
}

function getPhoto_(key, id) {
  if (!okKey_(key)) return { ok: false, error: 'code' };
  const sh = photoSheet_(), row = photoRow_(sh, String(id || ''));
  if (!row) return { ok: false, error: 'not found' };
  const n = Number(sh.getRange(row, 6).getValue()) || 0;
  if (!n) return { ok: false, error: 'deleted' };
  return { ok: true, data: readChunks_(sh.getRange(row, 7, 1, n)) };
}

/** {key, id, data} – מחליף את התמונה באותה שורה (למשל גרסה מוקטנת), בלי לשנות סדר ושיוך */
function replacePhoto_(b) {
  if (!okKey_(b.key)) return { ok: false, error: 'code' };
  const sh = photoSheet_(), row = photoRow_(sh, String(b.id || ''));
  if (!row) return { ok: false, error: 'not found' };
  const data = String(b.data || ''); if (!data) return { ok: false, error: 'empty' };
  const parts = toChunks_(data);
  const old = Number(sh.getRange(row, 6).getValue()) || 0;
  if (old) sh.getRange(row, 7, 1, old).clearContent();
  sh.getRange(row, 6).setValue(parts.length);
  sh.getRange(row, 7, 1, parts.length).setValues([parts]);
  return { ok: true, chunks: parts.length };
}
