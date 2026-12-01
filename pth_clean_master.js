window.pthBuildHdrHtml = function() {
  const lSrc = localStorage.getItem('pth_custom_logo_l') || '', rSrc = localStorage.getItem('pth_custom_logo_r') || '';
  const hL = (document.getElementById('hL')?.value || '55') + 'px', hR = (document.getElementById('hR')?.value || '55') + 'px';
  const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
  const s1 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
  const stSel = Array.from(document.querySelectorAll('.links select')).find(s => Array.from(s.options).some(o => o.text.includes('Beide Standorte')));
  const isBoth = stSel && (stSel.options[stSel.selectedIndex]?.text || '').includes('Beide');
  const isS2 = stSel && (stSel.options[stSel.selectedIndex]?.text || '').includes('Zwölfaxing');
  const s2Inps = Array.from(document.querySelectorAll('.links input')).filter(i => ['Schwechaterstraße','2322','7061694','zwoelfaxing'].some(k => (i.value||'').includes(k)));
  const s2 = s2Inps.map(i => i.value.trim()).filter(Boolean).join(' · ');
  const addrHtml = (isBoth && s2) ? ('<div><b>Standort 1:</b> ' + s1 + '</div><div><b>Standort 2:</b> ' + s2 + '</div>') : ('<div>' + (isS2 && s2 ? s2 : s1) + '</div>');
  const imgL = lSrc.startsWith('data:image') ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
  const imgR = rSrc.startsWith('data:image') ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
  return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
    '<div>'+imgL+'</div><div style="text-align:center;font-size:10.5px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong>'+addrHtml+'</div><div>'+imgR+'</div></div>';
};
window.addEventListener('load', () => {
  const forms = window.PTH_ANHANG_FORMS || {}, gkMap = window.PTH_GK_PDF_MAP || {}, rechts = document.querySelector('.rechts');
  if (!rechts) return;
  const saved = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
  const docs = Object.keys(forms).map(k => { const f = forms[k], ex = saved.find(x => x.title === f.title) || {}; return { id: k, title: f.title, insurer: f.insurer, cat: 'Allgemeine Versicherungsformulare', category: 'Allgemeine Versicherungsformulare', published: ex.published !== false, interactive: ex.interactive !== false, html: f.render([], '<div style="height:50px;"></div>') }; });
  const sepaEx = saved.find(x => x.cat === 'SEPA-Abbuchungsauftrag') || {};
  docs.push({ id: '__sepa__', title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)', insurer: 'Alle / Neutral', cat: 'SEPA-Abbuchungsauftrag', category: 'SEPA-Abbuchungsauftrag', published: sepaEx.published !== false, interactive: sepaEx.interactive !== false, html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1>' });
  localStorage.setItem('pth_hp_docs', JSON.stringify(docs));

  const st = document.createElement('style');
  st.textContent = `.rechts[data-v="anhang"] > *:not(#pthAnhangSheetWrap) { display: none !important; } .rechts[data-v="anhang"] #pthAnhangSheetWrap { display: flex !important; width: 100%; justify-content: center; } .rechts[data-v="anhang"] img[src*="logo"], .rechts[data-v="anhang"] img[src*="pth"] { display: none !important; }`;
  document.head.appendChild(st);

  const panel = document.createElement('div'); panel.id = 'pthAnhangPanel';
  panel.style.cssText = 'display:none;background:#fef2f2;border:2px solid #b91c1c;border-radius:6px;padding:10px;margin:8px 0;font-size:12px;';
  const wrap = document.createElement('div'); wrap.id = 'pthAnhangSheetWrap';
  wrap.style.cssText = 'display:none;justify-content:center;width:100%;';
  rechts.appendChild(wrap);
  const vals = {};

  function renderAnhang(k) {
    const f = forms[k]; if (!f) return;
    const s = document.getElementById('sigOnDoc');
    const sigHtml = (s && s.src && s.src.startsWith('data:image')) ? '<img src="' + s.src + '" style="max-height:66px;mix-blend-mode:multiply;">' : '<div style="height:52px;"></div>';
    wrap.innerHTML = '<style>.pth-hdr-injected{display:none!important;}</style><div id="pthAnhangBlatt" class="pth-clean-blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">' + (window.pthBuildHdrHtml ? window.pthBuildHdrHtml() : '') + f.render(vals[k], sigHtml) + '</div>';
  }
  window.pthShowCleanDoc = function(docSel) {
    const v = docSel.value || '', gkBox = document.getElementById('pthGreenCardStage');
    if (forms[v]) {
      if (gkBox) gkBox.style.display = 'none';
      const anchor = docSel.closest('div');
      if (anchor && panel.parentElement !== anchor.parentElement) anchor.parentElement.insertBefore(panel, anchor.nextSibling);
      panel.style.display = 'block'; wrap.style.display = 'flex'; rechts.setAttribute('data-v', 'anhang');
      if (!vals[v]) vals[v] = [];
      panel.innerHTML = '<div style="font-weight:bold;color:#991b1b;margin-bottom:6px;">✍️ ' + forms[v].title + '</div>' + forms[v].fields.map((l, i) => '<label style="display:block;font-weight:bold;font-size:11px;margin-top:4px;">' + l + ':</label><input type="text" data-ai="' + i + '" value="' + (vals[v][i]||'').replace(/"/g,'&quot;') + '" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;background:#fff;">').join('');
      panel.querySelectorAll('input[data-ai]').forEach(el => el.oninput = () => { vals[v][el.getAttribute('data-ai')] = el.value; renderAnhang(v); });
      renderAnhang(v);
    } else if (gkMap[v]) { panel.style.display = 'none'; wrap.style.display = 'none'; rechts.setAttribute('data-v', 'gk'); if (gkBox) { gkBox.style.display = 'block'; gkBox.setAttribute('data-cur', v); } }
    else if (v === '__sepa__') { panel.style.display = 'none'; wrap.style.display = 'none'; if (gkBox) gkBox.style.display = 'none'; rechts.setAttribute('data-v', 'sepa'); }
  };

  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0), docSel = allSels.find(el => Array.from(el.options).some(o => (o.value||'').startsWith('Grüne Karte') || (o.text||'').includes('Grüne Karte') || o.value==='__sepa__'));
    if (!catSel || !docSel) return;
    if (!Array.from(catSel.options).some(o => o.value === 'Grüne Karte')) catSel.add(new Option('🟢 Grüne Karte', 'Grüne Karte'));
    Object.keys(forms).forEach(k => { if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k)); });
    if (!Array.from(docSel.options).some(o => o.value === '__sepa__')) docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    Object.keys(gkMap).forEach(gk => { if (!Array.from(docSel.options).some(o => o.value === gk)) docSel.add(new Option('🟢 ' + gk, gk)); });

    docSel.addEventListener('change', () => window.pthShowCleanDoc(docSel));
    catSel.addEventListener('change', () => {
      setTimeout(() => {
        const g = catSel.value;
        Array.from(docSel.options).forEach(o => {
          const isGk = !!gkMap[o.value] || (o.value||'').startsWith('Grüne Karte'), isFm = !!forms[o.value], isSp = o.value === '__sepa__';
          const show = (g === '__ALL__') || (g === 'Grüne Karte' && isGk) || ((g.includes('Allgemeine') || g.includes('Formulare')) && isFm) || (g === 'SEPA-Abbuchungsauftrag' && isSp);
          o.hidden = !show; o.disabled = !show;
        });
        const first = Array.from(docSel.options).find(o => o.value && !o.hidden);
        if (first) { docSel.value = first.value; window.pthShowCleanDoc(docSel); }
      }, 120);
    });
  }, 500);
});


