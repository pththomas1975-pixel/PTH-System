(function(){
  const links = document.querySelector('.links');
  if (!links || document.getElementById('pthCleanControlSec')) return;

  const box = document.createElement('div');
  box.id = 'pthCleanControlSec';
  box.style.cssText = 'background:#f8fafc;border:1px solid #94a3b8;border-radius:6px;padding:10px;margin:8px 0;';
  box.innerHTML = `
    <div style="font-weight:bold;color:#0f2942;font-size:12.5px;margin-bottom:6px;">📂 3. Formular- & Master-Steuerung</div>
    <select id="pthCleanCatSel" style="width:100%;padding:6px;border-radius:4px;border:1px solid #94a3b8;font-weight:bold;font-size:12px;margin-bottom:6px;background:#fff;">
      <option value="__ALL__">📂 Alle Gruppen anzeigen</option>
      <option value="Formulare">Formulare</option>
      <option value="SEPA-Abbuchungsauftrag">SEPA-Abbuchungsauftrag</option>
    </select>
    <div style="display:flex;gap:5px;align-items:center;">
      <select id="pthCleanDocSel" style="flex:1;padding:6px;border-radius:4px;border:1px solid #0284c7;font-weight:bold;font-size:12px;background:#fff;"></select>
      <button type="button" style="display:none;">🗑 Löschen</button>
    </div>
    <div id="pthPubRow" style="margin-top:8px;">
      <button type="button" onclick="window.pthOpenMasterVerwaltung && window.pthOpenMasterVerwaltung()" style="width:100%;padding:9px 10px;background:#0f2942;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:12px;cursor:pointer;">🌐 Verwaltung, Homepage-Freigabe & 1-Klick Speicher</button>
    </div>
  `;

  const details = links.querySelectorAll('details');
  const afterEl = details.length >= 2 ? details.item(1) : links.children.item(2);
  links.insertBefore(box, afterEl ? afterEl.nextSibling : null);

  window.pthOpenMasterVerwaltung = function() {
    let m = document.getElementById('pthHpMgrModal');
    if (m) { m.style.display = 'flex'; return; }
    m = document.createElement('div'); m.id = 'pthHpMgrModal';
    m.style.cssText = 'display:flex;position:fixed;inset:0;background:rgba(15,41,66,0.75);z-index:9999;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `<div style="background:#fff;border-radius:10px;padding:18px 22px;max-width:1180px;width:95vw;max-height:92vh;overflow-y:auto;box-shadow:0 10px 30px rgba(0,0,0,0.35);">
      <div style="display:flex;align-items:center;gap:10px;border-bottom:2px solid #e2e8f0;padding-bottom:10px;margin-bottom:10px;">
        <h3 style="margin:0;color:#0f2942;font-size:16px;">🌐 Master-Verwaltung & Homepage-Freigabe</h3>
        <button type="button" onclick="document.getElementById('pthHpMgrModal').style.display='none'" style="padding:7px 13px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Schließen</button>
      </div>
      <div style="background:#f8fafc;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px;">
        <div style="display:flex;gap:6px;"><input type="text" placeholder="Neue Ebene anlegen..." style="flex:1;padding:6px;border:1px solid #94a3b8;border-radius:4px;"><button type="button" style="padding:6px 12px;background:#0f2942;color:#fff;border:none;border-radius:4px;font-weight:bold;cursor:pointer;">+ Ebene</button></div>
      </div>
    </div>`;
    document.body.appendChild(m);
  };
})();
