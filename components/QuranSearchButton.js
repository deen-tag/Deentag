'use client';

const LABELS = {
  fr: 'Rechercher une sourate', en: 'Search a surah', es: 'Buscar una sura', de: 'Sure suchen',
  it: 'Cerca una sura', nl: 'Zoek een soera', pt: 'Pesquisar uma sura', tr: 'Sure ara',
};

// Loupe de l'en-tête : le champ de recherche (créé par quran.js) prend la
// place du titre de la page, avec la liste des sourates en dessous.
export default function QuranSearchButton({ locale }) {
  function openSearch() {
    if (typeof window.toggleInlineSearch === 'function') window.toggleInlineSearch();
  }

  return (
    <button type="button" className="hd-circle" onClick={openSearch} aria-label={LABELS[locale] || LABELS.fr}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></svg>
    </button>
  );
}
