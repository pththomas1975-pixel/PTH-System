(function(){
  if (!sessionStorage.getItem('pth_db_wiped_v2')) {
    sessionStorage.setItem('pth_db_wiped_v2', '1');
    try { indexedDB.deleteDatabase('PthFormsDB'); } catch(e) {}
    setTimeout(() => location.reload(), 150);
  }
})();

(function injectAnhangIntoMaster(){
  const forms = window.PTH_ANHANG_FORMS || {};
  const docs = [{ title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)', insurer: 'Alle / Neutral', cat: 'SEPA-Abbuchungsauftrag', category: 'SEPA-Abbuchungsauftrag', interactive: true, published: true, html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1>' }];
  Object.keys(forms).forEach(k => {
    const f = forms[k];
    docs.unshift({ id: k, title: f.title, insurer: f.insurer, cat: 'Allgemeine Versicherungsformulare', category: 'Allgemeine Versicherungsformulare', interactive: true, published: true, html: f.render([], '<div style="height:50px;"></div>') });
  });
  if (!localStorage.getItem('pth_hp_docs')) localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
  if (!localStorage.getItem('pth_doc_cats')) localStorage.setItem('pth_doc_cats', JSON.stringify(['Allgemeine Versicherungsformulare', 'SEPA-Abbuchungsauftrag']));
  if (!localStorage.getItem('pth_hp_tabs')) localStorage.setItem('pth_hp_tabs', JSON.stringify(['Allgemeine Versicherungsformulare', 'SEPA-Abbuchungsauftrag']));
})();

window.PTH_MASTER_ZULASSUNG = {}; window._UNUSED_ZL = {
  '__zl_37kfg__': { label: '📋 Einverständniserklärung (§ 37 KFG 1967)', head: 'EINVERSTÄNDNISERKLÄRUNG (§ 37 KFG 1967)', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer / Halter (Name, Adresse, Geburtsdatum)', 'Fahrzeug (Marke / Type / FIN / Kennzeichen)', 'Bevollmächtigte / nutzungsberechtigte Person', 'Gültigkeit / Zeitraum', 'Ort, Datum'] },
  '__zl_vollm__': { label: '📋 Vollmacht für KFZ-Zulassung / An-, Ab- & Ummeldung', head: 'VOLLMACHT FÜR KFZ-ZULASSUNG', sub: 'Behördliches Zulassungsstellenformular', fields: ['Vollmachtgeber (Name / Firma, Adresse, Geburtsdatum)', 'Vollmachtnehmer (Name, Adresse, Ausweis-Nr.)', 'Vorgang (Anmeldung / Abmeldung / Ummeldung / Änderung)', 'Fahrzeug (Marke, Type, FIN, Kennzeichen)', 'Ort, Datum'] },
  '__zl_wkz__':   { label: '📋 Antrag auf Wechselkennzeichen (Zulassungsstelle)', head: 'ANTRAG AUF WECHSELKENNZEICHEN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Wechselkennzeichen', 'Hauptfahrzeug (Marke, Type, FIN, kW)', '2. Fahrzeug (Marke, Type, FIN, kW)', '3. Fahrzeug (Marke, Type, FIN, kW)', 'Ort, Datum'] },
  '__zl_verl__':  { label: '📋 Verlust- / Diebstahlanzeige Zulassungsschein / Kennzeichen', head: 'VERLUST- / DIEBSTAHLANZEIGE', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse, Telefon)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Betroffenes Dokument / Teil (Teil I / Teil II / Kennzeichentafel)', 'Grund (Verlust / Diebstahl / Unleserlichkeit)', 'Ort, Datum'] },
  '__zl_dupl__':  { label: '📋 Antrag auf Duplikat-Zulassungsschein / Typenschein-Ersatz', head: 'ANTRAG AUF DUPLIKAT-ZULASSUNGSSCHEIN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrgestellnummer (FIN)', 'Begründung für Duplikat-Ausstellung', 'Beilagen (Verlustanzeige / Identitätsnachweis)', 'Ort, Datum'] },
  '__zl_wukz__':  { label: '📋 Antrag auf Wunschkennzeichen / Reservierung', head: 'ANTRAG AUF WUNSCHKENNZEICHEN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Antragsteller (Name, Adresse, Geburtsdatum)', 'Gewünschtes Kennzeichen (1. Wahl / 2. Wahl)', 'Zulassungsbehörde / Bezirk', 'Ort, Datum'] },
  '__zl_hint__':  { label: '📋 Hinterlegung / Wiederausfolgung von Kennzeichentafeln', head: 'HINTERLEGUNG / WIEDERAUSFOLGUNG VON KENNZEICHENTAFELN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Art (Hinterlegung / Wiederausfolgung)', 'Datum der Hinterlegung / Ausfolgung', 'Ort, Datum'] },
  '__zl_kauf__':  { label: '📋 Kaufvertrag / Besitz- & Eigentumsnachweis (KFZ)', head: 'KAUFVERTRAG / EIGENTUMSNACHWEIS (KFZ)', sub: 'Behördliches Zulassungsstellenformular', fields: ['Verkäufer (Name, Adresse, Geburtsdatum)', 'Käufer (Name, Adresse, Geburtsdatum)', 'Fahrzeug (Marke, Type, FIN, Kennzeichen, Erstzulassung)', 'Kaufpreis (EUR) & Übergabedatum / Uhrzeit', 'Ort, Datum'] },
  '__zl_abm__':   { label: '📋 Abmelde- / Stilllegungserklärung (KFZ)', head: 'ABMELDE- / STILLLEGUNGSERKLÄRUNG', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Abmeldung mit Wirkung vom (Datum)', 'Beilagen (Zulassungsschein Teil I / Teil II / Kennzeichentafeln)', 'Ort, Datum'] },
  '__zl_aend__':  { label: '📋 Antrag auf Änderung von Zulassungsdaten (Adresse / Name)', head: 'ANTRAG AUF ÄNDERUNG VON ZULASSUNGSDATEN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Zulassungsbesitzer bisher (Name, alte Adresse)', 'Neue Daten (neuer Name / neue Hauptwohnsitz-Adresse)', 'Betroffene Kennzeichen & Fahrzeuge (FIN)', 'Ort, Datum'] },
  '__zl_ueb__':   { label: '📋 Antrag auf Überstellungs- / Ausfuhrkennzeichen', head: 'ANTRAG AUF ÜBERSTELLUNGS- / AUSFUHRKENNZEICHEN', sub: 'Behördliches Zulassungsstellenformular', fields: ['Antragsteller (Name, Adresse, Pass-/Ausweis-Nr.)', 'Fahrzeug (Marke, Type, FIN)', 'Zielstaat / Bestimmungsort & beantragte Dauer (Tage)', 'Ort, Datum'] },
  '__zl_gult__':  { label: '📋 Vollmacht zur Abholung von Zulassungsdokumenten / Tafeln', head: 'ABHOLVOLLMACHT ZULASSUNGSSTELLE', sub: 'Behördliches Zulassungsstellenformular', fields: ['Vollmachtgeber (Name, Adresse)', 'Abholberechtigte Person (Name, Ausweis-Nr.)', 'Abzuholende Dokumente / Kennzeichentafeln', 'Ort, Datum'] }
};
/* Zulassung deaktiviert */

