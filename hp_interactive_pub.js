window.PthHpMatrix = {
  getHidden: () => { try { return JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]'); } catch(e) { return []; } },
  setHidden: a => localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(a)),
  getGroups: () => JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]'),
  setGroups(arr) {
    const clean = Array.from(new Set(arr.filter(Boolean)));
    if (!clean.includes('Allgemein')) clean.push('Allgemein');
    localStorage.setItem('pth_doc_cats', JSON.stringify(clean));
    this.syncTabs();
  },
  syncTabs() {
    const all = this.getGroups(), hid = this.getHidden();
    localStorage.setItem('pth_hp_tabs', JSON.stringify(all.filter(g => !hid.includes(g))));
    return all;
  },
  saveFormState(rec, isVisible, isWritable) {
    let hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== rec.name);
    if (isVisible) {
      const blocksHtml = (rec.blocks || []).map(b => {
        if (b.kind === 'text') return `<p style="line-height:1.5;font-size:13px;margin:10px 0;">${b.text||''}</p>`;
        if (b.kind === 'line') return `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:210px;">${b.label}:</span>${isWritable ? '<input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:2px 5px;">' : '<span style="flex:1;border-bottom:1px dotted #000;min-height:17px;"></span>'}</div>`;
        if (b.kind === 'check') return `<div style="margin:7px 0;font-size:13px;"><label style="cursor:pointer;"><input type="checkbox" ${isWritable?'':'disabled'} style="margin-right:8px;">${b.label}</label></div>`;
        if (b.kind === 'table') return `<table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:13px;"><tr><th></th><th style="text-align:left;">Art / Marke</th><th style="text-align:left;">FIN</th><th style="text-align:left;">kW</th></tr>${[1,2,3].map(n => `<tr><td style="border-bottom:1px solid #000;padding:5px;">${n}.</td><td style="border-bottom:1px solid #000;padding:5px;">${isWritable?'<input type="text" style="width:95%;border:none;background:#f0f9ff;">':''}</td><td style="border-bottom:1px solid #000;padding:5px;">${isWritable?'<input type="text" style="width:95%;border:none;background:#f0f9ff;">':''}</td><td style="border-bottom:1px solid #000;padding:5px;">${isWritable?'<input type="text" style="width:95%;border:none;background:#f0f9ff;">':''}</td></tr>`).join('')}</table>`;
        return '';
      }).join('');
      const info = isWritable ? '✍️ Direkt im Browser ausfüllen & ausdrucken' : '📄 Infoblatt / Vorlage (Ansicht & Druck)';
      const webHtml = `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>${rec.name}</title><style>body{font-family:Arial,sans-serif;background:#cbd5e1;margin:0;padding:16px;} .bar{max-width:210mm;margin:0 auto 12px;background:#0f2942;color:#fff;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:13px;} .sheet{max-width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:16mm 20mm;box-sizing:border-box;box-shadow:0 4px 20px rgba(0,0,0,0.2);} @media print{body{background:#fff;padding:0;} .bar{display:none;} .sheet{box-shadow:none;} input[type=text]{background:transparent !important;}}</style></head><body><div class="bar"><span><b>${rec.name}</b> – ${info}</span><button onclick="window.print()" style="padding:7px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">🖨️ Drucken / PDF</button></div><div class="sheet"><h1 style="text-align:center;font-size:20px;margin-bottom:4px;">${rec.title||rec.name}</h1><h3 style="text-align:center;font-size:13px;color:#334155;margin-top:0;">${rec.subtitle||''}</h3>${blocksHtml}<div style="display:flex;justify-content:space-between;margin-top:60px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:12px;">Ort, Datum: ${isWritable?'<input type="text" style="width:65%;border:none;background:#f0f9ff;">':''}</div><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:12px;">Unterschrift</div></div></div></body></html>`;
      hpDocs.push({ title: rec.name, cat: rec.category || 'Allgemein', data: 'data:text/html;charset=utf-8,' + encodeURIComponent(webHtml), interactive: isWritable });
    }
    localStorage.setItem('pth_hp_docs', JSON.stringify(hpDocs));
  }
};
setInterval(() => window.PthHpMatrix.syncTabs(), 1000);

