window.pthOneClickSaveAll = async function() {
  const keys = ['pth_doc_cats','pth_hp_tabs','pth_hp_docs','pth_hp_hidden_folders','pth_sepa_vers_list','pth_crm_contacts','pth_f1','pth_f2','pth_f3','pth_f4','pth_f5','pth_l','pth_r','pth_st_mode','pth_gk_b64'];
  const payload = Object.assign({}, window.PTH_STICK_DATA || {});
  keys.forEach(k => { const v = localStorage.getItem(k); if (v) payload[k] = v; });
  const content = 'window.PTH_STICK_DATA = ' + JSON.stringify(payload) + ';';
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({ suggestedName: 'pth_stick_daten.js', types: [{ description: 'PTH Server-Daten', accept: { 'application/javascript': ['.js'] } }] });
      const w = await h.createWritable(); await w.write(content); await w.close();
      alert('✅ Zentraler Server- & Stick-Stand (pth_stick_daten.js) gespeichert!'); return;
    } catch(e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript' })); a.download = 'pth_stick_daten.js'; a.click();
};

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = `
    .links > div:first-child { display: block !important; }
    .rechts { display: flex !important; justify-content: center !important; align-items: flex-start !important; overflow-x: auto !important; }
    .rechts[data-v="std"] > *:not([data-pth-std="1"]) { display: none !important; }
    .rechts[data-v="sepa"] > *:not([data-pth-sepa="1"]) { display: none !important; }
    .rechts[data-v="gk"] > *:not(#pthGreenCardStage) { display: none !important; }
    .rechts[data-v="srv"] > *:not(#pthSrvSheetWrap) { display: none !important; }
  `;
  document.head.appendChild(st);
});

window.addEventListener('load', () => {
  const rechts = document.querySelector('.rechts');
  const catSel = document.querySelector('.links > div select');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!rechts || !catSel || !docSel) return;

  setTimeout(() => {
    const pubRow = document.getElementById('pthPubRow');
    if (pubRow) {
      const btns = Array.from(pubRow.querySelectorAll('button'));
      const bManage = btns.find(b => (b.innerText || '').includes('Verwalten'));
      btns.forEach(b => { if (b !== bManage) b.style.display = 'none'; });
      if (bManage) { bManage.style.cssText = 'width:100%;padding:9px 10px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;'; bManage.innerText = '🌐 Verwaltung, Homepage-Freigabe & 1-Klick Speicher'; }
    }
  }, 450);

  // Bestehende Zulassungsformulare in PthFormsDB auf den exakten Gruppennamen aus catSel angleichen
  const zOpt = Array.from(catSel.options).find(o => o.value.includes('Zulassung'));
  if (zOpt) {
    const r = indexedDB.open('PthFormsDB', 1);
    r.onsuccess = e => {
      const db = e.target.result; if (!db.objectStoreNames.contains('f')) return;
      const st = db.transaction('f', 'readwrite').objectStore('f');
      st.getAll().onsuccess = ev => {
        (ev.target.result || []).forEach(d => {
          if ((d.category || '').includes('Zulassung') || (d.name || '').includes('Einverständnis') || (d.name || '').includes('Vollmacht')) {
            if (d.category !== zOpt.value) { d.category = zOpt.value; st.put(d); }
          }
        });
      };
    };
  }

  function syncClean() {
    const grp = catSel.value || '__ALL__';
    if (grp === 'SEPA-Abbuchungsauftrag' && !Array.from(docSel.options).some(o => o.value === '__sepa__')) {
      docSel.add(new Option('💳 SEPA-Abbuchungsauftrag (Alle Versicherer)', '__sepa__'));
    }
    Array.from(docSel.options).forEach(o => {
      if (!o.value) return;
      let docGrp = (o.value === '__sepa__') ? 'SEPA-Abbuchungsauftrag' : o.value.startsWith('Grüne Karte') ? 'Grüne Karte' : o.value.startsWith('__srv_') ? 'Allgemeine Versicherungsformulare' : grp;
      const ok = (grp === '__ALL__' || docGrp === grp);
      o.hidden = !ok; o.disabled = !ok;
    });
    if (grp === 'SEPA-Abbuchungsauftrag' && docSel.value !== '__sepa__') { docSel.value = '__sepa__'; docSel.dispatchEvent(new Event('change')); }
    else if (docSel.options.item(docSel.selectedIndex)?.hidden) {
      const f = Array.from(docSel.options).find(o => o.value && !o.hidden);
      if (f) { docSel.value = f.value; docSel.dispatchEvent(new Event('change')); }
    }

    Array.from(rechts.children).forEach(ch => {
      const t = ch.innerText || '';
      if (t.includes('SEPA') || ch.querySelector('h1')?.innerText.includes('SEPA')) ch.setAttribute('data-pth-sepa', '1');
      else if (ch.id !== 'pthGreenCardStage' && ch.id !== 'pthSrvSheetWrap' && ch.className !== 'blatt') ch.setAttribute('data-pth-std', '1');
    });
    const v = docSel.value || '';
    rechts.setAttribute('data-v', (v === '__sepa__' || grp === 'SEPA-Abbuchungsauftrag') ? 'sepa' : v.startsWith('Grüne Karte') ? 'gk' : v.startsWith('__srv_') ? 'srv' : 'std');
  }

  catSel.addEventListener('change', () => setTimeout(syncClean, 90));
  docSel.addEventListener('change', () => setTimeout(syncClean, 40));
  setTimeout(syncClean, 450);
});


