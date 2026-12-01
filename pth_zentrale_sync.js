window.addEventListener('load', () => {
  const INS = ['Allianz', 'Wiener Städtische', 'Wüstenrot', 'ERGO', 'GRAWE', 'NV', 'EUROHERC', 'UNIQA', 'Generali', 'Donau', 'Helvetia', 'Zürich', 'PTH'];
  setTimeout(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    const row2 = docSel ? docSel.parentElement : null;
    if (!row2 || document.getElementById('pthZentraleFilterRow')) return;

    const fRow = document.createElement('div');
    fRow.id = 'pthZentraleFilterRow';
    fRow.style.cssText = 'display:flex;gap:5px;margin:5px 0;';

    const insSel = document.createElement('select');
    insSel.id = 'pthZentraleInsSel';
    insSel.style.cssText = 'flex:1;padding:5px;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;font-size:11px;';
    insSel.add(new Option('🏢 Alle Versicherer', '__ALL__'));
    INS.forEach(i => insSel.add(new Option(i, i)));

    const searchInp = document.createElement('input');
    searchInp.id = 'pthZentraleSearch';
    searchInp.type = 'text';
    searchInp.placeholder = '🔍 Formular suchen...';
    searchInp.style.cssText = 'flex:1;padding:5px 7px;border-radius:4px;border:1px solid #94a3b8;font-size:11px;background:#fff;';

    fRow.appendChild(insSel);
    fRow.appendChild(searchInp);
    row2.parentElement.insertBefore(fRow, row2);

    window.pthFilterZentraleDocs = () => {
      const vIns = (insSel.value || '__ALL__').toLowerCase();
      const vTxt = (searchInp.value || '').trim().toLowerCase();
      let firstOk = null;
      Array.from(docSel.options).forEach(o => {
        const t = (o.text || '').toLowerCase();
        const ok = (vIns === '__all__' || t.includes(vIns)) && (!vTxt || t.includes(vTxt));
        o.hidden = !ok; o.disabled = !ok;
        if (ok && !firstOk && o.value) firstOk = o;
      });
      const cur = docSel.options.item(docSel.selectedIndex);
      if ((!cur || cur.hidden) && firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }
    };

    insSel.onchange = window.pthFilterZentraleDocs;
    searchInp.oninput = window.pthFilterZentraleDocs;
  }, 500);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    const nameInp = document.querySelector('.links input[placeholder="Name für Dokument..."]');
    const saveBtn = nameInp ? nameInp.parentElement.querySelector('button') : null;
    const docCatSel = saveBtn ? saveBtn.previousElementSibling : null;
    if (!docSel || !nameInp || !docCatSel) return;

    function syncFieldsFromSelect() {
      const opt = docSel.options.item(docSel.selectedIndex);
      if (!opt) return;
      const cleanName = opt.text.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      if (cleanName && nameInp.value !== cleanName) nameInp.value = cleanName;
      const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
      const found = hpDocs.find(x => x.title === cleanName);
      if (found && found.cat && Array.from(docCatSel.options).some(o => o.value === found.cat)) {
        docCatSel.value = found.cat;
      }
    }

    docSel.addEventListener('change', () => setTimeout(syncFieldsFromSelect, 50));
    setTimeout(syncFieldsFromSelect, 300);

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const title = nameInp.value.trim(), cat = docCatSel.value;
        if (!title || !cat) return;
        const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
        const it = hpDocs.find(x => x.title === title);
        if (it) { it.cat = cat; it.category = cat; }
        else { hpDocs.push({ title: title, cat: cat, category: cat, interactive: true }); }
        localStorage.setItem('pth_hp_docs', JSON.stringify(hpDocs));
      }, true);
    }
  }, 600);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    const nameInp = document.querySelector('.links input[placeholder="Name für Dokument..."]');
    if (!delBtn || !docSel || document.getElementById('bRenameDoc')) return;

    const lblMap = JSON.parse(localStorage.getItem('pth_srv_labels') || '{}');
    Array.from(docSel.options).forEach(o => { if (lblMap[o.value]) o.text = lblMap[o.value]; });

    const bRen = document.createElement('button');
    bRen.id = 'bRenameDoc'; bRen.type = 'button'; bRen.title = 'Ausgewähltes Formular umbenennen';
    bRen.style.cssText = 'padding:6px 8px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:12px;cursor:pointer;margin-right:4px;';
    bRen.innerText = '✏️';
    delBtn.parentElement.insertBefore(bRen, delBtn);

    bRen.onclick = () => {
      const opt = docSel.options.item(docSel.selectedIndex);
      if (!opt || !opt.value) return;
      const oldClean = opt.text.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      const neu = prompt('Neuer Name für das Formular:', oldClean);
      if (!neu || !neu.trim() || neu.trim() === oldClean) return;
      const cleanNeu = neu.trim();

      opt.text = cleanNeu;
      if (nameInp) nameInp.value = cleanNeu;

      if (opt.value.startsWith('__srv_') || opt.value === '__sepa__') {
        const m = JSON.parse(localStorage.getItem('pth_srv_labels') || '{}');
        m[opt.value] = cleanNeu; localStorage.setItem('pth_srv_labels', JSON.stringify(m));
      } else {
        const r = indexedDB.open('PthFormsDB', 1);
        r.onsuccess = e => {
          const st = e.target.result.transaction('f', 'readwrite').objectStore('f');
          st.get(opt.value).onsuccess = ev => {
            const rec = ev.target.result;
            if (rec) { st.delete(opt.value); rec.name = cleanNeu; st.put(rec); opt.value = cleanNeu; }
          };
        };
      }

      const hp = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
      const it = hp.find(x => x.title === oldClean);
      if (it) { it.title = cleanNeu; localStorage.setItem('pth_hp_docs', JSON.stringify(hp)); }
    };
  }, 600);
});

