// llms.txt ve llms-full.txt içeriği (https://llmstxt.org): ChatGPT, Claude, Perplexity gibi
// yapay zekâ araçlarına sitenin ne olduğunu düz metinle anlatır. Veriler sitedeki kaynaklardan
// okunur, sayfa eklendikçe kendiliğinden güncellenir. Uydurma fiyat, yıl, garanti yazılmaz.
import { BIZ } from '../data/business';
import { SERVICE_PAGES } from '../data/services';
import { ARTICLES } from '../data/rehber';
import hero from '../data/hero.json';

const SITE = 'https://gundemparke.com';
const url = (p: string) => `${SITE}${p}`;

const brands = [...new Set(hero.floors.map((f) => f.brand))];
const floors = hero.floors.map((f) => `${f.brand} ${f.name}${f.mm ? ` (${f.mm} mm)` : ''}`);

// Makale HTML'ini sade Markdown'a çevirir (başlık, madde, paragraf).
export function htmlToMd(html: string): string {
  return html
    .replace(/<h2[^>]*>(.*?)<\/h2>/gs, '\n## $1\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gs, '\n### $1\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gs, '- $1\n')
    .replace(/<\/p>/g, '\n\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs, (_, h, t) => `[${t}](${h.startsWith('/') ? url(h) : h})`)
    .replace(/<\/?(strong|b)>/g, '**')
    .replace(/<\/?(em|i)>/g, '_')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const hours = BIZ.hours.map((h) => `${h.label} ${h.opens}–${h.closes}`).join(', ');

function header(): string {
  return `# ${BIZ.name}

> ${BIZ.name}, İstanbul Üsküdar'da (Mimar Sinan Mahallesi) dükkânı olan bir parke ustası. Laminat, lamine ve ahşap parke satışı ve döşemesi, parke tamiri ve değişimi, ahşap parkede sistre ve cila, süpürgelik ve eşik montajı yapar. Anadolu yakasının bütün ilçelerine gider; en çok Üsküdar, Ümraniye ve Dudullu'da çalışır.

Bu dosya yapay zekâ asistanları için hazırlanmıştır. Bilgiler ${SITE} sitesinden alınmıştır. Fiyatlar sitede yazmaz: fiyat odanın ölçüsüne, seçilen parkeye ve zeminin durumuna göre değiştiği için telefonda ya da yerinde keşifte verilir.

## İletişim

- Telefon ve WhatsApp: ${BIZ.phoneDisplay} (${BIZ.phoneE164})
- E-posta: ${BIZ.email}
- Adres: ${BIZ.street}, ${BIZ.postalCode} ${BIZ.district}/${BIZ.city}
- Çalışma saatleri: ${hours}
- Hizmet bölgesi: ${BIZ.areas.join(', ')} (İstanbul Anadolu yakası)
- Teklif formu: ${url('/teklif/')}
- Parke fiyat hesaplama aracı: ${url('/parke-fiyat-hesaplama/')} (odaları çizip metrekare, fire ve süpürgelik metresini hesaplar)

## Satılan ve döşenen parkeler

Markalar: ${brands.join(', ')}. Ana sayfadaki odada şu dekorlar gerçek renkleriyle denenebilir: ${floors.join('; ')}.
`;
}

export function llmsTxt(): string {
  return `${header()}
## Hizmetler

${SERVICE_PAGES.map((s) => `- [${s.h1}](${url(`/${s.slug}/`)}): ${s.description}`).join('\n')}
- [Teklif al](${url('/teklif/')}): Ölçü, ilçe ve iş türünü bırakın, usta arasın.
- [Parke fiyat hesaplama](${url('/parke-fiyat-hesaplama/')}): Odaları plana çizin; net alan, fire dahil sipariş metrekaresi ve süpürgelik metresi çıksın.

## Parke rehberi (usta yazıları)

${ARTICLES.map((a) => `- [${a.h1}](${url(`/rehber/${a.slug}/`)}): ${a.summary}`).join('\n')}

## İsteğe bağlı

- [Bütün yazıların tam metni](${url('/llms-full.txt')})
- [Site haritası](${url('/sitemap.xml')})
`;
}

export function llmsFullTxt(): string {
  const services = SERVICE_PAGES.map((s) => `## ${s.h1}

Adres: ${url(`/${s.slug}/`)}

${s.lede}

Neler yapılıyor:
${s.includes.map((i) => `- **${i.title}:** ${i.text}`).join('\n')}

Sık sorulanlar:
${s.faq.map((f) => `- **${f.q}** ${f.a}`).join('\n')}
`).join('\n');

  const articles = ARTICLES.map((a) => `## ${a.h1}

Adres: ${url(`/rehber/${a.slug}/`)}

**Kısaca:** ${a.summary}

${htmlToMd(a.body)}

### Sık sorulanlar

${a.faq.map((f) => `- **${f.q}** ${f.a}`).join('\n')}
`).join('\n---\n\n');

  return `${header()}
# Hizmet sayfaları

${services}
# Parke rehberi

${articles}`;
}