window.PTH_MASTER = {
  INSURERS: ['Allianz','Wiener Städtische','Wüstenrot','ERGO','GRAWE','NV','EUROHERC','UNIQA','Generali','Donau','Helvetia','Zürich','PTH'],
  getCats() { try { const s = JSON.parse(localStorage.getItem("pth_doc_cats") || "null"); if (Array.isArray(s) && s.length) return s; } catch(e) {} return ["Allgemeine Versicherungsformulare", "SEPA-Abbuchungsauftrag"]; },
  setCats(arr) {
    const clean = arr.filter(x => x && !x.startsWith('Grüne Karte'));
    localStorage.setItem('pth_doc_cats', JSON.stringify(clean));
    const hid = this.getHidden();
    localStorage.setItem('pth_hp_tabs', JSON.stringify(clean.filter(x => !hid.includes(x))));
  },
  getHidden() { return JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]'); },
  setHidden(arr) {
    localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(arr));
    localStorage.setItem('pth_hp_tabs', JSON.stringify(this.getCats().filter(x => !arr.includes(x))));
  },
  getDocs() { try { return JSON.parse(localStorage.getItem("pth_hp_docs") || "[]"); } catch(e) { return []; } },
  setDocs(arr) { localStorage.setItem('pth_hp_docs', JSON.stringify(arr.filter(d => d && !(d.title || '').startsWith('Grüne Karte')))); }
};

window.pthOneClickSaveAll = async function() {
  const keys = ['pth_doc_cats','pth_hp_tabs','pth_hp_docs','pth_hp_hidden_folders','pth_sepa_vers_list','pth_crm_contacts','pth_f1','pth_f2','pth_f3','pth_f4','pth_f5','pth_l','pth_r','pth_st_mode','pth_gk_b64','pth_target_email'];
  const payload = Object.assign({}, window.PTH_STICK_DATA || {});
  keys.forEach(k => { const v = localStorage.getItem(k); if (v) payload[k] = v; });
  const content = 'window.PTH_STICK_DATA = ' + JSON.stringify(payload) + ';';
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({ suggestedName: 'pth_stick_daten.js', types: [{ description: 'PTH Master-Server Daten', accept: { 'application/javascript': ['.js'] } }] });
      const w = await h.createWritable(); await w.write(content); await w.close();
      alert('✅ Master-Server komplett in pth_stick_daten.js gespeichert!'); return;
    } catch(e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript' })); a.download = 'pth_stick_daten.js'; a.click();
};

