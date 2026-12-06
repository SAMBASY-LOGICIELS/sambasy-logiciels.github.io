/* SAMBA SY LOGICIELS (SSL) — Aide : recherche de solutions, guides, vidéos, fiches PDF (100 % hors ligne) */
(function () {
  "use strict";
  var KB = window.SSL_KB || [], G = window.SSL_GUIDES || {}, APPS = window.SSL_APPS || {}, VID = window.SSL_VIDEOS || {}, C = window.SSL_CONTACT || {};
  KB.forEach(function (e, i) { e.i = i; });

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }

  /* ───────── Moteur de recherche ───────── */
  var STOP = "le la les de du des un une et ou je tu il elle nous vous ils pour par sur dans avec sans que qui quoi comment mon ma mes ton ta tes son sa ses est sont pas ne ca ce cet cette au aux en ai se faire fait peux puis veux voudrais dois doit besoin aide svp merci bonjour".split(" ");
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function stem(t) { return (t.length > 4 && /[sx]$/.test(t)) ? t.slice(0, -1) : t; }
  function toks(s) { return norm(s).split(" ").filter(function (t) { return t && (t.length > 2 || /\d/.test(t)) && STOP.indexOf(t) < 0; }).map(stem); }
  function lev1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  KB.forEach(function (e) { e._t = toks(e.t); e._k = toks(e.k); e._b = toks(e.s.join(" ") + " " + e.n + " " + e.c); });
  function hit(q, arr, fuzzy) {
    var best = 0;
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (a === q) return 1;
      if (q.length >= 4 && a.length >= 4 && (a.indexOf(q) === 0 || q.indexOf(a) === 0)) best = Math.max(best, 0.65);
      else if (fuzzy && q.length >= 5 && a.length >= 5 && lev1(q, a)) best = Math.max(best, 0.5);
    }
    return best;
  }
  function search(q, app) {
    var qt = toks(q); if (!qt.length) return [];
    var out = [];
    KB.forEach(function (e) {
      if (app && app !== "all" && e.a !== app && e.a !== "general") return;
      var s = 0, m = 0;
      qt.forEach(function (t) {
        var hk = hit(t, e._k, true), ht = hit(t, e._t, true), hb = hit(t, e._b, false);
        var v = 4 * hk + 3 * ht + 1 * hb;
        if (v > 0) { s += v; m++; }
      });
      if (!m) return;
      s = s * (0.45 + 0.55 * (m / qt.length));
      if (app && app !== "all" && e.a === "general") s *= 0.5;
      out.push({ e: e, s: s });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    if (!out.length || out[0].s < 3) return [];
    var top = out[0].s;
    return out.filter(function (r) { return r.s >= Math.max(3, top * 0.4); }).slice(0, 3);
  }

  /* ───────── Guides : liens ───────── */
  function partFor(gid, p) {
    var g = G[gid]; if (!g || !g.parts) return null;
    for (var i = 0; i < g.parts.length; i++) if (p >= g.parts[i].a && p <= g.parts[i].b) return g.parts[i];
    return null;
  }
  function guideBtns(e) {
    var g = G[e.g];
    if (!g || !g.file || !e.p) return '<span class="a-soon">📕 Guide PDF de cette application : bientôt disponible</span>';
    var part = partFor(e.g, e.p), h = '<a class="a-btn" href="' + g.file + "#page=" + e.p + '" target="_blank" rel="noopener" title="S’ouvre à la bonne page sur ordinateur ; sur téléphone, utilisez le bouton Partie.">📖 Lire à la page ' + e.p + "</a>";
    if (part) h += '<a class="a-btn" href="' + part.f + '" download>⬇ Télécharger la partie (' + esc(part.ch) + ")</a>";
    return h;
  }
  function appName(a) { return APPS[a] || a; }

  /* ───────── Cartes de résultats ───────── */
  var last = { q: "", app: "all", res: [] };
  function steps(e) { return '<ol class="a-steps">' + e.s.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>"; }
  function card(e, mode) {
    var h = '<article class="a-card"><div class="a-top"><span class="a-tag a-' + e.a + '">' + esc(appName(e.a)) + '</span><span class="a-src">' + esc(e.c) + (e.p ? " · p. " + e.p : "") + "</span></div><h4>" + esc(e.t) + "</h4>";
    if (mode === "guide") {
      h += '<details class="a-det"><summary>Voir les étapes</summary>' + steps(e) + (e.n ? '<p class="a-note">💡 ' + esc(e.n) + "</p>" : "") + "</details>";
      h += '<div class="a-acts">' + guideBtns(e) + '<button type="button" class="a-btn a-main" data-act="tosol" data-i="' + e.i + '">🛠 Solution + fiche PDF</button></div>';
    } else {
      h += steps(e) + (e.n ? '<p class="a-note">💡 ' + esc(e.n) + "</p>" : "");
      h += '<div class="a-acts"><button type="button" class="a-btn a-main" data-act="pdf" data-i="' + e.i + '">📄 Fiche solution (PDF)</button><button type="button" class="a-btn" data-act="save" data-i="' + e.i + '">💾 Enregistrer</button><button type="button" class="a-btn" data-act="share" data-i="' + e.i + '">📤 Partager</button></div>';
      h += '<div class="a-acts a-sub">' + guideBtns(e) + "</div>";
    }
    return h + "</article>";
  }
  function helpBox(q, app) {
    var txt = "Bonjour SSL, j’ai besoin d’aide" + (app && app !== "all" ? " (" + appName(app) + ")" : "") + " : " + q;
    return '<div class="a-help"><strong>Ce n’est pas la bonne réponse ?</strong> Envoyez votre question à l’équipe SSL :<div class="a-acts">' +
      '<a class="a-btn a-wa" target="_blank" rel="noopener" href="https://wa.me/' + C.wa + "?text=" + encodeURIComponent(txt) + '">💬 WhatsApp</a>' +
      '<a class="a-btn" href="mailto:' + C.mail + "?subject=" + encodeURIComponent("Question — SSL") + "&body=" + encodeURIComponent(txt) + '">✉️ E-mail</a>' +
      '<a class="a-btn" href="tel:' + C.tel1.replace(/ /g, "") + '">📞 ' + C.tel1 + "</a></div></div>";
  }
  function showSolutions(q, app) {
    var box = $("#aideRes"); if (!box) return;
    q = (q || "").trim();
    if (!q) { box.innerHTML = '<p class="a-empty">Écrivez votre problème ci-dessus (ex. « mon bulletin affiche #N/A »).</p>'; return; }
    var res = search(q, app); last = { q: q, app: app, res: res };
    if (!res.length) {
      box.innerHTML = '<div class="a-none"><strong>Je n’ai pas trouvé de solution exacte.</strong><p>Essayez avec d’autres mots (ex. « imprimer bulletin », « clôturer le mois », « code refusé ») ou choisissez l’application concernée.</p></div>' + helpBox(q, app);
      return;
    }
    box.innerHTML = '<p class="a-count">' + res.length + " solution" + (res.length > 1 ? "s" : "") + " pour « " + esc(q) + " »</p>" +
      res.map(function (r) { return card(r.e, "aide"); }).join("") +
      (res.length > 1 ? '<div class="a-acts"><button type="button" class="a-btn a-main" data-act="pdfall">📄 Un seul PDF avec toutes ces solutions</button></div>' : "") + helpBox(q, app);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function showGuideHits(q, app) {
    var box = $("#guideFinderRes"); if (!box) return;
    q = (q || "").trim(); if (!q) { box.innerHTML = ""; return; }
    var res = search(q, app);
    box.innerHTML = res.length ? '<p class="a-count">Voici où lire dans les guides :</p>' + res.map(function (r) { return card(r.e, "guide"); }).join("") :
      '<div class="a-none"><strong>Rien trouvé dans les guides pour « ' + esc(q) + " ».</strong><p>Reformulez, ou posez votre question à l’équipe.</p></div>" + helpBox(q, app);
  }

  /* ───────── PDF (générateur intégré, sans bibliothèque) ───────── */
  var HW = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  var MAP = { "’": "\x92", "‘": "\x91", "“": "\x93", "”": "\x94", "–": "\x96", "—": "\x97", "…": "\x85", "•": "\x95", "œ": "\x9c", "Œ": "\x8c", "€": "\x80", "⇄": "<->", "↔": "<->", "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "✕": "x", "✔": "", "＋": "+", "📄": "", "📞": "Tel.", "⬇": "", "⬆": "", "📅": "", "✂": "", "✏": "", "🗑": "", "☰": "" };
  function enc(s) {
    var o = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), c = s.charCodeAt(i);
      if (MAP.hasOwnProperty(ch)) o += MAP[ch];
      else if (c < 256) o += ch;
      else if (c >= 0xD800 && c <= 0xDFFF) { /* emoji : ignoré */ }
      else o += "?";
    }
    return o.replace(/ {2,}/g, " ");
  }
  function cw(c) { if (c >= 32 && c <= 126) return HW[c - 32]; if (c >= 192) return c < 224 ? 667 : 556; return 500; }
  function tw(s, size, bold) { var w = 0; for (var i = 0; i < s.length; i++) w += cw(s.charCodeAt(i)); return w * size / 1000 * (bold ? 1.07 : 1); }
  function wrap(s, size, bold, maxw) {
    var words = enc(s).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (tw(t, size, bold) <= maxw || !cur) cur = t; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function pe(s) { return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)"); }
  function dateFr() { var d = new Date(); return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }

  function buildPdf(entries, question) {
    var W = 595.28, H = 841.89, M = 46, CW = W - 2 * M, pages = [], cur, y, BL = "0.04 0.14 0.35", GR = "0.08 0.5 0.24", GY = "0.38 0.42 0.5";
    function T(x, yy, s, size, bold, col) { cur.push("BT " + col + " rg /" + (bold ? "F2" : "F1") + " " + size + " Tf " + x.toFixed(2) + " " + yy.toFixed(2) + " Td (" + pe(enc(s)) + ") Tj ET"); }
    function R(x, yy, w, h, col) { cur.push(col + " rg " + x.toFixed(2) + " " + yy.toFixed(2) + " " + w.toFixed(2) + " " + h.toFixed(2) + " re f"); }
    function np() {
      cur = []; pages.push(cur); y = H - M;
      if (pages.length === 1) {
        R(0, H - 92, W, 92, BL); R(0, H - 96, W, 4, "0.92 0.70 0.03");
        T(M, H - 40, "SAMBA SY LOGICIELS (SSL)", 17, true, "1 1 1");
        T(M, H - 60, "La rénovation digitale  —  Fiche solution", 10.5, false, "0.88 0.93 1");
        T(M, H - 80, "Éditée le " + dateFr(), 9, false, "0.78 0.86 1");
        y = H - 96 - 28;
      } else { T(M, H - 30, "SAMBA SY LOGICIELS (SSL) — Fiche solution", 8.5, false, GY); y = H - 52; }
    }
    function need(h) { if (y - h < M + 28) np(); }
    function para(s, x, size, bold, col, lead, maxw) { wrap(s, size, bold, maxw).forEach(function (l) { need(lead); T(x, y - size, l, size, bold, col); y -= lead; }); }
    np();
    if (question) {
      var ql = wrap(question, 10.5, false, CW - 20), qh = ql.length * 14 + 28;
      need(qh + 10); R(M, y - qh, CW, qh, "0.93 0.96 1"); R(M, y - qh, 4, qh, "0.08 0.34 0.78");
      T(M + 14, y - 16, "Votre question", 9, true, "0.08 0.34 0.78");
      ql.forEach(function (l, i) { T(M + 14, y - 31 - i * 14, l, 10.5, false, "0.09 0.13 0.2"); });
      y -= qh + 18;
    }
    entries.forEach(function (e, idx) {
      if (idx > 0) { need(60); R(M, y - 1, CW, 0.8, "0.82 0.86 0.92"); y -= 22; }
      need(90);
      T(M, y - 9, enc(appName(e.a)).toUpperCase() + (e.c ? "   |   " + e.c : ""), 8.5, true, GY); y -= 18;
      para(e.t, M, 15, true, BL, 19, CW); y -= 6;
      need(30); T(M, y - 12, "Solution pas à pas", 12, true, GR); y -= 22;
      e.s.forEach(function (st, k) {
        var lines = wrap(st, 11, false, CW - 26);
        need(lines.length * 15 + 6);
        R(M, y - 12.5, 16, 16, GR); T(M + (k >= 9 ? 3.2 : 5.4), y - 10, String(k + 1), 9.5, true, "1 1 1");
        lines.forEach(function (l, j) { T(M + 26, y - 10 - j * 15, l, 11, false, "0.09 0.13 0.2"); });
        y -= lines.length * 15 + 5;
      });
      if (e.n) {
        var nl = wrap(e.n, 10, false, CW - 24), nh = nl.length * 13.5 + 26;
        y -= 4; need(nh + 6); R(M, y - nh, CW, nh, "0.99 0.96 0.84"); R(M, y - nh, 4, nh, "0.92 0.70 0.03");
        T(M + 14, y - 15, "À savoir", 9, true, "0.55 0.38 0");
        nl.forEach(function (l, i) { T(M + 14, y - 28 - i * 13.5, l, 10, false, "0.25 0.2 0.05"); });
        y -= nh + 8;
      }
      var g = G[e.g];
      if (g && g.file && e.p) { y -= 4; para("Pour aller plus loin : " + g.nom + " — " + e.c + " — page " + e.p + " (fichier " + g.file + ").", M, 9.5, false, GY, 13, CW); }
      else if (e.g === "sante" || e.g === "commerce") { y -= 4; para("Le guide PDF de cette application sera bientôt disponible. En cas de doute, contactez SSL.", M, 9.5, false, GY, 13, CW); }
    });
    var n = pages.length;
    pages.forEach(function (p, i) {
      cur = p;
      R(M, 40, CW, 0.8, "0.82 0.86 0.92");
      T(M, 27, "SAMBA SY LOGICIELS (SSL) — Tél. " + C.tel1 + " / " + C.tel2 + " — " + C.mail, 8, false, GY);
      var pn = "Page " + (i + 1) + "/" + n; T(W - M - tw(pn, 8, false), 27, pn, 8, false, GY);
    });
    var objs = [null, "<< /Type /Catalog /Pages 2 0 R >>", null,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"], kids = [];
    pages.forEach(function (p, i) {
      var po = objs.length, data = p.join("\n");
      kids.push(po + " 0 R");
      objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + (po + 1) + " 0 R >>");
      objs.push("<< /Length " + data.length + " >>\nstream\n" + data + "\nendstream");
    });
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>";
    var out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", offs = [];
    for (var i = 1; i < objs.length; i++) { offs[i] = out.length; out += i + " 0 obj\n" + objs[i] + "\nendobj\n"; }
    var xr = out.length; out += "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
    for (i = 1; i < objs.length; i++) out += ("0000000000" + offs[i]).slice(-10) + " 00000 n \n";
    out += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF";
    var u = new Uint8Array(out.length); for (i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return u;
  }
  function fileName(entries) {
    var base = entries.length > 1 ? "plusieurs-solutions" : norm(entries[0].t).split(" ").slice(0, 5).join("-");
    var d = new Date();
    return "SSL_Solution_" + entries[0].a + "_" + base + "_" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + ".pdf";
  }

  /* ───────── Téléchargement, partage, enregistrement local ───────── */
  function toast(m) {
    var t = $("#aideToast"); if (!t) { t = document.createElement("div"); t.id = "aideToast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = m; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 5200);
  }
  function download(u8, name) {
    var url = URL.createObjectURL(new Blob([u8], { type: "application/pdf" })), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 5000);
  }
  function plain(entries, q) {
    return "SAMBA SY LOGICIELS (SSL) — Solution\n" + (q ? "Question : " + q + "\n" : "") + entries.map(function (e) {
      return "\n*" + e.t + "*\n" + e.s.map(function (s, i) { return (i + 1) + ". " + s; }).join("\n") + (e.n ? "\n→ " + e.n : "");
    }).join("\n") + "\n\nAssistance : " + C.tel1 + " / " + C.tel2;
  }
  function share(u8, name, entries, q) {
    var f = null; try { f = new File([u8], name, { type: "application/pdf" }); } catch (e) { }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) {
      navigator.share({ files: [f], title: entries[0].t, text: "Solution SSL : " + entries[0].t }).catch(function () { });
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(plain(entries, q)), "_blank");
      toast("Votre appareil ne partage pas les fichiers depuis le navigateur : le texte de la solution est envoyé par WhatsApp. Téléchargez aussi le PDF pour le joindre.");
    }
  }
  var SK = "ssl_solutions_v1";
  function loadSaved() { try { return JSON.parse(localStorage.getItem(SK) || "[]"); } catch (e) { return []; } }
  function putSaved(a) { try { localStorage.setItem(SK, JSON.stringify(a)); return true; } catch (e) { toast("Enregistrement impossible : l’espace du navigateur est plein ou bloqué. Téléchargez le PDF à la place."); return false; } }
  function b64(u8) { var s = ""; for (var i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); }
  function unb64(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function saveLocal(entries, q) {
    var u8 = buildPdf(entries, q), a = loadSaved();
    a.unshift({ id: Date.now() + "-" + Math.floor(Math.random() * 1e4), ts: Date.now(), q: q || "", app: entries[0].a, titles: entries.map(function (e) { return e.t; }), name: fileName(entries), pdf: b64(u8) });
    if (putSaved(a)) { renderSaved(); toast("Solution enregistrée dans « Mes solutions » sur cet appareil."); }
  }
  function renderSaved() {
    var box = $("#aideSaved"); if (!box) return;
    var a = loadSaved();
    box.innerHTML = a.length ? a.map(function (it) {
      var d = new Date(it.ts);
      return '<div class="s-item"><div class="s-txt"><strong>' + esc(it.titles.join(" • ")) + '</strong><small>' + esc(appName(it.app)) + " · " + d.toLocaleDateString("fr-FR") + (it.q ? " · « " + esc(it.q) + " »" : "") + '</small></div><div class="a-acts"><button type="button" class="a-btn" data-act="s-dl" data-id="' + it.id + '">⬇ PDF</button><button type="button" class="a-btn" data-act="s-share" data-id="' + it.id + '">📤</button><button type="button" class="a-btn a-del" data-act="s-del" data-id="' + it.id + '" aria-label="Supprimer">🗑</button></div></div>';
    }).join("") : '<p class="a-empty">Aucune solution enregistrée pour l’instant. Cliquez sur « 💾 Enregistrer » sous une solution pour la garder, même sans Internet.</p>';
  }
  function exportSaved() {
    var a = loadSaved(); if (!a.length) { toast("Rien à exporter pour l’instant."); return; }
    var s = JSON.stringify({ type: "ssl-mes-solutions", version: 1, items: a }), u = new Uint8Array(s.length), enc8 = new TextEncoder().encode(s);
    var url = URL.createObjectURL(new Blob([enc8], { type: "application/json" })), l = document.createElement("a");
    l.href = url; l.download = "SSL_Mes_solutions.json"; document.body.appendChild(l); l.click(); setTimeout(function () { l.remove(); URL.revokeObjectURL(url); }, 4000);
  }
  function importSaved(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result); if (!d || d.type !== "ssl-mes-solutions" || !Array.isArray(d.items)) throw 0;
        var a = loadSaved(), ids = a.map(function (x) { return x.id; }), n = 0;
        d.items.forEach(function (x) { if (x && x.id && x.pdf && ids.indexOf(x.id) < 0) { a.push(x); n++; } });
        a.sort(function (p, q) { return q.ts - p.ts; });
        if (putSaved(a)) { renderSaved(); toast(n + " solution(s) importée(s)."); }
      } catch (e) { toast("Ce fichier n’est pas un export « Mes solutions » valide."); }
    };
    r.readAsText(file);
  }

  /* ───────── Guides : cartes ───────── */
  function renderGuides() {
    var box = $("#guideCards"); if (!box) return;
    box.innerHTML = ["ssl", "forage", "sante", "commerce"].map(function (id) {
      var g = G[id], h = '<article class="h-card"><div class="h-head"><span class="h-ico" aria-hidden="true">' + g.icone + "</span><div><h3>" + esc(g.nom) + "</h3>";
      if (g.file) {
        h += "<p>" + g.pages + " pages · mise à jour : " + esc(g.maj) + '</p></div></div><div class="h-act"><a class="btn-dl" href="' + g.file + '" download>⬇ Tout le guide (PDF)</a><a class="btn-view" href="' + g.file + '" target="_blank" rel="noopener">👁 Lire en ligne</a></div>' +
          '<details class="h-parts"><summary>Ou ne télécharger que la partie qui vous intéresse</summary><ul>' + g.parts.map(function (p) {
            return "<li><span><b>" + esc(p.ch) + "</b> " + esc(p.t) + " <small>(p. " + p.a + "–" + p.b + ')</small></span><span class="h-lnk"><a href="' + p.f + '" download aria-label="Télécharger cette partie">⬇</a><a href="' + g.file + "#page=" + p.a + '" target="_blank" rel="noopener" aria-label="Lire à la page ' + p.a + '">👁</a></span></li>';
          }).join("") + "</ul></details>";
      } else {
        h += '<p class="h-soon">Guide PDF bientôt disponible</p></div></div><p class="h-txt">En attendant, la zone « Résolution des problèmes » répond déjà à vos questions sur cette application.</p>';
      }
      return h + '<button type="button" class="h-ask" data-act="ask" data-app="' + g.app + '">🛠 J’ai un problème avec cette application</button></article>';
    }).join("");
  }

  /* ───────── Vidéos ───────── */
  var VAPPS = [["scolaire", "🎓 Scolaire"], ["sante", "🏥 Santé"], ["forage", "💧 Forage"], ["commerce", "🛒 Commerce"], ["association", "🤝 Association"]];
  var VNAME = { scolaire: "Gestion scolaire", sante: "Gestion sanitaire", forage: "Gestion de forage", commerce: "Gestion commerciale", association: "Gestion associative" };
  function ts(s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function vidCard(v) {
    var ch = (v.chapitres || []).map(function (c) { return '<button type="button" class="v-chap" data-act="play" data-id="' + v.id + '" data-s="' + c.s + '">▶ ' + ts(c.s) + " " + esc(c.t) + "</button>"; }).join("");
    return '<div class="v-card"><div class="v-thumb" id="vt-' + v.id + '"><img src="https://img.youtube.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.style.display=\'none\'"><button type="button" class="v-play" data-act="play" data-id="' + v.id + '" data-s="0" aria-label="Regarder la vidéo ici"></button><span class="v-leg"><strong>' + esc(v.t) + '</strong><span>Regarder ici</span></span></div><div class="a-acts"><a class="a-btn" target="_blank" rel="noopener" href="https://youtu.be/' + v.id + '">▶ Ouvrir sur YouTube</a></div>' + (ch ? '<div class="v-chaps"><small>Aller directement à :</small>' + ch + "</div>" : "") + "</div>";
  }
  function showVideo(app, why) {
    var out = $("#vidOut"); if (!out) return;
    $$("#vidChips .v-chip").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-app") === app); });
    var list = VID[app] || [], g = null, gid;
    for (gid in G) if (G[gid].app === app) g = G[gid];
    var h = (why ? '<p class="a-count">' + why + "</p>" : "") + "<h4 class=\"v-h\">" + esc(VNAME[app] || app) + " (SSL)</h4>";
    if (list.length) h += list.map(vidCard).join("");
    else h += '<div class="a-none"><strong>🎬 Vidéo bientôt disponible.</strong><p>Souhaitez-vous la voir en priorité ? Dites-le-nous, cela nous aide à choisir les prochaines vidéos.</p><div class="a-acts"><a class="a-btn a-wa" target="_blank" rel="noopener" href="https://wa.me/' + C.wa + "?text=" + encodeURIComponent("Bonjour SSL, je souhaite la vidéo de présentation : " + (VNAME[app] || app)) + '">💬 Demander cette vidéo</a></div></div>';
    h += '<div class="a-acts a-sub">' + (g && g.file ? '<a class="a-btn" href="#guide">📕 Lire le guide de cette application</a>' : "") + '<button type="button" class="a-btn" data-act="ask" data-app="' + (g ? g.app : "all") + '">🛠 Poser une question</button></div>';
    out.innerHTML = h;
  }
  function vidSearch(q) {
    var out = $("#vidOut"); q = (q || "").trim(); if (!q) return;
    var res = search(q, "all"), top = res[0];
    if (!top) { out.innerHTML = '<div class="a-none"><strong>Je n’ai pas trouvé de sujet correspondant.</strong><p>Choisissez votre application ci-dessus, ou posez la question à l’équipe.</p></div>' + helpBox(q, "all"); return; }
    var app = top.e.a === "general" ? "scolaire" : top.e.a;
    showVideo(app, "Pour « " + esc(q) + " » : sujet « " + esc(top.e.t) + " »");
    out.insertAdjacentHTML("beforeend", '<h4 class="v-h">En attendant, la solution écrite</h4>' + card(top.e, "guide"));
  }

  /* ───────── Actions (délégation) ───────── */
  function entryById(i) { return KB[+i]; }
  function resultsEntries() { return last.res.map(function (r) { return r.e; }); }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act]"); if (!b) return;
    var act = b.getAttribute("data-act"), e, es, u8, items;
    if (act === "pdf" || act === "pdfall" || act === "save" || act === "share") {
      es = act === "pdfall" ? resultsEntries() : [entryById(b.getAttribute("data-i"))];
      if (!es[0]) return;
      if (act === "save") return saveLocal(es, last.q);
      u8 = buildPdf(es, last.q);
      if (act === "share") return share(u8, fileName(es), es, last.q);
      download(u8, fileName(es)); toast("Fiche PDF créée : vérifiez votre dossier Téléchargements. Vous pouvez aussi l’enregistrer dans « Mes solutions » ou la partager.");
    } else if (act === "s-dl" || act === "s-share" || act === "s-del") {
      var id = b.getAttribute("data-id"), a = loadSaved(), it = a.filter(function (x) { return x.id === id; })[0]; if (!it) return;
      if (act === "s-del") { if (confirm("Supprimer cette solution enregistrée ?")) { putSaved(a.filter(function (x) { return x.id !== id; })); renderSaved(); } return; }
      u8 = unb64(it.pdf);
      if (act === "s-dl") download(u8, it.name);
      else share(u8, it.name, [{ t: it.titles[0], s: [], n: "" }], it.q);
    } else if (act === "ask") {
      var sel = $("#aideApp"); if (sel) sel.value = b.getAttribute("data-app") || "all";
      var s = $("#aide"); if (s) s.scrollIntoView({ behavior: "smooth" }); var q = $("#aideQ"); if (q) setTimeout(function () { q.focus(); }, 500);
    } else if (act === "tosol") {
      e = entryById(b.getAttribute("data-i")); var qq = $("#aideQ"), sl = $("#aideApp");
      if (sl) sl.value = e.a; if (qq) qq.value = e.t; showSolutions(e.t, e.a); var sc = $("#aide"); if (sc) sc.scrollIntoView({ behavior: "smooth" });
    } else if (act === "play") {
      var vid = b.getAttribute("data-id"), st = parseInt(b.getAttribute("data-s"), 10) || 0, box = $("#vt-" + vid);
      if (box) box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + vid + "?autoplay=1&rel=0" + (st ? "&start=" + st : "") + '" title="Vidéo SSL" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
    } else if (act === "vid-app") { showVideo(b.getAttribute("data-app")); }
  });

  /* ───────── Initialisation ───────── */
  function init() {
    renderGuides(); renderSaved();
    var vc = $("#vidChips");
    if (vc) { vc.innerHTML = VAPPS.map(function (a) { return '<button type="button" class="v-chip" data-act="vid-app" data-app="' + a[0] + '">' + a[1] + "</button>"; }).join(""); showVideo("scolaire"); }
    on($("#aideForm"), "submit", function (e) { e.preventDefault(); showSolutions($("#aideQ").value, $("#aideApp").value); });
    on($("#guideFinderForm"), "submit", function (e) { e.preventDefault(); showGuideHits($("#gfQ").value, $("#gfApp").value); });
    on($("#vidFinderForm"), "submit", function (e) { e.preventDefault(); vidSearch($("#vidQ").value); });
    $$(".aide-sug").forEach(function (b) { on(b, "click", function () { $("#aideQ").value = b.getAttribute("data-q"); $("#aideApp").value = b.getAttribute("data-app") || "all"; showSolutions($("#aideQ").value, $("#aideApp").value); }); });
    on($("#aideExport"), "click", exportSaved);
    on($("#aideImportBtn"), "click", function () { $("#aideImport").click(); });
    on($("#aideImport"), "change", function (e) { if (e.target.files[0]) importSaved(e.target.files[0]); e.target.value = ""; });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $("#aideMic");
    if (mic) {
      if (!SR) mic.style.display = "none";
      else on(mic, "click", function () {
        try { var r = new SR(); r.lang = "fr-FR"; r.interimResults = false; mic.classList.add("rec");
          r.onresult = function (ev) { $("#aideQ").value = ev.results[0][0].transcript; showSolutions($("#aideQ").value, $("#aideApp").value); };
          r.onend = function () { mic.classList.remove("rec"); }; r.onerror = function () { mic.classList.remove("rec"); toast("Micro indisponible : écrivez votre question."); }; r.start();
        } catch (e) { toast("Micro indisponible : écrivez votre question."); }
      });
    }
  }
  window.SSLAide = { search: search, buildPdf: buildPdf, kb: KB };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
