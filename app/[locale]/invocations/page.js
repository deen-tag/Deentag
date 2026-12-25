import Script from 'next/script';
import SetBodyMeta from '../../../components/SetBodyMeta';
import { getMessages } from '../../../lib/get-messages';
import { getPageHtml } from '../../../lib/get-page-html';
import { LOCALES } from '../../../lib/i18n-config';
import Topbar from '../../../components/Topbar';
import Footer from '../../../components/Footer';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const t = await getMessages(params.locale);
  return { title: t.pages.invocations.title, description: t.pages.invocations.description };
}

export default async function InvocationsPage({ params }) {
  const { locale } = params;
  const html = getPageHtml('invocations', locale);

  return (
    <>
      <SetBodyMeta page="invocations"  />
      <Topbar locale={locale} />
      <div className="app-splash" id="wheelSplash">
        <div className="app-splash-logo"></div>
        <div className="app-splash-brand">DEENTAG</div>
      </div>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <Footer locale={locale} />
      <Script src="/js/duas.js" strategy="afterInteractive" />
      <Script src="/js/app.js" strategy="afterInteractive" />
      <Script src="/js/radial.js" strategy="afterInteractive" />
      <Script src="/js/nav.js" strategy="afterInteractive" />
      <Script src="/js/profiles.js" strategy="afterInteractive" />
      <Script src="/js/prayer-times.js" strategy="afterInteractive" />
      <Script src="/js/wheel.js" strategy="afterInteractive" />
    </>
  );
}