window.addEventListener('load', function() {
  const links = document.querySelector('.links'); if (!links) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  const btn = Array.from(links.querySelectorAll('button')).find(b => b.innerText.includes('Verwalten')); if (!btn) return;
  const cBtn = btn.cloneNode(true); btn.parentNode.replaceChild(cBtn, btn);

  cBtn.onclick = function openMatrix() {
    let m = document.getElementById('pthMatrixModal'); if (m) m.remove();
    m = mk('div', 'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;'); m.id = 'pthMatrixModal';
    const card = mk('div', 'background:#fff;border-radius:12px;max-width:900px;width:100%;max-height:88vh;overflow:auto;padding:20px;');

    const head = mk('div', 'display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;');
    head.appendChild(mk('h3', 'margin:0;color:#0f2942;font-size:17px;', '🌐 Zentrale Ordner- & Formular-Matrix (1:1 Synchron)'));
    const bX = mk('button', 'padding:6px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;', '✕ Schließen'); bX.onclick = () => m.remove();
    head.appendChild(bX); card.appendChild(head);

    const addRow = mk('div', 'display:flex;gap:6px;margin-bottom:10px;');
    const newInp = mk('input', 'flex:1;margin:0;padding:7px;border:1px solid #94a3b8;border-radius:6px;font-size:12.5px;'); newInp.placeholder = 'Neuen gemeinsamen Formularordner anlegen...';
    const bAdd = mk('button', 'padding:7px 14px;background:#0f2942;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;', '➕ Ordner hinzufügen');
    bAdd.onclick = () => { const nv = newInp.value.trim(); if (!nv) return; const g = window.PthHpMatrix.getGroups(); g.push(nv); window.PthHpMatrix.setGroups(g); openMatrix(); };
    addRow.appendChild(newInp); addRow.appendChild(bAdd); card.appendChild(addRow);

    const fg = mk('div', 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;padding:10px;background:#f8fafc;border-radius:8px;border:1px solid #cbd5e1;');
    const allG = window.PthHpMatrix.syncTabs(), hid = window.PthHpMatrix.getHidden();
    allG.forEach(g => {
      const chip = mk('div', 'display:flex;align-items:center;gap:6px;background:#fff;padding:6px 9px;border:1px solid #94a3b8;border-radius:6px;font-size:12px;font-weight:bold;');
      const cb = mk('input', 'width:auto;margin:0;cursor:pointer;'); cb.type = 'checkbox'; cb.checked = !hid.includes(g); cb.title = 'Auf Homepage sichtbar';
      cb.onchange = () => { let h = window.PthHpMatrix.getHidden(); h = cb.checked ? h.filter(x => x !== g) : [...new Set([...h, g])]; window.PthHpMatrix.setHidden(h); window.PthHpMatrix.syncTabs(); };
      chip.appendChild(cb); chip.appendChild(mk('span', '', '📁 ' + g));

      if (g !== 'Allgemein') {
        const bRen = mk('button', 'padding:2px 6px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-size:11px;cursor:pointer;', '✏️');
        bRen.onclick = () => {
          const nn = prompt('Neuer Name für Ordner "' + g + '":', g); if (!nn || !nn.trim() || nn.trim() === g) return;
          const clean = nn.trim(); window.PthHpMatrix.setGroups(window.PthHpMatrix.getGroups().map(x => x === g ? clean : x));
          localStorage.setItem('pth_hp_docs', JSON.stringify(JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').map(d => d.cat === g ? {...d, cat: clean} : d)));
          indexedDB.open('PthFormsDB', 1).onsuccess = e => { const db = e.target.result; if (!db.objectStoreNames.contains('f')) return openMatrix(); const tx = db.transaction('f', 'readwrite'), st = tx.objectStore('f'); st.getAll().onsuccess = ev => { (ev.target.result || []).forEach(r => { if (r.category === g) { r.category = clean; st.put(r); } }); }; tx.oncomplete = () => openMatrix(); };
        };
        const bDel = mk('button', 'padding:2px 6px;background:#dc2626;color:#fff;border:none;border-radius:4px;font-size:11px;cursor:pointer;', '🗑');
        bDel.onclick = () => {
          if (!confirm('Ordner "' + g + '" löschen? (Formulare wandern nach "Allgemein")')) return;
          window.PthHpMatrix.setGroups(window.PthHpMatrix.getGroups().filter(x => x !== g));
          localStorage.setItem('pth_hp_docs', JSON.stringify(JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').map(d => d.cat === g ? {...d, cat: 'Allgemein'} : d)));
          indexedDB.open('PthFormsDB', 1).onsuccess = e => { const db = e.target.result; if (!db.objectStoreNames.contains('f')) return openMatrix(); const tx = db.transaction('f', 'readwrite'), st = tx.objectStore('f'); st.getAll().onsuccess = ev => { (ev.target.result || []).forEach(r => { if (r.category === g) { r.category = 'Allgemein'; st.put(r); } }); }; tx.oncomplete = () => openMatrix(); };
        };
        chip.appendChild(bRen); chip.appendChild(bDel);
      }
      fg.appendChild(chip);
    });
    card.appendChild(fg);

    const tbl = mk('table', 'width:100%;border-collapse:collapse;font-size:12.5px;');
    tbl.innerHTML = '<thead><tr style="background:#0f2942;color:#fff;text-align:left;"><th style="padding:8px;">Formularname</th><th style="padding:8px;">Ordner</th><th style="padding:8px;text-align:center;">🌐 Sichtbar</th><th style="padding:8px;text-align:center;">✍️ Beschreibbar</th></tr></thead><tbody></tbody>';
    const tb = tbl.querySelector('tbody');

    indexedDB.open('PthFormsDB', 1).onsuccess = e => {
      const db = e.target.result; if (!db.objectStoreNames.contains('f')) return;
      db.transaction('f', 'readonly').objectStore('f').getAll().onsuccess = ev => {
        const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
        (ev.target.result || []).forEach(rec => {
          const ex = hpDocs.find(x => x.title === rec.name), tr = mk('tr', 'border-bottom:1px solid #e2e8f0;');
          tr.innerHTML = `<td style="padding:8px;font-weight:bold;color:#0f2942;">${rec.name}</td><td style="padding:8px;color:#475569;">📁 ${rec.category || 'Allgemein'}</td>`;
          const td1 = mk('td', 'padding:8px;text-align:center;'), cb1 = mk('input', 'width:17px;height:17px;cursor:pointer;'); cb1.type = 'checkbox'; cb1.checked = !!ex; td1.appendChild(cb1);
          const td2 = mk('td', 'padding:8px;text-align:center;'), cb2 = mk('input', 'width:17px;height:17px;cursor:pointer;'); cb2.type = 'checkbox'; cb2.checked = ex ? (ex.interactive !== false) : true; td2.appendChild(cb2);
          cb1.onchange = () => window.PthHpMatrix.saveFormState(rec, cb1.checked, cb2.checked);
          cb2.onchange = () => { if (!cb1.checked) cb1.checked = true; window.PthHpMatrix.saveFormState(rec, cb1.checked, cb2.checked); };
          tr.appendChild(td1); tr.appendChild(td2); tb.appendChild(tr);
        });
      };
    };
    card.appendChild(tbl); m.appendChild(card); document.body.appendChild(m);
  };
});

window.buildFullSepaWebHtml = function(isWritable) {
  const vList = JSON.parse(localStorage.getItem('pth_sepa_vers_list') || '[{"name":"Allianz Elementar Versicherungs-AG","cid":"AT62ZZZ00000002315"},{"name":"Generali Versicherung AG","cid":"AT49ZZZ00000002312"},{"name":"UNIQA Österreich Versicherungen AG","cid":"AT55ZZZ00000002309"},{"name":"Wiener Städtische Versicherung AG","cid":"AT16ZZZ00000002307"},{"name":"Grazer Wechselseitige Versicherung AG (GRAWE)","cid":"AT18ZZZ00000002327"},{"name":"DONAU Versicherung AG Vienna Insurance Group","cid":"AT81ZZZ00000002336"},{"name":"Helvetia Versicherungen AG","cid":"AT37ZZZ00000002319"},{"name":"Zürich Versicherungs-Aktiengesellschaft","cid":"AT20ZZZ00000002316"},{"name":"muki Versicherungsverein auf Gegenseitigkeit","cid":"AT92ZZZ00000004826"},{"name":"VAV Versicherungs-AG","cid":"AT89ZZZ00000002343"}]');
  const opts = vList.map(v => `<option value="${v.cid}">${v.name}</option>`).join('');
  const ro = isWritable ? '' : 'readonly disabled';
  return `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>SEPA-Lastschriftmandat</title><style>body{font-family:Arial,sans-serif;background:#cbd5e1;margin:0;padding:16px;} .bar{max-width:210mm;margin:0 auto 12px;background:#0f2942;color:#fff;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:13px;} .sheet{max-width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:16mm 20mm;box-sizing:border-box;box-shadow:0 4px 20px rgba(0,0,0,0.2);} label{display:block;font-size:11.5px;font-weight:bold;color:#334155;margin-top:10px;} input,select{width:100%;padding:6px 8px;border:1px solid #94a3b8;border-radius:5px;font-size:13px;font-weight:bold;box-sizing:border-box;background:#f0f9ff;} .row{display:grid;grid-template-columns:1fr 1fr;gap:12px;} @media print{body{background:#fff;padding:0;} .bar{display:none;} .sheet{box-shadow:none;} input,select{border:none;border-bottom:1px solid #000;background:transparent;padding:2px 0;border-radius:0;appearance:none;}}</style></head><body><div class="bar"><span>💳 <b>SEPA-Lastschriftmandat</b> (${isWritable ? 'Online ausfüllbar & druckbar' : 'Ansicht & PDF-Druck'})</span><button onclick="window.print()" style="padding:7px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">🖨️ Drucken / als PDF speichern</button></div><div class="sheet"><h1 style="text-align:center;font-size:20px;margin:0 0 4px;color:#0f2942;">SEPA-Lastschriftmandat</h1><p style="text-align:center;font-size:12px;color:#475569;margin:0 0 18px;">Ermächtigung zum Einzug von wiederkehrenden Versicherungsprämien</p><div class="row"><div><label>Zahlungsempfänger (Versicherungsgesellschaft):</label><select id="vSel" ${ro} onchange="document.getElementById('cidInp').value=this.value">${opts}</select></div><div><label>Creditor-ID (Gläubiger-Identifikationsnummer):</label><input type="text" id="cidInp" value="${vList?vList.cid:''}" ${ro}></div></div><div class="row"><div><label>Polizzen- / Antragsnummer:</label><input type="text" ${ro}></div><div><label>Zahlungsweise:</label><select ${ro}><option>Monatlich</option><option>Vierteljährlich</option><option>Halbjährlich</option><option>Jährlich</option></select></div></div><label>Kontoinhaber (Vor- und Nachname / Firma):</label><input type="text" ${ro}><div class="row"><div><label>Straße & Hausnummer:</label><input type="text" ${ro}></div><div><label>PLZ & Wohnort:</label><input type="text" ${ro}></div></div><div class="row"><div><label>IBAN:</label><input type="text" placeholder="AT00 0000 0000 0000 0000" ${ro}></div><div><label>BIC:</label><input type="text" ${ro}></div></div><p style="font-size:11.5px;line-height:1.5;color:#1e293b;margin-top:16px;background:#f8fafc;padding:10px;border-left:3px solid #0f2942;">Ich ermächtige / Wir ermächtigen den oben genannten Zahlungsempfänger, Zahlungen von meinem / unserem Konto mittels SEPA-Lastschrift einzuziehen. Zugleich weise ich mein / weisen wir unser Kreditinstitut an, die gezogenen SEPA-Lastschriften einzulösen.</p><div style="display:flex;justify-content:space-between;margin-top:55px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:12px;">Ort, Datum: <input type="text" style="width:65%;border:none;background:transparent;" ${ro}></div><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:12px;">Unterschrift Kontoinhaber/in</div></div></div></body></html>`;
};

window.addEventListener('load', function() {
  setInterval(() => {
    const c1 = document.getElementById('cbSepaVis'), c2 = document.getElementById('cbSepaWrt');
    if (!c1 || !c2 || c1.getAttribute('data-full-bound')) return;
    c1.setAttribute('data-full-bound', '1');
    const updateSepaHp = () => {
      let hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== 'SEPA-Lastschriftmandat (Alle Versicherer)');
      if (c1.checked) {
        const html = window.buildFullSepaWebHtml(c2.checked);
        hpDocs.push({ title: 'SEPA-Lastschriftmandat (Alle Versicherer)', cat: 'SEPA-Abbuchungsauftrag', data: 'data:text/html;charset=utf-8,' + encodeURIComponent(html), interactive: c2.checked });
      }
      localStorage.setItem('pth_hp_docs', JSON.stringify(hpDocs));
    };
    c1.onchange = updateSepaHp;
    c2.onchange = () => { if (!c1.checked) c1.checked = true; updateSepaHp(); };
  }, 300);
});

window.pthInjectWebQrSigner = function(htmlStr) {
  const officeMail = (document.getElementById('f5') ? document.getElementById('f5').value.trim() : '') || localStorage.getItem('pth_f5') || 'office@fpth-finanz.at';
  const f1Name = (document.getElementById('f1') ? document.getElementById('f1').value.trim() : '') || 'PTH Finanz- und Versicherungsservice GmbH';
  const qrSnippet = `<button type="button" onclick="pthOpenWebQr()" style="padding:7px 14px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;margin-right:6px;">📱 QR-Unterschrift & Mail an Büro</button>
  <div id="pthWebQrModal" style="display:none;position:fixed;inset:0;background:rgba(15,23,42,0.8);z-index:9999;align-items:center;justify-content:center;padding:16px;"><div style="background:#fff;border-radius:12px;max-width:420px;width:100%;padding:20px;text-align:center;">
    <h3 style="margin:0 0 8px;color:#0f2942;">📱 Mit Smartphone unterschreiben</h3>
    <p style="font-size:12.5px;color:#475569;margin:0 0 12px;">Scannen Sie den QR-Code mit der Handykamera, unterschreiben Sie am Display und senden Sie das Formular direkt an <b>${officeMail}</b>.</p>
    <img id="pthWebQrImg" style="width:220px;height:220px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;background:#fff;">
    <div style="margin-top:12px;"><a id="pthWebQrLink" target="_blank" style="display:inline-block;padding:7px 14px;background:#0f2942;color:#fff;text-decoration:none;border-radius:6px;font-size:12px;font-weight:bold;margin-right:6px;">Direkt am Gerät öffnen</a><button type="button" onclick="document.getElementById('pthWebQrModal').style.display='none'" style="padding:7px 14px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">Schließen</button></div>
  </div></div>
  <script>function pthOpenWebQr(){
    const lines=[]; document.querySelectorAll('.sheet input, .sheet select').forEach(el=>{
      const val = el.type==='checkbox' ? (el.checked?'JA':'NEIN') : (el.value||'').trim();
      const lbl = (el.closest('div,label')?.innerText||'Feld').split(':').shift().trim().slice(0,40);
      if(val && val!=='NEIN') lines.push(lbl+': '+val);
    });
    const base = (location.origin && location.origin!=='null' ? location.origin + location.pathname.replace(/[^/]*$/,'') : 'https://github.io') + 'sign.html';
    const q = new URLSearchParams({mode:'mail',mail:'${officeMail}',f1:'${f1Name}',t1:document.title,t2:'Online-Formular Homepage',main:lines.join('\\n')});
    const url = base + '?' + q.toString();
    document.getElementById('pthWebQrLink').href = url;
    document.getElementById('pthWebQrImg').src = 'https://quickchart.io' + encodeURIComponent(url);
    document.getElementById('pthWebQrModal').style.display = 'flex';
  }</script>`;
  return htmlStr.replace('<button onclick="window.print()"', qrSnippet + '<button onclick="window.print()"');
};

window.addEventListener('load', function() {
  if (window.PthHpMatrix && !window.PthHpMatrix._qrWrapped) {
    window.PthHpMatrix._qrWrapped = true;
    const origSave = window.PthHpMatrix.saveFormState.bind(window.PthHpMatrix);
    window.PthHpMatrix.saveFormState = function(rec, isVis, isWrt) {
      origSave(rec, isVis, isWrt);
      if (isVis && isWrt && typeof window.pthInjectWebQrSigner === 'function') {
        const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').map(d => {
          if (d.title === rec.name && d.data && !d.data.includes('pthOpenWebQr')) {
            const raw = decodeURIComponent(d.data.split(','));
            d.data = 'data:text/html;charset=utf-8,' + encodeURIComponent(window.pthInjectWebQrSigner(raw));
          }
          return d;
        });
        localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
      }
    };
  }
  if (typeof window.buildFullSepaWebHtml === 'function' && !window._sepaQrWrapped) {
    window._sepaQrWrapped = true;
    const origSepa = window.buildFullSepaWebHtml;
    window.buildFullSepaWebHtml = function(isWrt) {
      const h = origSepa(isWrt);
      return (isWrt && typeof window.pthInjectWebQrSigner === 'function') ? window.pthInjectWebQrSigner(h) : h;
    };
  }
});

window.pthInjectContactHeader = function(htmlStr) {
  if (htmlStr.includes('id="pthCustMail"')) return htmlStr;
  const box = `<div style="background:#f0f9ff;border:1.5px solid #0284c7;border-radius:8px;padding:12px;margin-bottom:16px;">
    <div style="font-weight:bold;color:#0f2942;font-size:13px;margin-bottom:6px;">👤 Kontaktdaten des Kunden (für Rückfragen & Bestätigung)</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">Vor- und Nachname *</label><input type="text" id="pthCustName" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">E-Mail-Adresse *</label><input type="email" id="pthCustMail" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">Telefonnummer *</label><input type="tel" id="pthCustPhone" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#334155;margin-top:8px;cursor:pointer;"><input type="checkbox" id="pthCustNlOpt"> Ja, ich möchte gelegentlich wichtige Versicherungs- & Fristen-Infos per E-Mail erhalten (jederzeit abbestellbar).</label>
  </div>`;
  return htmlStr.replace('<div class="sheet">', '<div class="sheet">' + box);
};

window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._contactHooked) {
    window._contactHooked = true;
    const prevQr = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(h) { return prevQr(window.pthInjectContactHeader(h)); };
  }
  const links = document.querySelector('.links'); if (!links) return;
  const bar = links.firstElementChild; if (!bar || bar.querySelector('#bOpenCrm')) return;
  const bCrm = document.createElement('button'); bCrm.id = 'bOpenCrm'; bCrm.type = 'button';
  bCrm.style.cssText = 'width:100%;margin-top:6px;padding:7px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:11.5px;cursor:pointer;';
  bCrm.innerText = '👥 Kunden- & Newsletter-Kontakt-Konsole';
  bCrm.onclick = function renderCrm() {
    let m = document.getElementById('pthCrmModal'); if (m) m.remove();
    m = document.createElement('div'); m.id = 'pthCrmModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
    const list = JSON.parse(localStorage.getItem('pth_crm_contacts') || '[]');
    const rows = list.length ? list.map((c,i) => `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:7px;font-weight:bold;">${c.name||'-'}</td><td style="padding:7px;"><a href="mailto:${c.mail}">${c.mail||'-'}</a></td><td style="padding:7px;"><a href="tel:${c.phone}">${c.phone||'-'}</a></td><td style="padding:7px;">🏷 ${c.topic||'Allgemein'}</td><td style="padding:7px;text-align:center;">${c.nl?'✅ Ja':'❌ Nein'}</td><td style="padding:7px;font-size:11px;color:#64748b;">${c.date||''}</td></tr>`).join('') : '<tr><td colspan="6" style="padding:14px;text-align:center;color:#64748b;">Noch keine eingegangenen Kontakte gespeichert.</td></tr>';
    m.innerHTML = `<div style="background:#fff;border-radius:12px;max-width:920px;width:100%;max-height:86vh;overflow:auto;padding:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
        <h3 style="margin:0;color:#0f2942;">👥 Kunden- & Newsletter-Kontakt-Konsole (${list.length} Kontakte)</h3>
        <div><button id="bAddCrm" style="padding:6px 10px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:6px;">+ Kontakt erfassen</button><button id="bExpCsv" style="padding:6px 10px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:6px;">📥 Excel/CSV Export</button><button onclick="document.getElementById('pthCrmModal').remove()" style="padding:6px 10px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;">✕</button></div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr style="background:#0f2942;color:#fff;text-align:left;"><th style="padding:8px;">Name</th><th style="padding:8px;">E-Mail</th><th style="padding:8px;">Telefon</th><th style="padding:8px;">Thema / Formular</th><th style="padding:8px;text-align:center;">Newsletter</th><th style="padding:8px;">Datum</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
    document.body.appendChild(m);
    m.querySelector('#bAddCrm').onclick = () => {
      const name = prompt('Vor- und Nachname:'); if (!name) return;
      const mail = prompt('E-Mail-Adresse:') || '';
      const phone = prompt('Telefonnummer:') || '';
      const topic = prompt('Thema (z.B. SEPA, KFZ, Versicherungsbestätigung):', 'KFZ') || 'Allgemein';
      const nl = confirm('Hat der Kunde dem Newsletter zugestimmt? (OK = Ja / Abbrechen = Nein)');
      list.unshift({ name, mail, phone, topic, nl, date: new Date().toLocaleDateString('de-AT') });
      localStorage.setItem('pth_crm_contacts', JSON.stringify(list)); renderCrm();
    };
    m.querySelector('#bExpCsv').onclick = () => {
      const csv = 'Name;Email;Telefon;Thema;Newsletter;Datum\n' + list.map(c => `${c.name};${c.mail};${c.phone};${c.topic};${c.nl?'Ja':'Nein'};${c.date}`).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'})); a.download = 'PTH_Kontakte.csv'; a.click();
    };
  };
  bar.appendChild(bCrm);
});

window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._crmCaptureBound) {
    window._crmCaptureBound = true;
    const oldFn = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(h) {
      let out = oldFn(h);
      const saveSnippet = `const cName=(document.getElementById('pthCustName')?.value||'').trim(), cMail=(document.getElementById('pthCustMail')?.value||'').trim(), cPhone=(document.getElementById('pthCustPhone')?.value||'').trim(), cNl=!!document.getElementById('pthCustNlOpt')?.checked;
      if(!cMail || !cPhone){ alert('Bitte geben Sie E-Mail-Adresse und Telefonnummer für Rückfragen an.'); return; }
      try{ const l=JSON.parse(localStorage.getItem('pth_crm_contacts')||'[]'); l.unshift({name:cName,mail:cMail,phone:cPhone,topic:document.title,nl:cNl,date:new Date().toLocaleDateString('de-AT')}); localStorage.setItem('pth_crm_contacts',JSON.stringify(l)); }catch(e){}
      lines.unshift('Kunde: '+cName,'E-Mail: '+cMail,'Telefon: '+cPhone,'Newsletter-Opt-in: '+(cNl?'JA':'NEIN'));`;
      return out.replace('const lines=[];', 'const lines=[]; ' + saveSnippet);
    };
  }
});

window.pthInjectContactHeader = function(htmlStr) {
  if (htmlStr.includes('id="pthCustMail"')) return htmlStr;
  const box = `<div style="background:#f0f9ff;border:1.5px solid #0284c7;border-radius:8px;padding:12px;margin-bottom:16px;">
    <div style="font-weight:bold;color:#0f2942;font-size:13px;margin-bottom:6px;">👤 Kontaktdaten des Kunden (für Rückfragen & Bestätigung)</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">Vor- und Nachname *</label><input type="text" id="pthCustName" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">E-Mail-Adresse *</label><input type="email" id="pthCustMail" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
      <div><label style="font-size:11px;font-weight:bold;color:#334155;">Telefonnummer *</label><input type="tel" id="pthCustPhone" required style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-weight:bold;"></div>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#0f2942;margin-top:8px;cursor:pointer;"><input type="checkbox" id="pthCustDsgvo" checked> Ich bin mit der Verarbeitung meiner angegebenen Kontaktdaten zur Bearbeitung meines Anliegens einverstanden (Datenschutzhinweis).</label>
    <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#334155;margin-top:4px;cursor:pointer;"><input type="checkbox" id="pthCustNlOpt"> Ja, ich möchte zusätzlich gelegentlich wichtige Versicherungs- & Fristen-Infos per E-Mail erhalten (jederzeit abbestellbar).</label>
  </div>`;
  return htmlStr.replace('<div class="sheet">', '<div class="sheet">' + box);
};

window.addEventListener('load', function() {
  // 1. In Verwalten-Matrix: Beide SEPA-Checkboxen (cbSepaVis & cbSepaWrt) eindeutig auf 'SEPA-Abbuchungsauftrag' speichern
  setInterval(() => {
    const tr = document.getElementById('pthSepaMatrixRow');
    if (!tr || tr.getAttribute('data-clean-bound')) return;
    tr.setAttribute('data-clean-bound', '1');
    const c1 = tr.querySelector('#cbSepaVis'), c2 = tr.querySelector('#cbSepaWrt');
    const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
    const ex = hpDocs.find(x => x.cat === 'SEPA-Abbuchungsauftrag');
    c1.checked = !!ex; c2.checked = ex ? (ex.interactive !== false) : true;

    const syncSepaDoc = () => {
      let list = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.cat !== 'SEPA-Abbuchungsauftrag');
      if (c1.checked && typeof window.buildFullSepaWebHtml === 'function') {
        let html = window.buildFullSepaWebHtml(c2.checked);
        if (c2.checked && typeof window.pthInjectWebQrSigner === 'function') html = window.pthInjectWebQrSigner(html);
        list.push({ title: 'SEPA-Lastschriftmandat (Alle Versicherer)', cat: 'SEPA-Abbuchungsauftrag', data: 'data:text/html;charset=utf-8,' + encodeURIComponent(html), interactive: c2.checked });
      }
      localStorage.setItem('pth_hp_docs', JSON.stringify(list));
    };
    c1.onchange = syncSepaDoc;
    c2.onchange = () => { if (!c1.checked) c1.checked = true; syncSepaDoc(); };
    if (c1.checked) syncSepaDoc();
  }, 250);
});

window.addEventListener('load', function() {
  setInterval(() => {
    const bSave = document.getElementById('bSaveHpFile');
    if (!bSave || bSave.getAttribute('data-direct-save')) return;
    bSave.setAttribute('data-direct-save', '1');
    bSave.onclick = async () => {
      const payload = Object.assign({}, window.PTH_STICK_DATA || {}, {
        pth_doc_cats: localStorage.getItem('pth_doc_cats') || '[]',
        pth_hp_tabs: localStorage.getItem('pth_hp_tabs') || '[]',
        pth_hp_docs: localStorage.getItem('pth_hp_docs') || '[]',
        pth_hp_hidden_folders: localStorage.getItem('pth_hp_hidden_folders') || '[]'
      });
      const content = 'window.PTH_STICK_DATA = ' + JSON.stringify(payload) + ';';
      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({ suggestedName: 'pth_stick_daten.js', types: [{ description: 'PTH Systemdaten', accept: { 'application/javascript': ['.js'] } }] });
          const writable = await handle.createWritable();
          await writable.write(content); await writable.close();
          alert('✅ Direkt in den gewählten PTH-System-Ordner gespeichert!\n\nJetzt nur noch in GitHub Desktop auf "Commit -> Push origin" klicken.');
          return;
        } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript;charset=utf-8' })); a.download = 'pth_stick_daten.js'; a.click();
    };
  }, 300);
});

window.addEventListener('load', function() {
  setInterval(() => {
    const m = document.getElementById('pthMatrixModal');
    if (!m) return;
    m.querySelectorAll('span').forEach(sp => {
      const txt = sp.innerText || '';
      if (!txt.startsWith('📁 ') || sp.parentElement.querySelector('.pth-link-btn')) return;
      const folderName = txt.replace('📁 ', '').trim();
      const bLnk = document.createElement('button');
      bLnk.type = 'button'; bLnk.className = 'pth-link-btn';
      bLnk.style.cssText = 'padding:2px 6px;background:#475569;color:#fff;border:none;border-radius:4px;font-size:11px;cursor:pointer;';
      bLnk.innerText = '🔗'; bLnk.title = 'Direkt-Link für E-Mail-Signatur kopieren';
      bLnk.onclick = () => {
        const base = (location.origin && location.origin !== 'null' ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'https://github.io') + 'index.html';
        const url = base + '?ordner=' + encodeURIComponent(folderName);
        navigator.clipboard?.writeText(url);
        alert('🔗 Direkt-Link für Ordner "' + folderName + '" kopiert:\n\n' + url + '\n\nEinfach in E-Mails, Newsletter oder Signatur einfügen!');
      };
      sp.parentElement.appendChild(bLnk);
    });
  }, 300);
});

window.pthBuildWebLetterhead = function() {
  const v = id => (document.getElementById(id)?.value || localStorage.getItem('pth_' + id) || '').trim();
  const f1 = v('f1') || 'PTH Finanz- und Versicherungsservice GmbH';
  const addr = [v('f2'), v('f3'), v('f4') ? 'Tel: ' + v('f4') : '', v('f5') ? 'E-Mail: ' + v('f5') : ''].filter(Boolean).join(' · ') || 'Hauptstraße 45, 2491 Neufeld an der Leitha · office@fpth-finanz.at';
  const lImg = localStorage.getItem('pth_l') || '';
  const rImg = localStorage.getItem('pth_r') || '';
  const headHtml = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f2942;padding-bottom:10px;margin-bottom:16px;">
    <div style="width:130px;">${lImg ? `<img src="${lImg}" style="max-height:54px;max-width:130px;object-fit:contain;">` : ''}</div>
    <div style="text-align:center;flex:1;padding:0 10px;">
      <div style="font-weight:bold;font-size:15px;color:#0f2942;">${f1}</div>
      <div style="font-size:11px;color:#475569;margin-top:2px;">${addr}</div>
    </div>
    <div style="width:130px;text-align:right;">${rImg ? `<img src="${rImg}" style="max-height:54px;max-width:130px;object-fit:contain;">` : ''}</div>
  </div>`;
  const footHtml = `<div style="margin-top:28px;border-top:1px solid #94a3b8;padding-top:6px;text-align:center;font-size:10.5px;color:#475569;">${f1} · ${addr}</div>`;
  return { headHtml, footHtml, f1, mail: v('f5') || 'office@fpth-finanz.at' };
};

window.pthInjectWebQrSigner = function(htmlStr) {
  // Alte doppelte QR-Buttons/Skripte restlos entfernen
  let clean = htmlStr.replace(/<button type="button" onclick="pthOpenWebQr\(\)"[\s\S]*?</script>/g, '');
  const lh = window.pthBuildWebLetterhead();
  if (!clean.includes('data-pth-lh="1"')) {
    clean = clean.replace('<div class="sheet">', '<div class="sheet" data-pth-lh="1">' + lh.headHtml);
    clean = clean.replace('</div></body>', lh.footHtml + '</div></body>');
  }
  const qrBlock = `<button type="button" id="btnWebQrSign" style="padding:7px 14px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;margin-right:6px;">📱 QR-Unterschrift & Mail an Büro</button>
  <div id="pthWebQrModal" style="display:none;position:fixed;inset:0;background:rgba(15,23,42,0.8);z-index:9999;align-items:center;justify-content:center;padding:16px;"><div style="background:#fff;border-radius:12px;max-width:420px;width:100%;padding:20px;text-align:center;">
    <h3 style="margin:0 0 8px;color:#0f2942;">📱 Mit Smartphone unterschreiben</h3>
    <p style="font-size:12.5px;color:#475569;margin:0 0 12px;">Scannen Sie den QR-Code mit der Handykamera, unterschreiben Sie am Display und senden Sie das Formular direkt an <b>${lh.mail}</b>.</p>
    <img id="pthWebQrImg" style="width:220px;height:220px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;background:#fff;">
    <div style="margin-top:12px;"><a id="pthWebQrLink" target="_blank" style="display:inline-block;padding:7px 14px;background:#0f2942;color:#fff;text-decoration:none;border-radius:6px;font-size:12px;font-weight:bold;margin-right:6px;">Direkt hier unterschreiben</a><button type="button" id="btnCloseWebQr" style="padding:7px 14px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">Schließen</button></div>
  </div></div>
  <script>
    document.getElementById('btnCloseWebQr').onclick = function(){ document.getElementById('pthWebQrModal').style.display='none'; };
    document.getElementById('btnWebQrSign').onclick = function(){
      const lines = [];
      document.querySelectorAll('.sheet input, .sheet select').forEach(el => {
        const val = el.type === 'checkbox' ? (el.checked ? 'JA' : '') : (el.value || '').trim();
        const lbl = (el.closest('div,label')?.innerText || 'Feld').split(':').shift().trim().slice(0, 42);
        if (val) lines.push(lbl + ': ' + val);
      });
      const base = (location.origin && location.origin !== 'null' ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'https://github.io') + 'sign.html';
      const q = new URLSearchParams({ mode: 'mail', mail: '${lh.mail}', f1: '${lh.f1}', t1: document.title, t2: 'Online-Formular Homepage', main: lines.join('\\n') });
      const url = base + '?' + q.toString();
      document.getElementById('pthWebQrLink').href = url;
      document.getElementById('pthWebQrImg').src = 'https://quickchart.io' + encodeURIComponent(url);
      document.getElementById('pthWebQrModal').style.display = 'flex';
    };
  </script>`;
  return clean.replace('<button onclick="window.print()"', qrBlock + '<button onclick="window.print()"');
};

window.addEventListener('load', function() {
  setInterval(() => {
    const m = document.getElementById('pthMatrixModal');
    const bSave = document.getElementById('bSaveHpFile');
    if (!m || !bSave || bSave.getAttribute('data-all-sync')) return;
    bSave.setAttribute('data-all-sync', '1');

    bSave.onclick = async () => {
      // 1. Alle aktuellen Formulare aus IndexedDB mit aktuellem Briefkopf & QR-Button neu in pth_hp_docs sichern
      const oldDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
      const db = await new Promise(res => { const r = indexedDB.open('PthFormsDB', 1); r.onsuccess = e => res(e.target.result); r.onerror = () => res(null); });
      if (db && db.objectStoreNames.contains('f')) {
        const recs = await new Promise(res => { db.transaction('f', 'readonly').objectStore('f').getAll().onsuccess = e => res(e.target.result || []); });
        recs.forEach(rec => {
          if (rec.category === 'KFZ Zulassung') rec.category = 'KFZ & Zulassung';
          const ex = oldDocs.find(x => x.title === rec.name);
          if (ex) window.PthHpMatrix.saveFormState(rec, true, ex.interactive !== false);
        });
      }
      // 2. Auch SEPA-Eintrag aktualisieren, falls aktiv
      const c1 = document.getElementById('cbSepaVis'), c2 = document.getElementById('cbSepaWrt');
      if (c1 && c1.checked && typeof window.buildFullSepaWebHtml === 'function') {
        let list = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.cat !== 'SEPA-Abbuchungsauftrag');
        let h = window.buildFullSepaWebHtml(c2 ? c2.checked : true);
        if ((!c2 || c2.checked) && typeof window.pthInjectWebQrSigner === 'function') h = window.pthInjectWebQrSigner(h);
        list.push({ title: 'SEPA-Lastschriftmandat (Alle Versicherer)', cat: 'SEPA-Abbuchungsauftrag', data: 'data:text/html;charset=utf-8,' + encodeURIComponent(h), interactive: c2 ? c2.checked : true });
        localStorage.setItem('pth_hp_docs', JSON.stringify(list));
      }
      window.PthHpMatrix.syncAllUi();
      const payload = Object.assign({}, window.PTH_STICK_DATA || {}, {
        pth_doc_cats: localStorage.getItem('pth_doc_cats') || '[]',
        pth_hp_tabs: localStorage.getItem('pth_hp_tabs') || '[]',
        pth_hp_docs: localStorage.getItem('pth_hp_docs') || '[]',
        pth_hp_hidden_folders: localStorage.getItem('pth_hp_hidden_folders') || '[]'
      });
      const content = 'window.PTH_STICK_DATA = ' + JSON.stringify(payload) + ';';
      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({ suggestedName: 'pth_stick_daten.js', types: [{ description: 'PTH Systemdaten', accept: { 'application/javascript': ['.js'] } }] });
          const w = await handle.createWritable(); await w.write(content); await w.close();
          alert('✅ Alle freigegebenen Formulare (inkl. KFZ, Vollmachten & SEPA) wurden mit Briefkopf & QR-Code gespeichert!');
          return;
        } catch(e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript;charset=utf-8' })); a.download = 'pth_stick_daten.js'; a.click();
    };
  }, 300);
});

