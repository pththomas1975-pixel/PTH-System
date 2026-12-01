(function buildZentraleHub() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) { setTimeout(buildZentraleHub, 80); return; }

  // 1. Zentrale-Navigationsleiste ganz oben einbauen (falls noch nicht vorhanden)
  if (!document.getElementById('pthZentraleTopNav')) {
    const nav = document.createElement('div');
    nav.id = 'pthZentraleTopNav';
    nav.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px;padding:7px;background:#0f2942;border-radius:6px;';
    nav.innerHTML = `
      <a href="index.html" style="text-align:center;padding:7px 6px;background:#1e3a8a;color:#fff;text-decoration:none;border-radius:4px;font-weight:bold;font-size:11.5px;">🏠 Systemzentrale</a>
      <button type="button" id="hubBtnHomepage" style="padding:7px 6px;background:#059669;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11.5px;cursor:pointer;">🌐 Homepage-Freigabe</button>
      <button type="button" id="hubBtnGk" style="padding:7px 6px;background:#15803d;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11.5px;cursor:pointer;">🟢 Grüne Karte</button>
      <button type="button" id="hubBtnSepa" style="padding:7px 6px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11.5px;cursor:pointer;">💳 SEPA-Mandat</button>
    `;
    links.insertBefore(nav, links.firstChild);
  }

  // 2. Direkte Verbindungen für alle Module herstellen
  const docSel = document.getElementById('v2DocSel');
  const catSel = document.getElementById('v2CatSel');
  const mgrBtn = document.getElementById('v2OpenMgr');

  const btnHp = document.getElementById('hubBtnHomepage');
  if (btnHp && mgrBtn) btnHp.onclick = () => mgrBtn.click();

  const btnGk = document.getElementById('hubBtnGk');
  if (btnGk) btnGk.onclick = () => {
    if (catSel) catSel.value = '__ALL__';
    if (docSel) {
      if (!Array.from(docSel.options).some(o => o.value === '__gk__')) docSel.add(new Option('🟢 Grüne Karte', '__gk__'));
      docSel.value = '__gk__';
      docSel.dispatchEvent(new Event('change'));
    }
    rechts.removeAttribute('data-mode');
    if (typeof window.openGruneKarte === 'function') window.openGruneKarte();
    if (typeof window.pthOpenGk === 'function') window.pthOpenGk();
  };

  const btnSepa = document.getElementById('hubBtnSepa');
  if (btnSepa) btnSepa.onclick = () => {
    if (catSel) catSel.value = '__ALL__';
    if (docSel) {
      if (!Array.from(docSel.options).some(o => o.value === '__sepa__')) docSel.add(new Option('💳 SEPA-Lastschriftmandat', '__sepa__'));
      docSel.value = '__sepa__';
      docSel.dispatchEvent(new Event('change'));
    }
    rechts.removeAttribute('data-mode');
    if (typeof window.openSepaModal === 'function') window.openSepaModal();
    if (typeof window.pthOpenSepa === 'function') window.pthOpenSepa();
  };

  // 3. Sicherstellen, dass alle 9 Formulare im Dropdown stehen & sofort reagieren
  const forms = window.PTH_ANHANG_FORMS || {};
  if (docSel && docSel.options.length === 0 && Object.keys(forms).length > 0) {
    Object.keys(forms).forEach(k => docSel.add(new Option('📄 ' + forms[k].title, k)));
    docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    docSel.add(new Option('🟢 Grüne Karte (Internationale Versicherungskarte)', '__gk__'));
    docSel.dispatchEvent(new Event('change'));
  }
})();

