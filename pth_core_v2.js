(function bootPthCoreV2() {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) { setTimeout(bootPthCoreV2, 100); return; }
  if (document.getElementById('pthCoreV2Box')) return;

  const panel = document.createElement('div');
  panel.id = 'pthCoreV2Box';
  panel.style.cssText = 'background:#f8fafc;border:2px solid #0284c7;border-radius:6px;padding:10px;margin:8px 0;';
  panel.innerHTML = `
    <div style="font-weight:bold;color:#0f2942;font-size:12.5px;margin-bottom:6px;">📂 3. Formular- & Master-Steuerung</div>
    <select id="v2CatSel" style="width:100%;padding:6px;border-radius:4px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;margin-bottom:6px;background:#fff;">
      <option value="__ALL__">📂 Alle Ebenen anzeigen</option>
      <option value="Formulare">Formulare (9 Dokumente)</option>
      <option value="SEPA-Abbuchungsauftrag">SEPA-Abbuchungsauftrag</option>
      <option value="Grüne Karte">Grüne Karte</option>
    </select>
    <select id="v2DocSel" style="width:100%;padding:6px;border-radius:4px;border:1px solid #0284c7;font-weight:bold;font-size:12px;margin-bottom:8px;background:#fff;"></select>
    <div id="v2Inputs" style="background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:8px;margin-bottom:8px;"></div>
    <button type="button" id="v2OpenMgr" style="width:100%;padding:9px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;">🌐 Verwaltung, Homepage-Freigabe & 1-Klick Speicher</button>
  `;

  const det = links.querySelectorAll('details');
  const anchor = det.length >= 2 ? det.item(1) : links.children.item(2);
  links.insertBefore(panel, anchor ? anchor.nextSibling : null);

  let sheetWrap = document.getElementById('v2SheetWrap');
  if (!sheetWrap) {
    sheetWrap = document.createElement('div');
    sheetWrap.id = 'v2SheetWrap';
    sheetWrap.style.cssText = 'display:none;justify-content:center;width:100%;';
    rechts.appendChild(sheetWrap);
  }

  const stStyle = document.createElement('style');
  stStyle.textContent = `.rechts[data-mode="v2"] > *:not(#v2SheetWrap) { display: none !important; } .rechts[data-mode="v2"] #v2SheetWrap { display: flex !important; }`;
  document.head.appendChild(stStyle);

  const forms = window.PTH_ANHANG_FORMS || {};
  const docSel = document.getElementById('v2DocSel');
  const catSel = document.getElementById('v2CatSel');
  const inpBox = document.getElementById('v2Inputs');
  const state = { vals: {}, sig: '' };

  function drawSheet(k) {
    const f = forms[k]; if (!f) return;
    const sigHtml = state.sig ? `<img src="${state.sig}" style="max-height:66px;mix-blend-mode:multiply;background:transparent;">` : '<div style="height:52px;"></div>';
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">${f.render(state.vals[k], sigHtml)}</div>`;
  }

  function renderActive() {
    const k = docSel.value;
    if (forms[k]) {
      rechts.setAttribute('data-mode', 'v2');
      inpBox.style.display = 'block';
      if (!state.vals[k]) state.vals[k] = [];
      const f = forms[k];
      inpBox.innerHTML = `<div style="font-weight:bold;color:#991b1b;font-size:11.5px;margin-bottom:4px;">✍️ Felder ausfüllen:</div>` +
        f.fields.map((lbl, i) => `<label style="display:block;font-size:11px;font-weight:bold;margin-top:5px;">${lbl}:</label><input type="text" data-i="${i}" value="${(state.vals[k][i]||'').replace(/"/g,'&quot;')}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`).join('');
      inpBox.querySelectorAll('input').forEach(el => {
        el.oninput = () => { state.vals[k][el.getAttribute('data-i')] = el.value; drawSheet(k); };
      });
      drawSheet(k);
    } else {
      rechts.removeAttribute('data-mode');
      inpBox.style.display = 'none';
    }
  }

  function fillDropdown() {
    const fCat = catSel.value;
    docSel.innerHTML = '';
    if (fCat === '__ALL__' || fCat === 'Formulare') Object.keys(forms).forEach(k => docSel.add(new Option('📄 ' + forms[k].title, k)));
    if (fCat === '__ALL__' || fCat === 'SEPA-Abbuchungsauftrag') docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    if (fCat === '__ALL__' || fCat === 'Grüne Karte') docSel.add(new Option('🟢 Grüne Karte (Internationale Versicherungskarte)', '__gk__'));
    renderActive();
  }

  catSel.onchange = fillDropdown;
  docSel.onchange = renderActive;
  fillDropdown();

  setInterval(() => {
    const s = document.getElementById('sigOnDoc');
    if (s && s.src && s.src.startsWith('data:image') && state.sig !== s.src) {
      state.sig = s.src;
      if (forms[docSel.value]) drawSheet(docSel.value);
    }
  }, 300);
})();

