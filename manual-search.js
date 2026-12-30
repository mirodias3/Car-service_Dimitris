'use strict';
/* Αναζήτηση σε όλα τα service manual (PDF με OCR) + προβολή σελίδας μέσα στην εφαρμογή.
   Το ευρετήριο manuals/search-index.json φτιάχνεται από το tools/build_index.py (ή αυτόματα από το GitHub Action). */
(function () {
  const INDEX_URL = 'manuals/search-index.json';
  const PDFJS_URL = 'vendor/pdfjs/pdf.min.js';
  const PDFJS_WORKER = 'vendor/pdfjs/pdf.worker.min.js';
  const MAX_RESULTS = 300;

  const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Μικρότερο, χωρίς τόνους· κρατά το μήκος του κειμένου ίδιο ώστε οι θέσεις να ταιριάζουν στο πρωτότυπο */
  const norm = (s) => s.replace(/[^\u0000-\u007f]/g, (ch) => { const d = ch.normalize('NFD')[0]; return d || ch; }).toLowerCase();

  /* Βασικοί ελληνικοί όροι → αγγλικοί (τα manual είναι αγγλικά). Κλειδί: αρχή λέξης χωρίς τόνους. */
  const GLOSSARY = [
    ['ταπα', ['drain', 'plug']], ['λαδι', ['oil']], ['φιλτρ', ['filter']], ['μπουζι', ['spark', 'plug']],
    ['φρεν', ['brake']], ['τακακι', ['pad']], ['δισκ', ['disc']], ['ψυκτικ', ['coolant']], ['ψυγει', ['radiator']],
    ['ιμαντ', ['belt']], ['χρονισμ', ['timing']], ['αλυσιδ', ['chain']], ['ροπη', ['torque']], ['ροπες', ['torque']],
    ['στρεψη', ['torque']], ['βαλβιδ', ['valve']], ['διακεν', ['clearance']], ['κυλινδροκεφαλ', ['cylinder', 'head']],
    ['μπαταρι', ['battery']], ['εναλλακτ', ['alternator']], ['μιζα', ['starter']], ['συμπλεκτ', ['clutch']],
    ['κιβωτι', ['transmission']], ['διαφορικ', ['differential']], ['αμορτισερ', ['shock', 'absorber']],
    ['ανάρτηση', ['suspension']], ['αναρτηση', ['suspension']], ['τροχ', ['wheel']], ['παξιμαδ', ['nut']],
    ['μπουλον', ['bolt']], ['αντλια', ['pump']], ['θερμοστατ', ['thermostat']], ['καυσιμ', ['fuel']],
    ['βενζιν', ['fuel']], ['εξατμισ', ['exhaust']], ['αισθητηρ', ['sensor']], ['ασφαλει', ['fuse']],
    ['λαμπα', ['bulb']], ['υαλοκαθαρ', ['wiper']], ['κλιματισμ', ['air', 'conditioning']], ['αερα', ['air']],
    ['τιμονι', ['steering']], ['ημιαξον', ['axle']], ['φουσκα', ['boot']], ['στεγανοποι', ['seal']],
    ['φλαντζα', ['gasket']], ['ρουλεμαν', ['bearing']], ['ποσοτητα', ['capacity']], ['κινητηρ', ['engine']], ['υγρ', ['fluid']], ['ελαστικ', ['tire']], ['καμπιν', ['cabin']], ['ανεμιστηρ', ['fan']], ['ψυγειο', ['radiator']], ['χωρητικοτητα', ['capacity']], ['ακρομπαρ', ['tie', 'rod', 'end']], ['μπαλακι', ['ball', 'joint']], ['ψαλιδ', ['control', 'arm']], ['ημιαξον', ['drive', 'shaft']], ['ρουλεμαν', ['bearing']], ['αμορτισερ', ['shock', 'absorber']], ['κρεμαγιερ', ['steering', 'rack']], ['ευθυγραμμισ', ['alignment']], ['ζυγοσταθμισ', ['balance']], ['καπο', ['hood']], ['κλειδαρι', ['lock', 'latch']], ['ντιζα', ['cable']], ['πορτ', ['door']], ['παραθυρ', ['window']], ['καθρεφτ', ['mirror']], ['προφυλακτηρ', ['bumper']], ['φτερο', ['fender']], ['ταμπλο', ['instrument', 'panel']], ['καθισμ', ['seat']], ['ζωνη', ['seat', 'belt']], ['αεροσακ', ['airbag']], ['κλιματισμ', ['air', 'conditioning']], ['καλοριφερ', ['heater']], ['ψυγειο', ['radiator']], ['βεντιλατερ', ['cooling', 'fan']], ['αντλια', ['pump']], ['μπεκ', ['injector']], ['πεταλουδ', ['throttle']], ['λαμδα', ['oxygen', 'sensor']], ['καταλυτ', ['catalytic']], ['τουρμπ', ['turbo']], ['δισκοπλατ', ['clutch', 'disc']], ['βολαν', ['flywheel']], ['σασμαν', ['transmission']], ['διαφορικ', ['differential']], ['κεντρικ', ['propeller', 'shaft']], ['σταυρ', ['universal', 'joint']], ['μιζα', ['starter']], ['μπαταρι', ['battery']], ['δυναμο', ['alternator', 'generator']], ['αναφλεξ', ['ignition']], ['μπουζι', ['spark', 'plug']], ['πολλαπλασιαστ', ['ignition', 'coil']], ['αντλια βενζιν', ['fuel', 'pump']], ['φιλτρο βενζιν', ['fuel', 'filter']], ['εξατμισ', ['exhaust']], ['σιλανσιε', ['muffler']], ['φρενα', ['brake']], ['δισκοπλακ', ['brake', 'disc']], ['δαγκαν', ['caliper']], ['τρομπα φρεν', ['brake', 'master', 'cylinder']], ['σερβο', ['brake', 'booster']], ['abs', ['abs']], ['αμορτισερ', ['shock', 'absorber']], ['ελατηρι', ['spring']], ['ρουλεμαν', ['bearing']], ['μουαγιε', ['hub']], ['ημιαξον', ['drive', 'shaft']], ['μπιλιοφορ', ['cv', 'joint']], ['φουσκα', ['boot']], ['κρεμαγιερ', ['steering', 'rack']], ['αντλια τιμον', ['power', 'steering', 'pump']], ['υδραυλικ τιμον', ['power', 'steering']], ['συμπλεκτ', ['clutch']], ['δισκο πλατο', ['clutch']], ['ρουλεμαν συμπλεκτ', ['release', 'bearing']], ['ψαλιδ', ['control', 'arm']], ['μπαλακι', ['ball', 'joint']], ['ακρομπαρ', ['tie', 'rod']], ['ζαμφορ', ['stabilizer', 'sway']], ['αντιστρεπτικ', ['stabilizer']], ['θερμοστατ', ['thermostat']], ['κολαρο', ['hose']], ['ιμαντα χρονισμ', ['timing', 'belt']], ['καδενα', ['timing', 'chain']], ['τροχαλι', ['pulley']], ['τεντωτηρ', ['tensioner']], ['φλατζα', ['gasket']], ['καπακι βαλβιδ', ['cylinder', 'head', 'cover']], ['τσιμουχα', ['oil', 'seal']], ['καρτερ', ['oil', 'pan']], ['ταπα λαδι', ['drain', 'plug']], ['βαλβολιν', ['gear', 'oil']], ['ψυκτικ', ['coolant']], ['αντιψυκτικ', ['coolant']], ['παραφλου', ['coolant']], ['αισθητηρ', ['sensor']], ['εγκεφαλ', ['ecu']], ['ασφαλει', ['fuse']], ['ρελε', ['relay']], ['φωτα', ['headlight']], ['λαμπ', ['bulb']], ['υαλοκαθαριστηρ', ['wiper']], ['κλειδαρι', ['lock']], ['τζαμι', ['glass']], ['χειροφρεν', ['parking', 'brake']], ['ντιζα χειροφρεν', ['parking', 'brake', 'cable']]
  ];
  function translateTerm(t) {
    for (const [k, en] of GLOSSARY) if (t.startsWith(k)) return en;
    return [t];
  }

  function parseQuery(q) {
    const phrases = [];
    let rest = q.replace(/["“”]([^"“”]+)["“”]/g, (m, p) => { phrases.push(norm(p.trim())); return ' '; });
    const terms = [];
    const ignored = [];
    norm(rest).split(/[^a-z0-9α-ω]+/i).filter(Boolean).forEach((w) => {
      if (/[α-ω]/.test(w)) {
        const en = translateTerm(w);
        if (en.length === 1 && en[0] === w) ignored.push(w); else en.forEach((e) => terms.push(e));
      } else if (w.length >= 2) terms.push(w);
    });
    const uniq = Array.from(new Set(terms));
    return { terms: uniq, phrases: phrases.filter(Boolean), ignored };
  }

  /* ---------- Ευρετήριο ---------- */
  let idx = null, idxPromise = null;
  async function mergePersonal(idx) {
    try {
      if (typeof window.getPersonalManuals === 'function') {
        const pm = await window.getPersonalManuals();
        if (pm && pm.length) idx.manuals = idx.manuals.concat(pm);
      }
    } catch (e) { /* προσωπικά manual μη διαθέσιμα */ }
    return idx;
  }
  function loadIndex(onStatus) {
    if (idx) return Promise.resolve(idx);
    if (idxPromise) return idxPromise;
    onStatus && onStatus('Φόρτωση ευρετηρίου manual…');
    const unlocked = (typeof window.manualsUnlocked === 'function') ? window.manualsUnlocked() : false;
    idxPromise = (unlocked
      ? (async () => {
          if (window.caches) { const hit = await caches.match(INDEX_URL, { ignoreSearch: true }); if (hit) { try { return await hit.clone().json(); } catch (e) {} } }
          if (typeof window.fetchPrivateManual === 'function') { try { const r = await window.fetchPrivateManual(INDEX_URL); return await r.json(); } catch (e) {} }
          const r = await fetch(INDEX_URL); if (!r.ok) throw new Error('Δεν βρέθηκε το ' + INDEX_URL + ' (' + r.status + ')'); return r.json();
        })()
      : Promise.resolve({ manuals: [] }))
      .then((j) => mergePersonal(j))
      .then((j) => {
        j.manuals.forEach((m) => { m.norm = m.pages.map(norm); });
        idx = j; return j;
      }).catch((e) => { idxPromise = null; throw e; });
    return idxPromise;
  }

  function runSearch(q, scope) {
    const { terms, phrases, ignored } = parseQuery(q);
    if (!terms.length && !phrases.length) return { results: [], mode: 'empty', terms, phrases, ignored };
    const all = [];
    const needles = phrases.concat(terms);
    idx.manuals.forEach((m, mi) => {
      if (scope && scope !== 'all' && m.group !== scope) return;
      for (let p = 0; p < m.norm.length; p++) {
        const t = m.norm[p];
        if (t.length < 15) continue;
        let score = 0, first = -1, hitAll = true, hitAny = false;
        for (const n of needles) {
          const pos = t.indexOf(n);
          if (pos < 0) { hitAll = false; continue; }
          hitAny = true;
          if (first < 0 || pos < first) first = pos;
          let c = 0, from = pos;
          while (from >= 0 && c < 20) { c++; from = t.indexOf(n, from + n.length); }
          score += Math.min(c, 10);
        }
        if (!hitAny) continue;
        /* μπόνους όταν οι λέξεις είναι κοντά η μία στην άλλη· το απόσπασμα κεντράρεται στο πυκνότερο σημείο */
        if (needles.length > 1) {
          let bestN = 0, bestStart = first;
          for (const n of needles) {
            const p0 = t.indexOf(n); if (p0 < 0) continue;
            const ws = Math.max(0, p0 - 60); let cnt = 0;
            for (const n2 of needles) { const q = t.indexOf(n2, ws); if (q >= 0 && q < ws + 220) cnt++; }
            if (cnt > bestN) { bestN = cnt; bestStart = p0; }
          }
          score += bestN * 25; first = bestStart;
          if (hitAll && terms.length > 1 && t.indexOf(terms.join(' ')) >= 0) score += 15;
        }
        all.push({ mi, page: p + 1, score: score + (hitAll ? 100 : 0), hitAll, first });
      }
    });
    const full = all.filter((r) => r.hitAll);
    const use = full.length ? full : all;
    use.sort((a, b) => b.score - a.score);
    const nManuals = new Set(use.map((r) => r.mi)).size;
    const scoped = idx.manuals.filter((m) => !scope || scope === 'all' || m.group === scope).length;
    return { results: use, mode: full.length ? 'all' : (all.length ? 'some' : 'none'), terms, phrases, ignored, nManuals, scoped };
  }

  function snippet(m, page, first, needles) {
    const t = m.pages[page - 1] || '';
    const start = Math.max(0, (first < 0 ? 0 : first) - 70);
    const part = t.slice(start, start + 220), np = norm(part);
    const ranges = [];
    needles.forEach((n) => {
      if (!n) return;
      let pos = np.indexOf(n);
      while (pos >= 0) { ranges.push([pos, pos + n.length]); pos = np.indexOf(n, pos + n.length); }
    });
    ranges.sort((a, b) => a[0] - b[0]);
    let out = '', last = 0;
    ranges.forEach(([s0, e0]) => {
      if (s0 < last) { if (e0 > last) { out += '<mark>' + escH(part.slice(last, e0)) + '</mark>'; last = e0; } return; }
      out += escH(part.slice(last, s0)) + '<mark>' + escH(part.slice(s0, e0)) + '</mark>'; last = e0;
    });
    out += escH(part.slice(last));
    return (start > 0 ? '… ' : '') + out + (start + 220 < t.length ? ' …' : '');
  }
  function sectionLabel(m, page) {
    /* Τίτλος ενότητας από το ευρετήριο (heads, v24+)· fallback στο παλιό heuristic
       για παλιό ευρετήριο και προσωπικά manual χωρίς heads */
    if (m.heads && m.heads[page - 1]) return m.heads[page - 1];
    const t = m.pages[page - 1] || '';
    const mm = t.match(/\d{4}\s+([A-Z][A-Za-z &\/]+?)\s+-\s+(?:RAV4|[A-Z])/);
    return mm ? mm[1].trim() : '';
  }

  /* ---------- Οθόνη αναζήτησης ---------- */
  let overlay, lastSearch = null;
  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'ms-overlay'; overlay.className = 'ms-overlay hidden';
    overlay.innerHTML =
      '<div class="ms-head"><button class="icon-btn" id="ms-close" title="Κλείσιμο">✕</button><h2>📖 Αναζήτηση στα manual</h2></div>' +
      '<div class="ms-body">' +
      '<div class="ms-bar"><input id="ms-q" type="search" placeholder="π.χ. oil drain plug torque, ή: τάπα λαδιού" autocomplete="off" enterkeyhint="search"><button class="btn primary" id="ms-go">Ψάξε</button></div>' +
      '<div class="ms-scope" id="ms-scope"></div>' +
      '<p class="task-meta" id="ms-hint">Ψάχνει σε όλο το κείμενο των PDF. Γράψε αγγλικά (τα manual είναι αγγλικά)· βασικούς ελληνικούς όρους τους μεταφράζω. Με εισαγωγικά ψάχνεις ακριβή φράση: «"drain plug"».</p>' +
      '<div id="ms-status" class="task-meta"></div><div id="ms-results"></div></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#ms-close').addEventListener('click', closeSearch);
    overlay.querySelector('#ms-go').addEventListener('click', doSearch);
    overlay.querySelector('#ms-q').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
  }
  function currentScopeDefault() {
    try {
      const saved = localStorage.getItem('ms_scope'); if (saved) return saved;
      if (typeof currentVehicleId !== 'undefined' && currentVehicleId && typeof vehicleById === 'function') {
        const v = vehicleById(currentVehicleId); const s = norm(((v.name || '') + ' ' + (v.model || '')));
        if (/rav/.test(s)) return 'RAV4'; if (/celica|τσελικα/.test(s)) return 'Celica'; if (/alfa|147|αλφα/.test(s)) return 'Alfa 147';
      }
    } catch (e) { /* ignore */ }
    return 'all';
  }
  let scope = 'all';
  function renderScope(groups) {
    const el = overlay.querySelector('#ms-scope');
    el.innerHTML = ['all'].concat(groups).map((g) => '<button class="chip' + (g === scope ? ' on' : '') + '" data-g="' + escH(g) + '">' + (g === 'all' ? 'Όλα' : escH(g)) + '</button>').join('');
    el.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
      scope = b.getAttribute('data-g'); try { localStorage.setItem('ms_scope', scope); } catch (e) { /* ignore */ }
      renderScope(groups); if (overlay.querySelector('#ms-q').value.trim()) doSearch();
    }));
  }
  async function openSearch(opts) {
    opts = (opts && typeof opts === 'object') ? opts : {};
    ensureOverlay();
    overlay.classList.remove('hidden'); document.body.classList.add('ms-open');
    scope = opts.scope || currentScopeDefault();
    const status = overlay.querySelector('#ms-status');
    try {
      await loadIndex((t) => { status.textContent = t; });
      status.textContent = '';
      const groups = Array.from(new Set(idx.manuals.map((m) => m.group)));
      if (scope !== 'all' && groups.indexOf(scope) < 0) scope = 'all';
      renderScope(groups);
      if (opts.query) { overlay.querySelector('#ms-q').value = opts.query; doSearch(); } else overlay.querySelector('#ms-q').focus();
    } catch (e) {
      status.innerHTML = '⚠️ ' + escH(e.message) + '<br>Το ευρετήριο φτιάχνεται από τα PDF του φακέλου manuals/ (δες το README).';
    }
  }
  function closeSearch() { if (overlay) overlay.classList.add('hidden'); document.body.classList.remove('ms-open'); }

  function doSearch() {
    if (!idx) return;
    const q = overlay.querySelector('#ms-q').value.trim();
    const box = overlay.querySelector('#ms-results'), status = overlay.querySelector('#ms-status');
    if (!q) { box.innerHTML = ''; status.textContent = ''; return; }
    const r = runSearch(q, scope);
    lastSearch = r; lastSearch.q = q; lastSearch.scope = scope;
    if (r.mode === 'none' || r.mode === 'empty') { box.innerHTML = ''; status.textContent = 'Δεν βρέθηκε τίποτα' + (r.ignored && r.ignored.length ? ' (άγνωστες ελληνικές λέξεις: ' + r.ignored.join(', ') + ' — γράψε τες αγγλικά)' : '') + '. Δοκίμασε λιγότερες ή πιο σύντομες λέξεις (π.χ. «drain» αντί «draining»).'; return; }
    const shown = r.results.slice(0, MAX_RESULTS);
    status.textContent = (r.mode === 'all' ? r.results.length + ' σελίδες με όλες τις λέξεις' : 'Καμία σελίδα με όλες τις λέξεις — δείχνω ' + r.results.length + ' σελίδες με κάποιες') +
      (r.results.length > MAX_RESULTS ? ' (πρώτες ' + MAX_RESULTS + ')' : '') + ' · σε ' + r.nManuals + ' από ' + r.scoped + ' manual · αναζήτηση: ' + r.terms.concat(r.phrases.map((p) => '"' + p + '"')).join(' ') +
      (r.ignored && r.ignored.length ? ' (αγνοήθηκαν ελληνικές λέξεις χωρίς μετάφραση: ' + r.ignored.join(', ') + ')' : '');
    const needles = r.phrases.concat(r.terms);
    box.innerHTML = shown.map((x, i) => {
      const m = idx.manuals[x.mi]; const sec = sectionLabel(m, x.page);
      return '<button class="ms-hit" data-i="' + i + '"><div class="ms-hit-title">' + escH(m.title) + ' · σελ. ' + x.page + '</div>' +
        (sec ? '<div class="ms-hit-sec">📑 ' + escH(sec) + '</div>' : '') +
        '<div class="ms-hit-snip">' + snippet(m, x.page, x.first, needles) + '</div></button>';
    }).join('');
    lastSearch.shown = shown;
    box.querySelectorAll('.ms-hit').forEach((b) => b.addEventListener('click', () => openViewer(+b.getAttribute('data-i'))));
    box.scrollTop = 0;
  }

  /* ---------- Προβολή σελίδας PDF ---------- */
  let viewer, pdfjsPromise = null, docCache = { file: null, doc: null }, cur = { file: null, page: 1, total: 0, zoom: 1, hit: -1 }, renderToken = 0;
  function loadPdfjs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = PDFJS_URL;
      s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; res(window.pdfjsLib); };
      s.onerror = () => { pdfjsPromise = null; rej(new Error('Δεν φορτώθηκε το pdf.js (vendor/pdfjs).')); };
      document.head.appendChild(s);
    });
    return pdfjsPromise;
  }
  function ensureViewer() {
    if (viewer) return;
    viewer = document.createElement('div');
    viewer.id = 'pv-overlay'; viewer.className = 'pv-overlay hidden';
    viewer.innerHTML =
      '<div class="pv-top"><button class="icon-btn" id="pv-close" title="Πίσω στα αποτελέσματα">←</button><div class="pv-title" id="pv-title"></div></div>' +
      '<div class="pv-ctrl"><button class="btn small" id="pv-hprev">‹ Αποτ.</button><span id="pv-hit"></span><button class="btn small" id="pv-hnext">Αποτ. ›</button>' +
      '<span class="pv-sep"></span><button class="btn small" id="pv-prev">◀</button><span id="pv-pg"></span><button class="btn small" id="pv-next">▶</button>' +
      '<span class="pv-sep"></span><button class="btn small" id="pv-zout">−</button><button class="btn small" id="pv-zin">＋</button></div>' +
      '<div class="pv-scroll" id="pv-scroll"><div class="pv-page" id="pv-page"><canvas id="pv-canvas"></canvas><div id="pv-hl"></div></div><div id="pv-msg" class="task-meta"></div></div>';
    document.body.appendChild(viewer);
    const $ = (id) => viewer.querySelector('#' + id);
    $('pv-close').addEventListener('click', closeViewer);
    $('pv-prev').addEventListener('click', () => gotoPage(cur.page - 1));
    $('pv-next').addEventListener('click', () => gotoPage(cur.page + 1));
    $('pv-zin').addEventListener('click', () => { cur.zoom = Math.min(4, cur.zoom * 1.25); renderPage(); });
    $('pv-zout').addEventListener('click', () => { cur.zoom = Math.max(0.5, cur.zoom / 1.25); renderPage(); });
    $('pv-hprev').addEventListener('click', () => gotoHit(cur.hit - 1));
    $('pv-hnext').addEventListener('click', () => gotoHit(cur.hit + 1));
    let sx = 0, sy = 0;
    const sc = $('pv-scroll');
    sc.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    sc.addEventListener('touchend', (e) => {
      if (cur.zoom > 1.05 || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 90 && Math.abs(dy) < 40) gotoPage(cur.page + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  function openViewer(i) {
    if (!lastSearch || !lastSearch.shown) return;
    ensureViewer();
    viewer.classList.remove('hidden');
    gotoHit(i);
  }
  function closeViewer() { if (viewer) viewer.classList.add('hidden'); }
  function gotoHit(i) {
    const list = lastSearch.shown;
    if (i < 0 || i >= list.length) return;
    cur.hit = i; const x = list[i]; const m = idx.manuals[x.mi];
    cur.file = m.file; cur.title = m.title; cur.page = x.page; cur.total = m.pages.length; cur.zoom = 1; cur.mi = x.mi;
    cur.sec = sectionLabel(m, x.page);
    renderPage();
  }
  function gotoPage(p) {
    if (p < 1 || p > cur.total) return;
    cur.page = p; renderPage();
  }
  async function getDoc(file) {
    if (docCache.file === file && docCache.doc) return docCache.doc;
    const lib = await loadPdfjs();
    if (docCache.doc) { try { docCache.doc.destroy(); } catch (e) { /* ignore */ } }
    docCache = { file: null, doc: null };
    let task;
    let cachedData = null;
    try {
      if (file.indexOf('personal:') === 0 && typeof window.getPersonalManualData === 'function') {
        cachedData = await window.getPersonalManualData(file.slice(9));
      }
      if (!cachedData && window.caches) {
        const hit = await caches.match(file, { ignoreSearch: true });
        if (hit) cachedData = await hit.arrayBuffer();
      }
    } catch (e) { cachedData = null; }
    if (!cachedData && typeof window.fetchPrivateManual === 'function' && file.indexOf('manuals/') === 0) {
      try { const r = await window.fetchPrivateManual(file); cachedData = await r.arrayBuffer(); } catch (e) { cachedData = null; }
    }
    if (cachedData) task = lib.getDocument({ data: cachedData });
    else task = lib.getDocument({ url: file, rangeChunkSize: 131072, disableAutoFetch: true, disableStream: true });
    const doc = await task.promise;
    docCache = { file, doc };
    return doc;
  }
  async function renderPage() {
    const token = ++renderToken;
    const $ = (id) => viewer.querySelector('#' + id);
    const needles = (lastSearch ? lastSearch.phrases.concat(lastSearch.terms) : []);
    $('pv-title').textContent = cur.title + ' · σελ. ' + cur.page + ' / ' + cur.total + (cur.sec ? ' · ' + cur.sec : '');
    $('pv-pg').textContent = cur.page + '/' + cur.total;
    $('pv-hit').textContent = lastSearch && lastSearch.shown ? (cur.hit + 1) + '/' + lastSearch.shown.length : '';
    $('pv-msg').innerHTML = '⏳ Φόρτωση σελίδας…';
    $('pv-hl').innerHTML = '';
    try {
      const doc = await getDoc(cur.file);
      if (token !== renderToken) return;
      const page = await doc.getPage(cur.page);
      if (token !== renderToken) return;
      const scroll = $('pv-scroll');
      const base = page.getViewport({ scale: 1 });
      const fit = (scroll.clientWidth - 8) / base.width;
      const viewport = page.getViewport({ scale: fit * cur.zoom });
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const canvas = $('pv-canvas');
      canvas.width = Math.floor(viewport.width * dpr); canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = Math.floor(viewport.width) + 'px'; canvas.style.height = Math.floor(viewport.height) + 'px';
      const hl = $('pv-hl'); hl.style.width = canvas.style.width; hl.style.height = canvas.style.height;
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
      if (token !== renderToken) return;
      $('pv-msg').textContent = '';
      drawHighlights(page, viewport, needles, hl, token);
      scroll.scrollTop = 0;
    } catch (e) {
      if (token !== renderToken) return;
      $('pv-msg').innerHTML = '⚠️ ' + escH(e && e.message ? e.message : e) +
        '<br><a class="btn small primary" href="' + escH(cur.file) + '#page=' + cur.page + '" target="_blank" rel="noopener">Άνοιγμα του PDF σε νέα καρτέλα</a>';
    }
  }
  async function drawHighlights(page, viewport, needles, hl, token) {
    try {
      const tc = await page.getTextContent();
      if (token !== renderToken) return;
      const U = window.pdfjsLib.Util; let html = '';
      tc.items.forEach((it) => {
        if (!it.str || !it.str.trim()) return;
        const s = norm(it.str); const tx = U.transform(viewport.transform, it.transform);
        const w = it.width * viewport.scale, fh = Math.hypot(tx[2], tx[3]);
        if (Math.abs(tx[1]) > 0.01 && Math.abs(tx[2]) > 0.01 && Math.abs(tx[0]) < 0.01) return; /* πλάγιο κείμενο: αγνοείται */
        needles.forEach((n) => {
          if (!n) return;
          let pos = s.indexOf(n);
          while (pos >= 0) {
            const left = tx[4] + w * pos / s.length, ww = Math.max(4, w * n.length / s.length);
            html += '<i style="left:' + left.toFixed(1) + 'px;top:' + (tx[5] - fh).toFixed(1) + 'px;width:' + ww.toFixed(1) + 'px;height:' + (fh * 1.15).toFixed(1) + 'px"></i>';
            pos = s.indexOf(n, pos + n.length);
          }
        });
      });
      hl.innerHTML = html;
    } catch (e) { /* χωρίς επισήμανση */ }
  }

  /* ---------- Σύνδεση με την εφαρμογή ---------- */
  const nav = document.getElementById('nav-manuals');
  if (nav) nav.addEventListener('click', openSearch);
  function groupForVehicle(v) {
    const s = norm(((v.name || '') + ' ' + (v.model || '')));
    if (/rav/.test(s)) return 'RAV4'; if (/celica|τσελικα|σελικα/.test(s)) return 'Celica'; if (/alfa|147|αλφα/.test(s)) return 'Alfa 147';
    return 'all';
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-msearch]'); if (!b) return;
    try {
      const [vid, tid] = b.getAttribute('data-msearch').split('|');
      const v = vehicleById(vid); const t = v && v.tasks.find((x) => x.id === tid); if (!t) return;
      if (typeof closeModal === 'function') closeModal();
      openSearch({ query: t.name, scope: groupForVehicle(v) });
    } catch (err) { openSearch(); }
  });
  window.openManualSearch = openSearch;
  window.manualExcerpts = async function (scope, query, maxPages) {
    await loadIndex();
    const r = runSearch(query, scope);
    const out = [];
    const seen = new Set();
    for (const res of r.results) {
      const key = res.mi + ':' + res.page;
      if (seen.has(key)) continue; seen.add(key);
      const m = idx.manuals[res.mi];
      const text = (m.pages[res.page - 1] || '').replace(/\s+/g, ' ').trim().slice(0, 900);
      if (text.length < 40) continue;
      out.push({ manual: m.title || m.file || 'Manual', page: res.page, text });
      if (out.length >= (maxPages || 6)) break;
    }
    return out;
  };
  window.extractPdfText = async function (arrayBuffer, onProgress) {
    const lib = await loadPdfjs();
    const doc = await lib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      pages.push(tc.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim());
      if (onProgress) onProgress(i, doc.numPages);
    }
    return pages;
  };
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (viewer && !viewer.classList.contains('hidden')) closeViewer(); else closeSearch(); } });
})();
