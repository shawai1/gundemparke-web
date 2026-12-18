// Hizmet sayfaları (/laminat-parke-doseme, /parke-tamiri, /sistre-cila).
// Google Ads site bağlantıları da bu sayfalara gider. Fiyat, marka, deneyim yılı, garanti süresi
// gibi babadan teyit gelmemiş bilgiler buraya yazılmaz.

export interface ServicePage {
  slug: string;
  service: string; // BIZ.services içindeki kart başlığı (ana sayfa kartı bu sayfaya bağlanır)
  isType: string; // formda seçili gelecek iş türü
  title: string; // <title>
  description: string; // meta description
  kicker: string;
  h1: string;
  lede: string;
  includes: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  waText: string;
}

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: 'laminat-parke-doseme',
    service: 'Laminat ve lamine parke döşeme',
    isType: 'Yeni parke döşeme',
    title: 'Laminat Parke Döşeme | Üsküdar ve Anadolu Yakası – GÜNDEM PARKE',
    description:
      'Laminat ve lamine parke döşeme: yerinde ölçü, şilte, eşik ve süpürgelikle anahtar teslim montaj. Üsküdar, Ümraniye, Dudullu ve tüm Anadolu yakası. 0535 453 54 65',
    kicker: 'Laminat ve lamine parke',
    h1: 'Laminat parke döşeme',
    lede:
      'Üsküdar’daki mağazamızdan Anadolu yakasının her semtine laminat ve lamine parke döşüyoruz. Ölçüyü yerinde alıyor, zemine ve kullanıma uygun parkeyi sizinle birlikte seçiyoruz.',
    includes: [
      { title: 'Yerinde keşif ve ölçü', text: 'Odaları ölçüyor, zeminin düzgünlüğüne ve neminin durumuna bakıyoruz.' },
      { title: 'Parke seçimi', text: 'Mağazada ya da numuneyle renk, desen ve dayanıklılık sınıfını birlikte belirliyoruz.' },
      { title: 'Eski zeminin sökülmesi', text: 'Gerekirse eski parke, halı veya laminatı söküp zemini hazırlıyoruz.' },
      { title: 'Şilte ve montaj', text: 'Uygun şilteyi serip parkeyi kapı ve duvar boşluklarını bırakarak döşüyoruz.' },
      { title: 'Süpürgelik ve eşik', text: 'Parkeyle uyumlu süpürgelik, eşik ve geçiş profillerini takıyoruz.' },
    ],
    faq: [
      { q: 'Fiyat ne kadar tutar?', a: 'Fiyat metrekareye, seçilen parkeye ve zeminin durumuna göre değişir. Yerinde keşiften sonra malzeme ve işçilik dahil net teklif veriyoruz.' },
      { q: 'Eski parkenin üstüne döşenir mi?', a: 'Zemine göre değişir. Eski zemin sağlam ve düzse bazen mümkün olur; keşifte bakıp sökmek gerekip gerekmediğini söylüyoruz.' },
      { q: 'Hangi semtlere geliyorsunuz?', a: 'Üsküdar merkezliyiz; Ümraniye, Dudullu başta olmak üzere Anadolu yakasının bütün ilçelerine geliyoruz.' },
    ],
    waText: 'Merhaba, laminat parke döşeme için bilgi almak istiyorum.',
  },
  {
    slug: 'parke-tamiri',
    service: 'Parke tamiri ve yenileme',
    isType: 'Parke tamiri',
    title: 'Parke Tamiri ve Değişimi | Üsküdar Parkeci – GÜNDEM PARKE',
    description:
      'Kabaran, çizilen, gıcırdayan ya da su almış parkede tamir, kısmi değişim ve komple parke değişimi. Üsküdar merkezli, Anadolu yakasının her semtine. 0535 453 54 65',
    kicker: 'Tamir ve değişim',
    h1: 'Parke tamiri ve parke değişimi',
    lede:
      'Su alıp kabaran, çizilen, açılan ya da gıcırdayan parkeleri yerinde görüp onarıyoruz. Hasar büyükse bölgesel değişim ya da komple yenileme öneriyoruz.',
    includes: [
      { title: 'Kabaran parke', text: 'Su almış ve kabarmış parçaları söküp yenisiyle değiştiriyoruz.' },
      { title: 'Açılan ve gıcırdayan parke', text: 'Birleşim yerleri açılan ya da ses yapan parkeyi yeniden oturtuyoruz.' },
      { title: 'Kısmi değişim', text: 'Sadece hasarlı bölümü, mümkün olan en yakın renk ve desenle yeniliyoruz.' },
      { title: 'Komple değişim', text: 'Eski parkeyi söküp zemini hazırlıyor, yeni parkeyi döşüyoruz.' },
    ],
    faq: [
      { q: 'Sadece birkaç parça değişir mi?', a: 'Çoğu zaman evet. Aynı ya da yakın model bulunabiliyorsa yalnız hasarlı bölümü değiştiriyoruz; keşifte birlikte karar veriyoruz.' },
      { q: 'Tamir mi, komple değişim mi daha mantıklı?', a: 'Hasarın büyüklüğüne ve parkenin yaşına bakıyoruz. Tamir yetecekse değişim önermiyoruz.' },
      { q: 'Fotoğraf göndersem fikir verir misiniz?', a: 'Evet. WhatsApp’tan fotoğraf gönderin, ön bilgi verelim; kesin teklif için yerinde bakıyoruz.' },
    ],
    waText: 'Merhaba, parke tamiri için bilgi almak istiyorum.',
  },
  {
    slug: 'sistre-cila',
    service: 'Ahşap parke sistre ve cila',
    isType: 'Sistre / cila',
    title: 'Ahşap Parke Sistre ve Cila | Üsküdar – GÜNDEM PARKE',
    description:
      'Eskiyen masif ve ahşap parkelerde sistre (zımpara), cila ve vernik yenileme. Üsküdar, Kadıköy, Ümraniye ve tüm Anadolu yakasında yerinde keşif. 0535 453 54 65',
    kicker: 'Masif ve ahşap parke',
    h1: 'Ahşap parke sistre ve cila',
    lede:
      'Matlaşan, çizilen ya da rengi bozulan masif ve ahşap parkeleri sistreyle zımparalayıp yeniden cilalıyoruz. Parkeyi sökmeden zemini yenilemenin yolu budur.',
    includes: [
      { title: 'Keşif', text: 'Parkenin kalınlığına ve durumuna bakıp sistreye uygun olup olmadığını söylüyoruz.' },
      { title: 'Sistre (zımpara)', text: 'Eski cila ve yüzeydeki çizikleri makineyle alıyoruz.' },
      { title: 'Dolgu', text: 'Derz ve küçük boşlukları dolduruyoruz.' },
      { title: 'Cila veya vernik', text: 'İstediğiniz parlaklıkta cila ya da vernik katlarını uyguluyoruz.' },
    ],
    faq: [
      { q: 'Laminat parkeye sistre yapılır mı?', a: 'Hayır. Sistre masif ve ahşap parkelere yapılır; laminat zımparalanamaz. Laminatta tamir ya da değişim gerekir.' },
      { q: 'Fiyat ne kadar tutar?', a: 'Metrekareye ve parkenin durumuna göre değişir. Keşiften sonra net teklif veriyoruz.' },
      { q: 'Hangi semtlere geliyorsunuz?', a: 'Üsküdar merkezliyiz; Anadolu yakasının bütün ilçelerine geliyoruz.' },
    ],
    waText: 'Merhaba, ahşap parke sistre ve cila için bilgi almak istiyorum.',
  },
];
