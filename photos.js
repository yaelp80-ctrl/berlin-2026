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

  /* המפתח הוא מזהה המקום. תמונות מהגרסה הקודמת ("מזהה:זמן") – לוקחים את הראשונה */
  async function findKey(id, all) {
    if (all.includes(id)) return id;
    return all.filter(k => k.startsWith(id + ":")).sort()[0] || null;
  }

  const urls = [];
  async function mount() {
    const slots = [...document.querySelectorAll(".ph1[data-ph1]")]; if (!slots.length) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const all = (await keys()).map(String);
    for (const el of slots) {
      const k = await findKey(el.dataset.ph1, all);
      const b = k && await get(k);
      if (b) { const u = URL.createObjectURL(b); urls.push(u); el.innerHTML = `<img src="${u}" alt="">`; el.classList.add("has"); el.dataset.k = k; }
      else { el.classList.remove("has"); delete el.dataset.k; el.textContent = "📷 להוסיף תמונה"; }
    }
  }

  function pick(id) {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
      const all = (await keys()).map(String);
      for (const k of all) if (k === id || k.startsWith(id + ":")) await del(k);
      await put(id, await shrink(f)); hide(); toast("התמונה נשמרה 📸"); mount();
    };
    inp.click();
  }

  async function show(id, k) {
    const b = await get(k); if (!b) return;
    const u = URL.createObjectURL(b);
    let v = $("#phview"); if (!v) { v = document.createElement("div"); v.id = "phview"; document.body.appendChild(v); }
    v.innerHTML = `<img src="${u}" alt=""><div class="phbar"><button class="btn" data-phclose="1">✕ סגירה</button><button class="btn" data-phswap="${id}">🔄 להחליף</button><button class="btn" data-phdel="${id}">🗑️ מחיקה</button></div>`;
    v.dataset.url = u; v.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function hide() { const v = $("#phview"); if (!v) return; v.classList.remove("on"); document.body.style.overflow = "";
    if (v.dataset.url) URL.revokeObjectURL(v.dataset.url); }

  document.addEventListener("click", async e => {
    const s = e.target.closest(".ph1[data-ph1]");
    if (s) return s.dataset.k ? show(s.dataset.ph1, s.dataset.k) : pick(s.dataset.ph1);
    if (e.target.closest("[data-phclose]") || e.target.id === "phview") return hide();
    const sw = e.target.closest("[data-phswap]"); if (sw) return pick(sw.dataset.phswap);
    const d = e.target.closest("[data-phdel]");
    if (d) {
      if (!d.classList.contains("sure")) { d.classList.add("sure"); d.textContent = "🗑️ בטוח?"; return; }
      const id = d.dataset.phdel, all = (await keys()).map(String);
      for (const k of all) if (k === id || k.startsWith(id + ":")) await del(k);
      hide(); mount();
    }
  });

  const css = document.createElement("style");
  css.textContent = `.ph1{display:block;width:100%;margin-top:10px;padding:10px;border-radius:14px;border:1.5px dashed #fff4;background:transparent;color:inherit;font-size:13px;cursor:pointer;opacity:.7}
.ph1.has{padding:0;border:0;opacity:1;overflow:hidden;box-shadow:0 4px 14px #0006}
.ph1 img{display:block;width:100%;max-height:320px;object-fit:cover}
#phview{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;padding:10px}
#phview.on{display:flex}
#phview img{max-width:100%;max-height:calc(100% - 90px);object-fit:contain}
.phbar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center}`;
  document.head.appendChild(css);

  window.PHOTOS = { mount };
})();
