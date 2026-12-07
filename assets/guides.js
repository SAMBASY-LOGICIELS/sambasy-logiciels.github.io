/* SSL — Guides par partie + Assistant de réponses (100 % hors ligne, sans clé ni serveur) */
(function () {
  'use strict';
  var G = window.SSL_G; if (!G) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LV = { E: 'Élémentaire', P: 'Préscolaire', M: 'Moyen Secondaire' };
  var GUIDE_DIR = 'guides/';
  var fmtSize = function (k) { return k >= 1024 ? (k / 1024).toFixed(1).replace('.', ',') + ' Mo' : k + ' Ko'; };
  var partsOf = function (app, lv) {
    return G.parts.filter(function (p) { return p.a === app && (p.lv === '*' || p.lv === lv); });
  };
  var secOK = function (s, lv) { return s.lv === '*' || !lv || s.lv.indexOf(lv) >= 0; };

  /* ---------- Rendu d'une section (réponse détaillée pour débutant) ---------- */
  function renderBlocks(sec) {
    var h = '', steps = [], rows = [], quotes = [], ex = [], figs = [];
    function flush() {
      if (steps.length) { h += '<ol class="g-steps">' + steps.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; steps = []; }
      if (rows.length) {
        h += '<div class="g-tw"><table class="g-t">' + rows.map(function (r, i) { return '<tr>' + r.map(function (c) { return (i === 0 ? '<th>' : '<td>') + esc(c) + (i === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; }).join('') + '</table></div>'; rows = [];
      }
    }
    sec.b.forEach(function (b) {
      var t = b[0];
      if (t === 's') { if (rows.length) flush(); steps.push(esc(b[2])); (b[2].match(/«[^»]{3,120}»/g) || []).forEach(function (q) { if (/confirm|apparai|message|affich|s'afficher|indique/i.test(b[2])) quotes.push(q); }); }
      else if (t === 'r') { if (steps.length) flush(); rows.push(b[1]); }
      else {
        flush();
        if (t === 'p') h += '<p>' + esc(b[1]) + '</p>';
        else if (t === 'h') h += '<h5 class="g-h">' + esc(b[1]) + '</h5>';
        else if (t === 'f') { figs.push(b[1]); h += '<div class="g-fig">🖼️ <b>Écran concerné —</b> ' + esc(b[1].replace(/^Figure \d+ — /, '')) + ' <i>(voir ' + esc(b[1].split(' — ')[0]) + ' dans le PDF)</i></div>'; }
        else if (t === 'x') {
          var lab = { e: '📘 Simulation (exemple chiffré)', n: '📝 À savoir', w: '⚠️ Attention', t: '💡 Astuce' }[b[1]];
          if (b[1] === 'e') ex.push(b[2]);
          h += '<div class="g-box gb-' + b[1] + '"><b>' + lab + '</b><br>' + esc(b[2]) + '</div>';
        }
      }
    });
    flush();
    return { html: h, ex: ex, quotes: quotes, figs: figs };
  }
  function whereTo(sec) {
    var txt = sec.b.filter(function (b) { return b[0] === 'p'; }).map(function (b) { return b[1]; }).join(' ');
    var m = txt.match(/(?:Menu|Rubrique)\s*:\s*([^.]{3,90})/i);
    return m ? m[1].trim() : '';
  }
  function renderSection(sec, opt) {
    opt = opt || {};
    var app = G.apps[sec.a], part = G.parts.filter(function (p) { return p.a === sec.a && p.id === sec.part && (p.lv === '*' || (sec.lv.indexOf(p.lv) >= 0 && (!opt.lv || p.lv === opt.lv))); });
    var pt = part[0];
    var r = renderBlocks(sec);
    var h = '<div class="a-card g-ans" data-sid="' + sec.id + '"><div class="a-top"><span class="a-tag a-' + (sec.a === 'scolaire' ? 'scolaire' : sec.a) + '">' + esc(app.n) + (LV[sec.lv] ? ' · ' + LV[sec.lv] : '') + '</span><span class="a-src">Guide ' + esc(app.n) + ' · section ' + esc(sec.k) + ' · page ' + sec.p + '</span></div>';
    h += '<h4>' + esc(sec.t) + '</h4>';
    var w = whereTo(sec);
    h += '<div class="g-lead">👋 <b>Pour débutant :</b> ouvrez l\'application sur votre appareil et gardez cette fiche à côté. Chaque ligne numérotée = un geste (un clic ou une saisie). Prenez une donnée fictive pour vous entraîner.' + (w ? '<br>🧭 <b>Où aller :</b> ' + esc(w) : '') + '</div>';
    h += r.html;
    if (!r.ex.length) {
      h += '<div class="g-box g-e"><b>🧪 Simulation guidée</b><br>Faites l\'essai avec des données fictives (un faux nom, des montants simples) en suivant les étapes numérotées ci-dessus, dans l\'ordre.' + (r.quotes.length ? ' À la fin, vous devez voir le message : ' + r.quotes.slice(0, 2).map(esc).join(' ; ') + '.' : ' Vérifiez ensuite que le résultat apparaît bien dans le tableau ou dans l\'aperçu.') + '</div>';
    } else if (r.quotes.length) {
      h += '<div class="g-box g-n"><b>✅ Comment savoir que c\'est réussi ?</b><br>' + r.quotes.slice(0, 2).map(esc).join(' ; ') + '</div>';
    }
    h += '<div class="a-acts g-acts">';
    if (pt) h += '<a class="a-btn a-main" href="' + GUIDE_DIR + encodeURI(pt.f) + '" download>⬇ PDF de cette partie (' + pt.pages + ' p.)</a>';
    if (!opt.inline) h += '<button type="button" class="a-btn" data-act="save">💾 Enregistrer</button><button type="button" class="a-btn" data-act="print">🖨 Imprimer / PDF</button><button type="button" class="a-btn a-wa" data-act="wa">📲 WhatsApp</button>';
    h += '</div></div>';
    return h;
  }

  /* ---------- Moteur de recherche hors ligne ---------- */
  var STOP = 'le la les un une des du de d l a au aux et ou en dans sur sous pour par avec sans ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos je tu il elle on nous vous ils elles est suis sont etre faire fait faut comment quoi que qui quel quelle quels y ne pas plus se s qu c j m n t si mais donc car puis alors aussi tout toute tous gerer gere partie rubrique expliquer explique moi veux voudrais peux peut dire donner donne detail details detaille detailler resume resumer application appli logiciel debutant simulation simulations'.split(' ');
  var SYN = { backup: 'sauvegarde', sauvegarder: 'sauvegarde', copie: 'sauvegarde', exporter: 'sauvegarde', restaurer: 'sauvegarde', telephone: 'transfert', pc: 'transfert', ordinateur: 'transfert', pdf: 'imprimer', impression: 'imprimer', recu: 'facture', ticket: 'ticket', medicament: 'medicament', dette: 'dette', eleve: 'eleve', paiement: 'finance', mensualite: 'finance', scolarite: 'finance', inscription: 'finance', retard: 'absence', note: 'note', devoir: 'note', composition: 'note', passer: 'passage', passe: 'passage' };
  function norm(s) { return String(s).toLowerCase().replace(/[’`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe'); }
  function stem(w) {
    w = w.replace(/(s|x)$/, '');
    if (w.length > 6) w = w.replace(/(ations?|ement|ements|ments?)$/, '');
    if (w.length > 4) w = w.replace(/(er|ez|e)$/, '');
    return w;
  }
  function toks(s, keepStop) {
    return norm(s).replace(/[^a-z0-9']+/g, ' ').split(/\s+/).map(function (w) { return w.split("'").pop(); }).filter(function (w) { return w && (keepStop || (STOP.indexOf(w) < 0 && w.length > 1)); }).map(function (w) { return stem(SYN[w] || w); });
  }
  var idx = null;
  function build() {
    var df = {}; idx = { n: G.secs.length, docs: [], df: df };
    G.secs.forEach(function (s) {
      var text = s.b.map(function (b) { return Array.isArray(b[b.length - 1]) ? b[b.length - 1].join(' ') : b[b.length - 1]; }).join(' ');
      var tt = toks(s.t), tf = {}, seen = {};
      toks(text).forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
      tt.forEach(function (w) { tf[w] = tf[w] || 0; });
      Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      var part = G.parts.filter(function (p) { return p.a === s.a && p.id === s.part; })[0];
      idx.docs.push({ s: s, tt: tt, tf: tf, nt: norm(s.t), ntext: norm(text), ptok: part ? toks(part.t) : [] });
    });
  }
  var APPKW = {
    scolaire: 'ecole eleve bulletin enseignant maitre professeur classe scolaire prescolaire elementaire secondaire college lycee bfem cfee examen trimestre semestre composition devoir matricule paame codec', 
    sante: 'sante patient pharmacie medicament consultation mutuelle ordonnance dispensaire',
    commerce: 'commerce boutique article catalogue caisse vente stock client avance dette devise cachet logo',
    forage: 'forage compteur index m3 abonne eau coupure consommation bon coupure employe bulletin paiement fond caisse',
    association: 'association adherent cotisation pret echeance bureau tresorerie reunion proces verbal pv membre'
  };
  function detectApp(q) {
    var nq = ' ' + norm(q) + ' ', best = null, bs = 0;
    Object.keys(APPKW).forEach(function (a) {
      var sc = 0; APPKW[a].split(' ').forEach(function (k) { if (k.length > 3 && nq.indexOf(' ' + k) >= 0) sc++; });
      if (sc > bs) { bs = sc; best = a; }
    });
    return best;
  }
  function detectLevel(q) {
    var nq = norm(q);
    if (/prescolaire|creche|maternelle|petite section|grande section/.test(nq)) return 'P';
    if (/moyen|secondaire|college|lycee|bfem|\bbac\b|6eme|5eme|4eme|3eme|terminale|seconde|semestre|examen blanc/.test(nq)) return 'M';
    if (/elementaire|primaire|\bci\b|\bcp\b|ce1|ce2|cm1|cm2|cfee|trimestre/.test(nq)) return 'E';
    return null;
  }
  function search(q, app, lv) {
    if (!idx) build();
    var qt = toks(q), res = [];
    if (!qt.length) return res;
    var nq = norm(q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    idx.docs.forEach(function (d) {
      var s = d.s;
      if (app && app !== 'all' && s.a !== app) return;
      if (!secOK(s, lv)) return;
      var sc = 0, hit = 0;
      qt.forEach(function (w) {
        var df = idx.df[w] || 0; if (!df) return;
        var idf = Math.log(1 + idx.n / df);
        var inT = d.tt.indexOf(w) >= 0, tf = d.tf[w] || 0, inP = d.ptok.indexOf(w) >= 0;
        if (inT || tf || inP) hit++;
        sc += idf * ((inT ? 4 : 0) + Math.min(tf, 5) * 0.8 + (inP ? 1.5 : 0));
      });
      for (var i = 0; i < qt.length - 1; i++) {
        var raw = norm(q).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
      }
      // bonus pour expressions exactes (2 mots consécutifs)
      var rw = nq.split(' ').filter(function (w) { return STOP.indexOf(w) < 0; });
      for (var j = 0; j < rw.length - 1; j++) { var bg = rw[j] + ' ' + rw[j + 1]; if (d.nt.indexOf(bg) >= 0) sc += 8; else if (d.ntext.indexOf(bg) >= 0) sc += 2.5; }
      if (!hit) return;
      sc *= 0.55 + 0.45 * hit / qt.length;
      if (s.k.indexOf('.') < 0) sc *= 0.9; // section de chapitre (plus générale)
      res.push({ s: s, sc: sc });
    });
    res.sort(function (a, b) { return b.sc - a.sc; });
    return res;
  }
  /* ---------- Assistant (#aide) ---------- */
  var cur = { q: '', app: 'all', lv: '' };
  function fillSelect(sel, withAll) {
    var h = withAll ? '<option value="all">Toutes les applications</option>' : '';
    Object.keys(G.apps).forEach(function (k) { h += '<option value="' + k + '">' + G.apps[k].i + ' ' + esc(G.apps[k].n) + '</option>'; });
    sel.innerHTML = h;
  }
  function answer(q, app, lv, opt) {
    var out = $('#aideRes'); if (!out) return;
    opt = opt || {};
    cur = { q: q, app: app, lv: lv };
    var autoApp = false;
    if (app === 'all') { var da = detectApp(q); if (da) { app = da; autoApp = true; } }
    var lvAuto = false;
    if (!lv && app === 'scolaire') { var dl = detectLevel(q); if (dl) { lv = dl; lvAuto = true; } }
    var rs = search(q, app, lv);
    var h = '';
    if (!rs.length || rs[0].sc < 2) {
      h = '<div class="a-none"><b>Je n\'ai pas trouvé de passage précis.</b><p>Essayez avec d\'autres mots (par exemple : « imprimer le bulletin », « clôturer le mois », « encaisser une cotisation »), ou choisissez l\'application ci-dessus. Vous pouvez aussi parcourir les parties dans la section <a href="#guide">Guides d\'utilisation</a>.</p></div>';
      out.innerHTML = h; return;
    }
    var main = rs[0].s, group = [main];
    if (main.k.indexOf('.') < 0) {
      group = G.secs.filter(function (s) { return s.a === main.a && s.k.split('.')[0] === main.k && secOK(s, lv) && (s.lv === main.lv); }).slice(0, 8);
      if (group.length < 2) group = [main];
    }
    h += '<div class="a-count">📍 ' + esc(G.apps[main.a].n) + (LV[main.lv] ? ' · ' + LV[main.lv] : (lv ? ' · ' + LV[lv] : '')) + ' — partie trouvée : <b>' + esc(main.t) + '</b></div>';
    if (main.a === 'scolaire') {
      h += '<div class="g-chips">Niveau : ' + ['', 'P', 'E', 'M'].map(function (c) { return '<button type="button" class="aide-sug g-lv' + ((lv || '') === c ? ' on' : '') + '" data-lv="' + c + '">' + (c ? LV[c] : 'Tous') + '</button>'; }).join('') + '</div>';
    }
    group.forEach(function (s) { h += renderSection(s, { lv: lv }); });
    var more = rs.filter(function (r) { return group.indexOf(r.s) < 0 && r.sc > rs[0].sc * 0.35; }).slice(0, 4);
    if (more.length) {
      h += '<div class="g-more"><b>Voir aussi :</b> ' + more.map(function (r) { return '<button type="button" class="aide-sug" data-sid="' + r.s.id + '">' + esc(r.s.t) + (LV[r.s.lv] && r.s.t.indexOf(LV[r.s.lv]) < 0 ? ' (' + LV[r.s.lv] + ')' : '') + '</button>'; }).join(' ') + '</div>';
    }
    out.innerHTML = h;
    if (!opt.noscroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function showSection(id) {
    var s = G.secs[id]; $('#aideRes').innerHTML = renderSection(s, {}); $('#aideRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  /* sauvegarde locale des fiches */
  var KEY = 'ssl_fiches_v2';
  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function putSaved(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { alert('Enregistrement impossible sur cet appareil.'); } renderSaved(); }
  function renderSaved() {
    var box = $('#aideSaved'); if (!box) return;
    var a = saved();
    box.innerHTML = a.length ? a.map(function (f, i) { return '<div class="g-saved"><span><b>' + esc(f.t) + '</b><br><small>' + esc(f.app) + ' · ' + esc(f.d) + '</small></span><span class="a-acts"><button type="button" class="a-btn" data-open="' + f.sid + '">Ouvrir</button><button type="button" class="a-btn a-del" data-del="' + i + '">🗑</button></span></div>'; }).join('') : '<p class="a-empty">Aucune fiche enregistrée pour le moment.</p>';
  }
  function plain(sec) {
    var L = [G.apps[sec.a].n + ' — ' + sec.t, ''];
    sec.b.forEach(function (b) { if (b[0] === 's') L.push(b[1] + '. ' + b[2]); else if (b[0] === 'r') L.push(' - ' + b[1].join(' | ')); else if (b[0] === 'x') L.push(({ e: 'EXEMPLE : ', n: 'À SAVOIR : ', w: 'ATTENTION : ', t: 'ASTUCE : ' })[b[1]] + b[2]); else if (b[0] !== 'f') L.push(b[1]); });
    L.push('', 'SAMBA SY LOGICIELS — La rénovation digitale');
    return L.join('\n');
  }
  function printSection(sec) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open();
    d.write('<html><head><meta charset="utf-8"><title>' + esc(sec.t) + '</title><style>body{font:14px Arial,sans-serif;color:#111;padding:16px}h1{font-size:20px;color:#0a2458}h3{margin:14px 0 4px}li{margin:4px 0}.b{border-left:4px solid #1456c7;background:#eff6ff;padding:6px 10px;margin:8px 0}.w{border-color:#eab308;background:#fffbeb}table{border-collapse:collapse}td,th{border:1px solid #999;padding:3px 6px}</style></head><body><h1>' + esc(G.apps[sec.a].n) + ' — ' + esc(sec.t) + '</h1><div id="c"></div></body></html>');
    d.close();
    var tmp = document.createElement('div'); tmp.innerHTML = renderBlocks(sec).html.replace(/class="g-box gb-(\w)"/g, 'class="b $1"').replace(/<div class="g-fig">.*?<\/div>/g, '');
    d.getElementById('c').innerHTML = tmp.innerHTML + '<p><small>SAMBA SY LOGICIELS — La rénovation digitale</small></p>';
    setTimeout(function () { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 2000); }, 300);
  }
  function wireAnswerActions(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var card = b.closest('.g-ans'), sid = card && +card.getAttribute('data-sid');
      if (b.dataset.lv !== undefined && !card) { answer(cur.q, cur.app === 'all' ? 'scolaire' : cur.app, b.dataset.lv, { noscroll: true }); return; }
      if (b.dataset.sid && !card) { showSection(+b.dataset.sid); return; }
      if (b.dataset.open) { showSection(+b.dataset.open); return; }
      if (b.dataset.del !== undefined) { var a = saved(); a.splice(+b.dataset.del, 1); putSaved(a); return; }
      if (!card) return;
      var s = G.secs[sid];
      if (b.dataset.act === 'save') { var a2 = saved(); if (!a2.some(function (f) { return f.sid === sid; })) a2.unshift({ sid: sid, t: s.t, app: G.apps[s.a].n, d: new Date().toLocaleDateString('fr-FR') }); putSaved(a2); b.textContent = '✔ Enregistré'; }
      else if (b.dataset.act === 'print') printSection(s);
      else if (b.dataset.act === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(plain(s)), '_blank', 'noopener');
    });
  }
  function initAssistant() {
    var form = $('#aideForm'); if (!form) return;
    fillSelect($('#aideApp'), true);
    var sugs = [['Examen blanc (Moyen Secondaire)', 'comment gérer la partie examen blanc', 'scolaire'], ['Bulletins du Moyen Secondaire', 'éditer les bulletins moyen secondaire', 'scolaire'], ['Finance de l\'école', 'encaisser les mensualités et inscriptions', 'scolaire'], ['Ticket de consultation', 'émettre un ticket de consultation', 'sante'], ['Vente en pharmacie', 'faire une vente de pharmacie', 'sante'], ['Faire une vente (commerce)', 'faire une vente et éditer la facture', 'commerce'], ['Clôturer le mois (forage)', 'clôturer le mois', 'forage'], ['Bon de coupure', 'éditer un bon de coupure', 'forage'], ['Encaisser une cotisation', 'encaisser une cotisation et éditer un reçu', 'association'], ['Sauvegarder mes données', 'sauvegarder et restaurer mes données', 'all']];
    var sb = $('.aide-sugs', form);
    sb.innerHTML = '<small>Questions fréquentes :</small>' + sugs.map(function (s) { return '<button type="button" class="aide-sug" data-q="' + esc(s[1]) + '" data-app="' + s[2] + '">' + esc(s[0]) + '</button>'; }).join('');
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = $('#aideQ').value.trim(); if (q) answer(q, $('#aideApp').value, ''); });
    sb.addEventListener('click', function (e) { var b = e.target.closest('.aide-sug'); if (!b) return; $('#aideQ').value = b.dataset.q; $('#aideApp').value = b.dataset.app; answer(b.dataset.q, b.dataset.app, ''); });
    $('#aideQ').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    wireAnswerActions($('#aide'));
    // dictée vocale
    var mic = $('#aideMic'), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (mic) {
      if (!SR) mic.style.display = 'none';
      else mic.addEventListener('click', function () {
        var r = new SR(); r.lang = 'fr-FR'; r.interimResults = false; mic.classList.add('rec');
        r.onresult = function (ev) { $('#aideQ').value = ev.results[0][0].transcript; };
        r.onend = function () { mic.classList.remove('rec'); if ($('#aideQ').value.trim()) form.requestSubmit(); };
        r.onerror = function () { mic.classList.remove('rec'); };
        try { r.start(); } catch (x) { mic.classList.remove('rec'); }
      });
    }
    var ex = $('#aideExport'), im = $('#aideImportBtn'), fi = $('#aideImport');
    if (ex) ex.addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(saved())], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'mes-fiches-ssl.json'; document.body.appendChild(a); a.click(); a.remove();
    });
    if (im) im.addEventListener('click', function () { fi.click(); });
    if (fi) fi.addEventListener('change', function () {
      var f = fi.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var a = JSON.parse(rd.result), c = saved(); a.forEach(function (x) { if (x && typeof x.sid === 'number' && G.secs[x.sid] && !c.some(function (y) { return y.sid === x.sid; })) c.push({ sid: x.sid, t: G.secs[x.sid].t, app: G.apps[G.secs[x.sid].a].n, d: x.d || '' }); }); putSaved(c); } catch (e) { alert('Fichier non valide.'); } };
      rd.readAsText(f);
    });
    renderSaved();
  }

  /* ---------- Choix de l'application, de la partie, du guide complet (#guide) ---------- */
  function initGuides() {
    var box = $('#guideCards'); if (!box) return;
    var st = { app: '', lv: 'E' };
    function render() {
      var h = '<div class="g-step"><h3><span class="g-n">1</span> Choisissez votre application</h3><div class="g-apps">';
      Object.keys(G.apps).forEach(function (k) {
        var a = G.apps[k];
        h += '<button type="button" class="g-app' + (st.app === k ? ' on' : '') + '" data-app="' + k + '"><span class="g-ai">' + a.i + '</span><b>' + esc(a.n) + '</b><small>' + esc(a.d) + '</small></button>';
      });
      h += '</div></div>';
      if (st.app) {
        var A = G.apps[st.app];
        h += '<div class="g-step" id="gPanel"><h3><span class="g-n">2</span> ' + esc(A.n) + ' : téléchargez tout le guide ou une seule partie</h3>';
        var whole = G.parts.filter(function (p) { return p.a === st.app && p.id === 'whole'; })[0];
        if (st.app === 'scolaire') {
          h += '<div class="g-lvl"><span>Niveau :</span>' + ['P', 'E', 'M'].map(function (c) { return '<button type="button" class="g-lv-btn' + (st.lv === c ? ' on' : '') + '" data-lv="' + c + '">' + LV[c] + '</button>'; }).join('') + '</div>';
        }
        h += '<div class="g-whole"><div><b>📕 Tout le guide ' + esc(A.n) + '</b><br><small>' + whole.pages + ' pages · ' + fmtSize(whole.s) + (st.app === 'scolaire' ? ' · couvre les trois niveaux' : '') + '</small></div><a class="a-btn a-main" href="' + GUIDE_DIR + encodeURI(whole.f) + '" download>⬇ Télécharger le guide complet</a></div>';
        var ps = partsOf(st.app, st.app === 'scolaire' ? st.lv : '*').filter(function (p) { return p.id !== 'whole'; });
        if (st.app === 'scolaire' && st.lv === 'P') h += '<p class="g-info">ℹ️ Le préscolaire fonctionne comme l\'élémentaire ; il n\'a pas de rubrique « Essai ».</p>';
        if (st.app === 'scolaire' && st.lv === 'M') h += '<p class="g-info">ℹ️ Au Moyen Secondaire, l\'« Essai » s\'appelle <b>Examen blanc</b> (BFEM et BAC). Finance et Outils administratifs fonctionnent comme dans l\'élémentaire.</p>';
        h += '<div class="g-parts">';
        var n = 0;
        ps.forEach(function (p) {
          if (p.id === 'intro' || p.id === 'annexe') return;
          n++;
          h += partRow(p, n);
        });
        h += '</div><details class="g-extra"><summary>Compléments : bien démarrer, problèmes fréquents, aide-mémoire</summary><div class="g-parts">' + ps.filter(function (p) { return p.id === 'intro' || p.id === 'annexe'; }).map(function (p) { return partRow(p, '+'); }).join('') + '</div></details>';
        h += '</div>';
      }
      box.innerHTML = h;
    }
    function partRow(p, n) {
      return '<div class="g-part" data-pid="' + p.id + '" data-plv="' + p.lv + '"><div class="g-pt"><span class="g-n">' + n + '</span><div><b>' + esc(p.t) + '</b><br><small>' + p.pages + ' page' + (p.pages > 1 ? 's' : '') + ' · ' + fmtSize(p.s) + '</small></div></div><div class="a-acts"><a class="a-btn a-main" href="' + GUIDE_DIR + encodeURI(p.f) + '" download>⬇ PDF</a><button type="button" class="a-btn" data-read="1">👁 Lire ici</button><button type="button" class="a-btn" data-ask="1">💬 Poser une question</button></div><div class="g-read"></div></div>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.app) { st.app = b.dataset.app; render(); var pn = $('#gPanel'); if (pn) pn.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (b.dataset.lv) { st.lv = b.dataset.lv; render(); return; }
      var row = b.closest('.g-part'); if (!row) return;
      var pid = row.dataset.pid;
      if (b.dataset.read) {
        var rd = $('.g-read', row);
        if (rd.innerHTML) { rd.innerHTML = ''; b.textContent = '👁 Lire ici'; return; }
        var lv = st.app === 'scolaire' ? st.lv : '';
        var ss = G.secs.filter(function (s) { return s.a === st.app && s.ps.indexOf(pid) >= 0 && secOK(s, lv); });
        rd.innerHTML = ss.map(function (s) { return renderSection(s, { inline: true, lv: lv }); }).join('') || '<p class="a-empty">Contenu à lire dans le PDF.</p>';
        b.textContent = '✖ Fermer la lecture';
      }
      if (b.dataset.ask) {
        var p = G.parts.filter(function (x) { return x.a === st.app && x.id === pid && (x.lv === '*' || x.lv === st.lv); })[0];
        $('#aideApp').value = st.app; $('#aideQ').value = 'Comment gérer la partie ' + p.t + (st.app === 'scolaire' ? ' ' + LV[st.lv] : '');
        $('#aide').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { answer($('#aideQ').value, st.app, st.app === 'scolaire' ? st.lv : '', { noscroll: true }); }, 350);
      }
    });
    render();
  }
  function init() { initGuides(); initAssistant(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