window.addEventListener('load', () => {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  const docSel = document.getElementById('v2DocSel');
  const catSel = document.getElementById('v2CatSel');
  const inpBox = document.getElementById('v2Inputs');
  const sheetWrap = document.getElementById('v2SheetWrap');
  if (!links || !rechts || !docSel || !catSel || !inpBox || !sheetWrap) return;

  const anhangForms = window.PTH_ANHANG_FORMS || {};
  const gkMap = window.PTH_GK_PDF_MAP || {};
  const st = { vals: {}, gkVals: {}, sig: '' };

  function fillAllDropdown() {
    const fCat = catSel.value;
    docSel.innerHTML = '';
    if (fCat === '__ALL__' || fCat === 'Formulare') {
      Object.keys(anhangForms).forEach(k => docSel.add(new Option('📄 ' + anhangForms[k].title, k)));
    }
    if (fCat === '__ALL__' || fCat === 'SEPA-Abbuchungsauftrag') {
      docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    }
    if (fCat === '__ALL__' || fCat === 'Grüne Karte') {
      Object.keys(gkMap).forEach(gkName => docSel.add(new Option('🟢 ' + gkName, gkName)));
    }
    activateSelection();
  }

  function renderAnhang(k) {
    const f = anhangForms[k]; if (!f) return;
    const sigHtml = st.sig ? `<img src="${st.sig}" style="max-height:66px;mix-blend-mode:multiply;background:transparent;">` : '<div style="height:52px;"></div>';
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">${f.render(st.vals[k], sigHtml)}</div>`;
  }

  function renderGk(gkName) {
    const cfg = gkMap[gkName]; if (!cfg) return;
    if (!st.gkVals[gkName]) st.gkVals[gkName] = {};
    const v = st.gkVals[gkName];
    inpBox.style.display = 'block';
    inpBox.innerHTML = `<div style="font-weight:bold;color:#15803d;font-size:11.5px;margin-bottom:4px;">🟢 ${gkName}</div>` +
      [['von','Gültig von'],['bis','Gültig bis'],['pol','Polizzennummer'],['kz','Kennzeichen'],['marke','Fahrzeugmarke / Type'],['vn','Versicherungsnehmer (Name & Adresse)']].map(([key,lbl]) =>
        `<label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">${lbl}:</label><input type="text" data-gk="${key}" value="${(v[key]||'').replace(/"/g,'&quot;')}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`
      ).join('');
    inpBox.querySelectorAll('input[data-gk]').forEach(el => {
      el.oninput = () => { v[el.getAttribute('data-gk')] = el.value; drawGkSheet(gkName); };
    });
    drawGkSheet(gkName);
  }

  function drawGkSheet(gkName) {
    const cfg = gkMap[gkName]; if (!cfg) return;
    const v = st.gkVals[gkName] || {};
    const boxesHtml = (cfg.boxes || []).map(b =>
      `<div style="position:absolute;left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%;font-size:${b.fs||11}px;font-weight:bold;color:#000;line-height:1.2;overflow:hidden;">${(v[b.k]||'').replace(/\n/g,'<br>')}</div>`
    ).join('');
    sheetWrap.innerHTML = `<div class="blatt" style="position:relative;background:#fff;width:210mm;min-height:297mm;box-shadow:0 4px 18px rgba(0,0,0,.15);overflow:hidden;">
      <embed src="${cfg.file}#toolbar=0&navpanes=0&scrollbar=0" type="application/pdf" style="width:100%;height:297mm;border:none;">
      <div style="position:absolute;inset:0;pointer-events:none;">${boxesHtml}</div>
    </div>`;
  }

  function activateSelection() {
    const k = docSel.value || '';
    document.getElementById('sepaConsole')?.style && (document.getElementById('sepaConsole').style.display = (k === '__sepa__') ? 'block' : 'none');
    document.getElementById('sepaSheetWrap')?.style && (document.getElementById('sepaSheetWrap').style.display = (k === '__sepa__') ? 'flex' : 'none');

    if (anhangForms[k]) {
      rechts.setAttribute('data-mode', 'v2');
      inpBox.style.display = 'block';
      if (!st.vals[k]) st.vals[k] = [];
      const f = anhangForms[k];
      inpBox.innerHTML = `<div style="font-weight:bold;color:#991b1b;font-size:11.5px;margin-bottom:4px;">✍️ Eingabekonsole (${f.title}):</div>` +
        f.fields.map((lbl, i) => `<label style="display:block;font-size:11px;font-weight:bold;margin-top:5px;">${lbl}:</label><input type="text" data-i="${i}" value="${(st.vals[k][i]||'').replace(/"/g,'&quot;')}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`).join('');
      inpBox.querySelectorAll('input[data-i]').forEach(el => { el.oninput = () => { st.vals[k][el.getAttribute('data-i')] = el.value; renderAnhang(k); }; });
      renderAnhang(k);
    } else if (gkMap[k]) {
      rechts.setAttribute('data-mode', 'v2');
      renderGk(k);
    } else if (k === '__sepa__') {
      rechts.removeAttribute('data-mode');
      inpBox.style.display = 'none';
      const oldSepaSel = document.querySelector('#pthCleanControlSec select:nth-of-type(2)');
      if (oldSepaSel) { oldSepaSel.value = '__sepa__'; oldSepaSel.dispatchEvent(new Event('change')); }
    }
  }

  catSel.onchange = fillAllDropdown;
  docSel.onchange = activateSelection;

  const btnGk = document.getElementById('hubBtnGk');
  if (btnGk) btnGk.onclick = () => { catSel.value = 'Grüne Karte'; fillAllDropdown(); };

  const btnSepa = document.getElementById('hubBtnSepa');
  if (btnSepa) btnSepa.onclick = () => { catSel.value = 'SEPA-Abbuchungsauftrag'; fillAllDropdown(); };

  fillAllDropdown();
});

