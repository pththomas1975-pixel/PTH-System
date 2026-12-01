window.pthRefreshStudio = function() {
  const catSel = document.querySelector('.links > div select');
  if (catSel && typeof catSel.onchange === 'function') catSel.onchange();
};

window.addEventListener('load', () => {
  // 1. Grüne Karten sauber unter "Grüne Karte" (Singular, wie gruene_karte_seed.js) belassen & Allianz/WSTV aus PthFormsDB entfernen
  const r = indexedDB.open('PthFormsDB', 1);
  r.onupgradeneeded = e => e.target.result.createObjectStore('f', { keyPath: 'name' });
  r.onsuccess = e => {
    const tx = e.target.result.transaction('f', 'readwrite');
    const st = tx.objectStore('f');
    Object.keys(window.PTH_GK_PDF_MAP || {}).forEach(k => st.put({ name: k, category: 'Grüne Karte', docType: 'greencard', pageFmt: 'a4p', blocks: [] }));
    st.getAll().onsuccess = ev => {
      (ev.target.result || []).forEach(d => {
        const n = d.name || '';
        if (n.startsWith('Allianz – ') || n.startsWith('Wiener Städtische – ') || n.startsWith('PTH – Betreuerwechsel') || d.category === 'Grüne Karten') {
          st.delete(n);
        }
      });
    };
    tx.oncomplete = () => setTimeout(window.pthRefreshStudio, 200);
  };
});
