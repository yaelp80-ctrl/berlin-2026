/* תמונות מימים שעברו – נשמרות רק בטלפון (IndexedDB), לא עולות לאינטרנט */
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

  /* מקטינים ל-1600 פיקסל כדי לא למלא את הטלפון */
  async function shrink(file) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(b => r(b || file), "image/jpeg", 0.85));
    } catch { return file; }
  }

  const urls = [];
  async function mount() {
    const boxes = [...document.querySelectorAll(".phbox[data-phkey]")]; if (!boxes.length) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const all = (await keys()).map(String).sort();
    for (const box of boxes) {
      if (!box.isConnected) continue;
      const key = box.dataset.phkey, ks = all.filter(k => k.startsWith(key + ":"));
      if (box.dataset.onlyif && !ks.length) { box.innerHTML = ""; continue; }
      const tiles = [];
      for (const k of ks) { const b = await get(k); if (!b) continue; const u = URL.createObjectURL(b); urls.push(u);
        tiles.push(`<button class="ph" data-phopen="${k}" style="background-image:url('${u}')" aria-label="תמונה"></button>`); }
      box.innerHTML = `${box.dataset.title ? `<h3 style="margin:16px 0 4px">${box.dataset.title}</h3>` : ""}<div class="phrow">${tiles.join("")}${box.dataset.onlyif ? "" : `<label class="ph add">＋<small>תמונה</small><input type="file" accept="image/*" multiple data-phadd="${key}" hidden></label>`}</div>`;
    }
  }

  async function show(k) {
    const b = await get(k); if (!b) return;
    const u = URL.createObjectURL(b);
    let v = $("#phview"); if (!v) { v = document.createElement("div"); v.id = "phview"; document.body.appendChild(v); }
    v.innerHTML = `<img src="${u}" alt=""><div class="phbar"><button class="btn" data-phclose="1">✕ סגירה</button><button class="btn" data-phdel="${k}">🗑️ מחיקה</button></div>`;
    v.dataset.url = u; v.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function hide() { const v = $("#phview"); if (!v) return; v.classList.remove("on"); document.body.style.overflow = "";
    if (v.dataset.url) URL.revokeObjectURL(v.dataset.url); }

  document.addEventListener("change", async e => {
    const inp = e.target.closest("[data-phadd]"); if (!inp || !inp.files.length) return;
    const key = inp.dataset.phadd, files = [...inp.files];
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    let n = 0;
    for (const f of files) { await put(`${key}:${Date.now()}-${n}`, await shrink(f)); n++; }
    window.APP && window.APP.toast && window.APP.toast(n === 1 ? "התמונה נשמרה 📸" : `${n} תמונות נשמרו 📸`);
    mount();
  });
  document.addEventListener("click", async e => {
    const o = e.target.closest("[data-phopen]"); if (o) return show(o.dataset.phopen);
    if (e.target.closest("[data-phclose]") || e.target.id === "phview") return hide();
    const d = e.target.closest("[data-phdel]");
    if (d) {
      if (!d.classList.contains("sure")) { d.classList.add("sure"); d.textContent = "🗑️ בטוח? ללחוץ שוב"; return; }
      await del(d.dataset.phdel); hide(); mount();
    }
  });

  const css = document.createElement("style");
  css.textContent = `.phrow{display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:2px}
.ph{flex:0 0 72px;width:72px;height:72px;border-radius:12px;border:0;background:#0002 center/cover no-repeat;padding:0;cursor:pointer}
.ph.add{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:26px;border:2px dashed var(--muted);background:transparent;color:inherit}
.ph.add{font-size:22px}
.ph.add small{font-size:10px;margin-top:0}
.pastit{padding:10px 2px;border-bottom:1px solid #8883}
.pastt{display:flex;gap:8px;align-items:center;font-weight:600}
.pastit:last-child{border-bottom:0}
#phview{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center}
#phview.on{display:flex}
#phview img{max-width:100%;max-height:calc(100% - 80px);object-fit:contain}
.phbar{display:flex;gap:10px;margin-top:12px}`;
  document.head.appendChild(css);

  window.PHOTOS = { mount };
})();
