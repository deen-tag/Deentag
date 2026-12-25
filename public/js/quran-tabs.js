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

  function go(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (id === 'reciterNavGrid' && el.previousElementSibling) el = el.previousElementSibling;
    var y = el.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: id === 'quranNavGrid' ? 0 : y, behavior: 'smooth' });
  }

  function openFavorites() {
    if (!window.openNavSheet) return;
    window.openNavSheet('full');
    var chip = document.querySelector('#navList .sw-chip[data-key="fav"]');
    if (chip) chip.click();
  }

  function init() {
    var grid = document.getElementById('quranNavGrid');
    if (!grid || document.getElementById('quranNav')) return;
    var card = document.getElementById('resumeReadingCard');
    var labels = L[window.location.pathname.split('/')[1]] || L.fr;

    var nav = document.createElement('div');
    nav.className = 'section-nav';
    nav.id = 'quranNav';
    var buttons = [
      function () { go('quranNavGrid'); },
      function () { go('reciterNavGrid'); },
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
    grid.parentNode.insertBefore(nav, card || grid);

    // « Reprendre » seulement s'il existe une dernière lecture
    function showResume() {
      var has = false;
      try { has = !!localStorage.getItem('deentag_last_read'); } catch (e) {}
      buttons[2].hidden = !has;
    }
    showResume();
    if (card) new MutationObserver(showResume).observe(card, { attributes: true });

    // L'onglet allumé suit le défilement
    function onScroll() {
      if (!nav.isConnected) { window.removeEventListener('scroll', onScroll); return; }
      var rec = document.getElementById('reciterNavGrid');
      var low = !!rec && rec.getBoundingClientRect().top < window.innerHeight * 0.45;
      buttons[0].classList.toggle('active', !low);
      buttons[1].classList.toggle('active', low);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  window.DT_registerInit(init);
})();
