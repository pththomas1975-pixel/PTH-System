window.addEventListener('DOMContentLoaded', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  const vbModal = document.getElementById('vbModal');
  if (vbModal && !document.getElementById('pthNlOptIn')) {
    const lbl = mk('label', 'display:flex; align-items:flex-start; gap:8px; font-size:12px; color:#334155; margin:10px 0 14px 0; text-align:left; cursor:pointer; background:#f8fafc; padding:8px; border-radius:6px; border:1px solid #cbd5e1;');
    const chk = mk('input', 'width:auto; margin-top:2px;'); chk.type = 'checkbox'; chk.id = 'pthNlOptIn';
    lbl.appendChild(chk); lbl.appendChild(document.createTextNode('Ja, ich möchte gelegentlich Infos zu Kfz-Zulassung & Versicherung von PTH erhalten.'));
    const sendBtn = vbModal.querySelector('button.bp');
    if (sendBtn && sendBtn.parentNode) sendBtn.parentNode.insertBefore(lbl, sendBtn);
  }
  window.getPthNlList = () => JSON.parse(localStorage.getItem('pth_nl_list') || '[]');
  window.savePthNlList = (arr) => localStorage.setItem('pth_nl_list', JSON.stringify(arr));
  window.getPthNlGroups = () => JSON.parse(localStorage.getItem('pth_nl_groups') || '["Allgemein","KFZ & Zulassung","Gewerbe & Fuhrpark","Eigenheim & Privat"]');
  window.savePthNlGroups = (g) => localStorage.setItem('pth_nl_groups', JSON.stringify(g));
  window.registerPthNewsletter = function(contactStr, filiale) {
    const opt = document.getElementById('pthNlOptIn'); if (!opt || !opt.checked) return;
    const match = (contactStr || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/); if (!match) return;
    const mail = match.item ? match.item(0).toLowerCase() : String(match).toLowerCase(), datum = new Date().toLocaleDateString('de-AT');
    const list = window.getPthNlList();
    if (!list.some(item => item.mail === mail)) { list.push({ mail: mail, name: '', group: 'KFZ & Zulassung', date: datum }); window.savePthNlList(list); }
    if (window.location.protocol !== 'file:') {
      const body = new URLSearchParams({ 'form-name': 'pth-newsletter', email: mail, datum: datum, filiale: filiale || 'PTH' });
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }).catch(() => {});
    }
    opt.checked = false;
  };
  document.querySelectorAll('.sz-box').forEach(box => {
    if (box.closest('#vbModal') || box.innerText.indexOf('Systemzentrale Login') !== -1 || box.querySelector('#pthNlAdminWrap')) return;
    box.style.maxWidth = '860px'; box.style.width = '95%'; const wrap = mk('div', 'margin:18px 0; padding:18px; background:#f0fdf4; border:2px solid #86efac; border-radius:10px; text-align:left; font-size:14px;');
    wrap.id = 'pthNlAdminWrap';
    wrap.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#166534; margin-bottom:6px;', '📧 PTH Newsletter-, Excel- & Flyer-Zentrale'));
    const unlockBtn = mk('button', 'padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-weight:bold; cursor:pointer; font-size:12px;', '🔓 Marketing-Studio öffnen');
    unlockBtn.type = 'button'; wrap.appendChild(unlockBtn);
    const inner = mk('div', 'display:none; margin-top:10px; border-top:1px solid #bbf7d0; padding-top:10px;');

    const grpRow = mk('div', 'display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;');
    const grpFilter = mk('select', 'flex:1; padding:6px; border:1px solid #94a3b8; border-radius:5px; font-size:12px; font-weight:bold;');
    const grpNewInp = mk('input', 'width:110px; padding:6px; border:1px solid #94a3b8; border-radius:5px; font-size:11px;'); grpNewInp.placeholder = 'Neue Gruppe...';
    const grpAddBtn = mk('button', 'padding:6px 9px; background:#0f2942; color:#fff; border:none; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;', '+ Gruppe'); grpAddBtn.type = 'button';
    grpRow.appendChild(grpFilter); grpRow.appendChild(grpNewInp); grpRow.appendChild(grpAddBtn); inner.appendChild(grpRow);

    const addRow = mk('div', 'display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;');
    const mInp = mk('input', 'flex:1; padding:6px; border:1px solid #94a3b8; border-radius:5px; font-size:12px;'); mInp.type = 'email'; mInp.placeholder = 'E-Mail hinzufügen...';
    const nInp = mk('input', 'width:95px; padding:6px; border:1px solid #94a3b8; border-radius:5px; font-size:12px;'); nInp.placeholder = 'Name (opt.)';
    const mAdd = mk('button', 'padding:6px 10px; background:#16a34a; color:#fff; border:none; border-radius:5px; font-weight:bold; cursor:pointer;', '+'); mAdd.type = 'button';
    addRow.appendChild(mInp); addRow.appendChild(nInp); addRow.appendChild(mAdd); inner.appendChild(addRow);

    const countLbl = mk('div', 'font-size:11px; font-weight:bold; color:#166534; margin-bottom:4px;', '');
    const listBox = mk('div', 'max-height:180px; overflow-y:auto; background:#fff; border:1px solid #cbd5e1; border-radius:5px; padding:5px; margin-bottom:8px; font-size:11px;');
    inner.appendChild(countLbl); inner.appendChild(listBox);

    const xlRow = mk('div', 'display:flex; gap:5px; margin-bottom:10px;');
    const bImp = mk('button', 'flex:1; padding:6px; background:#0284c7; color:#fff; border:none; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;', '📊 Excel / CSV hochladen'); bImp.type = 'button';
    const bExp = mk('button', 'flex:1; padding:6px; background:#475569; color:#fff; border:none; border-radius:5px; font-size:11px; cursor:pointer;', '📥 Liste sichern'); bExp.type = 'button';
    const fXl = mk('input', 'display:none;'); fXl.type = 'file'; fXl.accept = '.xlsx,.xls,.csv,.txt';
    xlRow.appendChild(bImp); xlRow.appendChild(bExp); xlRow.appendChild(fXl); inner.appendChild(xlRow);
    const flyBox = mk('div', 'background:#fffbeb; border:1px solid #fcd34d; border-radius:6px; padding:8px; margin-bottom:10px;');
    flyBox.appendChild(mk('div', 'font-weight:bold; font-size:12px; color:#92400e; margin-bottom:6px;', '🎨 Flyer erstellen oder anhängen'));
    const flyTabs = mk('div', 'display:flex; gap:5px; margin-bottom:6px;');
    const btnFlyMake = mk('button', 'flex:1; padding:5px; background:#d97706; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '✨ Flyer gestalten'); btnFlyMake.type = 'button';
    const btnFlyUp = mk('button', 'flex:1; padding:5px; background:#475569; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '📎 Datei wählen'); btnFlyUp.type = 'button';
    const fFly = mk('input', 'display:none;'); fFly.type = 'file'; fFly.accept = 'image/*,application/pdf';
    flyTabs.appendChild(btnFlyMake); flyTabs.appendChild(btnFlyUp); flyBox.appendChild(flyTabs); flyBox.appendChild(fFly);

    const flyCreator = mk('div', 'display:none; margin-top:6px;');
    const fHead = mk('input', 'width:100%; padding:5px; border:1px solid #cbd5e1; border-radius:4px; margin-bottom:5px; font-size:11px;'); fHead.placeholder = 'Flyer-Überschrift...';
    const fTxt = mk('textarea', 'width:100%; height:50px; padding:5px; border:1px solid #cbd5e1; border-radius:4px; margin-bottom:5px; font-size:11px;'); fTxt.placeholder = 'Flyer-Text...';
    const fGenBtn = mk('button', 'width:100%; padding:6px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🖼 Flyer erzeugen & anhängen'); fGenBtn.type = 'button';
    flyCreator.appendChild(fHead); flyCreator.appendChild(fTxt); flyCreator.appendChild(fGenBtn); flyBox.appendChild(flyCreator);
    const flyStatus = mk('div', 'font-size:11px; color:#166534; font-weight:bold; margin-top:4px;', ''); flyBox.appendChild(flyStatus); inner.appendChild(flyBox);

    const subjInp = mk('input', 'width:100%; padding:7px; border:1px solid #94a3b8; border-radius:5px; margin-bottom:6px; font-size:12px;'); subjInp.placeholder = 'Newsletter-Betreff...';
    const bodyInp = mk('textarea', 'width:100%; height:110px; padding:7px; border:1px solid #94a3b8; border-radius:5px; margin-bottom:8px; font-size:12px;'); bodyInp.placeholder = 'Nachricht an die Gruppe...';
    const sendNlBtn = mk('button', 'width:100%; padding:9px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-weight:bold; cursor:pointer; font-size:13px;', '📨 Newsletter an Gruppe senden'); sendNlBtn.type = 'button';
    inner.appendChild(subjInp); inner.appendChild(bodyInp); inner.appendChild(sendNlBtn); wrap.appendChild(inner);

    let attachedFlyerFile = null;
    function refreshGroups(s) {
      grpFilter.innerHTML = ''; grpFilter.add(new Option('👥 Alle Kontakte', '__ALL__'));
      window.getPthNlGroups().forEach(g => grpFilter.add(new Option('🏷 ' + g, g)));
      if (s) grpFilter.value = s;
    }
    function getFilteredList() {
      const all = window.getPthNlList(), f = grpFilter.value;
      return (!f || f === '__ALL__') ? all : all.filter(x => x.group === f);
    }
    function renderNlList() {
      const fl = getFilteredList(); countLbl.innerText = 'Empfänger (' + fl.length + '):';
      listBox.innerHTML = fl.length ? '' : 'Keine Kontakte.';
      fl.forEach(it => {
        const r = mk('div', 'display:flex; justify-content:space-between; padding:2px 4px; border-bottom:1px solid #f1f5f9;');
        r.appendChild(mk('span', '', (it.name ? it.name + ' · ' : '') + it.mail + ' [' + (it.group||'Allgemein') + ']'));
        const del = mk('button', 'background:#dc2626; color:#fff; border:none; border-radius:3px; padding:1px 5px; cursor:pointer; font-size:10px;', '✕'); del.type = 'button';
        del.onclick = () => { window.savePthNlList(window.getPthNlList().filter(x => x.mail !== it.mail)); renderNlList(); };
        r.appendChild(del); listBox.appendChild(r);
      });
    }
    grpFilter.onchange = renderNlList;
    grpAddBtn.onclick = () => { const ng = grpNewInp.value.trim(); if (!ng) return; const gs = window.getPthNlGroups(); if (!gs.includes(ng)) { gs.push(ng); window.savePthNlGroups(gs); } grpNewInp.value = ''; refreshGroups(ng); renderNlList(); };
    mAdd.onclick = () => { const v = mInp.value.trim().toLowerCase(); if (!v || v.indexOf('@') === -1) return alert('Gültige E-Mail eingeben.'); const tg = (grpFilter.value && grpFilter.value !== '__ALL__') ? grpFilter.value : 'Allgemein'; const arr = window.getPthNlList(); if (!arr.some(x => x.mail === v)) { arr.push({ mail: v, name: nInp.value.trim(), group: tg, date: new Date().toLocaleDateString('de-AT') }); window.savePthNlList(arr); } mInp.value = ''; nInp.value = ''; renderNlList(); };
    bImp.onclick = () => fXl.click();
    fXl.onchange = async () => {
      if (!fXl.files || !fXl.files.length) return;
      const file = fXl.files.item(0), tg = (grpFilter.value && grpFilter.value !== '__ALL__') ? grpFilter.value : 'Allgemein';
      let txt = '';
      if ((file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) && window.XLSX) { const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }); wb.SheetNames.forEach(sn => { txt += '\n' + XLSX.utils.sheet_to_csv(wb.Sheets[sn]); }); }
      else { txt = await new Promise(res => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsText(file); }); }
      const matches = (txt || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
      const arr = window.getPthNlList(); let added = 0;
      matches.forEach(m => { const ml = m.toLowerCase(); if (!arr.some(x => x.mail === ml)) { arr.push({ mail: ml, name: '', group: tg, date: new Date().toLocaleDateString('de-AT') }); added++; } });
      window.savePthNlList(arr); renderNlList(); fXl.value = ''; alert('✅ ' + added + ' Kontakte importiert!');
    };
    bExp.onclick = () => { const rows = ['Email;Name;Gruppe;Datum'].concat(getFilteredList().map(x => x.mail + ';' + (x.name||'') + ';' + (x.group||'Allgemein') + ';' + x.date)); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })); a.download = 'PTH-Kundenliste.csv'; a.click(); };
    btnFlyMake.onclick = () => { flyCreator.style.display = flyCreator.style.display === 'none' ? 'block' : 'none'; };
    btnFlyUp.onclick = () => fFly.click();
    fFly.onchange = () => { if (fFly.files && fFly.files.length) { attachedFlyerFile = fFly.files.item(0); flyStatus.innerText = '✅ Flyer: ' + attachedFlyerFile.name; } };
    fGenBtn.onclick = () => {
      const cv = document.createElement('canvas'); cv.width = 800; cv.height = 500; const ctx = cv.getContext('2d');
      ctx.fillStyle = '#0f2942'; ctx.fillRect(0, 0, 800, 500); ctx.fillStyle = '#d97706'; ctx.fillRect(0, 0, 800, 18); ctx.fillRect(40, 390, 720, 62);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Arial'; ctx.fillText('PTH FINANZ- & VERSICHERUNGSSERVICE', 40, 65);
      ctx.font = 'bold 34px Arial'; ctx.fillText(fHead.value.trim() || 'Aktuelle Kundeninformation', 40, 135);
      ctx.font = '20px Arial'; (fTxt.value.trim() || 'Wir beraten Sie gerne persönlich.').split('\n').slice(0, 5).forEach((ln, i) => ctx.fillText(ln.substring(0, 62), 40, 195 + (i * 32)));
      ctx.font = 'bold 20px Arial'; ctx.fillText('Jetzt Beratung sichern · Tel: +43 2252 508747', 60, 428);
      cv.toBlob(blob => { attachedFlyerFile = new File([blob], 'PTH-Flyer.png', { type: 'image/png' }); const dl = document.createElement('a'); dl.href = URL.createObjectURL(blob); dl.download = 'PTH-Flyer.png'; dl.click(); flyStatus.innerText = '✅ PTH-Flyer.png erstellt!'; });
    };
    sendNlBtn.onclick = async () => {
      const list = getFilteredList(); if (!list.length) return alert('Keine Empfänger in der Gruppe.');
      const bcc = list.map(x => x.mail).join(','), subj = subjInp.value.trim() || 'PTH Info', body = bodyInp.value.trim() + '\n\n--\nAbmeldung jederzeit per Antwort-E-Mail möglich.';
      if (attachedFlyerFile && navigator.canShare && navigator.canShare({ files: Array.of(attachedFlyerFile) })) { try { await navigator.share({ title: subj, text: body + '\n\nBCC:\n' + bcc, files: Array.of(attachedFlyerFile) }); return; } catch (e) {} }
      window.location.href = 'mailto:?bcc=' + encodeURIComponent(bcc) + '&subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
      if (attachedFlyerFile) alert('📧 E-Mail geöffnet! Bitte ziehe den Flyer "' + attachedFlyerFile.name + '" noch als Anhang in die Mail.');
    };
    unlockBtn.onclick = () => {
      if (sessionStorage.getItem('pth_ma_auth') === '1') { inner.style.display = 'block'; unlockBtn.style.display = 'none'; refreshGroups('__ALL__'); renderNlList(); }
      else { const pw = prompt('🔒 Mitarbeiter-Passwort:'); if (pw) { sessionStorage.setItem('pth_ma_auth', '1'); inner.style.display = 'block'; unlockBtn.style.display = 'none'; refreshGroups('__ALL__'); renderNlList(); } }
    };
    const fb = box.querySelector('button');
    if (fb && fb.parentNode === box) box.insertBefore(wrap, fb); else box.appendChild(wrap);
  });
});


