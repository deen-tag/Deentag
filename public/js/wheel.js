/* ==========================================================================
   ROUES — invocations + Coran
   Transforme les grilles existantes (.cat-section et #quranNavGrid) en roue
   avec profondeur : les vraies cartes (images, onclick, textes traduits) sont
   déplacées, jamais recréées.

   - glisser fait tourner, avec élan puis calage sur un médaillon
   - toucher un médaillon sur le côté l'amène devant
   - toucher le médaillon de devant (ou son nom) l'ouvre
   - la roue tourne une fois à son arrivée à l'écran
   ========================================================================== */
(function () {
  if (!('IntersectionObserver' in window)) return; // garde-fou navigateurs anciens
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG = 'http://www.w3.org/2000/svg';
  var BEADS = 36;

  var wheels = [];
  var allSections = [];

  /* Position de chaque roue retenue pendant la session : revenir sur la page
     (autre onglet, retour depuis une dua) ne ramène plus au premier médaillon. */
  var STORE_KEY = 'dt.wheel';
  function readStore() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveFront(w) {
    if (!w.key || w.front < 0) return;
    var store = readStore();
    store[w.key] = w.front;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgEl(tag, cls, parent) {
    var e = document.createElementNS(SVG, tag);
    e.setAttribute('class', cls);
    parent.appendChild(e);
    return e;
  }
  function textOf(card, selector) {
    var node = card.querySelector(selector);
    return node ? node.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function buildWheel(grid, cardClass, key) {
    var cards = Array.prototype.slice.call(grid.children).filter(function (c) {
      return c.classList.contains(cardClass);
    });
    if (!cards.length) return null;

    var stage = el('div', 'orbit-stage');
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'orbit-track');
    stage.appendChild(svg);
    var outer = svgEl('ellipse', 'orbit-line orbit-line--outer', svg);
    var inner = svgEl('ellipse', 'orbit-line', svg);
    var beads = [];
    for (var b = 0; b < BEADS; b++) {
      var bead = svgEl('circle', 'orbit-bead', svg);
      bead.setAttribute('r', '1.6');
      beads.push(bead);
    }
    var glow = el('div', 'orbit-glow', stage);
    var ring = el('div', 'orbit-ring', stage);

    var n = cards.length;
    var items = cards.map(function (card, i) {
      var item = el('div', 'item', ring);
      // Fond plein dans l'arche, SOUS l'illustration : les médaillons sont
      // transparents à l'intérieur, l'ellipse et ses perles se voyaient à
      // travers. Tous les médaillons ont la même silhouette : un seul masque.
      el('div', 'orbit-back', item);
      item.appendChild(card);
      var img = card.querySelector('img');
      if (img) {
        var mask = 'url("' + img.getAttribute('src') + '") center / contain no-repeat';
        // Profondeur : calque assombrissant découpé à la forme du médaillon.
        // Il remplace l'ancien filter brightness/saturate qui était recalculé
        // (avec son drop-shadow) à CHAQUE image de la rotation : ici seule
        // l'opacité du calque varie, ce que le GPU fait sans repeindre.
        var shade = el('div', 'orbit-shade', item);
        shade.style.webkitMask = mask;
        shade.style.mask = mask;
        // reflet découpé à la forme du médaillon
        var shine = el('div', 'orbit-shine', item);
        shine.style.webkitMask = mask;
        shine.style.mask = mask;
      }
      item.dataset.angle = String(i * 2 * Math.PI / n);
      return item;
    });

    grid.replaceWith(stage);

    // Nom du médaillon de devant, en grand sous la roue
    var plate = el('div', 'wheel-plate');
    var name = el('div', 'wheel-name', plate);
    el('div', 'wheel-rule', plate);
    var sub = el('div', 'wheel-sub', plate);
    stage.insertAdjacentElement('afterend', plate);

    var w = {
      stage: stage, svg: svg, outer: outer, inner: inner, beads: beads, glow: glow,
      cards: cards, items: items, n: n, step: 2 * Math.PI / n,
      name: name, sub: sub,
      angle: 0, front: -1, animId: null, width: 0, rx: 0, ry: 0, cy: 0,
      suppressClick: false, introDone: false,
      key: key || '', dragFrame: 0, restored: false
    };
    // Retour sur la page : on reprend là où la roue était restée.
    var saved = readStore()[w.key];
    if (w.key && typeof saved === 'number' && saved >= 0 && saved < n) {
      w.angle = -saved * w.step;
      w.restored = true;
    }
    plate.addEventListener('click', function () { if (w.front >= 0) w.cards[w.front].click(); });
    return w;
  }

  function layout(w) {
    var width = w.stage.clientWidth;
    if (!width) return;
    // Grand écran (hors appli Android) : roue plus grande ; téléphone inchangé.
    var big = window.innerWidth >= 900 && !document.documentElement.classList.contains('is-app');
    var size = Math.round(Math.min(width * 0.50, big ? 264 : 192));
    w.width = width;
    w.rx = Math.min(width * 0.35, big ? 330 : 160);
    w.ry = size * 0.48;
    w.cy = w.ry + size * 0.2 + 8; // place pour le médaillon du fond
    var height = Math.round(w.cy + w.ry + size / 2 + 6);
    w.stage.style.setProperty('--medal', size + 'px');
    w.stage.style.height = height + 'px';
    w.svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    [[w.inner, 0], [w.outer, 0]].forEach(function (pair) {
      pair[0].setAttribute('cx', width / 2);
      pair[0].setAttribute('cy', w.cy);
      pair[0].setAttribute('rx', w.rx + pair[1]);
      pair[0].setAttribute('ry', w.ry + pair[1]);
    });
    w.glow.style.top = (w.cy + w.ry) + 'px';
    render(w);
  }

  function render(w) {
    if (!w.width) return;
    var best = -2, front = 0;
    // Peu de cartes = angles plus larges : on réduit moins les côtés
    var power = w.n <= 4 ? 2.2 : 3;
    if (w.key === 'reciter') power = 7; // 11 médaillons : ceux des côtés rétrécissent plus pour ne pas se chevaucher
    w.items.forEach(function (item, i) {
      var t = parseFloat(item.dataset.angle) + w.angle;
      var c = Math.cos(t);
      var depth = (c + 1) / 2; // 1 = devant, 0 = fond
      var x = w.width / 2 + Math.sin(t) * w.rx;
      var y = w.cy + c * w.ry;
      var scale = 0.42 + 0.48 * Math.pow(depth, power);
      item.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      var z = String(Math.round(depth * 100) + 1);
      if (item.style.zIndex !== z) item.style.zIndex = z;
      item.style.setProperty('--depth', depth.toFixed(3));
      if (c > best) { best = c; front = i; }
    });
    w.beads.forEach(function (bead, k) {
      var t = k * 2 * Math.PI / BEADS + w.angle;
      bead.setAttribute('cx', w.width / 2 + Math.sin(t) * (w.rx + 9));
      bead.setAttribute('cy', w.cy + Math.cos(t) * (w.ry + 9));
      bead.setAttribute('opacity', (0.15 + 0.65 * (Math.cos(t) + 1) / 2).toFixed(2));
    });
    if (front !== w.front) {
      w.front = front;
      w.items.forEach(function (item, i) { item.classList.toggle('is-front', i === front); });
      var card = w.cards[front];
      w.name.textContent = textOf(card, '.cat-label, .qnav-label');
      w.sub.textContent = textOf(card, '.qnav-sub');
      w.name.classList.remove('is-changing');
      void w.name.offsetWidth;
      w.name.classList.add('is-changing');
    }
  }

  function animateTo(w, target, duration) {
    cancelAnimationFrame(w.animId);
    if (reduceMotion) { w.angle = target; render(w); saveFront(w); return; }
    var from = w.angle, t0 = performance.now();
    function step(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / duration));
      w.angle = from + (target - from) * (1 - Math.pow(1 - p, 4));
      render(w);
      if (p < 1) w.animId = requestAnimationFrame(step);
      else saveFront(w);
    }
    w.animId = requestAnimationFrame(step);
  }

  // Ramène le médaillon i devant, par le chemin le plus court.
  function selectIndex(w, i) {
    var t = -i * w.step - w.angle;
    animateTo(w, w.angle + Math.atan2(Math.sin(t), Math.cos(t)), 600);
  }

  function attachDrag(w) {
    var stage = w.stage;
    var drag = null;

    stage.addEventListener('pointerdown', function (e) {
      cancelAnimationFrame(w.animId);
      w.suppressClick = false;
      drag = { x: e.clientX, y: e.clientY, angle: w.angle, last: e.clientX, time: e.timeStamp, v: 0, axis: null };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
        if (drag.axis === 'x') { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
      }
      if (drag.axis === 'y') return; // défilement vertical : laissé au navigateur
      drag.v = (e.clientX - drag.last) / Math.max(1, e.timeStamp - drag.time);
      drag.last = e.clientX;
      drag.time = e.timeStamp;
      w.angle = drag.angle + dx / 150;
      if (!w.dragFrame) {
        w.dragFrame = requestAnimationFrame(function () { w.dragFrame = 0; render(w); });
      }
    });
    function end(e) {
      if (!drag) return;
      var d = drag;
      drag = null;
      if (w.dragFrame) { cancelAnimationFrame(w.dragFrame); w.dragFrame = 0; }
      if (!d.axis) { // simple toucher : le clic s'en charge, on recale juste la roue
        animateTo(w, Math.round(w.angle / w.step) * w.step, 300);
        return;
      }
      if (d.axis === 'x') w.suppressClick = true;
      var v = e.timeStamp - d.time > 80 ? 0 : Math.max(-2.5, Math.min(2.5, d.v));
      var target = Math.round((w.angle + v * 1.4) / w.step) * w.step;
      // un glissement net avance toujours d'au moins un médaillon
      var start = Math.round(d.angle / w.step) * w.step;
      var moved = w.angle - d.angle;
      if (d.axis === 'x' && Math.abs(moved) > 0.2 && Math.abs(target - start) < 0.01) {
        target = start + (moved > 0 ? w.step : -w.step);
      }
      animateTo(w, target, 500 + Math.abs(v) * 500);
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    // Phase de capture : passe avant le onclick de la carte
    stage.addEventListener('click', function (e) {
      var item = e.target.closest ? e.target.closest('.item') : null;
      var idx = item ? w.items.indexOf(item) : -1;
      if (w.suppressClick || (idx !== -1 && idx !== w.front)) {
        e.stopPropagation();
        e.preventDefault();
        if (!w.suppressClick) selectIndex(w, idx);
        w.suppressClick = false;
      }
    }, true);
  }

  function mount(w) {
    layout(w);
    attachDrag(w);
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (w.stage.clientWidth !== w.width) layout(w);
      }).observe(w.stage);
    }
    if (reduceMotion || w.restored) return;
    var intro = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || w.introDone) return;
      w.introDone = true;
      intro.disconnect();
      w.angle = -2 * w.step;
      animateTo(w, 0, 1400);
    }, { threshold: 0.35 });
    intro.observe(w.stage);
  }

  /* ===== Chip actif selon le défilement ===== */
  var navBar = document.getElementById('sectionNav');
  var chips = navBar ? Array.prototype.slice.call(navBar.querySelectorAll('.section-chip')) : [];
  var currentActiveChip = null;
  // Etat par défaut correct dès le départ (avant tout calcul basé sur le
  // scroll) : évite qu'un chip incorrect (ex. le dernier de la liste)
  // s'affiche actif une fraction de seconde si le tout premier calcul de
  // position tourne avant que la mise en page (polices/images) soit stable.
  if (chips.length) {
    chips.forEach(function (c, i) { c.classList.toggle('active', i === 0); });
    currentActiveChip = chips[0].getAttribute('data-jump');
  }

  function setActiveChip(name) {
    if (name === currentActiveChip) return; // déjà actif, rien à refaire
    currentActiveChip = name;
    var target = null;
    chips.forEach(function (c) {
      var isActive = c.getAttribute('data-jump') === name;
      c.classList.toggle('active', isActive);
      if (isActive) target = c;
    });
    // Fait défiler la barre de chips elle-même pour que le chip actif soit
    // toujours visible, sans que l'utilisateur ait à la glisser à la main.
    if (target && !reduceMotion) {
      target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    } else if (target) {
      target.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
    }
  }

  var ticking = false;
  function updateScales() {
    ticking = false;
    var vh = window.innerHeight;
    var anchorY = vh * 0.42; // légèrement au-dessus du centre, sous la recherche/chips sticky
    var maxDist = vh * 0.6;

    // Chip actif : calculé sur TOUTES les sections (roulettes + statiques),
    // sinon une section exclue de `wheels` (comme "Circonstances") ne peut
    // jamais être détectée comme celle actuellement à l'écran, même quand
    // elle occupe tout le viewport.
    var bestT = -1, focused = null;
    allSections.forEach(function (section) {
      var r = section.getBoundingClientRect();
      var center = r.top + r.height / 2;
      var dist = Math.abs(center - anchorY);
      var t = Math.max(0, 1 - dist / maxDist);
      if (t > bestT) { bestT = t; focused = section.getAttribute('data-section'); }
    });

    if (focused) setActiveChip(focused);
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScales); }
  }

  // Surligne le chip cliqué immédiatement, sans attendre que le scroll (qui
  // est encore en cours d'animation vers la section) le détecte tout seul —
  // évite le petit flottement/délai avant que le bon chip s'allume.
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      setActiveChip(c.getAttribute('data-jump'));
    });
  });

  /* jumpToSection() existe déjà dans app.js pour l'ancien pager horizontal ;
     on la redéfinit ici pour le nouveau flux vertical (dernière déclaration
     de fonction gagne : aucune modification de app.js nécessaire). */
  window.jumpToSection = function (name) {
    var target = document.querySelector('.cat-section[data-section="' + name + '"]');
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  };

  /* Paire (Circonstances) : même reflet que les roues, joué une fois quand la
     paire arrive à l'écran. Les cartes d'origine ne bougent pas. */
  function decoratePair(grid) {
    Array.prototype.forEach.call(grid.querySelectorAll('.cat-card'), function (card) {
      var img = card.querySelector('.cat-icon');
      var circle = card.querySelector('.cat-icon-circle');
      if (!img || !circle || circle.querySelector('.orbit-shine')) return;
      var shine = el('div', 'orbit-shine', circle);
      var mask = 'url("' + img.getAttribute('src') + '") center / contain no-repeat';
      shine.style.webkitMask = mask;
      shine.style.mask = mask;
    });
    if (reduceMotion) return;
    var seen = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      grid.classList.add('pair-in');
    }, { threshold: 0.6 });
    seen.observe(grid);
  }

  function init() {
    // tableaux partagés : remis à zéro à chaque navigation SPA
    wheels = [];
    allSections = [];

    var pager = document.getElementById('catPager');
    if (pager) {
      pager.classList.add('cat-pager--wheel');
      allSections = Array.prototype.slice.call(pager.querySelectorAll('.cat-section'));
      allSections.forEach(function (section) {
        var grid = section.querySelector('.cat-grid');
        if (!grid) return;
        // 2 cartes (Circonstances) : pas de roue, elles restent côte à côte
        if (grid.querySelectorAll('.cat-card').length <= 2) {
          grid.classList.add('cat-grid--static-pair');
          decoratePair(grid);
          return;
        }
        var w = buildWheel(grid, 'cat-card', section.getAttribute('data-section'));
        if (!w) return;
        mount(w);
        wheels.push(w);
      });
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('load', updateScales);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      window.addEventListener('load', updateScales);
      updateScales();
    }

    var quran = document.getElementById('quranNavGrid');
    if (quran) {
      var q = buildWheel(quran, 'qnav-card', 'quran');
      if (q) mount(q);
    }

    var reciters = document.getElementById('reciterNavGrid');
    if (reciters) {
      var r = buildWheel(reciters, 'qnav-card', 'reciter');
      if (r) mount(r);
    }

    // roue prête : on retire l'écran de chargement
    var splash = document.getElementById('wheelSplash');
    if (splash) splash.classList.add('hide');
  }

  window.DT_registerInit(init);
})();
