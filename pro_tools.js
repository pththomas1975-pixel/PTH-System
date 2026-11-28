window.addEventListener('load', function() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  // 1. Zentrale Standort-Auswahl & Eingabefelder für 2. Standort einbauen
  const det2 = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Empfänger-E-Mail'));
  if (det2 && !document.getElementById('pthStandortMode')) {
    const modeBox = mk('div', 'background:#eff6ff; border:1px solid #93c5fd; border-radius:6px; padding:8px; margin-bottom:10px;');
    modeBox.appendChild(mk('div', 'font-weight:bold; font-size:11px; color:#1e3a8a; margin-bottom:4px;', '🏢 Aktiver Standort für alle Dokumente:'));
    const mSel = mk('select', 'margin:0; font-weight:bold; font-size:12px; color:#0f2942;');
    mSel.id = 'pthStandortMode';
    mSel.add(new Option('📍 Nur Standort 1 (Hauptfiliale)', 's1'));
    mSel.add(new Option('📍 Nur Standort 2 (2. Filiale)', 's2'));
    mSel.add(new Option('🏢 Beide Standorte im Briefkopf', 'both'));
    mSel.value = localStorage.getItem('pth_st_mode') || 's1';
    mSel.onchange = () => localStorage.setItem('pth_st_mode', mSel.value);
    modeBox.appendChild(mSel);
    det2.insertBefore(modeBox, det2.children.item(1));

    const box2 = mk('div', 'margin-top:10px; padding-top:8px; border-top:1px dashed #cbd5e1;');
    box2.appendChild(mk('div', 'font-weight:bold; font-size:11px; color:#1e3a8a; margin-bottom:4px;', '📍 Daten für 2. Standort:'));
    const mkInp = (id, ph) => {
      const i = mk('input', ''); i.id = id; i.type = 'text'; i.placeholder = ph;
      i.value = localStorage.getItem('pth_' + id) || '';
      i.onkeyup = () => localStorage.setItem('pth_' + id, i.value);
      return i;
    };
    box2.appendChild(mkInp('f2_b', 'Straße & Hausnummer (2. Standort)'));
    box2.appendChild(mkInp('f3_b', 'PLZ & Ort (2. Standort)'));
    box2.appendChild(mkInp('f4_b', 'Telefon (2. Standort)'));
    box2.appendChild(mkInp('f5_b', 'E-Mail (2. Standort)'));
    det2.appendChild(box2);
  }

  // 2. Weißer Radierer für fremde Logos / Bereiche auf hochgeladenen PDFs
  setInterval(function() {
    const pdfToolGrids = Array.from(links.querySelectorAll('div')).filter(d => d.innerText.indexOf('+ Textfeld') !== -1 && d.innerText.indexOf('+ Firmendaten') !== -1);
    pdfToolGrids.forEach(gr => {
      if (gr.querySelector('#pthEraserBtn')) return;
      const bErase = mk('button', 'grid-column:span 2; padding:7px; background:#f1f5f9; color:#0f2942; border:1.5px dashed #64748b; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '⬜ Fremdes Logo / Bereich löschen (Weiß abdecken)');
      bErase.id = 'pthEraserBtn'; bErase.type = 'button';
      bErase.onclick = () => {
        const pageBox = Array.from(rechts.querySelectorAll('div')).find(el => el.style.width === '210mm' && el.offsetParent !== null);
        if (!pageBox) return alert('Bitte zuerst ein Dokument hochladen.');
        const mask = mk('div', 'position:absolute; left:10%; top:8%; width:160px; height:55px; background:#ffffff; border:1.5px dashed #ef4444; z-index:9; cursor:move; resize:both; overflow:hidden; display:flex; align-items:center; justify-content:center; font-size:10px; color:#94a3b8;');
        mask.className = 'pth-eraser-box';
        mask.innerText = '⬜ Abdeckung (ziehen & Ecke skalieren)';
        mask.onmousedown = e => {
          if (e.offsetX > mask.clientWidth - 16 && e.offsetY > mask.clientHeight - 16) return;
          e.preventDefault(); const sx = e.clientX, sy = e.clientY, ox = mask.offsetLeft, oy = mask.offsetTop;
          document.onmousemove = ev => { mask.style.left = (ox + ev.clientX - sx) + 'px'; mask.style.top = (oy + ev.clientY - sy) + 'px'; };
          document.onmouseup = () => { document.onmousemove = null; document.onmouseup = null; };
        };
        mask.ondblclick = () => { if (confirm('Diese weiße Abdeckung wieder entfernen?')) mask.remove(); };
        pageBox.appendChild(mask);
      };
      gr.appendChild(bErase);
    });

    const isEdit = links.innerText.indexOf('Bearbeitung beenden') !== -1;
    document.querySelectorAll('.pth-eraser-box').forEach(m => {
      m.style.border = isEdit ? '1.5px dashed #ef4444' : 'none';
      m.style.color = isEdit ? '#94a3b8' : 'transparent';
    });
  }, 500);
});
