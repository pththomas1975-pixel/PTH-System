window.addEventListener('DOMContentLoaded', () => {
  // 1. Alte Browser-IndexedDB (PthFormsDB) mit veralteten Formularen leeren
  try { indexedDB.deleteDatabase('PthFormsDB'); } catch(e) {}

  // 2. Nur noch die 2 sauberen Gruppen zulassen (kein KFZ-Zulassung mehr!)
  const cleanCats = ['Allgemeine Versicherungsformulare', 'SEPA-Abbuchungsauftrag'];
  localStorage.setItem('pth_doc_cats', JSON.stringify(cleanCats));
  const hid = JSON.parse(localStorage.getItem('pth_hp_hidden_folders') || '[]').filter(x => cleanCats.includes(x));
  localStorage.setItem('pth_hp_hidden_folders', JSON.stringify(hid));
  localStorage.setItem('pth_hp_tabs', JSON.stringify(cleanCats.filter(x => !hid.includes(x))));

  // 3. pth_hp_docs strikt auf SEPA + die 9 neuen 1:1-Anhang-Dokumente setzen
  const anhang = window.PTH_ANHANG_FORMS || {};
  const newDocs = [{
    title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)',
    insurer: 'Alle / Neutral',
    cat: 'SEPA-Abbuchungsauftrag',
    category: 'SEPA-Abbuchungsauftrag',
    interactive: true,
    published: true,
    html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1><p style="text-align:center;">Ermächtigung zum Einzug von Forderungen mittels SEPA-Lastschrift</p>'
  }];

  Object.keys(anhang).forEach(k => {
    const f = anhang[k];
    const emptyHtml = f.render(new Array(f.fields.length).fill(''), '<div style="height:50px;"></div>');
    newDocs.push({
      title: f.title,
      insurer: f.insurer,
      cat: 'Allgemeine Versicherungsformulare',
      category: 'Allgemeine Versicherungsformulare',
      interactive: true,
      published: true,
      html: emptyHtml
    });
  });

  localStorage.setItem('pth_hp_docs', JSON.stringify(newDocs));
  window.PTH_STICK_DATA = window.PTH_STICK_DATA || {};
  window.PTH_STICK_DATA.pth_doc_cats = JSON.stringify(cleanCats);
  window.PTH_STICK_DATA.pth_hp_tabs = JSON.stringify(cleanCats.filter(x => !hid.includes(x)));
  window.PTH_STICK_DATA.pth_hp_docs = JSON.stringify(newDocs);
});

window.addEventListener('load', () => {
  const st = document.createElement('style');
  st.textContent = `
    .rechts[data-v="anhang"] > *:not(#pthAnhangSheetWrap) { display: none !important; }
    .rechts[data-v="anhang"] #pthAnhangSheetWrap { display: flex !important; }
  `;
  document.head.appendChild(st);

  setInterval(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    const rechts = document.querySelector('.rechts');
    if (!docSel || !rechts) return;

    const forms = window.PTH_ANHANG_FORMS || {};
    // Alle alten Einträge außer Grüne Karte, SEPA und den 9 neuen Anhang-Formularen aus dem Dropdown entfernen
    Array.from(docSel.options).forEach(o => {
      const v = o.value || '';
      const ok = (v === '__sepa__') || v.startsWith('Grüne Karte') || !!forms[v];
      if (!ok) o.remove();
    });

    const cur = docSel.value || '';
    if (forms[cur]) {
      rechts.setAttribute('data-v', 'anhang');
    } else if (cur === '__sepa__') {
      rechts.setAttribute('data-v', 'sepa');
    } else if (cur.startsWith('Grüne Karte')) {
      rechts.setAttribute('data-v', 'gk');
    }
  }, 150);
});
