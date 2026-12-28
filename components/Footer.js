import Link from 'next/link';
import { getMessages } from '../lib/get-messages';
import { SOCIAL_LINKS } from '../lib/social-links';
import { LEGAL_LINKS, LEGAL_SLUGS } from '../lib/legal';

// Pied de page commun (accueil, invocations, coran, boutique).
// Les réseaux se règlent dans lib/social-links.js, les textes dans messages/*.json (clé "footer").
export default async function Footer({ locale }) {
  const t = await getMessages(locale);
  return (
    <footer className="site-footer">
      <Link href={`/${locale}`} className="site-footer-brand" aria-label="DEENTAG">
        <img src="/images/logo.webp" className="site-footer-logo logo-day" alt="" />
        <img src="/images/logo-night.webp" className="site-footer-logo logo-night" alt="" />
      </Link>
      <p className="site-footer-tagline">{t.footer.tagline}</p>
      <nav className="site-footer-links">
        <Link href={`/${locale}/invocations`}>{t.nav.invocations}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/${locale}/quran`}>{t.nav.coran}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/${locale}/shop`}>{t.nav.boutique}</Link>
      </nav>
      <div className="site-footer-social">
        {SOCIAL_LINKS.map((s) => (
          <a key={s.id} href={s.url} className="social-icon" target="_blank" rel="noopener noreferrer" aria-label={s.label}>
            <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d={s.path} /></svg>
          </a>
        ))}
      </div>
      <nav className="site-footer-legal">
        {LEGAL_SLUGS.map((slug, i) => (
          <Link key={slug} href={`/${locale}/${slug}`}>{(LEGAL_LINKS[locale] || LEGAL_LINKS.fr)[i]}</Link>
        ))}
      </nav>
      <p className="site-footer-copy">© {new Date().getFullYear()} DEENTAG</p>
    </footer>
  );
}