window.pthRestoreFromBackupFile = function() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.js,.json';
  inp.onchange = () => {
    const f = inp.files.item(0); if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const raw = String(rd.result || '').replace(/^[\s\S]*?window\.PTH_STICK_DATA\s*=\s*/, '').replace(/;\s*$/, '');
        const data = JSON.parse(raw);
        Object.keys(data).forEach(k => localStorage.setItem(k, typeof data[k] === 'string' ? data[k] : JSON.stringify(data[k])));
        alert('✅ Master-Server Backup wiederhergestellt!'); location.reload();
      } catch(e) { alert('❌ Ungültige Backup-Datei.'); }
    };
    rd.readAsText(f, 'UTF-8');
  };
  inp.click();
};

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = `
    .links > div:first-child { display: block !important; }
    .rechts { display: flex !important; justify-content: center !important; align-items: flex-start !important; overflow-x: auto !important; }
    .rechts[data-v="std"] > *:not([data-pth-std="1"]) { display: none !important; }
    .rechts[data-v="sepa"] > *:not([data-pth-sepa="1"]) { display: none !important; }
    .rechts[data-v="gk"] > *:not(#pthGreenCardStage) { display: none !important; }
    .rechts[data-v="srv"] > *:not(#pthSrvSheetWrap) { display: none !important; } .rechts[data-v="sparten"] > *:not(#pthSpartenSheetWrap) { display: none !important; } .rechts[data-v="zl"] > *:not(#pthZlSheetWrap) { display: none !important; } .rechts[data-v="anhang"] > *:not(#pthAnhangSheetWrap) { display: none !important; }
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
  }, 400);

  const rechts = document.querySelector('.rechts'), catSel = document.querySelector('.links > div select');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!rechts || !catSel || !docSel) return;

  // Versicherer-Filter & Suchfeld + Umbenennen-Button in der Steuerzentrale
  if (!document.getElementById('pthZentraleFilterRow')) {
    const fRow = document.createElement('div'); fRow.id = 'pthZentraleFilterRow'; fRow.style.cssText = 'display:flex;gap:5px;margin:5px 0;';
    const insSel = document.createElement('select'); insSel.id = 'pthZentraleInsSel'; insSel.style.cssText = 'flex:1;padding:5px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;font-size:11px;';
    insSel.add(new Option('🏢 Alle Versicherer', '__ALL__')); window.PTH_MASTER.INSURERS.forEach(i => insSel.add(new Option(i, i)));
    const sInp = document.createElement('input'); sInp.id = 'pthZentraleSearch'; sInp.type = 'text'; sInp.placeholder = '🔍 Formular suchen...'; sInp.style.cssText = 'flex:1;padding:5px 7px;border-radius:4px;border:1px solid #94a3b8;font-size:11px;background:#fff;';
    fRow.appendChild(insSel); fRow.appendChild(sInp); docSel.parentElement.parentElement.insertBefore(fRow, docSel.parentElement);
    insSel.onchange = () => syncZentrale(); sInp.oninput = () => syncZentrale();
  }

  function syncZentrale() {
    const grp = catSel.value || '__ALL__', docs = window.PTH_MASTER.getDocs();
    const vIns = (document.getElementById('pthZentraleInsSel')?.value || '__ALL__').toLowerCase();
    const vTxt = (document.getElementById('pthZentraleSearch')?.value || '').trim().toLowerCase();
    if (!Array.from(catSel.options).some(o => o.value === 'SEPA-Abbuchungsauftrag')) catSel.add(new Option('SEPA-Abbuchungsauftrag', 'SEPA-Abbuchungsauftrag'));
    if (!Array.from(docSel.options).some(o => o.value === '__sepa__')) docSel.add(new Option('💳 SEPA-Abbuchungsauftrag (Alle Versicherer)', '__sepa__'));

    let firstOk = null;
    Array.from(docSel.options).forEach(o => {
      if (!o.value) return;
      const clean = o.text.replace(/^[^\wÄÖÜäöüß]+/, '').trim(), rec = docs.find(x => x.title === clean);
      let dGrp = rec ? (rec.cat || rec.category) : (o.value === '__sepa__' ? 'SEPA-Abbuchungsauftrag' : o.value.startsWith('Grüne Karte') ? 'Grüne Karte' : o.value.startsWith('__zl_') ? (grp.includes('Zulassung') ? grp : 'KFZ Zulassungsformulare') : 'Allgemeine Versicherungsformulare');
      const ok = (grp === '__ALL__' || dGrp === grp) && (vIns === '__all__' || o.text.toLowerCase().includes(vIns)) && (!vTxt || o.text.toLowerCase().includes(vTxt));
      o.hidden = !ok; o.disabled = !ok; if (ok && !firstOk) firstOk = o;
    });

    if (grp === 'SEPA-Abbuchungsauftrag' && docSel.value !== '__sepa__') { docSel.value = '__sepa__'; docSel.dispatchEvent(new Event('change')); }
    else if (docSel.options.item(docSel.selectedIndex)?.hidden && firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }

    Array.from(rechts.children).forEach(ch => {
      const t = ch.innerText || '';
      if (t.includes('SEPA-Lastschrift')) ch.setAttribute('data-pth-sepa', '1');
      else if (ch.id !== 'pthGreenCardStage' && ch.id !== 'pthSrvSheetWrap' && ch.className !== 'blatt') ch.setAttribute('data-pth-std', '1');
    });
    const v = docSel.value || '';
    if(!['anhang','gk'].includes(rechts.getAttribute('data-v'))) if(!['anhang','gk'].includes(rechts.getAttribute('data-v'))) rechts.setAttribute('data-v', (v === '__sepa__' || grp === 'SEPA-Abbuchungsauftrag') ? 'sepa' : v.startsWith('Grüne Karte') ? 'gk' : v.startsWith('__zl_') ? 'zl' : v.startsWith('__srv_') ? 'srv' : 'std');
  }

  catSel.addEventListener('change', () => setTimeout(syncZentrale, 100));
  docSel.addEventListener('change', () => setTimeout(syncZentrale, 40));
  setTimeout(syncZentrale, 450);
});

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = `#pthHpMgrModal > div > div:not(:first-child):not(:nth-child(2)):not(#pthMasterFilterBar):not(#pthMasterDocsList) { display: none !important; }`;
  document.head.appendChild(st);

  document.addEventListener('click', ev => {
    const btn = ev.target.closest('button');
    if (!btn || (btn.innerText || '').trim() !== '+ Ebene') return;
    const ebeneBox = document.getElementById('pthHpMgrModal')?.firstElementChild?.children.item(1);
    const inp = ebeneBox?.querySelector('input[placeholder*="Ebene"]');
    const neu = inp ? inp.value.trim() : '';
    if (neu) {
      const cats = window.PTH_MASTER.getCats();
      if (!cats.includes(neu)) { cats.push(neu); window.PTH_MASTER.setCats(cats); }
      setTimeout(() => document.getElementById('pthGroupHomeSwitchBar')?.removeAttribute('data-sig'), 120);
    }
  }, true);

  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    const ebeneBox = box ? box.children.item(1) : null;
    if (!box || !ebeneBox) return;
    box.style.maxWidth = '1180px'; box.style.width = '95vw'; box.style.maxHeight = '92vh';

    const head = box.firstElementChild;
    if (head && !head.querySelector('#bModalOneClickSave')) {
      const bRes = document.createElement('button'); bRes.id = 'bModalRestoreBackup'; bRes.type = 'button';
      bRes.style.cssText = 'padding:8px 13px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-left:auto;margin-right:8px;';
      bRes.innerText = '📂 Backup wiederherstellen'; bRes.onclick = window.pthRestoreFromBackupFile;
      const bSave = document.createElement('button'); bSave.id = 'bModalOneClickSave'; bSave.type = 'button';
      bSave.style.cssText = 'padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:10px;';
      bSave.innerText = '💾 1-Klick auf Stick & Server speichern'; bSave.onclick = window.pthOneClickSaveAll;
      head.insertBefore(bRes, head.lastElementChild); head.insertBefore(bSave, head.lastElementChild); const bHp = document.createElement('button'); bHp.type='button'; bHp.style.cssText='padding:8px 13px;background:#0f2942;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:10px;'; bHp.innerText='🌐 Homepage-Vorschau'; bHp.onclick=window.pthOpenSyncedHomepage; head.insertBefore(bHp, head.lastElementChild);
    }

    const cats = window.PTH_MASTER.getCats(), hid = window.PTH_MASTER.getHidden();
    const sig = JSON.stringify({ cats, hid });
    let bar = document.getElementById('pthGroupHomeSwitchBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'pthGroupHomeSwitchBar'; bar.style.cssText = 'margin-top:8px;padding:8px 10px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;'; ebeneBox.appendChild(bar); }
    if (bar.getAttribute('data-sig') !== sig) {
      bar.setAttribute('data-sig', sig);
      bar.innerHTML = '<span style="font-weight:bold;font-size:12px;color:#0f2942;">🌐 Sichtbarkeit der Gruppen auf Homepage:</span>';
      cats.forEach(g => {
        const isH = hid.includes(g), b = document.createElement('button'); b.type = 'button';
        b.style.cssText = 'padding:6px 11px;border:none;border-radius:5px;font-weight:bold;font-size:11.5px;cursor:pointer;color:#fff;background:' + (isH ? '#dc2626' : '#059669');
        b.innerText = (isH ? '🚫 ' : '🌐 ') + g + (isH ? ' (versteckt)' : ' (aktiv)');
        b.onclick = () => { const curH = window.PTH_MASTER.getHidden(); window.PTH_MASTER.setHidden(curH.includes(g) ? curH.filter(x => x !== g) : [...curH, g]); bar.removeAttribute('data-sig'); };
        bar.appendChild(b);
      });
    }
  }, 250);
});

