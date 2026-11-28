window.addEventListener('load', function() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  // Altes festes Standard-Logo aus localStorage bereinigen, falls der Nutzer es noch nicht selbst hochgeladen hat
  if (!localStorage.getItem('pth_logo_user_set')) {
    localStorage.removeItem('pth_l');
    localStorage.removeItem('pth_r');
  }

  const logoDet = Array.from(links.querySelectorAll('details')).find(d => d.innerText.includes('Logos'));
  if (!logoDet) return;

  setInterval(() => { if (logoDet.style.display === 'none') logoDet.style.display = 'block'; }, 300);

  // Lösch-Buttons
  if (!document.getElementById('pthLogoDelRow')) {
    const delRow = mk('div', 'display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-top:8px;');
    delRow.id = 'pthLogoDelRow';
    const bDelL = mk('button', 'padding:5px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🗑 Logo Links löschen'); bDelL.type = 'button';
    const bDelR = mk('button', 'padding:5px; background:#dc2626; color:#fff; border:none; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer;', '🗑 Logo Rechts löschen'); bDelR.type = 'button';
    bDelL.onclick = () => { localStorage.removeItem('pth_l'); applyAllLogos(); };
    bDelR.onclick = () => { localStorage.removeItem('pth_r'); applyAllLogos(); };
    delRow.appendChild(bDelL); delRow.appendChild(bDelR); logoDet.appendChild(delRow);
  }

  // File-Inputs (Logo Links & Logo Rechts) klonen und sauber verbinden
  logoDet.querySelectorAll('input[type="file"]').forEach((fi, idx) => {
    const cleanFi = fi.cloneNode(true);
    fi.parentNode.replaceChild(cleanFi, fi);
    cleanFi.addEventListener('change', () => {
      if (!cleanFi.files || !cleanFi.files.length) return;
      const r = new FileReader();
      r.onload = e => {
        localStorage.setItem('pth_logo_user_set', '1');
        localStorage.setItem(idx === 0 ? 'pth_l' : 'pth_r', e.target.result);
        applyAllLogos();
      };
      r.readAsDataURL(cleanFi.files.item(0));
    });
  });

  // Zahlen-Inputs ("Höhe Links (px)" & "Höhe Rechts (px)") klonen und dauerhaft übernehmen!
  const numInps = Array.from(logoDet.querySelectorAll('input')).filter(i => i.type !== 'file');
  numInps.forEach((ni, idx) => {
    const cleanNi = ni.cloneNode(true);
    cleanNi.value = localStorage.getItem(idx === 0 ? 'pth_l_h' : 'pth_r_h') || cleanNi.value || '55';
    ni.parentNode.replaceChild(cleanNi, ni);
    const updateH = () => {
      const val = parseInt(cleanNi.value, 10) || 55;
      localStorage.setItem(idx === 0 ? 'pth_l_h' : 'pth_r_h', val);
      applyAllLogos();
    };
    cleanNi.addEventListener('input', updateH);
    cleanNi.addEventListener('change', updateH);
    cleanNi.addEventListener('keyup', updateH);
  });

  function applyAllLogos() {
    const srcL = localStorage.getItem('pth_l') || '';
    const srcR = localStorage.getItem('pth_r') || '';
    const hL = (localStorage.getItem('pth_l_h') || '55') + 'px';
    const hR = (localStorage.getItem('pth_r_h') || '55') + 'px';

    // 1. Standard-Blatt (.blatt) – alle Logos im Kopfbereich ansprechen
    const stdSheet = document.querySelector('.blatt');
    if (stdSheet) {
      const headImgs = stdSheet.querySelectorAll('img');
      if (headImgs.item(0)) {
        const im0 = headImgs.item(0);
        im0.src = srcL; im0.style.display = srcL ? 'block' : 'none';
        im0.style.setProperty('height', hL, 'important');
        im0.style.setProperty('max-height', 'none', 'important');
        im0.style.setProperty('max-width', 'none', 'important');
      }
      if (headImgs.item(1)) {
        const im1 = headImgs.item(1);
        im1.src = srcR; im1.style.display = srcR ? 'block' : 'none';
        im1.style.setProperty('height', hR, 'important');
        im1.style.setProperty('max-height', 'none', 'important');
        im1.style.setProperty('max-width', 'none', 'important');
      }
    }

    // 2. SEPA-Abbuchungsauftrag & eigene Baukasten-Formulare
    rechts.querySelectorAll('div').forEach(sh => {
      if (sh.style.minHeight !== '297mm') return;
      const topRow = sh.firstElementChild;
      if (!topRow || topRow.children.length < 3) return;
      const boxL = topRow.children.item(0), boxR = topRow.children.item(2);

      boxL.innerHTML = '';
      if (srcL) { const il = mk('img', 'object-fit:contain; display:block;'); il.src = srcL; il.style.setProperty('height', hL, 'important'); boxL.appendChild(il); }

      boxR.innerHTML = '';
      if (srcR) { const ir = mk('img', 'object-fit:contain; display:block;'); ir.src = srcR; ir.style.setProperty('height', hR, 'important'); boxR.appendChild(ir); }
    });
  }

  applyAllLogos();
  setInterval(applyAllLogos, 250);
});
