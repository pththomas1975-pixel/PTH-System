window.PthVault = {
  openDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("PthEncryptedArchiveDB", 1);
      r.onupgradeneeded = e => e.target.result.createObjectStore("vault", { keyPath: "id" });
      r.onsuccess = e => res(e.target.result); r.onerror = e => rej(e);
    });
  },
  async deriveKey(pw, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 120000, hash: "SHA-256" }, baseKey, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  },
  async encryptObj(obj, pw) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(pw, salt);
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
    return { salt: b64(salt), iv: b64(iv), data: b64(cipher) };
  },
  async decryptObj(pack, pw) {
    const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const key = await this.deriveKey(pw, fromB64(pack.salt));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(pack.iv) }, key, fromB64(pack.data));
    return JSON.parse(new TextDecoder().decode(plain));
  },
  async addEntry(entry, pw) {
    const encPack = await this.encryptObj(entry, pw);
    const db = await this.openDb();
    return new Promise(res => {
      const tx = db.transaction("vault", "readwrite");
      tx.objectStore("vault").put({ id: "doc_" + Date.now(), created: Date.now(), pack: encPack });
      tx.oncomplete = () => res();
    });
  },
  async getAllRaw() {
    const db = await this.openDb();
    return new Promise(res => { const r = db.transaction("vault", "readonly").objectStore("vault").getAll(); r.onsuccess = () => res(r.result || []); });
  },
  async deleteId(id) {
    const db = await this.openDb();
    return new Promise(res => { const tx = db.transaction("vault", "readwrite"); tx.objectStore("vault").delete(id); tx.oncomplete = () => res(); });
  }
};
window.addEventListener('DOMContentLoaded', function() {
  const unlockBtn = document.getElementById('unlockArchBtn');
  if (!unlockBtn) return;
  let currentPw = "", decryptedItems = [];

  async function loadVault() {
    const rawList = await window.PthVault.getAllRaw();
    decryptedItems = [];
    for (const row of rawList) {
      try { const obj = await window.PthVault.decryptObj(row.pack, currentPw); decryptedItems.push({ id: row.id, ...obj }); }
      catch (e) { throw new Error("Falsches Passwort"); }
    }
    document.getElementById('lockBox').style.display = 'none';
    document.getElementById('vaultBox').style.display = 'block';
    renderTable();
  }

  function renderTable() {
    const q = (document.getElementById('archSearch').value || '').toLowerCase();
    const tb = document.getElementById('archBody'); tb.innerHTML = '';
    const filtered = decryptedItems.filter(it => (it.title + ' ' + it.kunde + ' ' + it.filiale + ' ' + it.date).toLowerCase().includes(q));
    if (!filtered.length) { tb.innerHTML = '<tr><td colspan="5" style="color:#94a3b8; text-align:center;">Keine verschlüsselten Dokumente im Tresor gefunden.</td></tr>'; return; }
    filtered.reverse().forEach(it => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${it.date}</td><td><b>${it.title}</b></td><td>${it.kunde || '-'}</td><td>${it.filiale}</td><td></td>`;
      const tdAct = tr.lastElementChild;
      const bOpen = document.createElement('button'); bOpen.className = 'btn b-blue'; bOpen.innerText = '📄 PDF öffnen'; bOpen.style.marginRight = '6px';
      bOpen.onclick = () => { const w = window.open(''); w.document.write('<iframe src="' + it.pdfData + '" style="width:100%;height:100vh;border:none;"></iframe>'); };
      const bDel = document.createElement('button'); bDel.className = 'btn b-red'; bDel.innerText = '🗑';
      bDel.onclick = async () => { if (confirm('Dokument endgültig aus dem DSGVO-Archiv löschen?')) { await window.PthVault.deleteId(it.id); await loadVault(); } };
      tdAct.appendChild(bOpen); tdAct.appendChild(bDel); tb.appendChild(tr);
    });
  }

  unlockBtn.onclick = async () => {
    const pw = document.getElementById('masterPw').value;
    if (!pw) return alert('Bitte Master-Passwort eingeben.');
    currentPw = pw;
    try { await loadVault(); } catch (e) { alert('❌ Falsches Master-Passwort! Entschlüsselung fehlgeschlagen.'); }
  };
  document.getElementById('masterPw').onkeydown = e => { if (e.key === 'Enter') unlockBtn.click(); };
  document.getElementById('archSearch').onkeyup = renderTable;
  document.getElementById('expVaultBtn').onclick = async () => {
    const raw = await window.PthVault.getAllRaw();
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(raw)], { type: 'application/json' }));
    a.download = 'PTH-Archiv-Tresor_' + new Date().toISOString().slice(0,10) + '.pthvault'; a.click();
  };
  document.getElementById('impVaultBtn').onclick = () => document.getElementById('impVaultFile').click();
  document.getElementById('impVaultFile').onchange = async e => {
    const f = e.target.files.item(0); if (!f) return;
    const arr = JSON.parse(await f.text()), db = await window.PthVault.openDb();
    const tx = db.transaction("vault", "readwrite"); arr.forEach(item => tx.objectStore("vault").put(item));
    tx.oncomplete = async () => { await loadVault(); alert('✅ Verschlüsseltes Tresor-Backup geladen!'); };
  };
});

// Buttons "🗄️ Kundenakt im Tresor sichern" & "🔐 Archiv öffnen" im PDF-Portal (formular.html) einbauen
window.addEventListener('load', function() {
  const bar = document.querySelector('.links > div');
  if (!bar || document.getElementById('pthArchBtns')) return;
  const row = document.createElement('div'); row.id = 'pthArchBtns'; row.style.cssText = 'display:grid; grid-template-columns:1.4fr 1fr; gap:5px; margin-top:6px; padding-top:6px; border-top:1px dashed #93c5fd;';
  const bSaveArch = document.createElement('button'); bSaveArch.type = 'button'; bSaveArch.innerText = '🗄️ Kundenakt im Tresor sichern';
  bSaveArch.style.cssText = 'padding:7px 4px; background:#0f172a; color:#38bdf8; border:1px solid #38bdf8; border-radius:4px; font-weight:bold; font-size:11px; cursor:pointer;';
  const bOpenArch = document.createElement('button'); bOpenArch.type = 'button'; bOpenArch.innerText = '🔐 Tresor öffnen';
  bOpenArch.style.cssText = 'padding:7px 4px; background:#334155; color:#fff; border:none; border-radius:4px; font-weight:bold; font-size:11px; cursor:pointer;';

  bSaveArch.onclick = async () => {
    const pages = Array.from(document.querySelectorAll('.rechts > div > div, .blatt')).filter(el => el.offsetParent !== null);
    if (!window.jspdf || !window.html2canvas || !pages.length) return alert('PDF-Modul lädt noch, bitte 2 Sek. warten.');
    const kunde = prompt('Kundenname / Kennzeichen für die Archiv-Suche eingeben:');
    if (kunde === null) return;
    const pw = prompt('🔐 Archiv-Master-Passwort zum AES-256 Verschlüsseln eingeben:\n(Wichtig: Dieses Passwort merken – ohne Passwort kein Zugriff!)');
    if (!pw) return;

    const { jsPDF } = window.jspdf, pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();
      const cv = await html2canvas(pages.item(i), { scale: 1.5, useCORS: true });
      pdf.addImage(cv.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, 210, 297);
    }
    const sel = document.querySelector('.links select'), dokName = sel ? sel.options.item(sel.selectedIndex).text : 'PTH Dokument';
    const stSel = document.getElementById('pthStandortMode'), fil = stSel ? stSel.options.item(stSel.selectedIndex).text : 'Standort 1';
    await window.PthVault.addEntry({ title: dokName, kunde: kunde.trim(), filiale: fil, date: new Date().toLocaleString('de-AT'), pdfData: pdf.output('datauristring') }, pw);
    alert('✅ Dokument wurde mit AES-256-GCM verschlüsselt im DSGVO-Archiv abgelegt!');
  };
  bOpenArch.onclick = () => window.open('archiv.html', '_blank');
  row.appendChild(bSaveArch); row.appendChild(bOpenArch); bar.appendChild(row);
});

// Automatische oder manuelle Archiv-Abfrage, sobald eine Handy-Unterschrift eintrifft
window.addEventListener('load', function() {
  let lastSigSrc = '';
  setInterval(async function() {
    const s = document.getElementById('sigOnDoc');
    if (!s || !s.src || s.style.display !== 'block' || s.src === lastSigSrc) return;
    lastSigSrc = s.src;

    const mode = localStorage.getItem('pth_arch_mode') || 'manual';
    if (mode !== 'auto') {
      if (!confirm('✍️ Neue Kundenunterschrift eingetroffen!\n\nMöchtest du dieses unterschriebene Dokument jetzt verschlüsselt im DSGVO-Archiv speichern?')) return;
    }

    const pages = Array.from(document.querySelectorAll('.rechts > div > div, .blatt')).filter(el => el.offsetParent !== null);
    if (!window.jspdf || !window.html2canvas || !pages.length) return;

    let pw = sessionStorage.getItem('pth_arch_sess_pw') || '';
    if (!pw) {
      pw = prompt('🔐 Archiv-Master-Passwort zum AES-256 Verschlüsseln eingeben:');
      if (!pw) return;
      sessionStorage.setItem('pth_arch_sess_pw', pw);
    }

    // Kundenname automatisch aus Formularfeldern ermitteln (oder kurz abfragen)
    const inh = (window.pthSepaData && window.pthSepaData.inhaber) ? window.pthSepaData.inhaber : '';
    const kz = document.getElementById('i_t4') ? document.getElementById('i_t4').value.trim() : '';
    const kunde = inh || kz || prompt('Kundenname / Kennzeichen für das Archiv:', 'Kunde') || 'Kunde';

    const { jsPDF } = window.jspdf, pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();
      const cv = await html2canvas(pages.item(i), { scale: 1.5, useCORS: true });
      pdf.addImage(cv.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, 210, 297);
    }
    const sel = document.querySelector('.links select'), dokName = sel ? sel.options.item(sel.selectedIndex).text : 'PTH Dokument';
    const stSel = document.getElementById('pthStandortMode'), fil = stSel ? stSel.options.item(stSel.selectedIndex).text : 'Standort 1';

    await window.PthVault.addEntry({ title: dokName, kunde: kunde, filiale: fil, date: new Date().toLocaleString('de-AT'), pdfData: pdf.output('datauristring') }, pw);
    alert('✅ Unterschriebenes Dokument "' + dokName + '" wurde automatisch AES-256-verschlüsselt im DSGVO-Archiv gesichert!');
  }, 800);
});

window.addEventListener('DOMContentLoaded', function() {
  const expBtn = document.getElementById('expVaultBtn');
  if (!expBtn || document.getElementById('pthKeyExportBtn')) return;
  const bKey = document.createElement('button'); bKey.id = 'pthKeyExportBtn'; bKey.className = 'btn b-green';
  bKey.innerText = '🔑 Tresor-Notfallschlüssel sichern';
  bKey.onclick = () => {
    const pw = document.getElementById('masterPw').value;
    if (!pw) return alert('Bitte zuerst oben einloggen.');
    const blob = new Blob(['PTH-TRESOR-NOTFALLSCHLUESSEL\nPasswort: ' + pw + '\nErstellt am: ' + new Date().toLocaleString('de-AT')], { type: 'text/plain;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'PTH-Tresor-Notfallschluessel.txt'; a.click();
    alert('✅ Notfallschlüssel heruntergeladen! Bitte diese Datei sicher auf deinem USB-Stick oder im Safe verwahren.');
  };
  expBtn.parentNode.insertBefore(bKey, expBtn);
});

window.addEventListener('DOMContentLoaded', function() {
  const origAdd = window.PthVault.addEntry.bind(window.PthVault);
  window.PthVault.addEntry = async function(entry, pw) {
    const recPin = localStorage.getItem('pth_recovery_pin') || 'PTH-NOTFALL-2026';
    const recPack = await this.encryptObj(entry, recPin);
    const encPack = await this.encryptObj(entry, pw);
    const db = await this.openDb();
    return new Promise(res => {
      const tx = db.transaction("vault", "readwrite");
      tx.objectStore("vault").put({ id: "doc_" + Date.now(), created: Date.now(), pack: encPack, recPack: recPack });
      tx.oncomplete = () => res();
    });
  };

  const rBtn = document.getElementById('resetVaultPwBtn');
  if (rBtn) {
    rBtn.onclick = async () => {
      const savedPin = localStorage.getItem('pth_recovery_pin') || 'PTH-NOTFALL-2026';
      const pin = prompt('🔐 Bitte deinen persönlichen Recovery-Code (PUK) eingeben:');
      if (pin !== savedPin) { if (pin !== null) alert('❌ Falscher Recovery-Code!'); return; }
      const newPw = prompt('✅ Code bestätigt! Bitte jetzt ein NEUES Tresor-Master-Passwort festlegen:');
      if (!newPw || !newPw.trim()) return;

      const rawList = await window.PthVault.getAllRaw();
      const db = await window.PthVault.openDb();
      let count = 0;
      for (const row of rawList) {
        if (!row.recPack) continue;
        const plainObj = await window.PthVault.decryptObj(row.recPack, savedPin);
        row.pack = await window.PthVault.encryptObj(plainObj, newPw.trim());
        await new Promise(res => { const tx = db.transaction("vault", "readwrite"); tx.objectStore("vault").put(row); tx.oncomplete = () => res(); });
        count++;
      }
      sessionStorage.setItem('pth_arch_sess_pw', newPw.trim());
      alert('✅ Tresor-Passwort erfolgreich zurückgesetzt! (' + count + ' Dokumente auf das neue Passwort umgeschlüsselt). Bitte jetzt mit dem neuen Passwort einloggen.');
    };
  }
});

window.addEventListener('DOMContentLoaded', function() {
  const origAdd = window.PthVault.addEntry.bind(window.PthVault);
  window.PthVault.addEntry = async function(entry, pw) {
    const recPin = localStorage.getItem('pth_recovery_pin') || 'PTH-NOTFALL-2026';
    const recPack = await this.encryptObj(entry, recPin);
    const encPack = await this.encryptObj(entry, pw);
    const db = await this.openDb();
    return new Promise(res => {
      const tx = db.transaction("vault", "readwrite");
      tx.objectStore("vault").put({ id: "doc_" + Date.now(), created: Date.now(), pack: encPack, recPack: recPack });
      tx.oncomplete = () => res();
    });
  };

  const rBtn = document.getElementById('resetVaultPwBtn');
  if (rBtn) {
    rBtn.onclick = async () => {
      const savedPin = localStorage.getItem('pth_recovery_pin') || 'PTH-NOTFALL-2026';
      const pin = prompt('🔐 Bitte deinen persönlichen Recovery-Code (PUK) eingeben:');
      if (pin !== savedPin) { if (pin !== null) alert('❌ Falscher Recovery-Code!'); return; }
      const newPw = prompt('✅ Code bestätigt! Bitte jetzt ein NEUES Tresor-Master-Passwort festlegen:');
      if (!newPw || !newPw.trim()) return;

      const rawList = await window.PthVault.getAllRaw();
      const db = await window.PthVault.openDb();
      let count = 0;
      for (const row of rawList) {
        if (!row.recPack) continue;
        const plainObj = await window.PthVault.decryptObj(row.recPack, savedPin);
        row.pack = await window.PthVault.encryptObj(plainObj, newPw.trim());
        await new Promise(res => { const tx = db.transaction("vault", "readwrite"); tx.objectStore("vault").put(row); tx.oncomplete = () => res(); });
        count++;
      }
      sessionStorage.setItem('pth_arch_sess_pw', newPw.trim());
      alert('✅ Tresor-Passwort erfolgreich zurückgesetzt! (' + count + ' Dokumente auf das neue Passwort umgeschlüsselt). Bitte jetzt mit dem neuen Passwort einloggen.');
    };
  }
});


window.addEventListener('load', function() {
  document.addEventListener('click', function(ev) {
    const btn = ev.target.closest('button');
    if (!btn) return;
    const txt = (btn.innerText || '').trim();
    if (txt.includes('Tresor') && txt.match(/sichern|export|backup/i) && !txt.includes('Kundenakt im Tresor sichern')) {
      alert('🔐 DSGVO-SICHERHEITSHINWEIS:\n\nBitte speichern Sie dieses Tresor-Backup ausschließlich im getrennten Ordner:\n👉 „PTH-Tresor-Backups“ (außerhalb von PTH-System)!\n\nNiemals in „PTH-System“ speichern, damit keine Kundendaten über GitHub hochgeladen werden.');
    }
  }, true);
});