window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._qrClickFixed) {
    window._qrClickFixed = true;
    const orig = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(htmlStr) {
      let res = orig(htmlStr);
      res = res.replace(".split(':').shift().trim()", ".split(':').shift().trim()");
      return res;
    };
  }
});



window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._boxBtnReplaced) {
    window._boxBtnReplaced = true;
    const prev = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(htmlStr) {
      let out = prev(htmlStr);
      out = out.replace(/<img id="pthWebQrImg"[^>]*>/g, '<a id="pthWebQrBigBtn" target="_blank" style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:230px;height:180px;margin:0 auto;background:#0284c7;color:#fff;text-decoration:none;border-radius:12px;font-weight:bold;font-size:15px;padding:16px;box-shadow:0 4px 12px rgba(2,132,199,0.35);cursor:pointer;"><span style="font-size:36px;margin-bottom:8px;">✍️</span><span>Bitte hier drücken,<br>um zu unterschreiben</span></a>');
      out = out.replace("document.getElementById('pthWebQrImg').src =", "if(document.getElementById('pthWebQrBigBtn')) document.getElementById('pthWebQrBigBtn').href = url; //");
      return out;
    };
  }
});

window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._cleanBlueOnly) {
    window._cleanBlueOnly = true;
    const orig = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(htmlStr) {
      let out = orig(htmlStr);
      out = out.replace(/<h3[^>]*>📱 Mit Smartphone unterschreiben<\/h3>\s*<p[^>]*>[\s\S]*?<\/p>/g, '');
      out = out.replace(/<a id="pthWebQrLink"[^>]*>Direkt hier unterschreiben<\/a>/g, '');
      return out;
    };
  }
});