window.addEventListener('DOMContentLoaded', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  document.querySelectorAll('.sz-box').forEach(box => {
    if (box.closest('#vbModal') || box.innerText.indexOf('Systemzentrale Login') !== -1 || box.querySelector('#pthArchCfgBox')) return;

    const cfg = mk('div', 'margin:14px 0; padding:14px; background:#eff6ff; border:2px solid #93c5fd; border-radius:10px; text-align:left;');
    cfg.id = 'pthArchCfgBox';
    cfg.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#1e3a8a; margin-bottom:8px;', '🗄️ DSGVO-Dokumentenarchivierung (Nach Kundenunterschrift)'));

    const row = mk('div', 'display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px;');
    const sel = mk('select', 'flex:1; min-width:220px; padding:7px; border:1px solid #94a3b8; border-radius:6px; font-size:12px; font-weight:bold;');
    sel.add(new Option('✋ Manuelle Zustimmung (Nachfrage / Button)', 'manual'));
    sel.add(new Option('⚡ Automatisch nach jeder Unterschrift speichern', 'auto'));
    sel.value = localStorage.getItem('pth_arch_mode') || 'manual';

    const pwInp = mk('input', 'width:180px; padding:7px; border:1px solid #94a3b8; border-radius:6px; font-size:12px;');
    pwInp.type = 'password'; pwInp.placeholder = 'Tresor-Passwort (für Auto)...';
    pwInp.value = sessionStorage.getItem('pth_arch_sess_pw') || '';

    const bSave = mk('button', 'padding:7px 12px; background:#1e3a8a; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '💾 Übernehmen'); bSave.type = 'button';
    const bOpen = mk('button', 'padding:7px 12px; background:#0f172a; color:#38bdf8; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '🔐 Tresor öffnen'); bOpen.type = 'button';

    bSave.onclick = () => {
      if (sel.value === 'auto' && !pwInp.value.trim()) return alert('Bitte für die automatische Verschlüsselung einmalig das Archiv-Master-Passwort eintragen.');
      localStorage.setItem('pth_arch_mode', sel.value);
      if (pwInp.value.trim()) sessionStorage.setItem('pth_arch_sess_pw', pwInp.value.trim());
      alert('✅ Archiv-Einstellung gespeichert: ' + (sel.value === 'auto' ? 'Automatische AES-256 Archivierung aktiv!' : 'Manuelle Zustimmung aktiv!'));
    };
    bOpen.onclick = () => {
      const isOuter = window.location.href.toLowerCase().includes('index%20aktuell') || !window.location.href.toLowerCase().includes('pth-system');
      window.open((window.location.protocol === 'file:' && isOuter) ? 'PTH-System/archiv.html' : 'archiv.html', '_blank');
    };

    row.appendChild(sel); row.appendChild(pwInp); row.appendChild(bSave); row.appendChild(bOpen);
    cfg.appendChild(row);
    const fb = box.querySelector('button');
    if (fb && fb.parentNode === box) box.insertBefore(cfg, fb); else box.appendChild(cfg);
  });
});

window.addEventListener('DOMContentLoaded', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  document.querySelectorAll('.sz-box').forEach(box => {
    if (box.closest('#vbModal') || box.innerText.indexOf('Systemzentrale Login') !== -1 || box.querySelector('#pthDashGrid')) return;

    // 1. Systemzentralen-Fenster auf großzügige 1180px Breite vergrößern
    box.style.setProperty('max-width', '1180px', 'important');
    box.style.setProperty('width', '96%', 'important');
    box.style.setProperty('padding', '24px', 'important');

    // 2. Übersichtliches 2-Spalten-Dashboard anlegen (Links: Website-Daten | Rechts: Tresor, Passwörter & Marketing)
    const grid = mk('div', 'display:grid; grid-template-columns:repeat(auto-fit, minmax(440px, 1fr)); gap:20px; align-items:start; margin-top:12px;');
    grid.id = 'pthDashGrid';
    const colLeft = mk('div', 'background:#f8fafc; padding:14px; border-radius:10px; border:1px solid #cbd5e1;');
    const colRight = mk('div', 'display:flex; flex-direction:column; gap:14px;');

    const archBox = box.querySelector('#pthArchCfgBox');
    const nlBox = box.querySelector('#pthNlAdminWrap');

    // Bestehende Website-Einstellungen nach links sortieren
    Array.from(box.children).forEach(ch => {
      if (ch.tagName === 'H2' || ch.tagName === 'H3' || ch === archBox || ch === nlBox) return;
      colLeft.appendChild(ch);
    });

    // Passwort- & Notfall-Zentrale rechts oben anlegen
    const pwCard = mk('div', 'padding:14px; background:#fff7ed; border:2px solid #fdba74; border-radius:10px; text-align:left;');
    pwCard.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#9a3412; margin-bottom:8px;', '🔑 Passwort- & Notfall-Wiederherstellungs-Zentrale'));
    const pwRow = mk('div', 'display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;');
    const newMaPw = mk('input', 'flex:1; min-width:160px; padding:7px; border:1px solid #94a3b8; border-radius:6px; font-size:12px;'); newMaPw.placeholder = 'Neues Mitarbeiter-Passwort...';
    const bSaveMa = mk('button', 'padding:7px 10px; background:#ea580c; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '💾 Passwort ändern'); bSaveMa.type = 'button';
    bSaveMa.onclick = () => {
      if (!newMaPw.value.trim()) return alert('Bitte neues Passwort eingeben.');
      localStorage.setItem('pth_ma_pw', newMaPw.value.trim());
      newMaPw.value = ''; alert('✅ Mitarbeiter-Passwort wurde aktualisiert!');
    };
    pwRow.appendChild(newMaPw); pwRow.appendChild(bSaveMa); pwCard.appendChild(pwRow);

    const recRow = mk('div', 'display:flex; flex-wrap:wrap; gap:6px; align-items:center; font-size:11px; color:#7c2d12;');
    const recInp = mk('input', 'flex:1; min-width:160px; padding:6px; border:1px solid #cbd5e1; border-radius:5px; font-size:11px;');
    recInp.placeholder = 'Persönlicher Notfall-Code (z.B. Geburtsjahr/PIN)...';
    recInp.value = localStorage.getItem('pth_recovery_pin') || '';
    const bRecSave = mk('button', 'padding:6px 10px; background:#0f2942; color:#fff; border:none; border-radius:5px; font-weight:bold; font-size:11px; cursor:pointer;', '🛡 Notfall-Code sichern'); bRecSave.type = 'button';
    bRecSave.onclick = () => {
      if (!recInp.value.trim()) return alert('Bitte einen eigenen Notfall-Code eintragen.');
      localStorage.setItem('pth_recovery_pin', recInp.value.trim());
      alert('✅ Persönlicher Notfall-Code gespeichert! Damit kannst du das Mitarbeiter-Passwort jederzeit zurücksetzen.');
    };
    recRow.appendChild(recInp); recRow.appendChild(bRecSave); pwCard.appendChild(recRow);

    colRight.appendChild(pwCard);
    if (archBox) { archBox.style.margin = '0'; colRight.appendChild(archBox); }
    if (nlBox) { nlBox.style.margin = '0'; colRight.appendChild(nlBox); }

    grid.appendChild(colLeft); grid.appendChild(colRight);
    box.appendChild(grid);
  });
});

window.addEventListener('DOMContentLoaded', function() {
  document.addEventListener('click', function(e) {
    if (e.target && e.target.innerText && e.target.innerText.indexOf('PDF Mitarbeiter') !== -1) {
      setTimeout(() => {
        const modals = Array.from(document.querySelectorAll('div')).filter(d => d.innerText.indexOf('Mitarbeiter-Passwort') !== -1 && d.querySelector('input[type="password"]'));
        modals.forEach(m => {
          if (m.querySelector('#pthForgotLink')) return;
          const lnk = document.createElement('div'); lnk.id = 'pthForgotLink';
          lnk.innerText = '❓ Passwort vergessen? Mit Notfall-Code zurücksetzen';
          lnk.style.cssText = 'margin-top:10px; font-size:11px; color:#0284c7; text-decoration:underline; cursor:pointer; text-align:center;';
          lnk.onclick = () => {
            const savedPin = localStorage.getItem('pth_recovery_pin') || 'PTH-NOTFALL-2026';
            const inp = prompt('Bitte deinen persönlichen Notfall-Code eingeben:');
            if (inp === savedPin) {
              const np = prompt('Code korrekt! Neues Mitarbeiter-Passwort vergeben:');
              if (np && np.trim()) { localStorage.setItem('pth_ma_pw', np.trim()); alert('✅ Neues Mitarbeiter-Passwort gespeichert! Bitte jetzt damit einloggen.'); }
            } else if (inp !== null) { alert('❌ Falscher Notfall-Code!'); }
          };
          const card = m.querySelector('div');
          if (card) card.appendChild(lnk);
        });
      }, 100);
    }
  });
});

window.addEventListener('DOMContentLoaded', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  document.querySelectorAll('.sz-box').forEach(box => {
    const colRight = box.querySelector('#pthDashGrid > div:last-child');
    if (!colRight || colRight.querySelector('#pthFullBackupCard')) return;

    const bkCard = mk('div', 'padding:14px; background:#f1f5f9; border:2px solid #64748b; border-radius:10px; text-align:left;');
    bkCard.id = 'pthFullBackupCard';
    bkCard.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#0f172a; margin-bottom:6px;', '💾 Gesamtsicherung & Wiederherstellung (USB-Stick / PC-Umzug)'));
    bkCard.appendChild(mk('div', 'font-size:11px; color:#475569; margin-bottom:8px;', 'Sichert alle Formulare, Vorlagen, SEPA-Versicherer, Newsletter-Listen, Einstellungen & den verschlüsselten Tresor in einer Datei.'));

    const row = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:8px;');
    const bExpAll = mk('button', 'padding:8px; background:#0f2942; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '📥 Komplett-Backup auf Stick'); bExpAll.type = 'button';
    const bImpAll = mk('button', 'padding:8px; background:#0284c7; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '📤 Backup wiederherstellen'); bImpAll.type = 'button';
    const fImpAll = mk('input', 'display:none;'); fImpAll.type = 'file'; fImpAll.accept = '.pthbackup,.json';

    const readDb = (dbName, storeName) => new Promise(res => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = e => e.target.result.createObjectStore(storeName, { keyPath: storeName === 'f' ? 'name' : 'id' });
      req.onsuccess = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(storeName)) return res([]);
        const r = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
        r.onsuccess = () => res(r.result || []); r.onerror = () => res([]);
      };
      req.onerror = () => res([]);
    });

    bExpAll.onclick = async () => {
      const lsData = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); lsData[k] = localStorage.getItem(k); }
      const forms = await readDb('PthFormsDB', 'f');
      const vault = await readDb('PthEncryptedArchiveDB', 'vault');
      const fullPack = { version: 'PTH-2026', date: new Date().toISOString(), localStorage: lsData, forms: forms, vault: vault };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(fullPack)], { type: 'application/json' }));
      a.download = 'PTH-Komplett-Sicherung_' + new Date().toISOString().slice(0,10) + '.pthbackup';
      a.click();
      alert('✅ Komplett-Sicherung erstellt! Bitte die Datei auf deinem USB-Stick speichern.');
    };

    bImpAll.onclick = () => fImpAll.click();
    fImpAll.onchange = async () => {
      if (!fImpAll.files || !fImpAll.files.length) return;
      if (!confirm('Alle Daten aus dieser Sicherungsdatei jetzt wiederherstellen?')) return;
      try {
        const data = JSON.parse(await fImpAll.files.item(0).text());
        if (data.localStorage) Object.keys(data.localStorage).forEach(k => localStorage.setItem(k, data.localStorage[k]));
        const writeDb = (dbName, storeName, items) => new Promise(res => {
          if (!items || !items.length) return res();
          const req = indexedDB.open(dbName, 1);
          req.onupgradeneeded = e => e.target.result.createObjectStore(storeName, { keyPath: storeName === 'f' ? 'name' : 'id' });
          req.onsuccess = e => {
            const tx = e.target.result.transaction(storeName, 'readwrite');
            items.forEach(it => tx.objectStore(storeName).put(it));
            tx.oncomplete = () => res();
          };
        });
        await writeDb('PthFormsDB', 'f', data.forms);
        await writeDb('PthEncryptedArchiveDB', 'vault', data.vault);
        alert('✅ Komplett-Sicherung erfolgreich wiederhergestellt! Die Seite wird jetzt neu geladen.');
        location.reload();
      } catch (err) { alert('❌ Fehler beim Laden der Sicherungsdatei.'); }
    };

    row.appendChild(bExpAll); row.appendChild(bImpAll); row.appendChild(fImpAll);
    bkCard.appendChild(row); colRight.appendChild(bkCard);
  });
});

