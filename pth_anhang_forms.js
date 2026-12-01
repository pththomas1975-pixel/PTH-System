window.pthVal = function(a, i) { return (Array.isArray(a) && a[i] != null) ? String(a[i]) : ''; };
window.PTH_ANHANG_FORMS = {
  '__ws_vn_58me102__': {
    title: 'Wiener Städtische – Änderung von VersicherungsnehmerInnen (58ME102)',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Änderung per (Datum)', 'Zu Polizzennummer', 'Eintretend 1 (Titel, Vorname, Familienname)', 'Eintretend 1 (Geburtsdatum, Straße, PLZ, Ort)', 'Eintretend 2 (Name, Geburtsdatum, Adresse)', 'Austretend 1 (Titel, Vorname, Familienname)', 'Austretend 1 (Geburtsdatum, Straße, PLZ, Ort)', 'Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:12px;line-height:1.45;color:#000;">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #b91c1c;padding-bottom:6px;margin-bottom:12px;"><strong style="font-size:16px;">Änderung von VersicherungsnehmerInnen</strong><div style="text-align:right;"><strong style="color:#b91c1c;font-size:14px;">WIENER STÄDTISCHE</strong><br><span style="font-size:10px;color:#334155;">VIENNA INSURANCE GROUP · 58ME102 (20.03)</span></div></div>' +
        '<p><b>per:</b> ' + (pthVal(v,0)||'____________') + ' &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <b>zu Polizzennummer:</b> ' + (pthVal(v,1)||'____________________') + '</p>' +
        '<div style="border:1px solid #64748b;padding:9px;margin-bottom:10px;"><div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;margin-bottom:7px;">Folgende Personen treten in die Versicherung ein oder bleiben VersicherungsnehmerInnen</div><b>1. Person (Titel, Vorname, Familienname):</b> ' + pthVal(v,2) + '<br><b>Geburtsdatum, Straße, PLZ, Ort:</b> ' + pthVal(v,3) + '<hr style="border:none;border-top:1px dashed #94a3b8;margin:7px 0;"><b>2. Person (Name, Geburtsdatum, Adresse):</b> ' + pthVal(v,4) + '</div>' +
        '<div style="border:1px solid #64748b;padding:9px;margin-bottom:10px;"><div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;margin-bottom:7px;">Folgende Personen treten aus der Versicherung aus</div><b>Austretende Person (Titel, Vorname, Familienname):</b> ' + pthVal(v,5) + '<br><b>Geburtsdatum, Straße, PLZ, Ort:</b> ' + pthVal(v,6) + '</div>' +
        '<p style="font-size:11px;line-height:1.4;">Ich/Wir bestätigen die Richtigkeit der Angaben und erkläre/n, in sämtliche Rechte und Pflichten aus der gegenständlichen Versicherung eintreten zu wollen.<br>Ich/Wir erkläre/n hiermit, aus der Versicherung austreten zu wollen, sodass mir ab sofort keinerlei Rechte und Pflichten aus der gegenständlichen Versicherung mehr zustehen.</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:38px;"><div style="width:38%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Datum: ' + pthVal(v,7) + '</div><div style="width:52%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift/en (Eintretende / Austretende VN)</div></div></div></div>';
    }
  },
  '__wkz_freigabe__': {
    title: 'Wechselkennzeichen – Freigabeansuchen / Vertragsauflösungsansuchen',
    insurer: 'Alle / Neutral', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Datum der Zuweisung', 'Zugewiesenes Wechselkennzeichen', '1. Fahrzeug (Art/Marke, FIN, kW – neu)', '2. Fahrzeug (Art/Marke, FIN, kW – bestehend)', '3. Fahrzeug (Art/Marke, FIN, kW – bestehend)', 'Stornierung Zusatz (Kasko / Insassenunfall)', 'Beauftragte Versicherung', 'Ort, Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:12.5px;line-height:1.5;color:#000;">' +
        '<h1 style="text-align:center;font-size:20px;margin-bottom:4px;">Wechselkennzeichen</h1><h3 style="text-align:center;font-size:14.5px;margin-top:0;margin-bottom:20px;">Freigabeansuchen – Vertragsauflösungsansuchen</h3>' +
        '<p>Das am <b>' + (pthVal(v,0)||'____________') + '</b> zugewiesene Wechselkennzeichen <b>' + (pthVal(v,1)||'________________') + '</b> wird für folgende Fahrzeuge verwendet:</p>' +
        '<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:12px;"><tr style="background:#f1f5f9;"><th style="border:1px solid #000;padding:7px;text-align:left;width:8%;">Nr.</th><th style="border:1px solid #000;padding:7px;text-align:left;">Art/Marke · Fahrgestellnummer · kW-Anzahl</th><th style="border:1px solid #000;padding:7px;text-align:left;width:18%;">Status</th></tr>' +
        '<tr><td style="border:1px solid #000;padding:7px;">1.</td><td style="border:1px solid #000;padding:7px;"><b>' + pthVal(v,2) + '</b></td><td style="border:1px solid #000;padding:7px;">(neu)</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:7px;">2.</td><td style="border:1px solid #000;padding:7px;"><b>' + pthVal(v,3) + '</b></td><td style="border:1px solid #000;padding:7px;">(bestehend)</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:7px;">3.</td><td style="border:1px solid #000;padding:7px;"><b>' + pthVal(v,4) + '</b></td><td style="border:1px solid #000;padding:7px;">(bestehend)</td></tr></table>' +
        '<p>Ich beantrage, dass der für das oben angeführte Fahrzeug bzw. für die oben angeführten Fahrzeuge bestehende Vertrag mit dem Datum der Zuweisung des Wechselkennzeichens storniert wird.</p>' +
        '<p>Ich ersuche weiters um Stornierung der bestehenden: <b>' + (pthVal(v,5)||'☐ Kfz-Kaskoversicherung &nbsp;&nbsp; ☐ Kfz-Insassenunfallversicherung') + '</b></p>' +
        '<p>Ich beauftrage die <b>' + (pthVal(v,6)||'____________________') + '</b> Versicherung, die Vertragsauflösung bei meinem Vorversicherer zu veranlassen.</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum: ' + pthVal(v,7) + '</div><div style="width:45%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Versicherungsnehmer</div></div></div></div>';
    }
  },
  '__ws_aussereurop__': {
    title: 'Wiener Städtische – Einschluss der außereuropäischen Deckung',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Einschluss zu Polizzennummer', 'Einschluss beantragt per (Datum)', 'Teilsparten (1137K Haftpflicht / 1194K Kasko / 1165K Unfall)', 'Ort/Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:11.5px;line-height:1.4;color:#000;">' +
        '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #b91c1c;padding-bottom:6px;margin-bottom:10px;"><strong style="font-size:15px;">Einschluss der außereuropäischen Deckung</strong><strong style="color:#b91c1c;">WIENER STÄDTISCHE <span style="font-size:10px;color:#334155;">VIENNA INSURANCE GROUP</span></strong></div>' +
        '<p><b>Einschluss zu Polizzennummer:</b> ' + (pthVal(v,0)||'____________________') + ' &nbsp;&nbsp;&nbsp;&nbsp; <b>per:</b> ' + (pthVal(v,1)||'____________') + '</p>' +
        '<p>Ich beantrage, in meine bestehende Kraftfahrzeug-Polizze die außereuropäische Deckung für folgende Teilsparten einzuschließen (Geltungsbereich: Aserbaidschan, Israel, Marokko, Tunesien und Türkei · Zusatzprämie 20%, jährlich kündbar):<br><b>Gewählte Teilsparten:</b> ' + (pthVal(v,2)||'☑ 1137K KFZ-Haftpflicht &nbsp;&nbsp; ☐ 1194K KFZ-Kasko &nbsp;&nbsp; ☐ 1165K KFZ-Unfall') + '</p>' +
        '<div style="font-size:9.5px;color:#1e293b;border:1px solid #cbd5e1;padding:8px;background:#f8fafc;margin:10px 0;"><b>BELEHRUNG ÜBER RÜCKTRITTSRECHTE Nach § 5c VersVG und § 8 FernFinG:</b> Rücktritt innerhalb von 14 Tagen schriftlich an WIENER STÄDTISCHE Versicherung AG Vienna Insurance Group, Schottenring 30, Postfach 80, 1010 Wien, E-Mail: kundenservice@wienerstaedtische.at, Fax: 050 350 99-20000. (Version gültig ab Juni 2024)</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:28px;"><div style="width:40%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort/Datum: ' + pthVal(v,3) + '</div><div style="width:48%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Versicherungsnehmerin/Versicherungsnehmer</div></div></div></div>';
    }
  }
  ,'__pth_schadenfreiheit__': {
    title: 'Erklärung über die Schadenfreiheit',
    insurer: 'Alle / Neutral', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Vorname und Nachname', 'Geburtsdatum', 'Fahrzeug FIN-Nr.', 'Zeitraum von (Datum)', 'Zeitraum bis (Datum)', 'Versicherungsgesellschaft (AG)', 'Ort, Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:13px;line-height:1.65;color:#000;">' +
        '<div style="text-align:center;letter-spacing:2px;font-size:11px;color:#475569;">VERSICHERUNG</div><h1 style="text-align:center;font-size:20px;border-bottom:1px solid #7f1d1d;padding-bottom:8px;margin-bottom:24px;">ERKLÄRUNG ÜBER DIE SCHADENFREIHEIT</h1>' +
        '<p>Ich, <b>' + (pthVal(v,0)||'____________________') + '</b>, geboren am <b>' + (pthVal(v,1)||'____________') + '</b>, erkläre hiermit, dass das Fahrzeug mit der FIN-Nr. <b>' + (pthVal(v,2)||'____________________') + '</b> im Zeitraum von <b>' + (pthVal(v,3)||'__________') + '</b> bis <b>' + (pthVal(v,4)||'__________') + '</b> schadenfrei war.</p>' +
        '<p>Dies bedeutet insbesondere, dass durch die Benutzung des oben genannten Fahrzeugs keine Schäden Dritten zugefügt wurden. Zudem bestätige ich, dass in diesem Zeitraum auch das Fahrzeug selbst keine Schäden erlitten hat.</p>' +
        '<p>Für jegliche Schäden und Kosten aus diesem Zeitraum ist die <b>' + (pthVal(v,5)||'____________________') + '</b> Versicherung AG von der Verpflichtung zur Leistung frei. In jedem Fall entfällt für diesen Zeitraum die Obergrenze für einen allfälligen Regressanspruch des Versicherers gegenüber dem Versicherungsnehmer.</p>' +
        '<p>Mit freundlichen Grüßen</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:48px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum: ' + pthVal(v,6) + '</div><div style="width:45%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Vorname und Nachname / Unterschrift</div></div></div></div>';
    }
  },
  '__ws_experta_58mm701__': {
    title: 'Wiener Städtische – Besichtigungsauftrag an EXPERTA (58MM701)',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Polizzennummer', 'VB-Nummer', 'VN Vorname, Familienname & Geburtsdatum', 'VN Adresse & Besichtigungsort', 'VN Telefon & E-Mail', 'Fahrzeugart, Kennzeichen & Marke', 'Erstzulassungsdatum & Fahrgestellnummer (FIN)', 'Baujahr, Hubraum & Motorleistung in kW', 'Betreuer:in (Name, Adresse, Telefon, E-Mail)'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:11.5px;line-height:1.45;color:#000;">' +
        '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #b91c1c;padding-bottom:6px;margin-bottom:10px;"><div><span style="font-size:10px;font-weight:bold;">KRAFTFAHRZEUGVERSICHERUNG</span><br><strong style="font-size:14.5px;">Besichtigungsauftrag an EXPERTA (Kaskoantragsbesichtigung)</strong></div><strong style="color:#b91c1c;">WIENER STÄDTISCHE <span style="font-size:10px;color:#334155;">58MM701 (23.12)</span></strong></div>' +
        '<div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;">Vertragsdaten</div><p style="margin:5px 0 9px 0;"><b>Polizzennummer:</b> ' + pthVal(v,0) + ' &nbsp;&nbsp;|&nbsp;&nbsp; <b>VB-Nummer:</b> ' + pthVal(v,1) + '</p>' +
        '<div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;">Versicherungsnehmer:in</div><p style="margin:5px 0 9px 0;"><b>Vorname, Familienname & Geburtsdatum:</b> ' + pthVal(v,2) + '<br><b>Adresse & Besichtigungsort:</b> ' + pthVal(v,3) + '<br><b>Telefon & E-Mail:</b> ' + pthVal(v,4) + '</p>' +
        '<div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;">Fahrzeugdaten</div><p style="margin:5px 0 9px 0;"><b>Fahrzeugart, Kennzeichen, Marke:</b> ' + pthVal(v,5) + '<br><b>Erstzulassungsdatum & Fahrgestellnummer (FIN):</b> ' + pthVal(v,6) + '<br><b>Baujahr, Hubraum & Motorleistung in kW:</b> ' + pthVal(v,7) + '</p>' +
        '<div style="background:#e2e8f0;padding:4px 7px;font-weight:bold;">Betreuer:in</div><p style="margin:5px 0 12px 0;"><b>Betreuerdaten:</b> ' + (pthVal(v,8)||'PTH Finanz- und Versicherungsservice GmbH') + '</p>' +
        '<div style="text-align:right;margin-top:24px;">' + s + '<div style="border-top:1px solid #000;width:250px;margin-left:auto;padding-top:4px;font-size:11px;">Datum / Unterschrift</div></div></div>';
    }
  },
  '__ws_wkz_wiedereinschluss__': {
    title: 'Wiener Städtische – Wechselkennzeichen Wiedereinschluss',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Versicherungsnehmer', 'Fahrzeug', 'Bisheriges Kennzeichen', 'Bisherige Polizzennummer', 'Wechselkennzeichen', 'WKZ-Polizzennummer', 'Ort, Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:12.5px;line-height:1.5;color:#000;">' +
        '<div style="text-align:right;color:#b91c1c;font-weight:bold;margin-bottom:10px;">WIENER STÄDTISCHE <span style="font-size:10px;color:#334155;">VIENNA INSURANCE GROUP</span></div><h2 style="font-size:18px;margin-bottom:16px;">Wechselkennzeichen - Wiedereinschluss</h2>' +
        '<table style="width:100%;border-collapse:collapse;margin-bottom:18px;">' +
        '<tr><td style="border:1px solid #000;padding:8px;width:42%;font-weight:bold;">Versicherungsnehmer:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,0) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Fahrzeug:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,1) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Bisheriges Kennzeichen:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,2) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Bisherige Polizzennummer:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,3) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Wechselkennzeichen:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,4) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">WKZ-Polizzennummer:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,5) + '</td></tr></table>' +
        '<p>Ich beantrage die Auflösung der Versicherung, die zwecks Zulassung unter dem bisherigen Kennzeichen abgeschlossen wurde und beantrage den Wiedereinschluss des Fahrzeugs in die Versicherung für das Wechselkennzeichen. (E-Mail an scu.vertrag@wienerstaedtische.at)</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum: ' + pthVal(v,6) + '</div><div style="width:45%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Versicherungsnehmer</div></div></div></div>';
    }
  }
  ,'__ws_wkz_motorschwaecher__': {
    title: 'Wiener Städtische – Wechselkennzeichen Einschluss motorschwächeres KFZ',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Einschluss zu Polizzennummer', 'Kennzeichen', 'Motorschwächeres Fahrzeug (Marke, Type, FIN, kW)', 'Ort/Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:11.5px;line-height:1.45;color:#000;">' +
        '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #b91c1c;padding-bottom:6px;margin-bottom:10px;"><strong style="font-size:15px;">Wechselkennzeichen – Einschluss eines motorschwächeren Kraftfahrzeuges</strong><strong style="color:#b91c1c;">WIENER STÄDTISCHE</strong></div>' +
        '<p><b>Einschluss zu Polizzennummer:</b> ' + (pthVal(v,0)||'________________') + ' &nbsp;&nbsp;&nbsp;&nbsp; <b>Kennzeichen:</b> ' + (pthVal(v,1)||'________________') + '</p>' +
        '<p><b>Beantragtes motorschwächeres Fahrzeug:</b> ' + pthVal(v,2) + '</p>' +
        '<p>Ich beantrage, das motorschwächere Fahrzeug laut Beilage in die oben genannte Versicherung mit dem Datum der Zulassung einzuschließen. Ich bin damit einverstanden, dass der oben genannte Kfz-Haftpflichtversicherungsvertrag (sowie eine bestehende Lenker- und Insassenunfallversicherung) inhaltsgleich auf das eingeschlossene Fahrzeug Anwendung findet.</p>' +
        '<div style="font-size:9.5px;color:#1e293b;border:1px solid #cbd5e1;padding:8px;background:#f8fafc;margin:10px 0;"><b>BELEHRUNG ÜBER RÜCKTRITTSRECHTE Nach § 5c VersVG und § 8 FernFinG:</b> Rücktritt innerhalb von 14 Tagen schriftlich an WIENER STÄDTISCHE Versicherung AG Vienna Insurance Group, Schottenring 30, Postfach 80, 1010 Wien, kundenservice@wienerstaedtische.at. Beilage: Kopie des Zulassungsscheins des motorschwächeren Fahrzeugs.</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:28px;"><div style="width:40%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort/Datum: ' + pthVal(v,3) + '</div><div style="width:48%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Versicherungsnehmerin/Versicherungsnehmer</div></div></div></div>';
    }
  },
  '__ws_wkz_trennung__': {
    title: 'Wiener Städtische – Wechselkennzeichen Trennung Zuweisung eines Kennzeichens',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Versicherungsnehmer', 'Fahrzeug', 'Neues Kennzeichen', 'Wechselkennzeichen', 'WKZ-Polizzennummer', 'Ort, Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:12.5px;line-height:1.5;color:#000;">' +
        '<div style="text-align:right;color:#b91c1c;font-weight:bold;margin-bottom:10px;">WIENER STÄDTISCHE <span style="font-size:10px;color:#334155;">VIENNA INSURANCE GROUP</span></div><h2 style="font-size:18px;margin-bottom:16px;">Wechselkennzeichen – Trennung Zuweisung eines Kennzeichens</h2>' +
        '<table style="width:100%;border-collapse:collapse;margin-bottom:18px;">' +
        '<tr><td style="border:1px solid #000;padding:8px;width:42%;font-weight:bold;">Versicherungsnehmer:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,0) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Fahrzeug:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,1) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Neues Kennzeichen:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,2) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">Wechselkennzeichen:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,3) + '</td></tr>' +
        '<tr><td style="border:1px solid #000;padding:8px;font-weight:bold;">WKZ-Polizzennummer:</td><td style="border:1px solid #000;padding:8px;">' + pthVal(v,4) + '</td></tr></table>' +
        '<p>Ich beantrage die Trennung der Versicherung, die zwecks Zulassung unter dem bisherigen Kennzeichen abgeschlossen wurde und beantrage den Ausschluss des Fahrzeugs in die Versicherung für das Einzelkennzeichen. (E-Mail an scu.vertrag@wienerstaedtische.at)</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:46px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort, Datum: ' + pthVal(v,5) + '</div><div style="width:45%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift Versicherungsnehmer</div></div></div></div>';
    }
  },
  '__ws_abrechnung_bc__': {
    title: 'Wiener Städtische – Abrechnungsfragebogen Betriebsversicherung',
    insurer: 'Wiener Städtische', cat: 'Allgemeine Versicherungsformulare',
    fields: ['Polizze Nr.', 'Datum', 'VersicherungsnehmerIn (Business Class)', 'Haftpflichtversicherung – Versichert ist / Risiko', 'Abrechnungszeitraum Beginn', 'Abrechnungszeitraum Ende', 'Umsatz im Abrechnungszeitraum (EUR)', 'Umsatz letztes Bilanzjahr (EUR) / Bilanzjahr von-bis', 'Lohn- und Gehaltssumme im Abrechnungszeitraum (EUR)', 'Lohn- und Gehaltssumme letztes Bilanzjahr (EUR)', 'Weitere Veränderungen im Betrieb (Ja/Nein & Welche?)', 'Ort und Datum'],
    render: function(v, s) {
      return '<div style="font-family:Arial,sans-serif;font-size:12px;line-height:1.45;color:#000;">' +
        '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #b91c1c;padding-bottom:8px;margin-bottom:14px;"><div><strong style="font-size:15.5px;">ABRECHNUNGSFRAGEBOGEN FÜR Betriebsversicherung</strong><br><span style="font-size:10px;color:#475569;">Generaldirektion, Schottenring 30, 1010 Wien · FN 333376i</span></div><div style="text-align:right;font-weight:bold;color:#b91c1c;">WIENER STÄDTISCHE<br><span style="font-size:10px;color:#334155;">VIENNA INSURANCE GROUP</span></div></div>' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:10px;"><span><b>Polizze Nr.:</b> ' + pthVal(v,0) + '</span><span><b>Datum:</b> ' + pthVal(v,1) + '</span></div>' +
        '<div style="border:1px solid #94a3b8;padding:8px;margin-bottom:10px;"><b>Business Class – VersicherungsnehmerIn:</b><br>' + (pthVal(v,2)||'&nbsp;') + '</div>' +
        '<div style="border:1px solid #94a3b8;padding:8px;margin-bottom:10px;"><b>Haftpflichtversicherung – Versichert ist / Risiko:</b><br>' + (pthVal(v,3)||'&nbsp;') + '</div>' +
        '<div style="border:1px solid #94a3b8;padding:8px;margin-bottom:12px;"><b>Abrechnungszeitraum:</b> Beginn: ' + (pthVal(v,4)||'________') + ' &nbsp;&nbsp;&nbsp;&nbsp; Ende: ' + (pthVal(v,5)||'________') + '</div>' +
        '<div style="background:#f1f5f9;padding:8px;border-left:3px solid #0f2942;margin-bottom:10px;"><b>Umsatz:</b> Abrechnungszeitraum: <b>EUR ' + (pthVal(v,6)||'____________') + '</b> · Letztes Bilanzjahr: <b>EUR ' + (pthVal(v,7)||'____________') + '</b></div>' +
        '<div style="background:#f1f5f9;padding:8px;border-left:3px solid #0f2942;margin-bottom:10px;"><b>Lohn- und Gehaltssumme:</b> Abrechnungszeitraum: <b>EUR ' + (pthVal(v,8)||'____________') + '</b> · Letztes Bilanzjahr: <b>EUR ' + (pthVal(v,9)||'____________') + '</b></div>' +
        '<div style="border:1px solid #cbd5e1;padding:8px;margin-bottom:12px;"><b>Weitere Veränderungen im Betrieb:</b> ' + (pthVal(v,10)||'☐ Ja &nbsp;&nbsp; ☐ Nein') + '</div>' +
        '<p style="font-size:10px;color:#334155;">Retournierung per E-Mail an: wstv.fragebogen.bc@wienerstaedtische.at</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:34px;"><div style="width:42%;border-top:1px solid #000;padding-top:4px;font-size:11px;">Ort und Datum: ' + pthVal(v,11) + '</div><div style="width:45%;text-align:right;">' + s + '<div style="border-top:1px solid #000;padding-top:4px;font-size:11px;">Unterschrift VersicherungsnehmerIn</div></div></div></div>';
    }
  }
};


if (typeof PTH_ANHANG_FORMS !== 'undefined') window.PTH_ANHANG_FORMS = PTH_ANHANG_FORMS;