window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => Array.from(el.options).some(o => o.value === '__std__' || o.value === '__sepa__' || (o.value||'').startsWith('Grüne Karte')));
    if (!catSel || !docSel) return;

    const stdOpt = Array.from(docSel.options).find(o => o.value === '__std__');
    if (stdOpt) { stdOpt.hidden = true; stdOpt.disabled = true; }

    if ((catSel.value||'').includes('Allgemeine') || (catSel.value||'').includes('Formulare')) {
      catSel.dispatchEvent(new Event('change'));
    }
  }, 650);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => Array.from(el.options).some(o => o.value === '__sepa__' || (o.value||'').startsWith('Grüne Karte') || (window.PTH_ANHANG_FORMS||{})[o.value]));
    if (!catSel || !docSel) return;

    catSel.addEventListener('change', () => {
      const g = catSel.value || '';
      if (g.includes('Allgemeine') || g.includes('Formulare')) {
        const forms = window.PTH_ANHANG_FORMS || {};
        const firstKey = Object.keys(forms).at(0);
        if (firstKey) {
          docSel.value = firstKey;
          if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
        }
      }
    });
  }, 700);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const docSel = allSels.find(el => Array.from(el.options).some(o => (window.PTH_ANHANG_FORMS||{})[o.value]));
    const firstKey = Object.keys(window.PTH_ANHANG_FORMS || {}).at(0);
    if (docSel && firstKey) {
      docSel.value = firstKey;
      if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
    }
  }, 750);
});