window.addEventListener('load', () => {
  setInterval(() => {
    const box = document.getElementById('pthHpMgrModal')?.firstElementChild;
    if (!box || document.getElementById('pthMasterDocsList')) return;

    const cats = window.PTH_MASTER.getCats();
    const fBar = document.createElement('div'); fBar.id = 'pthMasterFilterBar';
    fBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;margin:10px 0;';
    const gSel = document.createElement('select'); gSel.id = 'pthMasterGrpFilter'; gSel.style.cssText = 'flex:1;min-width:220px;padding:6px 8px;border-radius:5px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;';
    gSel.add(new Option('📂 Alle Gruppen anzeigen', '__ALL__')); cats.forEach(c => gSel.add(new Option(c, c)));
    const iSel = document.createElement('select'); iSel.id = 'pthMasterInsFilter'; iSel.style.cssText = 'flex:1;min-width:220px;padding:6px 8px;border-radius:5px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;background:#fefce8;';
    iSel.add(new Option('🏢 Alle Versicherer anzeigen', '__ALL__')); window.PTH_MASTER.INSURERS.forEach(i => iSel.add(new Option(i, i)));
    fBar.appendChild(gSel); fBar.appendChild(iSel); box.appendChild(fBar);

    const list = document.createElement('div'); list.id = 'pthMasterDocsList'; list.style.cssText = 'border-top:1px solid #cbd5e1;'; box.appendChild(list);
    const applyF = () => {
      const vG = gSel.value || '__ALL__', vI = (iSel.value || '__ALL__').toLowerCase();
      list.querySelectorAll('.pth-m-row').forEach(r => {
        const s = r.querySelectorAll('select'), rI = (s.item(0)?.value || '').toLowerCase(), rC = s.item(1)?.value || '', t = (r.querySelector('input')?.value || '').toLowerCase();
        r.style.display = ((vG === '__ALL__' || rC === vG) && (vI === '__all__' || rI === vI || t.includes(vI))) ? 'flex' : 'none';
      });
    };
    gSel.onchange = applyF; iSel.onchange = applyF;

    const stored = window.PTH_MASTER.getDocs(), srv = window.PTH_SERVER_FORMS || {};
    const allItems = [...stored];
    Object.keys(srv).forEach(k => {
      const d = srv[k], t = d.label.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      if (!allItems.some(x => (x.title || '').trim() === t)) {
        const defC = k.startsWith('__zl_') ? (cats.find(c => c.includes('Zulassung')) || cats.at(0)) : (cats.find(c => c.includes('Allgemein')) || cats.at(0));
        const rowsH = d.fields.map(f => `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:230px;font-weight:bold;">${f}:</span><input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:3px 6px;"></div>`).join('');
        allItems.push({ title: t, insurer: window.PTH_MASTER.INSURERS.find(i => t.toLowerCase().includes(i.toLowerCase())) || 'Alle / Neutral', cat: defC, category: defC, interactive: true, published: true, html: `<h1 style="text-align:center;font-size:18px;color:#0f2942;">${d.head}</h1><h2 style="text-align:center;font-size:12px;color:#475569;margin-bottom:18px;">${d.sub}</h2>${rowsH}` });
      }
    });
    window.PTH_MASTER.setDocs(allItems);

    allItems.forEach(item => {
      const row = document.createElement('div'); row.className = 'pth-m-row'; row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid #e2e8f0;';
      const inp = document.createElement('input'); inp.type = 'text'; inp.value = item.title; inp.style.cssText = 'flex:1;min-width:260px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:4px;font-weight:bold;font-size:12px;';
      const rIns = document.createElement('select'); rIns.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;min-width:135px;';
      rIns.add(new Option('Alle / Neutral', 'Alle / Neutral')); window.PTH_MASTER.INSURERS.forEach(i => rIns.add(new Option(i, i))); rIns.value = item.insurer || 'Alle / Neutral';
      const rCat = document.createElement('select'); rCat.style.cssText = 'padding:5px;font-size:11px;border-radius:4px;border:1px solid #94a3b8;min-width:205px;';
      window.PTH_MASTER.getCats().forEach(c => rCat.add(new Option(c, c))); rCat.value = item.cat || cats.at(0);

      const bView = document.createElement('button'); bView.type = 'button'; bView.style.cssText = 'padding:6px 9px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;'; bView.innerText = '👁️ Ansehen';
      bView.onclick = () => { const w = window.open('', '_blank', 'width=900,height=940'); if (w) { w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${inp.value}</title><style>body{font-family:Arial;background:#e2e8f0;padding:20px;}.s{background:#fff;max-width:790px;margin:0 auto;padding:34px 42px;}</style></head><body><div class="s">${item.html || ''}</div></body></html>`); w.document.close(); } };

      const bPub = document.createElement('button'); bPub.type = 'button';
      const paintP = on => { bPub.style.cssText = 'padding:6px 10px;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;color:#fff;min-width:150px;background:' + (on ? '#059669' : '#64748b'); bPub.innerText = on ? '🌐 Auf Homepage aktiv' : '➕ Homepage freigeben'; };
      paintP(item.published !== false);

      const saveIt = pub => {
        const cur = window.PTH_MASTER.getDocs().filter(x => x.title !== item.title && x.title !== inp.value.trim());
        item.title = inp.value.trim(); item.insurer = rIns.value; item.cat = rCat.value; item.category = rCat.value; item.published = pub;
        cur.push(item); window.PTH_MASTER.setDocs(cur); applyF();
      };
      bPub.onclick = () => { const nx = !bPub.innerText.includes('🌐'); saveIt(nx); paintP(nx); };
      rCat.onchange = () => saveIt(bPub.innerText.includes('🌐')); rIns.onchange = () => saveIt(bPub.innerText.includes('🌐')); inp.onchange = () => saveIt(bPub.innerText.includes('🌐'));

      const bDel = document.createElement('button'); bDel.type = 'button'; bDel.style.cssText = 'padding:6px 9px;background:#dc2626;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;'; bDel.innerText = '🗑';
      bDel.onclick = () => { if (!confirm('Formular "' + inp.value + '" löschen?')) return; window.PTH_MASTER.setDocs(window.PTH_MASTER.getDocs().filter(x => x.title !== inp.value.trim())); row.remove(); };

      row.appendChild(inp); row.appendChild(rIns); row.appendChild(rCat); row.appendChild(bView); row.appendChild(bPub); row.appendChild(bDel);
      list.appendChild(row);
    });
  }, 250);
});

window.addEventListener('DOMContentLoaded', () => {
  const isBad = (t) => /^(Allianz|Wiener Städtische)\s*[–-]/i.test((t || '').trim());
  const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(d => !isBad(d.title));
  if (!localStorage.getItem('pth_hp_docs')) localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
});




window.addEventListener('load', () => {
  setTimeout(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    if (!docSel || !window.PTH_MASTER_ZULASSUNG) return;
    Object.keys(window.PTH_MASTER_ZULASSUNG).forEach(k => {
      if (!Array.from(docSel.options).some(o => o.value === k)) {
        docSel.add(new Option(window.PTH_MASTER_ZULASSUNG[k].label, k));
      }
    });
  }, 300);
});

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = `
    #sigOnDoc, .blatt img[src^="data:image"], #appliedSig img {
      mix-blend-mode: multiply !important;
      background: transparent !important;
      pointer-events: none;
    }
  `;
  document.head.appendChild(st);
});


