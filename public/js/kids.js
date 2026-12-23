// ===== DEENTAG KIDS — KIDS.JS =====

var currentCat   = null;
var audioPlayer  = null;
var audioBtn     = null;
var listenedDuas = {};

const KIDS_BADGES_KEY  = 'deentag_kids_badges';
const KIDS_STARS_KEY   = 'deentag_kids_stars';

// ============================================================
// LANGUE — même clé de stockage que le reste de l'application
// ============================================================

const KIDS_HOME_LANGS = ['fr', 'en', 'es', 'de', 'it', 'nl', 'pt', 'tr'];

const KIDS_HOME_I18N = {
  fr:{ subtitle:'Choisis une catégorie !', collection:'✨ Ta collection', collectionEmpty:'Ta collection t\'attend ✨', invocation:'invocation', invocations:'invocations',
       bravoTitle:'Bravo !', bravoSub:'Tu as écouté toutes les invocations !', bravoBtn:'Continuer 🎉',
       who:'👤 C\'est qui ?', addBtn:'＋ Nouveau profil', back:'Retour',
       welcomeTitle:function(n){ return 'Bienvenue ' + n + ' !'; }, welcomeSub:'Bismillah ! Ton aventure commence maintenant ! 🚀', welcomeBtn:'C\'est parti ! ✨' },
  en:{ subtitle:'Choose a category!', collection:'✨ Your collection', collectionEmpty:'Your collection awaits ✨', invocation:'prayer', invocations:'prayers',
       bravoTitle:'Well done!', bravoSub:'You listened to all the prayers!', bravoBtn:'Continue 🎉',
       who:'👤 Who is it?', addBtn:'＋ New profile', back:'Back',
       welcomeTitle:function(n){ return 'Welcome ' + n + '!'; }, welcomeSub:'Bismillah! Your adventure starts now! 🚀', welcomeBtn:'Let\'s go! ✨' },
  es:{ subtitle:'¡Elige una categoría!', collection:'✨ Tu colección', collectionEmpty:'Tu colección te espera ✨', invocation:'súplica', invocations:'súplicas',
       bravoTitle:'¡Bravo!', bravoSub:'¡Has escuchado todas las súplicas!', bravoBtn:'Continuar 🎉',
       who:'👤 ¿Quién es?', addBtn:'＋ Nuevo perfil', back:'Volver',
       welcomeTitle:function(n){ return '¡Bienvenido ' + n + '!'; }, welcomeSub:'¡Bismillah! ¡Tu aventura empieza ahora! 🚀', welcomeBtn:'¡Vamos! ✨' },
  de:{ subtitle:'Wähle eine Kategorie!', collection:'✨ Deine Sammlung', collectionEmpty:'Deine Sammlung wartet ✨', invocation:'Bittgebet', invocations:'Bittgebete',
       bravoTitle:'Bravo!', bravoSub:'Du hast alle Bittgebete gehört!', bravoBtn:'Weiter 🎉',
       who:'👤 Wer ist das?', addBtn:'＋ Neues Profil', back:'Zurück',
       welcomeTitle:function(n){ return 'Willkommen ' + n + '!'; }, welcomeSub:'Bismillah! Dein Abenteuer beginnt jetzt! 🚀', welcomeBtn:'Los geht\'s! ✨' },
  it:{ subtitle:'Scegli una categoria!', collection:'✨ La tua collezione', collectionEmpty:'La tua collezione ti aspetta ✨', invocation:'invocazione', invocations:'invocazioni',
       bravoTitle:'Bravo!', bravoSub:'Hai ascoltato tutte le invocazioni!', bravoBtn:'Continua 🎉',
       who:'👤 Chi è?', addBtn:'＋ Nuovo profilo', back:'Indietro',
       welcomeTitle:function(n){ return 'Benvenuto ' + n + '!'; }, welcomeSub:'Bismillah! La tua avventura inizia ora! 🚀', welcomeBtn:'Si parte! ✨' },
  nl:{ subtitle:'Kies een categorie!', collection:'✨ Jouw verzameling', collectionEmpty:'Jouw verzameling wacht ✨', invocation:'smeekbede', invocations:'smeekbeden',
       bravoTitle:'Bravo!', bravoSub:'Je hebt alle smeekbeden beluisterd!', bravoBtn:'Verdergaan 🎉',
       who:'👤 Wie is het?', addBtn:'＋ Nieuw profiel', back:'Terug',
       welcomeTitle:function(n){ return 'Welkom ' + n + '!'; }, welcomeSub:'Bismillah! Jouw avontuur begint nu! 🚀', welcomeBtn:'Daar gaan we! ✨' },
  pt:{ subtitle:'Escolhe uma categoria!', collection:'✨ A tua coleção', collectionEmpty:'A tua coleção espera-te ✨', invocation:'súplica', invocations:'súplicas',
       bravoTitle:'Muito bem!', bravoSub:'Ouviste todas as súplicas!', bravoBtn:'Continuar 🎉',
       who:'👤 Quem é?', addBtn:'＋ Novo perfil', back:'Voltar',
       welcomeTitle:function(n){ return 'Bem-vindo ' + n + '!'; }, welcomeSub:'Bismillah! A tua aventura começa agora! 🚀', welcomeBtn:'Vamos lá! ✨' },
  tr:{ subtitle:'Bir kategori seç!', collection:'✨ Koleksiyonun', collectionEmpty:'Koleksiyonun seni bekliyor ✨', invocation:'dua', invocations:'dua',
       bravoTitle:'Aferin!', bravoSub:'Tüm duaları dinledin!', bravoBtn:'Devam 🎉',
       who:'👤 Bu kim?', addBtn:'＋ Yeni profil', back:'Geri',
       welcomeTitle:function(n){ return 'Hoş geldin ' + n + '!'; }, welcomeSub:'Bismillah! Maceran şimdi başlıyor! 🚀', welcomeBtn:'Haydi başlayalım! ✨' }
};

