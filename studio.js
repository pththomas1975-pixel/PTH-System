window.addEventListener('DOMContentLoaded', async function() {
  const links = document.querySelector('.links'), rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  function openDb() { return new Promise((res, rej) => { const r = indexedDB.open("PthFormsDB", 1); r.onupgradeneeded = e => e.target.result.createObjectStore("f", { keyPath: "name" }); r.onsuccess = e => res(e.target.result); r.onerror = e => rej(e); }); }
  async function getAll() { const d = await openDb(); return new Promise(res => { const r = d.transaction("f","readonly").objectStore("f").getAll(); r.onsuccess = () => res(r.result||[]); }); }
  async function putDb(o) { const d = await openDb(); return new Promise(res => { const t = d.transaction("f","readwrite"); t.objectStore("f").put(o); t.oncomplete = () => res(); }); }
  async function delDb(n) { const d = await openDb(); return new Promise(res => { const t = d.transaction("f","readwrite"); t.objectStore("f").delete(n); t.oncomplete = () => res(); }); }
  const getCats = () => JSON.parse(localStorage.getItem('pth_doc_cats') || localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
  const saveCats = (c) => localStorage.setItem('pth_doc_cats', JSON.stringify(c));

  const bar = mk('div', 'background:#eff6ff; border:2px solid #2563eb; border-radius:6px; padding:10px; margin-bottom:10px;');
  bar.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#1e3a8a; margin-bottom:6px;', '📂 PTH Formular- & Dokumenten-Zentrale:'));

  // Zeile 1: Kategorie-Filter & Neue Gruppe anlegen
  const rCat = mk('div', 'display:flex; gap:4px; margin-bottom:6px;');
  const catFilter = mk('select', 'margin:0; font-size:11px; font-weight:bold; background:#dbeafe; color:#1e3a8a; flex:1;');
  const newCatInp = mk('input', 'margin:0; width:95px; font-size:11px;'); newCatInp.placeholder = 'Neue Gruppe...';
  const addCatBtn = mk('button', 'padding:0 8px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Gruppe'); addCatBtn.type = 'button';
  rCat.appendChild(catFilter); rCat.appendChild(newCatInp); rCat.appendChild(addCatBtn); bar.appendChild(rCat);

  // Zeile 2: Dokument wählen & Dokument löschen
  const r1 = mk('div', 'display:flex; gap:5px; margin-bottom:6px;');
  const sel = mk('select', 'margin:0; font-weight:bold; flex:1;');
  const bDel = mk('button', 'padding:0 10px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer; font-weight:bold;', '🗑 Löschen'); bDel.type = 'button';
  r1.appendChild(sel); r1.appendChild(bDel); bar.appendChild(r1);

  // Zeile 3: Dokumentname, Ziel-Gruppe & Speichern
  const r2 = mk('div', 'display:flex; gap:4px; margin-bottom:6px;');
  const inpName = mk('input', 'margin:0; flex:1;'); inpName.type = 'text'; inpName.placeholder = 'Name für Dokument...';
  const docCatSel = mk('select', 'margin:0; width:115px; font-size:11px;');
  const bSave = mk('button', 'padding:6px 9px; background:#1e3a8a; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer;', '💾'); bSave.type = 'button'; bSave.title = 'Speichern';
  r2.appendChild(inpName); r2.appendChild(docCatSel); r2.appendChild(bSave); bar.appendChild(r2);

  // Zeile 4: Neues PTH-Formular oder PDF hochladen
  const rNew = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:6px;');
  const bNewNat = mk('button', 'padding:7px 4px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;', '✨ Neues PTH-Formular'); bNewNat.type = 'button';
  const bUp = mk('button', 'padding:7px 4px; background:#d97706; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;', '📄 PDF hochladen'); bUp.type = 'button';
  const fInp = mk('input', 'display:none;'); fInp.type = 'file'; fInp.accept = 'application/pdf,image/*';
  rNew.appendChild(bNewNat); rNew.appendChild(bUp); bar.appendChild(rNew); bar.appendChild(fInp);

  // Zeile 5: Backup auf Stick
  const r3 = mk('div', 'display:flex; gap:5px;');
  const bExp = mk('button', 'flex:1; padding:5px; background:#475569; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '📥 Vorlagen-Backup (.json)'); bExp.type = 'button';
  const bImp = mk('button', 'flex:1; padding:5px; background:#475569; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '📤 Vorlagen laden'); bImp.type = 'button';
  const impInp = mk('input', 'display:none;'); impInp.type = 'file'; impInp.accept = '.json';
  r3.appendChild(bExp); r3.appendChild(bImp); r3.appendChild(impInp); bar.appendChild(r3);
  links.insertBefore(bar, links.firstChild);

  const cPanel = mk('div', 'display:none;');
  const det2 = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Empfänger-E-Mail'));
  if (det2) links.insertBefore(cPanel, det2); else links.appendChild(cPanel);
  const cStage = mk('div', 'display:none; flex-direction:column; align-items:center; gap:20px; width:100%;'); rechts.appendChild(cStage);
  let saved = {}, activeDoc = null, sigImg = "", editMode = false;
  const stdDet = Array.from(links.querySelectorAll('details')).filter(d => !d.innerText.includes('Empfänger-E-Mail'));
  const stdSheet = document.querySelector('.blatt');
  function getFirma() {
    const v = id => document.getElementById(id) ? document.getElementById(id).value.trim() : '';
    const f1 = v('f1') || 'PTH Finanz- und Versicherungsservice GmbH';
    const mode = (document.getElementById('pthStandortMode') ? document.getElementById('pthStandortMode').value : '') || localStorage.getItem('pth_st_mode','pth_gk_b64') || 's1';
    const s1 = [v('f2'), v('f3'), v('f4') ? 'Tel: ' + v('f4') : '', v('f5') ? 'E-Mail: ' + v('f5') : ''].filter(Boolean).join(' · ');
    const s2 = [v('f2_b'), v('f3_b'), v('f4_b') ? 'Tel: ' + v('f4_b') : '', v('f5_b') ? 'E-Mail: ' + v('f5_b') : ''].filter(Boolean).join(' · ');
    let l1 = s1, l2 = '';
    if (mode === 's2' && s2) { l1 = s2; }
    else if (mode === 'both' && s2) { l1 = 'Filiale 1: ' + s1; l2 = 'Filiale 2: ' + s2; }
    return { f1: f1, l1: l1, l2: l2, foot: [f1, l1, l2].filter(Boolean).join(' · ') };
  }
  function refreshCatMenus(selFilter, selDocCat) {
    const cats = getCats();
    catFilter.innerHTML = ''; catFilter.add(new Option('📁 Alle Gruppen', '__ALL__'));
    docCatSel.innerHTML = '';
    cats.forEach(c => { catFilter.add(new Option('🏷 ' + c, c)); docCatSel.add(new Option(c, c)); });
    if (selFilter) catFilter.value = selFilter;
    if (selDocCat && cats.includes(selDocCat)) docCatSel.value = selDocCat;
  }
  async function refresh(sName) {
    const l = await getAll(); saved = {}; l.forEach(i => saved[i.name] = i);
    const fVal = catFilter.value || '__ALL__';
    sel.innerHTML = '';
    
    Object.keys(saved).forEach(k => {
      const dCat = saved[k].category || 'Allgemein';
      if (fVal === '__ALL__' || dCat === fVal) {
        sel.add(new Option((saved[k].docType === 'native' ? '✨ ' : '📄 ') + k + ' [' + dCat + ']', k));
      }
    });
    if (sName && saved[sName]) sel.value = sName;
    if (catFilter.value !== 'SEPA-Abbuchungsauftrag' && sel.options.length > 0 && saved[sel.value]) {
      if (typeof sel.onchange === 'function') sel.onchange();
    }
    if (sName && Array.from(sel.options).some(o => o.value === sName)) sel.value = sName;
  }
  function setMode(cust) {
    stdDet.forEach(d => d.style.display = cust ? 'none' : 'block');
    if (stdSheet) stdSheet.style.display = cust ? 'none' : 'block';
    if (det2) det2.open = !cust;
    cPanel.style.display = cust ? 'block' : 'none'; cStage.style.display = cust ? 'flex' : 'none';
  }
  const renCatBtn = mk('button', 'padding:0 6px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '✏️'); renCatBtn.type = 'button'; renCatBtn.title = 'Gewählte Gruppe umbenennen';
  const delCatBtn = mk('button', 'padding:0 6px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '🗑'); delCatBtn.type = 'button'; delCatBtn.title = 'Gewählte Gruppe löschen';
  rCat.appendChild(renCatBtn); rCat.appendChild(delCatBtn);

  addCatBtn.onclick = () => {
    const nc = newCatInp.value.trim(); if (!nc) return;
    const cats = getCats(); if (!cats.includes(nc)) { cats.push(nc); saveCats(cats); }
    newCatInp.value = ''; refreshCatMenus(nc, nc); refresh(sel.value);
  };
  renCatBtn.onclick = async () => {
    const oldC = catFilter.value;
    if (!oldC || oldC === '__ALL__' || oldC === 'Allgemein') return alert('Bitte zuerst oben eine eigene Gruppe auswählen (nicht "Alle Gruppen" oder "Allgemein").');
    const newC = prompt('Neuer Name für Gruppe "' + oldC + '":', oldC);
    if (!newC || !newC.trim() || newC.trim() === oldC) return;
    const nc = newC.trim();
    const cats = getCats().map(c => c === oldC ? nc : c);
    saveCats(Array.from(new Set(cats)));
    const all = await getAll();
    for (const doc of all) { if (doc.category === oldC) { doc.category = nc; await putDb(doc); } }
    refreshCatMenus(nc, nc); await refresh(sel.value);
    alert('✅ Gruppe umbenannt in "' + nc + '"!');
  };
  delCatBtn.onclick = async () => {
    const oldC = catFilter.value;
    if (!oldC || oldC === '__ALL__' || oldC === 'Allgemein') return alert('Bitte oben die Gruppe auswählen, die gelöscht werden soll ("Allgemein" bleibt immer erhalten).');
    if (!confirm('Gruppe "' + oldC + '" wirklich löschen?\n(Enthaltene Dokumente werden sicher nach "Allgemein" verschoben.)')) return;
    saveCats(getCats().filter(c => c !== oldC));
    const all = await getAll();
    for (const doc of all) { if (doc.category === oldC) { doc.category = 'Allgemein'; await putDb(doc); } }
    refreshCatMenus('__ALL__', 'Allgemein'); await refresh(sel.value);
    alert('🗑 Gruppe "' + oldC + '" wurde gelöscht.');
  };
  catFilter.onchange = () => { activeDoc = null; refresh(''); };

  sel.onchange = () => {
    if (!sel.value || sel.value === '__std__') { activeDoc = null; inpName.value = ''; editMode = false; setMode(true); cPanel.innerHTML = ''; cStage.innerHTML = '<div style="padding:30px;background:#fff;border-radius:10px;color:#475569;font-size:14px;text-align:center;">📂 In dieser Gruppe liegt noch kein Formular.<br>Klicke links auf <b>✨ Neues PTH-Formular</b> oder <b>📄 PDF hochladen</b>.</div>'; }
    else if (saved[sel.value]) {
      activeDoc = JSON.parse(JSON.stringify(saved[sel.value]));
      if (activeDoc.fields) activeDoc.fields.forEach(f => f.val = f.kind === 'check' ? false : '');
      if (activeDoc.blocks) activeDoc.blocks.forEach(b => { b.val = b.kind === 'check' ? false : ''; if (b.kind === 'table') b.rows = [['','',''],['','','']]; });
      sigImg = ''; inpName.value = activeDoc.name; docCatSel.value = activeDoc.category || 'Allgemein'; editMode = false; setMode(true); render();
    }
  };
  bSave.onclick = async () => {
    if (!activeDoc) return alert('Bitte zuerst ein Formular erstellen oder hochladen.');
    const n = inpName.value.trim(); if (!n) return alert('Bitte Dokumentnamen eingeben.');
    const cp = JSON.parse(JSON.stringify(activeDoc)); cp.name = n; cp.category = docCatSel.value || 'Allgemein';
    if (cp.fields) cp.fields.forEach(f => f.val = f.kind === 'check' ? false : '');
    if (cp.blocks) cp.blocks.forEach(b => { b.val = b.kind === 'check' ? false : ''; if (b.kind === 'table') b.rows = [['','',''],['','','']]; });
    await putDb(cp); editMode = false; if (catFilter.value !== '__ALL__') catFilter.value = cp.category; await refresh(n); render(); alert('✅ "' + n + '" in Gruppe "' + cp.category + '" gespeichert!');
  };
  bDel.onclick = async () => {
    const val = sel.value;
    if (!val || val === '__std__') return alert('Das Standard-Formular Wechselkennzeichen bleibt immer erhalten.');
    if (!confirm('Dokument "' + val + '" wirklich dauerhaft löschen?')) return;
    await delDb(val); activeDoc = null; inpName.value = ''; editMode = false;
    await refresh('__std__'); window.pthRefreshStudio = function(){ refreshCatMenus('__ALL__'); refresh(''); }; window.pthRefreshStudio = function(){ refreshCatMenus('__ALL__'); refresh(''); }; setMode(false);
    alert('🗑 Dokument "' + val + '" wurde gelöscht.');
  };
  bExp.onclick = async () => {
    const all = await getAll(); const b = new Blob([JSON.stringify(all)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'PTH-Vorlagen-Backup.json'; a.click();
  };
  bImp.onclick = () => impInp.click();
  impInp.onchange = () => {
    if (!impInp.files || !impInp.files.length) return;
    const r = new FileReader(); r.onload = async e => { try { const arr = JSON.parse(e.target.result); for (const it of arr) await putDb(it); await refresh(sel.value); alert('✅ Vorlagen geladen!'); } catch(err) { alert('Ungültige Datei.'); } }; r.readAsText(impInp.files.item(0));
  };
  bNewNat.onclick = () => {
    activeDoc = {
      docType: 'native', name: 'Neues PTH-Formular', category: docCatSel.value || 'Allgemein', title: 'Formular-Titel', subtitle: 'Untertitel / Betreff', ortDatum: '',
      blocks: [
        { id: 'b1', kind: 'text', label: 'Einleitungstext', text: 'Hiermit beantrage / beauftrage ich folgende Durchführung:' },
        { id: 'b2', kind: 'line', label: 'Versicherungsnehmer / Kunde', val: '' },
        { id: 'b3', kind: 'line', label: 'Polizzennummer / Kennzeichen', val: '' },
        { id: 'b4', kind: 'check', label: 'Vertragsauflösung / Kündigung gewünscht', val: false }
      ]
    };
    sigImg = ''; inpName.value = 'Neues PTH-Formular'; editMode = true; setMode(true); render();
  };
  bUp.onclick = () => fInp.click();
  fInp.onchange = async () => {
    if (!fInp.files || !fInp.files.length) return;
    const file = fInp.files.item(0), cname = file.name.replace(/\.[^/.]+$/, ""), pages = [];
    if (file.type === 'application/pdf') {
      if (!window.pdfjsLib) return alert('PDF-Modul lädt noch, bitte kurz warten.');
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), disableWorker: true }).promise;
      for (let i = 1; i <= pdf.numPages; i++) {
        const pg = await pdf.getPage(i), vp = pg.getViewport({ scale: 1.8 }), cv = document.createElement('canvas');
        cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        pages.push(cv.toDataURL('image/jpeg', 0.85));
      }
    } else { pages.push(await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(file); })); }
    activeDoc = { docType: 'pdf', name: cname, category: docCatSel.value || 'Allgemein', pages: pages, fields: [] }; sigImg = ''; inpName.value = cname; editMode = true; setMode(true); render(); fInp.value = '';
  };
  function addNativeBlock(kind) {
    const nr = activeDoc.blocks.length + 1;
    if (kind === 'text') activeDoc.blocks.push({ id: 'b_' + Date.now(), kind: 'text', label: 'Textabsatz ' + nr, text: 'Bitte Text hier eingeben...' });
    else if (kind === 'line') activeDoc.blocks.push({ id: 'b_' + Date.now(), kind: 'line', label: 'Eingabefeld ' + nr, val: '' });
    else if (kind === 'check') activeDoc.blocks.push({ id: 'b_' + Date.now(), kind: 'check', label: 'Auswahlpunkt ' + nr, val: false });
    else if (kind === 'table') activeDoc.blocks.push({ id: 'b_' + Date.now(), kind: 'table', label: 'Fahrzeugtabelle', rows: [['','',''],['','','']] });
    render();
  }
  function addPdfField(k) {
    const nr = activeDoc.fields.length + 1, lbl = k === 'sig' ? 'Unterschrift Kunde' : (k === 'check' ? 'Auswahl ' + nr : (k === 'firma' ? 'Firmendaten' : 'Eingabefeld ' + nr));
    activeDoc.fields.push({ id: 'f_' + Date.now() + '_' + nr, kind: k, page: 0, x: 15, y: 15 + ((nr * 5) % 60), label: lbl, val: k === 'check' ? false : '' });
    render();
  }
  function render() {
    cPanel.innerHTML = '';
    const tog = mk('button', 'width:100%; padding:9px; border:none; border-radius:5px; font-weight:bold; font-size:12px; cursor:pointer; margin-bottom:8px; color:#fff; background:' + (editMode ? '#d97706' : '#475569') + ';', editMode ? '✅ Bearbeitung beenden (Ausfüll-Modus)' : '✏️ Formular-Bausteine / Felder bearbeiten');
    tog.type = 'button'; tog.onclick = () => { editMode = !editMode; render(); };
    cPanel.appendChild(tog);
    if (activeDoc.docType === 'native') renderNative(); else renderPdf();
  }
  function renderNative() {
    if (editMode) {
      const bt = mk('div', 'background:#fffbeb; border:1.5px solid #f59e0b; border-radius:5px; padding:8px; margin-bottom:8px;');
      bt.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#92400e; margin-bottom:6px;', '➕ Baustein hinzufügen'));
      const gr = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:5px;');
      const b1 = mk('button', 'padding:7px 4px; background:#2563eb; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Eingabezeile'); b1.type='button'; b1.onclick = () => addNativeBlock('line');
      const b2 = mk('button', 'padding:7px 4px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Checkbox (✓)'); b2.type='button'; b2.onclick = () => addNativeBlock('check');
      const b3 = mk('button', 'padding:7px 4px; background:#475569; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Textabsatz'); b3.type='button'; b3.onclick = () => addNativeBlock('text');
      const b4 = mk('button', 'padding:7px 4px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Fahrzeugtabelle'); b4.type='button'; b4.onclick = () => addNativeBlock('table');
      gr.appendChild(b1); gr.appendChild(b2); gr.appendChild(b3); gr.appendChild(b4); bt.appendChild(gr); cPanel.appendChild(bt);

      const hd = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
      hd.appendChild(mk('label', '', 'Formular-Haupttitel:'));
      const it1 = mk('input', ''); it1.type='text'; it1.value=activeDoc.title||''; it1.onkeyup = () => { activeDoc.title = it1.value; drawNativeSheet(); }; hd.appendChild(it1);
      hd.appendChild(mk('label', '', 'Untertitel:'));
      const it2 = mk('input', ''); it2.type='text'; it2.value=activeDoc.subtitle||''; it2.onkeyup = () => { activeDoc.subtitle = it2.value; drawNativeSheet(); }; hd.appendChild(it2);
      cPanel.appendChild(hd);
    }
    const bi = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
    bi.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#0f2942; margin-bottom:6px;', editMode ? '✏️ Bausteine beschriften' : '📝 Formulardaten eingeben'));
    activeDoc.blocks.forEach((blk, idx) => {
      if (editMode) {
        const cd = mk('div', 'background:#fff; border:1px solid #cbd5e1; border-radius:4px; padding:6px; margin-bottom:6px;');
        const tp = mk('div', 'display:flex; gap:4px; margin-bottom:4px;');
        const nb = mk('input', 'margin:0; font-weight:bold; font-size:11px; background:#f1f5f9; flex:1;'); nb.type='text'; nb.value=blk.label; nb.onkeyup = () => { blk.label = nb.value; drawNativeSheet(); };
        const upB = mk('button', 'padding:4px 6px; background:#e2e8f0; border:none; border-radius:4px; cursor:pointer;', '↑'); upB.type='button';
        upB.onclick = () => { if(idx>0){ const t=activeDoc.blocks.item ? activeDoc.blocks.item(idx-1) : activeDoc.blocks[idx-1]; activeDoc.blocks[idx-1]=blk; activeDoc.blocks[idx]=t; render(); } };
        const delB = mk('button', 'padding:4px 7px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer;', '🗑'); delB.type='button';
        delB.onclick = () => { activeDoc.blocks.splice(idx, 1); render(); };
        const dnB = mk('button', 'padding:4px 6px; background:#e2e8f0; border:none; border-radius:4px; cursor:pointer;', '↓'); dnB.type='button';
        dnB.onclick = () => { if(idx < activeDoc.blocks.length - 1){ const t=activeDoc.blocks[idx+1]; activeDoc.blocks[idx+1]=blk; activeDoc.blocks[idx]=t; render(); } };
        tp.appendChild(nb); tp.appendChild(upB); tp.appendChild(dnB); tp.appendChild(delB); cd.appendChild(tp);
        if (blk.kind === 'text') { const tx = mk('input', 'margin:0;'); tx.type='text'; tx.value=blk.text||''; tx.onkeyup = () => { blk.text = tx.value; drawNativeSheet(); }; cd.appendChild(tx); }
        bi.appendChild(cd);
      } else {
        if (blk.kind === 'line') { bi.appendChild(mk('label', '', blk.label + ':')); const vb = mk('input', ''); vb.type='text'; vb.value=blk.val||''; vb.oninput = vb.onkeyup = () => { blk.val = vb.value; drawNativeSheet(); }; bi.appendChild(vb); }
        else if (blk.kind === 'check') { const lb = mk('label', 'margin:6px 0; font-size:12px;'); const ck = mk('input', 'width:auto; margin-right:6px;'); ck.type='checkbox'; ck.checked=!!blk.val; ck.onchange = () => { blk.val = ck.checked; drawNativeSheet(); }; lb.appendChild(ck); lb.appendChild(document.createTextNode(blk.label)); bi.appendChild(lb); }
        else if (blk.kind === 'table') {
          bi.appendChild(mk('label', '', blk.label + ':'));
          Array.from({length: 3}).forEach((_, r) => {
            const g3 = mk('div', 'display:grid; grid-template-columns:1.2fr 1.5fr 0.7fr; gap:4px;');
            ['Marke','FIN','kW'].forEach((ph, c) => { const ci = mk('input', ''); ci.type='text'; ci.placeholder=ph; ci.value=blk.rows[r][c]||''; ci.oninput = ci.onkeyup = () => { blk.rows[r][c] = ci.value; drawNativeSheet(); }; g3.appendChild(ci); });
            bi.appendChild(g3);
          });
        }
      }
    });
    if (!editMode) { bi.appendChild(mk('label', '', 'Ort, Datum (unten links):')); const od = mk('input', ''); od.type='text'; od.value=activeDoc.ortDatum||''; od.oninput = od.onkeyup = () => { activeDoc.ortDatum = od.value; drawNativeSheet(); }; bi.appendChild(od); }
    cPanel.appendChild(bi); drawNativeSheet();
  }
  function drawNativeSheet() {
    Array.from(rechts.children).forEach(ch => { if (ch !== cStage) ch.style.display = 'none'; });
    cStage.style.display = 'flex';
    cStage.innerHTML = '';
    const sheet = mk('div', 'width:210mm; min-height:297mm; background:#fff; padding:15mm 20mm; box-shadow:0 4px 15px rgba(0,0,0,0.2); position:relative; color:#000;');
    const fm = getFirma();
    const top = mk('div', 'display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f2942; padding-bottom:10px; margin-bottom:20px; gap:10px;');
    const lBox = mk('div', 'min-width:50px;'); const srcL = localStorage.getItem('pth_l');
    if (srcL) { const il = mk('img', 'height:55px; max-width:150px; object-fit:contain;'); il.src = srcL; lBox.appendChild(il); }
    const mid = mk('div', 'flex:1; text-align:center;');
    mid.appendChild(mk('strong', 'font-size:15px; color:#0f2942; display:block; margin-bottom:2px;', fm.f1));
    mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', fm.l1));
    mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', fm.l2));
    const rBox = mk('div', 'min-width:50px; text-align:right;'); const srcR = localStorage.getItem('pth_r');
    if (srcR) { const ir = mk('img', 'height:55px; max-width:150px; object-fit:contain;'); ir.src = srcR; rBox.appendChild(ir); }
    top.appendChild(lBox); top.appendChild(mid); top.appendChild(rBox); sheet.appendChild(top);
    sheet.appendChild(mk('h1', 'text-align:center; font-size:20px; margin:8px 0 4px 0;', activeDoc.title || ''));
    sheet.appendChild(mk('h2', 'text-align:center; font-size:14px; margin:0 0 22px 0; color:#1e293b;', activeDoc.subtitle || ''));
    activeDoc.blocks.forEach(blk => {
      if (blk.kind === 'text') sheet.appendChild(mk('p', 'line-height:1.6; font-size:13px; margin:12px 0;', blk.text || ''));
      else if (blk.kind === 'line') { const row = mk('div', 'display:flex; align-items:baseline; margin:12px 0; font-size:13px;'); row.appendChild(mk('span', 'min-width:210px; color:#1e293b;', blk.label + ':')); row.appendChild(mk('span', 'flex:1; border-bottom:1px dotted #000; font-weight:bold; padding:0 6px; min-height:18px;', blk.val || '')); sheet.appendChild(row); }
      else if (blk.kind === 'check') { const row = mk('div', 'display:flex; align-items:center; margin:9px 0; font-size:13px;'); row.appendChild(mk('span', 'width:15px; height:15px; border:1.5px solid #000; display:inline-flex; align-items:center; justify-content:center; font-weight:bold; font-size:12px; margin-right:10px;', blk.val ? '✓' : '')); row.appendChild(mk('span', '', blk.label)); sheet.appendChild(row); }
      else if (blk.kind === 'table') {
        const tbl = mk('table', 'width:100%; border-collapse:collapse; margin:16px 0; font-size:13px;');
        const trH = mk('tr', ''); ['','Art / Marke','Fahrgestellnummer','kW'].forEach(h => trH.appendChild(mk('th', 'font-size:11px; color:#555; text-align:left; padding-bottom:4px;', h))); tbl.appendChild(trH);
        blk.rows.forEach((r, ri) => { const tr = mk('tr', ''); tr.appendChild(mk('td', 'border-bottom:1px solid #000; padding:6px 4px; width:25px;', (ri+1)+'.')); r.forEach(cell => tr.appendChild(mk('td', 'border-bottom:1px solid #000; padding:6px 4px; font-weight:bold;', cell))); tbl.appendChild(tr); });
        sheet.appendChild(tbl);
      }
    });
    const signArea = mk('div', 'display:flex; justify-content:space-between; align-items:flex-end; margin-top:65px;');
    const col1 = mk('div', 'width:42%; border-top:1px solid #000; padding-top:5px; font-size:12px; position:relative;', 'Ort, Datum');
    col1.appendChild(mk('div', 'position:absolute; top:-21px; left:4px; font-weight:bold; font-size:13px;', activeDoc.ortDatum || ''));
    const col2 = mk('div', 'width:42%; border-top:1px solid #000; padding-top:5px; font-size:12px; position:relative;', 'Unterschrift Versicherungsnehmer / Auftraggeber');
    if (sigImg) { const si = mk('img', 'position:absolute; bottom:22px; left:5px; max-height:60px; max-width:210px; pointer-events:none;'); si.src = sigImg; col2.appendChild(si); }
    signArea.appendChild(col1); signArea.appendChild(col2); sheet.appendChild(signArea);
    sheet.appendChild(mk('div', 'position:absolute; bottom:12mm; left:20mm; right:20mm; border-top:1px solid #cbd5e1; padding-top:6px; font-size:10px; color:#475569; text-align:center;', fm.foot));
    cStage.appendChild(sheet);
  }
  function renderPdf() {
    if (editMode) {
      const bt = mk('div', 'background:#fffbeb; border:1.5px solid #f59e0b; border-radius:5px; padding:8px; margin-bottom:8px;');
      bt.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#92400e; margin-bottom:6px;', '➕ Felder auf PDF platzieren'));
      const gr = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:5px;');
      const b1 = mk('button', 'padding:7px 4px; background:#2563eb; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Textfeld'); b1.type='button'; b1.onclick = () => addPdfField('text');
      const b2 = mk('button', 'padding:7px 4px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Häkchen'); b2.type='button'; b2.onclick = () => addPdfField('check');
      const b3 = mk('button', 'padding:7px 4px; background:#16a34a; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Unterschrift'); b3.type='button'; b3.onclick = () => addPdfField('sig');
      const b4 = mk('button', 'padding:7px 4px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Firmendaten'); b4.type='button'; b4.onclick = () => addPdfField('firma');
      gr.appendChild(b1); gr.appendChild(b2); gr.appendChild(b3); gr.appendChild(b4); bt.appendChild(gr); cPanel.appendChild(bt);
    }
    const bi = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
    bi.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#0f2942; margin-bottom:6px;', editMode ? '✏️ Feldnamen anpassen' : '📝 Formulardaten eingeben'));
    activeDoc.fields.forEach(fld => {
      if (editMode) {
        const cd = mk('div', 'background:#fff; border:1px solid #cbd5e1; border-radius:4px; padding:6px; margin-bottom:6px; display:flex; gap:4px;');
        const nb = mk('input', 'margin:0; font-weight:bold; font-size:11px; background:#f1f5f9; flex:1;'); nb.type='text'; nb.value=fld.label; nb.onkeyup = () => { fld.label = nb.value; };
        const db = mk('button', 'padding:4px 7px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer;', '🗑'); db.type='button';
        db.onclick = () => { activeDoc.fields = activeDoc.fields.filter(x => x.id !== fld.id); render(); };
        cd.appendChild(nb); cd.appendChild(db); bi.appendChild(cd);
      } else if (fld.kind === 'text') { bi.appendChild(mk('label', '', fld.label + ':')); const vb = mk('input', ''); vb.type='text'; vb.value=fld.val||''; vb.onkeyup = () => { fld.val = vb.value; const p = cStage.querySelector('[data-id="'+fld.id+'"]'); if(p) p.innerText = fld.val; }; bi.appendChild(vb); }
      else if (fld.kind === 'check') { const lb = mk('label', 'margin:6px 0; font-size:12px;'); const ck = mk('input', 'width:auto; margin-right:6px;'); ck.type='checkbox'; ck.checked=!!fld.val; ck.onchange = () => { fld.val = ck.checked; const p = cStage.querySelector('[data-id="'+fld.id+'"]'); if(p) p.innerText = fld.val ? '✓' : ''; }; lb.appendChild(ck); lb.appendChild(document.createTextNode(fld.label)); bi.appendChild(lb); }
    });
    cPanel.appendChild(bi); cStage.innerHTML = '';
    activeDoc.pages.forEach((im, pIdx) => {
      const pb = mk('div', 'width:210mm; background:#fff; box-shadow:0 4px 15px rgba(0,0,0,0.2); position:relative; overflow:hidden; user-select:none;');
      const bg = mk('img', 'width:100%; display:block; pointer-events:none;'); bg.src = im; pb.appendChild(bg);
      activeDoc.fields.filter(f => f.page === pIdx).forEach(fld => {
        const pin = mk('div', 'position:absolute; left:'+fld.x+'%; top:'+fld.y+'%; z-index:10; font-weight:bold; font-size:13px; color:#000;'); pin.dataset.id = fld.id;
        if (editMode) {
          pin.style.cursor = 'move';
          if (fld.kind === 'sig') { pin.style.cssText += 'width:185px; height:60px; display:flex; align-items:center; justify-content:center; border:2px dashed #16a34a; background:rgba(220,252,231,0.8); color:#166534; font-size:11px;'; pin.innerText = '✍️ ' + fld.label; }
          else if (fld.kind === 'firma') { pin.style.cssText += 'padding:2px 5px; border:1.5px dashed #0f2942; background:rgba(241,245,249,0.9); font-size:11px;'; pin.innerText = getFirma().foot; }
          else if (fld.kind === 'check') { pin.style.cssText += 'padding:1px 4px; border:1.5px dashed #0284c7; background:rgba(224,242,254,0.8);'; pin.innerText = fld.val ? '✓' : '☐'; }
          else { pin.style.cssText += 'padding:2px 5px; border:1.5px dashed #2563eb; background:rgba(239,246,255,0.85); color:#2563eb;'; pin.innerText = fld.val || ('['+fld.label+']'); }
          pin.onmousedown = e => {
            e.preventDefault(); const r = pb.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = fld.x, oy = fld.y;
            document.onmousemove = ev => { fld.x = Math.max(0, Math.min(92, ox + ((ev.clientX - sx)/r.width)*100)); fld.y = Math.max(0, Math.min(95, oy + ((ev.clientY - sy)/r.height)*100)); pin.style.left = fld.x + '%'; pin.style.top = fld.y + '%'; };
            document.onmouseup = () => { document.onmousemove = null; document.onmouseup = null; };
          };
        } else {
          if (fld.kind === 'sig') { pin.style.cssText += 'width:185px; height:60px; display:flex; align-items:center; justify-content:center;'; if (sigImg) { const si = mk('img', 'max-width:100%; max-height:100%; object-fit:contain;'); si.src=sigImg; pin.appendChild(si); } }
          else if (fld.kind === 'firma') { pin.style.fontSize = '11px'; pin.innerText = getFirma().foot; }
          else if (fld.kind === 'check') { pin.innerText = fld.val ? '✓' : ''; }
          else { pin.innerText = fld.val || ''; }
        }
        pb.appendChild(pin);
      });
      cStage.appendChild(pb);
    });
  }
  const origOpenQr = window.openQr;
  window.openQr = function() {
    if (!activeDoc) { if (typeof origOpenQr === 'function') origOpenQr(); return; }
    if (typeof origOpenQr === 'function') origOpenQr();
    const base = document.getElementById('qrHref').href.split('?').shift();
    const lines = activeDoc.docType === 'native' ? activeDoc.blocks.filter(b => b.kind === 'line' || b.kind === 'check').map(b => b.label + ': ' + (b.kind === 'check' ? (b.val ? 'JA' : 'NEIN') : (b.val || '-'))) : activeDoc.fields.filter(f => f.kind === 'text' || f.kind === 'check').map(f => f.label + ': ' + (f.kind === 'check' ? (f.val ? 'JA' : 'NEIN') : (f.val || '-')));
    const q = new URLSearchParams({ mode: document.getElementById('sigMode') ? document.getElementById('sigMode').value : 'both', peer: typeof pthPeerId !== 'undefined' ? pthPeerId : '', mail: document.getElementById('f5') ? document.getElementById('f5').value : 'office@pth-service.at', f1: getFirma().f1, t1: activeDoc.title || activeDoc.name, t2: activeDoc.subtitle || 'Digitale Unterschrift', main: lines.join('\n') });
    const full = base + '?' + q.toString(); document.getElementById('qrHref').href = full;
    const qrSrv = document.getElementById('qrPic').src.split('?').shift();
    document.getElementById('qrPic').src = qrSrv + '?size=250&text=' + encodeURIComponent(full);
  };
  setInterval(() => { const s = document.getElementById('sigOnDoc'); if (activeDoc && s && s.src && s.style.display === 'block' && sigImg !== s.src) { sigImg = s.src; render(); } }, 500);
  refreshCatMenus('__ALL__');
  refresh('__std__'); window.pthRefreshStudio = function(){ refreshCatMenus('__ALL__'); refresh(''); }; window.pthRefreshStudio = function(){ refreshCatMenus('__ALL__'); refresh(''); };
});


window.addEventListener('load', function() {
  const bar = document.querySelector('.links > div');
  if (!bar || document.getElementById('pthPubRow')) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  const pubRow = mk('div', 'display:flex; gap:5px; margin-top:6px; padding-top:6px; border-top:1px dashed #93c5fd;');
  pubRow.id = 'pthPubRow';
  const bPub = mk('button', 'flex:1; padding:7px 5px; background:#059669; color:#fff; border:none; border-radius:4px; font-weight:bold; font-size:11px; cursor:pointer;', '🌐 Auf Homepage ablegen'); bPub.type = 'button';
  const bUnpub = mk('button', 'padding:7px 8px; background:#64748b; color:#fff; border:none; border-radius:4px; font-weight:bold; font-size:11px; cursor:pointer;', '⚙️ Verwalten'); bUnpub.type = 'button';
  pubRow.appendChild(bPub); pubRow.appendChild(bUnpub); bar.appendChild(pubRow);

    function getPubDocs() { return JSON.parse(localStorage.getItem('pth_hp_docs') || '[]'); }
  function savePubDocs(arr) { localStorage.setItem('pth_hp_docs', JSON.stringify(arr)); }
  function getHpTabs() { return JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ-Zulassung","Schaden & Unfall","Vollmachten"]'); }
  function saveHpTabs(arr) { localStorage.setItem('pth_hp_tabs', JSON.stringify(arr)); }

  bPub.onclick = async () => {
    const titleEl = document.querySelector('.links input[placeholder*="Name"]');
    const docTitle = (titleEl && titleEl.value.trim()) ? titleEl.value.trim() : 'Wechselkennzeichen-Formular';
    const tabs = getHpTabs(), defTab = tabs.item ? tabs.item(0) : 'KFZ-Zulassung';
    const ebene = prompt('Homepage-Ebene für "' + docTitle + '":\nVerfügbar: ' + tabs.join(', '), defTab);
    if (!ebene || !ebene.trim()) return;
    const cleanEb = ebene.trim();
    if (!tabs.includes(cleanEb)) { tabs.push(cleanEb); saveHpTabs(tabs); }

    const pages = Array.from(document.querySelectorAll('.rechts > div > div, .blatt')).filter(el => el.offsetParent !== null);
    if (!window.jspdf || !window.html2canvas || !pages.length) return alert('Bitte 2 Sek. warten, PDF-Modul lädt.');
    const { jsPDF } = window.jspdf, pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();
      const cv = await html2canvas(pages.item(i), { scale: 1.6, useCORS: true });
      pdf.addImage(cv.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, 210, 297);
    }
    const pdfDataUrl = pdf.output('datauristring'), fileName = docTitle.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-') + '.pdf';
    const list = getPubDocs().filter(d => d.title !== docTitle);
    list.push({ title: docTitle, category: cleanEb, fileName: fileName, dataUrl: pdfDataUrl, date: new Date().toLocaleDateString('de-AT') });
    savePubDocs(list);
    if (confirm('✅ In Ebene "' + cleanEb + '" abgelegt! PDF jetzt auch herunterladen?')) { const a = document.createElement('a'); a.href = pdfDataUrl; a.download = fileName; a.click(); }
  };
  bUnpub.onclick = () => {
    const oldM = document.getElementById('pthHpMgrModal'); if (oldM) oldM.remove();
    const modal = mk('div', 'position:fixed; inset:0; background:rgba(15,23,42,0.8); z-index:99999; display:flex; align-items:center; justify-content:center; padding:20px;'); modal.id = 'pthHpMgrModal';
    const box = mk('div', 'background:#fff; padding:22px; border-radius:12px; max-width:600px; width:100%; max-height:85vh; overflow-y:auto;');
    const head = mk('div', 'display:flex; justify-content:space-between; border-bottom:1px solid #cbd5e1; padding-bottom:10px; margin-bottom:14px;');
    head.appendChild(mk('h3', 'margin:0; color:#0f2942; font-size:16px;', '⚙️ Homepage-Ebenen & Dokumente verwalten'));
    const closeB = mk('button', 'background:#e2e8f0; border:none; border-radius:6px; padding:5px 10px; font-weight:bold; cursor:pointer;', '✕'); closeB.type = 'button'; closeB.onclick = () => modal.remove();
    head.appendChild(closeB); box.appendChild(head);

    const tabSec = mk('div', 'background:#eff6ff; border:1px solid #93c5fd; border-radius:8px; padding:12px; margin-bottom:14px;');
    tabSec.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#1e3a8a; margin-bottom:8px;', '🏷 Homepage-Ebenen (+ Hinzufügen / ✏️ Umbenennen / 🗑 Löschen):'));
    const addRow = mk('div', 'display:flex; gap:6px; margin-bottom:8px;');
    const newInp = mk('input', 'flex:1; margin:0; font-size:12px; background:#fff;'); newInp.placeholder = 'Neue Ebene...';
    const addBtn = mk('button', 'padding:6px 12px; background:#1e3a8a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;', '+ Ebene'); addBtn.type = 'button';
    addRow.appendChild(newInp); addRow.appendChild(addBtn); tabSec.appendChild(addRow);
    const tabListDiv = mk('div', 'display:flex; flex-direction:column; gap:5px;'); tabSec.appendChild(tabListDiv); box.appendChild(tabSec);

    box.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#0f2942; margin-bottom:6px;', '📄 Abgelegte Homepage-Dokumente:'));
    const fltRow = mk('div', 'display:flex; align-items:center; gap:8px; margin-bottom:10px; padding:7px 10px; background:#eff6ff; border:1.5px solid #2563eb; border-radius:6px;');
    fltRow.appendChild(mk('span', 'font-weight:bold; font-size:12px; color:#1e3a8a;', '🔍 Nach Gruppe filtern:'));
    const fltSel = mk('select', 'flex:1; margin:0; font-size:12px; font-weight:bold; background:#fff;');
    fltRow.appendChild(fltSel); box.appendChild(fltRow);
    const listArea = mk('div', ''); box.appendChild(listArea);
    fltSel.onchange = () => drawAll();

    function drawAll() {
      tabListDiv.innerHTML = ''; const tabs = getHpTabs();
      const curFlt = fltSel.value || '__ALL__';
      fltSel.innerHTML = ''; fltSel.add(new Option('📂 Alle Gruppen anzeigen', '__ALL__'));
      tabs.forEach(tb => fltSel.add(new Option('🏷 ' + tb, tb)));
      fltSel.value = (curFlt === '__ALL__' || tabs.includes(curFlt)) ? curFlt : '__ALL__';

      tabs.forEach((tName, tIdx) => {
        const row = mk('div', 'display:flex; gap:6px; align-items:center; background:#fff; padding:5px 8px; border-radius:6px; border:1px solid #cbd5e1;');
        const inp = mk('input', 'flex:1; margin:0; font-size:12px; font-weight:bold; border:none; background:transparent;'); inp.value = tName;
        const bRen = mk('button', 'padding:4px 8px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '✏️'); bRen.type = 'button';
        bRen.onclick = () => {
          const nn = inp.value.trim(); if (!nn || nn === tName) return;
          tabs[tIdx] = nn; saveHpTabs(Array.from(new Set(tabs)));
          const docs = getPubDocs(); docs.forEach(d => { if ((d.category || d.cat) === tName) { d.category = nn; d.cat = nn; } }); savePubDocs(docs);
          drawAll(); alert('✅ Umbenannt in "' + nn + '"!');
        };
        const bDel = mk('button', 'padding:4px 8px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '🗑'); bDel.type = 'button';
        bDel.onclick = () => {
          if (!confirm('Ebene "' + tName + '" löschen?')) return;
          tabs.splice(tIdx, 1); saveHpTabs(tabs);
          drawAll();
        };
        row.appendChild(inp); row.appendChild(bRen); row.appendChild(bDel); tabListDiv.appendChild(row);
      });

      listArea.innerHTML = ''; const list = getPubDocs();
      const activeFlt = fltSel.value;
      const shown = list.filter(d => activeFlt === '__ALL__' || (d.category || d.cat || 'Allgemein') === activeFlt);
      if (!shown.length) { listArea.appendChild(mk('div', 'color:#64748b; font-size:12px; padding:8px;', 'In dieser Gruppe sind aktuell keine Dokumente abgelegt.')); return; }

      shown.forEach(doc => {
        const curCat = doc.category || doc.cat || tabs[0] || 'Allgemein';
        const card = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:8px; margin-bottom:8px; display:flex; gap:6px; align-items:center;');
        const tInp = mk('input', 'flex:1; margin:0; font-weight:bold; font-size:12px; background:#fff;'); tInp.value = doc.title;
        const cSel = mk('select', 'width:155px; margin:0; font-size:11px; font-weight:bold; background:#eff6ff;');
        tabs.forEach(tb => cSel.add(new Option(tb, tb)));
        if (!tabs.includes(curCat)) cSel.add(new Option(curCat, curCat));
        cSel.value = curCat;
        const bSv = mk('button', 'padding:5px 8px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '💾'); bSv.type = 'button';
        bSv.onclick = () => {
          doc.title = tInp.value.trim() || doc.title;
          doc.category = cSel.value; doc.cat = cSel.value;
          savePubDocs(list);
          drawAll();
          alert('✅ "' + doc.title + '" dauerhaft in Gruppe "' + doc.category + '" gespeichert!');
        };
        const bDl = mk('button', 'padding:5px 8px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '🗑'); bDl.type = 'button';
        bDl.onclick = () => { if (confirm('Löschen?')) { const i = list.indexOf(doc); if (i > -1) list.splice(i, 1); savePubDocs(list); drawAll(); } };
        card.appendChild(tInp); card.appendChild(cSel); card.appendChild(bSv); card.appendChild(bDl); listArea.appendChild(card);
      });
    }
    addBtn.onclick = () => {
      const nt = newInp.value.trim(); if (!nt) return;
      const tabs = getHpTabs(); if (!tabs.includes(nt)) { tabs.push(nt); saveHpTabs(tabs); }
      localStorage.setItem('pth_hp_tab_hidden', JSON.stringify(JSON.parse(localStorage.getItem('pth_hp_tab_hidden') || '[]').filter(x => x !== nt)));
      newInp.value = ''; drawAll();
    };
    drawAll(); modal.appendChild(box); document.body.appendChild(modal);
  };
      // pthFinalMasterHook
  window.pthReloadStudio = async function() {
    await refresh(sel.value);
    if (sel.options.length > 0 && (!sel.value || !saved[sel.value])) sel.selectedIndex = 0;
    if (sel.value && saved[sel.value]) {
      if (typeof sel.onchange === 'function') sel.onchange();
    }
  };
  setTimeout(() => { window.pthReloadStudio(); }, 500);

  setInterval(() => {
    document.querySelectorAll('.links details').forEach(d => {
      const t = d.innerText || '';
      if (!t.includes('Logos') && !t.includes('Firmendaten')) d.style.display = 'none';
    });
    if (activeDoc && activeDoc.docType === 'native') {
      return; const sig = [document.getElementById('f1')?.value, document.getElementById('f2')?.value, document.getElementById('f5')?.value, document.getElementById('pthStandortMode')?.value].join('|');
      if (window._lastFSig !== sig) { window._lastFSig = sig; drawNativeSheet(); }
    }
  }, 300);
  // pthSingleSheetGuard
  setTimeout(() => {
    if (catFilter && catFilter.value !== '__ALL__') {
      catFilter.value = '__ALL__';
      refresh();
    }
  }, 400);

  setInterval(() => {
    const isSepa = (catFilter && catFilter.value === 'SEPA-Abbuchungsauftrag');
    if (isSepa) {
      if (cStage) cStage.style.display = 'none';
      if (cPanel) cPanel.style.display = 'none';
    } else if (activeDoc) {
      Array.from(rechts.children).forEach(ch => {
        if (ch === cStage) ch.style.display = 'flex';
        else ch.style.display = 'none';
      });
    }
  }, 200);
  // pthSepaStrictSwitch
  catFilter.addEventListener('change', () => {
    if (catFilter.value === 'SEPA-Abbuchungsauftrag') {
      activeDoc = null; editMode = false;
      if (cPanel) cPanel.style.display = 'none';
      if (cStage) cStage.style.display = 'none';
    }
  });
  // pthCleanCategoryAndSepaSync
  (async function() {
    const all = await getAll();
    let changed = false;
    for (const d of all) {
      if (d.category === 'KFZ Zulassung') { d.category = 'KFZ & Zulassung'; await putDb(d); changed = true; }
    }
    if (changed) await refresh();
    if (catFilter.value === 'SEPA-Abbuchungsauftrag') {
      catFilter.value = '__ALL__';
      await refresh();
    }
  })();

  setInterval(() => {
    if (catFilter && catFilter.value === 'SEPA-Abbuchungsauftrag' && activeDoc) {
      activeDoc = null; editMode = false;
      if (cPanel) cPanel.style.display = 'none';
      if (cStage) cStage.style.display = 'none';
    }
  }, 150);
});


window.addEventListener('load', () => {
  setTimeout(() => { if (typeof window.pthReloadStudio === 'function') window.pthReloadStudio(); }, 150);
});
