window.addEventListener('load', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  // 1. Zweiten Firmenstandort links unter "Firmendaten & Empfänger-E-Mail" ergänzen
  const det2 = Array.from(document.querySelectorAll('.links details')).find(d => d.innerText.includes('Empfänger-E-Mail'));
  if (det2 && !document.getElementById('f2_b')) {
    const box2 = mk('div', 'margin-top:10px; padding-top:8px; border-top:1px dashed #cbd5e1;');
    box2.appendChild(mk('div', 'font-weight:bold; font-size:11px; color:#1e3a8a; margin-bottom:4px;', '📍 2. Standort (z.B. Filiale Zwölfaxing):'));
    const mkInp = (id, ph) => {
      const i = mk('input', ''); i.id = id; i.type = 'text'; i.placeholder = ph;
      i.value = localStorage.getItem('pth_' + id) || '';
      i.onkeyup = () => { localStorage.setItem('pth_' + id, i.value); if (window.syncPthStandort2) window.syncPthStandort2(); };
      return i;
    };
    box2.appendChild(mkInp('f2_b', 'Straße & Hausnummer (2. Standort)'));
    box2.appendChild(mkInp('f3_b', 'PLZ & Ort (2. Standort)'));
    box2.appendChild(mkInp('f4_b', 'Telefon (2. Standort)'));
    box2.appendChild(mkInp('f5_b', 'E-Mail (2. Standort)'));
    det2.appendChild(box2);
  }

  // 2. Standard-Formular (Wechselkennzeichen) live um 2. Standort im Briefkopf & Fußzeile erweitern
  window.syncPthStandort2 = function() {
    const v = id => (document.getElementById(id) ? document.getElementById(id).value.trim() : '');
    const s2 = [v('f2_b'), v('f3_b'), v('f4_b') ? 'Tel: ' + v('f4_b') : '', v('f5_b')].filter(Boolean).join(' · ');
    const stdHead = document.querySelector('.blatt .kopf-mitte');
    if (stdHead) {
      let extra = document.getElementById('stdHeadS2');
      if (!extra) { extra = mk('span', 'font-size:10px; color:#334155; display:block; margin-top:2px;'); extra.id = 'stdHeadS2'; stdHead.appendChild(extra); }
      extra.innerText = s2 ? ('Standort 2: ' + s2) : '';
    }
    const stdFoot = document.querySelector('.blatt .fusszeile');
    if (stdFoot && s2 && stdFoot.innerText.indexOf(v('f2_b')) === -1) {
      stdFoot.innerText = stdFoot.innerText + ' | Standort 2: ' + s2;
    }
  };
  setTimeout(window.syncPthStandort2, 300);
});

window.addEventListener('load', function() {
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  // Beobachte das linke Panel und ergänze automatisch Radierer- & Versetzen-Werkzeuge
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;

  setInterval(function() {
    // A. Bei fremden PDFs: Button "⬜ Bereich löschen (Radierer)" in die Werkzeug-Box einfügen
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
          e.preventDefault();
          const r = pageBox.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = mask.offsetLeft, oy = mask.offsetTop;
          document.onmousemove = ev => { mask.style.left = (ox + ev.clientX - sx) + 'px'; mask.style.top = (oy + ev.clientY - sy) + 'px'; };
          document.onmouseup = () => { document.onmousemove = null; document.onmouseup = null; };
        };
        mask.ondblclick = () => { if (confirm('Diese weiße Abdeckung wieder entfernen?')) mask.remove(); };
        pageBox.appendChild(mask);
      };
      gr.appendChild(bErase);
    });

    // B. Sobald "Bearbeitung beenden (Ausfüll-Modus)" geklickt wird, Rahmen der Radierer unsichtbar machen (rein weiß!)
    const isEdit = links.innerText.indexOf('Bearbeitung beenden') !== -1;
    document.querySelectorAll('.pth-eraser-box').forEach(m => {
      m.style.border = isEdit ? '1.5px dashed #ef4444' : 'none';
      m.style.color = isEdit ? '#94a3b8' : 'transparent';
    });

    // C. In eigenen PTH-Formularen: Zweiten Standort automatisch mit in den Briefkopf & Fußzeile schreiben
    const v = id => (document.getElementById(id) ? document.getElementById(id).value.trim() : '');
    const s2 = [v('f2_b'), v('f3_b'), v('f4_b') ? 'Tel: ' + v('f4_b') : '', v('f5_b')].filter(Boolean).join(' · ');
    if (s2) {
      const natSheets = Array.from(rechts.querySelectorAll('div')).filter(el => el.style.minHeight === '297mm');
      natSheets.forEach(sh => {
        const spans = sh.querySelectorAll('span');
        if (spans.length >= 2 && !sh.querySelector('.pth-nat-s2')) {
          const sp2 = mk('span', 'font-size:10px; color:#334155; display:block; margin-top:2px;', 'Filiale 2: ' + s2);
          sp2.className = 'pth-nat-s2';
          spans.item(1).parentNode.appendChild(sp2);
        }
      });
    }
  }, 600);
});
