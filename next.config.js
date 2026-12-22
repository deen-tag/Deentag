/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Export statique uniquement pour Cloudflare ; Vercel ne change pas.
  ...(process.env.CF_BUILD ? { output: 'export' } : {}),
};

module.exports = nextConfig;
