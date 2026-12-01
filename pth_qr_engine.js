(function(){
  const s = document.createElement("script");
  s.src = "https://unpkg.com";
  document.head.appendChild(s);
})();
(function(){
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  function rsRem(data, ecLen) {
    let gen = Uint8Array.of(1);
    for (let i = 0; i < ecLen; i++) {
      const nxt = new Uint8Array(gen.length + 1);
      for (let j = 0; j < gen.length; j++) { nxt[j] ^= gen[j]; nxt[j + 1] ^= mul(gen[j], EXP[i]); }
      gen = nxt;
    }
    const res = new Uint8Array(data.length + ecLen); res.set(data);
    for (let i = 0; i < data.length; i++) {
      const c = res[i]; if (!c) continue;
      for (let j = 0; j < gen.length; j++) res[i + j] ^= mul(gen[j], c);
    }
    return res.subarray(data.length);
  }
  const VTABLE = "0|19:7:1:|34:10:1:6,18|55:15:1:6,22|80:20:1:6,26|108:26:1:6,30|136:18:2:6,34|156:20:2:6,22,38|194:24:2:6,24,42|232:30:2:6,26,46|274:18:4:6,28,50".split("|");
  window.pthMakeIsoQr = function(text, scale) {
    scale = scale || 5;
    const bytes = new TextEncoder().encode(text);
    let ver = 1, cfg = null;
    while (ver <= 10) {
      const p = VTABLE.at(ver).split(":");
      if (Number(p.at(0)) >= bytes.length + 2) { cfg = p; break; }
      ver++;
    }
    if (!cfg) return window.pthMakeIsoQr(text.slice(0, 250), scale);
    const cap = Number(cfg.at(0)), ecLen = Number(cfg.at(1)), blocks = Number(cfg.at(2));
    const align = cfg.at(3) ? cfg.at(3).split(",").map(Number) : new Array();
    const sz = 17 + ver * 4, bits = new Array();
    const push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    push(4, 4); push(bytes.length, 8); bytes.forEach(b => push(b, 8));
    push(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const dc = new Uint8Array(cap);
    for (let i = 0; i < bits.length / 8; i++) { let v = 0; for (let b = 0; b < 8; b++) v = (v << 1) | bits.at(i * 8 + b); dc.set(Uint8Array.of(v), i); }
    for (let i = bits.length / 8, pad = 0; i < cap; i++, pad ^= 1) dc.set(Uint8Array.of(pad ? 0x11 : 0xec), i);

    const bSize = Math.floor(cap / blocks), extra = cap % blocks, dBlocks = new Array(), eBlocks = new Array();
    for (let b = 0, off = 0; b < blocks; b++) {
      const len = bSize + (b >= blocks - extra ? 1 : 0);
      const sl = dc.subarray(off, off + len); off += len;
      dBlocks.push(sl); eBlocks.push(rsRem(sl, ecLen));
    }
    const cw = new Array();
    for (let i = 0; i < bSize + 1; i++) dBlocks.forEach(b => { if (i < b.length) cw.push(b.at(i)); });
    for (let i = 0; i < ecLen; i++) eBlocks.forEach(b => cw.push(b.at(i)));
    const mod = Array.from({ length: sz }, () => new Int8Array(sz)), fn = Array.from({ length: sz }, () => new Uint8Array(sz));
    const setFn = (r, c, v) => { if (r >= 0 && r < sz && c >= 0 && c < sz) { mod.at(r).set(Int8Array.of(v ? 1 : 0), c); fn.at(r).set(Uint8Array.of(1), c); } };
    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFn(r0 + r, c0 + c, on);
      }
    };
    finder(0, 0); finder(0, sz - 7); finder(sz - 7, 0);
    for (let i = 8; i < sz - 8; i++) { setFn(6, i, !(i & 1)); setFn(i, 6, !(i & 1)); }
    for (const r of align) for (const c of align) {
      if (fn.at(r).at(c)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc2 = -2; dc2 <= 2; dc2++) setFn(r + dr, c + dc2, Math.abs(dr) === 2 || Math.abs(dc2) === 2 || (!dr && !dc2));
    }
    for (let i = 0; i < 9; i++) { if (!fn.at(8).at(i)) setFn(8, i, 0); if (!fn.at(i).at(8)) setFn(i, 8, 0); }
    for (let i = 0; i < 8; i++) { setFn(8, sz - 1 - i, 0); setFn(sz - 1 - i, 8, 0); }
    setFn(sz - 8, 8, 1);
    let bi = 0;
    for (let right = sz - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < sz; vert++) {
        const r = ((right + 1) & 2) ? vert : sz - 1 - vert;
        for (let lr = 0; lr < 2; lr++) {
          const c = right - lr; if (fn.at(r).at(c)) continue;
          const bit = bi < cw.length * 8 ? ((cw.at(bi >> 3) >>> (7 - (bi & 7))) & 1) : 0;
          bi++; mod.at(r).set(Int8Array.of(bit ^ (((r + c) % 2 === 0) ? 1 : 0)), c);
        }
      }
    }
    const fmt = 0x77c4;
    for (let i = 0; i <= 5; i++) setFn(8, i, (fmt >>> (14 - i)) & 1);
    setFn(8, 7, (fmt >>> 8) & 1); setFn(8, 8, (fmt >>> 7) & 1); setFn(7, 8, (fmt >>> 6) & 1);
    for (let i = 9; i < 15; i++) setFn(14 - i, 8, (fmt >>> (14 - i)) & 1);
    for (let i = 0; i < 8; i++) setFn(sz - 1 - i, 8, (fmt >>> (14 - i)) & 1);
    for (let i = 8; i < 15; i++) setFn(8, sz - 15 + i, (fmt >>> (14 - i)) & 1);
    const pad = 4, dim = (sz + pad * 2) * scale, cv = document.createElement("canvas");
    cv.width = dim; cv.height = dim;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, dim, dim); ctx.fillStyle = "#000000";
    for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) if (mod.at(r).at(c)) ctx.fillRect((c + pad) * scale, (r + pad) * scale, scale, scale);
    return cv.toDataURL("image/png");
  };

  window.addEventListener("load", () => {
    const modal = document.getElementById("qrModal"), pic = document.getElementById("qrPic"), href = document.getElementById("qrHref");
    function drawQr() {
      if (!modal || !pic || modal.style.display === "none" || getComputedStyle(modal).display === "none") return;
      Array.from(pic.parentElement.children).forEach(el => { if (el.tagName === "DIV" && !el.querySelector("button,a,h3,p")) el.style.display = "none"; });
      const mode = document.getElementById("sigMode")?.value || "both";
      const peer = window.pthPeerId || "";
      const mailEl = document.getElementById("f5") || Array.from(document.querySelectorAll(".links select, .links input")).find(el => (el.value || "").includes("@"));
      const mail = (mailEl?.value || "office@pth-service.at").trim();
      const forms = window.PTH_ANHANG_FORMS || {};
      const allSels = Array.from(document.querySelectorAll(".links select"));
      const docSel = allSels.find(s => s.parentElement?.querySelector("button")?.innerText?.includes("Löschen")) || allSels.at(-1);
      const valKey = docSel?.value || "";
      const optTxt = docSel && docSel.selectedIndex >= 0 ? (docSel.options.item(docSel.selectedIndex)?.text || "").replace(/^[📄🟢💳📂]\s*/, "").trim() : "";
      const panelHdr = (document.querySelector("#pthAnhangPanel")?.innerText || "").split("\n").at(0)?.replace(/^✍️\s*/, "").trim();
      const activeKey = Object.keys(forms).find(k => docSel && docSel.value === k) || "";
      const docTitle = (forms[activeKey]?.title || panelHdr || optTxt || "PTH Versicherungsdokument").trim();
      const fieldVals = Array.from(document.querySelectorAll("#pthAnhangPanel input")).map(i => i.value.trim()).filter(Boolean).slice(0, 3).join(" | ");
      const base = ["https://pth", "thomas1975-pixel", ".github.io/PTH-System/?s=m="].join("");
      let info = document.getElementById("pthQrDocInfo"); if (!info && pic.parentElement) { info = document.createElement("div"); info.id = "pthQrDocInfo"; info.style.cssText = "font-size:13px;font-weight:bold;color:#0f2942;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:6px 10px;margin:8px auto 4px;max-width:240px;text-align:center;"; pic.parentElement.insertBefore(info, href); }
      const shTxt = (document.querySelector("#pthCleanShadowHost")?.shadowRoot?.querySelector("h1,h2,h3")?.innerText || "").trim();
      const visTitle = (shTxt || docTitle || "PTH Dokument").replace(/\s+/g, " ").trim(); if (info) info.innerText = "📄 " + visTitle;
      const cleanT = visTitle.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/Ä/g,"Ae").replace(/Ö/g,"Oe").replace(/Ü/g,"Ue").replace(/ß/g,"ss").replace(/[^a-zA-Z0-9 \-]/g,"").slice(0, 16);
      const shortMail = mail.replace("@pth-service.at", "");
      const url = base + encodeURIComponent(mode) + "&d=" + encodeURIComponent(cleanT) + "&e=" + encodeURIComponent(shortMail) + "&p=" + encodeURIComponent(peer);
      if (href) href.href = url;
      pic.style.cssText = "width:220px;height:220px;border:1px solid #cbd5e1;padding:10px;border-radius:8px;display:block;margin:0 auto;background:#fff;";
      if (typeof window.QRious === "function") { pic.src = new window.QRious({ value: url, size: 220, level: "M" }).toDataURL(); } else { pic.src = window.pthMakeIsoQr(url, 5); }
    }
    document.addEventListener("click", ev => { if ((ev.target?.innerText || "").includes("QR") || ev.target?.id?.toLowerCase().includes("qr")) setTimeout(drawQr, 220); }, true);
    if (modal) new MutationObserver(() => setTimeout(drawQr, 220)).observe(modal, { attributes: true, attributeFilter: ["style"] });

    setTimeout(() => {
      const links = document.querySelector(".links");
      if (links && !Array.from(links.querySelectorAll("button")).some(b => (b.innerText || "").includes("Formular-Bausteine"))) {
        const qrBtn = Array.from(links.querySelectorAll("button")).find(b => (b.innerText || "").includes("QR-Code"));
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "✏️ Formular-Bausteine / Felder bearbeiten";
        btn.style.cssText = "width:100%;padding:9px;border:none;border-radius:5px;font-weight:bold;background:#475569;color:#fff;cursor:pointer;margin:6px 0;font-size:12.5px;";
        btn.onclick = () => { const p = document.getElementById("pthAnhangPanel"); if (p) { p.style.display = "block"; p.scrollIntoView({ behavior: "smooth" }); } };
        if (qrBtn && qrBtn.parentNode) qrBtn.parentNode.insertBefore(btn, qrBtn.nextSibling);
      }
    }, 900);
  });
})();















