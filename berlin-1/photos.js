/* תמונה אחת לכל מקום שעשינו (בימים שעברו) – נשמרת רק בטלפון (IndexedDB) */
(() => {
  const $ = s => document.querySelector(s);
  const mem = new Map();
  const open = () => new Promise((res, rej) => {
    if (window.DEMO || !window.indexedDB) return res(null);
    const r = indexedDB.open("berlin-photos", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("p");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  let dbp = null; const db = () => (dbp = dbp || open().catch(() => null));
  const tx = async (mode, fn) => { const d = await db(); if (!d) return fn(null);
    return new Promise((res, rej) => { const t = d.transaction("p", mode), st = t.objectStore("p"), q = fn(st);
      t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  const put = (k, v) => tx("readwrite", st => st ? st.put(v, k) : mem.set(k, v));
  const del = k => tx("readwrite", st => st ? st.delete(k) : mem.delete(k));
  const keys = async () => { const r = await tx("readonly", st => st ? st.getAllKeys() : null); return r || [...mem.keys()]; };
  const get = async k => { const r = await tx("readonly", st => st ? st.get(k) : null); return r || mem.get(k); };
  const toast = m => window.APP && window.APP.toast && window.APP.toast(m);

  async function shrink(file) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const sc = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(b => r(b || file), "image/jpeg", 0.8));
    } catch { return file; }
  }

  /* כמה תמונות לכל מקום: מפתח "מזהה" (הראשונה מהגרסה הקודמת) או "מזהה:זמן" */
  const keysOf = (id, all) => all.filter(k => k === id || k.startsWith(id + ":")).sort((a, b) => (a === id ? -1 : b === id ? 1 : a < b ? -1 : 1));

  /* ---------- שרת: תמונות בגוגל דרייב, רק עם הקוד המשפחתי ---------- */
  const famKey = () => localStorage.getItem("berlin.famkey") || "kay2026"; /* בלי בקשת קוד – כל מי שיש לו את הקישור רואה */
  /* המשתמש נשמר באפליקציה כ-JSON ("\"yael\""), אז קוראים אותו בזהירות */
  const me = () => { const v = localStorage.getItem("berlin.user") || ""; try { return JSON.parse(v) || ""; } catch { return v; } };
  const canEdit = () => false; /* ברלין 1: גרסה סופית, בלי עריכה */
  /* תמונה מהשרת: נטענת פעם אחת ונשמרת בטלפון (Cache), כדי לא להוריד שוב */
  const cloudUrls = {};
  async function cloudUrl(id) {
    if (cloudUrls[id]) return cloudUrls[id];
    const req = new Request(location.origin + "/__cloudphoto/" + id);
    let c = null; try { c = await caches.open("berlin-cloudphotos"); } catch {}
    let res = c && await c.match(req);
    if (!res) {
      /* עד 3 ניסיונות – השרת לפעמים עמוס */
      let r = null;
      for (let i = 0; i < 3 && !(r && r.ok); i++) {
        if (i) await new Promise(ok => setTimeout(ok, 1500 * i));
        r = await fetch(`${window.SYNC_URL}?action=img&key=${encodeURIComponent(famKey())}&id=${encodeURIComponent(id)}`, { cache: "no-store" }).then(r => r.json()).catch(() => null);
        if (r && !r.ok && r.error !== "code") break;
      }
      if (!r || !r.ok) return "";
      const bin = atob(r.data), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      res = new Response(new Blob([arr], { type: "image/jpeg" }));
      if (c) await c.put(req, res.clone());
    }
    return (cloudUrls[id] = URL.createObjectURL(await res.blob()));
  }
  let cloud = null, cloudAt = 0, cloudBad = false;
  /* ברלין 1: רשימת התמונות נשמרת בטלפון – נפתח מיד, בלי לחכות לשרת */
  try { cloud = JSON.parse(localStorage.getItem("berlin1.photolist") || "null"); } catch {}
  let refreshed = false;
  async function loadCloud(force) {
    if (!window.SYNC_URL || !famKey()) return cloud;
    if (cloud && !force) { if (!refreshed) { refreshed = true; loadCloud(true).then(() => { mount(); saveAll(); }); } return cloud; }
    try {
      const r = await fetch(`${window.SYNC_URL}?action=photos&key=${encodeURIComponent(famKey())}&_=${Date.now()}${Math.random().toString(36).slice(2, 6)}`, { cache: "no-store" }).then(r => r.json());
      if (r.ok) { cloud = r.photos; cloudAt = Date.now(); cloudBad = false; try { localStorage.setItem("berlin1.photolist", JSON.stringify(cloud)); } catch {} }
      else if (r.error === "code") { cloudBad = true; cloud = null; }
    } catch {}
    return cloud;
  }
  const b64 = blob => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
  const post = body => fetch(window.SYNC_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(r => r.json());
  const atOf = k => { const m = String(k).match(/:(\d+)/); return m ? +m[1] : 0; };

  /* מעלה לשרת את כל התמונות שעדיין רק בטלפון */
  let uploading = false;
  async function uploadLocal() {
    if (uploading || !famKey() || !canEdit()) return;
    const all = (await keys()).map(String); if (!all.length) return;
    uploading = true; let n = 0, fail = 0;
    for (const k of all) {
      toast(`מעלה תמונות לשרת… ${n + fail + 1}/${all.length}`);
      try {
        const b = await get(k); if (!b) { await del(k); continue; }
        const item = k.split(":")[0];
        const r = await post({ action: "photo", key: famKey(), item, at: atOf(k) || Date.now(), name: `${item}-${n + 1}`, by: me(), data: await b64(b) });
        if (r.ok) { await del(k); n++; } else { fail++; if (r.error === "code") break; }
      } catch { fail++; }
    }
    uploading = false;
    toast(fail ? `הועלו ${n} תמונות · ${fail} לא הצליחו – ננסה שוב אחר כך` : `☁️ כל ${n} התמונות הועלו לשרת`);
    await loadCloud(true); mount();
  }

  /* טעינה בתור: רק תמונות שקרובות למסך, ולא יותר מ-3 בבת אחת (אחרת השרת לא עומד בזה ויוצאים מלבנים ריקים) */
  const queue = [], busy = { n: 0 };
  function pump() {
    while (busy.n < 3 && queue.length) {
      const img = queue.shift(); if (!img.isConnected || img.src) continue;
      busy.n++; img.closest(".phi")?.classList.add("loading");
      cloudUrl(img.dataset.cid).then(u => {
        img.closest(".phi")?.classList.remove("loading");
        if (u) img.src = u; else img.closest(".phi")?.classList.add("failed");
      }).finally(() => { busy.n--; pump(); });
    }
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    if (!queue.includes(e.target)) { queue.push(e.target); pump(); }
  }), { rootMargin: "600px 0px" });

  const urls = [];
  async function mount() {
    const boxes = [...document.querySelectorAll(".phs[data-ph1]")]; if (!boxes.length) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const all = (await keys()).map(String), cl = await loadCloud();
    for (const box of boxes) {
      const id = box.dataset.ph1, tiles = [];
      for (const p of (cl || []).filter(p => p.item === id))
        tiles.push(`<button class="phi" data-phc="${p.id}"><img data-cid="${p.id}" alt=""></button>`);
      for (const k of keysOf(id, all)) { const b = await get(k); if (!b) continue; const u = URL.createObjectURL(b); urls.push(u);
        tiles.push(`<button class="phi local" data-phk="${k}"><img src="${u}" alt=""></button>`); }
      if (!box.isConnected) continue;
      box.innerHTML = `${tiles.length ? `<div class="phgrid n${Math.min(tiles.length, 3)}">${tiles.join("")}</div>` : ""}
        ${canEdit() ? `<button class="phadd" data-phadd="${id}">📷 ${tiles.length ? "להוסיף עוד תמונות" : "להוסיף תמונות"}</button>` : ""}`;
    }
    /* טוענים את תמונות השרת (אחת אחרי השנייה, מהשמורות בטלפון קודם) */
    document.querySelectorAll("img[data-cid]:not([src])").forEach(img => io.observe(img));
    /* שורת מצב מעל הרשימה: קוד משפחתי / העלאה */
    const bar = $("#phbar"); if (!bar) return;
    if (!window.SYNC_URL) { bar.innerHTML = ""; return; }
    if (!famKey() || cloudBad) bar.innerHTML = `<button class="phadd" data-famkey="1">🔑 ${cloudBad ? "הקוד המשפחתי לא נכון – להקליד שוב" : "להקליד קוד משפחתי כדי לראות את התמונות"}</button>`;
    else if (all.length && canEdit()) bar.innerHTML = `<button class="phadd" data-phup="1">☁️ להעלות לשרת ${all.length} תמונות מהטלפון</button>`;
    else bar.innerHTML = "";
  }

  function pick(id) {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true;
    inp.onchange = async () => {
      const fs = [...inp.files]; if (!fs.length) return;
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
      let n = 0; for (const f of fs) { await put(`${id}:${Date.now()}-${n++}`, await shrink(f)); }
      toast(n === 1 ? "התמונה נשמרה 📸" : `${n} תמונות נשמרו 📸`); await mount();
      if (famKey() && !cloudBad) uploadLocal();
    };
    inp.click();
  }

  async function show(k, cloudId) {
    let src;
    if (cloudId) { src = await cloudUrl(cloudId); if (!src) return; }
    else { const b = await get(k); if (!b) return; src = URL.createObjectURL(b); }
    let v = $("#phview"); if (!v) { v = document.createElement("div"); v.id = "phview"; document.body.appendChild(v); }
    v.innerHTML = `<img src="${src}" alt=""><div class="phbar"><button class="btn" data-phclose="1">✕ סגירה</button>${canEdit() ? `<button class="btn" data-phdel="${cloudId ? "c:" + cloudId : k}">🗑️ למחוק את התמונה</button>` : ""}</div>`;
    v.dataset.url = cloudId ? "" : src; v.classList.add("on"); document.body.style.overflow = "hidden";
    /* כפתור "חזור" של הטלפון יסגור את התמונה במקום לצאת מהאפליקציה */
    if (!history.state?.phview) history.pushState({ phview: 1 }, "");
  }
  /* סגירה מתוך האפליקציה – חוזרים צעד אחד בהיסטוריה, וזה סוגר דרך popstate */
  function close() { if (history.state?.phview) history.back(); else hide(); }
  addEventListener("popstate", () => { if ($("#phview.on")) hide(); });
  function hide() { const v = $("#phview"); if (!v) return; v.classList.remove("on"); document.body.style.overflow = "";
    if (v.dataset.url) URL.revokeObjectURL(v.dataset.url); }

  document.addEventListener("click", async e => {
    const a = e.target.closest("[data-phadd]"); if (a) return pick(a.dataset.phadd);
    if (e.target.closest("[data-phup]")) return uploadLocal();
    if (e.target.closest("[data-famkey]")) {
      const c = prompt("הקוד המשפחתי לתמונות:"); if (!c) return;
      localStorage.setItem("berlin.famkey", c.trim()); cloudBad = false; await loadCloud(true);
      toast(cloudBad ? "הקוד לא נכון 🙈" : "הקוד נשמר ✓"); return mount();
    }
    const c = e.target.closest("[data-phc]");
    if (c) { if (c.classList.contains("failed")) { c.classList.remove("failed"); const im = c.querySelector("img"); queue.push(im); pump(); return; } return show(null, c.dataset.phc); }
    const t = e.target.closest("[data-phk]"); if (t) return show(t.dataset.phk);
    if (e.target.closest("[data-phclose]") || e.target.id === "phview") return close();
    const d = e.target.closest("[data-phdel]");
    if (d) {
      if (!d.classList.contains("sure")) { d.classList.add("sure"); d.textContent = "🗑️ בטוח?"; return; }
      const k = d.dataset.phdel;
      if (k.startsWith("c:")) {
        const r = await post({ action: "photodel", key: famKey(), id: k.slice(2), by: me() }).catch(() => ({}));
        if (!r.ok) { toast("המחיקה לא הצליחה – אין חיבור?"); return; }
        cloud = (cloud || []).filter(p => p.id !== k.slice(2));
      } else await del(k);
      close(); mount();
    }
  });

  const css = document.createElement("style");
  css.textContent = `.phgrid{display:grid;gap:6px;margin-top:10px;grid-template-columns:1fr 1fr}
.phgrid .phi:first-child{grid-column:1 / -1}
.phgrid.n1 .phi img{max-height:340px}
.phi.loading{animation:phpulse 1.2s ease-in-out infinite}
@keyframes phpulse{50%{opacity:.5}}
.phi.failed::after{content:"↻ לחצי לנסות שוב";display:block;padding:40px 0;font-size:12px;opacity:.7}
.phi.local{outline:2px dashed #FFD36E99;outline-offset:-2px}
.phi{padding:0;border:0;border-radius:14px;overflow:hidden;background:#0003;cursor:pointer;box-shadow:0 3px 10px #0005}
.phi img{display:block;width:100%;height:100%;max-height:300px;aspect-ratio:4/3;object-fit:cover}
.phgrid .phi:first-child img{aspect-ratio:auto;max-height:340px}
.phadd{display:block;width:100%;margin-top:8px;padding:9px;border-radius:14px;border:1.5px dashed #fff4;background:transparent;color:inherit;font-size:13px;cursor:pointer;opacity:.7}
#phview{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;padding:10px}
#phview.on{display:flex}
#phview img{max-width:100%;max-height:calc(100% - 90px);object-fit:contain}
.phbar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center}`;
  document.head.appendChild(css);

  /* ברלין 1: מורידים פעם אחת את כל התמונות לטלפון, ומאז הן נפתחות מהטלפון בלי אינטרנט */
  let saving = false;
  async function saveAll() {
    if (saving || !cloud || !cloud.length) return; saving = true;
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    let c = null; try { c = await caches.open("berlin-cloudphotos"); } catch {}
    const missing = [];
    for (const p of cloud) if (!c || !(await c.match(new Request(location.origin + "/__cloudphoto/" + p.id)))) missing.push(p.id);
    if (missing.length) {
      let done = 0; const work = missing.slice();
      const worker = async () => { while (work.length) { const id = work.shift(); await cloudUrl(id); done++; if (done % 5 === 0 || done === missing.length) toast(`שומרת תמונות בטלפון… ${done}/${missing.length}`); } };
      await Promise.all([worker(), worker(), worker()]);
      toast("📱 כל התמונות שמורות בטלפון");
    }
    saving = false;
  }
  setTimeout(() => { loadCloud().then(() => saveAll()); }, 1500);
  window.PHOTOS = { mount, uploadLocal };
})();