window.addEventListener('load', () => {
  const wrap = document.getElementById('pthAnhangSheetWrap');
  if (!wrap) return;
  const host = document.createElement('div');
  host.id = 'pthCleanShadowHost';
  const sr = host.attachShadow({ mode: 'open' });
  const obs = new MutationObserver(() => {
    const blatt = wrap.querySelector('#pthAnhangBlatt');
    if (blatt) { sr.innerHTML = blatt.outerHTML; blatt.remove(); if (typeof window.pthDrawBothHdr === 'function') window.pthDrawBothHdr(); if (!wrap.contains(host)) wrap.appendChild(host); }
  });
  obs.observe(wrap, { childList: true });
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const topDocSel = allSels.find(s => s.parentElement && s.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    const gkDocSel = allSels.find(s => s !== topDocSel && Array.from(s.options).some(o => (o.value||'').startsWith('Grüne Karte') || (o.text||'').includes('Grüne Karte')));
    if (topDocSel && gkDocSel) {
      topDocSel.addEventListener('change', () => window.pthShowCleanDoc(topDocSel));
      gkDocSel.addEventListener('change', () => {
        topDocSel.value = gkDocSel.value;
        window.pthShowCleanDoc(gkDocSel);
      });
    }
  }, 800);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const sparteSel = allSels.find(s => Array.from(s.options).some(o => o.text.includes('Alle Sparten') || o.value === 'KFZ'));
    const topDocSel = allSels.find(s => s.parentElement && s.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    if (!catSel || !topDocSel) return;

    catSel.addEventListener('change', () => {
      if ((catSel.value||'').includes('Allgemeine') || (catSel.value||'').includes('Formulare')) {
        if (sparteSel) { sparteSel.value = ''; sparteSel.dispatchEvent(new Event('change')); }
        const forms = window.PTH_ANHANG_FORMS || {};
        Array.from(topDocSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
        const first = Object.keys(forms).at(0);
        if (first) { topDocSel.value = first; window.pthShowCleanDoc(topDocSel); }
      }
    });
  }, 850);
});

window.addEventListener('load', () => {
  const wrap = document.getElementById('pthAnhangSheetWrap');
  if (!wrap) return;
  let host = document.getElementById('pthCleanShadowHost');
  if (!host) { host = document.createElement('div'); host.id = 'pthCleanShadowHost'; wrap.appendChild(host); }
  const sr = host.shadowRoot || host.attachShadow({ mode: 'open' });

  const syncShadow = () => {
    const blatt = wrap.querySelector('#pthAnhangBlatt');
    if (blatt) { sr.innerHTML = blatt.outerHTML; blatt.remove(); if (typeof window.pthDrawBothHdr === 'function') window.pthDrawBothHdr(); }
  };
  new MutationObserver(syncShadow).observe(wrap, { childList: true, subtree: true });
  syncShadow();
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => Array.from(el.options).some(o => (window.PTH_ANHANG_FORMS||{})[o.value] || (o.value||'').startsWith('Grüne Karte')));
    if (!catSel || !docSel) return;

    catSel.addEventListener('change', () => {
      setTimeout(() => {
        const g = catSel.value || '';
        const forms = window.PTH_ANHANG_FORMS || {};
        if (g.includes('Allgemeine') || g.includes('Formulare')) {
          Array.from(docSel.options).forEach(o => {
            const ok = !!forms[o.value];
            o.hidden = !ok; o.disabled = !ok;
          });
          const firstKey = Object.keys(forms).at(0);
          if (firstKey) {
            docSel.value = firstKey;
            if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
          }
        }
      }, 220);
    });
  }, 900);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    if (!catSel || !docSel) return;

    const fixSelLabels = () => {
      if (!catSel.value && catSel.options.length > 0) catSel.selectedIndex = 0;
      const forms = window.PTH_ANHANG_FORMS || {};
      const activeTitle = (document.querySelector('#pthAnhangPanel')?.innerText || '').split('\n').at(0)?.replace(/^✍️\s*/, '').trim();
      const matchKey = Object.keys(forms).find(k => forms[k].title === activeTitle);
      if (matchKey && docSel.value !== matchKey) docSel.value = matchKey;
    };
    setTimeout(fixSelLabels, 250);
    catSel.addEventListener('change', () => setTimeout(fixSelLabels, 260));
    docSel.addEventListener('change', () => setTimeout(fixSelLabels, 50));
  }, 950);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    if (!catSel || !docSel) return;

    catSel.addEventListener('change', ev => {
      const g = catSel.value || '';
      if (g.includes('Allgemeine') || g.includes('Formulare')) {
        ev.stopImmediatePropagation();
        const forms = window.PTH_ANHANG_FORMS || {};
        Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
        const firstKey = Object.keys(forms).at(0);
        if (firstKey) { docSel.value = firstKey; if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel); }
      }
    }, true);
  }, 600);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    if (!catSel || !docSel) return;

    catSel.addEventListener('change', ev => {
      const g = catSel.value || '';
      if (g.includes('Allgemeine') || g.includes('Formulare')) {
        ev.stopImmediatePropagation();
        const forms = window.PTH_ANHANG_FORMS || {};
        Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
        const firstKey = Object.keys(forms).at(0);
        if (firstKey) { docSel.value = firstKey; if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel); }
      }
    }, true);
  }, 600);
});

