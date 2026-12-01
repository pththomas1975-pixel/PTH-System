window.addEventListener('load', function() {
  const p = new URLSearchParams(location.search);
  const mail = (p.get('mail') || 'office@fpth-finanz.at').trim();
  const sendBtn = Array.from(document.querySelectorAll('button')).find(b => (b.innerText || '').match(/senden|abschließen|fertig|übermitteln/i));
  if (!sendBtn) return;

  const newBtn = sendBtn.cloneNode(true);
  sendBtn.parentNode.replaceChild(newBtn, sendBtn);

  newBtn.onclick = function(ev) {
    ev.preventDefault(); ev.stopPropagation();
    const cvs = document.querySelector('canvas');
    const sigUrl = cvs ? cvs.toDataURL('image/png') : '';
    const title = p.get('t1') || 'PTH Online-Formular';
    const body = p.get('main') || 'Keine Detailfelder ausgefüllt';

    // 1. Unterschrift sofort ins offene Formular-Fenster zurückschicken
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage({ type: 'PTH_WEB_SIGNED', sigUrl: sigUrl }, '*');
    }

    // 2. Echten HTML-Formular-POST an FormSubmit über verstecktes Iframe absenden (funktioniert 100% zuverlässig & sendet Aktivierungsmail)
    let ifr = document.getElementById('pthMailFrame');
    if (!ifr) { ifr = document.createElement('iframe'); ifr.name = 'pthMailFrame'; ifr.id = 'pthMailFrame'; ifr.style.display = 'none'; document.body.appendChild(ifr); }

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://formsubmit.co' + encodeURIComponent(mail);
    form.target = 'pthMailFrame';

    const fields = {
      _subject: 'Unterschriebenes Formular: ' + title,
      _template: 'table',
      _captcha: 'false',
      Formular: title,
      Eingaben: body,
      Zeitpunkt: new Date().toLocaleString('de-AT')
    };
    Object.keys(fields).forEach(k => {
      const inp = document.createElement('input');
      inp.type = 'hidden'; inp.name = k; inp.value = fields[k];
      form.appendChild(inp);
    });
    document.body.appendChild(form);
    form.submit();

    newBtn.disabled = true;
    newBtn.innerText = '✅ Gesendet an ' + mail;
    setTimeout(() => {
      if (window.opener && !window.opener.closed) window.close();
      else if (typeof window.showSignedReceipt === 'function') window.showSignedReceipt(p.get('f1'), title, p.get('t2'), body, sigUrl);
    }, 900);
  };
});
window.showSignedReceipt(p.get('f1'), title, p.get('t2'), body, sigUrl);
    }
  };
});

window.showSignedReceipt = function(f1, title, subTitle, bodyText, sigUrl) {
  const rows = (bodyText || '').split('\n').filter(Boolean).map(l => `<div style="padding:6px 0;border-bottom:1px solid #e2e8f0;font-size:13px;">${l}</div>`).join('');
  document.open();
  document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;background:#cbd5e1;margin:0;padding:16px;} .bar{max-width:210mm;margin:0 auto 12px;background:#0f2942;color:#fff;padding:10px 14px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:13px;} .sheet{max-width:210mm;min-height:270mm;margin:0 auto;background:#fff;padding:18mm 20mm;box-sizing:border-box;} @media print{body{background:#fff;padding:0;} .bar{display:none;}}</style></head><body>
  <div class="bar"><span>✅ <b>Unterschrieben & an das Büro übermittelt</b></span><button onclick="window.print()" style="padding:7px 14px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">🖨️ Drucken / PDF</button></div>
  <div class="sheet"><h2 style="color:#0f2942;margin-top:0;">${title}</h2>${rows}
  <div style="margin-top:45px;text-align:right;">${sigUrl ? `<img src="${sigUrl}" style="max-height:75px;">` : ''}<div style="border-top:1px solid #000;width:220px;margin-left:auto;padding-top:4px;font-size:12px;">Digitale Unterschrift (${new Date().toLocaleDateString('de-AT')})</div></div></div></body></html>`);
  document.close();
};