window.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelector('.links');
  const rechts = document.querySelector('.rechts');
  if (!links || !rechts) return;

  const panel = document.createElement('div');
  panel.id = 'pthCoreV2Box';
  panel.style.cssText = 'background:#f8fafc;border:1px solid #94a3b8;border-radius:6px;padding:10px;margin:8px 0;';
  panel.innerHTML = `
    <div style="font-weight:bold;color:#0f2942;font-size:12.5px;margin-bottom:6px;">📂 3. Formular- & Master-Steuerung</div>
    <select id="v2CatSel" style="width:100%;padding:6px;border-radius:4px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;margin-bottom:6px;background:#fff;">
      <option value="__ALL__">📂 Alle Ebenen anzeigen</option>
      <option value="Formulare">Formulare (9 Dokumente)</option>
      <option value="SEPA-Abbuchungsauftrag">SEPA-Abbuchungsauftrag</option>
      <option value="Grüne Karte">Grüne Karte</option>
    </select>
    <select id="v2DocSel" style="width:100%;padding:6px;border-radius:4px;border:1px solid #0284c7;font-weight:bold;font-size:12px;margin-bottom:8px;background:#fff;"></select>
    <div id="v2Inputs" style="background:#fff;border:1px solid #cbd5e1;border-radius:5px;padding:8px;margin-bottom:8px;"></div>
    <button type="button" id="v2OpenMgr" style="width:100%;padding:9px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;">🌐 Verwaltung, Homepage-Freigabe & 1-Klick Speicher</button>
  `;

  const det = links.querySelectorAll('details');
  const anchor = det.length >= 2 ? det.item(1) : links.children.item(2);
  links.insertBefore(panel, anchor ? anchor.nextSibling : null);

  const sheetWrap = document.createElement('div');
  sheetWrap.id = 'v2SheetWrap';
  sheetWrap.style.cssText = 'display:none;justify-content:center;width:100%;';
  rechts.appendChild(sheetWrap);

  const stStyle = document.createElement('style');
  stStyle.textContent = `.rechts[data-mode="v2"] > *:not(#v2SheetWrap) { display: none !important; } .rechts[data-mode="v2"] #v2SheetWrap { display: flex !important; }`;
  document.head.appendChild(stStyle);
});

window.addEventListener('load', () => {
  const docSel = document.getElementById('v2DocSel');
  const catSel = document.getElementById('v2CatSel');
  const inpBox = document.getElementById('v2Inputs');
  const sheetWrap = document.getElementById('v2SheetWrap');
  const rechts = document.querySelector('.rechts');
  if (!docSel || !catSel || !inpBox || !sheetWrap || !rechts) return;

  const forms = window.PTH_ANHANG_FORMS || {};
  const state = { vals: {}, sig: '' };

  function drawSheet(k) {
    const f = forms[k]; if (!f) return;
    const sigHtml = state.sig ? `<img src="${state.sig}" style="max-height:66px;mix-blend-mode:multiply;background:transparent;">` : '<div style="height:52px;"></div>';
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">${f.render(state.vals[k], sigHtml)}</div>`;
  }

  function renderActive() {
    const k = docSel.value;
    if (forms[k]) {
      rechts.setAttribute('data-mode', 'v2');
      inpBox.style.display = 'block';
      if (!state.vals[k]) state.vals[k] = [];
      const f = forms[k];
      inpBox.innerHTML = `<div style="font-weight:bold;color:#991b1b;font-size:11.5px;margin-bottom:4px;">✍️ Felder ausfüllen:</div>` +
        f.fields.map((lbl, i) => `<label style="display:block;font-size:11px;font-weight:bold;margin-top:5px;">${lbl}:</label><input type="text" data-i="${i}" value="${(state.vals[k][i]||'').replace(/"/g,'&quot;')}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`).join('');
      inpBox.querySelectorAll('input').forEach(el => {
        el.oninput = () => { state.vals[k][el.getAttribute('data-i')] = el.value; drawSheet(k); };
      });
      drawSheet(k);
    } else {
      rechts.removeAttribute('data-mode');
      inpBox.style.display = 'none';
    }
  }

  function fillDropdown() {
    const fCat = catSel.value;
    docSel.innerHTML = '';
    if (fCat === '__ALL__' || fCat === 'Formulare') Object.keys(forms).forEach(k => docSel.add(new Option('📄 ' + forms[k].title, k)));
    if (fCat === '__ALL__' || fCat === 'SEPA-Abbuchungsauftrag') docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    if (fCat === '__ALL__' || fCat === 'Grüne Karte') docSel.add(new Option('🟢 Grüne Karte (Internationale Versicherungskarte)', '__gk__'));
    renderActive();
  }

  catSel.onchange = fillDropdown;
  docSel.onchange = renderActive;
  fillDropdown();

  setInterval(() => {
    const s = document.getElementById('sigOnDoc');
    if (s && s.src && s.src.startsWith('data:image') && state.sig !== s.src) {
      state.sig = s.src;
      if (forms[docSel.value]) drawSheet(docSel.value);
    }
  }, 300);
});

