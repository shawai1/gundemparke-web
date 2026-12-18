import type { APIRoute } from 'astro';

// Yeni sayfa eklendikçe buraya yazılır (bölge, hizmet, rehber sayfaları).
import { SERVICE_PAGES } from '../data/services';
import { ARTICLES } from '../data/rehber';

// Sonda "/" var: sayfalar o adresle açılıyor ve canonical da öyle (yoksa her adres 307 ile yönlenir).
const PAGES = ['/', ...SERVICE_PAGES.map((p) => `/${p.slug}/`), '/teklif/', '/parke-fiyat-hesaplama/', '/rehber/', ...ARTICLES.map((a) => `/rehber/${a.slug}/`)];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://gundemparke.com');
  const urls = PAGES.map((p) => `  <url><loc>${new URL(p, base).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