window.addEventListener('load', () => {
  const INS = ['Allianz', 'Wiener Städtische', 'Wüstenrot', 'ERGO', 'GRAWE', 'NV', 'EUROHERC', 'UNIQA', 'Generali', 'Donau', 'Helvetia', 'Zürich', 'PTH'];
  setInterval(() => {
    const modal = document.getElementById('pthHpMgrModal');
    const box = modal ? modal.firstElementChild : null;
    if (!box) return;
    box.style.maxWidth = '1180px'; box.style.width = '95vw'; box.style.maxHeight = '92vh';

    const head = box.firstElementChild;
    if (head && !head.querySelector('#bModalOneClickSave')) {
      const bSave = document.createElement('button'); bSave.id = 'bModalOneClickSave'; bSave.type = 'button';
      bSave.style.cssText = 'padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-left:auto;margin-right:10px;';
      bSave.innerText = '💾 1-Klick auf Stick & Server speichern';
      bSave.onclick = window.pthOneClickSaveAll;
      head.insertBefore(bSave, head.lastElementChild);
    }

    const grpSel = Array.from(box.querySelectorAll('select')).find(s => (s.parentElement?.innerText || '').includes('Nach Gruppe filtern'));
    if (grpSel && !document.getElementById('pthHpInsFilter')) {
      const bar = grpSel.parentElement;
      bar.style.display = 'flex'; bar.style.flexWrap = 'wrap'; bar.style.alignItems = 'center'; bar.style.gap = '10px';
      const insSel = document.createElement('select'); insSel.id = 'pthHpInsFilter';
      insSel.style.cssText = 'padding:6px 8px;border-radius:6px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;background:#fefce8;min-width:210px;';
      insSel.add(new Option('🏢 Alle Versicherer', '__ALL__'));
      INS.forEach(i => insSel.add(new Option(i, i)));
      bar.appendChild(insSel);
    }
  }, 200);
});