window.addEventListener('load', function() {
  if (typeof window.pthInjectWebQrSigner === 'function' && !window._sigReceiverBound) {
    window._sigReceiverBound = true;
    const orig = window.pthInjectWebQrSigner;
    window.pthInjectWebQrSigner = function(htmlStr) {
      let out = orig(htmlStr);
      const listener = `window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.type !== 'PTH_WEB_SIGNED') return;
        const m = document.getElementById('pthWebQrModal'); if (m) m.style.display = 'none';
        const sheet = document.querySelector('.sheet');
        if (sheet && ev.data.sigUrl) {
          let box = document.getElementById('pthAppliedSigBox');
          if (!box) { box = document.createElement('div'); box.id = 'pthAppliedSigBox'; box.style.cssText = 'margin-top:24px;text-align:right;'; sheet.appendChild(box); }
          box.innerHTML = '<img src="' + ev.data.sigUrl + '" style="max-height:75px;display:inline-block;"><div style="border-top:1px solid #000;width:220px;margin-left:auto;padding-top:4px;font-size:12px;">Digital unterschrieben am ' + new Date().toLocaleDateString('de-AT') + '</div>';
          alert('✅ Vielen Dank! Ihre Unterschrift wurde in das Formular eingefügt und an das Büro gesendet.');
        }
      });`;
      return out.replace('<\/script>', listener + '</scr' + 'ipt>').replace('</script>', listener + '</scr' + 'ipt>');
    };
  }
});