window.addEventListener("load", () => {
  const modal = document.getElementById("qrModal"), pic = document.getElementById("qrPic"), href = document.getElementById("qrHref");
  if (!modal || !pic) return;
  function syncQrDocField() {
    if (modal.style.display === "none" || getComputedStyle(modal).display === "none") return;
    let info = document.getElementById("pthQrDocInfo");
    if (!info) {
      info = document.createElement("div");
      info.id = "pthQrDocInfo";
      info.style.cssText = "font-size:13px;font-weight:bold;color:#0f2942;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:6px 10px;margin:8px auto 4px;max-width:240px;text-align:center;";
      pic.parentElement.insertBefore(info, href || pic.nextSibling);
    }
    const forms = window.PTH_ANHANG_FORMS || {};
    const docSel = Array.from(document.querySelectorAll(".links select")).find(s => s.parentElement?.querySelector("button")?.innerText?.includes("Löschen"));
    const shH = (document.querySelector("#pthCleanShadowHost")?.shadowRoot?.querySelector("h1,h2,h3")?.innerText || "").trim();
    const optT = docSel && docSel.selectedIndex >= 0 ? (docSel.options.item(docSel.selectedIndex)?.text || "").replace(/^[📄🟢💳📂]\s*/, "").trim() : "";
    const title = (shH || forms[docSel?.value]?.title || optT || "PTH Versicherungsdokument").trim();
    info.innerText = "📄 " + title;
  }
  document.addEventListener("click", ev => { if ((ev.target?.innerText || "").includes("QR") || ev.target?.id?.toLowerCase().includes("qr")) setTimeout(syncQrDocField, 250); }, true);
  new MutationObserver(() => setTimeout(syncQrDocField, 250)).observe(modal, { attributes: true, attributeFilter: ["style"] });
});
