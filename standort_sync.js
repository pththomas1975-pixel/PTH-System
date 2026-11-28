window.addEventListener('load', function() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if(c) e.style.cssText = c; if(x) e.innerText = x; return e; };

  function updateAllHeadersAndFooters() {
    const v = id => (document.getElementById(id) ? document.getElementById(id).value.trim() : '');
    const mEl = document.getElementById('pthStandortMode');
    const mode = mEl ? mEl.value : (localStorage.getItem('pth_st_mode') || 's1');

    const firma = v('f1') || 'PTH Finanz- und Versicherungsservice GmbH';
    const s1_a = [v('f2'), v('f3')].filter(Boolean).join(' · ');
    const s1_b = [v('f4') ? 'Tel: ' + v('f4') : '', v('f5') ? 'E-Mail: ' + v('f5') : ''].filter(Boolean).join(' · ');
    const s2_a = [v('f2_b'), v('f3_b')].filter(Boolean).join(' · ');
    const s2_b = [v('f4_b') ? 'Tel: ' + v('f4_b') : '', v('f5_b') ? 'E-Mail: ' + v('f5_b') : ''].filter(Boolean).join(' · ');

    let line1 = s1_a, line2 = s1_b, foot = [firma, s1_a, s1_b].filter(Boolean).join(' · ');
    if (mode === 's2') {
      line1 = s2_a || '(Bitte 2. Standort Straße/Ort eintragen)';
      line2 = s2_b;
      foot = [firma, s2_a, s2_b].filter(Boolean).join(' · ');
    } else if (mode === 'both') {
      const f1Full = [s1_a, s1_b].filter(Boolean).join(' · ');
      const f2Full = [s2_a, s2_b].filter(Boolean).join(' · ');
      line1 = 'Filiale 1: ' + f1Full;
      line2 = f2Full ? ('Filiale 2: ' + f2Full) : '';
      foot = firma + ' | ' + f1Full + (f2Full ? (' | ' + f2Full) : '');
    }

    // 1. Standard-Formular (.blatt) direkt über die vorhandenen IDs oder Kinder aktualisieren
    const blatt = document.querySelector('.blatt');
    if (blatt) {
      const kopf = blatt.firstElementChild;
      if (kopf && kopf.children.length >= 2) {
        const mid = kopf.children.length === 3 ? kopf.children.item(1) : kopf.querySelector('div');
        if (mid && mid.dataset.lastFoot !== foot) { mid.dataset.lastFoot = foot;
          mid.innerHTML = '';
          mid.appendChild(mk('strong', 'font-size:15px; color:#0f2942; display:block; margin-bottom:2px;', firma));
          mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', line1));
          mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', line2));
        }
      }
      const ftr = blatt.lastElementChild;
      if (ftr) ftr.innerText = foot;
    }

    // 2. SEPA-Abbuchungsauftrag & eigene Baukasten-Formulare
    rechts.querySelectorAll('div').forEach(sh => {
      if (sh.style.minHeight !== '297mm') return;
      const topRow = sh.firstElementChild;
      if (topRow && topRow.children.length >= 3) {
        const mid = topRow.children.item(1); if (mid.dataset.lastFoot === foot) return; mid.dataset.lastFoot = foot;
        mid.innerHTML = '';
        mid.appendChild(mk('strong', 'font-size:15px; color:#0f2942; display:block; margin-bottom:2px;', firma));
        mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', line1));
        mid.appendChild(mk('span', 'font-size:11px; color:#334155; display:block;', line2));
      }
      const lastDiv = sh.lastElementChild;
      if (lastDiv && lastDiv.style.position === 'absolute') lastDiv.innerText = foot;
    });
  }

  setInterval(updateAllHeadersAndFooters, 250);
});

