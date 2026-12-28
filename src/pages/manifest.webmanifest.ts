import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return new Response(
    JSON.stringify({
      name: 'Türkçe – Türkisch lernen',
      short_name: 'Türkçe',
      description: 'Persönliche Türkisch-App A1–B1 (Deutsch / Arabisch)',
      start_url: base,
      scope: base,
      display: 'standalone',
      background_color: '#f8f3ea',
      theme_color: '#0b6b66',
      lang: 'de',
      icons: [
        { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png' },
        { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png' },
        { src: `${base}icon-maskable.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: `${base}icon.svg`, sizes: 'any', type: 'image/svg+xml' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
};