function kidsHomeGetLang() { return localStorage.getItem('deentag_lang') || KIDS_HOME_LANGS[0]; }
function kidsHomeT() { return KIDS_HOME_I18N[kidsHomeGetLang()] || KIDS_HOME_I18N.fr; }

function kidsHomeApplyLang(lang) {
  localStorage.setItem('deentag_lang', lang);

  const t = kidsHomeT();
  const sub = document.getElementById('kidsHomeSubtitle');
  if (sub) sub.textContent = t.subtitle;

  // Re-rendre la vue active dans la nouvelle langue
  renderHome();
  if (currentCat) {
    renderDuas(currentCat);
    const cat = KIDS_DUAS[currentCat];
    if (cat) {
      const titre = cat.meta.titre[lang] || cat.meta.titre[KIDS_HOME_LANGS[0]];
      const catHeaderTitle = document.getElementById('catHeaderTitle');
      const catPageTitle   = document.getElementById('catPageTitle');
      if (catHeaderTitle) catHeaderTitle.textContent = titre;
      if (catPageTitle)   catPageTitle.textContent   = titre;
    }
  }
  if (window.DT_refreshNavLang) window.DT_refreshNavLang();
}


function getActiveKidsProfileId() {
  return localStorage.getItem('deentag_active_profile') || 'default';
}

/* ── Étoiles persistées par profil ── */
function getStarsKey() {
  return KIDS_STARS_KEY + '_' + getActiveKidsProfileId();
}
function loadStars(catKey) {
  try {
    var data = JSON.parse(localStorage.getItem(getStarsKey())) || {};
    return data[catKey] || [];
  } catch(e) { return []; }
}
function saveStar(catKey, duaKey) {
  try {
    var data = JSON.parse(localStorage.getItem(getStarsKey())) || {};
    if (!data[catKey]) data[catKey] = [];
    if (data[catKey].indexOf(duaKey) === -1) data[catKey].push(duaKey);
    localStorage.setItem(getStarsKey(), JSON.stringify(data));
  } catch(e) {}
}

function getBadges() {
  var key = KIDS_BADGES_KEY + '_' + getActiveKidsProfileId();
  try {
    var v = localStorage.getItem(key);
    return v ? JSON.parse(v) || [] : [];
  } catch (e) { return []; }
}

function saveBadge(catKey) {
  const badges = getBadges();
  if (badges.indexOf(catKey) === -1) {
    badges.push(catKey);
    localStorage.setItem(KIDS_BADGES_KEY + '_' + getActiveKidsProfileId(), JSON.stringify(badges));
  }
}

// ============================================================
// INIT
// ============================================================

window.DT_registerInit(() => {
  kidsHomeApplyLang(kidsHomeGetLang());
  checkUrlParams();
});

