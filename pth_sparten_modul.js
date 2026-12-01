window.PTH_SPARTEN_CFG = {
  'Haushalt':      { title: 'Antrag / Änderung Haushaltsversicherung', fields: ['Versicherungsnehmer (Name, Adresse, Geburtsdatum)', 'Polizzen-Nr. (falls vorhanden)', 'Risikoadresse & Wohnnutzfläche (m²)', 'Gewünschter Deckungsumfang / Änderung / Kündigung', 'Gewünschter Beginn / Stichtag'] },
  'KFZ':           { title: 'Antrag / Deckungsauftrag KFZ-Versicherung', fields: ['Versicherungsnehmer / Zulassungsbesitzer (Name, Adresse)', 'Kennzeichen & Fahrzeug (Marke, Type, kW, FIN)', 'Polizzen-Nr. / Bonus-Malus-Stufe', 'Gewünschte Deckung (Haftpflicht / Teilkasko / Vollkasko)', 'Gewünschter Beginn / Änderung'] },
  'Leben':         { title: 'Antrag / Änderung Lebens- & Pensionsversicherung', fields: ['Versicherungsnehmer (Name, Adresse, Geburtsdatum)', 'Versicherte Person (falls abweichend)', 'Polizzen-Nr.', 'Anliegen (Antrag / Prämienfreistellung / Bezugsrecht / Rückkauf)', 'Zusatzangaben'] },
  'Unfall':        { title: 'Antrag / Änderung Unfallversicherung', fields: ['Versicherungsnehmer (Name, Adresse)', 'Versicherte Person(en) & Beruf / Tätigkeit', 'Polizzen-Nr.', 'Gewünschte Versicherungssummen / Änderung', 'Beginn / Stichtag'] },
  'Kranken':       { title: 'Antrag / Änderung Private Krankenversicherung', fields: ['Versicherungsnehmer (Name, Adresse)', 'Versicherte Person(en) & Geburtsdatum', 'Polizzen-Nr. & Tarifwunsch (Sonderklasse / Wahlarzt)', 'Anliegen / Änderung', 'Beginn / Stichtag'] },
  'Rechtsschutz':  { title: 'Antrag / Änderung Rechtsschutzversicherung', fields: ['Versicherungsnehmer (Name, Adresse)', 'Polizzen-Nr.', 'Gewünschte Bausteine (Privat / Beruf / Verkehr / Immobilien)', 'Anliegen / Änderung', 'Beginn / Stichtag'] },
  'Eigenheim':     { title: 'Antrag / Änderung Eigenheim- & Gebäudeversicherung', fields: ['Versicherungsnehmer (Name, Adresse)', 'Risikoadresse, Baujahr & Bauweise', 'Polizzen-Nr.', 'Deckungsumfang (Feuer / Sturm / Leitungswasser / Haftpflicht)', 'Beginn / Stichtag'] },
  'Gewerbe':       { title: 'Betriebs- & Gewerbeversicherungs-Formular', fields: ['Firma / Betrieb (Wortlaut, Adresse, UID / FN)', 'Branche / Betriebstätigkeit & Jahresumsatz', 'Polizzen-Nr.', 'Gewünschte Deckung (Betriebshaftpflicht / Inventar / Sach)', 'Beginn / Stichtag'] }
};

window.pthSpartenState = { insurer: 'Allianz Elementar Versicherungs-AG', sparte: 'Haushalt', customTitle: 'Antrag / Änderung Haushaltsversicherung', values: {}, sigImg: '' };

