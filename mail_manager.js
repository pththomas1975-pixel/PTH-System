window.addEventListener('DOMContentLoaded', function() {
  const links = document.querySelector('.links');
  if (!links) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  const det2 = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Firmendaten'));
  if (!det2) return;

  // Vorhandenes E-Mail-Select / Input im Abschnitt 2 finden
  const mailSel = det2.querySelector('select#mailSel, select[id*="mail"]') || Array.from(det2.querySelectorAll('select')).find(s => s.id !== 'pthStandortMode');
  const mailInp = document.getElementById('f5');
  if (!mailSel && !mailInp) return;

  const DEFAULT_MAILS = [
    'office@fpth-finanz.at',
    'thomas@petrik.co.at',
    'zwoelfaxing@fpth-finanz.at',
    'traiskirchen@zulassung-pth.at',
    'zwoelfaxing@zulassung-pth.at'
  ];

  function getMails() {
    const raw = localStorage.getItem('pth_custom_mails');
    if (raw) { try { const arr = JSON.parse(raw); if (Array.isArray(arr) && arr.length) return arr; } catch(e) {} }
    if (mailSel && mailSel.options.length > 0) {
      const init = Array.from(mailSel.options).map(o => o.value || o.text).filter(v => v && v.includes('@'));
      if (init.length) return init;
    }
    return DEFAULT_MAILS;
  }

  function saveMails(arr) {
    localStorage.setItem('pth_custom_mails', JSON.stringify(arr));
  }

  // Steuerungsleiste (+ Neu, ✏️ Ändern, 🗑 Löschen) direkt unter der E-Mail-Auswahl einbauen
  if (!document.getElementById('pthMailCrudBar')) {
    const bar = mk('div', 'display:flex; gap:4px; margin:5px 0 8px 0;');
    bar.id = 'pthMailCrudBar';
    const bAdd = mk('button', 'flex:1; padding:5px; background:#0f2942; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '+ E-Mail'); bAdd.type = 'button';
    const bEdit = mk('button', 'flex:1; padding:5px; background:#0284c7; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '✏️ Ändern'); bEdit.type = 'button';
    const bDel = mk('button', 'padding:5px 9px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🗑'); bDel.type = 'button';
    bar.appendChild(bAdd); bar.appendChild(bEdit); bar.appendChild(bDel);

    const anchor = mailSel || mailInp;
    anchor.parentNode.insertBefore(bar, anchor.nextSibling);

    function rebuildMailList(selectVal) {
      const list = getMails();
      if (mailSel) {
        mailSel.innerHTML = '';
        list.forEach(m => mailSel.add(new Option(m, m)));
        if (selectVal && list.includes(selectVal)) mailSel.value = selectVal;
        else if (localStorage.getItem('pth_active_mail') && list.includes(localStorage.getItem('pth_active_mail'))) mailSel.value = localStorage.getItem('pth_active_mail');
        if (mailInp && mailSel.value) { mailInp.value = mailSel.value; localStorage.setItem('pth_active_mail', mailSel.value); }
      }
    }

    if (mailSel) {
      mailSel.addEventListener('change', () => {
        if (mailInp) mailInp.value = mailSel.value;
        localStorage.setItem('pth_active_mail', mailSel.value);
      });
    }
    if (mailInp) {
      mailInp.addEventListener('keyup', () => localStorage.setItem('pth_active_mail', mailInp.value.trim()));
    }

    bAdd.onclick = () => {
      const nm = prompt('Neue Empfänger-E-Mail-Adresse eingeben:');
      if (!nm || !nm.trim() || !nm.includes('@')) { if (nm !== null) alert('Bitte eine gültige E-Mail-Adresse mit @ eingeben.'); return; }
      const clean = nm.trim();
      const arr = getMails();
      if (!arr.includes(clean)) arr.push(clean);
      saveMails(arr);
      rebuildMailList(clean);
      alert('✅ E-Mail-Adresse "' + clean + '" hinzugefügt!');
    };

    bEdit.onclick = () => {
      const cur = mailSel ? mailSel.value : (mailInp ? mailInp.value.trim() : '');
      if (!cur) return alert('Bitte zuerst eine E-Mail-Adresse auswählen.');
      const edited = prompt('E-Mail-Adresse bearbeiten:', cur);
      if (!edited || !edited.trim() || !edited.includes('@')) { if (edited !== null) alert('Bitte eine gültige E-Mail-Adresse eingeben.'); return; }
      const clean = edited.trim();
      const arr = getMails();
      const idx = arr.indexOf(cur);
      if (idx >= 0) arr[idx] = clean; else arr.push(clean);
      saveMails(arr);
      rebuildMailList(clean);
      alert('✅ E-Mail-Adresse auf "' + clean + '" geändert!');
    };

    bDel.onclick = () => {
      const cur = mailSel ? mailSel.value : (mailInp ? mailInp.value.trim() : '');
      if (!cur) return;
      const arr = getMails();
      if (arr.length <= 1) return alert('Mindestens eine Empfänger-E-Mail-Adresse muss erhalten bleiben.');
      if (!confirm('Empfänger-E-Mail "' + cur + '" wirklich löschen?')) return;
      const next = arr.filter(x => x !== cur);
      saveMails(next);
      rebuildMailList(next[0]);
    };

    rebuildMailList();
  }
});