window.addEventListener('load', () => {
  setInterval(() => {
    const fBar = document.getElementById('pthMasterFilterBar');
    if (!fBar || document.getElementById('pthAdminTargetEmail')) return;

    const mailWrap = document.createElement('div');
    mailWrap.style.cssText = 'width:100%;display:flex;align-items:center;gap:8px;padding-top:6px;border-top:1px dashed #cbd5e1;margin-top:4px;';
    mailWrap.innerHTML = '<span style="font-weight:bold;font-size:12px;color:#0f2942;white-space:nowrap;">📧 Empfänger-E-Mail für Online-Formulare:</span>';

    const mInp = document.createElement('input');
    mInp.id = 'pthAdminTargetEmail';
    mInp.type = 'email';
    mInp.placeholder = 'z.B. office@eure-domain.at';
    mInp.value = localStorage.getItem('pth_target_email') || (window.PTH_STICK_DATA ? window.PTH_STICK_DATA.pth_target_email : '') || '';
    mInp.style.cssText = 'flex:1;min-width:240px;padding:6px 9px;border-radius:5px;border:1px solid #0284c7;font-weight:bold;font-size:12px;background:#fff;';
    mInp.oninput = () => {
      localStorage.setItem('pth_target_email', mInp.value.trim());
      window.PTH_STICK_DATA = window.PTH_STICK_DATA || {};
      window.PTH_STICK_DATA.pth_target_email = mInp.value.trim();
    };

    mailWrap.appendChild(mInp);
    fBar.appendChild(mailWrap);
  }, 300);
});