// ── SPLASH DE LANCEMENT (Kids) ──
// Repris de l'ancien kids.html : ce script y était en <script> inline,
// perdu lors de l'extraction du HTML vers content/kids/*.html (les
// fragments HTML ne conservent pas les <script>). Sans lui, #kidsSplash
// reste affiché indéfiniment, quelle que soit la page.
window.DT_registerInit(() => {
  const el = document.getElementById('kidsSplash');
  if (!el) return;

  const t0 = performance.now();
  const MIN_VISIBLE = 350;
  const MAX_VISIBLE = 2500;
  let hidden = false;

  function hideSplash() {
    if (hidden) return;
    hidden = true;
    const elapsed = performance.now() - t0;
    const wait = Math.max(0, MIN_VISIBLE - elapsed);
    setTimeout(() => {
      el.classList.add('hide');
      setTimeout(() => { el.style.display = 'none'; }, 400);
    }, wait);
  }

  if (document.readyState === 'complete') {
    hideSplash();
  } else {
    window.addEventListener('load', hideSplash, { once: true });
  }
  setTimeout(hideSplash, MAX_VISIBLE);
});

window.addEventListener('deentag:profileChanged', () => {
  listenedDuas = {};
  currentCat   = null;
  renderHome();
});

function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const cat    = params.get('cat');
  if (cat && KIDS_DUAS[cat]) showCat(cat);
}


// ============================================================
// PAGE ACCUEIL
// ============================================================

