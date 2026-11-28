(function() {
  // 1. Vollbild-Sperrschild auf internen Seiten (formular.html), solange keine aktive Sitzung vorliegt
  const isStaffPage = window.location.pathname.toLowerCase().includes('formular.html');
  if (isStaffPage && sessionStorage.getItem('pth_ma_auth') !== '1') {
    document.documentElement.style.visibility = 'hidden';
    window.addEventListener('DOMContentLoaded', async function() {
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:#0f172a;color:#fff;z-index:999999;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;visibility:visible;';
      overlay.innerHTML = '<div style="background:#1e293b;padding:28px;border-radius:12px;max-width:360px;width:90%;text-align:center;border:1px solid #334155;">' +
        '<h2 style="margin:0 0 10px;font-size:18px;color:#38bdf8;">🔒 Geschützter PTH-Bereich</h2>' +
        '<p style="font-size:12px;color:#94a3b8;margin-bottom:14px;">Bitte Mitarbeiter-Passwort eingeben:</p>' +
        '<input type="password" id="pthGatePw" style="width:100%;padding:10px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;margin-bottom:10px;box-sizing:border-box;">' +
        '<button id="pthGateBtn" style="width:100%;padding:10px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Entsperren</button>' +
        '<div id="pthGateMsg" style="color:#f87171;font-size:12px;margin-top:8px;"></div></div>';
      document.body.appendChild(overlay);

      let fails = parseInt(sessionStorage.getItem('pth_fails') || '0', 10);
      const checkPw = () => {
        const lockUntil = parseInt(sessionStorage.getItem('pth_lock_until') || '0', 10);
        if (Date.now() < lockUntil) {
          document.getElementById('pthGateMsg').innerText = '⏳ Zu viele Fehlversuche. Bitte ' + Math.ceil((lockUntil - Date.now())/1000) + ' Sek. warten.';
          return;
        }
        const val = document.getElementById('pthGatePw').value;
        const expected = localStorage.getItem('pth_ma_pw') || 'PTH2026';
        if (val === expected) {
          sessionStorage.setItem('pth_ma_auth', '1');
          sessionStorage.setItem('pth_fails', '0');
          overlay.remove();
          document.documentElement.style.visibility = 'visible';
        } else {
          fails++;
          sessionStorage.setItem('pth_fails', fails);
          if (fails >= 3) {
            sessionStorage.setItem('pth_lock_until', Date.now() + 60000);
            document.getElementById('pthGateMsg').innerText = '🚫 3 Fehlversuche – 60 Sekunden gesperrt!';
          } else {
            document.getElementById('pthGateMsg').innerText = '❌ Falsches Passwort (' + fails + '/3)';
          }
        }
      };
      document.getElementById('pthGateBtn').onclick = checkPw;
      document.getElementById('pthGatePw').onkeydown = e => { if (e.key === 'Enter') checkPw(); };
    });
  }

  // 2. Auto-Logout nach 15 Minuten Inaktivität (Schutz bei unbeaufsichtigtem Büro-PC)
  let idleTimer;
  const resetIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (sessionStorage.getItem('pth_ma_auth') === '1') {
        sessionStorage.removeItem('pth_ma_auth');
        sessionStorage.removeItem('pth_arch_sess_pw');
        if (isStaffPage) location.reload();
      }
    }, 15 * 60 * 1000);
  };
  ['mousemove', 'keydown', 'click', 'touchstart'].forEach(ev => window.addEventListener(ev, resetIdle, { passive: true }));
  resetIdle();
})();

window.pthSha256 = async function(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
};

window.addEventListener('DOMContentLoaded', function() {
  const szLoginBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Öffnen' && b.closest('.sz-box'));
  const szPwInp = szLoginBtn ? szLoginBtn.closest('.sz-box').querySelector('input[type="password"]') : null;
  if (!szLoginBtn || !szPwInp) return;

  const cleanBtn = szLoginBtn.cloneNode(true);
  szLoginBtn.parentNode.replaceChild(cleanBtn, szLoginBtn);

  let szFails = parseInt(sessionStorage.getItem('pth_sz_fails') || '0', 10);
  const verifySz = async () => {
    const lockUntil = parseInt(sessionStorage.getItem('pth_sz_lock') || '0', 10);
    if (Date.now() < lockUntil) {
      alert('⏳ Zu viele Fehlversuche. Bitte noch ' + Math.ceil((lockUntil - Date.now())/1000) + ' Sekunden warten.');
      return;
    }
    const val = szPwInp.value;
    const hVal = await window.pthSha256(val);
    const customSaved = localStorage.getItem('pth_sz_custom_pw');
    const defaultHash = "9c3a74957a29098c9961f47b83164d26825551a946476f750317c8d8404f5b4a";

    if ((customSaved && val === customSaved) || (!customSaved && hVal === defaultHash)) {
      sessionStorage.setItem('pth_sz_fails', '0');
      szPwInp.value = '';
      if (typeof openSzPanel === 'function') openSzPanel();
      else {
        const loginBox = cleanBtn.closest('.sz-box');
        if (loginBox) loginBox.style.display = 'none';
        document.querySelectorAll('.sz-box').forEach(b => { if (b !== loginBox && !b.closest('#vbModal')) b.style.display = 'block'; });
      }
    } else {
      szFails++;
      sessionStorage.setItem('pth_sz_fails', szFails);
      if (szFails >= 3) {
        sessionStorage.setItem('pth_sz_lock', Date.now() + 60000);
        alert('🚫 3 Fehlversuche! Der Systemzentralen-Login ist für 60 Sekunden gesperrt.');
      } else {
        alert('❌ Falsches Passwort! (' + szFails + '/3)');
      }
    }
  };

  cleanBtn.onclick = verifySz;
  szPwInp.onkeydown = e => { if (e.key === 'Enter') verifySz(); };
});