window.addEventListener('DOMContentLoaded', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };
  document.querySelectorAll('.sz-box').forEach(box => {
    const colRight = box.querySelector('#pthDashGrid > div:last-child');
    if (!colRight || colRight.querySelector('#pthFullBackupCard')) return;

    const bkCard = mk('div', 'padding:14px; background:#f1f5f9; border:2px solid #64748b; border-radius:10px; text-align:left;');
    bkCard.id = 'pthFullBackupCard';
    bkCard.appendChild(mk('div', 'font-weight:bold; font-size:13px; color:#0f172a; margin-bottom:6px;', '💾 Gesamtsicherung & Wiederherstellung (USB-Stick / PC-Umzug)'));
    bkCard.appendChild(mk('div', 'font-size:11px; color:#475569; margin-bottom:8px;', 'Sichert alle Formulare, Vorlagen, SEPA-Versicherer, Newsletter-Listen, Einstellungen & den verschlüsselten Tresor in einer Datei.'));

    const row = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:8px;');
    const bExpAll = mk('button', 'padding:8px; background:#0f2942; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '📥 Komplett-Backup auf Stick'); bExpAll.type = 'button';
    const bImpAll = mk('button', 'padding:8px; background:#0284c7; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;', '📤 Backup wiederherstellen'); bImpAll.type = 'button';
    const fImpAll = mk('input', 'display:none;'); fImpAll.type = 'file'; fImpAll.accept = '.pthbackup,.json';

    const readDb = (dbName, storeName) => new Promise(res => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = e => e.target.result.createObjectStore(storeName, { keyPath: storeName === 'f' ? 'name' : 'id' });
      req.onsuccess = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(storeName)) return res([]);
        const r = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
        r.onsuccess = () => res(r.result || []); r.onerror = () => res([]);
      };
      req.onerror = () => res([]);
    });

    bExpAll.onclick = async () => {
      const lsData = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); lsData[k] = localStorage.getItem(k); }
      const forms = await readDb('PthFormsDB', 'f');
      const vault = await readDb('PthEncryptedArchiveDB', 'vault');
      const fullPack = { version: 'PTH-2026', date: new Date().toISOString(), localStorage: lsData, forms: forms, vault: vault };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(fullPack)], { type: 'application/json' }));
      a.download = 'PTH-Komplett-Sicherung_' + new Date().toISOString().slice(0,10) + '.pthbackup';
      a.click();
      alert('✅ Komplett-Sicherung erstellt! Bitte die Datei auf deinem USB-Stick speichern.');
    };

    bImpAll.onclick = () => fImpAll.click();
    fImpAll.onchange = async () => {
      if (!fImpAll.files || !fImpAll.files.length) return;
      if (!confirm('Alle Daten aus dieser Sicherungsdatei jetzt wiederherstellen?')) return;
      try {
        const data = JSON.parse(await fImpAll.files.item(0).text());
        if (data.localStorage) Object.keys(data.localStorage).forEach(k => localStorage.setItem(k, data.localStorage[k]));
        const writeDb = (dbName, storeName, items) => new Promise(res => {
          if (!items || !items.length) return res();
          const req = indexedDB.open(dbName, 1);
          req.onupgradeneeded = e => e.target.result.createObjectStore(storeName, { keyPath: storeName === 'f' ? 'name' : 'id' });
          req.onsuccess = e => {
            const tx = e.target.result.transaction(storeName, 'readwrite');
            items.forEach(it => tx.objectStore(storeName).put(it));
            tx.oncomplete = () => res();
          };
        });
        await writeDb('PthFormsDB', 'f', data.forms);
        await writeDb('PthEncryptedArchiveDB', 'vault', data.vault);
        alert('✅ Komplett-Sicherung erfolgreich wiederhergestellt! Die Seite wird jetzt neu geladen.');
        location.reload();
      } catch (err) { alert('❌ Fehler beim Laden der Sicherungsdatei.'); }
    };

    row.appendChild(bExpAll); row.appendChild(bImpAll); row.appendChild(fImpAll);
    bkCard.appendChild(row); colRight.appendChild(bkCard);
  });
});

