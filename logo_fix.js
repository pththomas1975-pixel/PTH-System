window.addEventListener('DOMContentLoaded', function() {
  const links = document.querySelector('.links'), rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  // 1. LOGOS: Hochladen, Größenregler (px) & Löschen für ALLE Formulare (Standard, SEPA, Eigene)
  const logoDet = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Logos'));
  if (logoDet) {
    logoDet.open = true;
    if(false)setInterval(() => { if (logoDet.style.display === 'none') logoDet.style.display = 'block'; }, 300);

    if (!document.getElementById('pthLogoDelRow')) {
      const delRow = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-top:8px;'); delRow.id = 'pthLogoDelRow';
      const bL = mk('button', 'padding:5px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🗑 Logo Links löschen'); bL.type = 'button';
      const bR = mk('button', 'padding:5px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🗑 Logo Rechts löschen'); bR.type = 'button';
      bL.onclick = () => { localStorage.removeItem('pth_l'); renderAllLogos(); };
      bR.onclick = () => { localStorage.removeItem('pth_r'); renderAllLogos(); };
      delRow.appendChild(bL); delRow.appendChild(bR); logoDet.appendChild(delRow);
    }

    const fInps = logoDet.querySelectorAll('input[type="file"]');
    fInps.forEach((fi, idx) => {
      fi.addEventListener('change', function() {
        if (!this.files || !this.files.length) return;
        const r = new FileReader();
        r.onload = e => { localStorage.setItem(idx === 0 ? 'pth_l' : 'pth_r', e.target.result); renderAllLogos(); };
        r.readAsDataURL(this.files.item(0));
      });
    });

    const nInps = Array.from(logoDet.querySelectorAll('input')).filter(i => i.type !== 'file');
    nInps.forEach((ni, idx) => {
      const savedH = localStorage.getItem(idx === 0 ? 'pth_l_h' : 'pth_r_h');
      if (savedH) ni.value = savedH;
      const upd = () => { localStorage.setItem(idx === 0 ? 'pth_l_h' : 'pth_r_h', parseInt(ni.value, 10) || 55); renderAllLogos(); };
      ni.addEventListener('input', upd); ni.addEventListener('change', upd); ni.addEventListener('keyup', upd);
    });

    function renderAllLogos() {
      const sL = localStorage.getItem('pth_l') || '', sR = localStorage.getItem('pth_r') || '';
      const hL = (localStorage.getItem('pth_l_h') || '55') + 'px', hR = (localStorage.getItem('pth_r_h') || '55') + 'px';

      const blatt = document.querySelector('.blatt');
      if (blatt) {
        const imgs = blatt.querySelectorAll('img');
        if (imgs.item(0)) { imgs.item(0).src = sL; imgs.item(0).style.display = sL ? 'block' : 'none'; imgs.item(0).style.setProperty('height', hL, 'important'); imgs.item(0).style.maxHeight = 'none'; }
        if (imgs.item(1)) { imgs.item(1).src = sR; imgs.item(1).style.display = sR ? 'block' : 'none'; imgs.item(1).style.setProperty('height', hR, 'important'); imgs.item(1).style.maxHeight = 'none'; }
      }

      rechts.querySelectorAll('div').forEach(sh => {
        if (sh.style.minHeight !== '297mm') return;
        const top = sh.firstElementChild;
        if (!top || top.children.length < 3) return;
        const bL = top.children.item(0), bR = top.children.item(2);
        if (sL) { let im = bL.querySelector('img'); if (!im) { bL.innerHTML = ''; im = mk('img', 'object-fit:contain; display:block;'); bL.appendChild(im); } if (im.src !== sL) im.src = sL; im.style.setProperty('height', hL, 'important'); } else bL.innerHTML = '';
        if (sR) { let im = bR.querySelector('img'); if (!im) { bR.innerHTML = ''; im = mk('img', 'object-fit:contain; display:block;'); bR.appendChild(im); } if (im.src !== sR) im.src = sR; im.style.setProperty('height', hR, 'important'); } else bR.innerHTML = '';
      });
    }
    renderAllLogos(); if(false)setInterval(renderAllLogos, 300);
  }

  // 2. 2. STANDORT & AUSWAHL: Immer links unter "2. Firmendaten" anzeigen
  const det2 = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Firmendaten'));
  if (det2 && !document.getElementById('pthStandortMode')) {
    det2.open = true;
    const modeBox = mk('div', 'background:#eff6ff; border:1px solid #93c5fd; border-radius:6px; padding:8px; margin:8px 0;');
    modeBox.appendChild(mk('div', 'font-weight:bold; font-size:11px; color:#1e3a8a; margin-bottom:4px;', '🏢 Aktiver Standort für alle Dokumente:'));
    const mSel = mk('select', 'margin:0; font-weight:bold; font-size:12px; color:#0f2942;'); mSel.id = 'pthStandortMode';
    mSel.add(new Option('📍 Nur Standort 1 (Hauptfiliale)', 's1'));
    mSel.add(new Option('📍 Nur Standort 2 (2. Filiale)', 's2'));
    mSel.add(new Option('🏢 Beide Standorte im Briefkopf', 'both'));
    mSel.value = localStorage.getItem('pth_st_mode') || 's1';
    mSel.onchange = () => localStorage.setItem('pth_st_mode', mSel.value);
    modeBox.appendChild(mSel); det2.insertBefore(modeBox, det2.children.item(1));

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
});



