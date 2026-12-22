// N'est appelé que si aucun fichier statique ne correspond à l'adresse.
import { LOCALES, DEFAULT_LOCALE } from '../lib/i18n-config';

function preferredLocale(request) {
  const cookie = request.headers.get('cookie') || '';
  const saved = cookie.match(/(?:^|;\s*)deentag_locale=([a-z]{2})/)?.[1];
  if (saved && LOCALES.includes(saved)) return saved;

  const accepted = (request.headers.get('accept-language') || '')
    .split(',')
    .map((part) => part.split(';')[0].trim().slice(0, 2).toLowerCase());
  return accepted.find((lang) => LOCALES.includes(lang)) || DEFAULT_LOCALE;
}

const json = (body, status = 200) => Response.json(body, { status });

async function waitlist(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  if (data?.website) return json({ ok: true }); // champ piège anti-robots

  const email = String(data?.email || '').trim().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: 'invalid_email' }, 400);
  }
  if (!env.WAITLIST_WEBHOOK_URL) return json({ ok: false, error: 'not_configured' }, 501);

  try {
    const res = await fetch(env.WAITLIST_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email,
        model: data.model === 'f' ? 'F' : 'H',
        locale: String(data.locale || 'fr').slice(0, 5),
        date: new Date().toISOString(),
        source: 'shop',
      }),
    });
    if (!res.ok) throw new Error('webhook ' + res.status);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'upstream' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/waitlist') return waitlist(request, env);

    const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
    const isAsset = /^\/(css|js|images|Audio|api|_next)\//.test(pathname);
    if (!hasLocale && !isAsset) {
      url.pathname = `/${preferredLocale(request)}${pathname === '/' ? '' : pathname}`;
      return Response.redirect(url.toString(), 307);
    }

    const page = await env.ASSETS.fetch(new URL('/404', url));
    return new Response(page.body, { status: 404, headers: page.headers });
  },
};