window.addEventListener('DOMContentLoaded', function() {
  const bkCard = document.getElementById('pthFullBackupCard');
  if (!bkCard || document.getElementById('pthStickExportBtn')) return;

  const btn = document.createElement('button');
  btn.id = 'pthStickExportBtn'; btn.type = 'button';
  btn.innerText = '💾 Stick-Stand aktualisieren (für Laptop-Wechsel speichern)';
  btn.style.cssText = 'width:100%; margin-top:8px; padding:9px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;';

  const readDb = (dbName, storeName) => new Promise(res => {
    const req = indexedDB.open(dbName, 1);
    req.onupgradeneeded = e => e.target.result.createObjectStore(storeName, { keyPath: storeName === 'f' ? 'name' : 'id' });
    req.onsuccess = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(storeName)) return res([]);
      const r = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
      r.onsuccess = () => res(r.result || []); r.onerror = () => res([]);
    };
    req.onerror = () => res([]);
  });

  btn.onclick = async () => {
    const lsData = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== 'pth_loaded_stick_stamp') lsData[k] = localStorage.getItem(k);
    }
    const forms = await readDb('PthFormsDB', 'f');
    const vault = await readDb('PthEncryptedArchiveDB', 'vault');
    const stamp = 'ST_' + Date.now();
    localStorage.setItem('pth_loaded_stick_stamp', stamp);

    const bundle = { stamp: stamp, localStorage: lsData, forms: forms, vault: vault };
    const jsText = 'window.PTH_STICK_BUNDLE = ' + JSON.stringify(bundle) + ';';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([jsText], { type: 'application/javascript;charset=utf-8;' }));
    a.download = 'pth_stick_daten.js';
    a.click();
    alert('✅ Datei "pth_stick_daten.js" erstellt!\n\nBitte speichere sie im Ordner "PTH-System" auf deinem USB-Stick (und überschreibe die alte Datei) – dann sind alle Daten am Laptop sofort automatisch da!');
  };

  bkCard.appendChild(btn);
});

