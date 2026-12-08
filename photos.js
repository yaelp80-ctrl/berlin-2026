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
      const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(b => r(b || file), "image/jpeg", 0.85));
    } catch { return file; }
  }

  /* כמה תמונות לכל מקום: מפתח "מזהה" (הראשונה מהגרסה הקודמת) או "מזהה:זמן" */
  const keysOf = (id, all) => all.filter(k => k === id || k.startsWith(id + ":")).sort((a, b) => (a === id ? -1 : b === id ? 1 : a < b ? -1 : 1));

  const urls = [];
  async function mount() {
    const boxes = [...document.querySelectorAll(".phs[data-ph1]")]; if (!boxes.length) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const all = (await keys()).map(String);
    for (const box of boxes) {
      const id = box.dataset.ph1, ks = keysOf(id, all), tiles = [];
      for (const k of ks) { const b = await get(k); if (!b) continue; const u = URL.createObjectURL(b); urls.push(u);
        tiles.push(`<button class="phi" data-phk="${k}" data-id="${id}"><img src="${u}" alt=""></button>`); }
      if (!box.isConnected) continue;
      box.innerHTML = `${tiles.length ? `<div class="phgrid n${Math.min(tiles.length, 3)}">${tiles.join("")}</div>` : ""}
        <button class="phadd" data-phadd="${id}">📷 ${tiles.length ? "להוסיף עוד תמונות" : "להוסיף תמונות"}</button>`;
    }
  }

  function pick(id) {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true;
    inp.onchange = async () => {
      const fs = [...inp.files]; if (!fs.length) return;
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
      let n = 0; for (const f of fs) { await put(`${id}:${Date.now()}-${n++}`, await shrink(f)); }
      toast(n === 1 ? "התמונה נשמרה 📸" : `${n} תמונות נשמרו 📸`); mount();
    };
    inp.click();
  }

  async function show(k) {
    const b = await get(k); if (!b) return;
    const u = URL.createObjectURL(b);
    let v = $("#phview"); if (!v) { v = document.createElement("div"); v.id = "phview"; document.body.appendChild(v); }
    v.innerHTML = `<img src="${u}" alt=""><div class="phbar"><button class="btn" data-phclose="1">✕ סגירה</button><button class="btn" data-phdel="${k}">🗑️ למחוק את התמונה</button></div>`;
    v.dataset.url = u; v.classList.add("on"); document.body.style.overflow = "hidden";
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
    const t = e.target.closest("[data-phk]"); if (t) return show(t.dataset.phk);
    if (e.target.closest("[data-phclose]") || e.target.id === "phview") return close();
    const d = e.target.closest("[data-phdel]");
    if (d) {
      if (!d.classList.contains("sure")) { d.classList.add("sure"); d.textContent = "🗑️ בטוח?"; return; }
      await del(d.dataset.phdel); close(); mount();
    }
  });

  const css = document.createElement("style");
  css.textContent = `.phgrid{display:grid;gap:6px;margin-top:10px;grid-template-columns:1fr 1fr}
.phgrid .phi:first-child{grid-column:1 / -1}
.phgrid.n1 .phi img{max-height:340px}
.phi{padding:0;border:0;border-radius:14px;overflow:hidden;background:#0003;cursor:pointer;box-shadow:0 3px 10px #0005}
.phi img{display:block;width:100%;height:100%;max-height:300px;aspect-ratio:4/3;object-fit:cover}
.phgrid .phi:first-child img{aspect-ratio:auto;max-height:340px}
.phadd{display:block;width:100%;margin-top:8px;padding:9px;border-radius:14px;border:1.5px dashed #fff4;background:transparent;color:inherit;font-size:13px;cursor:pointer;opacity:.7}
#phview{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;padding:10px}
#phview.on{display:flex}
#phview img{max-width:100%;max-height:calc(100% - 90px);object-fit:contain}
.phbar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center}`;
  document.head.appendChild(css);

  window.PHOTOS = { mount };
})();