window.pthBuildFormHeader = function() {
  const lSrc = document.getElementById('logoL')?.src || '';
  const rSrc = document.getElementById('logoR')?.src || '';
  const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
  const f2 = document.getElementById('f2')?.value || 'Wiener Neustädterstraße 7 · 2514 Traiskirchen';
  const f5 = document.getElementById('f5')?.value || 'office@pth-service.at';
  const imgL = (lSrc && lSrc.startsWith('data:image')) ? '<img src="'+lSrc+'" style="max-height:54px;">' : '';
  const imgR = (rSrc && rSrc.startsWith('data:image')) ? '<img src="'+rSrc+'" style="max-height:54px;">' : '';
  return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:14px;font-family:Arial,sans-serif;">' +
    '<div>'+imgL+'</div>' +
    '<div style="text-align:center;font-size:11px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong><br>'+f2+' · '+f5+'</div>' +
    '<div>'+imgR+'</div></div>';
};

window.addEventListener('load', () => {
  const wrap = document.getElementById('pthAnhangSheetWrap');
  if (!wrap) return;
  const injectHeader = () => { return;
    const host = document.getElementById('pthCleanShadowHost');
    const sr = host?.shadowRoot;
    const blatt = sr?.querySelector('#pthAnhangBlatt');
    if (blatt && !blatt.querySelector('.pth-hdr-injected')) {
      const h = document.createElement('div');
      return; h.className = 'pth-hdr-injected';
      h.innerHTML = window.pthBuildFormHeader();
      blatt.insertBefore(h, blatt.firstChild);
    }
  };
  new MutationObserver(injectHeader).observe(wrap, { childList: true, subtree: true });
  ['f1','f2','f5','pthStandortMode','inLogoL','inLogoR'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      document.getElementById('pthCleanShadowHost')?.shadowRoot?.querySelector('.pth-hdr-injected')?.remove();
      injectHeader();
    });
    document.getElementById(id)?.addEventListener('change', () => setTimeout(() => {
      document.getElementById('pthCleanShadowHost')?.shadowRoot?.querySelector('.pth-hdr-injected')?.remove();
      injectHeader();
    }, 100));
  });
  setTimeout(injectHeader, 300);
});

(function(){
  const instantStartCss = document.createElement('style');
  instantStartCss.textContent = `.rechts:not([data-v]) > .blatt { display: none !important; }`;
  document.head.appendChild(instantStartCss);

  window.addEventListener('load', () => {
    setTimeout(() => {
      const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
      if (!sr) return;
      const updateHdr = () => {
        const blatt = sr.querySelector('#pthAnhangBlatt');
        if (!blatt) return;
        return; let h = blatt.querySelector('.pth-hdr-injected');
        if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
        const l = document.getElementById('logoL')?.src || '', r = document.getElementById('logoR')?.src || '';
        const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
        const f2 = document.getElementById('f2')?.value || 'Wiener Neustädterstraße 7 · 2514 Traiskirchen';
        const f3 = document.getElementById('f3')?.value || '', f4 = document.getElementById('f4')?.value || '', f5 = document.getElementById('f5')?.value || '';
        const imgL = (l && l.startsWith('data:image')) ? '<img src="'+l+'" style="max-height:52px;">' : '';
        const imgR = (r && r.startsWith('data:image')) ? '<img src="'+r+'" style="max-height:52px;">' : '';
        h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
          '<div>'+imgL+'</div><div style="text-align:center;font-size:11px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong><br>'+[f2,f3,f4,f5].filter(Boolean).join(' · ')+'</div><div>'+imgR+'</div></div>';
      };
      new MutationObserver(updateHdr).observe(sr, { childList: true });
      document.querySelector('.links')?.addEventListener('input', updateHdr);
      document.querySelector('.links')?.addEventListener('change', () => setTimeout(updateHdr, 120));
      updateHdr();
    }, 900);
  });
})();

window.addEventListener('load', () => {
  const fileInputs = Array.from(document.querySelectorAll('.links input[type="file"][accept="image/*"]'));
  const readLogo = (inp, imgId) => {
    if (!inp) return;
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const im = document.getElementById(imgId);
        if (im) im.src = r.result;
        window.dispatchEvent(new Event('pthHdrRefresh'));
      };
      r.readAsDataURL(f);
    });
  };
  readLogo(fileInputs.at(0), 'imgL');
  readLogo(fileInputs.at(1), 'imgR');

  const refreshHdr = () => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    const blatt = sr?.querySelector('#pthAnhangBlatt');
    if (!blatt) return;
    return; let h = blatt.querySelector('.pth-hdr-injected');
    if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
    const lSrc = document.getElementById('imgL')?.src || '', rSrc = document.getElementById('imgR')?.src || '';
    const hL = (document.getElementById('hL')?.value || '55') + 'px', hR = (document.getElementById('hR')?.value || '55') + 'px';
    const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
    const line2 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
    const imgL = (lSrc && !lSrc.endsWith('formular.html')) ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
    const imgR = (rSrc && !rSrc.endsWith('formular.html')) ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
    h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
      '<div>'+imgL+'</div><div style="text-align:center;font-size:11px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong><br>'+line2+'</div><div>'+imgR+'</div></div>';
  };
  window.addEventListener('pthHdrRefresh', refreshHdr);
  ['f1','f2','f3','f4','f5','hL','hR'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', refreshHdr);
    document.getElementById(id)?.addEventListener('change', refreshHdr);
  });
  setTimeout(refreshHdr, 1000);
});