window.addEventListener('load', function() {
  setInterval(function() {
    const modals = Array.from(document.querySelectorAll('div')).filter(d => (d.innerText || '').includes('Newsletter') && d.querySelector('textarea'));
    const host = modals.at(-1);
    if (!host || host.querySelector('#pthNlCrmBar')) return;

    const bar = document.createElement('div');
    bar.id = 'pthNlCrmBar';
    bar.style.cssText = 'background:#f0f9ff;border:1.5px solid #0284c7;border-radius:8px;padding:8px 10px;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
    bar.innerHTML = '<span style="font-weight:bold;font-size:12px;color:#0f2942;">👥 Kontakte übernehmen (nur Opt-in ✅):</span>' +
      '<select id="pthNlTopicSel" style="padding:5px;border:1px solid #94a3b8;border-radius:5px;font-size:12px;"><option value="__ALL__">Alle Sparten (mit Opt-in)</option><option value="KFZ">KFZ & Zulassung</option><option value="SEPA">SEPA / Bestand</option><option value="Bestätigung">Versicherungsbestätigung</option></select>' +
      '<button type="button" id="pthNlImportBtn" style="padding:6px 10px;background:#16a34a;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;">➕ In Empfängerliste einfügen</button>';

    const ta = host.querySelector('textarea');
    ta.parentElement.insertBefore(bar, ta);

    bar.querySelector('#pthNlImportBtn').onclick = () => {
      const filter = bar.querySelector('#pthNlTopicSel').value;
      const list = JSON.parse(localStorage.getItem('pth_crm_contacts') || '[]').filter(c => c.nl && c.mail);
      const matched = filter === '__ALL__' ? list : list.filter(c => (c.topic || '').toLowerCase().includes(filter.toLowerCase()));
      if (!matched.length) return alert('Keine Kontakte mit Newsletter-Einwilligung in dieser Sparte gefunden.');
      const existing = (ta.value || '').split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);
      const merged = Array.from(new Set([...existing, ...matched.map(c => c.mail)]));
      ta.value = merged.join(', ');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      alert('✅ ' + matched.length + ' freigegebene Empfänger-Adresse(n) übernommen!');
    };
  }, 500);
});

