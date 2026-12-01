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
    #pthHpMgrModal > div > div:not(:first-child):not(:nth-child(2)):not(#pthCleanFilterBar):not(#pthAllDocsManagerList) { display: none !important; }
  `;
  document.head.appendChild(st);

  setTimeout(() => {
    const pubRow = document.getElementById('pthPubRow');
    if (pubRow) {
      const btns = Array.from(pubRow.querySelectorAll('button'));
      const bManage = btns.find(b => (b.innerText || '').includes('Verwalten'));
      btns.forEach(b => { if (b !== bManage) b.style.display = 'none'; });
      if (bManage) { bManage.style.cssText = 'width:100%;padding:9px 10px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;'; bManage.innerText = '🌐 Verwaltung, Homepage-Freigabe & 1-Klick Speicher'; }
    }
  }, 450);

  const rechts = document.querySelector('.rechts'), catSel = document.querySelector('.links > div select');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!rechts || !catSel || !docSel) return;

  function routeView() {
    const grp = catSel.value || '__ALL__';
    const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
    if (!Array.from(catSel.options).some(o => o.value === 'SEPA-Abbuchungsauftrag')) catSel.add(new Option('SEPA-Abbuchungsauftrag', 'SEPA-Abbuchungsauftrag'));
    if (!Array.from(docSel.options).some(o => o.value === '__sepa__')) docSel.add(new Option('💳 SEPA-Abbuchungsauftrag (Alle Versicherer)', '__sepa__'));

    let firstOk = null;
    Array.from(docSel.options).forEach(o => {
      if (!o.value) return;
      const clean = o.text.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      const rec = hpDocs.find(x => x.title === clean);
      let dGrp = rec ? (rec.cat || rec.category) : '';
      if (!dGrp) {
        if (o.value === '__sepa__') dGrp = 'SEPA-Abbuchungsauftrag';
        else if (o.value.startsWith('Grüne Karte')) dGrp = 'Grüne Karte';
        else if (o.value.startsWith('__zl_')) dGrp = grp.includes('Zulassung') ? grp : 'KFZ Zulassungsformulare';
        else if (o.value.startsWith('__srv_')) dGrp = 'Allgemeine Versicherungsformulare';
      }
      const ok = (grp === '__ALL__' || dGrp === grp);
      o.hidden = !ok; o.disabled = !ok;
      if (ok && !firstOk) firstOk = o;
    });

    if (grp === 'SEPA-Abbuchungsauftrag' && docSel.value !== '__sepa__') { docSel.value = '__sepa__'; docSel.dispatchEvent(new Event('change')); }
    else if (docSel.options.item(docSel.selectedIndex)?.hidden && firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }

    Array.from(rechts.children).forEach(ch => {
      const t = ch.innerText || '';
      if (t.includes('SEPA-Lastschrift')) ch.setAttribute('data-pth-sepa', '1');
      else if (ch.id !== 'pthGreenCardStage' && ch.id !== 'pthSrvSheetWrap' && ch.className !== 'blatt') ch.setAttribute('data-pth-std', '1');
    });
    const v = docSel.value || '';
    rechts.setAttribute('data-v', (v === '__sepa__' || grp === 'SEPA-Abbuchungsauftrag') ? 'sepa' : v.startsWith('Grüne Karte') ? 'gk' : v.startsWith('__srv_') || v.startsWith('__zl_') ? 'srv' : 'std');
  }

  catSel.addEventListener('change', () => setTimeout(routeView, 110));
  docSel.addEventListener('change', () => setTimeout(routeView, 50));
  setTimeout(routeView, 450);
});

window.addEventListener('load', () => {
  const INS = ['Allianz', 'Wiener Städtische', 'Wüstenrot', 'ERGO', 'GRAWE', 'NV', 'EUROHERC', 'UNIQA', 'Generali', 'Donau', 'Helvetia', 'Zürich', 'PTH'];
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    if (!box) return;
    box.style.maxWidth = '1180px'; box.style.width = '95vw'; box.style.maxHeight = '92vh';

    // 1. 1-Klick-Speicherbutton in der Kopfzeile
    const head = box.firstElementChild;
    if (head && !head.querySelector('#bModalOneClickSave')) {
      const bSave = document.createElement('button'); bSave.id = 'bModalOneClickSave'; bSave.type = 'button';
      bSave.style.cssText = 'padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-left:auto;margin-right:10px;';
      bSave.innerText = '💾 1-Klick auf Stick & Server speichern'; bSave.onclick = window.pthOneClickSaveAll;
      head.insertBefore(bSave, head.lastElementChild);
    }

    // 2. Gruppen-Homepage-Freigabe direkt in den Gruppenzeilen (KFZ Zulassungsformulare / Allgemeine Versicherungsformulare)
    const hidden = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
    const ebeneBox = box.children.item(1);
    if (ebeneBox) {
      Array.from(ebeneBox.querySelectorAll('div')).forEach(row => {
        if (row.querySelector('input') || row.querySelector('.pth-grp-pub')) return;
        const btns = row.querySelectorAll('button');
        const labelEl = row.firstElementChild;
        const gName = labelEl ? labelEl.innerText.trim() : '';
        if (btns.length === 2 && gName && !gName.includes('Homepage-Ebenen')) {
          const bVis = document.createElement('button'); bVis.type = 'button'; bVis.className = 'pth-grp-pub';
          const paint = (isHid) => { bVis.style.cssText = 'padding:5px 10px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;margin-right:6px;background:' + (isHid ? '#64748b' : '#059669'); bVis.innerText = isHid ? '🚫 Gruppe versteckt' : '🌐 Gruppe auf Homepage'; };
          paint(hidden.includes(gName));
          bVis.onclick = () => {
            let h = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
            const nowHid = !h.includes(gName);
            if (nowHid) h.push(gName); else h = h.filter(x => x !== gName);
            localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(h));
            const allTabs = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
            localStorage.setItem('pth_hp_tabs', JSON.stringify(allTabs.filter(x => !h.includes(x))));
            paint(nowHid);
          };
          btns.item(0).parentElement.insertBefore(bVis, btns.item(0));
        }
      });
    }

    // 3. Einmaliger Aufbau von Doppel-Filterleiste & Formularliste (ohne Flackern!)
    if (!document.getElementById('pthAllDocsManagerList')) {
      const fBar = document.createElement('div'); fBar.id = 'pthCleanFilterBar';
      fBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;margin:10px 0;';

      const gSel = document.createElement('select'); gSel.id = 'pthCleanGrpFilter';
      gSel.style.cssText = 'flex:1;min-width:220px;padding:6px 8px;border-radius:5px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;';
      gSel.add(new Option('📂 Alle Gruppen anzeigen', '__ALL__'));
      const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
      tabs.forEach(t => gSel.add(new Option(t, t)));

      const iSel = document.createElement('select'); iSel.id = 'pthCleanInsFilter';
      iSel.style.cssText = 'flex:1;min-width:220px;padding:6px 8px;border-radius:5px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;background:#fefce8;';
      iSel.add(new Option('🏢 Alle Versicherer anzeigen', '__ALL__'));
      INS.forEach(i => iSel.add(new Option(i, i)));

      fBar.appendChild(gSel); fBar.appendChild(iSel);
      box.appendChild(fBar);

      const listWrap = document.createElement('div'); listWrap.id = 'pthAllDocsManagerList';
      listWrap.style.cssText = 'border-top:1px solid #cbd5e1;';
      box.appendChild(listWrap);

      const applyFilter = () => {
        const vG = gSel.value || '__ALL__', vI = (iSel.value || '__ALL__').toLowerCase();
        listWrap.querySelectorAll('.pth-mgr-doc-row').forEach(r => {
          const sels = r.querySelectorAll('select');
          const rIns = (sels.item(0)?.value || '').toLowerCase(), rCat = sels.item(1)?.value || '';
          const txt = (r.querySelector('input')?.value || '').toLowerCase();
          r.style.display = ((vG === '__ALL__' || rCat === vG) && (vI === '__all__' || rIns === vI || txt.includes(vI))) ? 'flex' : 'none';
        });
      };
      gSel.onchange = applyFilter; iSel.onchange = applyFilter;

      const kfzTab = tabs.find(t => t.includes('Zulassung')) || tabs.at(0), versTab = tabs.find(t => t.includes('Allgemein')) || tabs.at(1) || tabs.at(0);
      const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]'), srv = window.PTH_SERVER_FORMS || {};
      Object.keys(srv).forEach(k => {
        const d = srv[k], title = d.label.replace(/^[^\wÄÖÜäöüß]+/, '').trim(), rec = hpDocs.find(x => x.title === title);
        const row = document.createElement('div'); row.className = 'pth-mgr-doc-row';
        row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #e2e8f0;';
        const inp = document.createElement('input'); inp.type = 'text'; inp.value = title; inp.style.cssText = 'flex:1;min-width:280px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:4px;font-weight:bold;font-size:12px;';
        const rIns = document.createElement('select'); rIns.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;min-width:140px;';
        rIns.add(new Option('Alle / Neutral', 'Alle / Neutral')); INS.forEach(i => rIns.add(new Option(i, i)));
        rIns.value = (rec && rec.insurer) ? rec.insurer : (INS.find(i => title.toLowerCase().includes(i.toLowerCase())) || 'Alle / Neutral');
        const rCat = document.createElement('select'); rCat.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;min-width:210px;';
        tabs.forEach(t => rCat.add(new Option(t, t)));
        rCat.value = (rec && (rec.cat || rec.category)) ? (rec.cat || rec.category) : (k.startsWith('__zl_') ? kfzTab : versTab);

        const bPub = document.createElement('button'); bPub.type = 'button';
        const setPub = (on) => { bPub.style.cssText = 'padding:6px 11px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;min-width:155px;background:' + (on ? '#059669' : '#64748b'); bPub.innerText = on ? '🌐 Auf Homepage aktiv' : '➕ Homepage freigeben'; };
        setPub(!!(rec && rec.published !== false));

        const saveDoc = (pubOn) => {
          let all = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== title && x.title !== inp.value.trim());
          const rowsHtml = d.fields.map(f => `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:230px;">${f}:</span><input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:2px 5px;"></div>`).join('');
          all.push({ title: inp.value.trim(), insurer: rIns.value, cat: rCat.value, category: rCat.value, interactive: true, published: pubOn, html: `<h1 style="text-align:center;font-size:18px;">${d.head}</h1><h2 style="text-align:center;font-size:13px;color:#475569;margin-bottom:18px;">${d.sub}</h2>${rowsHtml}` });
          localStorage.setItem('pth_hp_docs', JSON.stringify(all)); applyFilter();
        };
        bPub.onclick = () => { const next = !bPub.innerText.includes('🌐'); saveDoc(next); setPub(next); };
        rCat.onchange = () => saveDoc(bPub.innerText.includes('🌐')); rIns.onchange = () => saveDoc(bPub.innerText.includes('🌐')); inp.onchange = () => saveDoc(bPub.innerText.includes('🌐'));

        const bDel = document.createElement('button'); bDel.type = 'button'; bDel.style.cssText = 'padding:6px 10px;background:#dc2626;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;'; bDel.innerText = '🗑';
        bDel.onclick = () => { if (!confirm('Formular "' + inp.value.trim() + '" löschen?')) return; localStorage.setItem('pth_hp_docs', JSON.stringify(JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => x.title !== inp.value.trim()))); row.remove(); };

        row.appendChild(inp); row.appendChild(rIns); row.appendChild(rCat); row.appendChild(bPub); row.appendChild(bDel);
        listWrap.appendChild(row);
      });
    }
  }, 300);
});

window.addEventListener('load', () => {
  // Nur aktive Formulare (published !== false) und freigegebene Gruppen für die Homepage bereitstellen
  const syncPublished = () => {
    const hidden = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
    const allTabs = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
    localStorage.setItem('pth_hp_tabs', JSON.stringify(allTabs.filter(t => !hidden.includes(t))));
  };
  syncPublished();

  // Auch beim Löschen einer Gruppe in der Verwaltung sofort pth_hp_docs & pth_hp_tabs bereinigen
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('button');
    if (!btn || (btn.innerText || '').trim() !== '🗑') return;
    if (btn.closest('#pthAllDocsManagerList')) return;
    setTimeout(() => {
      const tabs = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
      localStorage.setItem('pth_hp_tabs', JSON.stringify(tabs));
    }, 100);
  }, true);
});

window.addEventListener('load', () => {
  // 1. Grüne Karten aus Homepage-Daten entfernen & SEPA-Gruppe + SEPA-Mandat in der Homepage-Verwaltung bereitstellen
  const cleanTabs = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]').filter(t => t && !t.startsWith('Grüne Karte'));
  if (!cleanTabs.includes('SEPA-Abbuchungsauftrag')) cleanTabs.push('SEPA-Abbuchungsauftrag');
  localStorage.setItem('pth_doc_cats', JSON.stringify(cleanTabs));

  const hidden = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
  localStorage.setItem('pth_hp_tabs', JSON.stringify(cleanTabs.filter(t => !hidden.includes(t))));

  let hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(d => !(d.title || '').startsWith('Grüne Karte'));
  if (!hpDocs.some(d => (d.title || '').includes('SEPA-Lastschriftmandat'))) {
    hpDocs.unshift({
      title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)',
      insurer: 'Alle / Neutral',
      cat: 'SEPA-Abbuchungsauftrag',
      category: 'SEPA-Abbuchungsauftrag',
      interactive: true,
      published: true,
      html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1><p style="text-align:center;">Ermächtigung zum Einzug von Forderungen mittels SEPA-Lastschrift</p>'
    });
  }
  localStorage.setItem('pth_hp_docs', JSON.stringify(hpDocs));

  // 2. SEPA im Verwaltungsfenster einbinden & Gruppen-Freigabe/Wegnahme in jeder Gruppenzeile setzen
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    if (!box) return;

    // Gruppen-Zeilen: Button "🌐 Auf Homepage aktiv" / "🚫 Von Homepage weggenommen" links neben dem blauen Stift einfügen
    const hidList = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
    Array.from(box.querySelectorAll('button')).forEach(editBtn => {
      const txtBtn = (editBtn.innerText || '').trim();
      if (txtBtn !== '✏️' && !editBtn.title?.includes('Umbenennen')) return;
      const row = editBtn.closest('div[style*="border"]') || editBtn.parentElement?.parentElement;
      if (!row || row.closest('#pthAllDocsManagerList') || row.querySelector('input') || row.querySelector('.pth-grp-toggle')) return;

      const labelNode = Array.from(row.querySelectorAll('span, div, strong')).find(el => el.children.length === 0 && el.innerText.trim().length > 1 && el.innerText.trim() !== '✏️' && el.innerText.trim() !== '🗑');
      const gName = labelNode ? labelNode.innerText.trim() : '';
      if (!gName || gName.startsWith('Grüne Karte')) return;

      const bToggle = document.createElement('button');
      bToggle.type = 'button'; bToggle.className = 'pth-grp-toggle';
      const paintGrp = (isRemoved) => {
        bToggle.style.cssText = 'padding:5px 11px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;margin-right:6px;background:' + (isRemoved ? '#dc2626' : '#059669');
        bToggle.innerText = isRemoved ? '🚫 Von Homepage weggenommen' : '🌐 Auf Homepage aktiv';
      };
      paintGrp(hidList.includes(gName));

      bToggle.onclick = () => {
        let h = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        const nextRemoved = !h.includes(gName);
        if (nextRemoved) h.push(gName); else h = h.filter(x => x !== gName);
        localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(h));
        const all = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
        localStorage.setItem('pth_hp_tabs', JSON.stringify(all.filter(x => !h.includes(x))));
        paintGrp(nextRemoved);
      };
      editBtn.parentElement.insertBefore(bToggle, editBtn);
    });

    // SEPA-Zeile in der unteren Formularliste (#pthAllDocsManagerList) ergänzen (ohne Grüne Karten)
    const listWrap = document.getElementById('pthAllDocsManagerList');
    if (listWrap && !listWrap.querySelector('[data-sepa-row="1"]')) {
      const seRec = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').find(d => (d.title || '').includes('SEPA-Lastschriftmandat')) || {};
      const row = document.createElement('div');
      row.className = 'pth-mgr-doc-row'; row.setAttribute('data-sepa-row', '1');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #e2e8f0;';

      const inp = document.createElement('input'); inp.type = 'text'; inp.value = seRec.title || 'SEPA-Lastschriftmandat (Abbuchungsauftrag)';
      inp.style.cssText = 'flex:1;min-width:280px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:4px;font-weight:bold;font-size:12px;';

      const rIns = document.createElement('select');
      rIns.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;min-width:140px;';
      ['Alle / Neutral','Allianz','Wiener Städtische','Wüstenrot','ERGO','GRAWE','NV','EUROHERC','UNIQA','Generali','Donau','Helvetia','Zürich','PTH'].forEach(i => rIns.add(new Option(i, i)));
      rIns.value = seRec.insurer || 'Alle / Neutral';

      const rCat = document.createElement('select');
      rCat.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;min-width:210px;';
      cleanTabs.forEach(t => rCat.add(new Option(t, t)));
      rCat.value = seRec.cat || 'SEPA-Abbuchungsauftrag';

      const bPub = document.createElement('button'); bPub.type = 'button';
      const setPub = (on) => { bPub.style.cssText = 'padding:6px 11px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;min-width:155px;background:' + (on ? '#059669' : '#64748b'); bPub.innerText = on ? '🌐 Auf Homepage aktiv' : '➕ Homepage freigeben'; };
      setPub(seRec.published !== false);

      const saveSepa = (pubOn) => {
        let all = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(x => !(x.title || '').includes('SEPA-Lastschriftmandat'));
        all.unshift({ title: inp.value.trim(), insurer: rIns.value, cat: rCat.value, category: rCat.value, interactive: true, published: pubOn, html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1>' });
        localStorage.setItem('pth_hp_docs', JSON.stringify(all));
      };
      bPub.onclick = () => { const next = !bPub.innerText.includes('🌐'); saveSepa(next); setPub(next); };
      rCat.onchange = () => saveSepa(bPub.innerText.includes('🌐'));
      rIns.onchange = () => saveSepa(bPub.innerText.includes('🌐'));
      inp.onchange = () => saveSepa(bPub.innerText.includes('🌐'));

      row.appendChild(inp); row.appendChild(rIns); row.appendChild(rCat); row.appendChild(bPub);
      listWrap.insertBefore(row, listWrap.firstChild);
    }
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    if (!box) return;
    const hidList = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');

    // Jede Gruppenzeile unter "Homepage-Ebenen" erkennen (hat 2 Buttons: Blau + Rot, und kein Input-Feld)
    Array.from(box.querySelectorAll('div')).forEach(row => {
      if (row.closest('#pthAllDocsManagerList') || row.querySelector('input') || row.querySelector('select') || row.querySelector('.pth-ebene-pub')) return;
      const btns = Array.from(row.querySelectorAll(':scope > button, :scope > div > button'));
      if (btns.length !== 2) return;

      const labelEl = Array.from(row.children).find(el => el.tagName !== 'BUTTON' && !el.querySelector('button') && el.innerText.trim().length > 1);
      const gName = labelEl ? labelEl.innerText.trim() : '';
      if (!gName || gName.includes('Homepage-Ebenen') || gName.startsWith('Grüne Karte')) return;

      const bPub = document.createElement('button');
      bPub.type = 'button';
      bPub.className = 'pth-ebene-pub';
      const paint = (isHidden) => {
        bPub.style.cssText = 'padding:5px 11px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;margin-left:auto;margin-right:6px;background:' + (isHidden ? '#dc2626' : '#059669');
        bPub.innerText = isHidden ? '🚫 Von Homepage weggenommen' : '🌐 Auf Homepage aktiv';
      };
      paint(hidList.includes(gName));

      bPub.onclick = () => {
        let h = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        const nowHidden = !h.includes(gName);
        if (nowHidden) h.push(gName); else h = h.filter(x => x !== gName);
        localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(h));
        const allTabs = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
        localStorage.setItem('pth_hp_tabs', JSON.stringify(allTabs.filter(x => !h.includes(x))));
        paint(nowHidden);
      };

      btns.item(0).parentElement.insertBefore(bPub, btns.item(0));
    });
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!ebeneBox) return;

    const allCats = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare","SEPA-Abbuchungsauftrag"]').filter(t => t && !t.startsWith('Grüne Karte'));
    const hidden = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
    const sig = JSON.stringify({ allCats, hidden });

    let bar = document.getElementById('pthGroupHomeSwitchBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'pthGroupHomeSwitchBar';
      bar.style.cssText = 'margin-top:8px;padding:8px 10px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
      ebeneBox.appendChild(bar);
    }
    if (bar.getAttribute('data-sig') === sig) return;
    bar.setAttribute('data-sig', sig);
    bar.innerHTML = '<span style="font-weight:bold;font-size:12px;color:#0f2942;margin-right:4px;">🌐 Sichtbarkeit der Gruppen auf Homepage:</span>';

    allCats.forEach(gName => {
      const isHidden = hidden.includes(gName);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = 'padding:6px 11px;border:none;border-radius:5px;font-weight:bold;font-size:11.5px;cursor:pointer;color:#fff;background:' + (isHidden ? '#dc2626' : '#059669');
      btn.innerText = (isHidden ? '🚫 ' : '🌐 ') + gName + (isHidden ? ' (versteckt)' : ' (aktiv)');
      btn.onclick = () => {
        let h = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        if (h.includes(gName)) h = h.filter(x => x !== gName); else h.push(gName);
        localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(h));
        localStorage.setItem('pth_hp_tabs', JSON.stringify(allCats.filter(x => !h.includes(x))));
        bar.removeAttribute('data-sig');
      };
      bar.appendChild(btn);
    });
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const listWrap = document.getElementById('pthAllDocsManagerList');
    if (!listWrap) return;
    const allCats = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare","SEPA-Abbuchungsauftrag"]').filter(t => t && !t.startsWith('Grüne Karte'));

    listWrap.querySelectorAll('.pth-mgr-doc-row').forEach(row => {
      if (row.getAttribute('data-cat-wired')) return;
      row.setAttribute('data-cat-wired', '1');
      const inp = row.querySelector('input[type="text"]');
      const sels = row.querySelectorAll('select');
      const rIns = sels.item(0), rCat = sels.item(1);
      const bPub = row.querySelector('button');
      if (!inp || !rCat) return;

      // Alle aktuellen Gruppen (inkl. neu angelegter!) im Gruppen-Dropdown der Zeile anbieten
      const curVal = rCat.value;
      rCat.innerHTML = '';
      allCats.forEach(c => rCat.add(new Option(c, c)));
      if (allCats.includes(curVal)) rCat.value = curVal;

      rCat.addEventListener('change', () => {
        const title = inp.value.trim();
        const newCat = rCat.value;
        const pubOn = bPub ? bPub.innerText.includes('🌐') : true;
        let all = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
        const idx = all.findIndex(x => x.title === title);
        if (idx >= 0) {
          all[idx].cat = newCat; all[idx].category = newCat; all[idx].insurer = rIns ? rIns.value : 'Alle / Neutral'; all[idx].published = pubOn;
        } else {
          all.push({ title: title, insurer: rIns ? rIns.value : 'Alle / Neutral', cat: newCat, category: newCat, interactive: true, published: pubOn, html: '<h1>' + title + '</h1>' });
        }
        localStorage.setItem('pth_hp_docs', JSON.stringify(all));
        const grpFilter = document.getElementById('pthCleanGrpFilter');
        if (grpFilter && typeof grpFilter.onchange === 'function') grpFilter.onchange();
      });
    });
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!ebeneBox) return;

    // Alle aktuell im Ebenen-Bereich angezeigten Gruppennamen live auslesen
    const liveGroups = [];
    Array.from(ebeneBox.querySelectorAll('div')).forEach(row => {
      if (row.closest('#pthGroupHomeSwitchBar') || row.querySelector('input') || row.querySelector('select')) return;
      const lbl = Array.from(row.children).find(el => el.tagName !== 'BUTTON' && !el.querySelector('button') && el.innerText.trim().length > 1);
      const name = lbl ? lbl.innerText.trim() : '';
      if (name && !name.includes('Homepage-Ebenen') && !name.startsWith('Grüne Karte') && !liveGroups.includes(name)) {
        liveGroups.push(name);
      }
    });

    if (liveGroups.length) {
      const stored = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
      if (JSON.stringify(liveGroups) !== JSON.stringify(stored)) {
        localStorage.setItem('pth_doc_cats', JSON.stringify(liveGroups));
        const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        localStorage.setItem('pth_hp_tabs', JSON.stringify(liveGroups.filter(g => !hid.includes(g))));

        // Gruppen-Dropdown in Filterleiste & allen Formularzeilen sofort aktualisieren
        const gFilter = document.getElementById('pthCleanGrpFilter');
        if (gFilter) {
          const curF = gFilter.value;
          gFilter.innerHTML = ''; gFilter.add(new Option('📂 Alle Gruppen anzeigen', '__ALL__'));
          liveGroups.forEach(g => gFilter.add(new Option(g, g)));
          if (liveGroups.includes(curF)) gFilter.value = curF;
        }
        document.querySelectorAll('#pthAllDocsManagerList .pth-mgr-doc-row').forEach(r => {
          const rCat = r.querySelectorAll('select').item(1);
          if (!rCat) return;
          const curC = rCat.value;
          rCat.innerHTML = ''; liveGroups.forEach(g => rCat.add(new Option(g, g)));
          if (liveGroups.includes(curC)) rCat.value = curC;
        });
      }
    }
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!ebeneBox) return;

    const liveGroups = [];
    Array.from(ebeneBox.querySelectorAll('span, div, strong')).forEach(el => {
      if (el.closest('#pthGroupHomeSwitchBar') || el.children.length > 0 || el.tagName === 'BUTTON') return;
      const name = (el.innerText || '').trim();
      if (!name || name === '+ Ebene' || name.includes('Homepage-Ebenen') || name.startsWith('Grüne Karte') || name.length > 60) return;
      if (!liveGroups.includes(name)) liveGroups.push(name);
    });

    if (liveGroups.length) {
      const stored = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
      if (JSON.stringify(liveGroups) !== JSON.stringify(stored)) {
        localStorage.setItem('pth_doc_cats', JSON.stringify(liveGroups));
        const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        localStorage.setItem('pth_hp_tabs', JSON.stringify(liveGroups.filter(g => !hid.includes(g))));

        const gFilter = document.getElementById('pthCleanGrpFilter');
        if (gFilter) {
          const curF = gFilter.value;
          gFilter.innerHTML = ''; gFilter.add(new Option('📂 Alle Gruppen anzeigen', '__ALL__'));
          liveGroups.forEach(g => gFilter.add(new Option(g, g)));
          if (liveGroups.includes(curF)) gFilter.value = curF;
        }
        document.querySelectorAll('#pthAllDocsManagerList .pth-mgr-doc-row').forEach(r => {
          const rCat = r.querySelectorAll('select').item(1);
          if (!rCat) return;
          const curC = rCat.value;
          rCat.innerHTML = ''; liveGroups.forEach(g => rCat.add(new Option(g, g)));
          if (liveGroups.includes(curC)) rCat.value = curC;
        });
      }
    }
  }, 200);
});

window.addEventListener('load', () => {
  // 1. Beim Start gespeicherte Gruppen aus localStorage schützen (nicht von altem stick_sync überschreiben lassen)
  const savedCats = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
  if (savedCats.length) {
    window.PTH_STICK_DATA = window.PTH_STICK_DATA || {};
    window.PTH_STICK_DATA.pth_doc_cats = JSON.stringify(savedCats);
  }

  // 2. Beim Klick auf "+ Ebene" oder beim Löschen/Umbenennen einer Gruppe sofort dauerhaft sichern
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    const txt = (btn.innerText || '').trim();
    if (txt === '+ Ebene' || txt === '✏️' || txt === '🗑') {
      setTimeout(() => {
        const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
        const ebeneBox = box ? box.children.item(1) : null;
        if (!ebeneBox) return;

        const liveGroups = [];
        Array.from(ebeneBox.querySelectorAll('span, div, strong')).forEach(el => {
          if (el.closest('#pthGroupHomeSwitchBar') || el.children.length > 0 || el.tagName === 'BUTTON') return;
          const name = (el.innerText || '').trim();
          if (!name || name === '+ Ebene' || name.includes('Homepage-Ebenen') || name.startsWith('Grüne Karte') || name.length > 60) return;
          if (!liveGroups.includes(name)) liveGroups.push(name);
        });

        if (liveGroups.length) {
          localStorage.setItem('pth_doc_cats', JSON.stringify(liveGroups));
          const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
          localStorage.setItem('pth_hp_tabs', JSON.stringify(liveGroups.filter(g => !hid.includes(g))));
          window.PTH_STICK_DATA = window.PTH_STICK_DATA || {};
          window.PTH_STICK_DATA.pth_doc_cats = JSON.stringify(liveGroups);
          window.PTH_STICK_DATA.pth_hp_tabs = JSON.stringify(liveGroups.filter(g => !hid.includes(g)));
        }
      }, 120);
    }
  }, true);
});

window.addEventListener('load', () => {
  const isRealGroup = (n) => {
    if (!n || n.length > 42) return false;
    const bad = ['+ Ebene', 'Homepage-Ebenen', 'Grüne Karte', 'In dieser Gruppe', 'Abgelegte', 'Sichtbarkeit', 'Alle Gruppen', 'Alle Versicherer', 'Verwalten', 'Speichern', 'Freigeben', 'aktiv', 'versteckt'];
    return !bad.some(w => n.includes(w));
  };

  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!ebeneBox) return;

    const cleanCats = [];
    Array.from(ebeneBox.querySelectorAll('div')).forEach(row => {
      if (row.closest('#pthGroupHomeSwitchBar') || row.querySelector('input') || row.querySelector('select')) return;
      if (row.querySelectorAll('button').length < 2) return;
      const lbl = Array.from(row.querySelectorAll('span, div, strong')).find(el => el.children.length === 0 && el.tagName !== 'BUTTON' && isRealGroup((el.innerText || '').trim()));
      const g = lbl ? lbl.innerText.trim() : '';
      if (g && !cleanCats.includes(g)) cleanCats.push(g);
    });

    if (cleanCats.length) {
      const cur = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]');
      if (JSON.stringify(cleanCats) !== JSON.stringify(cur)) {
        localStorage.setItem('pth_doc_cats', JSON.stringify(cleanCats));
        const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
        localStorage.setItem('pth_hp_tabs', JSON.stringify(cleanCats.filter(x => !hid.includes(x))));
        const bar = document.getElementById('pthGroupHomeSwitchBar');
        if (bar) bar.removeAttribute('data-sig');
      }
    }
  }, 250);
});

window.addEventListener('load', () => {
  const EXTRA_ZL = {
    '__zl_kauf__': { label: '📋 Kaufvertrag / Besitz- & Eigentumsnachweis (KFZ)', head: 'KAUFVERTRAG / EIGENTUMSNACHWEIS (KFZ)', sub: 'Zulassungsstellenformular', fields: ['Verkäufer (Name, Adresse, Geburtsdatum)', 'Käufer (Name, Adresse, Geburtsdatum)', 'Fahrzeug (Marke, Type, FIN, Kennzeichen, Erstzulassung)', 'Kaufpreis (EUR) & Übergabedatum / Uhrzeit', 'Ort, Datum'] },
    '__zl_abm__':  { label: '📋 Abmelde- / Stilllegungserklärung (KFZ)', head: 'ABMELDE- / STILLLEGUNGSERKLÄRUNG', sub: 'Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Abmeldung mit Wirkung vom (Datum)', 'Beilagen (Zulassungsschein Teil I / Teil II / Kennzeichentafeln)', 'Ort, Datum'] },
    '__zl_aend__': { label: '📋 Antrag auf Änderung von Zulassungsdaten (Adresse / Name)', head: 'ANTRAG AUF ÄNDERUNG VON ZULASSUNGSDATEN', sub: 'Zulassungsstellenformular', fields: ['Zulassungsbesitzer bisher (Name, alte Adresse)', 'Neue Daten (neuer Name / neue Hauptwohnsitz-Adresse)', 'Betroffene Kennzeichen & Fahrzeuge (FIN)', 'Ort, Datum'] },
    '__zl_ueb__':  { label: '📋 Antrag auf Überstellungs- / Ausfuhrkennzeichen', head: 'ANTRAG AUF ÜBERSTELLUNGS- / AUSFUHRKENNZEICHEN', sub: 'Zulassungsstellenformular', fields: ['Antragsteller (Name, Adresse, Pass-/Ausweis-Nr.)', 'Fahrzeug (Marke, Type, FIN)', 'Zielstaat / Bestimmungsort & beantragte Dauer (Tage)', 'Ort, Datum'] },
    '__zl_gult__': { label: '📋 Vollmacht zur Abholung von Zulassungsdokumenten / Tafeln', head: 'ABHOLVOLLMACHT ZULASSUNGSSTELLE', sub: 'Zulassungsstellenformular', fields: ['Vollmachtgeber (Name, Adresse)', 'Abholberechtigte Person (Name, Ausweis-Nr.)', 'Abzuholende Dokumente / Kennzeichentafeln', 'Ort, Datum'] }
  };

  window.PTH_SERVER_FORMS = Object.assign(window.PTH_SERVER_FORMS || {}, EXTRA_ZL);

  const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
  const kfzTab = tabs.find(t => t.includes('Zulassung')) || 'KFZ Zulassungsformulare';
  const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
  let changed = false;

  Object.keys(EXTRA_ZL).forEach(k => {
    const d = EXTRA_ZL[k], title = d.label.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
    if (!hpDocs.some(x => x.title === title)) {
      const rowsHtml = d.fields.map(f => `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:240px;">${f}:</span><input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:2px 5px;"></div>`).join('');
      hpDocs.unshift({ title: title, insurer: 'Alle / Neutral', cat: kfzTab, category: kfzTab, interactive: true, published: true, html: `<h1 style="text-align:center;font-size:18px;">${d.head}</h1><h2 style="text-align:center;font-size:12px;color:#475569;margin-bottom:18px;">${d.sub}</h2>${rowsHtml}` });
      changed = true;
    }
  });
  if (changed) localStorage.setItem('pth_hp_docs', JSON.stringify(hpDocs));

  setTimeout(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    if (!docSel) return;
    Object.keys(EXTRA_ZL).forEach(k => {
      if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option(EXTRA_ZL[k].label, k));
    });
  }, 450);
});

window.addEventListener('load', () => {
  // 1. "+ Ebene" direkt abfangen, damit die neue Gruppe sofort gespeichert wird & in der Sichtbarkeitsleiste erscheint
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    const txt = (btn.innerText || '').trim();
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!ebeneBox || !ebeneBox.contains(btn)) return;

    if (txt === '+ Ebene') {
      const inp = ebeneBox.querySelector('input[placeholder*="Ebene"]');
      const neu = inp ? inp.value.trim() : '';
      if (neu) {
        const cats = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare","SEPA-Abbuchungsauftrag"]');
        if (!cats.includes(neu)) {
          cats.push(neu);
          localStorage.setItem('pth_doc_cats', JSON.stringify(cats));
          const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
          localStorage.setItem('pth_hp_tabs', JSON.stringify(cats.filter(x => !hid.includes(x))));
        }
      }
    }

    // Nach Hinzufügen, Umbenennen oder Löschen in ebeneBox die Sichtbarkeitsleiste sofort neu zeichnen
    setTimeout(() => {
      const bar = document.getElementById('pthGroupHomeSwitchBar');
      if (bar) bar.removeAttribute('data-sig');
    }, 150);
  }, true);
});
