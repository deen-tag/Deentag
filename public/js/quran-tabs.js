/* Bande d'onglets de la page Coran : Coran · Récitateurs · Reprendre · Favoris */
(function () {
  var L = {
    fr:['Coran','Récitateurs','Reprendre','Favoris'],
    en:['Quran','Reciters','Resume','Favorites'],
    es:['Corán','Recitadores','Continuar','Favoritas'],
    de:['Koran','Rezitatoren','Weiter','Favoriten'],
    it:['Corano','Recitatori','Riprendi','Preferite'],
    nl:['Koran','Reciteurs','Hervat','Favorieten'],
    pt:['Alcorão','Recitadores','Retomar','Favoritas'],
    tr:['Kur\'an','Hafızlar','Devam et','Favoriler']
  };

  // wheel.js remplace les grilles par des roues : on se repère sur des
  // éléments qui restent en place (carte de reprise, titre Récitateur).
  function reciters() { return document.querySelector('.reciter-title'); }

  function goTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

  function goReciters() {
    var el = reciters();
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
  }

  function openFavorites() {
    if (!window.openNavSheet) return;
    window.openNavSheet('full');
    var chip = document.querySelector('#navList .sw-chip[data-key="fav"]');
    if (chip) chip.click();
  }

  function init() {
    var card = document.getElementById('resumeReadingCard');
    if (!card || document.getElementById('quranNav')) return;
    var labels = L[window.location.pathname.split('/')[1]] || L.fr;

    var nav = document.createElement('div');
    nav.className = 'section-nav';
    nav.id = 'quranNav';
    var buttons = [
      goTop,
      goReciters,
      function () { if (window.resumeLastRead) window.resumeLastRead(); },
      openFavorites
    ].map(function (action, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'section-chip' + (i === 0 ? ' active' : '');
      b.textContent = labels[i];
      b.addEventListener('click', action);
      nav.appendChild(b);
      return b;
    });
    card.parentNode.insertBefore(nav, card);

    // « Reprendre » seulement s'il existe une dernière lecture
    function showResume() {
      var has = false;
      try { has = !!localStorage.getItem('deentag_last_read'); } catch (e) {}
      buttons[2].hidden = !has;
    }
    showResume();
    new MutationObserver(showResume).observe(card, { attributes: true });

    // L'onglet allumé suit le défilement
    function onScroll() {
      if (!nav.isConnected) { window.removeEventListener('scroll', onScroll); return; }
      var rec = reciters();
      var low = !!rec && (rec.getBoundingClientRect().top < window.innerHeight * 0.45
        || window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) && window.scrollY > 40;
      buttons[0].classList.toggle('active', !low);
      buttons[1].classList.toggle('active', low);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  window.DT_registerInit(init);
})();
