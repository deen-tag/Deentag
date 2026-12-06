/* Deentag — roulette de versets
   Se greffe sur la page de lecture existante (quran.js) sans toucher à son code :
   - un choix de mode (arabe / phonétique / langue du site), proposé à la première ouverture ;
   - un sélecteur toujours visible pour changer de mode ;
   - les versets défilent en roulette : le verset central est mis en avant, les autres s'estompent ;
   - un bouton « liste » pour revenir à l'affichage classique. */
(function () {
  'use strict';

  var KEY = 'dt_read_mode', KEY_LIST = 'dt_read_list';
  var LANGS = {
    fr: { go: 'Aller', ex: 'Louange à Allah, Seigneur de l’univers.', ph: 'Phonétique', tr: 'Français', q: 'Comment veux-tu lire ?', s: 'Tu pourras changer à tout moment.', rem: 'Se souvenir de mon choix', ar1: 'Le texte du Coran', ph1: 'Pour lire les sons', tr1: 'La langue de ton site', list: 'Liste' },
    en: { go: 'Go', ex: 'All praise is for Allah, Lord of the worlds.', ph: 'Phonetic', tr: 'English', q: 'How do you want to read?', s: 'You can change it at any time.', rem: 'Remember my choice', ar1: 'The Quran text', ph1: 'To read the sounds', tr1: 'Your site language', list: 'List' },
    es: { go: 'Ir', ex: 'Alabado sea Allah, Señor de los mundos.', ph: 'Fonética', tr: 'Español', q: '¿Cómo quieres leer?', s: 'Puedes cambiarlo en cualquier momento.', rem: 'Recordar mi elección', ar1: 'El texto del Corán', ph1: 'Para leer los sonidos', tr1: 'El idioma de tu sitio', list: 'Lista' },
    de: { go: 'Los', ex: 'Lob sei Allah, dem Herrn der Welten.', ph: 'Lautschrift', tr: 'Deutsch', q: 'Wie möchtest du lesen?', s: 'Du kannst jederzeit wechseln.', rem: 'Auswahl merken', ar1: 'Der Koran-Text', ph1: 'Zum Lesen der Laute', tr1: 'Die Sprache deiner Seite', list: 'Liste' },
    it: { go: 'Vai', ex: 'Lode ad Allah, Signore dei mondi.', ph: 'Fonetica', tr: 'Italiano', q: 'Come vuoi leggere?', s: 'Puoi cambiare in qualsiasi momento.', rem: 'Ricorda la mia scelta', ar1: 'Il testo del Corano', ph1: 'Per leggere i suoni', tr1: 'La lingua del sito', list: 'Elenco' },
    nl: { go: 'Ga', ex: 'Lof zij Allah, de Heer der werelden.', ph: 'Fonetisch', tr: 'Nederlands', q: 'Hoe wil je lezen?', s: 'Je kunt altijd wisselen.', rem: 'Mijn keuze onthouden', ar1: 'De tekst van de Koran', ph1: 'Om de klanken te lezen', tr1: 'De taal van je site', list: 'Lijst' },
    pt: { go: 'Ir', ex: 'Louvado seja Allah, Senhor dos mundos.', ph: 'Fonética', tr: 'Português', q: 'Como queres ler?', s: 'Podes mudar a qualquer momento.', rem: 'Lembrar a minha escolha', ar1: 'O texto do Alcorão', ph1: 'Para ler os sons', tr1: 'O idioma do teu site', list: 'Lista' },
    tr: { go: 'Git', ex: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.', ph: 'Okunuş', tr: 'Türkçe', q: 'Nasıl okumak istersin?', s: 'İstediğin zaman değiştirebilirsin.', rem: 'Seçimimi hatırla', ar1: 'Kur’an metni', ph1: 'Sesleri okumak için', tr1: 'Sitenin dili', list: 'Liste' }
  };

  function lang() {
    var l = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (!LANGS[l]) l = (location.pathname.split('/')[1] || '').slice(0, 2).toLowerCase();
    return LANGS[l] ? l : 'fr';
  }
  var L = LANGS[lang()];

  var mode = null, remember = true, listMode = false;
  try { mode = localStorage.getItem(KEY); if (mode !== 'ar' && mode !== 'ph' && mode !== 'tr') mode = null; } catch (e) {}
  try { listMode = localStorage.getItem(KEY_LIST) === '1'; } catch (e) {}

  var view, scroll, seg, choose, tops = [], starts = [], ends = [], blocks = [], cur = -1, raf = 0;

  function $(id) { return document.getElementById(id); }

  function applyClasses() {
    if (!view) return;
    view.classList.toggle('vw-on', !listMode);
    ['ar', 'ph', 'tr'].forEach(function (m) { view.classList.toggle('vw-' + m, mode === m); });
    if (seg) {
      var bs = seg.querySelectorAll('[data-m]');
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-m') === mode && !listMode);
      seg.querySelector('.vw-list').classList.toggle('on', listMode);
    }
  }

  function setMode(m, save) {
    mode = m;
    if (save) { try { localStorage.setItem(KEY, m); } catch (e) {} }
    listMode = false;
    try { localStorage.setItem(KEY_LIST, '0'); } catch (e) {}
    applyClasses();
    measure();
    centerOn(currentVerse(), false);
  }

  function currentVerse() {
    var v = (typeof audioCurrentVerse !== 'undefined' && audioCurrentVerse) ? audioCurrentVerse : 1;
    return v;
  }

  function buildUI() {
    view = $('surahView'); scroll = $('surahScroll');
    if (!view || !scroll || seg) return;

    seg = document.createElement('div');
    seg.className = 'vw-seg';
    seg.innerHTML =
      '<button type="button" data-m="ar" class="vw-ar">عربي</button>' +
      '<button type="button" data-m="ph">' + L.ph + '</button>' +
      '<button type="button" data-m="tr">' + L.tr + '</button>' +
      '<button type="button" class="vw-list" aria-label="' + L.list + '" title="' + L.list + '">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>';
    scroll.parentNode.insertBefore(seg, scroll);

    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('vw-list')) {
        listMode = !listMode;
        try { localStorage.setItem(KEY_LIST, listMode ? '1' : '0'); } catch (er) {}
        if (!mode) mode = 'ar';
        applyClasses(); measure(); centerOn(currentVerse(), false);
      } else {
        setMode(b.getAttribute('data-m'), true);
      }
    });

    choose = document.createElement('div');
    choose.className = 'vw-choose';
    choose.hidden = true;
    choose.innerHTML =
      '<h2>' + L.q + '</h2><p>' + L.s + '</p>' +
      card('ar', 'ar', 'عربي', L.ar1, 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ') +
      card('ph', 'ph', L.ph, L.ph1, 'Alhamdu lillaahi Rabbil ‘aalameen') +
      card('tr', 'tr', L.tr, L.tr1, L.ex) +
      '<label class="vw-rem"><input type="checkbox" checked><span></span>' + L.rem + '</label>';
    view.appendChild(choose);
    choose.addEventListener('click', function (e) {
      var rem = e.target.closest('.vw-rem');
      if (rem) { remember = rem.querySelector('input').checked; return; }
      var c = e.target.closest('.vw-card');
      if (!c) return;
      remember = choose.querySelector('input').checked;
      choose.hidden = true;
      setMode(c.getAttribute('data-m'), remember);
    });

    scroll.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); });
    // Un toucher sur un verset non central le met au centre au lieu de lancer l'audio
    scroll.addEventListener('click', function (e) {
      if (!view.classList.contains('vw-on')) return;
      var b = e.target.closest('.verse-block');
      if (!b || e.target.closest('button')) return;
      if (!b.classList.contains('vw-c')) {
        e.stopPropagation(); e.preventDefault();
        b.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, true);
    applyClasses();
    buildJump();
  }

  function buildJump() {
    var info = document.querySelector('.audio-verse-info');
    if (!info || info.getAttribute('data-vw-jump')) return;
    info.setAttribute('data-vw-jump', '1');
    info.style.cursor = 'pointer';
    var pop = document.createElement('form');
    pop.className = 'vw-jump';
    pop.hidden = true;
    pop.innerHTML = '<input type="number" inputmode="numeric" min="1" aria-label="' + L.go + '" placeholder="N°"><button type="submit">' + L.go + '</button>';
    view.appendChild(pop);
    info.addEventListener('click', function () {
      pop.hidden = !pop.hidden;
      if (!pop.hidden) { var i = pop.querySelector('input'); i.value = ''; i.focus(); }
    });
    pop.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = parseInt(pop.querySelector('input').value, 10);
      var max = blocks.length;
      if (!n || n < 1) return;
      if (n > max) n = max;
      pop.hidden = true;
      try { audioCurrentVerse = n; } catch (er) {}
      if (typeof updateAudioBar === 'function') updateAudioBar(n - 1);
      var el = $('verse-' + n);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function card(m, cls, title, sub, sample) {
    return '<div class="vw-card" data-m="' + m + '"><div class="vw-s ' + cls + '">' + sample + '</div><b>' + title + '</b><small>' + sub + '</small></div>';
  }

  /* ---- mesure + mise en avant du verset central ---- */
  function measure() {
    if (!scroll) return;
    blocks = Array.prototype.slice.call(scroll.querySelectorAll('.verse-block'));
    var base = scroll.getBoundingClientRect().top - scroll.scrollTop;
    starts = []; ends = [];
    tops = blocks.map(function (b) {
      var r = b.getBoundingClientRect();
      starts.push(r.top - base); ends.push(r.bottom - base);
      return r.top - base + r.height / 2;
    });
    cur = -1;
    onScroll();
  }

  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      if (!view || !view.classList.contains('vw-on') || !blocks.length) return;
      var c = scroll.scrollTop + scroll.clientHeight / 2;
      var lo = 0, hi = tops.length - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (tops[mid] < c) lo = mid + 1; else hi = mid; }
      if (lo > 0 && Math.abs(tops[lo - 1] - c) < Math.abs(tops[lo] - c)) lo--;
      for (var k = Math.max(0, lo - 1); k <= Math.min(tops.length - 1, lo + 1); k++) {
        if (c >= starts[k] && c <= ends[k]) { lo = k; break; }
      }
      var from = Math.max(0, Math.min(cur < 0 ? lo : cur, lo) - 4), to = Math.min(blocks.length - 1, Math.max(cur < 0 ? lo : cur, lo) + 4);
      for (var i = from; i <= to; i++) {
        var d = Math.abs(i - lo);
        blocks[i].style.setProperty('--vw', Math.min(1, d / 2.4).toFixed(2));
        blocks[i].classList.toggle('vw-c', i === lo);
      }
      cur = lo;
    });
  }

  function centerOn(verseNum, smooth) {
    var el = $('verse-' + verseNum);
    if (!el || !view || !view.classList.contains('vw-on')) return;
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
  }

  /* Appelé par quran.js quand la taille du texte change : les versets ont changé de hauteur */
  window.DT_vwRemeasure = function () { measure(); centerOn(currentVerse(), false); };

  /* ---- détection du rendu d'une sourate ---- */
  var BSM = /^[^\u0621-\u064A]*\u0628[\u064B-\u0652\u0670]*\u0633[\u064B-\u0652\u0670]*\u0645/;
  function stripBasmala() {
    // L'API place la Basmala au début du verset 1 (sauf Al-Fatiha) : elle est déjà affichée à part.
    var id = (typeof currentSurahId !== 'undefined') ? currentSurahId : 0;
    if (id === 1 || id === 9) return;
    var el = document.querySelector('#verse-1 .verse-arabic');
    if (!el || el.getAttribute('data-vw-cut')) return;
    var words = el.textContent.trim().split(/\s+/);
    if (words.length > 4 && BSM.test(words[0])) {
      el.textContent = words.slice(4).join(' ');
      el.setAttribute('data-vw-cut', '1');
    }
  }

  function onRendered() {
    buildUI();
    if (!scroll || !scroll.querySelector('.verse-block')) return;
    stripBasmala();
    if (!mode && !listMode) {
      // première ouverture : on propose le choix
      choose.style.top = (seg.offsetTop + seg.offsetHeight + 4) + 'px';
      choose.hidden = false;
      applyClasses();
    } else {
      if (!mode) mode = 'ar';
      applyClasses();
    }
    measure();
    // le script d'origine recentre « en haut » : on recentre au milieu après lui
    setTimeout(function () { centerOn(currentVerse(), false); measure(); }, 700);
  }

  function boot() {
    buildUI();
    var s = $('surahScroll');
    if (!s) { setTimeout(boot, 400); return; }
    new MutationObserver(function () {
      clearTimeout(boot._t);
      boot._t = setTimeout(onRendered, 60);
    }).observe(s, { childList: true });
    if (s.querySelector('.verse-block')) onRendered();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
