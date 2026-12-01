window.addEventListener('load', function() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  const DEFAULT_VERS = [
    { name: 'Allianz Elementar Versicherungs-AG', cid: 'AT62ZZZ00000002315' },
    { name: 'ARAG SE Direktion für Österreich', cid: 'AT15ZZZ00000004966' },
    { name: 'D.A.S. Rechtsschutz AG', cid: 'AT44ZZZ00000002370' },
    { name: 'DONAU Versicherung AG Vienna Insurance Group', cid: 'AT81ZZZ00000002336' },
    { name: 'ERGO Versicherung AG', cid: 'AT23ZZZ00000002349' },
    { name: 'GARANTA Versicherungs-AG Österreich', cid: 'AT51ZZZ00000004810' },
    { name: 'Generali Versicherung AG', cid: 'AT49ZZZ00000002312' },
    { name: 'Grazer Wechselseitige Versicherung AG (GRAWE)', cid: 'AT18ZZZ00000002327' },
    { name: 'HDI Versicherung AG', cid: 'AT73ZZZ00000004910' },
    { name: 'Helvetia Versicherungen AG', cid: 'AT37ZZZ00000002319' },
    { name: 'Kärntner Landesversicherung (KLV)', cid: 'AT28ZZZ00000002334' },
    { name: 'Merkur Versicherung AG', cid: 'AT41ZZZ00000002323' },
    { name: 'muki Versicherungsverein auf Gegenseitigkeit', cid: 'AT92ZZZ00000004826' },
    { name: 'Niederösterreichische Versicherung AG (NÖV)', cid: 'AT67ZZZ00000002331' },
    { name: 'ÖBV Österreichische Beamtenversicherung', cid: 'AT12ZZZ00000002338' },
    { name: 'ROLAND Rechtsschutz-Versicherungs-AG', cid: 'AT35ZZZ00000005112' },
    { name: 'UNIQA Österreich Versicherungen AG', cid: 'AT55ZZZ00000002309' },
    { name: 'VAV Versicherungs-AG', cid: 'AT89ZZZ00000002343' },
    { name: 'Wiener Städtische Versicherung AG', cid: 'AT16ZZZ00000002307' },
    { name: 'Wüstenrot Versicherungs-AG', cid: 'AT64ZZZ00000002325' },
    { name: 'Zürich Versicherungs-Aktiengesellschaft', cid: 'AT20ZZZ00000002316' }
  ];

  function getVersList() {
    const saved = localStorage.getItem('pth_sepa_vers_list');
    return saved ? JSON.parse(saved) : DEFAULT_VERS;
  }
  function saveVersList(arr) {
    localStorage.setItem('pth_sepa_vers_list', JSON.stringify(arr));
  }

  const mainSel = Array.from(document.querySelectorAll('.links select')).find(s => s.closest('div')?.innerText.includes('Löschen'));
  if (!mainSel) return;

  const optSepa = new Option('💳 SEPA-Abbuchungsauftrag (Alle Versicherer)', '__sepa__');
  if (mainSel.options.length > 1) mainSel.insertBefore(optSepa, mainSel.options.item(1));
  else mainSel.add(optSepa);

  const sepaPanel = mk('div', 'display:none;');
  const det2 = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Empfänger-E-Mail'));
  if (det2) links.insertBefore(sepaPanel, det2); else links.appendChild(sepaPanel);

  const sepaSheetWrap = mk('div', 'display:none; flex-direction:column; align-items:center; width:100%;');
  sepaSheetWrap.setAttribute('data-pth-sepa', '1'); rechts.appendChild(sepaSheetWrap);

  const initList = getVersList();
  window.pthSepaData = {
    vers: initList.length ? initList.item ? initList.item(0).name : initList.name : '',
    cid: initList.length ? initList.item ? initList.item(0).cid : initList.cid : '',
    polizze: '', inhaber: '', strasse: '', ort: '', iban: '', bic: '',
    zahlweise: 'Monatlich', ortDatum: '', sigImg: ''
  };
  function buildSepaPanel() {
    sepaPanel.innerHTML = '';
    const d = window.pthSepaData, vList = getVersList();
    const b1 = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
    b1.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#0f2942; margin-bottom:6px;', '▼ 3. Versicherungsgesellschaft & Creditor-ID'));

    const topRow = mk('div', 'display:flex; gap:4px; margin-bottom:6px;');
    const vSel = mk('select', 'margin:0; flex:1; font-weight:bold;');
    vList.forEach(v => vSel.add(new Option(v.name, v.name)));
    if (d.vers) vSel.value = d.vers;
    const bNewV = mk('button', 'padding:0 8px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Neu'); bNewV.type = 'button';
    const bDelV = mk('button', 'padding:0 8px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; cursor:pointer;', '🗑'); bDelV.type = 'button';
    topRow.appendChild(vSel); topRow.appendChild(bNewV); topRow.appendChild(bDelV); b1.appendChild(topRow);

    const editBox = mk('div', 'background:#eff6ff; border:1px solid #bfdbfe; border-radius:4px; padding:6px; margin-bottom:8px;');
    editBox.appendChild(mk('label', 'margin-top:0; font-size:11px; color:#1e3a8a;', 'Versicherer-Name (anpassbar):'));
    const vNameInp = mk('input', 'margin-bottom:4px; font-size:12px; background:#fff;'); vNameInp.value = d.vers || '';
    editBox.appendChild(mk('label', 'margin-top:2px; font-size:11px; color:#1e3a8a;', 'Creditor-ID / Gläubiger-ID:'));
    const cidRow = mk('div', 'display:flex; gap:4px;');
    const vCidInp = mk('input', 'margin:0; font-size:12px; background:#fff; flex:1;'); vCidInp.value = d.cid || '';
    const bSaveV = mk('button', 'padding:0 10px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '💾'); bSaveV.type = 'button';
    cidRow.appendChild(vCidInp); cidRow.appendChild(bSaveV); editBox.appendChild(vNameInp); editBox.appendChild(cidRow); b1.appendChild(editBox);

    vSel.onchange = () => { const f = getVersList().find(x => x.name === vSel.value); d.vers = vSel.value; d.cid = f ? f.cid : ''; vNameInp.value = d.vers; vCidInp.value = d.cid; renderSepaSheet(); };
    vNameInp.onkeyup = () => { d.vers = vNameInp.value; renderSepaSheet(); };
    vCidInp.onkeyup = () => { d.cid = vCidInp.value; renderSepaSheet(); };
    bSaveV.onclick = () => {
      const nn = vNameInp.value.trim(), nc = vCidInp.value.trim(); if (!nn) return alert('Bitte Namen eingeben.');
      const arr = getVersList(), idx = arr.findIndex(x => x.name === vSel.value);
      if (idx >= 0) { arr[idx].name = nn; arr[idx].cid = nc; } else { arr.push({ name: nn, cid: nc }); }
      saveVersList(arr); d.vers = nn; d.cid = nc; buildSepaPanel(); renderSepaSheet(); alert('✅ Gespeichert!');
    };
    bNewV.onclick = () => {
      const nn = prompt('Name der neuen Versicherung:'); if (!nn || !nn.trim()) return;
      const nc = prompt('Creditor-ID (z.B. AT00ZZZ00000000000):', '') || '';
      const arr = getVersList(); arr.push({ name: nn.trim(), cid: nc.trim() }); saveVersList(arr); d.vers = nn.trim(); d.cid = nc.trim(); buildSepaPanel(); renderSepaSheet();
    };
    bDelV.onclick = () => {
      const cur = vSel.value; if (!cur || !confirm('Versicherer "' + cur + '" löschen?')) return;
      const arr = getVersList().filter(x => x.name !== cur); saveVersList(arr);
      d.vers = arr.length ? (arr.item ? arr.item(0).name : arr.name) : ''; d.cid = arr.length ? (arr.item ? arr.item(0).cid : arr.cid) : ''; buildSepaPanel(); renderSepaSheet();
    };

    const addInp = (box, lbl, key, ph) => { box.appendChild(mk('label', '', lbl)); const inp = mk('input', ''); inp.type = 'text'; inp.value = d[key] || ''; inp.placeholder = ph || ''; inp.onkeyup = () => { d[key] = inp.value; renderSepaSheet(); }; box.appendChild(inp); };
    addInp(b1, 'Polizzennummer:', 'polizze', 'z.B. 123-456789'); sepaPanel.appendChild(b1);

    const b2 = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
    b2.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#0f2942; margin-bottom:6px;', '▼ 4. Kontoinhaber & Bank'));
    addInp(b2, 'Kontoinhaber:', 'inhaber', 'Max Mustermann'); addInp(b2, 'Straße & Nr.:', 'strasse', 'Musterstraße 1'); addInp(b2, 'PLZ & Ort:', 'ort', '2514 Traiskirchen'); addInp(b2, 'IBAN:', 'iban', 'AT00 0000 0000 0000 0000'); addInp(b2, 'BIC:', 'bic', 'GIBAATWWXXX'); sepaPanel.appendChild(b2);

    const b3 = mk('div', 'background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:8px; margin-bottom:8px;');
    b3.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#0f2942; margin-bottom:6px;', '▼ 5. Zahlungsweise & Datum'));
    const zSel = mk('select', ''); ['Monatlich', 'Vierteljährlich', 'Halbjährlich', 'Jährlich'].forEach(z => zSel.add(new Option(z, z))); zSel.value = d.zahlweise; zSel.onchange = () => { d.zahlweise = zSel.value; renderSepaSheet(); }; b3.appendChild(zSel);
    addInp(b3, 'Ort, Datum:', 'ortDatum', 'Traiskirchen, 28.11.2026'); sepaPanel.appendChild(b3);
  }
  function renderSepaSheet() {
    sepaSheetWrap.innerHTML = '';
    const d = window.pthSepaData, v = id => document.getElementById(id) ? document.getElementById(id).value.trim() : '';
    const f1 = v('f1') || 'PTH Finanz- und Versicherungsservice GmbH', l1 = [v('f2'), v('f3')].filter(Boolean).join(' · '), l2 = [v('f4') ? 'Tel: ' + v('f4') : '', v('f5') ? 'E-Mail: ' + v('f5') : ''].filter(Boolean).join(' · ');
    const sh = mk('div', 'width:210mm; min-height:297mm; background:#fff; padding:15mm 20mm; box-shadow:0 4px 15px rgba(0,0,0,0.2); position:relative; color:#000;');
    const top = mk('div', 'display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0f2942; padding-bottom:10px; margin-bottom:18px; gap:10px;');
    const lBox = mk('div', 'min-width:50px;'), mid = mk('div', 'flex:1; text-align:center;'), rBox = mk('div', 'min-width:50px; text-align:right;');
    mid.appendChild(mk('strong', 'font-size:15px; color:#0f2942; display:block;', f1)); mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', l1)); mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', l2));
    top.appendChild(lBox); top.appendChild(mid); top.appendChild(rBox); sh.appendChild(top);
    sh.appendChild(mk('h1', 'text-align:center; font-size:20px; margin:6px 0 4px 0;', 'SEPA-Lastschriftmandat'));
    sh.appendChild(mk('h2', 'text-align:center; font-size:13px; margin:0 0 18px 0; color:#1e293b;', 'Ermächtigung zum Einzug von Versicherungsprämien mittels SEPA-Basislastschrift'));

    const lineRow = (lbl, val) => { const r = mk('div', 'display:flex; align-items:baseline; margin:11px 0; font-size:13px;'); r.appendChild(mk('span', 'min-width:210px; color:#1e293b;', lbl)); r.appendChild(mk('span', 'flex:1; border-bottom:1px dotted #000; font-weight:bold; padding:0 6px; min-height:18px;', val || '')); sh.appendChild(r); };
    lineRow('Zahlungsempfänger (Versicherung):', d.vers); lineRow('Creditor-ID (Gläubiger-ID):', d.cid); lineRow('Polizzen- / Antragsnummer:', d.polizze);
    sh.appendChild(mk('p', 'font-size:12px; line-height:1.5; margin:14px 0; color:#1e293b;', 'Ich ermächtige den oben genannten Zahlungsempfänger, Zahlungen von meinem Konto mittels SEPA-Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die gezogenen Lastschriften einzulösen. Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen.'));
    lineRow('Kontoinhaber (Name / Firma):', d.inhaber); lineRow('Anschrift (Straße, Hausnummer):', d.strasse); lineRow('PLZ, Wohnort:', d.ort); lineRow('IBAN:', d.iban); lineRow('BIC:', d.bic);

    const zRow = mk('div', 'display:flex; align-items:center; gap:18px; margin:16px 0; font-size:13px;'); zRow.appendChild(mk('span', 'font-weight:bold;', 'Zahlungsweise:'));
    ['Monatlich', 'Vierteljährlich', 'Halbjährlich', 'Jährlich'].forEach(z => { const item = mk('span', 'display:inline-flex; align-items:center; gap:5px;'); item.appendChild(mk('span', 'width:14px; height:14px; border:1.5px solid #000; display:inline-flex; align-items:center; justify-content:center; font-weight:bold; font-size:11px;', d.zahlweise === z ? '✓' : '')); item.appendChild(mk('span', '', z)); zRow.appendChild(item); });
    sh.appendChild(zRow);

    const signArea = mk('div', 'display:flex; justify-content:space-between; align-items:flex-end; margin-top:95px;');
    const col1 = mk('div', 'width:42%; border-top:1px solid #000; padding-top:5px; font-size:12px; position:relative;', 'Ort, Datum'); col1.appendChild(mk('div', 'position:absolute; top:-21px; left:4px; font-weight:bold; font-size:13px;', d.ortDatum || ''));
    const col2 = mk('div', 'width:42%; border-top:1px solid #000; padding-top:5px; font-size:12px; position:relative;', 'Unterschrift Kontoinhaber / Zahlungspflichtiger');
    if (d.sigImg) { const si = mk('img', 'position:absolute; bottom:18px; left:5px; max-height:52px; max-width:210px; pointer-events:none;'); si.src = d.sigImg; col2.appendChild(si); }
    signArea.appendChild(col1); signArea.appendChild(col2); sh.appendChild(signArea);
    sh.appendChild(mk('div', 'position:absolute; bottom:12mm; left:20mm; right:20mm; border-top:1px solid #cbd5e1; padding-top:6px; font-size:10px; color:#475569; text-align:center;', [f1, l1, l2].filter(Boolean).join(' · ')));
    sepaSheetWrap.appendChild(sh);
  }

  mainSel.addEventListener('change', function() {
    const isSepa = (mainSel.value === '__sepa__' || (document.querySelector('.links select') && document.querySelector('.links select').value === 'SEPA-Abbuchungsauftrag'));
    sepaPanel.style.display = isSepa ? 'block' : 'none'; sepaSheetWrap.style.display = isSepa ? 'flex' : 'none';
    if (isSepa) {
      Array.from(links.querySelectorAll('details')).forEach(d => { if (!d.innerText.includes('Empfänger-E-Mail') && !d.innerText.includes('Logos')) d.style.display = 'none'; });
      const stdBlatt = document.querySelector('.blatt'); if (stdBlatt) stdBlatt.style.display = 'none';
      buildSepaPanel(); renderSepaSheet();
    }
  });
    setInterval(() => {
    const isSepa = (mainSel.value === '__sepa__' || (document.querySelector('.links select') && document.querySelector('.links select').value === 'SEPA-Abbuchungsauftrag'));
    if (!isSepa) {
      sepaSheetWrap.style.display = 'none';
      sepaPanel.style.display = 'none';
      Array.from(links.children).forEach(el => {
        if ((el.innerText || '').includes('Formular-Bausteine') || (el.innerText || '').includes('Formulardaten eingeben')) {
          el.style.display = 'block';
        }
      });
    } else if (isSepa) {
      if (!sepaPanel.innerHTML.trim()) buildSepaPanel();
      if (!sepaSheetWrap.innerHTML.trim()) renderSepaSheet();
      sepaPanel.style.display = 'block';
      sepaSheetWrap.style.display = 'flex';
      Array.from(links.children).forEach(el => {
        if ((el.innerText || '').includes('Formular-Bausteine') || (el.innerText || '').includes('Formulardaten eingeben')) {
          el.style.display = 'none';
        }
      });
    }
    const s = document.getElementById('sigOnDoc');
    if (isSepa && s && s.src && s.style.display === 'block' && window.pthSepaData.sigImg !== s.src) {
      window.pthSepaData.sigImg = s.src; renderSepaSheet();
    }
  }, 300);
});

