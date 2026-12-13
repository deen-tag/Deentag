import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import QuranSearchButton from './QuranSearchButton';
import LangMenu from './LangMenu';

// En-tête des pages intérieures (Coran, Invocations, Boutique) : logo au
// centre, thème à droite, et à gauche la recherche quand la page en a une (ou le choix de langue : prop langMenu).
// Sur Invocations, la loupe vient du contenu de la page (voir header.css).
export default function Topbar({ locale, quranSearch, langMenu }) {
  return (
    <div className="app-topbar app-topbar--page">
      <div className="app-topbar-left">
        {quranSearch && <QuranSearchButton locale={locale} />}
        {langMenu && <LangMenu currentLocale={locale} />}
      </div>
      <div className="app-topbar-center">
        <Link href={`/${locale}`} aria-label="Accueil">
          <img src="/images/logo.webp" className="app-topbar-logo logo-day" alt="Deentag" />
          <img src="/images/logo-night.webp" className="app-topbar-logo logo-night" alt="Deentag" />
        </Link>
      </div>
      <div className="app-topbar-right">
        <ThemeToggle />
      </div>
    </div>
  );
}
