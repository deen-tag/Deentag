// ============================================================
// DEENTAG — MENU RADIAL (éventail de sous-catégories)
// Remplace l'ancienne étape "sheet à moitié" (openSheet + listView).
// Réutilise getSheetItems() / DUAS / closeSheet() de app.js — aucune
// donnée dupliquée ici.
// ============================================================

let radialCat = null;
let radialIconClone = null; // <img> clonée, animée (FLIP)
let radialSourceImg = null; // la vraie <img> dans la grille
let radialStartRect = null; // position/taille d'origine de l'icône

// Largeur cible de l'icône une fois centrée. Valeur fixe (pas un % de
// l'écran) pour un agrandissement identique sur tous les appareils.
const RADIAL_ICON_TARGET_WIDTH = 140;

// object-fit:contain : getBoundingClientRect() sur l'<img> donne la boîte,
// pas le dessin réel (letterboxing possible). On calcule le rectangle
// réellement occupé pour que le clone FLIP ne déforme rien.
function radialGetContainRect(img) {
  const box = img.getBoundingClientRect();
  const ratio = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 1;
  const boxRatio = box.width / box.height;
  let width, height, left, top;
  if (boxRatio > ratio) {
    height = box.height;
    width  = height * ratio;
    left   = box.left + (box.width - width) / 2;
    top    = box.top;
  } else {
    width  = box.width;
    height = width / ratio;
    left   = box.left;
    top    = box.top + (box.height - height) / 2;
  }
  return { left, top, width, height };
}

// Point d'entrée : appelé par le onclick des cat-card à la place de openSheet().
// cardEl = l'élément .cat-card tapé, doit avoir data-cat + un .cat-icon dedans.
function openRadial(cardEl) {
  const cat = cardEl.dataset.cat;
  if (!window.DUAS || !DUAS[cat]) return;
  const items = getSheetItems(cat);

  // Une seule invocation dans la catégorie -> saut direct, pas d'éventail.
  if (items.length <= 1) {
    if (items.length === 1) openDuaFromRadial(cat, items[0].id);
    return;
  }

  radialCleanupClone(true);

  radialCat = cat;
  const overlay = document.getElementById('radialOverlay');
  const stage   = document.getElementById('radialStage');
  stage.querySelectorAll('.radial-bubble, .radial-wave, .radial-lines').forEach(el => el.remove());

  // --- FLIP : on clone seulement l'icône (arche + illustration, sans cadre) ---
  const sourceImg = cardEl.querySelector('.cat-icon');
  radialSourceImg = sourceImg;
  radialStartRect = radialGetContainRect(sourceImg);

  const clone = document.createElement('img');
  clone.src = sourceImg.src;
  clone.alt = '';
  clone.className = 'radial-icon-clone';
  clone.style.top    = radialStartRect.top + 'px';
  clone.style.left   = radialStartRect.left + 'px';
  clone.style.width  = radialStartRect.width + 'px';
  clone.style.height = radialStartRect.height + 'px';
  clone.style.transform = 'translate(0,0) scale(1)';
  document.body.appendChild(clone);
  radialIconClone = clone;

  cardEl.style.visibility = 'hidden'; // masque la carte source, garde sa place

  overlay.classList.add('show');

  const scale = RADIAL_ICON_TARGET_WIDTH / radialStartRect.width;
  const startCenterX  = radialStartRect.left + radialStartRect.width  / 2;
  const startCenterY  = radialStartRect.top  + radialStartRect.height / 2;
  const targetCenterX = window.innerWidth  / 2;
  const targetCenterY = window.innerHeight / 2;
  const deltaX = targetCenterX - startCenterX;
  const deltaY = targetCenterY - startCenterY;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      clone.style.transform = 'translate(' + deltaX + 'px,' + deltaY + 'px) scale(' + scale + ')';
    });
  });

  radialLayoutBubbles(stage, cat, items);
}

