import { BIZ, waHref } from '../data/business';
// Zemin seçici: WebGL2 kompozit (dalga geçişi, derinlik paralaksı, yakınlaştırma + detay paneli).
// 17 parke × 2 ışık × 2 süpürgelik: görseller gerektikçe yüklenir, GPU'da yalnızca son birkaç doku tutulur.
// WebGL2 yoksa ya da görseller yüklenemezse statik poster üzerinden aynı seçici çalışır.

const VS = `#version 300 es
const vec2 P[3] = vec2[](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
out vec2 vUv;
void main(){ vec2 p = P[gl_VertexID]; vUv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uA, uB, uMask, uDepth;
uniform vec2 uView; uniform float uImgAspect;
uniform vec4 uZoom;
uniform vec2 uOrigin;
uniform float uR, uT;
uniform vec2 uChan;      // dalganın değiştirdiği bölge: x = zemin, y = süpürgelik
uniform float uFade;     // 1: tüm kare çapraz geçiş (ışık değişimi)
uniform vec2 uHover; uniform float uHoverAmt;
uniform vec2 uPar;
uniform float uTime;
vec2 cover(vec2 s){
  float va = uView.x/max(1.,uView.y); vec2 uv = s;
  if (va > uImgAspect) uv.y = (uv.y-.5)*(uImgAspect/va)+.5; else uv.x = (uv.x-.5)*(va/uImgAspect)+.5;
  return uZoom.xy + uv*uZoom.zw;
}
float hash(float n){ return fract(sin(n*91.345)*47453.21); }
vec2 world(vec2 uv, float d){ float z = 1.0/(0.12 + d*0.88); return vec2((uv.x-.5)*uImgAspect*z, z); }
void main(){
  vec2 uv = cover(vUv);
  float d = texture(uDepth, uv).r;
  uv += uPar * (d - .45) * .012;
  uv = clamp(uv, vec2(.0005), vec2(.9995));
  float d2 = texture(uDepth, uv).r;
  vec2 mk = texture(uMask, uv).rg;
  float m = clamp(mk.r*uChan.x + mk.g*uChan.y, 0., 1.);
  vec3 a = texture(uA, uv).rgb;
  vec3 col = a;
  if (uT > 0.0) {
    vec3 b = texture(uB, uv).rgb;
    if (uFade > .5) {
      col = mix(a, b, smoothstep(0., 1., uT));
    } else if (m > 0.001) {
      vec2 w  = world(uv, d2);
      vec2 w0 = world(uOrigin, texture(uDepth, uOrigin).r);
      float dist = length(w - w0);
      float lane = floor(w.x * 4.2);
      dist += hash(lane) * .55 + hash(lane + floor(w.y*1.3)*7.0) * .18;
      float k = smoothstep(uR, uR - .18, dist);
      col = mix(a, b, k * m);
      float front = exp(-pow((dist - uR)/.16, 2.)) * (1. - smoothstep(.75, 1., uT));
      col += vec3(1., .86, .62) * front * .22 * m;
    }
  }
  if (uHoverAmt > 0.001 && mk.r > 0.001) {
    vec2 w  = world(uv, d2);
    vec2 wh = world(uHover, texture(uDepth, uHover).r);
    float g = exp(-pow(length(w - wh)/.55, 2.));
    col *= 1. + g * .08 * uHoverAmt * mk.r;
  }
  vec2 q = vUv - .5;
  col *= 1. - dot(q,q)*.22;
  col += (fract(sin(dot(vUv*uView + uTime, vec2(12.9898,78.233)))*43758.5453) - .5) * .012;
  o = vec4(col, 1.);
}`;

