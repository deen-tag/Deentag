import SetBodyMeta from './SetBodyMeta';
import Topbar from './Topbar';
import Footer from './Footer';
import { LEGAL_PAGES } from '../lib/legal';

const NOTE = {
  en: 'This page is only available in French.', es: 'Esta página solo está disponible en francés.',
  de: 'Diese Seite ist nur auf Französisch verfügbar.', it: 'Questa pagina è disponibile solo in francese.',
  nl: 'Deze pagina is alleen in het Frans beschikbaar.', pt: 'Esta página só está disponível em francês.',
  tr: 'Bu sayfa yalnızca Fransızca olarak sunulmaktadır.',
};

export default function LegalPage({ locale, slug }) {
  const page = LEGAL_PAGES[slug];
  return (
    <>
      <SetBodyMeta page="legal" extraClass="legal-page" />
      <Topbar locale={locale} />
      <main className="legal-wrap">
        {NOTE[locale] && <p className="legal-note">{NOTE[locale]}</p>}
        <div lang="fr">
          <h1>{page.title}</h1>
          {/* Les [champs à compléter] sont surlignés automatiquement */}
          <div dangerouslySetInnerHTML={{ __html: page.html.replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>') }} />
        </div>
      </main>
      <Footer locale={locale} />
    </>
  );
}