window.addEventListener('load', () => {
  const fInps = Array.from(document.querySelectorAll('.links input[type="file"][accept="image/*"]'));
  const bindFile = (inp, storeKey, imgId) => {
    if (!inp) return;
    inp.onchange = () => {
      const file = inp.files && inp.files;
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => {
        localStorage.setItem(storeKey, rd.result);
        const im = document.getElementById(imgId);
        if (im) im.src = rd.result;
        window.dispatchEvent(new Event('pthHdrRefresh'));
      };
      rd.readAsDataURL(file);
    };
  };
  bindFile(fInps.at(0), 'pth_custom_logo_l', 'imgL');
  bindFile(fInps.at(1), 'pth_custom_logo_r', 'imgR');

  const drawTopHeader = () => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    const blatt = sr?.querySelector('#pthAnhangBlatt');
    if (!blatt) return;
    return; let h = blatt.querySelector('.pth-hdr-injected');
    if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
    const lSrc = localStorage.getItem('pth_custom_logo_l') || document.getElementById('imgL')?.src || '';
    const rSrc = localStorage.getItem('pth_custom_logo_r') || document.getElementById('imgR')?.src || '';
    const hL = (document.getElementById('hL')?.value || '55') + 'px', hR = (document.getElementById('hR')?.value || '55') + 'px';
    const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
    const l2 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
    const imgL = lSrc.startsWith('data:image') ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
    const imgR = rSrc.startsWith('data:image') ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
    h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
      '<div>'+imgL+'</div><div style="text-align:center;font-size:11px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong><br>'+l2+'</div><div>'+imgR+'</div></div>';
  };

  window.addEventListener('pthHdrRefresh', drawTopHeader);
  ['f1','f2','f3','f4','f5','hL','hR'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.oninput = drawTopHeader; el.onchange = drawTopHeader; }
  });
  setInterval(drawTopHeader, 500);
});

window.addEventListener('load', () => {
  ['f1','f2','f3','f4','f5'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const saved = localStorage.getItem('pth_manual_' + id);
    if (saved !== null) el.value = saved;
    el.addEventListener('input', () => { localStorage.setItem('pth_manual_' + id, el.value); }, true);
    setInterval(() => {
      const m = localStorage.getItem('pth_manual_' + id);
      if (m !== null && document.activeElement !== el && el.value !== m) el.value = m;
    }, 150);
  });
});

window.addEventListener('load', () => {
  const applyLiveHdr = () => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    const blatt = sr?.querySelector('#pthAnhangBlatt');
    if (!blatt) return;
    return; let h = blatt.querySelector('.pth-hdr-injected');
    if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
    const lSrc = localStorage.getItem('pth_custom_logo_l') || '';
    const rSrc = localStorage.getItem('pth_custom_logo_r') || '';
    const hL = (document.getElementById('hL')?.value || '55') + 'px';
    const hR = (document.getElementById('hR')?.value || '55') + 'px';
    const f1 = document.getElementById('f1')?.value || '';
    const l2 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
    const imgL = lSrc.startsWith('data:image') ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
    const imgR = rSrc.startsWith('data:image') ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
    h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
      '<div>'+imgL+'</div><div style="text-align:center;font-size:11px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong><br>'+l2+'</div><div>'+imgR+'</div></div>';
  };
  ['f1','f2','f3','f4','f5','hL','hR'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.removeAttribute('onkeyup'); el.addEventListener('input', applyLiveHdr); el.addEventListener('change', applyLiveHdr); }
  });
  /* applyLiveHdr gestoppt */
});

window.addEventListener('load', () => {
  const stSel = document.getElementById('pthStandortMode');
  const drawBothHdr = () => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    const blatt = sr?.querySelector('#pthAnhangBlatt');
    if (!blatt) return;
    return; let h = blatt.querySelector('.pth-hdr-injected');
    if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
    const lSrc = localStorage.getItem('pth_custom_logo_l') || '';
    const rSrc = localStorage.getItem('pth_custom_logo_r') || '';
    const hL = (document.getElementById('hL')?.value || '55') + 'px', hR = (document.getElementById('hR')?.value || '55') + 'px';
    const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
    const s1 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
    const s2Inps = Array.from(document.querySelectorAll('.links input')).filter(i => ['Schwechaterstraße','2322','7061694','zwoelfaxing'].some(k => (i.value||'').includes(k)));
    const s2 = s2Inps.map(i => i.value).filter(Boolean).join(' · ');
    const mode = stSel?.value || 's1';
    const addrHtml = (mode === 'both' && s2) ? ('<div><b>Standort 1:</b> ' + s1 + '</div><div><b>Standort 2:</b> ' + s2 + '</div>') : ('<div>' + (mode === 's2' && s2 ? s2 : s1) + '</div>');
    const imgL = lSrc.startsWith('data:image') ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
    const imgR = rSrc.startsWith('data:image') ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
    h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
      '<div>'+imgL+'</div><div style="text-align:center;font-size:10.5px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong>'+addrHtml+'</div><div>'+imgR+'</div></div>';
  };
  if (stSel) stSel.addEventListener('change', () => setTimeout(drawBothHdr, 80));
  setTimeout(drawBothHdr, 500);
});


