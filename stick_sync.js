(function() {
  const sd = window.PTH_STICK_DATA;
  if (!sd || typeof sd !== 'object') return;
  Object.keys(sd).forEach(k => {
    if (k === 'pth_forms_db' || k === 'pth_gk_pdfs') return;
    if (sd[k] !== undefined && sd[k] !== null && sd[k] !== '') {
      localStorage.setItem(k, typeof sd[k] === 'string' ? sd[k] : JSON.stringify(sd[k]));
    }
  });
  if (Array.isArray(sd.pth_forms_db)) {
    const tr = JSON.parse(localStorage.getItem('pth_deleted_docs') || '[]');
    const r = indexedDB.open('PthFormsDB', 1);
    r.onupgradeneeded = e => e.target.result.createObjectStore('f', { keyPath: 'name' });
    r.onsuccess = e => {
      const tx = e.target.result.transaction('f', 'readwrite');
      const st = tx.objectStore('f');
      sd.pth_forms_db.forEach(item => { if (!tr.includes(item.name)) st.put(item); });
      tx.oncomplete = () => { if (typeof window.pthRefreshStudio === 'function') window.pthRefreshStudio(); };
    };
  }
})();
