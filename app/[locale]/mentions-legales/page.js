import LegalPage from '../../../components/LegalPage';
import { LOCALES } from '../../../lib/i18n-config';
import { LEGAL_PAGES } from '../../../lib/legal';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// noindex tant que les champs ne sont pas tous remplis
export const metadata = { title: LEGAL_PAGES['mentions-legales'].title + ' · DeenTag', robots: { index: false } };

export default function Page({ params }) {
  return <LegalPage locale={params.locale} slug="mentions-legales" />;
}