function renderHome() {
  const grid = document.getElementById('kidsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const badges = getBadges();
  const lang   = kidsHomeGetLang();
  const t      = kidsHomeT();

  Object.keys(KIDS_DUAS).forEach(catKey => {
    const cat   = KIDS_DUAS[catKey];
    const count = Object.keys(cat).filter(k => k !== 'meta').length;
    const titre = cat.meta.titre[lang] || cat.meta.titre[KIDS_HOME_LANGS[0]];

    const card = document.createElement('div');
    card.className  = 'kids-cat-card' + (badges.indexOf(catKey) !== -1 ? ' done' : '');
    card.setAttribute('data-cat', catKey);

    // Fond couleurLight de la catégorie
    card.style.background = cat.meta.couleurLight;

    // Image illustrée si disponible, sinon fallback emoji — posée sur un médaillon
    const mediaHtml = cat.meta.image
      ? '<div class="kids-cat-icon-wrap"><img class="kids-cat-img" src="' + cat.meta.image + '" alt="' + titre + '"></div>'
      : '<div class="kids-cat-icon-wrap"><span class="kids-cat-emoji">' + cat.meta.emoji + '</span></div>';

    const countLabel = count > 1 ? t.invocations : t.invocation;

    card.innerHTML =
      mediaHtml +
      '<div class="kids-cat-label">'  + titre + '</div>' +
      '<div class="kids-cat-count">'  + count + ' ' + countLabel + '</div>';
    card.addEventListener('click', () => showCat(catKey));
    grid.appendChild(card);
  });

  renderCollection();
}

function renderCollection() {
  const wrap = document.getElementById('kidsCollection');
  if (!wrap) return;
  const badges   = getBadges();
  const catKeys  = Object.keys(KIDS_DUAS);
  const lang     = kidsHomeGetLang();
  const t        = kidsHomeT();

  wrap.innerHTML =
    '<div class="kids-collection-head">' +
      '<span class="kids-collection-title">' + (badges.length === 0 ? t.collectionEmpty : t.collection) + '</span>' +
      '<span class="kids-collection-count">' + badges.length + ' / ' + catKeys.length + '</span>' +
    '</div>' +
    '<div class="kids-collection-row">' +
      catKeys.map(catKey => {
        const cat      = KIDS_DUAS[catKey];
        const titre    = cat.meta.titre[lang] || cat.meta.titre[KIDS_HOME_LANGS[0]];
        const unlocked = badges.indexOf(catKey) !== -1;
        const iconHtml = cat.meta.image
          ? '<img class="kids-coin-icon" src="' + cat.meta.image + '" alt="">'
          : cat.meta.emoji;
        // Une étoile par invocation de la catégorie, allumée si écoutée
        const saved    = loadStars(catKey);
        const stars    = Object.keys(cat).filter(k => k !== 'meta')
          .map(k => '<span' + (saved.indexOf(k) !== -1 ? ' class="earned"' : '') + '>★</span>').join('');
        return (
          '<div class="kids-collection-item' + (unlocked ? ' unlocked' : '') + '">' +
            '<div class="kids-coin' + (unlocked ? '' : ' locked') + '" style="--coin-c:' + cat.meta.couleur + '">' +
              iconHtml +
              (unlocked ? '' : '<span class="kids-coin-lock">🔒</span>') +
            '</div>' +
            '<span class="kids-collection-label">' + titre + '</span>' +
            '<span class="kids-collection-stars">' + stars + '</span>' +
          '</div>'
        );
      }).join('') +
    '</div>';
}


// ============================================================
// PAGE CATÉGORIE
// ============================================================

function showCat(catKey) {
  currentCat    = catKey;
  listenedDuas  = {};
  // Recharger les étoiles sauvegardées pour ce profil+catégorie
  var saved = loadStars(catKey);
  saved.forEach(function(dk) { listenedDuas[dk] = true; });
  stopAudio();

  const cat  = KIDS_DUAS[catKey];
  const lang = kidsHomeGetLang();
  document.getElementById('page-home').style.display = 'none';
  document.getElementById('page-cat').style.display  = 'block';

  const titre = cat.meta.titre[lang] || cat.meta.titre[KIDS_HOME_LANGS[0]];

  // Header couleur (variable CSS -> permet le dégradé doux défini en CSS)
  const header = document.getElementById('catHeader');
  header.style.setProperty('--cat-c', cat.meta.couleur);

  const emojiEl = document.getElementById('catHeaderEmoji');
  if (cat.meta.image) {
    emojiEl.innerHTML = '<img src="' + cat.meta.image + '" alt="' + titre + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
  } else {
    emojiEl.textContent = cat.meta.emoji;
  }

  // Clic sur l'emoji → animation jump
  emojiEl.onclick = () => {
    emojiEl.classList.remove('jump');
    void emojiEl.offsetWidth; // force reflow pour relancer l'animation
    emojiEl.classList.add('jump');
    emojiEl.addEventListener('animationend', () => {
      emojiEl.classList.remove('jump');
    }, { once: true });
  };

  document.getElementById('catHeaderTitle').textContent = titre;
  document.getElementById('catPageTitle').textContent   = titre;

  // Bouton retour placé dans le bandeau compact
  const back = document.querySelector('#page-cat .kids-back-btn');
  if (back) { back.setAttribute('aria-label', 'Retour'); header.appendChild(back); }

  renderDuas(catKey);
  renderProgress(catKey);

  window.scrollTo(0, 0);
}

function showHome() {
  stopAudio();
  currentCat = null;
  document.getElementById('page-cat').style.display  = 'none';
  document.getElementById('page-home').style.display = 'block';
  renderHome();
  window.scrollTo(0, 0);
}

const KIDS_CONSIGNE = { fr:'Écoute, puis répète !', en:'Listen, then repeat!', es:'¡Escucha y repite!', de:'Hör zu und sprich nach!', it:'Ascolta e ripeti!', nl:'Luister en zeg na!', pt:'Ouve e repete!', tr:'Dinle ve tekrarla!' };
const KIDS_ASTUCE   = { fr:'Astuce', en:'Tip', es:'Consejo', de:'Tipp', it:'Consiglio', nl:'Tip', pt:'Dica', tr:'İpucu' };

function renderDuas(catKey) {
  const cat  = KIDS_DUAS[catKey];
  const lang = kidsHomeGetLang();
  const list = document.getElementById('kidsDuaList');
  if (!list) return;
  list.innerHTML = '';

  const duaKeys = Object.keys(cat).filter(k => k !== 'meta');

  duaKeys.forEach((duaKey, idx) => {
    const dua  = cat[duaKey];
    const card = document.createElement('div');
    card.className = 'kids-dua-card';
    card.id        = 'dua-card-' + duaKey;
    card.style.borderColor = cat.meta.couleur + '44';

    const moment     = dua.moment[lang]     || dua.moment[KIDS_HOME_LANGS[0]];
    const traduction = dua.traduction[lang] || dua.traduction[KIDS_HOME_LANGS[0]];
    const conseil    = dua.conseil ? (dua.conseil[lang] || dua.conseil[KIDS_HOME_LANGS[0]]) : '';

    const audioBar = dua.audio
      ? '<div class="kids-audio-bar">' +
          '<button class="kids-audio-btn" id="audio-btn-' + duaKey + '" ' +
            'style="color:' + cat.meta.couleur + ';--accent:' + cat.meta.couleur + '" ' +
            'onclick="toggleAudio(\'' + duaKey + '\',\'' + dua.audio + '\')">' +
            '<span>▶\uFE0E</span>' +
          '</button>' +
        '</div>'
      : '';

    // Bloc conseil islamique
    const conseilHtml = conseil
      ? '<div class="kids-dua-conseil" style="color:' + cat.meta.couleur + '; border-left-color:' + cat.meta.couleur + '">' +
          '<span class="kids-dua-conseil-icon">💡 ' + (KIDS_ASTUCE[lang] || KIDS_ASTUCE.fr) + '</span>' +
          '<span class="kids-dua-conseil-text">' + conseil + '</span>' +
        '</div>'
      : '';

    card.innerHTML =
      '<div class="kids-dua-moment">' +
        '<span class="kids-dua-moment-emoji">' + dua.emoji + '</span>' +
        '<span class="kids-dua-moment-text">'  + moment + '</span>' +
      '</div>' +
      '<div class="kids-dua-body">' +
        '<div class="kids-dua-arabe">'      + dua.arabe      + '</div>' +
        '<div class="kids-dua-phonetique">' + dua.phonetique + '</div>' +
        '<div class="kids-dua-traduction">' + traduction     + '</div>' +
        audioBar +
        (dua.audio ? '<div class="kids-dua-consigne">' + (KIDS_CONSIGNE[lang] || KIDS_CONSIGNE.fr) + '</div>' : '') +
        conseilHtml +
      '</div>';
    card.style.setProperty('--cat-c', cat.meta.couleur);

    list.appendChild(card);

    // Apparition décalée
    card.style.opacity   = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      card.style.opacity    = '1';
      card.style.transform  = 'translateY(0)';
    }, 80 + idx * 100);
  });
}