window.addEventListener('load', function() {
  if (typeof window.pthBuildFullStickPayload === 'function') return;
  window.pthBuildFullStickPayload = function() {
    const keys = ['pth_doc_cats','pth_hp_tabs','pth_hp_docs','pth_hp_hidden_folders','pth_sepa_vers_list','pth_crm_contacts','pth_f1','pth_f2','pth_f3','pth_f4','pth_f5','pth_l','pth_r','pth_st_mode','pth_gk_b64'];
    const out = Object.assign({}, window.PTH_STICK_DATA || {});
    keys.forEach(k => { const v = localStorage.getItem(k); if (v) out[k] = v; });
    return out;
  };
  setInterval(() => {
    const bSave = document.getElementById('bSaveHpFile');
    if (bSave && !bSave.getAttribute('data-full-stick')) {
      bSave.setAttribute('data-full-stick', '1');
      const oldClick = bSave.onclick;
      bSave.onclick = async () => {
        window.PTH_STICK_DATA = window.pthBuildFullStickPayload();
        if (typeof oldClick === 'function') await oldClick();
      };
    }
  }, 300);
});

window.addEventListener('load', function() {
  setInterval(() => {
    const head = document.querySelector('#pthMatrixModal h3')?.parentElement;
    if (!head || head.querySelector('#bSaveToDownloadsDir')) return;
    const bDir = document.createElement('button');
    bDir.id = 'bSaveToDownloadsDir'; bDir.type = 'button';
    bDir.style.cssText = 'padding:6px 11px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:6px;';
    bDir.innerText = '📂 PDF in downloads/ ablegen';
    bDir.onclick = async () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.html';
      inp.onchange = async () => {
        const f = inp.files; if (!f) return;
        const cat = prompt('In welchem Ordner auf der Homepage soll "' + f.name + '" erscheinen?', 'KFZ & Zulassung') || 'Allgemein';
        if (window.showSaveFilePicker) {
          try {
            const h = await window.showSaveFilePicker({ suggestedName: f.name });
            const w = await h.createWritable(); await w.write(await f.arrayBuffer()); await w.close();
          } catch(e) { if (e.name === 'AbortError') return; }
        }
        const list = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== f.name);
        list.push({ title: f.name.replace(/\.pdf$/i,''), cat: cat, data: 'downloads/' + f.name, interactive: false });
        localStorage.setItem('pth_hp_docs', JSON.stringify(list));
        alert('✅ "' + f.name + '" wurde für den Ordner "' + cat + '" verknüpft!\n\nBitte die Datei in "PTH-System\\downloads" speichern und danach einmal auf "💾 Für Homepage speichern" klicken.');
      };
      inp.click();
    };
    head.insertBefore(bDir, head.lastElementChild);
  }, 300);
});