window.addEventListener('load', () => {
  const links = document.querySelector('.links'), rechts = document.querySelector('.rechts');
  const delBtn = Array.from(document.querySelectorAll('.links button')).find(b => (b.innerText || '').trim() === '🗑 Löschen');
  const docSel = delBtn ? delBtn.parentElement.querySelector('select') : null;
  if (!links || !rechts || !docSel) return;

  if (!Array.from(docSel.options).some(o => o.value === '__sparten__')) {
    docSel.add(new Option('🏢 Versicherer-Formular (Sparte & Titel frei wählen)', '__sparten__'));
  }

  const panel = document.createElement('div'); panel.id = 'pthSpartenPanel';
  panel.style.cssText = 'display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:10px;margin:8px 0;font-size:12px;';
  links.insertBefore(panel, links.children.item(1));

  const sheetWrap = document.createElement('div'); sheetWrap.id = 'pthSpartenSheetWrap';
  sheetWrap.style.cssText = 'display:none;justify-content:center;width:100%;';
  rechts.appendChild(sheetWrap);

  const INS_LIST = ['Allianz Elementar Versicherungs-AG','Wiener Städtische Versicherung AG','Wüstenrot Versicherungs-AG','ERGO Versicherung AG','GRAWE Grazer Wechselseitige','NV Niederösterreichische Versicherung','EUROHERC Versicherung AG','UNIQA Österreich Versicherungen AG','Generali Versicherung AG','DONAU Versicherung AG','Helvetia Versicherungen AG','Zürich Versicherungs-AG'];

  function renderSheet() {
    const st = window.pthSpartenState, cfg = window.PTH_SPARTEN_CFG[st.sparte] || window.PTH_SPARTEN_CFG['Haushalt'];
    const rows = cfg.fields.map((f, idx) => `<div style="display:flex;align-items:baseline;margin:12px 0;font-size:13px;"><span style="min-width:245px;font-weight:bold;color:#1e293b;">${f}:</span><input type="text" data-idx="${idx}" value="${(st.values[idx]||'').replace(/"/g,'&quot;')}" style="flex:1;border:none;border-bottom:1px solid #0284c7;background:#f0f9ff;font-weight:bold;padding:3px 6px;font-size:13px;"></div>`).join('');
    const sigHtml = st.sigImg ? `<img src="${st.sigImg}" style="max-height:68px;"><div style="border-top:1px solid #000;width:220px;margin-left:auto;padding-top:4px;font-size:11px;">Ort, Datum / Unterschrift Versicherungsnehmer</div>` : `<div style="height:55px;"></div><div style="border-top:1px solid #000;width:240px;margin-left:auto;padding-top:4px;font-size:11px;">Ort, Datum / Unterschrift Versicherungsnehmer</div>`;
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:20mm 22mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;font-family:Arial,sans-serif;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f2942;padding-bottom:10px;margin-bottom:18px;">
        <div><div style="font-size:11px;color:#64748b;font-weight:bold;">AN DIE VERSICHERUNGSGESELLSCHAFT</div><div style="font-size:16px;font-weight:bold;color:#0f2942;">${st.insurer}</div></div>
        <div style="background:#0f2942;color:#fff;padding:5px 12px;border-radius:4px;font-weight:bold;font-size:12px;">SPARTE: ${st.sparte.toUpperCase()}</div>
      </div>
      <h1 style="text-align:center;font-size:19px;color:#0f2942;margin:14px 0 6px 0;">${st.customTitle}</h1>
      <p style="text-align:center;font-size:12px;color:#475569;margin-bottom:22px;">Eingereicht über PTH Versicherungsmakler · Alle Angaben gemäß Kundenauftrag</p>
      ${rows}
      <div style="margin-top:26px;font-size:11.5px;color:#334155;line-height:1.45;">Ich/Wir beauftrage(n) und ermächtige(n) PTH Versicherungsmakler, diesen Antrag / diese Änderung bzw. Erklärung in meinem/unserem Namen an die oben genannte Versicherungsgesellschaft weiterzuleiten.</div>
      <div style="margin-top:34px;text-align:right;">${sigHtml}</div>
    </div>`;
    sheetWrap.querySelectorAll('input[data-idx]').forEach(inp => { inp.oninput = () => { st.values[inp.getAttribute('data-idx')] = inp.value; }; });
  }

  function buildPanel() {
    const st = window.pthSpartenState;
    panel.innerHTML = `<div style="font-weight:bold;color:#0f2942;margin-bottom:6px;">🏢 Versicherer & Sparte wählen (wie SEPA-Tool)</div>
      <label style="font-weight:bold;display:block;margin-top:4px;">1. Versicherungsgesellschaft:</label>
      <select id="spInsSel" style="width:100%;padding:5px;margin:3px 0;border-radius:4px;border:1px solid #94a3b8;font-weight:bold;">${INS_LIST.map(i=>`<option value="${i}" ${st.insurer===i?'selected':''}>${i}</option>`).join('')}</select>
      <input id="spInsTxt" type="text" value="${st.insurer}" placeholder="Versicherer manuell anpassen..." style="width:100%;padding:5px;margin-bottom:6px;border-radius:4px;border:1px solid #cbd5e1;box-sizing:border-box;">
      <label style="font-weight:bold;display:block;">2. Versicherungssparte wählen:</label>
      <select id="spCatSel" style="width:100%;padding:5px;margin:3px 0 6px 0;border-radius:4px;border:1px solid #94a3b8;background:#fefce8;font-weight:bold;">${Object.keys(window.PTH_SPARTEN_CFG).map(k=>`<option value="${k}" ${st.sparte===k?'selected':''}>${k}</option>`).join('')}</select>
      <label style="font-weight:bold;display:block;">3. Formular-Titel manuell umbenennen:</label>
      <input id="spTitleTxt" type="text" value="${st.customTitle}" style="width:100%;padding:5px;margin-top:3px;border-radius:4px;border:1px solid #0284c7;font-weight:bold;box-sizing:border-box;">`;

    document.getElementById('spInsSel').onchange = e => { st.insurer = e.target.value; document.getElementById('spInsTxt').value = st.insurer; renderSheet(); };
    document.getElementById('spInsTxt').oninput = e => { st.insurer = e.target.value; renderSheet(); };
    document.getElementById('spCatSel').onchange = e => { st.sparte = e.target.value; st.customTitle = window.PTH_SPARTEN_CFG[st.sparte].title; document.getElementById('spTitleTxt').value = st.customTitle; st.values = {}; renderSheet(); };
    document.getElementById('spTitleTxt').oninput = e => { st.customTitle = e.target.value; renderSheet(); };
  }

  setInterval(() => {
    const active = (docSel.value === '__sparten__');
    panel.style.display = active ? 'block' : 'none';
    sheetWrap.style.display = active ? 'flex' : 'none';
    if (active) {
      if (!panel.innerHTML.trim()) buildPanel();
      if (!sheetWrap.innerHTML.trim()) renderSheet();
      document.querySelector('.rechts')?.setAttribute('data-v', 'sparten');
      const s = document.getElementById('sigOnDoc');
      if (s && s.src && s.style.display === 'block' && window.pthSpartenState.sigImg !== s.src) { window.pthSpartenState.sigImg = s.src; renderSheet(); }
    }
  }, 200);
});
