/* ==========================================================================
   ROUE DES SOURATES — « Coran Complet »
   Même langage que js/wheel.js (orbite perlée, profondeur, nom en plaque),
   adapté à 114 éléments : seuls 7 médaillons existent à l'écran et leur
   contenu est renouvelé pendant la rotation. La roue boucle (114 → 1).

   - glisser fait tourner, avec élan puis calage
   - toucher un médaillon sur le côté l'amène devant
   - toucher celui de devant (ou son nom, ou « Lire ») ouvre la sourate
   - la rangée « Jouz » saute au début de chacun des 30 Jouz
   - la recherche fait tourner la roue jusqu'à la sourate choisie
   - filtres, favorites, écoute sans ouvrir, reprise de lecture
   - l'arche de chaque médaillon se remplit d'or avec la mémorisation
   - « Voir en liste » redonne la liste classique
   ========================================================================== */
(function () {
  var SVG = 'http://www.w3.org/2000/svg';
  var BEADS = 36, SLOTS = 7, STEP = Math.PI / 4;
  var STORE = 'dt.surahWheel', MODE = 'dt.surahMode';

  var READ = { fr:'Lire la sourate', en:'Read surah', es:'Leer la sura', de:'Sure lesen', it:'Leggi la sura', nl:'Soera lezen', pt:'Ler a sura', tr:'Sureyi oku' };
  var LIST = { fr:'Voir en liste', en:'List view', es:'Ver en lista', de:'Als Liste', it:'Vedi elenco', nl:'Als lijst', pt:'Ver em lista', tr:'Liste görünümü' };
  var WHEEL = { fr:'Voir la roue', en:'Wheel view', es:'Ver la rueda', de:'Als Rad', it:'Vedi ruota', nl:'Als wiel', pt:'Ver a roda', tr:'Çark görünümü' };

  /* Arche dessinée en SVG (aucune image à charger, nette à toute taille) */
  var ARCH = 'M100 4 C108 22 128 28 146 34 C164 40 170 52 168 68 C180 74 188 86 188 102 L188 168 C188 196 138 208 100 236 C62 208 12 196 12 168 L12 102 C12 86 20 74 32 68 C30 52 36 40 54 34 C72 28 92 22 100 4 Z';

  function laurel() {
    var leaves = '';
    [[22,176,-8],[30,192,12],[44,204,28],[60,214,42],[77,224,54]].forEach(function (p) {
      var leaf = '<path class="sw-leaf" d="M0 0 C-5 -8 -4 -17 0 -23 C5 -17 5 -8 0 0Z" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (p[2] - 40) + ')"/>' +
                 '<path class="sw-leaf" d="M0 0 C-5 -8 -4 -15 0 -20 C5 -15 5 -8 0 0Z" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + (p[2] + 45) + ')"/>';
      leaves += leaf;
    });
    var side = '<path class="sw-stem" d="M100 234 C66 224 30 206 20 164"/>' + leaves;
    return side + '<g transform="translate(200 0) scale(-1 1)">' + side + '</g>';
  }

  /* Médaillon : une seule image (cadre doré, intérieur vert), commune aux 7 médaillons.
     L'anneau de mémorisation reste un petit tracé SVG, masqué tant qu'il n'est pas utilisé. */
  var MEDAL =
    '<img class="sw-frame" src="/images/surah/medal.webp" alt="" draggable="false" decoding="async">' +
    '<svg class="sw-ring" viewBox="0 0 200 244" aria-hidden="true"><path class="sw-progress" d="' + ARCH + '" pathLength="100" transform="translate(100 122) scale(.9) translate(-100 -122)"/></svg>';

  /* Libellés : [fr, en, es, de, it, nl, pt, tr] */
  var CODES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'pt', 'tr'];
  var T = {
    all:    ['Toutes','All','Todas','Alle','Tutte','Alle','Todas','Tümü'],
    mec:    ['Mecquoises','Meccan','Mecanas','Mekkanisch','Meccane','Mekkaans','Mequenses','Mekki'],
    med:    ['Médinoises','Medinan','Medinenses','Medinensisch','Medinesi','Medinisch','Medinenses','Medeni'],
    fav:    ['Favorites','Favorites','Favoritas','Favoriten','Preferite','Favorieten','Favoritas','Favoriler'],
    short:  ['Courtes','Short','Cortas','Kurze','Brevi','Korte','Curtas','Kısa'],
    resume: ['Reprendre','Resume','Continuar','Weiterlesen','Riprendi','Hervatten','Retomar','Devam et'],
    verse:  ['verset','verse','aleya','Vers','versetto','vers','versículo','ayet'],
    listen: ['Écouter','Listen','Escuchar','Anhören','Ascolta','Luisteren','Ouvir','Dinle'],
    stop:   ['Arrêter','Stop','Parar','Stopp','Ferma','Stoppen','Parar','Durdur'],
    favBtn: ['Ajouter ou retirer des favorites','Add or remove favorite','Añadir o quitar de favoritas','Favorit hinzufügen oder entfernen','Aggiungi o rimuovi preferita','Favoriet toevoegen of verwijderen','Adicionar ou remover favorita','Favorilere ekle veya çıkar'],
    noFav:  ['Touchez le cœur pour ajouter une favorite.','Tap the heart to add a favorite.','Toca el corazón para añadir una favorita.','Tippe auf das Herz, um Favoriten hinzuzufügen.','Tocca il cuore per aggiungere una preferita.','Tik op het hartje om een favoriet toe te voegen.','Toque no coração para adicionar uma favorita.','Favori eklemek için kalbe dokunun.'],
    mem:    ['Mémorisées','Memorized','Memorizadas','Auswendig','Memorizzate','Gememoriseerd','Memorizadas','Ezberlenen'],
    audioErr: ['Audio indisponible. Vérifiez la connexion.','Audio unavailable. Check your connection.','Audio no disponible. Revisa la conexión.','Audio nicht verfügbar. Verbindung prüfen.','Audio non disponibile. Controlla la connessione.','Audio niet beschikbaar. Controleer je verbinding.','Áudio indisponível. Verifique a ligação.','Ses kullanılamıyor. Bağlantınızı kontrol edin.']
  };
  var FAV_KEY = 'deentag_surah_favs';
  var PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  var STOP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';
  var HEART = '<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/></svg>';

  function readFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (e) { return []; } }
  /* Part mémorisée d'une sourate (0 à 1), d'après le profil actif */
  function memorized(su) {
    var DT = window.DT;
    if (!DT || !DT.isMemorized) return 0;
    if (DT.isMemorized('surah', su.id)) return 1;
    var c = 0;
    for (var v = 1; v <= su.verses; v++) if (DT.isMemorized('verse', su.id + '_' + v)) c++;
    return c / su.verses;
  }

  function mod(a, n) { return ((a % n) + n) % n; }
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* opts : { surahs, lang, meta(surah), open(id), renderList(container, filter), placeholder } */
  function mount(root, opts) {
    var all = opts.surahs, lang = opts.lang;
    var li = Math.max(0, CODES.indexOf(lang));
    function tr(k) { return T[k][li]; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var favs = readFavs(), filter = 'all', surahs = all, n = all.length;
    var juzSel = null, resumeSel = null, audio = null, session = 0;
    var memo = {};
    function memoOf(su) { return su.id in memo ? memo[su.id] : (memo[su.id] = memorized(su)); }

    root.innerHTML = '';
    var searchWrap = el('div', 'bs-search-wrap sw-search sw-collapsed', root);
    var input = el('input', 'bs-search-input', searchWrap);
    input.type = 'text';
    input.id = 'navSearch';
    input.placeholder = opts.placeholder + '...';
    input.autocomplete = 'off';
    var results = el('div', 'sw-results', searchWrap);

    var box = el('div', 'sw', root);
    var list = el('div', '', root);
    list.id = 'navSurahList';
    var footer = el('div', 'sw-footer', root);
    var memBox = el('div', 'sw-mem', footer);
    var memText = el('div', '', memBox);
    var memBar = el('i', '', el('div', 'sw-membar', memBox));
    var toggle = el('button', 'sw-toggle', footer);
    toggle.type = 'button';

    function button(cls, parent, text) {
      var e = el('button', cls, parent);
      e.type = 'button';
      if (text) e.textContent = text;
      return e;
    }

    var last = opts.lastRead && opts.lastRead();
    var lastSurah = last && all.filter(function (x) { return x.id === last.surahId; })[0];
    if (lastSurah) {
      var resume = button('sw-resume', box, tr('resume') + ' : ' + lastSurah.fr + ' · ' + tr('verse') + ' ' + last.verse);
      resume.addEventListener('click', function () {
        jump(lastSurah.id);
        resumeSel = { id: lastSurah.id, verse: last.verse };
      });
    }

    var chips = el('div', 'sw-chips', box);
    /* Loupe ronde : ouvre et ferme le champ de recherche */
    var searchBtn = button('sw-searchbtn', chips);
    searchBtn.setAttribute('aria-label', opts.placeholder);
    searchBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>';
    function openSearch() {
      searchWrap.classList.remove('sw-collapsed');
      searchBtn.classList.add('on');
      input.focus({ preventScroll: true });
    }
    function closeSearch() {
      if (input.value) return;
      searchWrap.classList.add('sw-collapsed');
      searchBtn.classList.remove('on');
    }
    searchBtn.addEventListener('click', function () {
      /* Même recherche que la loupe de l'en-tête : on referme la feuille et
         on ouvre le champ de la page (dans le même geste, pour le clavier). */
      if (window.toggleInlineSearch && document.getElementById('qsInline') && window.closeSheet) {
        window.closeSheet();
        if (!document.body.classList.contains('qs-open')) window.toggleInlineSearch();
        return;
      }
      if (searchWrap.classList.contains('sw-collapsed')) openSearch();
      else { input.value = ''; results.innerHTML = ''; if (listMode) opts.renderList(list, ''); closeSearch(); }
    });
    input.addEventListener('blur', function () { setTimeout(closeSearch, 200); });
    var filterBtns = ['all', 'mec', 'med', 'fav', 'short'].map(function (key) {
      var c = button('sw-chip', chips, tr(key));
      c.dataset.key = key;
      c.addEventListener('click', function () { setFilter(key); spin(); });
      return c;
    });
    var empty = el('div', 'sw-empty', box);
    empty.textContent = tr('noFav');

    var stage = el('div', 'orbit-stage sw-stage', box);
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'orbit-track');
    stage.appendChild(svg);
    function svgEl(tag, cls) {
      var e = document.createElementNS(SVG, tag);
      e.setAttribute('class', cls);
      svg.appendChild(e);
      return e;
    }
    var outer = svgEl('ellipse', 'orbit-line orbit-line--outer');
    var inner = svgEl('ellipse', 'orbit-line');
    var beads = [];
    for (var b = 0; b < BEADS; b++) { beads.push(svgEl('circle', 'orbit-bead')); beads[b].setAttribute('r', '1.6'); }
    var glow = el('div', 'orbit-glow', stage);
    var ring = el('div', 'orbit-ring', stage);

    var items = [];
    for (var s = 0; s < SLOTS; s++) {
      var item = el('div', 'item', ring);
      var medal = el('div', 'sw-medal', item);
      medal.innerHTML = MEDAL + '<div class="sw-ar" dir="rtl" lang="ar"></div><div class="sw-num"></div>';
      items.push({ node: item, ar: medal.querySelector('.sw-ar'), num: medal.querySelector('.sw-num'), medal: medal, progress: medal.querySelector('.sw-progress'), id: 0, k: null });
    }

    var plate = el('div', 'wheel-plate', box);
    plate.setAttribute('aria-live', 'polite');
    var name = el('div', 'wheel-name', plate);
    el('div', 'wheel-rule', plate);
    var sub = el('div', 'wheel-sub', plate);

    var actions = el('div', 'sw-actions', box);
    var listen = button('sw-round', actions);
    var go = button('sw-read', actions, READ[lang] || READ.en);
    var heart = button('sw-round sw-heart', actions);
    heart.innerHTML = HEART;
    heart.setAttribute('aria-label', tr('favBtn'));
    var status = el('div', 'sw-status', box);
    status.setAttribute('role', 'status');

    var juzHead = el('div', 'sw-juzhead', box);
    el('span', 'sw-juzlabel', juzHead).textContent = opts.juzWord;
    var juzInfo = el('span', '', juzHead);
    var juzRow = el('div', 'sw-juz', box);
    var juzBtns = opts.juz.map(function (j) {
      var c = button('sw-chip sw-juzbtn', juzRow, String(j.n));
      c.setAttribute('aria-label', opts.juzWord + ' ' + j.n);
      c.addEventListener('click', function () {
        jump(j.surah);
        setJuz(j);
      });
      return c;
    });

    /* pos : position continue dans la liste filtrée (0 = premier élément devant) */
    var saved = parseInt(get(STORE), 10);
    var pos = saved >= 1 && saved <= n ? saved - 1 : 0;
    var front = 0, anim = 0, width = 0, rx = 0, ry = 0, cy = 0, drag = null, suppress = false;
    function current() { return surahs[mod(Math.round(pos), n)]; }

    function layout() {
      width = stage.clientWidth;
      if (!width) return;
      var vh = window.innerHeight;
      var medalW = Math.round(Math.max(104, Math.min(200, width * 0.46, (vh - 430) * 0.62)));
      var medalH = Math.round(medalW * 1.257);
      var height = Math.round(medalH * 1.22);
      rx = Math.min(width * 0.5, 230);
      ry = medalH * 0.13;
      cy = height / 2;
      stage.style.height = height + 'px';
      stage.style.setProperty('--medal-w', medalW + 'px');
      stage.style.setProperty('--medal-h', medalH + 'px');
      glow.style.top = cy + 'px';
      [[inner, 0], [outer, 0]].forEach(function (p) {
        p[0].setAttribute('cx', width / 2);
        p[0].setAttribute('cy', cy);
        p[0].setAttribute('rx', rx + p[1]);
        p[0].setAttribute('ry', ry + p[1]);
      });
      render();
    }

    function render() {
      if (!n) return;
      var base = Math.round(pos);
      for (var k = base - 3; k <= base + 3; k++) {
        var it = items[mod(k, SLOTS)];
        var su = surahs[mod(k, n)];
        if (it.id !== su.id) {
          it.id = su.id;
          it.ar.textContent = su.ar;
          it.ar.classList.toggle('is-long', su.ar.length > 7);
          it.num.textContent = su.id;
          var m = memoOf(su);
          it.progress.style.strokeDasharray = (m * 100) + ' 100';
          it.progress.style.opacity = m ? 1 : 0;
          it.medal.classList.toggle('is-memorized', m === 1);
        }
        it.k = k;
        var d = k - pos, t = d * STEP, depth = (Math.cos(t) + 1) / 2;
        var x = width / 2 + Math.sin(t) * rx;
        var y = cy + Math.cos(t) * ry - (1 - depth) * ry * 0.6;
        it.node.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (0.42 + 0.48 * Math.pow(depth, 2.6)) + ')';
        it.node.style.zIndex = Math.round(depth * 100) + 1;
        var ad = Math.abs(d);
        it.node.style.opacity = ad < 1 ? 1 - 0.2 * ad : Math.max(0, 0.8 - 0.4 * (ad - 1));
        it.node.style.setProperty('--depth', depth.toFixed(3));
        it.node.classList.toggle('is-front', k === base);
      }
      beads.forEach(function (bead, i) {
        var t = i * 2 * Math.PI / BEADS - pos * STEP;
        bead.setAttribute('cx', width / 2 + Math.sin(t) * (rx + 9));
        bead.setAttribute('cy', cy + Math.cos(t) * (ry + 9));
        bead.setAttribute('opacity', (0.15 + 0.65 * (Math.cos(t) + 1) / 2).toFixed(2));
      });
      var cur = current();
      if (cur.id !== front) {
        if (drag && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
        front = cur.id;
        stopListen();
        setJuz(null);
        resumeSel = null;
        name.textContent = cur.fr;
        var m = memoOf(cur);
        sub.textContent = opts.meta(cur) + (m ? ' · ' + (m === 1 ? '✓' : Math.max(1, Math.round(m * 100)) + ' %') : '');
        stage.setAttribute('aria-label', cur.id + '. ' + cur.fr);
        showFav();
        name.classList.remove('is-changing');
        void name.offsetWidth;
        name.classList.add('is-changing');
        set(STORE, cur.id);
      }
    }

    function setJuz(j) {
      juzSel = j;
      juzInfo.textContent = j ? opts.juzWord + ' ' + j.n + ' · ' + tr('verse') + ' ' + j.verse : '';
      juzBtns.forEach(function (c, i) { c.classList.toggle('is-on', !!j && j.n === i + 1); });
    }
    function showFav() {
      var on = favs.indexOf(front) !== -1;
      heart.classList.toggle('is-on', on);
      heart.setAttribute('aria-pressed', on);
    }
    function showMemCount() {
      var c = all.filter(function (su) { return window.DT && window.DT.isMemorized && window.DT.isMemorized('surah', su.id); }).length;
      memText.textContent = tr('mem') + ' : ' + c + ' / ' + all.length;
      memBar.style.width = (c / all.length * 100) + '%';
    }

    function setFilter(key) {
      cancelAnimationFrame(anim);
      filter = key;
      surahs = all.filter(function (su) {
        if (key === 'mec') return su.type === 'mecquoise';
        if (key === 'med') return su.type !== 'mecquoise';
        if (key === 'fav') return favs.indexOf(su.id) !== -1;
        if (key === 'short') return su.verses <= 20;
        return true;
      });
      n = surahs.length;
      filterBtns.forEach(function (c) {
        c.classList.toggle('is-on', c.dataset.key === key);
        c.setAttribute('aria-pressed', c.dataset.key === key);
      });
      box.classList.toggle('is-empty', !n);
      stopListen();
      pos = 0;
      front = 0;
      items.forEach(function (it) { it.id = 0; });
      render();
    }
    function spin() {
      if (!n || reduce) return;
      var target = Math.round(pos);
      pos = target - 3;
      render();
      animateTo(target, 1100);
    }
    /* Fait tourner la roue jusqu'à une sourate (en retirant le filtre s'il la cache) */
    function jump(id) {
      var i = surahs.map(function (x) { return x.id; }).indexOf(id);
      if (i < 0) { setFilter('all'); i = id - 1; }
      cancelAnimationFrame(anim);
      var d = mod(i - pos, n);
      if (d > n / 2) d -= n;
      if (Math.abs(d) > 6) { pos = i - (d > 0 ? 3 : -3); d = i - pos; }
      /* position finale appliquée tout de suite à la fiche (nom, verset de départ) */
      var from = pos, target = pos + d;
      pos = target;
      render();
      pos = from;
      animateTo(target, 800, true);
    }

    /* Écoute sans ouvrir : verset après verset, avec le récitateur choisi */
    function stopListen() {
      session++;
      if (audio) { audio.pause(); audio.removeAttribute('src'); audio = null; }
      listen.innerHTML = PLAY;
      listen.setAttribute('aria-label', tr('listen'));
      listen.classList.remove('is-on');
      status.textContent = '';
    }
    function startListen() {
      var su = current(), mine = session;
      var verse = juzSel ? juzSel.verse : (resumeSel && resumeSel.id === su.id ? resumeSel.verse : 1);
      listen.innerHTML = STOP;
      listen.setAttribute('aria-label', tr('stop'));
      listen.classList.add('is-on');
      audio = new Audio();
      function next() {
        if (mine !== session) return;
        if (verse > su.verses || !root.isConnected) { stopListen(); return; }
        status.textContent = su.fr + ' · ' + tr('verse') + ' ' + verse + ' / ' + su.verses;
        audio.src = opts.audioUrl(su.id, verse);
        verse++;
        var p = audio.play();
        if (p) p.catch(fail);
      }
      function fail() {
        if (mine !== session) return;
        stopListen();
        status.textContent = tr('audioErr');
      }
      audio.onended = next;
      audio.onerror = fail;
      next();
    }
    window.DT_surahWheelStop = stopListen;

    /* keep : pendant un saut, la fiche reste celle de la destination */
    function animateTo(target, duration, keep) {
      if (!n) return;
      cancelAnimationFrame(anim);
      function draw() {
        var f = front, j = juzSel, r = resumeSel;
        if (keep) {
          var real = pos, name0 = name.textContent, sub0 = sub.textContent;
          render();
          front = f; name.textContent = name0; sub.textContent = sub0;
          setJuz(j); resumeSel = r; showFav(); set(STORE, f);
          pos = real;
        } else render();
      }
      function done() { pos = mod(target, n); draw(); }
      if (reduce) { done(); return; }
      var from = pos, t0 = performance.now();
      (function step() {
        anim = requestAnimationFrame(function (t) {
          var p = Math.min(1, Math.max(0, (t - t0) / duration));
          pos = from + (target - from) * (1 - Math.pow(1 - p, 4));
          if (p < 1) { draw(); step(); } else done();
        });
      })();
    }

    function openFront() {
      if (!n) return;
      var su = current();
      var verse = juzSel ? juzSel.verse : (resumeSel && resumeSel.id === su.id ? resumeSel.verse : 1);
      stopListen();
      set(STORE, su.id);
      opts.open(su.id, verse);
    }

    stage.addEventListener('pointerdown', function (e) {
      if (!n) return;
      cancelAnimationFrame(anim);
      suppress = false;
      drag = { x: e.clientX, y: e.clientY, pos: pos, last: e.clientX, time: e.timeStamp, v: 0, axis: null };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
        if (drag.axis === 'x') { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
      }
      if (drag.axis === 'y') return;
      drag.v = (e.clientX - drag.last) / Math.max(1, e.timeStamp - drag.time);
      drag.last = e.clientX;
      drag.time = e.timeStamp;
      pos = drag.pos - dx / 95;
      render();
    });
    function end(e) {
      if (!drag) return;
      var d = drag;
      drag = null;
      if (d.axis !== 'x') { animateTo(Math.round(pos), 300); return; }
      suppress = true;
      var v = e.timeStamp - d.time > 80 ? 0 : Math.max(-3, Math.min(3, d.v));
      var target = Math.round(pos - v * 4);
      if (target === Math.round(d.pos) && Math.abs(pos - d.pos) > 0.2) target += pos > d.pos ? 1 : -1;
      animateTo(target, 500 + Math.abs(v) * 500);
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('click', function (e) {
      if (suppress) { suppress = false; return; }
      var node = e.target.closest ? e.target.closest('.item') : null;
      if (!node) return;
      var it = items.filter(function (x) { return x.node === node; })[0];
      if (it.k === Math.round(pos)) openFront(); else animateTo(it.k, 600);
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') animateTo(Math.round(pos) + 1, 300);
      else if (e.key === 'ArrowLeft') animateTo(Math.round(pos) - 1, 300);
      else if (e.key === 'Enter') openFront();
      else return;
      e.preventDefault();
    });
    /* Un geste sur la roue ou les rangées ne doit pas fermer le panneau
       (swipe vers le bas géré par quran.js sur #bottomSheet). */
    [stage, chips, juzRow].forEach(function (z) {
      z.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    });

    name.parentNode.addEventListener('click', openFront);
    go.addEventListener('click', openFront);
    listen.addEventListener('click', function () { if (audio) stopListen(); else if (n) startListen(); });
    heart.addEventListener('click', function () {
      var i = favs.indexOf(front);
      if (i < 0) favs.push(front); else favs.splice(i, 1);
      try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
      showFav();
      if (filter === 'fav') setFilter('fav');
    });

    var listMode = get(MODE) === 'list';
    function refresh() {
      box.style.display = listMode ? 'none' : '';
      memBox.style.display = listMode ? 'none' : '';
      list.innerHTML = '';
      if (listMode) { stopListen(); opts.renderList(list, input.value.trim()); }
      else layout();
      toggle.textContent = listMode ? (WHEEL[lang] || WHEEL.en) : (LIST[lang] || LIST.en);
    }
    function plain(t) { return t.toLowerCase().replace(/[-' ’]/g, ''); }
    input.addEventListener('input', function () {
      var raw = input.value.trim(), q = plain(raw);
      results.innerHTML = '';
      if (listMode) { opts.renderList(list, raw); return; }
      if (!q) return;
      all.filter(function (su) {
        if (/^\d+$/.test(q)) return String(su.id).indexOf(q) === 0;
        return plain(su.fr).indexOf(q) !== -1 || plain(su.en).indexOf(q) !== -1 || su.ar.indexOf(raw) !== -1;
      }).slice(0, 6).forEach(function (su) {
        var r = button('sw-result', results);
        el('span', '', r).textContent = su.id + '. ' + su.fr;
        var a = el('span', 'sw-result-ar', r);
        a.textContent = su.ar;
        a.lang = 'ar';
        r.addEventListener('click', function () {
          input.value = '';
          results.innerHTML = '';
          input.blur();
          jump(su.id);
        });
      });
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var first = results.querySelector('.sw-result');
      if (first) { e.preventDefault(); first.click(); }
    });
    toggle.addEventListener('click', function () {
      listMode = !listMode;
      set(MODE, listMode ? 'list' : 'wheel');
      input.value = '';
      results.innerHTML = '';
      refresh();
    });
    setFilter('all');
    pos = saved >= 1 && saved <= n ? saved - 1 : 0;
    render();
    showMemCount();
    refresh();

    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (stage.clientWidth && stage.clientWidth !== width) layout();
      }).observe(stage);
    }
    /* Petit tour d'arrivée, comme les autres roues */
    if (!listMode) spin();
  }

  window.DT_surahWheel = mount;
})();