// Place les fiches AUTOUR de l'icône, en rangées au-dessus et au-dessous.
// Sur un téléphone la largeur manque (≈ 360 px) mais la hauteur abonde : avec
// des fiches lisibles (12,5 px), l'ancienne ellipse les faisait passer SOUS le
// laurier de l'icône sur les côtés (texte coupé). Ici, aucune fiche n'est
// posée à gauche ou à droite de l'icône : par rangées de 2 au maximum, la
// moitié au-dessus, l'autre au-dessous, positions calculées sur la taille
// réelle mesurée de chaque fiche (un titre sur 4 lignes ne gêne personne).
function radialLayoutBubbles(stage, cat, items) {
  const n = Math.min(items.length, 8);
  const SCREEN_MARGIN = 14;
  const GAP_X = 10;
  const viewportW = document.documentElement.clientWidth || window.innerWidth;
  const viewportH = window.innerHeight;

  // Largeur max d'une fiche : deux fiches côte à côte doivent tenir à l'écran.
  const bubbleMaxWidth = Math.max(96, Math.min(156, Math.floor((viewportW - 2 * SCREEN_MARGIN - GAP_X) / 2)));

  // Hauteur réelle de l'icône une fois agrandie (arche + laurier).
  const iconH = radialStartRect
    ? radialStartRect.height * (RADIAL_ICON_TARGET_WIDTH / radialStartRect.width)
    : RADIAL_ICON_TARGET_WIDTH;
  const iconHalf = iconH / 2;

  // Fiches créées tout de suite (invisibles, non "show") pour mesurer
  // leur vraie taille une fois le texte posé par le navigateur.
  const positions = items.slice(0, n).map((item, i) => ({ item, tx: 0, ty: 0, i }));
  const bubbleEls = positions.map(pos => {
    const b = radialMakeBubble(pos, cat, bubbleMaxWidth);
    stage.appendChild(b);
    return b;
  });
  // offsetWidth/Height : taille de mise en page, insensible au scale(0.9) de
  // départ (getBoundingClientRect aurait mesuré les fiches 10 % trop petites).
  bubbleEls.forEach((b, i) => {
    positions[i].w = b.offsetWidth;
    positions[i].h = b.offsetHeight;
  });

  // Moitié du haut (la plus petite s'il y a un nombre impair), moitié du bas.
  const aboveIdx = [], belowIdx = [];
  positions.forEach(p => (p.i < Math.floor(n / 2) ? aboveIdx : belowIdx).push(p.i));

  // Rangées de 2 ; l'éventuelle fiche seule est la plus éloignée de l'icône.
  // above : seule en haut, puis les paires vers l'icône (ordre de lecture).
  // below : les paires depuis l'icône, la fiche seule tout en bas.
  function toRows(idx, singleFirst) {
    const rows = [];
    let rest = idx.slice();
    if (singleFirst && rest.length % 2) rows.push([rest.shift()]);
    while (rest.length > 1) rows.push(rest.splice(0, 2));
    if (rest.length) rows.push(rest);
    return rows;
  }
  const aboveRows = toRows(aboveIdx, true).reverse();  // la plus proche de l'icône en premier
  const belowRows = toRows(belowIdx, false);

  function place(rows, dir, gapY) {
    let cursor = iconHalf + gapY;
    rows.forEach(row => {
      const rowH = Math.max.apply(null, row.map(i => positions[i].h));
      const cy = dir * (cursor + rowH / 2);
      if (row.length === 1) {
        positions[row[0]].tx = 0;
      } else {
        const l = positions[row[0]], r = positions[row[1]];
        l.tx = -(GAP_X / 2 + l.w / 2);
        r.tx =  (GAP_X / 2 + r.w / 2);
      }
      row.forEach(i => { positions[i].ty = cy; });
      cursor += rowH + gapY;
    });
    return cursor - gapY; // distance du centre au bord le plus éloigné
  }
  const limit = viewportH / 2 - SCREEN_MARGIN;
  let gapY = 12;
  let top = place(aboveRows, -1, gapY), bottom = place(belowRows, 1, gapY);
  if (Math.max(top, bottom) > limit) { // écran très bas : on resserre
    gapY = 5;
    top = place(aboveRows, -1, gapY); bottom = place(belowRows, 1, gapY);
  }

  positions.forEach(p => { p.tx = Math.round(p.tx); p.ty = Math.round(p.ty); });

  // Rayon de l'onde = distance moyenne des fiches au centre.
  const meanR = positions.reduce((sum, p) => sum + Math.hypot(p.tx, p.ty), 0) / positions.length;
  radialPlayEffectWave(stage, cat, positions, bubbleEls, meanR, bubbleMaxWidth);
}

// Onde dorée qui grandit jusqu'au rayon des fiches puis s'efface aussitôt
// (effet de révélation, ~250-300ms). Traits fins dorés reliant chaque
// fiche au centre. Les fiches existent déjà dans le DOM (créées pour la
// mesure) : on met juste à jour leurs positions finales puis on les révèle.
function radialPlayEffectWave(stage, cat, positions, bubbleEls, RADIUS, bubbleMaxWidth) {
  const wave = document.createElement('div');
  wave.className = 'radial-wave';
  const waveSize = (RADIUS + 55) * 2;
  wave.style.setProperty('--wave-size', waveSize + 'px');
  stage.appendChild(wave);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => wave.classList.add('grow'));
  });
  setTimeout(() => wave.classList.add('fade'), 200);
  setTimeout(() => wave.remove(), 360);

  const svgNS = 'http://www.w3.org/2000/svg';
  const linesSvg = document.createElementNS(svgNS, 'svg');
  linesSvg.setAttribute('class', 'radial-lines');
  stage.appendChild(linesSvg);

  positions.forEach((pos, i) => {
    const b = bubbleEls[i];
    b.style.setProperty('--tx', pos.tx + 'px');
    b.style.setProperty('--ty', pos.ty + 'px');
    b.style.setProperty('--tx-start', Math.round(pos.tx * 0.4) + 'px');
    b.style.setProperty('--ty-start', Math.round(pos.ty * 0.4) + 'px');

    const bubbleDelay = 185 + i * 25;

    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', 0); line.setAttribute('y1', 0);
    line.setAttribute('x2', pos.tx); line.setAttribute('y2', pos.ty);
    line.setAttribute('class', 'radial-line');
    linesSvg.appendChild(line);
    setTimeout(() => line.classList.add('draw'), Math.max(60, bubbleDelay - 100));

    setTimeout(() => b.classList.add('show'), bubbleDelay);
  });
}