window.addEventListener('load', () => {
  const rechts = document.querySelector('.rechts');
  const docSel = document.getElementById('v2DocSel');
  const inpBox = document.getElementById('v2Inputs');
  const sheetWrap = document.getElementById('v2SheetWrap');
  if (!rechts || !docSel || !inpBox || !sheetWrap) return;

  const VERS_SEPA = [
    { name: 'Wiener Städtische Versicherung AG Vienna Insurance Group', cid: 'AT16ZZZ00000002307' },
    { name: 'Allianz Elementar Versicherungs-AG', cid: 'AT62ZZZ00000002315' },
    { name: 'Generali Versicherung AG', cid: 'AT49ZZZ00000002312' },
    { name: 'UNIQA Österreich Versicherungen AG', cid: 'AT55ZZZ00000002309' },
    { name: 'Grazer Wechselseitige Versicherung AG (GRAWE)', cid: 'AT18ZZZ00000002327' },
    { name: 'DONAU Versicherung AG Vienna Insurance Group', cid: 'AT81ZZZ00000002336' },
    { name: 'Helvetia Versicherungen AG', cid: 'AT37ZZZ00000002319' },
    { name: 'Zürich Versicherungs-Aktiengesellschaft', cid: 'AT20ZZZ00000002316' },
    { name: 'ERGO Versicherung AG', cid: 'AT23ZZZ00000002349' },
    { name: 'muki Versicherungsverein auf Gegenseitigkeit', cid: 'AT92ZZZ00000004826' },
    { name: 'VAV Versicherungs-AG', cid: 'AT89ZZZ00000002343' },
    { name: 'ARAG SE Direktion für Österreich', cid: 'AT15ZZZ00000004966' },
    { name: 'D.A.S. Rechtsschutz AG', cid: 'AT44ZZZ00000002370' },
    { name: 'GARANTA Versicherungs-AG Österreich', cid: 'AT51ZZZ00000004810' },
    { name: 'Wüstenrot Versicherungs-AG', cid: 'AT96ZZZ00000002350' }
  ];

  const sepaSt = { versIdx: 0, pol: '', name: '', adr: '', iban: '', bic: '', ortDatum: '', sig: '' };

  function renderSepaSheet() {
    const v = VERS_SEPA.at(sepaSt.versIdx) || VERS_SEPA.at(0);
    const sigHtml = sepaSt.sig ? `<img src="${sepaSt.sig}" style="max-height:66px;mix-blend-mode:multiply;background:transparent;">` : '<div style="height:52px;"></div>';
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;font-family:Arial,sans-serif;font-size:12px;line-height:1.5;color:#000;">
      <h1 style="text-align:center;font-size:19px;margin-bottom:4px;">SEPA-LASTSCHRIFTMANDAT</h1>
      <p style="text-align:center;font-size:12px;color:#334155;margin-top:0;margin-bottom:18px;">Ermächtigung zum Einzug von Forderungen mittels SEPA-Lastschrift (Wiederkehrende Zahlungen)</p>
      <div style="border:1px solid #64748b;padding:10px;margin-bottom:12px;background:#f8fafc;">
        <b>Zahlungsempfänger (Versicherungsgesellschaft):</b><br>
        <strong style="font-size:13.5px;">${v.name}</strong><br>
        Creditor-ID: <b>${v.cid}</b> &nbsp;&nbsp;|&nbsp;&nbsp; Mandatsreferenz / Polizzennummer: <b>${sepaSt.pol||'____________________'}</b>
      </div>
      <p style="font-size:11.5px;">Ich ermächtige / Wir ermächtigen den oben genannten Zahlungsempfänger, Zahlungen von meinem / unserem Konto mittels SEPA-Lastschrift einzuziehen. Zugleich weise ich mein / weisen wir unser Kreditinstitut an, die vom Zahlungsempfänger auf mein / unser Konto gezogenen SEPA-Lastschriften einzulösen.</p>
      <p style="font-size:11px;color:#334155;"><i>Hinweis: Ich kann / Wir können innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem / unserem Kreditinstitut vereinbarten Bedingungen.</i></p>
      <div style="border:1px solid #000;padding:10px;margin:14px 0;">
        <div style="font-weight:bold;background:#e2e8f0;padding:4px 6px;margin-bottom:8px;">Zahlungspflichtiger (Kontoinhaber)</div>
        <p style="margin:6px 0;"><b>Vor- und Nachname / Firma:</b> ${sepaSt.name||'________________________________________'}</p>
        <p style="margin:6px 0;"><b>Straße, PLZ, Ort:</b> ${sepaSt.adr||'________________________________________'}</p>
        <p style="margin:6px 0;"><b>IBAN:</b> <span style="letter-spacing:1px;font-weight:bold;">${sepaSt.iban||'AT__ ____ ____ ____ ____'}</span></p>
        <p style="margin:6px 0;"><b>BIC:</b> <b>${sepaSt.bic||'___________'}</b></p>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;">
        <div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum: ${sepaSt.ortDatum||''}</div>
        <div style="width:48%;text-align:right;">${sigHtml}<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Zahlungspflichtige/r (Kontoinhaber)</div></div>
      </div>
    </div>`;
  }

  function openSepaConsole() {
    rechts.setAttribute('data-mode', 'v2');
    inpBox.style.display = 'block';
    const opts = VERS_SEPA.map((v, i) => `<option value="${i}" ${i===sepaSt.versIdx?'selected':''}>${v.name}</option>`).join('');
    inpBox.innerHTML = `<div style="font-weight:bold;color:#0284c7;font-size:11.5px;margin-bottom:4px;">💳 SEPA-Lastschriftmandat ausfüllen:</div>
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">Versicherungsgesellschaft:</label>
      <select id="sepaVersSel" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;">${opts}</select>
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">Polizzennummer / Mandatsreferenz:</label>
      <input type="text" data-sp="pol" value="${sepaSt.pol}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">Kontoinhaber (Name / Firma):</label>
      <input type="text" data-sp="name" value="${sepaSt.name}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">Adresse (Straße, PLZ, Ort):</label>
      <input type="text" data-sp="adr" value="${sepaSt.adr}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">IBAN:</label>
      <input type="text" data-sp="iban" value="${sepaSt.iban}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">BIC:</label>
      <input type="text" data-sp="bic" value="${sepaSt.bic}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">
      <label style="display:block;font-size:11px;font-weight:bold;margin-top:4px;">Ort, Datum:</label>
      <input type="text" data-sp="ortDatum" value="${sepaSt.ortDatum}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`;
    document.getElementById('sepaVersSel').onchange = e => { sepaSt.versIdx = +e.target.value; renderSepaSheet(); };
    inpBox.querySelectorAll('input[data-sp]').forEach(el => { el.oninput = () => { sepaSt[el.getAttribute('data-sp')] = el.value; renderSepaSheet(); }; });
    renderSepaSheet();
  }

  // SEPA-Auswahl & Button direkt anschließen
  const prevChange = docSel.onchange;
  docSel.onchange = () => {
    if (docSel.value === '__sepa__') { openSepaConsole(); return; }
    if (typeof prevChange === 'function') prevChange();
  };
  if (docSel.value === '__sepa__') openSepaConsole();

  setInterval(() => {
    const s = document.getElementById('sigOnDoc');
    if (s && s.src && s.src.startsWith('data:image') && sepaSt.sig !== s.src) {
      sepaSt.sig = s.src;
      if (docSel.value === '__sepa__') renderSepaSheet();
    }
  }, 300);
});
