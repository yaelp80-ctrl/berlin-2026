/* תמונות מימים שעברו – נשמרות רק בטלפון (IndexedDB), לא עולות לאינטרנט.
   מפתח של תמונה: "<מקום או מספר יום>:<חותמת>". מספר יום = עדיין לא ממוינת. */
(() => {
  const $ = s => document.querySelector(s);
  const T = window.TRIP;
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

  /* תאריך הצילום מתוך ה-EXIF (DateTimeOriginal), ואם אין – תאריך הקובץ */
  async function shotDate(file) {
    try {
      const v = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
      if (v.getUint16(0) === 0xFFD8) {
        let o = 2;
        while (o < v.byteLength - 4) {
          const m = v.getUint16(o), len = v.getUint16(o + 2);
          if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
            const t = o + 10, le = v.getUint16(t) === 0x4949;
            const u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
            const ifd = (start, want) => { const n = u16(start); for (let i = 0; i < n; i++) { const e = start + 2 + i * 12; if (u16(e) === want) return e; } return -1; };
            const ex = ifd(t + u32(t + 4), 0x8769);
            if (ex >= 0) { const e = ifd(t + u32(ex + 8), 0x9003);
              if (e >= 0) { const p = t + u32(e + 8); let s = ""; for (let i = 0; i < 10; i++) s += String.fromCharCode(v.getUint8(p + i));
                if (/^\d{4}:\d\d:\d\d$/.test(s)) return s.replace(/:/g, "-"); } }
            break;
          }
          if ((m & 0xFF00) !== 0xFF00) break;
          o += 2 + len;
        }
      }
    } catch {}
    return new Date(file.lastModified || Date.now()).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
  }

  /* ---------- תצוגה ---------- */
  const urls = [];
  async function mount() {
    const boxes = [...document.querySelectorAll(".phbox[data-phkey]")]; if (!boxes.length) return;
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const all = (await keys()).map(String).sort();
    for (const box of boxes) {
      if (!box.isConnected) continue;
      const key = box.dataset.phkey, ks = all.filter(k => k.startsWith(key + ":"));
      const tray = !!box.dataset.tray;
      if (tray && !ks.length) { box.innerHTML = ""; continue; }
      const tiles = [];
      for (const k of ks) { const b = await get(k); if (!b) continue; const u = URL.createObjectURL(b); urls.push(u);
        tiles.push(`<button class="ph" data-phopen="${k}" style="background-image:url('${u}')" aria-label="תמונה"></button>`); }
      box.innerHTML = (tray ? `<h3 style="margin:14px 0 2px">📥 לא ממוינות (${tiles.length})</h3><div class="muted" style="font-size:12px">לחיצה ארוכה על תמונה וגרירה למקום · או לחיצה רגילה ובחירת מקום</div>` : "")
        + `<div class="phrow">${tiles.join("")}${tray ? "" : `<label class="ph add">＋<small>תמונה</small><input type="file" accept="image/*" multiple data-phadd="${key}" hidden></label>`}</div>`;
    }
  }

  /* ---------- ייבוא: בוחרים הרבה תמונות בבת אחת, והן מתחלקות לימים לפי תאריך הצילום ---------- */
  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem("berlin.ph.seen") || "[]")); } catch { return new Set(); } };
  async function importFiles(files) {
    const s = seen(), days = T.days.map(d => d.date);
    let n = 0, dup = 0, out = 0, i = 0; const per = {};
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    for (const f of files) {
      i++; if (i % 5 === 1) toast(`מייבאת תמונות… ${i}/${files.length}`);
      const fp = `${f.name}|${f.size}|${f.lastModified}`;
      if (s.has(fp)) { dup++; continue; }
      const di = days.indexOf(await shotDate(f));
      if (di < 0) { out++; continue; }
      await put(`${di}:${Date.now()}-${i}`, await shrink(f));
      s.add(fp); n++; per[di] = (per[di] || 0) + 1;
    }
    try { localStorage.setItem("berlin.ph.seen", JSON.stringify([...s])); } catch {}
    const where = Object.keys(per).map(d => `${T.days[d].name.replace("יום ", "")} ${per[d]}`).join(" · ");
    toast(`יובאו ${n} תמונות${where ? " (" + where + ")" : ""}${dup ? ` · ${dup} כבר היו` : ""}${out ? ` · ${out} לא מימי הטיול` : ""}`);
    mount();
  }
  function pickImport() {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true;
    inp.onchange = () => inp.files.length && importFiles([...inp.files]); inp.click();
  }

  /* ---------- העברה של תמונה למקום אחר ---------- */
  async function moveTo(k, target) {
    if (String(k).startsWith(target + ":")) return;
    const b = await get(k); if (!b) return;
    await put(`${target}:${String(k).split(":").slice(1).join(":")}`, b); await del(k);
  }
  const targets = () => [...document.querySelectorAll("[data-drop]")].map(el => ({ id: el.dataset.drop,
    name: el.dataset.tray ? "📥 לא ממוינות" : el.querySelector(".pastt")?.textContent.trim() }));

  async function show(k) {
    const b = await get(k); if (!b) return;
    const u = URL.createObjectURL(b);
    let v = $("#phview"); if (!v) { v = document.createElement("div"); v.id = "phview"; document.body.appendChild(v); }
    const cur = String(k).split(":")[0];
    v.innerHTML = `<img src="${u}" alt=""><div class="phmove">${targets().filter(t => t.id !== cur).map(t => `<button class="btn" data-phto="${t.id}" data-k="${k}">➜ ${t.name}</button>`).join("")}</div>
      <div class="phbar"><button class="btn" data-phclose="1">✕ סגירה</button><button class="btn" data-phdel="${k}">🗑️ מחיקה</button></div>`;
    v.dataset.url = u; v.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function hide() { const v = $("#phview"); if (!v) return; v.classList.remove("on"); document.body.style.overflow = "";
    if (v.dataset.url) URL.revokeObjectURL(v.dataset.url); }

  /* גרירה: לחיצה ארוכה על תמונה, גוררים ומשחררים על מקום */
  let drag = null, justDragged = false;
  document.addEventListener("pointerdown", e => {
    const ph = e.target.closest(".ph[data-phopen]"); if (!ph) return;
    const st = { ph, x: e.clientX, y: e.clientY, on: false };
    st.timer = setTimeout(() => {
      st.on = true; navigator.vibrate && navigator.vibrate(20);
      const g = ph.cloneNode(); g.className = "ph phghost"; g.style.left = st.x + "px"; g.style.top = st.y + "px";
      document.body.appendChild(g); st.g = g; ph.classList.add("lifting");
    }, 350);
    drag = st;
  });
  document.addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { clearTimeout(drag.timer); drag = null; } return; }
    drag.g.style.left = e.clientX + "px"; drag.g.style.top = e.clientY + "px";
    document.querySelectorAll(".dropover").forEach(x => x.classList.remove("dropover"));
    drag.g.style.display = "none"; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-drop]"); drag.g.style.display = "";
    t && t.classList.add("dropover");
    const m = 70; if (e.clientY < m) scrollBy(0, -12); else if (e.clientY > innerHeight - m) scrollBy(0, 12);
  });
  document.addEventListener("touchmove", e => { if (drag && drag.on) e.preventDefault(); }, { passive: false });
  const endDrag = async () => {
    if (!drag) return; const d = drag; drag = null; clearTimeout(d.timer);
    if (!d.on) return;
    justDragged = true; setTimeout(() => justDragged = false, 400);
    d.g.remove(); d.ph.classList.remove("lifting");
    const t = document.querySelector(".dropover"); document.querySelectorAll(".dropover").forEach(x => x.classList.remove("dropover"));
    if (t) { await moveTo(d.ph.dataset.phopen, t.dataset.drop); mount(); }
  };
  document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);
  document.addEventListener("contextmenu", e => { if (e.target.closest(".ph[data-phopen]")) e.preventDefault(); });

  document.addEventListener("change", async e => {
    const inp = e.target.closest("[data-phadd]"); if (!inp || !inp.files.length) return;
    const key = inp.dataset.phadd, files = [...inp.files];
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    let n = 0;
    for (const f of files) { await put(`${key}:${Date.now()}-${n}`, await shrink(f)); n++; }
    toast(n === 1 ? "התמונה נשמרה 📸" : `${n} תמונות נשמרו 📸`);
    mount();
  });
  document.addEventListener("click", async e => {
    if (e.target.closest("[data-phimport]")) return pickImport();
    const o = e.target.closest("[data-phopen]"); if (o) { if (!justDragged) show(o.dataset.phopen); return; }
    if (e.target.closest("[data-phclose]") || e.target.id === "phview") return hide();
    const to = e.target.closest("[data-phto]"); if (to) { await moveTo(to.dataset.k, to.dataset.phto); hide(); mount(); return; }
    const d = e.target.closest("[data-phdel]");
    if (d) {
      if (!d.classList.contains("sure")) { d.classList.add("sure"); d.textContent = "🗑️ בטוח? ללחוץ שוב"; return; }
      await del(d.dataset.phdel); hide(); mount();
    }
  });

  const css = document.createElement("style");
  css.textContent = `.phrow{display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:2px}
.ph{flex:0 0 72px;width:72px;height:72px;border-radius:12px;border:0;background:#0002 center/cover no-repeat;padding:0;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.ph.add{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:22px;border:2px dashed var(--muted);background:transparent;color:inherit}
.ph.add small{font-size:10px;margin-top:0}
.ph.lifting{opacity:.3}
.phghost{position:fixed;z-index:70;transform:translate(-50%,-60%) scale(1.15);box-shadow:0 8px 24px #0008;pointer-events:none}
.pastit{padding:10px 6px;border-bottom:1px solid #8883;border-radius:12px;transition:background .15s}
.pastit:last-child{border-bottom:0}
.pastt{display:flex;gap:8px;align-items:center;font-weight:600}
.dropover{background:#FFD36E33;outline:2px solid var(--gold)}
.tray{border-radius:12px;padding:0 6px}
#phview{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;padding:10px}
#phview.on{display:flex}
#phview img{max-width:100%;max-height:calc(100% - 190px);object-fit:contain}
.phmove{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px;max-height:110px;overflow:auto}
.phbar{display:flex;gap:10px;margin-top:10px}`;
  document.head.appendChild(css);

  window.PHOTOS = { mount };
})();
