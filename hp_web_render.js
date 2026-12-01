window.renderSyncedDocsOnHomepage = function() {
  const grid = document.getElementById('docGrid');
  if (!grid) return;
  const sd = window.PTH_STICK_DATA || {};
  const parseArr = (v, fb) => { if (Array.isArray(v)) return v; try { const p = JSON.parse(v); return Array.isArray(p) ? p : fb; } catch(e) { return fb; } };
  const tabs = parseArr(localStorage.getItem('pth_hp_tabs') || sd.pth_hp_tabs, ["KFZ & Zulassung","SEPA-Abbuchungsauftrag","Allgemein"]);
  const docs = parseArr(localStorage.getItem('pth_hp_docs') || sd.pth_hp_docs, []);
  

  // Bestehende Tab-Leiste & Dokumentenkarten mit den synchronisierten Ordnern + Formularen befüllen
  Array.from(grid.parentNode.children).forEach(el => { if (el !== grid && el.id !== 'pthLiveTabBar' && el.querySelectorAll('button').length) el.style.display = 'none'; });

  let bar = document.getElementById('pthLiveTabBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'pthLiveTabBar';
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;';
    grid.parentNode.insertBefore(bar, grid);
  }
  const activeTab = bar.getAttribute('data-active') || 'Alle Dokumente';
  const allTabs = ['Alle Dokumente', ...tabs];
  bar.innerHTML = allTabs.map(t => `<button type="button" data-t="${t}" style="padding:7px 14px;border-radius:8px;border:1px solid #0f2942;font-weight:bold;font-size:13px;cursor:pointer;background:${t===activeTab?'#0f2942':'#fff'};color:${t===activeTab?'#fff':'#0f2942'};">${t==='Alle Dokumente'?'📂 Alle Dokumente':'📁 '+t}</button>`).join('');
  bar.querySelectorAll('button').forEach(b => { b.onclick = () => { bar.setAttribute('data-active', b.getAttribute('data-t')); window.renderSyncedDocsOnHomepage(); }; });

  const list = activeTab === 'Alle Dokumente' ? docs : docs.filter(d => (d.cat || '').trim() === activeTab.trim());
  grid.innerHTML = list.map(d => `<div style="display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:12px 16px;margin-bottom:8px;width:100%;">
    <div><span style="font-size:11px;background:#e0f2fe;color:#0369a1;padding:2px 7px;border-radius:4px;font-weight:bold;">📁 ${d.cat||'Allgemein'}</span>
    <div style="font-weight:bold;color:#0f2942;font-size:14.5px;margin-top:4px;">${d.interactive!==false?'✍️':'📄'} ${d.title}</div>
    <div style="font-size:12px;color:#64748b;">${d.interactive!==false?'Online ausfüllbar, QR-Unterschrift & Mailversand':'Ansicht & PDF-Download'}</div></div>
    <button type="button" data-open="${d.title.replace(/"/g,'&quot;')}" style="padding:8px 14px;background:#0284c7;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;">${d.interactive!==false?'Online ausfüllen →':'Öffnen / Drucken →'}</button>
  </div>`).join('');

  grid.querySelectorAll('button[data-open]').forEach(b => {
    b.onclick = () => {
      const item = docs.find(x => x.title === b.getAttribute('data-open'));
      if (item && item.data) {
        const htmlContent = decodeURIComponent(item.data.slice(item.data.indexOf(',') + 1));
        const w = window.open('', '_blank');
        if (w) { w.document.open(); w.document.write(htmlContent); w.document.close(); }
      }
    };
  });
};
window.addEventListener('DOMContentLoaded', () => { window.renderSyncedDocsOnHomepage(); setInterval(window.renderSyncedDocsOnHomepage, 1200); });


window.addEventListener('load', function() {
  setInterval(function() {
    document.querySelectorAll('button, a').forEach(el => {
      const txt = (el.innerText || '').trim();
      if (!el.closest('#pthLiveTabBar') && (txt === 'KFZ Zulassung' || txt === 'Kfz-Zulassung' || txt === 'Schadensmeldung' || txt === 'Vollmachten')) {
        el.style.display = 'none';
      }
    });
  }, 200);
});

window.addEventListener('DOMContentLoaded', function() {
  if (typeof window.pthInjectWebQrSigner !== 'function') return;
  const docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]');
  let changed = false;
  docs.forEach(d => {
    if (d.interactive !== false && d.data && d.data.startsWith('data:text/html')) {
      const raw = decodeURIComponent(d.data.slice(d.data.indexOf(',') + 1));
      d.data = 'data:text/html;charset=utf-8,' + encodeURIComponent(window.pthInjectWebQrSigner(raw));
      changed = true;
    }
  });
  if (changed) localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
});


window.addEventListener('load', function() {
  // Sicherstellen, dass im Ordner SEPA-Abbuchungsauftrag auf der Homepage immer das interaktive SEPA-Mandat liegt
  setTimeout(function() {
    let docs = [];
    try { docs = JSON.parse(localStorage.getItem('pth_hp_docs') || '[]'); } catch(e) {}
    const hasSepa = docs.some(d => (d.cat === 'SEPA-Abbuchungsauftrag' || d.category === 'SEPA-Abbuchungsauftrag') && (d.data || d.dataUrl));
    if (!hasSepa && typeof window.buildFullSepaWebHtml === 'function') {
      let h = window.buildFullSepaWebHtml(true);
      if (typeof window.pthInjectWebQrSigner === 'function') h = window.pthInjectWebQrSigner(h);
      docs.push({ title: 'SEPA-Lastschriftmandat (Alle Versicherer)', cat: 'SEPA-Abbuchungsauftrag', data: 'data:text/html;charset=utf-8,' + encodeURIComponent(h), interactive: true });
      localStorage.setItem('pth_hp_docs', JSON.stringify(docs));
      location.reload();
    }
  }, 300);
});