type Floor = {
  id: string; group: string; brand: string; series: string; name: string; label: string; code: string | null;
  mm: number | null; derz: string | null; plank: string | null; ac: string | null; pattern: string; finish: string | null;
  url: string | null; desc: string; thumb: string; swatch: string;
};
type Opt = { id: string; name: string };
type Manifest = {
  width: number; height: number; floors: Floor[]; lights: Opt[]; skirtings: Opt[]; groups: Opt[];
  image: string; poster: string; mask: string; depth: string; floorBox: number[];
  imageXL?: string; widthXL?: number;
  default?: { floor: string; light: string; skirt: string };
  portrait?: { width: number; height: number; image: string; poster: string; mask: string; depth: string; floorBox: number[] };
};
type View = { i: number; light: string; skirt: string };

const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function tween(ms: number, fn: (k: number) => void, ez = ease) {
  return new Promise<void>((res) => {
    const t0 = performance.now();
    const step = (now: number) => { const k = Math.min(1, (now - t0) / ms); fn(ez(k)); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
}
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

export const specLine = (f: Floor) =>
  [f.series, f.mm ? `${f.mm} mm` : null, f.derz, f.pattern === 'Balıksırtı' ? 'Balıksırtı' : null].filter(Boolean).join(' · ');

export function initHero() {
  const $ = (id: string) => document.getElementById(id)!;
  const M: Manifest = JSON.parse($('hero-data').textContent || '{}');
  const hero = $('hero');
  const canvas = $('gl') as HTMLCanvasElement;
  const poster = $('poster') as HTMLImageElement;
  const tray = $('tray');
  const swatches = [...tray.children] as HTMLElement[];
  const panel = $('panel');
  const hint = $('hint');
  // Dikey ekranda (telefon) 16:9 karenin ortası tam çözünürlükten kesilmiş 9:16 set kullanılır;
  // yatayda ekran genişliğine göre 1600 / 2560 / 3840.
  const P = M.portrait && window.innerWidth / window.innerHeight < 0.9 ? M.portrait : null;
  if (P) Object.assign(M, { width: P.width, height: P.height, mask: P.mask, depth: P.depth, floorBox: P.floorBox });
  const IMG_ASPECT = M.width / M.height;
  const devW = () => window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  const small = () => !P && devW() < 1700;

  const keyOf = (v: View) => `${v.light}_${v.skirt}_${M.floors[v.i].id}`;
  const imgUrl = (k: string) =>
    P ? P.image.replace('{key}', k)
      : small() ? M.poster.replace('{key}', k).replace('{w}', '1600')
      : M.imageXL && devW() > 2700 ? M.imageXL.replace('{key}', k)
      : M.image.replace('{key}', k);
  const posterUrl = (k: string, w: number) => M.poster.replace('{key}', k).replace('{w}', String(w));
  const posterSet = (k: string) => P
    ? `${P.poster.replace('{key}', k)} 720w, ${P.image.replace('{key}', k)} 1440w`
    : `${posterUrl(k, 960)} 960w, ${posterUrl(k, 1600)} 1600w`;

  // Açılış görünümü: hero.json "default" (Hero.astro'daki poster de aynı kareyi gösterir).
  const D = M.default;
  const V0: View = {
    i: Math.max(0, M.floors.findIndex((f) => f.id === D?.floor)),
    light: M.lights.some((l) => l.id === D?.light) ? D!.light : M.lights[0].id,
    skirt: M.skirtings.some((x) => x.id === D?.skirt) ? D!.skirt : M.skirtings[0].id,
  };
  const S = {
    cur: { ...V0 } as View,
    next: { ...V0 } as View,
    group: 'all', t: 0, r: 0, origin: [0.5, 0.85], fade: 0, chan: [1, 0],
    zoom: [0, 0, 1, 1], hover: [0.5, 0.8], hoverAmt: 0, hoverTarget: 0,
    par: [0, 0], parTarget: [0, 0], detail: false, busy: false, visible: true, gl: false,
  };
  const defaultOrigin = [(M.floorBox[0] + M.floorBox[2]) / 2, M.floorBox[3] - 0.04];
  // Açılış parkesi listenin ortalarında; dar ekranda görünsün diye şeridi ona kaydır (sayfa kaymaz).
  { const sw = swatches[V0.i]; if (sw && tray.scrollWidth > tray.clientWidth) tray.scrollLeft = sw.offsetLeft - (tray.clientWidth - sw.offsetWidth) / 2; }

  // ---------- arayüz (WebGL'den bağımsız) ----------
  const visible = () => M.floors.map((f, i) => ({ f, i })).filter(({ f }) => S.group === 'all' || f.group === S.group).map(({ i }) => i);

  function updateUI(v: View) {
    swatches.forEach((b, j) => b.classList.toggle('active', j === v.i));
    const f = M.floors[v.i], now = $('now');
    if (f.id !== M.floors[S.cur.i].id) {
      now.classList.add('swap');
      setTimeout(() => {
        $('nowBrand').textContent = f.brand === 'Gündem Parke' ? 'Ahşap parke' : f.brand;
        $('nowName').textContent = f.name;
        $('nowSpec').textContent = specLine(f);
        now.classList.remove('swap');
      }, 240);
    }
    for (const [seg, val] of [['segLight', v.light], ['segSkirt', v.skirt]] as const)
      [...$(seg).children].forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.v === val));
    if (S.detail) fillPanel(v.i, true);
  }
  function fillPanel(i: number, animate = false) {
    const f = M.floors[i];
    const put = () => {
      $('pKicker').textContent = f.brand === 'Gündem Parke' ? 'Ahşap parke' : `${f.brand} · ${f.series}`;
      $('pName').textContent = f.name;
      $('pDesc').textContent = f.desc;
      const rows: [string, string | null][] = [
        ['Ürün kodu', f.code], ['Kalınlık', f.mm ? `${f.mm} mm` : null], ['Kenar', f.derz],
        ['Tahta', f.plank], ['Aşınma sınıfı', f.ac], ['Desen', f.pattern], ['Yüzey', f.finish],
      ];
      $('pSpecs').innerHTML = rows.filter(([, val]) => val).map(([k, val]) => `<dt>${k}</dt><dd>${val}</dd>`).join('');
      const a = $('pUrl') as HTMLAnchorElement;
      if (f.url) { a.href = f.url; a.hidden = false; } else a.hidden = true;
      ($('pTex') as HTMLElement).style.backgroundImage = `url(${f.swatch})`;
    };
    if (!animate) return put();
    panel.classList.add('swap'); setTimeout(() => { put(); panel.classList.remove('swap'); }, 300);
  }
  function showPanel(open: boolean) {
    panel.classList.toggle('open', open); panel.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('detail', open);
  }
  function setGroup(g: string) {
    S.group = g;
    [...$('chips').children].forEach((c) => {
      const on = (c as HTMLElement).dataset.g === g;
      c.classList.toggle('active', on); c.setAttribute('aria-selected', String(on));
    });
    swatches.forEach((b) => b.classList.toggle('hide', g !== 'all' && b.dataset.g !== g));
    tray.scrollTo({ left: 0, behavior: 'smooth' });
    const vis = visible();
    if (!vis.includes(S.next.i)) go({ ...S.next, i: vis[0] }, defaultOrigin);
  }

  // ---------- yedek mod: statik poster ----------
  async function posterGo(v: View) {
    if (S.busy || keyOf(v) === keyOf(S.cur)) return;
    S.busy = true; updateUI(v); S.next = v;
    const k = keyOf(v);
    const pre = new Image(); pre.srcset = posterSet(k); pre.sizes = '100vw';
    await pre.decode().catch(() => {});
    poster.style.opacity = '0';
    await new Promise((r) => setTimeout(r, 300));
    const psrc = poster.parentElement?.querySelector('source'); if (psrc && P) psrc.srcset = pre.srcset;
    poster.srcset = pre.srcset; poster.src = P ? P.image.replace('{key}', k) : posterUrl(k, 1600); poster.alt = `${M.floors[v.i].label} parke döşenmiş oturma odası`;
    poster.style.opacity = '1';
    S.cur = v; S.busy = false;
  }

  let go: (v: View, origin?: number[]) => Promise<void> = (v) => posterGo(v);
  let openDetail = async (_u: number, _v: number) => { S.detail = true; fillPanel(S.cur.i); showPanel(true); };
  let closeDetail = async () => { if (!S.detail) return; S.detail = false; showPanel(false); };
  const step = (d: number) => {
    const vis = visible(), p = vis.indexOf(S.next.i);
    go({ ...S.next, i: vis[(p + d + vis.length) % vis.length] }, S.origin);
  };

  swatches.forEach((b) => b.addEventListener('click', () => go({ ...S.next, i: Number(b.dataset.i) }, defaultOrigin)));
  [...$('chips').children].forEach((c) => c.addEventListener('click', () => setGroup((c as HTMLElement).dataset.g!)));
  [...$('segLight').children].forEach((b) => b.addEventListener('click', () => go({ ...S.next, light: (b as HTMLElement).dataset.v! })));
  [...$('segSkirt').children].forEach((b) => b.addEventListener('click', () => go({ ...S.next, skirt: (b as HTMLElement).dataset.v! })));
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('close').addEventListener('click', () => closeDetail());

  // ---------- zeminde yanıp sönen nokta (parkeye tıklanabildiğini gösterir) ----------
  // Görseldeki zemin noktası (0–1): yatayda soldaki boş zemin, dikeyde süpürgeliğin biraz altı.
  const SPOT = P ? [0.44, 0.665] : [0.43, 0.735];
  const spot = $('spot');
  const placeSpot = () => {
    const r = hero.getBoundingClientRect(), va = r.width / r.height;
    let x = SPOT[0], y = SPOT[1];
    if (va > IMG_ASPECT) y = (y - 0.5) / (IMG_ASPECT / va) + 0.5; else x = (x - 0.5) / (va / IMG_ASPECT) + 0.5;
    spot.style.transform = `translate(${Math.round(x * r.width)}px, ${Math.round(y * r.height)}px)`;
    spot.classList.toggle('on', x > 0.04 && x < 0.96 && y > 0.1 && y < 0.95);
    // Çizgi sağdaki karta binerse sola çevir.
    spot.classList.remove('flip');
    const lead = spot.querySelector('.lead')!.getBoundingClientRect(), card = $('now').getBoundingClientRect();
    if (lead.width && lead.right > card.left - 12 && lead.bottom > card.top - 12) spot.classList.add('flip');
  };
  placeSpot(); window.addEventListener('resize', placeSpot);
  spot.addEventListener('click', () => { hint.classList.remove('show'); if (!S.detail) openDetail(SPOT[0], SPOT[1]); });
  // Fareyle noktanın üstüne gelince de "Detay için tıklayın" görünsün.
  spot.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || S.detail) return;
    hint.classList.add('show'); hint.style.left = e.clientX + 'px'; hint.style.top = e.clientY + 'px';
  });
  spot.addEventListener('pointerleave', () => hint.classList.remove('show'));
  $('cta').addEventListener('click', async () => {
    const f = M.floors[S.next.i];
    const sel = document.getElementById('f-parke') as HTMLSelectElement | null;
    if (sel) sel.value = f.label;
    await closeDetail();
    document.getElementById('teklif')?.scrollIntoView({ behavior: 'smooth' });
  });
  // ---------- telefonda tablo: duvarın ortasına as ----------
  // Dikey görselde duvar, tavan çizgisinden (~%11,5) süpürgeliğin üstüne (~%53,5) kadar uzanır.
  // Görsel "cover" ile ortalandığı için bu oranlar her ekranda piksele çevrilip tablo bandın ortasına konur.
  const WALL = [0.115, 0.538];
  const WALL_X = [0.02, 0.73]; // soldaki pencere/bitki ile kapı kasası arası
  const STRING = 30; // çivi + kısa ip (Hero.astro'daki ::before/::after ile aynı)
  const nowEl = $('now');
  const phone = window.matchMedia('(max-width: 600px)');
  const placeTablo = () => {
    if (!phone.matches || !P) { nowEl.style.marginTop = nowEl.style.marginLeft = nowEl.style.width = ''; nowEl.classList.remove('tight'); hero.style.removeProperty('--wall-top'); return; }
    const r = hero.getBoundingClientRect();
    const sc = Math.max(r.width / P.width, r.height / P.height);
    const off = (r.height - P.height * sc) / 2;
    const top = off + WALL[0] * P.height * sc, bot = off + WALL[1] * P.height * sc;
    hero.style.setProperty('--wall-top', `${Math.round(top)}px`);
    // Yatayda: kapının solundaki duvar parçasının ortası.
    const offX = (r.width - P.width * sc) / 2;
    const left = Math.max(10, offX + WALL_X[0] * P.width * sc), right = Math.min(r.width - 10, offX + WALL_X[1] * P.width * sc);
    const w = Math.round(Math.min(222, right - left - 20));
    nowEl.style.width = `${w}px`;
    nowEl.style.marginLeft = `${Math.round(Math.max(10, (left + right) / 2 - w / 2))}px`;
    nowEl.classList.remove('tight');
    // Tablonun kendisi (ip hariç) duvarın ortasına, göz hizası için hafif aşağıda; ip ve çivi üstte boşluğa sığar.
    const wallH = bot - top;
    if (nowEl.offsetHeight + STRING + 8 > wallH) nowEl.classList.add('tight');
    const h = nowEl.offsetHeight;
    // Biraz aşağıda (göz hizası); süpürgeliğe en az 14 px kalsın.
    nowEl.style.marginTop = `${Math.round(Math.max(STRING, Math.min((wallH - h) / 2 + wallH * 0.1, wallH - h - 14)))}px`;
  };
  placeTablo();
  window.addEventListener('resize', placeTablo);
  phone.addEventListener?.('change', placeTablo);
  if ('ResizeObserver' in window) new ResizeObserver(() => placeTablo()).observe(nowEl);
  document.fonts?.ready.then(placeTablo);

  // ---------- kartın altında "bu seçim için fiyat almak istiyorum" ----------
  const combo = $('combo') as HTMLDialogElement;
  const cForm = $('comboForm') as HTMLFormElement;
  const cErr = $('comboErr');
  const comboInfo = () => {
    const v = S.next, f = M.floors[v.i];
    const sk = M.skirtings.find((x) => x.id === v.skirt) as (Opt & { detail?: string }) | undefined;
    const rows: [string, string][] = [
      ['Parke', f.label],
      ['Özellik', specLine(f) || '-'],
      ['Süpürgelik', sk ? `${sk.name}${sk.detail ? ` (${sk.detail})` : ''}` : v.skirt],
      ['Işık', M.lights.find((l) => l.id === v.light)?.name ?? v.light],
    ];
    return { f, rows, text: rows.map(([k, val]) => `${k}: ${val}`).join('\n') };
  };
  $('comboGo').addEventListener('click', () => {
    const { rows } = comboInfo();
    const dl = $('comboSum'); dl.replaceChildren();
    for (const [k, val] of rows) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = val; dl.append(dt, dd); }
    ($('comboStep') as HTMLElement).hidden = false; ($('comboOk') as HTMLElement).hidden = true; cErr.textContent = '';
    combo.showModal();
  });
  const closeCombo = () => combo.close();
  $('comboX').addEventListener('click', closeCombo);
  $('comboDone').addEventListener('click', closeCombo);
  combo.addEventListener('click', (e) => { if (e.target === combo) closeCombo(); }); // arka plana dokununca kapan
  cForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(cForm).entries()) as Record<string, string>;
    const m2 = parseFloat((d.m2 || '').replace(',', '.'));
    if (!(m2 > 0 && m2 < 10000)) { cErr.textContent = 'Fiyat verebilmemiz için yaklaşık m² yazın.'; return; }
    if (!d.ad?.trim() || (d.telefon || '').replace(/\D/g, '').length < 10) { cErr.textContent = 'Lütfen adınızı ve telefonunuzu yazın.'; return; }
    const { f, text } = comboInfo();
    const btn = $('comboSend') as HTMLButtonElement;
    btn.disabled = true; btn.textContent = 'Gönderiliyor…'; cErr.textContent = '';
    let ok = false;
    try {
      const r = await fetch('/api/teklif', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ad: d.ad, telefon: d.telefon, website: d.website, is: 'Yeni parke döşeme', m2: String(m2), parke: f.label, kaynak: 'kombinasyon', hesap: `${text}\nAlan: ${m2} m²` }),
      });
      ok = r.ok;
    } catch { /* aşağıda WhatsApp seçeneği */ }
    btn.disabled = false; btn.textContent = 'Fiyat iste';
    if (ok) {
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-447472409/g0b_CPz7_c0dEJnGr9UB', value: 1.0, currency: 'TRY' });
      ($('comboStep') as HTMLElement).hidden = true; ($('comboOk') as HTMLElement).hidden = false;
      cForm.reset();
    } else {
      const wa = waHref(`Merhaba, sitede bu seçim için fiyat almak istiyorum:\n${text}\nAlan: ${m2} m²`);
      cErr.innerHTML = `Şu an gönderilemedi. <a target="_blank" rel="noopener">WhatsApp\'tan gönderin</a> ya da ${BIZ.phoneDisplay} numarasını arayın.`;
      cErr.querySelector('a')!.setAttribute('href', wa);
    }
  });

  window.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (!S.visible || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (e.key === 'Escape') closeDetail();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  new IntersectionObserver(([en]) => {
    S.visible = en.isIntersecting;
    if (!S.visible) closeDetail();
  }, { threshold: 0.15 }).observe(hero);

  poster.classList.add('clickable');
  poster.addEventListener('click', () => { if (!S.gl) S.detail ? closeDetail() : openDetail(0.5, 0.8); });

  // ---------- WebGL ----------
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
  if (!gl) return; // yedek modda kal
  startGL(gl).catch((err) => console.warn('Hero WebGL başlatılamadı, poster modunda devam:', err));

  async function startGL(gl: WebGL2RenderingContext) {
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog); gl.useProgram(prog);
    const cache: Record<string, WebGLUniformLocation | null> = {};
    const U = (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(prog, n)));
    gl.bindVertexArray(gl.createVertexArray());

    const tex = (img: HTMLImageElement, mip = true) => {
      const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };

    // Doku önbelleği: anahtar -> doku; GPU'da en fazla MAX doku (kullanılanlar hiç silinmez)
    const MAX = small() || P || devW() > 2700 ? 4 : 6;
    const textures = new Map<string, Promise<WebGLTexture>>();
    const order: string[] = [];
    const getTex = (k: string) => {
      const hit = textures.get(k);
      const i = order.indexOf(k); if (i >= 0) order.splice(i, 1); order.push(k);
      if (hit) return hit;
      const p = loadImg(imgUrl(k)).then((img) => tex(img));
      p.catch(() => textures.delete(k));
      textures.set(k, p);
      while (order.length > MAX) {
        const old = order.find((o) => o !== keyOf(S.cur) && o !== keyOf(S.next) && o !== k);
        if (!old) break;
        order.splice(order.indexOf(old), 1);
        const tp = textures.get(old); textures.delete(old);
        tp?.then((t) => gl.deleteTexture(t)).catch(() => {});
      }
      return p;
    };

    const [maskImg, depthImg] = await Promise.all([loadImg(M.mask), loadImg(M.depth)]);
    const T = { mask: tex(maskImg), depth: tex(depthImg, false) };
    let texA = await getTex(keyOf(S.cur));
    let texB = texA;

    // CPU tarafı isabet testi ve dalga menzili için maske + derinlik
    const mc = document.createElement('canvas'); mc.width = 640; mc.height = Math.round(640 / IMG_ASPECT);
    const mctx = mc.getContext('2d', { willReadFrequently: true })!;
    mctx.drawImage(maskImg, 0, 0, mc.width, mc.height);
    const maskData = mctx.getImageData(0, 0, mc.width, mc.height).data;
    mctx.drawImage(depthImg, 0, 0, mc.width, mc.height);
    const depthData = mctx.getImageData(0, 0, mc.width, mc.height).data;
    const idx = (u: number, v: number) => (Math.min(mc.height - 1, Math.floor(v * mc.height)) * mc.width + Math.min(mc.width - 1, Math.floor(u * mc.width))) * 4;
    const worldAt = (u: number, v: number) => { const d = depthData[idx(u, v)] / 255; const z = 1 / (0.12 + d * 0.88); return [(u - 0.5) * IMG_ASPECT * z, z]; };
    const reachFrom = (o: number[]) => {
      const w0 = worldAt(o[0], o[1]); let mx = 0;
      for (let y = 0; y < mc.height; y += 6) for (let x = 0; x < mc.width; x += 6) {
        const p = (y * mc.width + x) * 4;
        if (maskData[p] < 140 && maskData[p + 1] < 140) continue;
        const w = worldAt(x / mc.width, y / mc.height); mx = Math.max(mx, Math.hypot(w[0] - w0[0], w[1] - w0[1]));
      }
      return mx + 0.55 + 0.18 + 0.2;
    };
    const onFloor = (u: number, v: number) => u >= 0 && u <= 1 && v >= 0 && v <= 1 && maskData[idx(u, v)] > 140;
    const screenToImg = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect(), va = r.width / r.height;
      let u = (cx - r.left) / r.width, v = (cy - r.top) / r.height;
      if (va > IMG_ASPECT) v = (v - 0.5) * (IMG_ASPECT / va) + 0.5; else u = (u - 0.5) * (va / IMG_ASPECT) + 0.5;
      return [S.zoom[0] + u * S.zoom[2], S.zoom[1] + v * S.zoom[3]];
    };

    go = async (v, origin) => {
      if (S.busy || keyOf(v) === keyOf(S.cur)) return;
      S.busy = true;
      const prev = S.cur;
      updateUI(v); S.next = v;
      const sw = swatches[v.i]; sw.classList.add('loading');
      try { texB = await getTex(keyOf(v)); }
      catch { sw.classList.remove('loading'); S.next = prev; updateUI(prev); S.busy = false; return; }
      sw.classList.remove('loading');
      if (v.light !== prev.light) {
        S.fade = 1; S.chan = [1, 1];
        await tween(1100, (k) => { S.t = k; }, easeIO);
      } else {
        S.fade = 0;
        S.chan = [1, 1]; // bitirme geçişinden sonra zemin ve süpürgelik birlikte değişir (temas gölgesi ikisine de yayılır)
        S.origin = origin || S.origin || defaultOrigin;
        const reach = reachFrom(S.origin);
        await tween(1400 + reach * 150, (k) => { S.t = k; S.r = k * reach; }, easeIO);
      }
      texA = texB; S.cur = v; S.t = 0; S.busy = false;
      idlePreload();
    };
    openDetail = async (u, v) => {
      S.detail = true; S.origin = [u, v];
      const w = 0.46, h = 0.46, wide = window.innerWidth > 860;
      let x = u - w * (wide ? 0.36 : 0.5), y = v - h * (wide ? 0.55 : 0.32);
      x = Math.max(0, Math.min(1 - w, x)); y = Math.max(0, Math.min(1 - h, y));
      fillPanel(S.cur.i); showPanel(true);
      const z0 = [...S.zoom], z1 = [x, y, w, h];
      await tween(1100, (k) => { S.zoom = z0.map((a, j) => a + (z1[j] - a) * k); });
    };
    closeDetail = async () => {
      if (!S.detail) return;
      S.detail = false; showPanel(false);
      const z0 = [...S.zoom], z1 = [0, 0, 1, 1];
      await tween(1000, (k) => { S.zoom = z0.map((a, j) => a + (z1[j] - a) * k); });
    };

    // Boşta: aynı ışık/süpürgelikteki görünür parkelerin dosyalarını tarayıcı önbelleğine al (GPU'ya değil)
    const warmed = new Set<string>();
    let preloadTimer = 0;
    function idlePreload() {
      clearTimeout(preloadTimer);
      if ((navigator as any).connection?.saveData) return;
      preloadTimer = window.setTimeout(() => {
        const queue = visible().map((i) => imgUrl(keyOf({ ...S.cur, i }))).filter((u) => !warmed.has(u));
        const next = () => { const u = queue.shift(); if (!u || S.busy) return; warmed.add(u); loadImg(u).finally(() => setTimeout(next, 120)); };
        next(); next();
      }, 1500);
    }

    canvas.addEventListener('pointermove', (e) => {
      const [u, v] = screenToImg(e.clientX, e.clientY);
      const on = onFloor(u, v);
      canvas.classList.toggle('on-floor', on && !S.detail);
      S.hoverTarget = on ? 1 : 0;
      if (on) S.hover = [u, v];
      hint.classList.toggle('show', on && !S.detail && e.pointerType === 'mouse');
      hint.style.left = e.clientX + 'px'; hint.style.top = e.clientY + 'px';
      const r = canvas.getBoundingClientRect();
      S.parTarget = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
    });
    canvas.addEventListener('pointerleave', () => { S.hoverTarget = 0; hint.classList.remove('show'); });
    canvas.addEventListener('click', (e) => {
      const [u, v] = screenToImg(e.clientX, e.clientY);
      if (S.detail) { if (onFloor(u, v)) { if (!S.busy) S.origin = [u, v]; step(1); } else closeDetail(); return; }
      if (onFloor(u, v)) { hint.classList.remove('show'); openDetail(u, v); }
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize); resize();

    const bind = (unit: number, t: WebGLTexture | null, name: string) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(name), unit); };
    let first = true;
    const frame = (now: number) => {
      requestAnimationFrame(frame);
      if ((!S.visible || document.hidden) && !first) return; // görünmüyorken çizme
      S.hoverAmt += (S.hoverTarget * (S.detail ? 0 : 1) - S.hoverAmt) * 0.08;
      S.par[0] += (S.parTarget[0] * (S.detail ? 0.3 : 1) - S.par[0]) * 0.05;
      S.par[1] += (S.parTarget[1] * (S.detail ? 0.3 : 1) - S.par[1]) * 0.05;
      bind(0, texA, 'uA'); bind(1, texB, 'uB'); bind(2, T.mask, 'uMask'); bind(3, T.depth, 'uDepth');
      gl.uniform2f(U('uView'), canvas.width, canvas.height); gl.uniform1f(U('uImgAspect'), IMG_ASPECT);
      gl.uniform4fv(U('uZoom'), S.zoom); gl.uniform2fv(U('uOrigin'), S.origin);
      gl.uniform1f(U('uR'), S.r); gl.uniform1f(U('uT'), S.t);
      gl.uniform2fv(U('uChan'), S.chan); gl.uniform1f(U('uFade'), S.fade);
      gl.uniform2fv(U('uHover'), S.hover); gl.uniform1f(U('uHoverAmt'), S.hoverAmt);
      gl.uniform2fv(U('uPar'), S.par); gl.uniform1f(U('uTime'), (now % 10000) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) { first = false; S.gl = true; canvas.classList.add('ready'); poster.classList.remove('clickable'); idlePreload(); }
    };
    requestAnimationFrame(frame);
    (window as any).__hero = { S, go: (v: Partial<View>) => go({ ...S.next, ...v }, defaultOrigin), openDetail: (u: number, v: number) => openDetail(u, v) };
  }
}