window.addEventListener('load', function() {
  const prevOpenQr = window.openQr;
  window.openQr = function() {
    if (typeof prevOpenQr === 'function') prevOpenQr();
    const mainSel = Array.from(document.querySelectorAll('.links select')).find(s => s.closest('div')?.innerText.includes('Löschen'));
    if (!mainSel) return;

    const base = document.getElementById('qrHref').href.split('?').shift();
    const f1 = (document.getElementById('f1') ? document.getElementById('f1').value.trim() : '') || 'PTH Finanz- und Versicherungsservice GmbH';
    const mail = (window.getPthActiveFirma ? window.getPthActiveFirma().mail : '') || (document.getElementById('f5') ? document.getElementById('f5').value.trim() : 'office@fpth-finanz.at');
    const mode = document.getElementById('sigMode') ? document.getElementById('sigMode').value : 'both';
    const peer = typeof pthPeerId !== 'undefined' ? pthPeerId : '';

    // Fall 1: SEPA-Abbuchungsauftrag ausgewählt
    if ((mainSel.value === '__sepa__' || (document.querySelector('.links select') && document.querySelector('.links select').value === 'SEPA-Abbuchungsauftrag')) && window.pthSepaData) {
      const d = window.pthSepaData;
      const lines = [
        'Versicherung: ' + (d.vers || '-'),
        'Creditor-ID: ' + (d.cid || '-'),
        'Polizze: ' + (d.polizze || '-'),
        'Kontoinhaber: ' + (d.inhaber || '-'),
        'Anschrift: ' + [d.strasse, d.ort].filter(Boolean).join(', '),
        'IBAN: ' + (d.iban || '-'),
        'BIC: ' + (d.bic || '-'),
        'Zahlungsweise: ' + (d.zahlweise || '-'),
        'Ort, Datum: ' + (d.ortDatum || '-')
      ];
      const q = new URLSearchParams({ mode: mode, peer: peer, mail: mail, f1: f1, t1: 'SEPA-Lastschriftmandat', t2: d.vers || 'Abbuchungsauftrag', main: lines.join('\n') });
      const full = base + '?' + q.toString();
      document.getElementById('qrHref').href = full;
      const qrSrv = document.getElementById('qrPic').src.split('?').shift();
      document.getElementById('qrPic').src = qrSrv + '?size=250&text=' + encodeURIComponent(full);
    }
  };
});