window.addEventListener('load', function() {
  setInterval(() => {
    const h3 = Array.from(document.querySelectorAll('h2,h3,div')).find(el => (el.innerText || '').trim().startsWith('Homepage-Ebenen & Dokumente verwalten'));
    const header = h3 ? h3.parentElement : null;
    if (!header || header.querySelector('#bSaveHpFile')) return;

    const bSave = document.createElement('button');
    bSave.id = 'bSaveHpFile'; bSave.type = 'button';
    bSave.style.cssText = 'padding:7px 12px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-left:auto;margin-right:10px;';
    bSave.innerText = '💾 Auf Stick & Homepage speichern (pth_stick_daten.js)';
    bSave.onclick = async () => {
      const keys = ['pth_doc_cats','pth_hp_tabs','pth_hp_docs','pth_hp_hidden_folders','pth_sepa_vers_list','pth_crm_contacts','pth_f1','pth_f2','pth_f3','pth_f4','pth_f5','pth_l','pth_r','pth_st_mode','pth_gk_b64'];
      const payload = Object.assign({}, window.PTH_STICK_DATA || {});
      keys.forEach(k => { const v = localStorage.getItem(k); if (v) payload[k] = v; });
      const content = 'window.PTH_STICK_DATA = ' + JSON.stringify(payload) + ';';
      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({ suggestedName: 'pth_stick_daten.js', types: [{ description: 'PTH Systemdaten', accept: { 'application/javascript': ['.js'] } }] });
          const w = await handle.createWritable(); await w.write(content); await w.close();
          alert('✅ Erfolgreich gespeichert! Jetzt nur noch in GitHub Desktop auf "Commit -> Push origin" klicken.');
          return;
        } catch(e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript;charset=utf-8' })); a.download = 'pth_stick_daten.js'; a.click();
    };
    header.insertBefore(bSave, header.lastElementChild);
  }, 250);
});