window.addEventListener('load', function() {
  setInterval(function() {
    const host = document.getElementById('pthNlCrmBar')?.parentElement;
    if (!host || host.querySelector('#pthExcelSerialBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'pthExcelSerialBtn'; btn.type = 'button';
    btn.style.cssText = 'padding:6px 11px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;margin-left:6px;';
    btn.innerText = '📊 Excel-Import & Serienbriefe (Kopf-/Fußzeile)';
    host.querySelector('#pthNlCrmBar').appendChild(btn);
    btn.onclick = () => window.openPthSerialModal(host);
  }, 500);
});

window.openPthSerialModal = function(host) {
  let m = document.getElementById('pthSerialModal'); if (m) m.remove();
  m = document.createElement('div'); m.id = 'pthSerialModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.8);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
  const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
  const f2 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
  m.innerHTML = `<div style="background:#fff;border-radius:12px;max-width:880px;width:100%;max-height:90vh;overflow:auto;padding:20px;">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
      <h3 style="margin:0;color:#0f2942;">📊 Excel-Kundenimport & Serienbrief- / Mail-Generator</h3>
      <button type="button" onclick="document.getElementById('pthSerialModal').remove()" style="padding:6px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>
    </div>
    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin-bottom:10px;">
      <label style="font-weight:bold;font-size:12px;color:#0f2942;">1. Excel- oder CSV-Liste wählen (Anrede, Vorname, Nachname, Email, Strasse, PLZ, Ort, Sparte):</label><br>
      <input type="file" id="pthXlsxInp" accept=".xlsx,.xls,.csv" style="margin-top:6px;"><div id="pthXlsxInfo" style="font-size:12px;color:#16a34a;font-weight:bold;margin-top:4px;"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
      <div><label style="font-size:11.5px;font-weight:bold;color:#334155;">2. Kopfzeile (Briefkopf oben):</label><textarea id="pthSbHead" rows="2" style="width:100%;padding:6px;border:1px solid #94a3b8;border-radius:5px;font-size:12px;">${f1}\n${f2}</textarea></div>
      <div><label style="font-size:11.5px;font-weight:bold;color:#334155;">3. Fußzeile (Briefende unten):</label><textarea id="pthSbFoot" rows="2" style="width:100%;padding:6px;border:1px solid #94a3b8;border-radius:5px;font-size:12px;">${f1} · ${f2}</textarea></div>
    </div>
    <div style="margin-bottom:10px;">
      <label style="font-size:11.5px;font-weight:bold;color:#334155;">4. Betreff & Text (Platzhalter: {Anrede}, {Vorname}, {Nachname}, {Ort}, {Sparte}):</label>
      <input type="text" id="pthSbSubj" placeholder="Betreff eingeben..." style="width:100%;padding:6px;border:1px solid #94a3b8;border-radius:5px;margin:4px 0;font-weight:bold;">
      <textarea id="pthSbBody" rows="5" style="width:100%;padding:6px;border:1px solid #94a3b8;border-radius:5px;font-size:13px;">Sehr geehrte(r) {Anrede} {Nachname},\n\nwir möchten Sie heute über aktuelle Neuerungen informieren...\n\nMit freundlichen Grüßen\nIhr PTH-Team</textarea>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" id="bSbToMail" style="padding:8px 14px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">✉️ E-Mails in Newsletter-Verteiler übernehmen</button>
      <button type="button" id="bSbPrint" style="padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">🖨️ Serienbriefe als A4-PDF erzeugen</button>
    </div></div>`;
  document.body.appendChild(m);
  window.bindPthSerialEvents(m, host);
};

window.bindPthSerialEvents = function(m, host) {
  let rows = [];
  m.querySelector('#pthXlsxInp').onchange = function(ev) {
    const file = ev.target.files; if (!file) return;
    const r = new FileReader();
    r.onload = function(e) {
      if (typeof XLSX === 'undefined') return alert('Excel-Bibliothek wird noch geladen – bitte kurz warten.');
      const wb = XLSX.read(e.target.result, { type: 'array' });
      rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames]);
      m.querySelector('#pthXlsxInfo').innerText = '✅ ' + rows.length + ' Kundendatensätze aus Excel geladen!';
    };
    r.readAsArrayBuffer(file);
  };
  m.querySelector('#bSbToMail').onclick = () => {
    if (!rows.length) return alert('Bitte zuerst eine Excel-Datei auswählen.');
    const mails = rows.map(r => r.Email || r.email || r['E-Mail'] || r.Mail || '').map(x => String(x).trim()).filter(Boolean);
    const ta = host.querySelector('textarea');
    if (ta) { ta.value = Array.from(new Set(mails)).join(', '); ta.dispatchEvent(new Event('input', { bubbles: true })); }
    alert('✅ ' + mails.length + ' E-Mail-Adressen in den Newsletter-Verteiler übernommen!');
    m.remove();
  };
  m.querySelector('#bSbPrint').onclick = () => window.printPthSerialLetters(m, rows);
};

