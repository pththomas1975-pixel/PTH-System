window.addEventListener('DOMContentLoaded', () => {
  // Auf der Homepage (index.html) strikt nur freigegebene Gruppen (pth_hp_tabs) & aktive Formulare (published !== false) anzeigen
  if (window.PTH_STICK_DATA) {
    const sd = window.PTH_STICK_DATA;
    const allCats = JSON.parse(sd.pth_doc_cats || localStorage.getItem('pth_doc_cats') || '["KFZ Zulassungsformulare","Allgemeine Versicherungsformulare"]');
    const hid = JSON.parse(sd.pth_hp_hidden_folders || localStorage.getItem('pth_hp_hidden_folders') || '[]');
    const activeTabs = allCats.filter(g => g && !g.startsWith('Grüne Karte') && !hid.includes(g));
    localStorage.setItem('pth_hp_tabs', JSON.stringify(activeTabs));

    const rawDocs = JSON.parse(sd.pth_hp_docs || localStorage.getItem('pth_hp_docs') || '[]');
    const activeDocs = rawDocs.filter(d => d && d.published !== false && activeTabs.includes(d.cat || d.category));
    localStorage.setItem('pth_hp_docs', JSON.stringify(activeDocs));
  }
});