window.addEventListener('load', () => {
  setTimeout(() => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    const stSel = document.getElementById('pthStandortMode');
    if (sr && typeof drawBothHdr === 'function') {
      new MutationObserver(() => setTimeout(drawBothHdr, 20)).observe(sr, { childList: true });
    }
    document.querySelector('.links')?.addEventListener('input', () => { if (typeof drawBothHdr === 'function') drawBothHdr(); });
    document.querySelector('.links')?.addEventListener('change', () => { if (typeof drawBothHdr === 'function') setTimeout(drawBothHdr, 40); });
    if (typeof drawBothHdr === 'function') drawBothHdr();
  }, 950);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
    if (sr) new MutationObserver(() => setTimeout(window.pthDrawBothHdr, 20)).observe(sr, { childList: true });
    document.querySelector('.links')?.addEventListener('input', window.pthDrawBothHdr);
    document.querySelector('.links')?.addEventListener('change', () => setTimeout(window.pthDrawBothHdr, 50));
    window.pthDrawBothHdr();
  }, 1000);
});


window.pthDrawBothHdr = function() {
  const sr = document.getElementById('pthCleanShadowHost')?.shadowRoot;
  const blatt = sr?.querySelector('#pthAnhangBlatt');
  if (!blatt) return;
  return; let h = blatt.querySelector('.pth-hdr-injected');
  if (!h) { h = document.createElement('div'); return; h.className = 'pth-hdr-injected'; blatt.insertBefore(h, blatt.firstChild); }
  const lSrc = localStorage.getItem('pth_custom_logo_l') || '', rSrc = localStorage.getItem('pth_custom_logo_r') || '';
  const hL = (document.getElementById('hL')?.value || '55') + 'px', hR = (document.getElementById('hR')?.value || '55') + 'px';
  const f1 = document.getElementById('f1')?.value || 'PTH Finanz- und Versicherungsservice GmbH';
  const s1 = [document.getElementById('f2')?.value, document.getElementById('f3')?.value, document.getElementById('f4')?.value, document.getElementById('f5')?.value].filter(Boolean).join(' · ');
  const stSel = Array.from(document.querySelectorAll('.links select')).find(s => Array.from(s.options).some(o => o.text.includes('Beide Standorte')));
  const isBoth = stSel && (stSel.options[stSel.selectedIndex]?.text || '').includes('Beide');
  const isS2 = stSel && (stSel.options[stSel.selectedIndex]?.text || '').includes('Zwölfaxing');
  const s2Inps = Array.from(document.querySelectorAll('.links input')).filter(i => ['Schwechaterstraße','2322','7061694','zwoelfaxing'].some(k => (i.value||'').includes(k)));
  const s2 = s2Inps.map(i => i.value.trim()).filter(Boolean).join(' · ');
  const addrHtml = (isBoth && s2) ? ('<div><b>Standort 1:</b> ' + s1 + '</div><div><b>Standort 2:</b> ' + s2 + '</div>') : ('<div>' + (isS2 && s2 ? s2 : s1) + '</div>');
  const imgL = lSrc.startsWith('data:image') ? '<img src="'+lSrc+'" style="height:'+hL+';object-fit:contain;">' : '';
  const imgR = rSrc.startsWith('data:image') ? '<img src="'+rSrc+'" style="height:'+hR+';object-fit:contain;">' : '';
  h.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #cbd5e1;padding-bottom:8px;margin-bottom:12px;font-family:Arial,sans-serif;">' +
    '<div>'+imgL+'</div><div style="text-align:center;font-size:10.5px;line-height:1.35;color:#1e293b;"><strong style="font-size:13px;color:#0f2942;">'+f1+'</strong>'+addrHtml+'</div><div>'+imgR+'</div></div>';
};





window.addEventListener('load', () => {
  const fInps = Array.from(document.querySelectorAll('.links input[type="file"][accept="image/*"]'));
  [0, 1].forEach(idx => {
    const inp = fInps[idx], key = idx === 0 ? 'pth_custom_logo_l' : 'pth_custom_logo_r';
    if (!inp) return;
    inp.addEventListener('change', () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => { localStorage.setItem(key, rd.result); window.pthRedrawActiveAnhang && window.pthRedrawActiveAnhang(); };
      rd.readAsDataURL(file);
    });
  });

  window.pthRedrawActiveAnhang = function() {
    const docSel = Array.from(document.querySelectorAll('.links select')).find(el => (window.PTH_ANHANG_FORMS||{})[el.value]);
    if (docSel && typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
  };

  document.querySelector('.links')?.addEventListener('change', ev => {
    if (ev.target && ev.target.tagName === 'SELECT') setTimeout(window.pthRedrawActiveAnhang, 60);
  });
  document.querySelector('.links')?.addEventListener('input', ev => {
    if (ev.target && !ev.target.hasAttribute('data-ai')) window.pthRedrawActiveAnhang();
  });
});