window.addEventListener('load', () => {
  const catSel = document.querySelector('.links > div select');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!catSel || !docSel) return;

  function enforceStrictZulassung() {
    const grp = catSel.value || '__ALL__';
    const isZlGrp = grp.includes('Zulassung');

    Array.from(docSel.options).forEach(o => {
      if (!o.value) return;
      const isZlItem = o.value.startsWith('__zl_');
      const isSepa = (o.value === '__sepa__');
      const isGk = o.value.startsWith('Grüne Karte');
      const isSparten = (o.value === '__sparten__');

      if (isZlGrp) {
        o.hidden = !isZlItem;
        o.disabled = !isZlItem;
      } else if (grp === 'Allgemeine Versicherungsformulare') {
        const show = !!(window.PTH_ANHANG_FORMS && window.PTH_ANHANG_FORMS[o.value]);
        o.hidden = !show; o.disabled = !show;
      }
    });

    const cur = docSel.options.item(docSel.selectedIndex);
    if (!cur || cur.hidden) {
      const firstOk = Array.from(docSel.options).find(o => o.value && !o.hidden);
      if (firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }
    }
  }

  catSel.addEventListener('change', () => setTimeout(enforceStrictZulassung, 120));
  setTimeout(enforceStrictZulassung, 500);
});

window.addEventListener('load', () => {
  const catSel = document.querySelector('.links > div select');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!catSel || !docSel) return;

  function enforceStrictZulassung() {
    const grp = catSel.value || '__ALL__';
    const isZlGrp = grp.includes('Zulassung');

    Array.from(docSel.options).forEach(o => {
      if (!o.value) return;
      const isZlItem = o.value.startsWith('__zl_');
      const isSepa = (o.value === '__sepa__');
      const isGk = o.value.startsWith('Grüne Karte');
      const isSparten = (o.value === '__sparten__');

      if (isZlGrp) {
        o.hidden = !isZlItem;
        o.disabled = !isZlItem;
      } else if (grp === 'Allgemeine Versicherungsformulare') {
        const show = !!(window.PTH_ANHANG_FORMS && window.PTH_ANHANG_FORMS[o.value]);
        o.hidden = !show; o.disabled = !show;
      }
    });

    const cur = docSel.options.item(docSel.selectedIndex);
    if (!cur || cur.hidden) {
      const firstOk = Array.from(docSel.options).find(o => o.value && !o.hidden);
      if (firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }
    }
  }

  catSel.addEventListener('change', () => setTimeout(enforceStrictZulassung, 120));
  setTimeout(enforceStrictZulassung, 500);
});

window.addEventListener('load', () => {
  const SPARTEN = ['Haushalt','KFZ','Leben','Unfall','Kranken','Rechtsschutz','Eigenheim','Gewerbe'];

  window.PTH_MASTER.matchItem = function(title, grpVal, insVal, spaVal, txtVal) {
    const t = (title || '').toLowerCase();
    const docs = window.PTH_MASTER.getDocs();
    const rec = docs.find(x => (x.title || '').toLowerCase() === t);
    const dGrp = rec ? (rec.cat || rec.category || '') : '';
    const dIns = rec ? (rec.insurer || '').toLowerCase() : '';
    const dSpa = rec ? (rec.sparte || '').toLowerCase() : '';

    const okGrp = (!grpVal || grpVal === '__ALL__' || dGrp === grpVal || (!dGrp && grpVal === 'Allgemeine Versicherungsformulare'));
    const okIns = (!insVal || insVal === '__ALL__' || dIns === insVal.toLowerCase() || t.includes(insVal.toLowerCase()));
    const okSpa = (!spaVal || spaVal === '__ALL__' || dSpa === spaVal.toLowerCase() || t.includes(spaVal.toLowerCase()));
    const okTxt = (!txtVal || t.includes(txtVal.toLowerCase()));
    return okGrp && okIns && okSpa && okTxt;
  };

  // Sparten-Filter in Steuerzentrale & Verwaltung einheitlich ergänzen
  setInterval(() => {
    const zRow = document.getElementById('pthZentraleFilterRow');
    if (zRow && !document.getElementById('pthZentraleSpaSel')) {
      const sSel = document.createElement('select'); sSel.id = 'pthZentraleSpaSel';
      sSel.style.cssText = 'flex:1;padding:5px;border-radius:4px;border:1px solid #94a3b8;background:#f0f9ff;font-weight:bold;font-size:11px;';
      sSel.add(new Option('📑 Alle Sparten', '__ALL__'));
      SPARTEN.forEach(s => sSel.add(new Option(s, s)));
      zRow.insertBefore(sSel, document.getElementById('pthZentraleSearch'));
      sSel.onchange = () => {
        const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
        const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
        if (!docSel) return;
        const vS = sSel.value;
        Array.from(docSel.options).forEach(o => {
          if (!o.value) return;
          if (vS !== '__ALL__' && !o.hidden) {
            const ok = o.value === '__sparten__' || o.text.toLowerCase().includes(vS.toLowerCase());
            o.hidden = !ok; o.disabled = !ok;
          }
        });
      };
    }

    const mBar = document.getElementById('pthMasterFilterBar');
    if (mBar && !document.getElementById('pthMasterSpaFilter')) {
      const msSel = document.createElement('select'); msSel.id = 'pthMasterSpaFilter';
      msSel.style.cssText = 'flex:1;min-width:190px;padding:6px 8px;border-radius:5px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;background:#f0f9ff;';
      msSel.add(new Option('📑 Alle Sparten anzeigen', '__ALL__'));
      SPARTEN.forEach(s => msSel.add(new Option(s, s)));
      mBar.insertBefore(msSel, mBar.children.item(2));
      msSel.onchange = () => {
        const vG = document.getElementById('pthMasterGrpFilter')?.value || '__ALL__';
        const vI = document.getElementById('pthMasterInsFilter')?.value || '__ALL__';
        const vS = msSel.value || '__ALL__';
        document.querySelectorAll('#pthMasterDocsList .pth-m-row').forEach(r => {
          const title = r.querySelector('input')?.value || '';
          const sels = r.querySelectorAll('select');
          const rIns = sels.item(0)?.value || '', rCat = sels.item(1)?.value || '';
          const ok = (vG === '__ALL__' || rCat === vG) && (vI === '__ALL__' || rIns === vI || title.toLowerCase().includes(vI.toLowerCase())) && (vS === '__ALL__' || title.toLowerCase().includes(vS.toLowerCase()));
          r.style.display = ok ? 'flex' : 'none';
        });
      };
    }
  }, 300);
});

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = '#pthQrModalBox img { image-rendering: pixelated; border: 8px solid #fff; border-radius: 8px; }';
  document.head.appendChild(st);
});