function renderProgress(catKey) {
  const cat      = KIDS_DUAS[catKey];
  const duaKeys  = Object.keys(cat).filter(k => k !== 'meta');
  const progress = document.getElementById('kidsProgress');
  if (!progress) return;
  progress.innerHTML = '';

  duaKeys.forEach(duaKey => {
    const star = document.createElement('span');
    star.className = 'kids-star-badge' + (listenedDuas[duaKey] ? ' earned' : '');
    star.id        = 'star-' + duaKey;
    star.textContent = '⭐';
    progress.appendChild(star);
  });
}


// ============================================================
// AUDIO
// ============================================================

function stopAudio() {
  if (audioPlayer) {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    audioPlayer = null;
  }
  if (audioBtn) {
    audioBtn.classList.remove('playing');
    audioBtn.querySelector('span').textContent = '▶\uFE0E';
    audioBtn.style.setProperty('--p', 0);
    audioBtn = null;
  }
}

function toggleAudio(duaKey, audioFile) {
  const btn = document.getElementById('audio-btn-' + duaKey);
  if (!btn) return;

  // Si ce btn joue déjà → stop
  if (audioPlayer && audioBtn === btn) { stopAudio(); return; }

  stopAudio();

  const player = new Audio('/Audio/' + audioFile);
  audioPlayer  = player;
  audioBtn     = btn;

  btn.classList.add('playing');
  btn.querySelector('span').textContent = '⏹';

  player.addEventListener('timeupdate', () => {
    if (player.duration) btn.style.setProperty('--p', (player.currentTime / player.duration) * 100);
  });

  player.play().catch(() => {
    stopAudio();
    btn.querySelector('span').textContent = '❌';
  });

  player.onended = () => {
    stopAudio();
    // Confetti à chaque fin d'audio
    createConfetti();
    markListened(duaKey);
  };

  player.onerror = () => {
    stopAudio();
    btn.querySelector('span').textContent = '❌';
  };
}

function markListened(duaKey) {
  listenedDuas[duaKey] = true;
  saveStar(currentCat, duaKey);

  // Allume l'étoile
  const star = document.getElementById('star-' + duaKey);
  if (star) {
    star.classList.add('earned');
    star.style.animation = 'star-pop 0.4s ease forwards';
  }

  // Vérifie si toutes les duas ont été écoutées
  const cat     = KIDS_DUAS[currentCat];
  const duaKeys = Object.keys(cat).filter(k => k !== 'meta');
  const allDone = duaKeys.every(k => listenedDuas[k]);

  if (allDone) {
    saveBadge(currentCat);
    setTimeout(() => showBravo(), 800);
  }
}


