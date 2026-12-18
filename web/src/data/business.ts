// İşletme bilgileri tek yerde: site, şema (JSON-LD) ve iletişim bölümleri buradan okur.
// Kaynak: Google İşletme Profili "GÜNDEM PARKE" (Aralık 2026).
// TODO(baba): WhatsApp numarası bu mu? Eski 0216 553 76 67 hattı kullanılıyor mu?

export const BIZ = {
  name: 'GÜNDEM PARKE',
  phoneDisplay: '0535 453 54 65',
  phoneE164: '+905354535465',
  whatsapp: '905354535465',
  email: 'iletisim@gundemparke.com',
  street: 'Mimar Sinan Mah., Katibim Azizbey Sok. No: 47 E',
  postalCode: '34075',
  district: 'Üsküdar',
  city: 'İstanbul',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('GÜNDEM PARKE, Katibim Azizbey Sok. No 47 E, 34075 Üsküdar/İstanbul'),
  hours: [
    { label: 'Pazartesi – Cumartesi', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:30', closes: '20:30' },
    { label: 'Pazar', days: ['Sunday'], opens: '10:30', closes: '18:30' },
  ],
  // Öncelikli bölgeler: en çok iş alınan yerler (Dudullu, Ümraniye ilçesine bağlı).
  focusAreas: ['Üsküdar', 'Ümraniye', 'Dudullu'],
  // Anadolu yakasının 14 ilçesinin tamamına gidiliyor.
  areas: ['Üsküdar', 'Ümraniye', 'Ataşehir', 'Kadıköy', 'Çekmeköy', 'Sancaktepe', 'Maltepe', 'Kartal', 'Pendik', 'Tuzla', 'Sultanbeyli', 'Beykoz', 'Şile', 'Adalar'],
  services: [
    { title: 'Laminat ve lamine parke döşeme', text: 'Ölçü, şilte, eşik profili ve süpürgelikle birlikte anahtar teslim montaj.' },
    { title: 'Ahşap parke sistre ve cila', text: 'Eskiyen masif ve ahşap parkelerde zımpara (sistre), cila ve vernik yenileme.' },
    { title: 'Parke tamiri ve yenileme', text: 'Kabaran, çizilen ya da gıcırdayan parkede sökme, değiştirme ve onarım.' },
    { title: 'Süpürgelik ve eşik montajı', text: 'Parkeyle uyumlu süpürgelik, eşik ve geçiş profili uygulamaları.' },
  ],
} as const;

export const telHref = `tel:${BIZ.phoneE164}`;
export const waHref = (text = 'Merhaba, parke için bilgi almak istiyorum.') =>
  `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(text)}`;

export function localBusinessSchema(siteUrl?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: BIZ.name,
    ...(siteUrl ? { url: siteUrl, '@id': `${siteUrl}#isletme` } : {}),
    telephone: BIZ.phoneE164,
    email: BIZ.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BIZ.street,
      postalCode: BIZ.postalCode,
      addressLocality: BIZ.district,
      addressRegion: BIZ.city,
      addressCountry: 'TR',
    },
    openingHoursSpecification: BIZ.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [
      ...BIZ.areas.map((a) => ({ '@type': 'AdministrativeArea', name: `${a}, İstanbul` })),
      { '@type': 'Place', name: 'Dudullu, Ümraniye, İstanbul' },
    ],
    hasMap: BIZ.mapsUrl,
  };
}