window.addEventListener('load', () => {
  const INS = ['Allianz', 'Wiener Städtische', 'Wüstenrot', 'ERGO', 'GRAWE', 'NV', 'EUROHERC', 'UNIQA', 'Generali', 'Donau', 'Helvetia', 'Zürich', 'PTH'];
  setInterval(async () => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const grpSel = box ? Array.from(box.querySelectorAll('select')).find(s => (s.parentElement?.innerText || '').includes('Nach Gruppe filtern')) : null;
    if (!box || !grpSel) return;

    if (!box.querySelector('#pthAllDocsManagerList')) {
      const listWrap = document.createElement('div'); listWrap.id = 'pthAllDocsManagerList';
      listWrap.style.cssText = 'margin-top:10px;border-top:1px solid #cbd5e1;';
      box.appendChild(listWrap);

      const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
      const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
      const items = [];

      // 1. Alle Formulare aus PthFormsDB (inkl. KFZ Zulassungsformulare) laden
      try {
        const db = await new Promise(res => { const r = indexedDB.open('PthFormsDB', 1); r.onsuccess = e => res(e.target.result); r.onerror = () => res(null); });
        if (db && db.objectStoreNames.contains('f')) {
          const allDb = await new Promise(res => { db.transaction('f','readonly').objectStore('f').getAll().onsuccess = e => res(e.target.result || []); });
          allDb.forEach(d => {
            if (!d.name || d.name.startsWith('Grüne Karte')) return;
            const defCat = (d.name.includes('Einverständnis') || d.name.includes('Vollmacht') || (d.category || '').includes('Zulassung')) ? (tabs.find(t => t.includes('Zulassung')) || tabs.at(0)) : (d.category || tabs.at(1) || tabs.at(0));
            items.push({ title: d.name, defCat: defCat, html: '<h1>' + (d.title || d.name) + '</h1>' });
          });
        }
      } catch(e) {}

      // 2. Alle 12 Server-Formulare (Allianz, Wiener Städtische, PTH) dazunehmen
      const srv = window.PTH_SERVER_FORMS || {};
      Object.keys(srv).forEach(k => {
        const d = srv[k], t = d.label.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
        if (!items.some(x => x.title === t)) {
          const rowsHtml = d.fields.map(f => `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:230px;">${f}:</span><input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:2px 5px;"></div>`).join('');
          items.push({ title: t, defCat: (tabs.find(x => x.includes('Allgemein')) || tabs.at(0)), html: `<h1 style="text-align:center;font-size:18px;">${d.head}</h1><h2 style="text-align:center;font-size:13px;color:#475569;margin-bottom:18px;">${d.sub}</h2>${rowsHtml}` });
        }
      });

      items.forEach(it => {
        const rec = hpDocs.find(x => x.title === it.title);
        const row = document.createElement('div'); row.className = 'pth-mgr-doc-row';
        row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #e2e8f0;';
        const inp = document.createElement('input'); inp.type = 'text'; inp.value = it.title;
        inp.style.cssText = 'flex:1;min-width:280px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:4px;font-weight:bold;font-size:12px;';

        const rIns = document.createElement('select');
        rIns.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;min-width:140px;';
        rIns.add(new Option('Alle / Neutral', 'Alle / Neutral')); INS.forEach(i => rIns.add(new Option(i, i)));
        rIns.value = (rec && rec.insurer) ? rec.insurer : (INS.find(i => it.title.toLowerCase().includes(i.toLowerCase())) || 'Alle / Neutral');

        const rCat = document.createElement('select');
        rCat.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;min-width:210px;';
        tabs.forEach(t => rCat.add(new Option(t, t)));
        rCat.value = (rec && (rec.cat || rec.category)) ? (rec.cat || rec.category) : it.defCat;

        const bPub = document.createElement('button'); bPub.type = 'button';
        const setPub = (on) => { bPub.style.cssText = 'padding:5px 10px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;min-width:150px;background:' + (on ? '#059669' : '#64748b'); bPub.innerText = on ? '🌐 Auf Homepage aktiv' : '➕ Homepage freigeben'; };
        setPub(!!(rec && rec.published !== false));

        const persist = (pubOn) => {
          let all = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== it.title && x.title !== inp.value.trim());
          all.push({ title: inp.value.trim(), insurer: rIns.value, cat: rCat.value, category: rCat.value, interactive: true, published: pubOn, html: it.html });
          localStorage.setItem('pth_hp_docs', JSON.stringify(all));
        };

        bPub.onclick = () => { const next = !bPub.innerText.includes('🌐'); persist(next); setPub(next); };
        rCat.onchange = () => persist(bPub.innerText.includes('🌐'));
        rIns.onchange = () => persist(bPub.innerText.includes('🌐'));
        inp.onchange = () => persist(bPub.innerText.includes('🌐'));

        row.appendChild(inp); row.appendChild(rIns); row.appendChild(rCat); row.appendChild(bPub);
        listWrap.appendChild(row);
      });
    }

    const emptyMsg = Array.from(box.querySelectorAll('div, p')).find(el => (el.innerText || '').trim() === 'In dieser Gruppe sind aktuell keine Dokumente abgelegt.');
    if (emptyMsg) emptyMsg.style.display = 'none';

    const vGrp = grpSel.value || '__ALL__', vIns = (document.getElementById('pthHpInsFilter')?.value || '__ALL__').toLowerCase();
    box.querySelectorAll('.pth-mgr-doc-row').forEach(r => {
      const sels = r.querySelectorAll('select');
      const rInsVal = (sels.item(0)?.value || '').toLowerCase(), rCatVal = sels.item(1)?.value || '';
      const txt = (r.querySelector('input')?.value || '').toLowerCase();
      const ok = (vGrp === '__ALL__' || rCatVal === vGrp) && (vIns === '__all__' || rInsVal === vIns || txt.includes(vIns));
      r.style.setProperty('display', ok ? 'flex' : 'none', 'important');
    });
  }, 200);
});