// ============================================================
// BRAVO + CONFETTIS
// ============================================================

function showBravo() {
  const cat     = KIDS_DUAS[currentCat];
  const t       = kidsHomeT();
  const badgeEl = document.getElementById('bravoBadge');
  if (badgeEl) {
    badgeEl.innerHTML = cat && cat.meta.image
      ? '<div class="kids-coin kids-coin-earned" style="--coin-c:' + cat.meta.couleur + '"><img class="kids-coin-icon" src="' + cat.meta.image + '" alt=""></div>'
      : '🌟';
  }
  const titleEl = document.querySelector('#bravoModal .kids-bravo-title');
  const subEl   = document.querySelector('#bravoModal .kids-bravo-sub');
  const btnEl   = document.querySelector('#bravoModal .kids-bravo-btn');
  if (titleEl) titleEl.textContent = t.bravoTitle;
  if (subEl)   subEl.textContent   = t.bravoSub;
  if (btnEl)   btnEl.textContent   = t.bravoBtn;

  launchConfetti();
  document.getElementById('bravoModal').style.display = 'flex';
}

function closeBravo() {
  document.getElementById('bravoModal').style.display = 'none';
  document.getElementById('confettiContainer').innerHTML = '';
}

// Alias appelé à chaque fin d'audio
function createConfetti() {
  launchConfetti();
}

function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = '';
  const colors = ['#FF6B6B','#6C63FF','#00B4D8','#52B788','#F4A261','#FFD166','#06D6A0'];

  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left             = Math.random() * 100 + 'vw';
    piece.style.background       = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay   = Math.random() * 1.5 + 's';
    piece.style.animationDuration = (2 + Math.random()) + 's';
    piece.style.transform        = 'rotate(' + Math.random() * 360 + 'deg)';
    piece.style.width             = (8 + Math.random() * 8) + 'px';
    piece.style.height            = (8 + Math.random() * 8) + 'px';
    container.appendChild(piece);
  }

  setTimeout(() => { container.innerHTML = ''; }, 4000);
}

/* ── Toast de bienvenue nouveau profil ── */
function showWelcomeToast(name) {
  var existing = document.getElementById('kidsWelcomeToast');
  if (existing) existing.remove();

  var t = kidsHomeT();

  var toast = document.createElement('div');
  toast.id = 'kidsWelcomeToast';
  toast.style.cssText = [
    'position:fixed','top:50%','left:50%',
    'transform:translate(-50%,-50%) scale(0.7)',
    'z-index:9999',
    'background:linear-gradient(135deg,#fff 0%,#f0fff4 100%)',
    'border-radius:28px',
    'padding:32px 28px 24px',
    'text-align:center',
    'box-shadow:0 20px 60px rgba(0,0,0,0.18)',
    'width:80vw','max-width:300px',
    'opacity:0',
    'transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
    'border:3px solid #C9A84C'
  ].join(';');

  toast.innerHTML =
    '<div style="font-size:48px;margin-bottom:8px;">🌟</div>' +
    '<div style="font-family:Baloo 2,cursive;font-size:20px;font-weight:800;color:#2C4A3E;margin-bottom:6px;">' + t.welcomeTitle(name) + '</div>' +
    '<div style="font-family:Baloo 2,cursive;font-size:14px;color:#5a7a6a;line-height:1.5;margin-bottom:20px;">' + t.welcomeSub + '</div>' +
    '<button onclick="document.getElementById(\'kidsWelcomeToast\').remove();if(typeof renderHome===\'function\')renderHome();" style="background:linear-gradient(135deg,#C9A84C,#e8c96d);border:none;border-radius:50px;padding:10px 28px;font-family:Baloo 2,cursive;font-weight:800;font-size:14px;color:#fff;cursor:pointer;">' + t.welcomeBtn + '</button>';

  document.body.appendChild(toast);
  launchConfetti();

  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      toast.style.opacity = '1';
      toast.style.transform = 'translate(-50%,-50%) scale(1)';
    });
  });

  setTimeout(function() {
    if (document.getElementById('kidsWelcomeToast')) {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%,-50%) scale(0.7)';
      setTimeout(function() {
        if (toast.parentNode) toast.remove();
        if (typeof renderHome === 'function') renderHome();
      }, 400);
    }
  }, 5000);
}

/* Désactiver clic droit */
document.addEventListener('contextmenu', e => { e.preventDefault(); return false; });