window.addEventListener('load', () => {
  const modal = document.getElementById('qrModal');
  const pic = document.getElementById('qrPic');
  const href = document.getElementById('qrHref');
  if (!modal || !pic) return;

  const ensureQrVisible = () => {
    if (modal.style.display === 'none') return;
    let targetUrl = (href && href.href && !href.href.endsWith('#')) ? href.href : '';
    if (!targetUrl) {
      const base = window.location.href.replace(/formular\.html.*$/i, 'sign.html');
      const mode = document.getElementById('sigMode')?.value || 'both';
      const title = (document.querySelector('#pthAnhangPanel')?.innerText || '').split('\n').at(0)?.replace(/^✍️\s*/, '').slice(0, 45) || 'PTH-Dokument';
      targetUrl = base + '?mode=' + encodeURIComponent(mode) + '&t1=' + encodeURIComponent(title);
      if (href) href.href = targetUrl;
    }
    if (!pic.src || pic.naturalWidth === 0) {
      pic.src = 'https://qrserver.com' + encodeURIComponent(targetUrl);
    }
  };
  new MutationObserver(() => setTimeout(ensureQrVisible, 120)).observe(modal, { attributes: true, attributeFilter: ['style'] });
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    const forms = window.PTH_ANHANG_FORMS || {};
    if (!catSel || !docSel) return;

    Object.keys(forms).forEach(k => {
      if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k));
    });

    const openFirstClean = () => {
      if (!(catSel.value || '').includes('Allgemeine') && !(catSel.value || '').includes('Formulare')) return;
      Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
      const firstKey = Object.keys(forms).at(0);
      if (firstKey) {
        docSel.value = firstKey;
        if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
      }
    };

    catSel.addEventListener('change', () => setTimeout(openFirstClean, 180));
    if ((catSel.value || '').includes('Allgemeine')) openFirstClean();
  }, 700);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    const forms = window.PTH_ANHANG_FORMS || {};
    if (!catSel || !docSel) return;

    const triggerInstant = () => {
      if (!(catSel.value || '').includes('Allgemeine') && !(catSel.value || '').includes('Formulare')) return;
      Object.keys(forms).forEach(k => { if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k)); });
      Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
      const firstKey = Object.keys(forms).at(0);
      if (firstKey) { docSel.value = firstKey; if (typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel); }
    };

    catSel.addEventListener('change', () => {
      setTimeout(triggerInstant, 50);
      setTimeout(triggerInstant, 350);
    });
    docSel.addEventListener('change', () => {
      if (forms[docSel.value] && typeof window.pthShowCleanDoc === 'function') window.pthShowCleanDoc(docSel);
    });
  }, 600);
});