window.addEventListener('load', () => {
  const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
  const kfzTab = tabs.find(t => t.includes('Zulassung')) || tabs.at(0);
  const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
  const title = 'Einverständniserklärung (§ 37 KFG 1967)';
  if (!docs.some(d => d.title === title)) {
    docs.unshift({ title: title, insurer: 'Alle / Neutral', cat: kfzTab, category: kfzTab, interactive: true, published: true, html: '<h1 style="text-align:center;">EINVERSTÄNDNISERKLÄRUNG (§ 37 KFG 1967)</h1>' });
    localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
  }
});

window.addEventListener('load', () => {
  const INS = ['Allianz', 'Wiener Städtische', 'Wüstenrot', 'ERGO', 'GRAWE', 'NV', 'EUROHERC', 'UNIQA', 'Generali', 'Donau', 'Helvetia', 'Zürich', 'PTH'];
  setInterval(async () => {
    const listWrap = document.getElementById('pthAllDocsManagerList');
    if (!listWrap || listWrap.getAttribute('data-zl-loaded')) return;
    listWrap.setAttribute('data-zl-loaded', '1');

    const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
    const kfzTab = tabs.find(t => t.includes('Zulassung')) || tabs.at(0);
    const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
    const existingTitles = Array.from(listWrap.querySelectorAll('input')).map(i => i.value.trim());

    const db = await new Promise(res => { const r = indexedDB.open('PthFormsDB', 1); r.onsuccess = e => res(e.target.result); r.onerror = () => res(null); });
    const dbDocs = (db && db.objectStoreNames.contains('f')) ? await new Promise(res => { db.transaction('f','readonly').objectStore('f').getAll().onsuccess = e => res(e.target.result || []); }) : [];

    const combined = [...hpDocs, ...dbDocs.map(d => ({ title: d.name, cat: d.category || kfzTab, interactive: true, published: true }))];
    combined.forEach(item => {
      const title = (item.title || '').trim();
      if (!title || title.startsWith('Grüne Karte') || existingTitles.includes(title)) return;
      existingTitles.push(title);

      const row = document.createElement('div'); row.className = 'pth-mgr-doc-row';
      row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #e2e8f0;';
      const inp = document.createElement('input'); inp.type = 'text'; inp.value = title;
      inp.style.cssText = 'flex:1;min-width:280px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:4px;font-weight:bold;font-size:12px;';

      const rIns = document.createElement('select');
      rIns.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;min-width:140px;';
      rIns.add(new Option('Alle / Neutral', 'Alle / Neutral')); INS.forEach(i => rIns.add(new Option(i, i)));
      rIns.value = item.insurer || (INS.find(i => title.toLowerCase().includes(i.toLowerCase())) || 'Alle / Neutral');

      const rCat = document.createElement('select');
      rCat.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;min-width:210px;';
      tabs.forEach(t => rCat.add(new Option(t, t)));
      const rawCat = item.cat || item.category || kfzTab;
      rCat.value = tabs.includes(rawCat) ? rawCat : kfzTab;

      const bPub = document.createElement('button'); bPub.type = 'button';
      const setPub = (on) => { bPub.style.cssText = 'padding:5px 10px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;min-width:150px;background:' + (on ? '#059669' : '#64748b'); bPub.innerText = on ? '🌐 Auf Homepage aktiv' : '➕ Homepage freigeben'; };
      setPub(item.published !== false);

      const saveItem = (pubOn) => {
        let all = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== title && x.title !== inp.value.trim());
        all.push({ title: inp.value.trim(), insurer: rIns.value, cat: rCat.value, category: rCat.value, interactive: true, published: pubOn, html: item.html || ('<h1>' + inp.value.trim() + '</h1>') });
        localStorage.setItem('pth_hp_docs', JSON.stringify(all));
      };

      bPub.onclick = () => { const next = !bPub.innerText.includes('🌐'); saveItem(next); setPub(next); };
      rCat.onchange = () => saveItem(bPub.innerText.includes('🌐'));
      rIns.onchange = () => saveItem(bPub.innerText.includes('🌐'));
      inp.onchange = () => saveItem(bPub.innerText.includes('🌐'));

      row.appendChild(inp); row.appendChild(rIns); row.appendChild(rCat); row.appendChild(bPub);
      listWrap.insertBefore(row, listWrap.firstChild);
    });
  }, 250);
});

