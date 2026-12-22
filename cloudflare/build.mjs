// Build pour Cloudflare. Ce script modifie des fichiers : il est réservé
// à la copie temporaire créée par Cloudflare à chaque déploiement.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

if (!process.env.WORKERS_CI) {
  console.error('Ce script ne doit tourner que sur Cloudflare.');
  process.exit(1);
}

// Non compatibles avec l'export statique : remplacés par cloudflare/worker.js
fs.rmSync('middleware.js', { force: true });
fs.rmSync('app/api', { recursive: true, force: true });

// Nouvelle adresse du site
function replaceDomain(target) {
  if (fs.statSync(target).isDirectory()) {
    for (const name of fs.readdirSync(target)) replaceDomain(path.join(target, name));
    return;
  }
  if (!/\.(js|json|html)$/.test(target)) return;
  const text = fs.readFileSync(target, 'utf-8');
  if (text.includes('deentag.vercel.app')) {
    fs.writeFileSync(target, text.replaceAll('deentag.vercel.app', 'deentag.com'));
  }
}
['app', 'components', 'content', 'lib', 'messages', 'public/js'].forEach(replaceDomain);

execSync('npx next build', { stdio: 'inherit', env: { ...process.env, CF_BUILD: '1' } });