window.addEventListener('load', () => {
  const btnMgr = document.getElementById('v2OpenMgr');
  if (!btnMgr) return;
  const forms = window.PTH_ANHANG_FORMS || {};

  btnMgr.onclick = () => {
    document.getElementById('v2MgrModal')?.remove();
    const m = document.createElement('div'); m.id = 'v2MgrModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(15,41,66,0.78);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

    const saved = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
    const allList = Object.keys(forms).map(k => {
      const f = forms[k], ex = saved.find(x => x.title === f.title) || {};
      return { title: f.title, insurer: f.insurer, cat: 'Formulare', category: 'Formulare', published: ex.published !== false, interactive: ex.interactive !== false, html: f.render([], '<div style="height:50px;"></div>') };
    });
    const sepaEx = saved.find(x => x.cat === 'SEPA-Abbuchungsauftrag') || {};
    allList.push({ title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)', insurer: 'Alle / Neutral', cat: 'SEPA-Abbuchungsauftrag', category: 'SEPA-Abbuchungsauftrag', published: sepaEx.published !== false, interactive: sepaEx.interactive !== false, html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1>' });

    const saveMaster = () => {
      localStorage.setItem('pth_hp_docs', JSON.stringify(allList));
      localStorage.setItem('pth_doc_cats', JSON.stringify(['Formulare', 'SEPA-Abbuchungsauftrag']));
      localStorage.setItem('pth_hp_tabs', JSON.stringify(['Formulare', 'SEPA-Abbuchungsauftrag']));
    };
    saveMaster();

    const rows = allList.map((d, idx) => `<tr style="border-bottom:1px solid #e2e8f0;">
      <td style="padding:8px;font-weight:bold;color:#0f2942;">${d.title}</td>
      <td style="padding:8px;color:#475569;">${d.cat}</td>
      <td style="padding:8px;text-align:center;"><button type="button" data-vis="${idx}" style="padding:5px 10px;border:none;border-radius:4px;font-weight:bold;color:#fff;cursor:pointer;background:${d.published?'#059669':'#dc2626'};">${d.published?'🌐 Sichtbar: Ja':'🚫 Sichtbar: Nein'}</button></td>
      <td style="padding:8px;text-align:center;"><button type="button" data-wrt="${idx}" style="padding:5px 10px;border:none;border-radius:4px;font-weight:bold;color:#fff;cursor:pointer;background:${d.interactive?'#0284c7':'#64748b'};">${d.interactive?'✍️ Beschreibbar: Ja':'📄 Beschreibbar: Nein'}</button></td>
    </tr>`).join('');

    m.innerHTML = `<div style="background:#fff;border-radius:10px;padding:18px 22px;max-width:1050px;width:95vw;max-height:90vh;overflow-y:auto;">
      <div style="display:flex;align-items:center;gap:10px;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
        <h3 style="margin:0;color:#0f2942;font-size:16px;">🌐 Master-Verwaltung & Homepage-Freigabe (Ebene: Formulare)</h3>
        <button type="button" id="v2SaveStick" style="margin-left:auto;padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">💾 1-Klick auf Stick speichern</button>
        <button type="button" onclick="document.getElementById('v2MgrModal').remove()" style="padding:8px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>
      </div>
      <div style="margin-bottom:10px;display:flex;gap:8px;align-items:center;">
        <span style="font-weight:bold;font-size:12px;">📧 Empfänger-E-Mail:</span>
        <input id="v2MailInp" type="email" value="${localStorage.getItem('pth_target_email')||'thomas@petrik.co.at'}" style="flex:1;padding:6px;border:1px solid #0284c7;border-radius:4px;font-weight:bold;">
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr style="background:#0f2942;color:#fff;text-align:left;"><th style="padding:8px;">Formular</th><th style="padding:8px;">Ebene</th><th style="padding:8px;text-align:center;">Homepage Sichtbar</th><th style="padding:8px;text-align:center;">Online Beschreibbar</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
    document.body.appendChild(m);

    m.querySelector('#v2MailInp').oninput = e => localStorage.setItem('pth_target_email', e.target.value.trim());
    m.querySelectorAll('button[data-vis]').forEach(b => b.onclick = () => { const i = +b.getAttribute('data-vis'); allList[i].published = !allList[i].published; saveMaster(); b.style.background = allList[i].published?'#059669':'#dc2626'; b.innerText = allList[i].published?'🌐 Sichtbar: Ja':'🚫 Sichtbar: Nein'; });
    m.querySelectorAll('button[data-wrt]').forEach(b => b.onclick = () => { const i = +b.getAttribute('data-wrt'); allList[i].interactive = !allList[i].interactive; saveMaster(); b.style.background = allList[i].interactive?'#0284c7':'#64748b'; b.innerText = allList[i].interactive?'✍️ Beschreibbar: Ja':'📄 Beschreibbar: Nein'; });
    m.querySelector('#v2SaveStick').onclick = () => {
      saveMaster();
      const payload = 'window.PTH_STICK_DATA = ' + JSON.stringify({ pth_doc_cats: localStorage.getItem('pth_doc_cats'), pth_hp_tabs: localStorage.getItem('pth_hp_tabs'), pth_hp_docs: localStorage.getItem('pth_hp_docs'), pth_target_email: localStorage.getItem('pth_target_email') }) + ';';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([payload], { type: 'application/javascript' })); a.download = 'pth_stick_daten.js'; a.click();
    };
  };
});


(function fixV2PositionAndMgr(){
  const box = document.getElementById('pthCoreV2Box');
  const links = document.querySelector('.links');
  if (!box || !links) { setTimeout(fixV2PositionAndMgr, 100); return; }

  // Direkt unter den QR-Button nach ganz oben verschieben, damit alles sofort sichtbar ist!
  const firstDetails = links.querySelector('details');
  if (firstDetails && box.nextElementSibling !== firstDetails) {
    links.insertBefore(box, firstDetails);
  }

  const btnMgr = document.getElementById('v2OpenMgr');
  const forms = window.PTH_ANHANG_FORMS || {};
  if (btnMgr && !btnMgr.getAttribute('data-bound')) {
    btnMgr.setAttribute('data-bound', '1');
    btnMgr.onclick = () => {
      document.getElementById('v2MgrModal')?.remove();
      const m = document.createElement('div'); m.id = 'v2MgrModal';
      m.style.cssText = 'position:fixed;inset:0;background:rgba(15,41,66,0.78);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

      const saved = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
      const allList = Object.keys(forms).map(k => {
        const f = forms[k], ex = saved.find(x => x.title === f.title) || {};
        return { title: f.title, insurer: f.insurer, cat: 'Formulare', category: 'Formulare', published: ex.published !== false, interactive: ex.interactive !== false, html: f.render([], '<div style="height:50px;"></div>') };
      });
      const sepaEx = saved.find(x => x.cat === 'SEPA-Abbuchungsauftrag') || {};
      allList.push({ title: 'SEPA-Lastschriftmandat (Abbuchungsauftrag)', insurer: 'Alle / Neutral', cat: 'SEPA-Abbuchungsauftrag', category: 'SEPA-Abbuchungsauftrag', published: sepaEx.published !== false, interactive: sepaEx.interactive !== false, html: '<h1 style="text-align:center;">SEPA-LASTSCHRIFTMANDAT</h1>' });

      const saveMaster = () => {
        localStorage.setItem('pth_hp_docs', JSON.stringify(allList));
        localStorage.setItem('pth_doc_cats', JSON.stringify(['Formulare', 'SEPA-Abbuchungsauftrag']));
        localStorage.setItem('pth_hp_tabs', JSON.stringify(['Formulare', 'SEPA-Abbuchungsauftrag']));
      };
      saveMaster();

      const rows = allList.map((d, idx) => `<tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:8px;font-weight:bold;color:#0f2942;">${d.title}</td>
        <td style="padding:8px;color:#475569;">${d.cat}</td>
        <td style="padding:8px;text-align:center;"><button type="button" data-vis="${idx}" style="padding:5px 10px;border:none;border-radius:4px;font-weight:bold;color:#fff;cursor:pointer;background:${d.published?'#059669':'#dc2626'};">${d.published?'🌐 Sichtbar: Ja':'🚫 Sichtbar: Nein'}</button></td>
        <td style="padding:8px;text-align:center;"><button type="button" data-wrt="${idx}" style="padding:5px 10px;border:none;border-radius:4px;font-weight:bold;color:#fff;cursor:pointer;background:${d.interactive?'#0284c7':'#64748b'};">${d.interactive?'✍️ Beschreibbar: Ja':'📄 Beschreibbar: Nein'}</button></td>
      </tr>`).join('');

      m.innerHTML = `<div style="background:#fff;border-radius:10px;padding:18px 22px;max-width:1050px;width:95vw;max-height:90vh;overflow-y:auto;">
        <div style="display:flex;align-items:center;gap:10px;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
          <h3 style="margin:0;color:#0f2942;font-size:16px;">🌐 Master-Verwaltung & Homepage-Freigabe (Ebene: Formulare)</h3>
          <button type="button" id="v2SaveStick" style="margin-left:auto;padding:8px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">💾 1-Klick auf Stick speichern</button>
          <button type="button" onclick="document.getElementById('v2MgrModal').remove()" style="padding:8px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>
        </div>
        <div style="margin-bottom:10px;display:flex;gap:8px;align-items:center;">
          <span style="font-weight:bold;font-size:12px;">📧 Empfänger-E-Mail:</span>
          <input id="v2MailInp" type="email" value="${localStorage.getItem('pth_target_email')||'thomas@petrik.co.at'}" style="flex:1;padding:6px;border:1px solid #0284c7;border-radius:4px;font-weight:bold;">
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr style="background:#0f2942;color:#fff;text-align:left;"><th style="padding:8px;">Formular</th><th style="padding:8px;">Ebene</th><th style="padding:8px;text-align:center;">Homepage Sichtbar</th><th style="padding:8px;text-align:center;">Online Beschreibbar</th></tr></thead><tbody>${rows}</tbody></table>
      </div>`;
      document.body.appendChild(m);

      m.querySelector('#v2MailInp').oninput = e => localStorage.setItem('pth_target_email', e.target.value.trim());
      m.querySelectorAll('button[data-vis]').forEach(b => b.onclick = () => { const i = +b.getAttribute('data-vis'); allList[i].published = !allList[i].published; saveMaster(); b.style.background = allList[i].published?'#059669':'#dc2626'; b.innerText = allList[i].published?'🌐 Sichtbar: Ja':'🚫 Sichtbar: Nein'; });
      m.querySelectorAll('button[data-wrt]').forEach(b => b.onclick = () => { const i = +b.getAttribute('data-wrt'); allList[i].interactive = !allList[i].interactive; saveMaster(); b.style.background = allList[i].interactive?'#0284c7':'#64748b'; b.innerText = allList[i].interactive?'✍️ Beschreibbar: Ja':'📄 Beschreibbar: Nein'; });
      m.querySelector('#v2SaveStick').onclick = () => {
        saveMaster();
        const payload = 'window.PTH_STICK_DATA = ' + JSON.stringify({ pth_doc_cats: localStorage.getItem('pth_doc_cats'), pth_hp_tabs: localStorage.getItem('pth_hp_tabs'), pth_hp_docs: localStorage.getItem('pth_hp_docs'), pth_target_email: localStorage.getItem('pth_target_email') }) + ';';
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([payload], { type: 'application/javascript' })); a.download = 'pth_stick_daten.js'; a.click();
      };
    };
  }
})();

(function restoreAllPthTools(){
  const box = document.getElementById('pthCoreV2Box');
  const docSel = document.getElementById('v2DocSel');
  const catSel = document.getElementById('v2CatSel');
  const inpBox = document.getElementById('v2Inputs');
  const sheetWrap = document.getElementById('v2SheetWrap');
  const rechts = document.querySelector('.rechts');
  if (!box || !docSel || !catSel || !inpBox || !sheetWrap || !rechts) { setTimeout(restoreAllPthTools, 120); return; }

  const forms = Object.assign({}, window.PTH_ANHANG_FORMS || {});
  const customSaved = JSON.parse(localStorage.getItem('pth_v2_custom_forms') || '{}');
  Object.keys(customSaved).forEach(k => {
    const cf = customSaved[k];
    forms[k] = {
      title: cf.title,
      insurer: cf.insurer || 'Eigene Vorlage',
      cat: 'Formulare',
      fields: cf.fields || ['Feld 1', 'Feld 2'],
      render: (v, sig) => `<div style="font-family:Arial,sans-serif;font-size:12.5px;line-height:1.5;color:#000;"><h2 style="border-bottom:2px solid #0f2942;padding-bottom:6px;">${cf.title}</h2>${(cf.fields||[]).map((lbl,i)=>`<p><b>${lbl}:</b> ${pthVal(v,i)||'____________________________'}</p>`).join('')}${cf.bodyText ? `<p style="margin-top:14px;">${cf.bodyText}</p>` : ''}<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:44px;"><div style="width:40%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum</div><div style="width:48%;text-align:right;">${sig}<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift</div></div></div></div>`
    };
  });

  // Aktionsleiste für die vermissten Funktionen (Neues Formular, PDF-Import, Formular bearbeiten/löschen)
  if (!document.getElementById('v2ExtraToolsBar')) {
    const toolsBar = document.createElement('div');
    toolsBar.id = 'v2ExtraToolsBar';
    toolsBar.style.cssText = 'display:flex;gap:5px;margin-bottom:8px;';
    toolsBar.innerHTML = `
      <button type="button" id="v2BtnNewForm" style="flex:1;padding:6px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;">➕ Neues Formular</button>
      <button type="button" id="v2BtnPdfImport" style="flex:1;padding:6px;background:#7c3aed;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;">📄 PDF-Import</button>
      <button type="button" id="v2BtnDelForm" style="padding:6px 9px;background:#dc2626;color:#fff;border:none;border-radius:4px;font-weight:bold;font-size:11px;cursor:pointer;" title="Eigenes Formular löschen">🗑</button>
    `;
    box.insertBefore(toolsBar, document.getElementById('v2OpenMgr'));

    // Neues Formular Designer
    document.getElementById('v2BtnNewForm').onclick = () => {
      const title = prompt('Titel des neuen Formulars:'); if (!title || !title.trim()) return;
      const fldsRaw = prompt('Welche Eingabefelder soll das Formular haben? (mit Beistrich trennen)', 'Name / Firma, Polizzennummer, Kennzeichen, Anmerkung, Ort / Datum');
      if (!fldsRaw) return;
      const bodyText = prompt('Optionaler Vertragstext / Vollmachtstext:', 'Hiermit bestätige ich die Richtigkeit meiner Angaben.');
      const key = '__custom_' + Date.now();
      const cs = JSON.parse(localStorage.getItem('pth_v2_custom_forms') || '{}');
      cs[key] = { title: title.trim(), fields: fldsRaw.split(',').map(x => x.trim()).filter(Boolean), bodyText: bodyText || '' };
      localStorage.setItem('pth_v2_custom_forms', JSON.stringify(cs));
      location.reload();
    };

    // PDF-Vorlagen-Importer (liest Textzeilen aus einer hochgeladenen PDF-Datei aus & macht sie sofort beschreibbar!)
    const pdfInp = document.createElement('input'); pdfInp.type = 'file'; pdfInp.accept = 'application/pdf'; pdfInp.style.display = 'none';
    document.body.appendChild(pdfInp);
    document.getElementById('v2BtnPdfImport').onclick = () => pdfInp.click();
    pdfInp.onchange = async () => {
      const file = pdfInp.files.item(0); if (!file) return;
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      let fullTxt = '';
      for (let p = 1; p <= pdf.numPages; p++) {
        const pg = await pdf.getPage(p);
        const tc = await pg.getTextContent();
        fullTxt += tc.items.map(i => i.str).join(' ') + '\n';
      }
      const lines = fullTxt.split(/[:\n]/).map(s => s.trim()).filter(s => s.length > 2 && s.length < 48).slice(0, 12);
      const key = '__custom_' + Date.now();
      const cs = JSON.parse(localStorage.getItem('pth_v2_custom_forms') || '{}');
      cs[key] = { title: file.name.replace(/\.pdf$/i, ''), fields: lines.length ? lines : ['Kunde / Firma', 'Polizzennummer', 'Datum'], bodyText: fullTxt.slice(0, 500) };
      localStorage.setItem('pth_v2_custom_forms', JSON.stringify(cs));
      alert('✅ PDF "' + file.name + '" eingelesen & als beschreibbares Formular angelegt!');
      location.reload();
    };

    document.getElementById('v2BtnDelForm').onclick = () => {
      const k = docSel.value;
      if (!k.startsWith('__custom_')) { alert('Standard-Formulare der Ebene "Formulare" sind geschützt. Du kannst nur selbst erstellte Formulare löschen.'); return; }
      const cs = JSON.parse(localStorage.getItem('pth_v2_custom_forms') || '{}');
      delete cs[k]; localStorage.setItem('pth_v2_custom_forms', JSON.stringify(cs));
      location.reload();
    };
  }

  // Dropdown sofort mit allen 9 Dokumenten + SEPA + Grüner Karte befüllen
  const st = { vals: {}, sig: '' };
  function drawSheet(k) {
    const f = forms[k]; if (!f) return;
    const sigHtml = st.sig ? `<img src="${st.sig}" style="max-height:66px;mix-blend-mode:multiply;background:transparent;">` : '<div style="height:52px;"></div>';
    sheetWrap.innerHTML = `<div class="blatt" style="background:#fff;width:210mm;min-height:297mm;padding:18mm 20mm;box-shadow:0 4px 18px rgba(0,0,0,.15);box-sizing:border-box;">${f.render(st.vals[k], sigHtml)}</div>`;
  }

  function updateView() {
    const k = docSel.value;
    if (forms[k]) {
      rechts.setAttribute('data-mode', 'v2');
      inpBox.style.display = 'block';
      if (!st.vals[k]) st.vals[k] = [];
      const f = forms[k];
      inpBox.innerHTML = `<div style="font-weight:bold;color:#991b1b;font-size:11.5px;margin-bottom:4px;">✍️ Eingabekonsole (${f.title}):</div>` +
        f.fields.map((lbl, i) => `<label style="display:block;font-size:11px;font-weight:bold;margin-top:5px;">${lbl}:</label><input type="text" data-i="${i}" value="${(st.vals[k][i]||'').replace(/"/g,'&quot;')}" style="width:100%;padding:5px;border:1px solid #94a3b8;border-radius:4px;font-size:12px;box-sizing:border-box;">`).join('');
      inpBox.querySelectorAll('input').forEach(el => { el.oninput = () => { st.vals[k][el.getAttribute('data-i')] = el.value; drawSheet(k); }; });
      drawSheet(k);
    } else if (k === '__sepa__') {
      rechts.removeAttribute('data-mode');
      inpBox.style.display = 'none';
      if (window.pthOpenSepa) window.pthOpenSepa();
    } else if (k === '__gk__') {
      rechts.removeAttribute('data-mode');
      inpBox.style.display = 'none';
      if (window.pthOpenGk) window.pthOpenGk();
    }
  }

  function rebuildList() {
    const fCat = catSel.value;
    docSel.innerHTML = '';
    if (fCat === '__ALL__' || fCat === 'Formulare') Object.keys(forms).forEach(k => docSel.add(new Option('📄 ' + forms[k].title, k)));
    if (fCat === '__ALL__' || fCat === 'SEPA-Abbuchungsauftrag') docSel.add(new Option('💳 SEPA-Lastschriftmandat (Abbuchungsauftrag)', '__sepa__'));
    if (fCat === '__ALL__' || fCat === 'Grüne Karte') docSel.add(new Option('🟢 Grüne Karte (Internationale Versicherungskarte)', '__gk__'));
    updateView();
  }

  catSel.onchange = rebuildList;
  docSel.onchange = updateView;
  rebuildList();
})();