// QR-Code-Bilder auf zuverlässigen Generator (://qrserver.com) umleiten, falls noch alte Google-Chart-URLs aktiv sind
setInterval(() => {
  document.querySelectorAll('img[src*="://googleapis.com"]').forEach(img => {
    const m = img.src.match(/[?&]chl=([^&]+)/);
    if (m) img.src = 'https://://qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=' + m[1];
  });
}, 400);

window.PTH_MASTER_SIGN = {
  SIGN_URL: 'https://netlify.app',
  applySignature(dataUrl) {
    if (!dataUrl) return;
    const s = document.getElementById('sigOnDoc');
    if (s) { s.src = dataUrl; s.style.display = 'block'; s.style.mixBlendMode = 'multiply'; }
    if (window.pthSpartenState) { window.pthSpartenState.sigImg = dataUrl; }
    if (window.pthZlState) { window.pthZlState.sigImg = dataUrl; }
    document.querySelectorAll('.blatt').forEach(b => {
      if (b.offsetParent === null) return;
      let box = b.querySelector('.pth-master-sig-slot');
      if (!box && !b.querySelector('#sigOnDoc')) {
        box = document.createElement('div');
        box.className = 'pth-master-sig-slot';
        box.style.cssText = 'margin-top:24px;text-align:right;';
        b.appendChild(box);
      }
      if (box) {
        box.innerHTML = '<img src="' + dataUrl + '" style="max-height:68px;mix-blend-mode:multiply;background:transparent;"><div style="border-top:1px solid #000;width:230px;margin-left:auto;padding-top:4px;font-size:11px;">Unterschrieben am ' + new Date().toLocaleDateString('de-AT') + '</div>';
      }
    });
  }
};

window.addEventListener('load', () => {
  window.openQr = function() {
    const a = document.getElementById('qrHref');
    const img = document.getElementById('qrPic');
    const modal = document.getElementById('qrModal');
    if (!a || !img || !modal) return;

    const peer = (typeof window.pthPeerId !== 'undefined' && window.pthPeerId) ? window.pthPeerId : '';
    const mail = (document.getElementById('f5')?.value || localStorage.getItem('pth_target_email') || 'office@pth-service.at').trim();
    const fullUrl = 'https://netlify.app?mode=both&peer=' + encodeURIComponent(peer) + '&mail=' + encodeURIComponent(mail);

    a.href = fullUrl;
    img.style.cssText = 'width:220px;height:220px;border:1px solid #cbd5e1;padding:8px;border-radius:8px;display:block;margin:0 auto;';
    img.src = 'https://quickchart.io' + encodeURIComponent(fullUrl);
    modal.style.display = 'flex';
  };

  setInterval(() => {
    const s = document.getElementById('sigOnDoc');
    if (s && s.src && s.src.startsWith('data:image') && s.getAttribute('data-m-applied') !== s.src) {
      s.setAttribute('data-m-applied', s.src);
      window.PTH_MASTER_SIGN.applySignature(s.src);
    }
  }, 400);
});

window.addEventListener('load', () => {
  window.openQr = function() {
    const a = document.getElementById('qrHref');
    const img = document.getElementById('qrPic');
    const modal = document.getElementById('qrModal');
    if (!a || !img || !modal) return;

    const peer = (typeof window.pthPeerId !== 'undefined' && window.pthPeerId) ? window.pthPeerId : '';
    const mail = (document.getElementById('f5')?.value || localStorage.getItem('pth_target_email') || 'office@pth-service.at').trim();
    const fullUrl = 'https://netlify.app' + encodeURIComponent(peer) + '&mail=' + encodeURIComponent(mail);

    a.href = fullUrl;
    modal.style.display = 'flex';

    // QR-Code 100 % lokal im unsichtbaren Container erzeugen & direkt als PNG-DataURL in qrPic setzen
    const tmp = document.createElement('div');
    tmp.style.display = 'none';
    document.body.appendChild(tmp);
    new window.QRCode(tmp, { text: fullUrl, width: 220, height: 220, correctLevel: window.QRCode.CorrectLevel.L });
    setTimeout(() => {
      const cvs = tmp.querySelector('canvas');
      if (cvs) {
        img.style.cssText = 'width:220px;height:220px;border:1px solid #cbd5e1;padding:8px;border-radius:8px;display:block;margin:0 auto;background:#fff;';
        img.src = cvs.toDataURL('image/png');
      }
      tmp.remove();
    }, 30);
  };
});

