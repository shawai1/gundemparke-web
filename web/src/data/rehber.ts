// Rehber (blog) yazıları. Konular, müşterilerin Google'a ve yapay zekâ sohbetlerine en çok sorduğu sorulardan seçildi.
// Kural: fiyat, deneyim yılı, garanti süresi gibi babadan teyit gelmemiş bilgi yazılmaz; üreticiye göre değişen
// teknik değerler "kutudaki montaj talimatı" diye yönlendirilir. Görseller public/rehber/<slug>.webp.

export interface Article {
  slug: string;
  title: string; // <title>
  description: string; // meta description
  h1: string;
  kicker: string;
  date: string; // ISO
  minutes: number;
  image: string;
  imageAlt: string;
  summary: string; // yazının başındaki kısa cevap (AI ve öne çıkan snippet için)
  body: string; // HTML; h2 ile bölümlenir
  faq: { q: string; a: string }[];
  service?: string; // ilgili hizmet sayfası slug
  related: string[]; // diğer yazılar
}

const D = '2026-12-17';
const calc = `<a href="/parke-fiyat-hesaplama">parke hesaplama sayfasında</a>`;

export const ARTICLES: Article[] = [
  {
    slug: 'parke-fiyati-nasil-hesaplanir',
    title: 'Parke Fiyatı Nasıl Hesaplanır? m², Fire, Süpürgelik ve İşçilik | GÜNDEM PARKE',
    description:
      'Laminat parke fiyatı yalnızca metrekare fiyatı değildir. Fire payı, şilte, süpürgelik, sökme ve tesviye kalemleriyle gerçek maliyeti nasıl hesaplayacağınızı ustasından okuyun.',
    h1: 'Parke fiyatı nasıl hesaplanır? Metrekareden fazlası var',
    kicker: 'Fiyat ve ölçü',
    date: D,
    minutes: 6,
    image: '/rehber/parke-fiyati-nasil-hesaplanir.webp',
    imageAlt: 'Parke fiyatı hesaplamak için şap zeminli boş odada şeritmetreyle ölçü alınırken, yanda kroki ve laminat parke kutuları',
    summary:
      'Parke fiyatı; odaların net metrekaresi, buna eklenen fire payı (düz döşemede yaklaşık yüzde 5–8, balıksırtında daha fazla), şilte, süpürgelik metresi, eşik profilleri ve varsa eski zeminin sökülmesiyle hesaplanır. Sadece "metrekaresi kaç lira" diye karşılaştırırsanız iki teklif arasındaki farkı kaçırırsınız.',
    body: `
<h2>"Metrekaresi kaça?" sorusu neden yetmez</h2>
<p>Dükkâna gelen ya da telefon açan herkesin ilk sorusu aynı: "Usta, metrekaresi kaça?" Haklı bir soru, ama tek başına sizi yanıltır. Çünkü parke işinin faturası birkaç kalemden oluşur ve metrekare fiyatı bunlardan sadece biridir. İki teklifi yan yana koyduğunuzda biri ucuz görünüp diğeri pahalı görünüyorsa, çoğu zaman fark süpürgelikte, şiltede ya da sökme işçiliğinde saklıdır.</p>
<p>Biz teklif verirken kalemleri tek tek yazarız. Siz de başka yerden fiyat aldığınızda aynı kalemleri sorun, karşılaştırma ancak o zaman adil olur.</p>

<h2>1. Net alan: odaları ayrı ayrı ölçün</h2>
<p>Her odanın eni ile boyunu çarpın, sonra hepsini toplayın. Girintili çıkıntılı odalarda odayı dikdörtgen parçalara bölün; L şeklindeki bir salon iki dikdörtgendir. Banyo, balkon ve mutfağın seramik kalacak kısmını hesaba katmayın.</p>
<p>Tapudaki ya da ilandaki metrekareyi kullanmayın. O rakam duvarları, banyoyu, balkonu da içine alır; parkenin gireceği net alan genelde ondan belirgin şekilde azdır. Kendi ölçünüzü almak istemezseniz ${calc} odaları çizip ölçüleri yazabilirsiniz, alanı sizin yerinize toplar.</p>

<h2>2. Fire payı: kesilen parça boşa gider</h2>
<p>Parke duvara gelince kesilir. Kesilen parçanın bir kısmı bir sonraki sıraya başlangıç olur, bir kısmı da çöpe gider. Buna fire diyoruz. Düz döşemede net alanın üstüne genelde yüzde 5 ile 8 arası eklenir. Oda ne kadar girintili, kapı ne kadar çoksa fire o kadar artar. Balıksırtı ve çapraz döşemede kesim çok daha fazla olduğu için bu oran yüzde 10–15'e çıkabilir.</p>
<p>Bir de paket meselesi var: parke metreyle değil paketle satılır. Hesap 41,3 m² çıktıysa ve bir paket 2,2 m² ise 19 paket alırsınız, yani aslında 41,8 m² parke gelir. Fazla kalan bir iki paketi atmayın, ileride bir tahta değiştirmek gerekirse aynı seriyi bulmak zor olabilir.</p>

<h2>3. Şilte ve nem bariyeri</h2>
<p>Laminat parke zemine yapıştırılmaz, şiltenin üstünde "yüzer". Şilte hem küçük pürüzleri alır hem de ayak sesini azaltır. Betona, şapa ya da seramiğin üstüne döşenecekse altına nem bariyeri (PE folyo) da serilir. Bazı şiltelerde nem bariyeri hazır gelir. Teklifte şiltenin cinsi ve kalınlığı yazmıyorsa sorun; ucuz ve ince şilte ilk yıl belli olmaz ama sonra ses yapar.</p>

<h2>4. Süpürgelik: metresi ayrı hesaplanır</h2>
<p>Süpürgelik, odaların çevresi boyunca gider; kapı boşlukları düşülür. 4×5 metrelik bir odada çevre 18 metre eder, bir kapı düşünce yaklaşık 17 metre süpürgelik gerekir. Lake beyaz süpürgelik ile parke renginde süpürgeliğin fiyatı da, montajı da farklıdır. Yüksek lake süpürgelik daha şık durur ama metresi daha pahalıdır. Ayrıntısını <a href="/rehber/supurgelik-secimi">süpürgelik yazımızda</a> anlattık.</p>

<h2>5. Eski zemini sökmek, zemini düzeltmek</h2>
<p>Eski laminatı, halıfleksi ya da kabarmış parkeyi sökmek ayrı bir işçiliktir; çıkan molozun taşınması da öyle. Zemin çok bozuksa tesviye (düzeltme) gerekir. Bunlar keşif yapılmadan net söylenemez, çünkü bir evde hiç gerekmezken öbüründe işin yarısı bu olur. Eski zeminin üstüne döşenip döşenmeyeceğini <a href="/rehber/eski-parke-uzerine-laminat-dosenir-mi">bu yazıda</a> anlattık.</p>

<h2>6. Eşik, geçiş profili ve kapılar</h2>
<p>Odadan odaya geçişte, parkenin seramikle buluştuğu yerde eşik ya da geçiş profili kullanılır. Kapılar yeni zeminle sürtüyorsa alttan kesilmesi gerekir. Küçük kalemler gibi görünür ama 3+1 bir dairede toplanınca hesaba girer.</p>

<h2>Kendi hesabınızı yapın</h2>
<p>Kâğıt kalemle hesap şöyle: odaların net alanlarını toplayın, düz döşeme için yüzde 7 ekleyin, paket metrekaresine bölüp yukarı yuvarlayın. Süpürgelik için oda çevrelerini toplayıp her kapı için yaklaşık 90 santim düşün. Uğraşmak istemezseniz ${calc} odaları sürükleyip ölçüleri yazın; alanı, fireyi ve süpürgelik metresini sizin için çıkarır, ustamız da arayıp fiyatı söyler.</p>
<p>Son olarak: telefonda verilen fiyat bir tahmindir. Net fiyat, zemini gördükten sonra verilir. Biz keşfe gelip ölçüyü yerinde alıyoruz; çünkü sökme, tesviye ve kapı kesimi gibi kalemler ancak yerinde belli olur.</p>
`,
    faq: [
      { q: 'Parke için kaç m² almalıyım?', a: 'Odaların net alanını toplayıp düz döşeme için yaklaşık yüzde 5–8, balıksırtı için yüzde 10–15 fire ekleyin; sonra paket metrekaresine bölüp yukarı yuvarlayın.' },
      { q: 'Süpürgelik metresi nasıl hesaplanır?', a: 'Her odanın çevresini (2 × (en + boy)) toplayın, her kapı için yaklaşık 0,9 metre düşün.' },
      { q: 'Telefonda net fiyat alabilir miyim?', a: 'Tahmini fiyat verilebilir; net fiyat, zeminin durumu ve sökme ihtiyacı görüldükten sonra keşifte verilir.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['8mm-10mm-12mm-parke-farki', 'supurgelik-secimi', 'parke-dosetmeden-once'],
  },
  {
    slug: 'laminat-mi-lamine-mi',
    title: 'Laminat Parke mi, Lamine Parke mi? Farkı ve Hangisi Size Uygun | GÜNDEM PARKE',
    description:
      'Laminat ve lamine parke aynı şey mi? Piyasadaki isim karmaşasını, ahşap parke ve laminatın gerçek farklarını, hangi evde hangisinin daha mantıklı olduğunu ustasından öğrenin.',
    h1: 'Laminat parke mi, lamine parke mi?',
    kicker: 'Parke türleri',
    date: D,
    minutes: 5,
    image: '/rehber/laminat-mi-lamine-mi.webp',
    imageAlt: 'Laminat parke ile lamine (ahşap kaplamalı) parkenin kesitleri masada yan yana',
    summary:
      'Piyasada "laminat" ve "lamine" çoğu zaman aynı ürün için, yani sıkıştırılmış lif levha (HDF) üstüne ahşap desenli dekor kâğıdı ve koruyucu katman basılmış parke için kullanılır. Bazı satıcılar ise "lamine" derken üstü gerçek ahşap kaplamalı çok katmanlı parkeyi kasteder. Satın almadan önce sorulacak tek soru şudur: yüzey gerçek ahşap mı, baskı mı?',
    body: `
<h2>İsim karmaşası nereden çıkıyor</h2>
<p>Bu soruyu neredeyse her hafta duyuyoruz. Müşteri internette bir yerde "lamine parke", başka yerde "laminat parke" görüyor, bir de "laminant" diye yazan var; üçünün farklı ürün olduğunu düşünüyor. Çoğu zaman değiller. Türkiye'de günlük dilde bu kelimeler birbirinin yerine kullanılıyor.</p>
<p>Teknik olarak laminat parke şudur: altta dengeleme katmanı, ortada yüksek yoğunluklu lif levha (HDF), üstünde ahşap deseni basılmış dekor kâğıdı ve en üstte aşınmaya dayanıklı şeffaf koruyucu katman. Yani gördüğünüz meşe deseni bir baskıdır, ama kaliteli ürünlerde öyle iyi basılır ki elle dokunduğunuzda damarları bile hissedersiniz.</p>

<h2>"Lamine" diyen herkes aynı şeyi kastetmiyor</h2>
<p>İşin karıştığı yer burası. Bazı satıcılar "lamine parke" derken üstü gerçek ahşap ince bir tabakayla kaplı, alt katmanları kontrplak ya da başka ahşap olan çok katmanlı parkeyi kastediyor. Bu ürün laminattan farklıdır; yüzeyi gerçek ahşaptır, fiyatı da ona göredir.</p>
<p>O yüzden isimle değil, yapıyla konuşun. Satıcıya şunu sorun: "Bunun yüzeyi gerçek ahşap mı, baskı mı?" Cevap baskıysa laminattır. Gerçek ahşapsa çok katmanlı (mühendislik) parke ya da masif parkedir.</p>

<h2>Laminat, masif ve çok katmanlı: kısaca fark</h2>
<ul>
<li><strong>Laminat:</strong> Çizilmeye ve güneşte solmaya karşı dayanıklı, bakımı kolay, fiyatı en ulaşılabilir olanı. Zımparalanıp yenilenmez; yıprandığında değiştirilir. Suyu sevmez, birleşim yerlerinden su alırsa kabarır.</li>
<li><strong>Masif ahşap parke:</strong> Baştan sona gerçek ağaç. Yıllar sonra zımparalanıp (sistre) yeniden cilalanabilir, ev yaşlandıkça güzelleşir. Fiyatı ve işçiliği daha yüksektir, döşendikten sonra sistre ve cila ister.</li>
<li><strong>Çok katmanlı (mühendislik) parke:</strong> Üstte gerçek ahşap, altta katmanlar. Masife göre daha az çalışır, yüzey kalınlığına göre bir iki kez zımparalanabilir.</li>
</ul>

<h2>Hangi evde hangisi mantıklı</h2>
<p>Kiracıysanız, çocuklu ve evcil hayvanlı bir evdeyseniz ya da bütçeyi dengede tutmak istiyorsanız laminat çok mantıklı bir seçim. Bugün AGT, Çamsan ve TerraClick gibi yerli üreticilerin 8, 10 ve 12 mm'lik serileri hem görüntü hem dayanım olarak iş görüyor. Hangi kalınlığın size uyduğunu <a href="/rehber/8mm-10mm-12mm-parke-farki">şu yazıda</a> anlattık.</p>
<p>Ev sizin, uzun yıllar oturacaksınız ve gerçek ahşabın sıcaklığını istiyorsanız masif parke düşünülebilir. Özellikle balıksırtı döşemede masif meşenin duruşu başkadır; <a href="/rehber/balik-sirti-parke">balıksırtı yazımıza</a> bakabilirsiniz.</p>

<h2>Etikette nelere bakmalı</h2>
<p>Laminat alacaksanız kutuda üç şeye bakın: kalınlık (mm), aşınma sınıfı (AC3, AC4, AC5) ve kullanım sınıfı (31, 32, 33). Bunlar ürünün ne kadar dayanacağını isimden çok daha iyi anlatır. Bir de kenar yapısına bakın: derzli mi derzsiz mi? Görüntüyü en çok değiştiren şey budur, <a href="/rehber/derzli-mi-derzsiz-mi">derz yazısında</a> farkını gösterdik.</p>
<p>Kararsız kalırsanız dükkâna gelin, numuneleri yan yana koyalım. Ana sayfadaki <a href="/">oda görselinde</a> de AGT, Çamsan ve TerraClick'in gerçek renklerini odaya döşeyip deneyebilirsiniz.</p>
`,
    faq: [
      { q: 'Laminat ve lamine parke aynı şey mi?', a: 'Günlük dilde çoğunlukla aynı ürün için kullanılır. Bazı satıcılar "lamine" derken üstü gerçek ahşap kaplamalı çok katmanlı parkeyi kasteder; yüzeyin gerçek ahşap mı baskı mı olduğunu sorun.' },
      { q: 'Laminat parke zımparalanır mı?', a: 'Hayır. Laminatın yüzeyi baskı ve koruyucu katmandır; zımpara bu katmanı yok eder. Yıprandığında değiştirilir.' },
      { q: 'Hangisi suya daha dayanıklı?', a: 'İkisi de suyu sevmez. Laminat birleşim yerlerinden su alınca kabarır; masif parke de uzun süre suyla temas ederse şişer ve çatlar.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['8mm-10mm-12mm-parke-farki', 'derzli-mi-derzsiz-mi', 'balik-sirti-parke'],
  },
  {
    slug: '8mm-10mm-12mm-parke-farki',
    title: '8 mm, 10 mm, 12 mm Laminat Parke Farkı: AC4, AC5 ve 32, 33 Ne Demek? | GÜNDEM PARKE',
    description:
      'Kalın parke daha mı dayanıklı? 8, 10 ve 12 mm laminat parke arasındaki gerçek fark, AC aşınma sınıfı ve 31-32-33 kullanım sınıfının anlamı, hangi odaya hangisi.',
    h1: '8 mm mi, 10 mm mi, 12 mm mi? Kalınlık ve AC sınıfı',
    kicker: 'Teknik bilgi',
    date: D,
    minutes: 6,
    image: '/rehber/8mm-10mm-12mm-parke-farki.webp',
    imageAlt: '8 mm, 10 mm ve 12 mm kalınlığında üç laminat parke üst üste, kilit profilleri görünüyor',
    summary:
      'Kalınlık parkenin ne kadar sağlam oturduğunu, ayak altında nasıl hissettirdiğini ve ses yapıp yapmadığını etkiler; çizilmeye karşı dayanımı ise kalınlık değil AC sınıfı belirler. Evde AC4 / 32 sınıf iyi bir denge noktasıdır. 8 mm çoğu ev için yeterlidir, 10 ve 12 mm daha dolgun, daha sessiz bir zemin verir.',
    body: `
<h2>Kalın parke daha mı dayanıklı?</h2>
<p>En çok yapılan yanlış bu. Müşteri "12 mm alayım, daha uzun gider" diyor. Uzun gidip gitmeyeceğini kalınlık değil, en üstteki koruyucu katmanın kalitesi belirler. Bunun ölçüsü de kutuda yazan AC sınıfıdır. AC4 bir 8 mm, AC3 bir 12 mm'den daha geç aşınır.</p>
<p>Peki kalınlık ne işe yarar? Üç şeye: tahtanın ne kadar rijit, yani eğilmeden durduğu; ayak altında nasıl hissettirdiği; ve sestir. Kalın parke küçük zemin pürüzlerini daha iyi tolere eder, üstünde yürürken o "tıkırtı" daha azdır, kilit sistemi de genelde daha güçlüdür.</p>

<h2>AC sınıfı: yüzey ne kadar aşınmaya dayanır</h2>
<p>AC, laminat parkenin yüzeyinin aşınmaya karşı test sonucudur ve Avrupa standardı EN 13329'a göre verilir. Kabaca şöyle düşünün:</p>
<ul>
<li><strong>AC3:</strong> Evin her odası için uygundur; yatak odası, çalışma odası gibi az trafikli yerlerde rahat eder.</li>
<li><strong>AC4:</strong> Yoğun kullanılan ev zemini ve hafif ticari alan. Salon, koridor, çocuklu ve hayvanlı evler için en çok önerdiğimiz sınıf.</li>
<li><strong>AC5:</strong> Ticari kullanım için. Ofis, mağaza gibi yerlerde ya da evde "hiç düşünmek istemiyorum" diyenler için.</li>
</ul>

<h2>31, 32, 33: kullanım sınıfı</h2>
<p>Kutuda AC'nin yanında bir de iki haneli bir sayı ve küçük resimler görürsünüz: 31, 32, 33. Bu, ürünün hangi yoğunlukta kullanıma uygun olduğunu gösteren kullanım sınıfıdır. Pratikte AC3 genelde 31, AC4 32, AC5 33 ile birlikte gelir. Kutuda bu ikisinin birbirine uyup uymadığına bakın.</p>

<h2>Hangi kalınlık hangi eve</h2>
<p><strong>8 mm:</strong> Düzgün bir şap ya da seramik üstünde çoğu ev için yeterli. Kapı altında az yer kaplar, fiyatı daha dengelidir. AGT'nin Natura Select ve Natura Line serileri, Çamsan'ın Klasik ve Modern Long serileri, TerraClick 8 mm'dir.</p>
<p><strong>10 mm:</strong> Daha dolgun, daha sessiz. Zemin biraz dalgalıysa tolerans sağlar. Çamsan Platinum ve AGT Concept Neo 10 mm'dir.</p>
<p><strong>12 mm:</strong> En sağlam his. Geniş salonlarda, uzun düz döşemelerde fark edilir. AGT Effect Premium 12 mm ve AC5 sınıfındadır.</p>
<p>Kalınlık arttıkça zemin yükselir, kapıların alttan kesilmesi gerekebilir. Eski bir zeminin üstüne döşenecekse bunu baştan hesaplamak lazım; <a href="/rehber/eski-parke-uzerine-laminat-dosenir-mi">bu yazıya</a> bakın.</p>

<h2>Bakım ve temizlik: kalınlıktan bağımsız</h2>
<p>Hangi kalınlığı alırsanız alın, laminatın düşmanı sudur. Kova kova suyla silmeyin, buharlı mop kullanmayın. İyice sıkılmış nemli bir bezle silmek yeter. Sandalye ve masa ayaklarına keçe yapıştırın; çiziklerin çoğu oradan gelir.</p>
<p>Seçim yaparken ana sayfadaki <a href="/">oda görselinden</a> serileri deneyebilir, her parkenin kalınlık, derz ve AC bilgisini yanında görebilirsiniz.</p>
`,
    faq: [
      { q: '8 mm laminat parke yeterli mi?', a: 'Zemini düzgün bir evde çoğu oda için yeterlidir. Dayanımı kalınlık değil AC sınıfı belirler; evde AC4 / 32 sınıf iyi bir tercihtir.' },
      { q: 'AC4 ile AC5 arasındaki fark nedir?', a: 'AC4 yoğun ev kullanımı ve hafif ticari alan için, AC5 ticari kullanım içindir. Evde AC4 çoğu zaman yeterlidir.' },
      { q: '12 mm parke daha mı sessiz?', a: 'Genelde evet. Kalın tahta daha rijittir, ayak sesini ve tıkırtıyı azaltır. Şiltenin kalitesi de sesi en az kalınlık kadar etkiler.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['laminat-mi-lamine-mi', 'derzli-mi-derzsiz-mi', 'parke-fiyati-nasil-hesaplanir'],
  },
  {
    slug: 'derzli-mi-derzsiz-mi',
    title: 'Derzli mi Derzsiz mi Parke? Farkı, Temizliği ve Hangi Odaya | GÜNDEM PARKE',
    description:
      'Derzli parke ile derzsiz parke arasındaki fark nedir? V derz kir tutar mı, hangisi odayı büyük gösterir, temizliği nasıl yapılır? Ustasından net cevaplar.',
    h1: 'Derzli mi derzsiz mi parke?',
    kicker: 'Görünüm',
    date: D,
    minutes: 5,
    image: '/rehber/derzli-mi-derzsiz-mi.webp',
    imageAlt: 'Salonda meşe desenli laminat parkenin derz ve birleşim yerlerinin yakın çekimi',
    summary:
      'Derzli parkede tahtaların kenarı pahlıdır; birleşim yerinde ince bir V kanal oluşur ve her tahta ayrı ayrı belli olur, görüntü gerçek ahşap tahtaya yaklaşır. Derzsiz parkede tahtalar düz birleşir, zemin tek parça gibi görünür. Derzli olan küçük seviye farklarını gizler; derzsiz olanın temizliği biraz daha kolaydır.',
    body: `
<h2>Derz dediğimiz şey ne</h2>
<p>Parke tahtasının kenarına bakın. Kenar dik kesilmişse iki tahta yan yana geldiğinde aradaki çizgi neredeyse görünmez; buna derzsiz diyoruz. Kenar hafifçe pahlanmışsa, yani köşesi eğik kesilmişse, iki tahta arasında ince bir V kanal oluşur; buna derzli diyoruz. Dört kenarı da pahlıysa 4V, sadece uzun kenarları pahlıysa 2V derz denir.</p>

<h2>Görüntüde ne değişir</h2>
<p>Derzli parkede her tahta ayrı ayrı okunur. Gerçek ahşap tahtalarla döşenmiş eski bir ev zemini gibi durur, oda daha "ahşap" görünür. Uzun tahtalı derzli seriler, örneğin Çamsan Modern Long ya da AGT Natura Line, odayı boyuna doğru uzatır.</p>
<p>Derzsiz parke ise daha sakin, daha düz bir yüzey verir. Desen tahtadan tahtaya akar, zemin tek parça gibi görünür. Küçük odalarda ve modern, sade dekorasyonda çok yakışır. AGT Natura Select, Çamsan Klasik ve TerraClick serileri derzsizdir.</p>
<p>İkisini kendi gözünüzle görmek isterseniz ana sayfadaki <a href="/">oda görselinde</a> AGT Liva (derzli) ile AGT Natura Meşe (derzsiz) arasında geçiş yapın; fark hemen belli olur.</p>

<h2>Derz kir tutar mı?</h2>
<p>Biraz tutar, ama korktuğunuz kadar değil. V kanalın içine toz girer; süpürge ve iyi sıkılmış nemli bezle silerseniz sorun olmaz. Asıl dikkat edilmesi gereken su: derzin içinde su beklerse birleşim yerine işler. Bu derzsiz parke için de geçerli, ama derzlide su kanalda daha kolay toplanır. Islak paspas yerine sıkılmış bez kullanın.</p>

<h2>Derzli parkenin bir avantajı daha var</h2>
<p>Zemin tam düz değilse iki tahta arasında milim milim seviye farkı oluşabilir. Derzsiz parkede bu fark ışıkta belli olur. Derzli parkede kanal bu farkı gizler. Eski binalarda, şapı mükemmel olmayan evlerde bu yüzden derzliyi daha rahat öneriyoruz.</p>

<h2>Hangi odaya hangisi</h2>
<ul>
<li><strong>Geniş salon, klasik ya da rustik dekorasyon:</strong> Derzli, uzun tahta.</li>
<li><strong>Küçük oda, sade ve modern:</strong> Derzsiz, açık renk.</li>
<li><strong>Zemini tam düz olmayan eski bina:</strong> Derzli.</li>
<li><strong>Temizliği en az uğraştıran:</strong> Derzsiz.</li>
</ul>
<p>Kalınlıkla derz birbirinden bağımsızdır; 8 mm derzli de var, 12 mm derzsiz de. Kalınlık için <a href="/rehber/8mm-10mm-12mm-parke-farki">bu yazıya</a>, parkenin hangi türde olduğu için <a href="/rehber/laminat-mi-lamine-mi">laminat-lamine yazısına</a> bakabilirsiniz.</p>
`,
    faq: [
      { q: 'Derzli parke ne demek?', a: 'Tahta kenarları pahlı kesilmiş, birleşim yerinde ince V kanal oluşan parkedir. Her tahta ayrı görünür.' },
      { q: 'Derzli parke kir tutar mı?', a: 'Kanalın içine biraz toz girer; süpürge ve iyi sıkılmış nemli bezle temizlenir. Islak paspas kullanılmamalı.' },
      { q: 'Küçük odada hangisi daha iyi?', a: 'Derzsiz ve açık renkli parke küçük odayı daha ferah gösterir.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['8mm-10mm-12mm-parke-farki', 'laminat-mi-lamine-mi', 'parke-su-aldi-kabardi'],
  },
  {
    slug: 'parke-su-aldi-kabardi',
    title: 'Parke Su Aldı, Kabardı: Ne Yapmalı? Kurur mu, Değişir mi? | GÜNDEM PARKE',
    description:
      'Laminat parkeye su döküldü, kabardı ya da kenarları kalktı mı? İlk saatlerde yapılması gerekenler, kabaran parkenin düzelip düzelmeyeceği ve tamir seçenekleri.',
    h1: 'Parke su aldı, kabardı: ne yapmalı?',
    kicker: 'Tamir',
    date: D,
    minutes: 5,
    image: '/rehber/parke-su-aldi-kabardi.webp',
    imageAlt: 'Mutfak dolabı önünde su alıp birleşim yerinden kabarmış laminat parke, yerde su birikintisi ve havlu',
    summary:
      'Önce suyun geldiği yeri kesin, sonra yüzeydeki suyu hemen alın ve odayı havalandırın. Laminat birleşim yerinden su aldıysa ve kenarlar kalktıysa tahta kurusa bile eski haline tam dönmez; kabaran tahtalar sökülüp yenisiyle değiştirilir. Hasar küçükse sadece o bölge değişir, bütün oda değişmez.',
    body: `
<h2>İlk yarım saat: suyu kesin, suyu alın</h2>
<p>Çamaşır makinesi taştı, kalorifer peteği akıttı, üst kattan su geldi. Hangisi olursa olsun önce kaynağı durdurun. Sonra yüzeydeki suyu hemen havlu ya da süngerle alın. Laminatın yüzeyi suya dayanır; zarar, su birleşim yerlerinden içeri işleyip ortadaki lif levhaya ulaşınca başlar. Ne kadar çabuk alırsanız o kadar az zarar görür.</p>
<p>Süpürgeliğin dibine de bakın. Su çoğu zaman duvar kenarından parkenin altına kaçar. Süpürgelik yaşsa bir kısmını sökmek, altı kurusun diye havalandırmak işe yarar.</p>

<h2>Kurutmak için ne yapmalı, ne yapmamalı</h2>
<p>Pencereleri açın, odayı havalandırın. Isıtıcıyı parkeye doğrultup üstünü kızdırmayın; yüzey hızlı kurur ama içi yaş kalır, tahta daha çok çarpılır. Saç kurutma makinesiyle uğraşmayın, buharlı mop hiç kullanmayın.</p>
<p>Parkenin altına çok su kaçtıysa, özellikle de altında nem bariyeri yoksa, birkaç tahtayı sökmeden alttaki şiltenin kuruması zordur. Islak şilte koku yapar ve küflenir. Bu durumda bir ustanın bakması iyi olur.</p>

<h2>Kabaran parke kendiliğinden düzelir mi?</h2>
<p>Dürüst cevap: genelde hayır. Laminatın içindeki lif levha suyu çekince şişer, kuruyunca bir miktar geri çeker ama eski ölçüsüne tam dönmez. Kenarlar kalkık kalır, birleşim yerleri açılır, üstünden geçtikçe kilit kırılır. Hafif nemlenmiş ve kabarmamış tahtalar ise kuruyunca çoğu zaman sorun çıkarmaz. Bunu birkaç gün bekleyip görmek lazım.</p>

<h2>Tamir: bütün oda değişmek zorunda değil</h2>
<p>Hasar bir köşeyle sınırlıysa sadece o bölgeyi sökeriz. Laminat kilitli sistemle birleştiği için duvardan başlayarak hasarlı sıraya kadar açılır, bozuk tahtalar yenisiyle değiştirilir, geri kapatılır. Bu yüzden döşerken fazla kalan bir iki paketi saklayın diyoruz; aynı seriyi yıllar sonra bulmak her zaman mümkün olmuyor. Bulunamazsa en yakın renk ve desen aranır.</p>
<p>Su bütün zemine yayıldıysa, şilte de ıslandıysa, komple değişim daha mantıklı olur. Bu kararı yerinde görmeden vermiyoruz.</p>

<h2>Sigorta için fotoğraf çekin</h2>
<p>Konut sigortanız ya da üst kat komşunun sigortası varsa, kurutmaya başlamadan önce hasarın fotoğrafını ve videosunu çekin. Su kaynağını, kabaran yerleri, süpürgelik dibini gösterin. Eksper geldiğinde işinize yarar.</p>

<h2>Bir daha olmasın diye</h2>
<p>Mutfakta lavabo önüne, banyo kapısına, çamaşır makinesinin yanına küçük bir halı ya da paspas koyun. Parkeyi kova suyla değil, iyice sıkılmış bezle silin. Kalorifer peteklerinin vanalarını kışa girmeden kontrol ettirin.</p>
<p>Kabaran, açılan ya da gıcırdayan parke için <a href="/parke-tamiri">parke tamiri sayfamıza</a> bakabilir, fotoğrafını WhatsApp'tan gönderebilirsiniz. Fotoğrafa bakıp kısmi değişimin yetip yetmeyeceğini söyleriz.</p>
`,
    faq: [
      { q: 'Su alan laminat parke kurur mu?', a: 'Hafif nemlenmiş ve kabarmamış tahtalar kuruyunca çoğu zaman sorun çıkarmaz. Kenarları kalkan tahtalar ise eski haline tam dönmez, değiştirilmesi gerekir.' },
      { q: 'Kabaran parkenin sadece bir kısmı değişir mi?', a: 'Evet. Hasar sınırlıysa duvardan hasarlı sıraya kadar açılır, bozuk tahtalar değiştirilir. Aynı seri bulunamazsa en yakın renk seçilir.' },
      { q: 'Islak parkeyi ısıtıcıyla kurutabilir miyim?', a: 'Önerilmez. Yüzey hızlı kurur ama içi yaş kalır ve tahta daha çok çarpılır. Odayı havalandırmak daha doğrudur.' },
    ],
    service: 'parke-tamiri',
    related: ['eski-parke-uzerine-laminat-dosenir-mi', 'derzli-mi-derzsiz-mi', 'parke-dosetmeden-once'],
  },
  {
    slug: 'eski-parke-uzerine-laminat-dosenir-mi',
    title: 'Eski Parkenin veya Seramiğin Üstüne Laminat Döşenir mi? Şilte Seçimi | GÜNDEM PARKE',
    description:
      'Eski laminatı sökmeden yenisini döşemek, seramik ya da ahşap parkenin üstüne laminat koymak mümkün mü? Hangi durumda sökülür, hangi şilte kullanılır, kapılar ne olur?',
    h1: 'Eski zeminin üstüne laminat döşenir mi?',
    kicker: 'Uygulama',
    date: D,
    minutes: 6,
    image: '/rehber/eski-parke-uzerine-laminat-dosenir-mi.webp',
    imageAlt: 'Eski seramik zemin üzerine serilen şilte ve ilk sıraları döşenmiş laminat parke',
    summary:
      'Seramik ve sağlam, düz ahşap parkenin üstüne laminat çoğu zaman döşenebilir; gevşek ya da kabarmış zemin ise önce sökülür. Eski laminatın üstüne yeni laminat koymayı önermiyoruz, çünkü iki yüzer katman üst üste esner ve ses yapar. Her durumda zemin düzlüğü, nem ve kapı yüksekliği kontrol edilir.',
    body: `
<h2>Kısa cevap: zemine bağlı</h2>
<p>Laminat parke yüzer döşenir; yani zemine çivilenmez, yapıştırılmaz. Şiltenin üstüne serilir, tahtalar birbirine kilitlenir. Bu yüzden altındaki zeminin sağlam, düz ve kuru olması yeterlidir; ne olduğu ikinci planda kalır. Keşifte baktığımız şeyler de bunlar.</p>

<h2>Seramiğin üstüne</h2>
<p>Seramik genelde iyi bir alt zemindir: düz, sağlam, kuru. Sağlam yapışmış, kırığı ve kalkığı olmayan seramiğin üstüne nem bariyeri ve şilte serilip laminat döşenebilir. Derzler derin değilse sorun olmaz. Kırık ya da boşta kalan seramik varsa önce o bölge düzeltilir, yoksa üstteki parke orada çöker.</p>

<h2>Eski ahşap parkenin üstüne</h2>
<p>Ahşap parke sağlam ve düzse, gıcırdamıyor ve oynamıyorsa üstüne laminat döşenebilir. Ama eski ahşap parke kabarmış, oynuyor ya da yer yer çökmüşse önce sökülmesi ya da sabitlenmesi gerekir. Bir seçenek daha var: ahşap parke iyiyse belki laminata hiç gerek yoktur, <a href="/rehber/sistre-cila-nedir">sistre ve cilayla</a> yeniden ilk günkü gibi olabilir.</p>

<h2>Eski laminatın üstüne yeni laminat</h2>
<p>Bunu önermiyoruz. İki yüzer zemini üst üste koyduğunuzda alttaki de üstteki de hareket eder; zemin esner, birleşim yerleri zorlanır, ses yapar. Ayrıca zemin gereksiz yere yükselir. Eski laminatı sökmek çoğu evde sanıldığından hızlı bir iştir.</p>

<h2>Halıfleks ve PVC</h2>
<p>Halıfleksin üstüne laminat döşenmez, yumuşak zemin parkeyi taşımaz; önce sökülür. Yapışkanlı ince PVC kaplama sağlamsa bazen üstüne döşenebilir, ama çoğu zaman sökmek daha temiz sonuç verir.</p>

<h2>Şilte ve nem bariyeri seçimi</h2>
<p>Şilte, laminatın altındaki ince yastıktır. Küçük pürüzleri alır, ayak sesini azaltır, parkeyi zeminden ayırır. Betona, şapa ya da seramiğe döşenecekse altına nem bariyeri (polietilen folyo) serilir; folyolar birbirinin üstüne bindirilir ve kenarlardan duvara biraz kaldırılır. Bazı şiltelerde nem bariyeri hazır gelir.</p>
<p>Yerden ısıtma varsa şiltenin ısıyı geçiren türden olması ve parkenin de yerden ısıtmaya uygun olması gerekir; bunu kutuda ve üreticinin montaj talimatında görürsünüz.</p>

<h2>Zemin yükselir: kapılar ve eşikler</h2>
<p>Laminat ve şilte birlikte zemini 1 santim kadar yükseltir; 12 mm parkede biraz daha. Kapılar yeni zeminle sürtecekse alttan kesilir. Banyo ya da mutfakla geçişte seviye farkı oluşacaksa uygun eşik profili seçilir. Bunlar keşifte ölçülür ve <a href="/rehber/parke-fiyati-nasil-hesaplanir">teklifte ayrı kalem</a> olarak yazılır.</p>
`,
    faq: [
      { q: 'Seramiğin üstüne laminat döşenir mi?', a: 'Seramik sağlam ve düzse evet; altına nem bariyeri ve şilte serilerek döşenir. Kırık ya da boşta kalan seramik önce düzeltilir.' },
      { q: 'Eski laminatı sökmeden yenisini döşeyebilir miyim?', a: 'Önermiyoruz. İki yüzer katman üst üste esner, ses yapar ve birleşim yerlerini zorlar. Eski laminatın sökülmesi daha sağlıklıdır.' },
      { q: 'Laminat döşeyince kapılar kesilmeli mi?', a: 'Laminat ve şilte zemini yaklaşık 1 santim yükseltir. Kapı yeni zeminle sürtecekse alttan kesilmesi gerekir.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['parke-dosetmeden-once', 'sistre-cila-nedir', 'parke-fiyati-nasil-hesaplanir'],
  },
  {
    slug: 'sistre-cila-nedir',
    title: 'Sistre Cila Nedir, Kaç Günde Biter? Ahşap Parke Yenileme | GÜNDEM PARKE',
    description:
      'Sistre nedir, ahşap parke nasıl yenilenir, kaç kat cila atılır, ne kadar sürede kurur, evde kalınır mı? Laminata sistre yapılır mı? Ustasından adım adım anlatım.',
    h1: 'Sistre cila nedir, kaç günde biter?',
    kicker: 'Ahşap parke',
    date: D,
    minutes: 6,
    image: '/rehber/sistre-cila-nedir.webp',
    imageAlt: 'Eski masif parkede sistre makinesi; zımparalanan kısım açık renk, kalan kısım eski cilalı',
    summary:
      'Sistre, ahşap parkenin üst yüzeyinin makineyle zımparalanıp eski cilanın, çiziklerin ve kararmanın alınmasıdır; ardından dolgu ve birkaç kat cila atılır. İşlem odanın büyüklüğüne ve cilanın türüne göre genelde birkaç gün sürer. Laminat parkeye sistre yapılmaz, sadece gerçek ahşap ve masif parkeye yapılır.',
    body: `
<h2>Sistre ne demek</h2>
<p>Eski evlerde, yıllar önce döşenmiş meşe ya da kayın parkeyi görürsünüz: kararmış, cilası gitmiş, kapı önleri yıpranmış. Çoğu kişi "bunlar bitmiş, sökelim" diyor. Çoğu zaman bitmemiştir. Ahşap parkenin en büyük avantajı yenilenebilmesidir ve bunun adı sistredir.</p>
<p>Sistre, parkenin üst yüzeyinin büyük bir zımpara makinesiyle inceltilmesidir. Eski cila, kir, çizik ve güneşten kararan tabaka alınır; altından ilk günkü ahşap çıkar. Ardından kenarlar ve köşeler küçük makineyle geçilir, aralıklar dolgu macunuyla doldurulur, ince zımparayla düzlenir ve cila atılır.</p>

<h2>Adım adım iş nasıl gider</h2>
<ol>
<li><strong>Hazırlık:</strong> Oda boşaltılır, süpürgelikler gerekirse sökülür, çıkıntı yapan çiviler gömülür.</li>
<li><strong>Kaba zımpara:</strong> Kalın zımparayla eski cila ve kararma alınır.</li>
<li><strong>Dolgu:</strong> Tahta aralarındaki boşluklar ve küçük çatlaklar dolgu macunuyla doldurulur.</li>
<li><strong>İnce zımpara:</strong> Daha ince zımparayla yüzey pürüzsüzleştirilir, toz iyice alınır.</li>
<li><strong>Cila:</strong> İstenen cila genelde birkaç kat atılır; katlar arasında kuruması beklenir, gerekirse hafif zımparalanır.</li>
</ol>

<h2>Kaç günde biter, evde kalınır mı</h2>
<p>Bir iki odalık işte zımpara ve dolgu genelde bir günde biter; cila katları ve aralarındaki kuruma süresiyle iş birkaç güne yayılır. Kesin süre cilanın türüne, odanın havalanmasına ve mevsime bağlıdır. Su bazlı cilalar daha az kokar ve daha çabuk kurur; solvent bazlı cilalar daha sert bir yüzey verebilir ama kokusu ağırdır.</p>
<p>Cila atılan odada o süre boyunca yaşamak zordur. Kokusu ve toza karşı hassasiyeti yüzünden, özellikle çocuk, yaşlı ya da hayvan varsa işi oda oda planlamak ya da birkaç gün başka yerde kalmak daha rahat olur. Cilanın üstüne çorapla basılabilecek zamanı, eşyaların geri konabileceği zamanı ve halının serilebileceği zamanı her ürünün kendi talimatı söyler; biz de işi teslim ederken size tek tek yazıyoruz.</p>

<h2>Mat mı, parlak mı?</h2>
<p>Parlak cila şık durur ama her çiziği ve tozu gösterir. Mat ve ipek mat cilalar daha doğal ahşap görünümü verir, günlük kullanımda daha az iz gösterir. Son yıllarda müşterilerin çoğu mat ya da yarı mat istiyor.</p>

<h2>Laminata sistre yapılır mı?</h2>
<p>Hayır. Laminatın yüzeyi ahşap değil, desen basılmış kâğıt ve koruyucu katmandır. Zımpara bu katmanı bir dakikada yok eder. Laminat yıprandıysa değiştirilir. Parkenizin hangisi olduğunu bilmiyorsanız bir tahtanın kenarına ya da kesitine bakın; baştan sona ahşapsa sistre yapılır. Emin değilseniz fotoğrafını gönderin, söyleyelim.</p>

<h2>Kaç kere sistre yapılabilir?</h2>
<p>Masif parke kalın olduğu için yıllar içinde birçok kez sistrelenebilir. Üstü ince ahşap kaplamalı çok katmanlı parkede ise kaplama kalınlığı sınırlıdır; bir iki kez yapılabilir ya da hiç yapılamayabilir. Bunu yerinde bakıp söylüyoruz.</p>
<p>Ahşap parkeniz için <a href="/sistre-cila">sistre ve cila sayfamıza</a> bakabilir, balıksırtı masif parke düşünüyorsanız <a href="/rehber/balik-sirti-parke">balıksırtı yazısını</a> okuyabilirsiniz.</p>
`,
    faq: [
      { q: 'Sistre nedir?', a: 'Ahşap parkenin üst yüzeyinin makineyle zımparalanıp eski cila ve kararmanın alınması, ardından dolgu ve cila yapılmasıdır.' },
      { q: 'Laminat parkeye sistre yapılır mı?', a: 'Hayır. Laminatın yüzeyi baskılı kâğıt ve koruyucu katmandır; zımpara bu katmanı yok eder.' },
      { q: 'Sistre cila kaç günde biter?', a: 'Bir iki odalık işte zımpara genelde bir günde biter; cila katları ve kuruma süresiyle iş birkaç güne yayılır. Kesin süre cilanın türüne ve havalandırmaya bağlıdır.' },
    ],
    service: 'sistre-cila',
    related: ['balik-sirti-parke', 'eski-parke-uzerine-laminat-dosenir-mi', 'laminat-mi-lamine-mi'],
  },
  {
    slug: 'parke-dosetmeden-once',
    title: 'Parke Döşetmeden Önce Bilinmesi Gerekenler: Ustanın Kontrol Listesi | GÜNDEM PARKE',
    description:
      'Parke döşemesi kaç günde biter, evin boşaltılması gerekir mi, parke neden önceden odaya konur, duvar kenarında neden boşluk bırakılır? Döşemeden önceki kontrol listesi.',
    h1: 'Parke döşetmeden önce: ustanın kontrol listesi',
    kicker: 'Hazırlık',
    date: D,
    minutes: 6,
    image: '/rehber/parke-dosetmeden-once.webp',
    imageAlt: 'Döşeme öncesi boşaltılmış odada yatay dizilmiş kapalı laminat parke paketleri ve şilte rulosu',
    summary:
      'Parke döşemeden önce paketler birkaç gün kapalı halde döşeneceği odada bekletilir, oda boşaltılır, zemin düzlüğü ve nemi kontrol edilir. Duvar kenarında genleşme boşluğu bırakılır, bu boşluğu süpürgelik kapatır. Ev boş ve sökme yoksa ortalama bir daire genelde kısa sürede biter; sökme ve tesviye işi uzatır.',
    body: `
<h2>1. Parkeyi odaya birkaç gün önce getirin</h2>
<p>Laminat parke ahşap liften yapılır, ortamın sıcaklığına ve nemine göre çok az da olsa genişler, daralır. Soğuk depodan ya da kamyondan gelip hemen döşenen parke, odaya alıştıkça çalışır; birleşim yerleri açılabilir ya da zemin kabarabilir. Bu yüzden paketler döşeneceği odaya getirilir, açılmadan yatay olarak bekletilir. Üreticiler bunun için kutunun içindeki montaj talimatında süre verir; genelde iki gün civarıdır.</p>

<h2>2. Odayı boşaltın</h2>
<p>Parke duvardan duvara döşenir, eşyaların altında kalamaz. Oda tamamen boşaltılmalı. Tek tek odalarla gidilebilir: bir odayı döşeyip eşyaları oraya taşırız, sonra öbürüne geçeriz. Bu iş uzatır ama evde yaşamaya devam etmek mümkün olur. Kombi dolabı, gömme dolap gibi sabit şeylerin önüne nasıl bitirileceğini keşifte konuşuruz.</p>

<h2>3. Zemin: düz mü, kuru mu?</h2>
<p>Yeni şap döküldüyse tamamen kuruması gerekir; nemli şapın üstüne döşenen parke altından nem çeker. Zemin düzlüğüne de bakılır: büyük çukur ve tümsekler şilteyle kapanmaz, parke o noktada esner ve ses yapar. Gerekirse tesviye yapılır. Eski zeminin sökülüp sökülmeyeceğini <a href="/rehber/eski-parke-uzerine-laminat-dosenir-mi">şu yazıda</a> anlattık.</p>

<h2>4. Duvar kenarındaki boşluk bilerek bırakılır</h2>
<p>Parkeyi duvara sıfır döşerseniz yazın genişlediğinde gidecek yeri kalmaz, ortadan kabarır. Bu yüzden duvar kenarında, kolonların ve kapı kasalarının çevresinde genleşme boşluğu bırakılır. Kaç milim olacağını üretici söyler, çoğu üründe 1 santime yakındır. Bu boşluk sonra süpürgelikle kapanır, gözükmez. Süpürgeliğin parkeye değil duvara sabitlenmesinin sebebi de budur.</p>
<p>Çok uzun koridorlarda ve geniş salonlarda, ya da odadan odaya kapı altından geçerken parke belli bir uzunluktan sonra bölünür ve araya geçiş profili konur. Bu sınırlar da üreticinin talimatında yazar.</p>

<h2>5. Kapılar, kalorifer boruları, eşikler</h2>
<p>Kapı kasasının altından parkeyi geçirmek için kasanın alt kısmı kesilir; böylece parke kasanın altına girer ve temiz biter. Kalorifer borularının çıktığı yerde tahta delinir, boru çevresinde de boşluk bırakılır ve kapakla kapatılır. Banyo, mutfak ve balkon geçişlerinde eşik profili seçilir.</p>

<h2>6. Ne kadar sürer?</h2>
<p>Ev boşsa, sökme ve tesviye yoksa döşeme işi hızlı ilerler; çoğu dairede süre günlerle değil saatlerle konuşulur. Eski zemin sökülecekse, çok oda varsa, eşyalar oda oda taşınacaksa iş uzar. Keşifte size süreyi gün olarak söylüyoruz.</p>

<h2>7. Döşendikten sonra</h2>
<p>Laminat döşendikten hemen sonra üstünde yürünür, eşyalar taşınabilir; cila beklemez. Mobilya ayaklarına keçe yapıştırın, ağır dolapları sürüklemeyin, kaldırın. İlk temizliği süpürgeyle yapın, sonra iyice sıkılmış nemli bezle silin.</p>
<p>Ölçüyü kendiniz çıkarmak isterseniz <a href="/parke-fiyat-hesaplama">parke hesaplama sayfasında</a> odaları çizebilirsiniz. Keşif için <a href="/laminat-parke-doseme">laminat döşeme sayfamızdan</a> ya da telefonla ulaşabilirsiniz.</p>
`,
    faq: [
      { q: 'Laminat parke döşemeden önce neden bekletilir?', a: 'Parke odanın sıcaklık ve nemine alışsın diye. Paketler açılmadan, yatay olarak, döşeneceği odada bekletilir; süreyi üretici montaj talimatında verir.' },
      { q: 'Parke döşenirken ev boşaltılmalı mı?', a: 'Döşenecek odanın tamamen boş olması gerekir. Oda oda ilerleyerek evde yaşamaya devam etmek mümkündür.' },
      { q: 'Duvar kenarında neden boşluk bırakılır?', a: 'Parke mevsime göre genişler. Boşluk bırakılmazsa ortadan kabarır. Bu genleşme boşluğu süpürgelikle kapatılır.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['eski-parke-uzerine-laminat-dosenir-mi', 'parke-fiyati-nasil-hesaplanir', 'supurgelik-secimi'],
  },
  {
    slug: 'balik-sirti-parke',
    title: 'Balıksırtı Parke: Masif Ahşap mı, Laminat mı? Fiyatı ve Döşemesi | GÜNDEM PARKE',
    description:
      'Balıksırtı parke nedir, masif meşe balıksırtı ile Çamsan Diamond gibi laminat balıksırtı arasındaki fark, fire payı, döşeme süresi ve hangi odaya yakıştığı.',
    h1: 'Balıksırtı parke: masif ahşap mı, laminat mı?',
    kicker: 'Desen',
    date: D,
    minutes: 5,
    image: '/rehber/balik-sirti-parke.webp',
    imageAlt: 'Apartman dairesinde meşe balıksırtı parke döşenmiş oturma odası',
    summary:
      'Balıksırtı, kısa tahtaların birbirine dik açıyla zikzak dizildiği klasik bir döşeme desenidir. Masif meşe balıksırtı döşendikten sonra sistre ve cila ister, yıllar içinde yenilenebilir. Çamsan Diamond gibi hazır laminat balıksırtı ise daha hızlı döşenir ve cila istemez. İkisinde de kesim fazla olduğu için fire payı düz döşemeden yüksektir.',
    body: `
<h2>Balıksırtı ne demek</h2>
<p>Kısa ve dar tahtalar birbirine dik açıyla, zikzak şeklinde dizilir; ortaya balığın kılçığına benzeyen bir desen çıkar. Eski İstanbul apartmanlarında, Nişantaşı'nda, Moda'da hâlâ görürsünüz. Son yıllarda yeniden çok istenir oldu; özellikle salonlarda odaya bir anda karakter katıyor.</p>

<h2>Masif meşe balıksırtı</h2>
<p>Gerçek ağaçtan kesilmiş kısa tahtalardır. Zemine tutkalla sabitlenir, desen tahta tahta kurulur. Döşeme bittiğinde yüzey ham ahşaptır; sonra <a href="/rehber/sistre-cila-nedir">sistre ve cila</a> yapılır. Ton, cila türüyle belirlenir: doğal, açık, koyu ya da füme.</p>
<p>Artısı: gerçek ahşap, yıllar sonra yeniden zımparalanıp ilk günkü haline getirilebilir. Eksisi: işçiliği uzun ve hassastır, zeminin çok düzgün olması gerekir, cila süresince odada yaşanmaz.</p>

<h2>Laminat balıksırtı: hazır sistem</h2>
<p>Çamsan'ın Diamond serisi gibi laminat balıksırtı ürünleri hazır kilitli gelir. Tahtalar sağ ve sol diye iki tiptir; birbirine kilitlenerek deseni kurar. Zemine yapıştırılmaz, şiltenin üstünde yüzer, cila istemez; döşendiği gün üstünde yaşanır. Çamsan Diamond 10 mm kalınlıkta, derzli ve kısa tahtalıdır.</p>
<p>Artısı: daha hızlı, daha ekonomik, bakımı kolay. Eksisi: laminat olduğu için zımparalanıp yenilenmez; yüzey gerçek ahşap değil, ahşap desenidir.</p>
<p>İkisini kendi gözünüzle görmek isterseniz ana sayfadaki <a href="/">oda görselinde</a> "Ahşap" ve "Çamsan Diamond" seçeneklerini deneyin.</p>

<h2>Fire ve maliyet neden daha yüksek</h2>
<p>Balıksırtında her duvar kenarında açılı kesim yapılır. Düz döşemede net alana genelde yüzde 5–8 eklenirken balıksırtında bu oran yüzde 10–15'e çıkabilir. İşçilik de düz döşemeden uzun sürer. <a href="/rehber/parke-fiyati-nasil-hesaplanir">Fiyat hesabı yazısında</a> bunu ayrıntılı anlattık; <a href="/parke-fiyat-hesaplama">hesaplama sayfasında</a> da döşeme şeklini balıksırtı seçerseniz fire otomatik artar.</p>

<h2>Hangi odaya yakışır</h2>
<p>Balıksırtı geniş salonlarda ve koridorlarda en güzel halini alır; desen uzadıkça göz yönlendirir. Çok küçük odalarda desen sıkışıp kalabalık görünebilir. Desenin yönü de önemlidir: genelde odanın uzun kenarına ya da girişe doğru "ok" gibi bakacak şekilde kurulur. Bunu keşifte odaya bakıp birlikte seçiyoruz.</p>
`,
    faq: [
      { q: 'Balıksırtı parke laminat olarak var mı?', a: 'Evet. Çamsan Diamond gibi hazır kilitli laminat balıksırtı serileri vardır; yüzer döşenir ve cila istemez.' },
      { q: 'Balıksırtı parkede fire ne kadar?', a: 'Açılı kesimler yüzünden düz döşemeden fazladır; net alana genelde yüzde 10–15 eklenir.' },
      { q: 'Masif balıksırtı parke cilalanır mı?', a: 'Evet. Döşendikten sonra sistre ve cila yapılır; yıllar içinde yeniden zımparalanıp yenilenebilir.' },
    ],
    service: 'sistre-cila',
    related: ['sistre-cila-nedir', 'parke-fiyati-nasil-hesaplanir', 'laminat-mi-lamine-mi'],
  },
  {
    slug: 'supurgelik-secimi',
    title: 'Süpürgelik Seçimi: Lake Beyaz mı, Parke Renginde mi? Kaç cm Olmalı | GÜNDEM PARKE',
    description:
      'Lake beyaz süpürgelik mi, parke renginde süpürgelik mi? Kaç santim yükseklik seçilmeli, neden parkeye değil duvara takılır, kablo kanallı süpürgelik nedir? Ustasından.',
    h1: 'Süpürgelik seçimi: lake beyaz mı, parke renginde mi?',
    kicker: 'Detay',
    date: D,
    minutes: 5,
    image: '/rehber/supurgelik-secimi.webp',
    imageAlt: 'Laminat parke üzerinde köşesi gönyeli kesilmiş yüksek lake beyaz süpürgelik',
    summary:
      'Lake beyaz süpürgelik odayı ferah ve modern gösterir, duvar ile kapı kasasıyla bütünleşir; yüksek modelleri daha şık durur. Parke renginde süpürgelik zemini duvara doğru devam ettirir, daha sade ve göz yormayan bir görüntü verir. Süpürgelik genleşme boşluğunu kapatmak için duvara sabitlenir, parkeye çakılmaz.',
    body: `
<h2>Süpürgelik sadece süs değil</h2>
<p>Parke duvara sıfır döşenmez; kenarda genleşme boşluğu bırakılır. Bu boşluğu kapatan, duvarın dibini süpürge darbelerinden koruyan, parke ile duvar arasındaki çizgiyi temizleyen şey süpürgeliktir. Ucuz ve yanlış takılmış bir süpürgelik en güzel parkeyi bile sıradan gösterir. Tersi de doğru: doğru süpürgelik odayı bir anda toplar.</p>

<h2>Lake beyaz süpürgelik</h2>
<p>Lake, boyalı ve parlak ya da yarı mat yüzeyli süpürgeliktir; genelde beyaz tercih edilir. Duvar ve kapı kasası da beyazsa hepsi bir bütün gibi görünür, oda yüksek ve ferah durur. Son yıllarda en çok istenen bu. Klasik ince modeller de var, kalın profilli yüksek modeller de. Yüksek lake süpürgelik özellikle yüksek tavanlı eski apartmanlarda çok yakışır.</p>
<p>Dikkat edilecek nokta: beyaz yüzey kiri ve süpürge izini gösterir, arada nemli bezle silinmesi gerekir. Darbe alan yerde boyası çizilebilir.</p>

<h2>Parke renginde süpürgelik</h2>
<p>Parkenin desenine ve rengine uygun kaplamalı süpürgeliktir. Zemini duvara doğru devam ettirir; göz parkenin bittiği yerde takılmaz. Koyu ve orta tonlu parkelerde, ahşap kapılı evlerde, sade bir görüntü isteyenlerde tercih edilir. Kiri ve izi daha az gösterir.</p>
<p>Ana sayfadaki <a href="/">oda görselinde</a> her parkeyi hem lake beyaz hem parke renginde süpürgelikle görebilirsiniz; aynı parkede farkın ne kadar büyük olduğuna şaşıracaksınız.</p>

<h2>Kaç santim olmalı?</h2>
<p>Yüksekliği tavan yüksekliği ve odanın büyüklüğü belirler. Standart tavanlı bir dairede orta yükseklik dengeli durur. Yüksek tavanlı eski binalarda ve geniş salonlarda daha yüksek, kalın profilli lake süpürgelik odayı oturtur. Çok alçak süpürgelik büyük odada kaybolur, çok yüksek olan küçük odada ağır kaçar. Kararsızsanız dükkâna gelin, numuneyi duvara dayayıp bakalım.</p>

<h2>Neden parkeye değil duvara takılır</h2>
<p>Laminat parke yüzer döşenir; mevsime göre çok az da olsa hareket eder. Süpürgeliği parkeye çakarsanız parkeyi sabitlemiş olursunuz, parke hareket edemeyince kabarır. Bu yüzden süpürgelik duvara yapıştırılır ya da klipsle takılır, parkenin üstüne hafifçe basar ama onu tutmaz.</p>

<h2>Kablo kanallı süpürgelik</h2>
<p>Bazı süpürgeliklerin arkasında kablo geçirecek kanal vardır. Televizyon, modem, internet kablosu duvarda sürünmesin istiyorsanız iyi bir çözüm. Bunu döşemeden önce söyleyin ki doğru modeli getirelim.</p>
<p>Süpürgelik metresini hesaplamak için <a href="/rehber/parke-fiyati-nasil-hesaplanir">fiyat hesabı yazısına</a> bakabilir ya da <a href="/parke-fiyat-hesaplama">hesaplama sayfasında</a> odalarınızı çizebilirsiniz; süpürgelik metresi kendiliğinden çıkar.</p>
`,
    faq: [
      { q: 'Lake süpürgelik mi parke renginde süpürgelik mi?', a: 'Lake beyaz odayı ferah ve modern gösterir, beyaz kapı ve duvarla bütünleşir. Parke renginde süpürgelik zemini devam ettirir ve kiri daha az gösterir.' },
      { q: 'Süpürgelik parkeye çakılır mı?', a: 'Hayır. Laminat yüzer döşenir; süpürgelik duvara yapıştırılır ya da klipsle takılır, parkeyi sabitlemez.' },
      { q: 'Süpürgelik kaç metre gerekir?', a: 'Odaların çevresini toplayıp her kapı için yaklaşık 0,9 metre düşün; kesim için biraz pay ekleyin.' },
    ],
    service: 'laminat-parke-doseme',
    related: ['parke-fiyati-nasil-hesaplanir', 'parke-dosetmeden-once', 'derzli-mi-derzsiz-mi'],
  },
];

export const articleBySlug = (s: string) => ARTICLES.find((a) => a.slug === s);