window.printPthSerialLetters = function(m, rows) {
  if (!rows.length) return alert('Bitte zuerst eine Excel-Datei auswählen.');
  const head = m.querySelector('#pthSbHead').value.replace(/\n/g,'<br>');
  const foot = m.querySelector('#pthSbFoot').value.replace(/\n/g,'<br>');
  const subj = m.querySelector('#pthSbSubj').value;
  const tpl = m.querySelector('#pthSbBody').value;
  const fill = (txt, r) => txt.replace(/\{(\w+)\}/g, (_, k) => r[k] || r[k.toLowerCase()] || '');
  const pages = rows.map(r => {
    const addr = [r.Anrede||'', (r.Vorname||'')+' '+(r.Nachname||''), r.Strasse||r['Straße']||'', (r.PLZ||'')+' '+(r.Ort||'')].filter(x=>x.trim()).join('<br>');
    return `<div style="page-break-after:always;min-height:265mm;display:flex;flex-direction:column;justify-content:space-between;padding:15mm 20mm;box-sizing:border-box;">
      <div><div style="border-bottom:2px solid #0f2942;padding-bottom:8px;margin-bottom:25px;font-size:12px;color:#0f2942;font-weight:bold;">${head}</div>
      <div style="margin:20px 0 35px;font-size:13px;line-height:1.4;">${addr}</div>
      <div style="text-align:right;font-size:12px;margin-bottom:15px;">Datum: ${new Date().toLocaleDateString('de-AT')}</div>
      <h3 style="font-size:15px;margin-bottom:14px;">${fill(subj, r)}</h3>
      <div style="font-size:13px;line-height:1.6;">${fill(tpl, r).replace(/\n/g,'<br>')}</div></div>
      <div style="border-top:1px solid #94a3b8;padding-top:6px;font-size:10.5px;color:#475569;text-align:center;">${foot}</div>
    </div>`;
  }).join('');
  const w = window.open('', '_blank');
  if (w) { w.document.open(); w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Serienbriefe</title><style>body{font-family:Arial,sans-serif;margin:0;} @media print{.no-print{display:none;}}</style></head><body><div class="no-print" style="background:#0f2942;color:#fff;padding:10px;text-align:center;"><button onclick="window.print()" style="padding:8px 16px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">🖨️ Alle ${rows.length} Serienbriefe drucken / als PDF speichern</button></div>${pages}</body></html>`); w.document.close(); }
};
