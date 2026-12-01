window.addEventListener('load', () => {
  const rechts = document.querySelector('.rechts');
  if (!rechts) return;

  const forms = window.PTH_ANHANG_FORMS || {};
  const gkMap = window.PTH_GK_PDF_MAP || {};

  const stCss = document.createElement('style');
  stCss.textContent = `.rechts[data-v="anhang"] > *:not(#pthAnhangSheetWrap) { display: none !important; } .rechts[data-v="anhang"] #pthAnhangSheetWrap { display: flex !important; }`;
  document.head.appendChild(stCss);

  const panel = document.createElement('div'); panel.id = 'pthAnhangPanel';
  panel.style.cssText = 'display:none;background:#fef2f2;border:2px solid #b91c1c;border-radius:6px;padding:10px;margin:8px 0;font-size:12px;';

  const wrap = document.createElement('div'); wrap.id = 'pthAnhangSheetWrap';
  wrap.style.cssText = 'display:none;justify-content:center;width:100%;';
  rechts.appendChild(wrap);

  const vals = {};
  let lastVal = '';

  function renderAnhang(k) {
    const f = forms[k]; if (!f) return;
    const s = document.getElementById('sigOnDoc');
    const sigHtml = (s && s.src && s.src.startsWith('data:image')) ? '<img src="' + s.src + '" style="max-height:66px;mix-blend-mode:multiply;">' : '<div style="height:52px;"></div>';
    wrap.innerHTML = '<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);">' + f.render(vals[k], sigHtml) + '</div>';
  }

  setInterval(() => {
    const allSels = Array.from(document.querySelectorAll('.links select'));
    // Exakt das untere Formular-Dropdown (das "Grüne Karte" enthält) greifen!
    const docSel = allSels.find(s => Array.from(s.options).some(o => (o.value||'').startsWith('Grüne Karte') || (o.text||'').includes('Grüne Karte')));
    if (!docSel) return;

    Object.keys(forms).forEach(k => { if (!Array.from(docSel.options).some(o => o.value === k)) docSel.add(new Option('📄 ' + forms[k].title, k)); });
    if (!Array.from(docSel.options).some(o => o.value === '__sepa__')) docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));

    const v = docSel.value || '';
    if (v === lastVal) return;
    lastVal = v;

    const gkBox = document.getElementById('pthGreenCardStage');
    if (forms[v]) {
      if (gkBox) gkBox.style.display = 'none';
      const anchor = docSel.closest('div');
      if (anchor && panel.parentElement !== anchor.parentElement) anchor.parentElement.insertBefore(panel, anchor.nextSibling);
      panel.style.display = 'block'; wrap.style.display = 'flex';
      rechts.setAttribute('data-v', 'anhang');
      if (!vals[v]) vals[v] = [];
      panel.innerHTML = '<div style="font-weight:bold;color:#991b1b;margin-bottom:6px;">✍️ Eingabekonsole: ' + forms[v].title + '</div>' +
        forms[v].fields.map((l, i) => '<label style="display:block;font-weight:bold;font-size:11px;margin-top:4px;">' + l + ':</label><input type="text" data-ai="' + i + '" value="' + (vals[v][i]||'').replace(/"/g,'&quot;') + '" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;background:#fff;">').join('');
      panel.querySelectorAll('input[data-ai]').forEach(el => el.oninput = () => { vals[v][el.getAttribute('data-ai')] = el.value; renderAnhang(v); });
      renderAnhang(v);
    } else if (gkMap[v]) {
      panel.style.display = 'none'; wrap.style.display = 'none';
      rechts.setAttribute('data-v', 'gk');
      if (gkBox) { gkBox.style.display = 'block'; gkBox.setAttribute('data-cur', v); }
    } else if (v === '__sepa__') {
      panel.style.display = 'none'; wrap.style.display = 'none';
      if (gkBox) gkBox.style.display = 'none';
      rechts.setAttribute('data-v', 'sepa');
    }
  }, 150);
});