window.addEventListener('load', () => {
  const forms = window.PTH_ANHANG_FORMS || {};
  const rechts = document.querySelector('.rechts');
  if (!rechts || !Object.keys(forms).length) return;

  let wrap = document.getElementById('pthAnhangSheetWrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'pthAnhangSheetWrap'; rechts.appendChild(wrap); }
  wrap.style.cssText = 'display:none;justify-content:center;width:100%;padding:15px 0;';

  let host = document.getElementById('pthCleanShadowHost');
  if (!host) { host = document.createElement('div'); host.id = 'pthCleanShadowHost'; wrap.appendChild(host); }
  const sr = host.shadowRoot || host.attachShadow({ mode: 'open' });

  let panel = document.getElementById('pthAnhangPanel');
  if (!panel) { panel = document.createElement('div'); panel.id = 'pthAnhangPanel'; }
  panel.style.cssText = 'display:none;background:#fef2f2;border:2px solid #b91c1c;border-radius:6px;padding:10px;margin:8px 0;font-size:12px;';

  const vals = {};
  window.pthRenderCleanForm = function(k) {
    const f = forms[k]; if (!f) return;
    if (!vals[k]) vals[k] = [];
    const s = document.getElementById('sigOnDoc');
    const sigHtml = (s && s.src && s.src.startsWith('data:image')) ? '<img src="'+s.src+'" style="max-height:66px;mix-blend-mode:multiply;">' : '<div style="height:52px;"></div>';
    const hdr = (typeof window.pthBuildHdrHtml === 'function') ? window.pthBuildHdrHtml() : '';
    sr.innerHTML = '<div style="background:#fff;width:210mm;min-height:297mm;padding:16mm 18mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">' + hdr + f.render(vals[k], sigHtml) + '</div>';
  };

  window.pthOpenAnhangForm = function(k, docSel) {
    const f = forms[k]; if (!f) return;
    const gkBox = document.getElementById('pthGreenCardStage');
    if (gkBox) gkBox.style.display = 'none';
    Array.from(rechts.children).forEach(ch => { if (ch !== wrap) ch.style.display = 'none'; });
    wrap.style.display = 'flex';
    const anchor = docSel?.closest('div');
    if (anchor && panel.parentElement !== anchor.parentElement) anchor.parentElement.insertBefore(panel, anchor.nextSibling);
    panel.style.display = 'block';
    if (!vals[k]) vals[k] = [];
    panel.innerHTML = '<div style="font-weight:bold;color:#991b1b;margin-bottom:6px;">✍️ ' + f.title + '</div>' +
      f.fields.map((l, i) => '<label style="display:block;font-weight:bold;font-size:11px;margin-top:4px;">' + l + ':</label><input type="text" data-ai="' + i + '" value="' + (vals[k][i]||'').replace(/"/g,'&quot;') + '" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;background:#fff;">').join('');
    panel.querySelectorAll('input[data-ai]').forEach(el => el.oninput = () => { vals[k][el.getAttribute('data-ai')] = el.value; window.pthRenderCleanForm(k); });
    window.pthRenderCleanForm(k);
  };

  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    if (!catSel || !docSel) return;

    const activateGroup = () => {
      const g = catSel.value || '';
      if (!g.includes('Allgemeine') && !g.includes('Formulare')) return;
      Object.keys(forms).forEach(k => { if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k)); });
      Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
      const cur = forms[docSel.value] ? docSel.value : Object.keys(forms).at(0);
      if (cur) { docSel.value = cur; window.pthOpenAnhangForm(cur, docSel); }
    };

    catSel.addEventListener('change', () => { setTimeout(activateGroup, 40); setTimeout(activateGroup, 320); });
    docSel.addEventListener('change', () => { if (forms[docSel.value]) window.pthOpenAnhangForm(docSel.value, docSel); });
    if ((catSel.value || '').includes('Allgemeine')) activateGroup();
  }, 500);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    const catSel = allSels.at(0);
    const insSel = allSels.at(1);
    const sparteSel = allSels.at(2);
    const docSel = allSels.find(el => el.parentElement && el.parentElement.querySelector('button')?.innerText?.includes('Löschen'));
    const forms = window.PTH_ANHANG_FORMS || {};
    if (!catSel || !docSel) return;

    const forceShowAnhang = () => {
      const g = catSel.value || '';
      if (!g.includes('Allgemeine') && !g.includes('Formulare')) return;
      Object.keys(forms).forEach(k => { if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k)); });
      Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
      const cur = forms[docSel.value] ? docSel.value : Object.keys(forms).at(0);
      if (cur && typeof window.pthOpenAnhangForm === 'function') { docSel.value = cur; window.pthOpenAnhangForm(cur, docSel); }
    };

    [catSel, insSel, sparteSel].filter(Boolean).forEach(s => {
      s.addEventListener('change', () => setTimeout(forceShowAnhang, 650));
    });
  }, 800);
});

window.addEventListener('load', () => {
  setTimeout(() => {
    const panels = Array.from(document.querySelectorAll('#pthAnhangPanel'));
    if (panels.length > 1) panels.slice(0, -1).forEach(p => p.remove());
  }, 900);
});

(function(){
  const s = document.createElement('style');
  s.textContent = `.links #pthAnhangPanel:has(~ #pthAnhangPanel) { display: none !important; }`;
  document.head.appendChild(s);
})();

(function(){
  const s = document.createElement('style');
  s.textContent = `.links button, .links .btn { display: block !important; visibility: visible !important; }`;
  document.head.appendChild(s);
})();

window.addEventListener("load", () => {
  setTimeout(() => {
    // 1. Doppelten Button entfernen (nur 1 behalten)
    const btns = Array.from(document.querySelectorAll(".links button")).filter(b => (b.innerText || "").includes("Formular-Bausteine"));
    if (btns.length > 1) btns.slice(1).forEach(b => b.remove());

    // 2. Allgemeine Versicherungsformulare im Dropdown wiederherstellen & öffnen
    const forms = window.PTH_ANHANG_FORMS || {};
    const allSels = Array.from(document.querySelectorAll(".links select"));
    const catSel = allSels.at(0);
    const docSel = allSels.find(s => s.parentElement?.querySelector("button")?.innerText?.includes("Löschen"));
    if (!catSel || !docSel || !Object.keys(forms).length) return;

    const fillAnhang = () => {
      if (!(catSel.value || "").includes("Allgemeine")) return;
      Object.keys(forms).forEach(k => {
        if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option("📄 " + forms[k].title, k));
      });
      Array.from(docSel.options).forEach(o => { const ok = !!forms[o.value]; o.hidden = !ok; o.disabled = !ok; });
      const firstKey = Object.keys(forms).at(0);
      if (firstKey && !forms[docSel.value]) {
        docSel.value = firstKey;
        if (typeof window.pthOpenAnhangForm === "function") window.pthOpenAnhangForm(firstKey, docSel);
      }
    };
    catSel.addEventListener("change", () => setTimeout(fillAnhang, 250));
    fillAnhang();
  }, 850);
});
