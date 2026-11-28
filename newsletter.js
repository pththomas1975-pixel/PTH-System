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