window.addEventListener('load', () => {
  window.openQr = function() {
    const a = document.getElementById('qrHref');
    const img = document.getElementById('qrPic');
    const modal = document.getElementById('qrModal');
    if (!a || !img || !modal) return;

    const peer = (typeof window.pthPeerId !== 'undefined' && window.pthPeerId) ? window.pthPeerId : '';
    const mail = (document.getElementById('f5')?.value || localStorage.getItem('pth_target_email') || 'office@pth-service.at').trim();
    const fullUrl = 'https://netlify.app' + encodeURIComponent(peer) + '&mail=' + encodeURIComponent(mail);

    a.href = fullUrl;
    modal.style.display = 'flex';
    img.style.display = 'none';

    let box = document.getElementById('pthDirectQrCanvasBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'pthDirectQrCanvasBox';
      box.style.cssText = 'width:220px;height:220px;border:1px solid #cbd5e1;padding:8px;border-radius:8px;margin:0 auto;background:#fff;display:flex;align-items:center;justify-content:center;';
      img.parentElement.insertBefore(box, img);
    }
    box.innerHTML = '';
    new window.QRCode(box, { text: fullUrl, width: 204, height: 204, colorDark: '#000000', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.L });
  };
});




window.addEventListener('load', () => {
  // 1. Standard-Blatt oben ausblenden, sobald ein Anhang-Formular aktiv ist (kein doppeltes Logo!)
  const st = document.createElement('style');
  st.textContent = `.rechts[data-v="anhang"] > *:not(#pthAnhangSheetWrap) { display: none !important; }`;
  document.head.appendChild(st);

  // 2. Alle Zulassungsformulare & alten Vorlagen dauerhaft aus Dropdown & Master-Server löschen
  const cleanAll = () => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    if (!docSel) return;

    const validAnhang = window.PTH_ANHANG_FORMS || {};
    Array.from(docSel.options).forEach(o => {
      const v = o.value || '';
      const keep = (v === '__sepa__') || v.startsWith('Grüne Karte') || !!validAnhang[v];
      if (!keep) o.remove();
    });

    const catSel = document.querySelector('.links > div select');
    if (catSel) {
      Array.from(catSel.options).forEach(o => {
        if ((o.value || '').includes('Zulassung')) o.remove();
      });
    }

    // Master-Speicher (pth_hp_docs & pth_doc_cats) strikt auf SEPA + die 9 neuen Anhang-Formulare begrenzen
    const keepTitles = Object.values(validAnhang).map(f => f.title);
    const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]').filter(d => {
      const t = (d.title || '').trim();
      return keepTitles.includes(t) || t.toLowerCase().includes('sepa');
    });
    if (!localStorage.getItem('pth_hp_docs')) localStorage.setItem('pth_hp_docs', JSON.stringify(docs));

    const cats = JSON.parse(localStorage.getItem('pth_doc_cats') || '[]').filter(c => c && !c.includes('Zulassung') && !c.startsWith('Grüne Karte'));
    if (!cats.includes('Allgemeine Versicherungsformulare')) cats.unshift('Allgemeine Versicherungsformulare');
    if (!cats.includes('SEPA-Abbuchungsauftrag')) cats.push('SEPA-Abbuchungsauftrag');
    localStorage.setItem('pth_doc_cats', JSON.stringify(cats));
    const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]');
    localStorage.setItem('pth_hp_tabs', JSON.stringify(cats.filter(x => !hid.includes(x))));
  };

  cleanAll();
  setTimeout(cleanAll, 500);
});











window.pthOpenSyncedHomepage = function() {
  const docs = window.PTH_MASTER.getDocs().map(d => ({ title: d.title, cat: d.cat || d.category || "Allgemeine Versicherungsformulare", published: d.published !== false }));
  const hid = window.PTH_MASTER.getHidden();
  const cats = window.PTH_MASTER.getCats(); const payload = encodeURIComponent(JSON.stringify({ docs, hid, cats }));
  window.open("index.html#pthsync=" + payload, "_blank");
};




document.addEventListener("click", ev => {
  const btn = ev.target.closest("button");
  if (!btn || !(btn.innerText || "").includes("🗑")) return;
  const row = btn.closest("div");
  if (!row || row.classList.contains("pth-m-row") || !document.getElementById("pthHpMgrModal")?.contains(row)) return;

  const clone = row.cloneNode(true);
  clone.querySelectorAll("button, input").forEach(x => x.remove());
  const delName = (clone.innerText || "").trim();
  if (!delName) return;

  setTimeout(() => {
    if (window.PTH_MASTER) {
      const nextCats = window.PTH_MASTER.getCats().filter(c => c !== delName);
      window.PTH_MASTER.setCats(nextCats);
      const nextHid = window.PTH_MASTER.getHidden().filter(h => h !== delName);
      window.PTH_MASTER.setHidden(nextHid);
      const bar = document.getElementById("pthGroupHomeSwitchBar");
      if (bar) bar.removeAttribute("data-sig");
    }
  }, 60);
}, true);