window.addEventListener('load', () => {
  const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
  const kfzTab = tabs.find(t => t.includes('Zulassung')) || 'KFZ Zulassungsformulare';
  const versTab = tabs.find(t => t.includes('Allgemein')) || 'Allgemeine Versicherungsformulare';
  const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');

  let changed = false;
  docs.forEach(d => {
    const t = (d.title || '');
    const isInsurerForm = /^(Allianz|Wiener Städtische|Wüstenrot|ERGO|GRAWE|NV|EUROHERC|UNIQA|Generali|Donau|Helvetia|Zürich|PTH)\s*[–-]/i.test(t);
    if (isInsurerForm && (d.cat || '').includes('Zulassung')) {
      d.cat = versTab; d.category = versTab; changed = true;
    }
  });
  if (changed) localStorage.setItem('pth_hp_docs', JSON.stringify(docs));

  setInterval(() => {
    const catSel = document.querySelector('.links > div select');
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    if (!catSel || !docSel) return;

    if (catSel.value && catSel.value.includes('Zulassung')) {
      Array.from(docSel.options).forEach(o => {
        if (o.value.startsWith('__srv_') || o.text.includes('Wiener Städtische') || o.text.includes('Allianz')) {
          o.hidden = true; o.disabled = true;
        }
      });
      const cur = docSel.options.item(docSel.selectedIndex);
      if (!cur || cur.hidden) {
        const firstOk = Array.from(docSel.options).find(o => o.value && !o.hidden);
        if (firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }
      }
    }
  }, 200);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    if (!box) return;
    // Originale Doppel-Zeilen von studio.js (mit 💾-Button) ausblenden, damit nur unsere einheitliche Liste (#pthAllDocsManagerList) angezeigt wird
    Array.from(box.querySelectorAll('div')).forEach(row => {
      if (row.closest('#pthAllDocsManagerList')) return;
      if (row.querySelector('input[type="text"]') && row.querySelector('select') && (row.innerText || '').includes('💾')) {
        row.style.setProperty('display', 'none', 'important');
      }
    });
  }, 150);
});
