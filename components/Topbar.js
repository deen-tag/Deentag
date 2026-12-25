import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import QuranSearchButton from './QuranSearchButton';
import LangMenu from './LangMenu';

// En-tête commun : logo + nom à gauche ; recherche, thème puis langue à droite.
export default function Topbar({ locale, quranSearch, home }) {
  return (
    <div className={`app-topbar dt-head app-topbar--${home ? 'home' : 'page'}`}>
      {home && <div className="night-stars" id="nightStars"></div>}
      <Link href={`/${locale}`} className="dt-brand" aria-label="DeenTag, accueil">
        <img src="/images/symbol.webp" className="dt-symbol logo-day" alt="" />
        <img src="/images/symbol-night.webp" className="dt-symbol logo-night" alt="" />
        <span className="dt-name">DeenTag</span>
      </Link>
      <div className="app-topbar-right dt-actions">
        {quranSearch && <QuranSearchButton locale={locale} />}
        <ThemeToggle />
        <LangMenu currentLocale={locale} />
      </div>
    </div>
  );
}
