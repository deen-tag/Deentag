import Link from 'next/link';
import LangMenu from './LangMenu';
import ThemeToggle from './ThemeToggle';

export default function Topbar({ locale, back }) {
  // En-tête des pages intérieures (Coran, Invocations) : retour + thème,
  // le titre de la page (dans le contenu) vient se placer sur la même ligne.
  if (back) {
    return (
      <div className="app-topbar app-topbar--page">
        <Link href={`/${locale}`} className="hd-circle hd-back" aria-label="Accueil">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </Link>
        <div className="app-topbar-right">
          <ThemeToggle />
        </div>
      </div>
    );
  }

  return (
    <div className="app-topbar">
      <div className="night-stars" id="nightStars"></div>
      <div className="app-topbar-left">
        <LangMenu currentLocale={locale} />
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