// Fabrique une fiche de sous-catégorie (capsule premium, style pilule).
// Créée AVANT le calcul final de position (voir radialLayoutBubbles) pour
// pouvoir mesurer sa vraie hauteur ; positionnée au centre par défaut
// (--tx/--ty à 0) tant que radialPlayEffectWave ne les fixe pas.
function radialMakeBubble(pos, cat, bubbleMaxWidth) {
  const { item } = pos;
  const b = document.createElement('div');
  b.className = 'radial-bubble' + (item.sunnah ? ' is-sunnah' : '');
  b.style.maxWidth = (bubbleMaxWidth || 126) + 'px';
  b.style.setProperty('--tx', '0px');
  b.style.setProperty('--ty', '0px');
  b.style.setProperty('--tx-start', '0px');
  b.style.setProperty('--ty-start', '0px');
  // La taille du texte vient du CSS (.radial-bubble-title), plus d'inline.
  b.innerHTML = '<div class="radial-bubble-title">' + item.titre + '</div>';
  b.onclick = (e) => {
    e.stopPropagation();
    b.classList.add('pop');
    setTimeout(() => openDuaFromRadial(cat, item.id), 140);
  };
  return b;
}

function radialClose(e) {
  if (e && e.target.closest('.radial-bubble')) return;
  document.getElementById('radialOverlay').classList.remove('show');
  radialCleanupClone(false);
  radialCat = null;
}

// Nettoie le clone FLIP en cours.
// instant = true  -> suppression immédiate (changement rapide de carte)
// instant = false -> rejoue l'animation à l'envers avant de nettoyer
function radialCleanupClone(instant) {
  if (!radialIconClone) return;
  const clone = radialIconClone;
  const sourceImg = radialSourceImg;
  const sourceCard = sourceImg ? sourceImg.closest('.cat-card') : null;

  if (instant) {
    clone.remove();
    if (sourceCard) sourceCard.style.visibility = '';
    radialIconClone = null;
    radialSourceImg = null;
    radialStartRect = null;
    return;
  }

  clone.style.transform = 'translate(0,0) scale(1)';

  setTimeout(() => {
    clone.remove();
    if (sourceCard) sourceCard.style.visibility = '';
    radialIconClone = null;
    radialSourceImg = null;
    radialStartRect = null;
  }, 420);
}

// Ouvre le sheet plein directement sur une dua, sans passer par listView
// (l'éventail remplace cette étape). Repris du prototype : plus sûr que de
// réutiliser openDua(), qui suppose que listView était déjà affiché avant.
function openDuaFromRadial(cat, accId) {
  const overlay = document.getElementById('radialOverlay');
  if (overlay) overlay.classList.remove('show');
  radialCleanupClone(true);

  if (!window.DUAS || !DUAS[cat] || !DUAS[cat][accId]) return;
  if (typeof stopAudio === 'function') stopAudio();
  currentCat = cat;
  currentAccId = accId;

  const sheet   = document.getElementById('bottomSheet');
  const listView = document.getElementById('listView');
  const duaView = document.getElementById('duaView');

  if (listView) listView.style.display = 'none';
  renderDua(cat, accId);
  const catIcon = document.getElementById('duaCatIcon');
  if (catIcon) catIcon.src = DUAS[cat].meta.icon || '';

  duaView.style.display = 'flex';
  duaView.style.opacity = '1';

  sheet.style.height      = 'calc(var(--app-vh, 100dvh) - 16px)';
  sheet.style.maxHeight   = 'calc(var(--app-vh, 100dvh) - 16px)';
  sheet.style.borderRadius = '20px 20px 0 0';
  sheet.style.overflowY   = 'hidden';

  document.getElementById('bsOverlay').classList.add('active');
  sheet.classList.add('open');
  savedScrollY = window.scrollY || window.pageYOffset || 0;
  document.body.style.overscrollBehavior          = 'none';
  document.documentElement.style.overscrollBehavior = 'none';
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width    = '100%';

  if (typeof injectAccordionControls === 'function') injectAccordionControls();
}
