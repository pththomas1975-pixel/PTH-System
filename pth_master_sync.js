window.addEventListener('load', () => {
  const tabs = JSON.parse(localStorage.getItem('pth_hp_tabs') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
  const kfzTab = tabs.find(t => t.includes('Zulassung')) || 'KFZ Zulassungsformulare';
  const versTab = tabs.find(t => t.includes('Allgemein')) || 'Allgemeine Versicherungsformulare';

  const ZULASSUNG_FORMS = [
    { id: '__zl_37kfg__', title: 'Einverständniserklärung (§ 37 KFG 1967)', fields: ['Zulassungsbesitzer / Halter (Name, Adresse, Geburtsdatum)', 'Fahrzeug (Marke / Type / FIN / Kennzeichen)', 'Bevollmächtigte / nutzungsberechtigte Person', 'Gültigkeit / Zeitraum', 'Ort, Datum'] },
    { id: '__zl_vollm__', title: 'Vollmacht für KFZ-Zulassung / An-, Ab- & Ummeldung', fields: ['Vollmachtgeber (Name / Firma, Adresse, Geburtsdatum)', 'Vollmachtnehmer (Name, Adresse, Ausweis-Nr.)', 'Vorgang (Anmeldung / Abmeldung / Ummeldung / Änderung)', 'Fahrzeug (Marke, Type, FIN, Kennzeichen)', 'Ort, Datum'] },
    { id: '__zl_wkz__', title: 'Antrag auf Wechselkennzeichen (Zulassungsstelle)', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Wechselkennzeichen', 'Hauptfahrzeug (Marke, Type, FIN, kW)', '2. Fahrzeug (Marke, Type, FIN, kW)', '3. Fahrzeug (Marke, Type, FIN, kW)', 'Ort, Datum'] },
    { id: '__zl_verl__', title: 'Verlust- / Diebstahlanzeige Zulassungsschein / Kennzeichen', fields: ['Zulassungsbesitzer (Name, Adresse, Telefon)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Betroffenes Dokument / Teil (Teil I / Teil II / Kennzeichentafel vorne/hinten)', 'Grund (Verlust / Diebstahl / Unleserlichkeit)', 'Ort, Datum'] },
    { id: '__zl_dupl__', title: 'Antrag auf Duplikat-Zulassungsschein / Typenschein-Ersatz', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrgestellnummer (FIN)', 'Begründung für Duplikat-Ausstellung', 'Beilagen (Verlustanzeige / Identitätsnachweis)', 'Ort, Datum'] },
    { id: '__zl_wukz__', title: 'Antrag auf Wunschkennzeichen / Reservierung', fields: ['Antragsteller (Name, Adresse, Geburtsdatum)', 'Gewünschtes Kennzeichen (1. Wahl / 2. Wahl)', 'Zulassungsbehörde / Bezirk', 'Ort, Datum'] },
    { id: '__zl_hint__', title: 'Hinterlegung / Wiederausfolgung von Kennzeichentafeln', fields: ['Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrzeug (Marke, Type, FIN)', 'Art (Hinterlegung / Wiederausfolgung)', 'Datum der Hinterlegung / Ausfolgung', 'Ort, Datum'] }
  ];

  // 1. Duplikate aus pth_hp_docs bereinigen & alle 7 Zulassungsstellenformulare sauber eintragen
  const rawDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
  const map = new Map();
  rawDocs.forEach(d => {
    const clean = (d.title || '').replace(/^[^\wÄÖÜäöüß]+/, '').trim();
    if (!clean) return;
    const isIns = /^(Allianz|Wiener Städtische|Wüstenrot|ERGO|GRAWE|NV|EUROHERC|UNIQA|Generali|Donau|Helvetia|Zürich|PTH)\s*[–-]/i.test(clean);
    d.title = clean;
    if (isIns) { d.cat = versTab; d.category = versTab; }
    map.set(clean, d);
  });

  ZULASSUNG_FORMS.forEach(z => {
    const rowsHtml = z.fields.map(f => `<div style="display:flex;align-items:baseline;margin:10px 0;font-size:13px;"><span style="min-width:240px;">${f}:</span><input type="text" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:2px 5px;"></div>`).join('');
    if (!map.has(z.title)) {
      map.set(z.title, { title: z.title, insurer: 'Alle / Neutral', cat: kfzTab, category: kfzTab, interactive: true, published: true, html: `<h1 style="text-align:center;font-size:18px;">${z.title.toUpperCase()}</h1><h2 style="text-align:center;font-size:12px;color:#475569;margin-bottom:18px;">Behördliches Zulassungsstellenformular</h2>${rowsHtml}` });
    }
    window.PTH_SERVER_FORMS = window.PTH_SERVER_FORMS || {};
    window.PTH_SERVER_FORMS[z.id] = { label: '📋 ' + z.title, head: z.title.toUpperCase(), sub: 'Behördliches Zulassungsstellenformular', fields: z.fields, isZulassung: true };
  });

  localStorage.setItem('pth_hp_docs', JSON.stringify(Array.from(map.values())));
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const catSel = document.querySelector('.links > div select');
    const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
    const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
    if (!catSel || !docSel) return;

    const srv = window.PTH_SERVER_FORMS || {};
    const seenLabels = new Set();
    Array.from(docSel.options).forEach(o => {
      const c = o.text.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      if (c && seenLabels.has(c)) o.remove();
      else if (c) seenLabels.add(c);
    });

    Object.keys(srv).forEach(k => {
      const c = srv[k].label.replace(/^[^\wÄÖÜäöüß]+/, '').trim();
      if (!seenLabels.has(c) && !Array.from(docSel.options).some(o => o.value === k)) {
        docSel.add(new Option(srv[k].label, k)); seenLabels.add(c);
      }
    });

    const filterUnified = () => {
      const grp = catSel.value || '__ALL__';
      const hpDocs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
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
      const cur = docSel.options.item(docSel.selectedIndex);
      if ((!cur || cur.hidden) && firstOk) { docSel.value = firstOk.value; docSel.dispatchEvent(new Event('change')); }
    };

    catSel.addEventListener('change', () => setTimeout(filterUnified, 95));
    filterUnified();
  }, 550);
});