window.addEventListener('load', function() {
  try {
    const cats = JSON.parse(localStorage.getItem('pth_doc_cats') || '["KFZ & Zulassung","Kündigungen & Vollmachten","Gewerbe & Finanzen","Allgemein"]');
    if (!cats.includes('SEPA-Abbuchungsauftrag')) {
      cats.splice(1, 0, 'SEPA-Abbuchungsauftrag');
      localStorage.setItem('pth_doc_cats', JSON.stringify(cats));
    }
  } catch(e) {}

  setInterval(function() {
    const links = document.querySelector('.links'), rechts = document.querySelector('.rechts');
    if (!links || !rechts) return;
    const sels = Array.from(links.querySelectorAll('select'));
    const catFilter = sels;
    const docSel = sels.find(s => s.closest('div')?.innerText.includes('Löschen'));
    if (!catFilter || !docSel) return;

    Array.from(catFilter.options).forEach(o => { if (o.value === '__sepa__') o.remove(); });

    const showInList = (catFilter.value === '__ALL__' || catFilter.value === 'SEPA-Abbuchungsauftrag');
    let opt = docSel.querySelector('option[value="__sepa__"]');
    if (showInList && !opt) {
      opt = new Option('💳 SEPA-Abbuchungsauftrag (Alle Versicherer)', '__sepa__');
      if (catFilter.value === 'SEPA-Abbuchungsauftrag') docSel.insertBefore(opt, docSel.firstChild);
      else docSel.appendChild(opt);
    } else if (!showInList && opt) {
      opt.remove();
    }

    if (catFilter.value === 'SEPA-Abbuchungsauftrag' && docSel.value !== '__sepa__') {
      docSel.value = '__sepa__';
      docSel.dispatchEvent(new Event('change'));
    }

    const isSepaActive = (docSel.value === '__sepa__' || catFilter.value === 'SEPA-Abbuchungsauftrag');
    Array.from(links.children).forEach(ch => {
      if (ch.innerText && ch.innerText.includes('Versicherungsgesellschaft & Creditor-ID')) {
        ch.style.display = isSepaActive ? 'block' : 'none';
      }
    });
    Array.from(rechts.children).forEach(ch => {
      if (ch.innerText && ch.innerText.includes('SEPA-Lastschrift')) {
        ch.style.display = isSepaActive ? 'flex' : 'none';
      }
    });
  }, 200);
  setInterval(function() {
    const links = document.querySelector('.links'), rechts = document.querySelector('.rechts');
    if (!links || !rechts) return;
    const catFilter = links.querySelector('select');
    const docSel = Array.from(links.querySelectorAll('select')).find(s => s.closest('div')?.innerText.includes('Löschen'));
    if (!catFilter || !docSel) return;

    return;
    Array.from(rechts.children).forEach(ch => {
      const isSepaEl = (ch.innerText || '').includes('SEPA-Lastschrift');
      if (isSepa) ch.style.display = isSepaEl ? 'flex' : 'none';
      else if (isSepaEl) ch.style.display = 'none';
    });
  }, 150);
});





