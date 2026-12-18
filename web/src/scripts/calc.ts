// Parke hesaplama sayfası: SVG plan üzerinde odalar (dikdörtgen) sürüklenir, köşeden büyütülür, ölçüsü yazılır.
// Alan ve çevre, odaların birleşimi 5 cm'lik ızgaraya basılarak hesaplanır: yan yana ya da üst üste gelen
// odalar tek alan sayılır (L salon), ortak duvar süpürgeliğe yazılmaz.
import { waHref } from '../data/business';

type Room = { id: number; name: string; x: number; y: number; w: number; h: number };
const COLORS = ['#c9a77c', '#a8b59a', '#b9a3c4', '#9bb5c4', '#d1a38f', '#c4bd8f'];
const STEP = 0.05; // ızgara (m)
const SNAP = 0.1; // sürükleme adımı (m)
const PLAN_W = 14, PLAN_H = 10; // görünen plan (m)

const snap = (v: number) => Math.round(v / SNAP) * SNAP;
const fmt = (v: number, d = 1) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

export function initCalc() {
  const svg = document.getElementById('plan') as unknown as SVGSVGElement;
  const list = document.getElementById('rooms')!;
  const live = document.getElementById('live')!;
  if (!svg) return;

  let rooms: Room[] = [
    { id: 1, name: 'Salon', x: 0.6, y: 0.6, w: 5.2, h: 4.2 },
    { id: 2, name: 'Yatak odası', x: 6.4, y: 0.6, w: 3.6, h: 3.4 },
    { id: 3, name: 'Çocuk odası', x: 6.4, y: 4.6, w: 3.0, h: 3.0 },
  ];
  let nextId = 4;
  let topId = 0; // sürüklenen oda en üstte çizilir; liste sırası değişmez
  const color = (r: Room) => COLORS[(r.id - 1) % COLORS.length];
  const state = { sekil: 'duz', supurgelik: 'Lake beyaz', kapi: 3 };

  // ---------- geometri ----------
  function measure(rs: Room[]) {
    if (!rs.length) return { area: 0, perim: 0, parts: 0 };
    const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
    const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
    const W = Math.round((x1 - x0) / STEP) + 2, H = Math.round((y1 - y0) / STEP) + 2;
    const g = new Uint8Array(W * H);
    for (const r of rs) {
      const a = Math.round((r.x - x0) / STEP) + 1, b = Math.round((r.y - y0) / STEP) + 1;
      const c = a + Math.round(r.w / STEP), d = b + Math.round(r.h / STEP);
      for (let y = b; y < d; y++) g.fill(1, y * W + a, y * W + c);
    }
    let cells = 0, edges = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (!g[i]) continue;
      cells++; edges += (g[i - 1] ? 0 : 1) + (g[i + 1] ? 0 : 1) + (g[i - W] ? 0 : 1) + (g[i + W] ? 0 : 1);
    }
    // bağımsız alan sayısı (L salon tek sayılır)
    const seen = new Uint8Array(W * H); let parts = 0;
    for (let i = 0; i < g.length; i++) if (g[i] && !seen[i]) {
      parts++; const st = [i]; seen[i] = 1;
      while (st.length) { const j = st.pop()!; for (const k of [j - 1, j + 1, j - W, j + W]) if (g[k] && !seen[k]) { seen[k] = 1; st.push(k); } }
    }
    return { area: cells * STEP * STEP, perim: edges * STEP, parts };
  }

  function totals() {
    const m = measure(rooms);
    const fire = state.sekil === 'balik' ? 0.12 : 0.07;
    const order = m.area * (1 + fire);
    const skirt = Math.max(0, m.perim - state.kapi * 0.9) * 1.05;
    return { ...m, fire, order, skirt };
  }

  // ---------- çizim ----------
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag: string, attrs: Record<string, string | number>, parent?: Element) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    parent?.appendChild(e);
    return e;
  };
  function viewBox() {
    const narrow = svg.clientWidth < 600;
    const ratio = narrow ? 1 : 1.4;
    const maxX = Math.max(narrow ? 10.5 : PLAN_W, ...rooms.map((r) => r.x + r.w + 0.6));
    const maxY = Math.max(narrow ? 10.5 : PLAN_H, ...rooms.map((r) => r.y + r.h + 0.6));
    const w = Math.max(maxX, maxY * ratio), h = w / ratio;
    return { w, h };
  }
  function draw() {
    const { w, h } = viewBox();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = '';
    const grid = el('g', { stroke: 'rgba(43,36,29,0.07)', 'stroke-width': 0.012 }, svg);
    for (let x = 0; x <= w; x += 0.5) el('line', { x1: x, y1: 0, x2: x, y2: h, 'stroke-width': x % 1 === 0 ? 0.02 : 0.01 }, grid);
    for (let y = 0; y <= h; y += 0.5) el('line', { x1: 0, y1: y, x2: w, y2: y, 'stroke-width': y % 1 === 0 ? 0.02 : 0.01 }, grid);
    el('text', { x: 0.2, y: h - 0.2, 'font-size': 0.28, fill: 'rgba(43,36,29,0.4)', 'font-family': 'Inter' }, svg).textContent = 'Kare = 50 cm';
    [...rooms.filter((o) => o.id !== topId), ...rooms.filter((o) => o.id === topId)].forEach((r) => {
      const c = color(r);
      const g = el('g', { class: 'room', 'data-id': r.id }, svg);
      el('rect', { x: r.x, y: r.y, width: r.w, height: r.h, fill: c, 'fill-opacity': 0.42, stroke: '#2b241d', 'stroke-width': 0.05 }, g);
      const fs = Math.min(0.42, r.w / 7, r.h / 3);
      const fs2 = Math.min(fs * 0.8, r.w / 11);
      const t = el('text', { x: r.x + r.w / 2, y: r.y + r.h / 2 - fs * 0.2, 'text-anchor': 'middle', 'font-size': fs, 'font-family': 'Inter', 'font-weight': 600, fill: '#2b241d' }, g);
      t.textContent = r.name;
      const t2 = el('text', { x: r.x + r.w / 2, y: r.y + r.h / 2 + fs * 1.1, 'text-anchor': 'middle', 'font-size': fs2, 'font-family': 'Inter', fill: 'rgba(43,36,29,0.75)' }, g);
      t2.textContent = `${fmt(r.w)} × ${fmt(r.h)} m · ${fmt(r.w * r.h)} m²`;
      // ölçü etiketleri
      el('text', { x: r.x + r.w / 2, y: r.y - 0.12, 'text-anchor': 'middle', 'font-size': 0.24, 'font-family': 'Inter', fill: 'rgba(43,36,29,0.6)' }, g).textContent = `${fmt(r.w)} m`;
      const side = el('text', { x: r.x - 0.14, y: r.y + r.h / 2, 'text-anchor': 'middle', 'font-size': 0.24, 'font-family': 'Inter', fill: 'rgba(43,36,29,0.6)', transform: `rotate(-90 ${r.x - 0.14} ${r.y + r.h / 2})` }, g);
      side.textContent = `${fmt(r.h)} m`;
      const hd = el('g', { class: 'handle', 'data-id': r.id }, svg);
      el('circle', { cx: r.x + r.w, cy: r.y + r.h, r: 0.32, fill: 'transparent' }, hd);
      el('circle', { cx: r.x + r.w, cy: r.y + r.h, r: 0.16, fill: '#fff', stroke: '#2b241d', 'stroke-width': 0.05 }, hd);
    });
    const t = totals();
    live.textContent = `${fmt(t.area)} m²`;
  }

  function renderList() {
    list.innerHTML = '';
    rooms.forEach((r) => {
      const d = document.createElement('div'); d.className = 'r';
      d.innerHTML = `<span><i class="sw" style="background:${color(r)}"></i><input type="text" value="${r.name.replace(/"/g, '&quot;')}" maxlength="24" aria-label="Oda adı" /></span>
        <button class="del" type="button" aria-label="Odayı sil">×</button>
        <span class="dims">En <input type="number" step="0.05" min="0.5" max="30" value="${r.w.toFixed(2)}" data-k="w" aria-label="En (m)" /> Boy <input type="number" step="0.05" min="0.5" max="30" value="${r.h.toFixed(2)}" data-k="h" aria-label="Boy (m)" /> m</span>`;
      d.querySelector<HTMLInputElement>('input[type=text]')!.addEventListener('input', (e) => { r.name = (e.target as HTMLInputElement).value || 'Oda'; draw(); });
      d.querySelectorAll<HTMLInputElement>('.dims input').forEach((inp) => inp.addEventListener('input', () => {
        const v = parseFloat(inp.value.replace(',', '.'));
        if (v >= 0.5 && v <= 30) { (r as any)[inp.dataset.k!] = v; draw(); }
      }));
      d.querySelector('.del')!.addEventListener('click', () => { rooms = rooms.filter((o) => o !== r); renderList(); draw(); });
      list.appendChild(d);
    });
  }
  const syncList = () => rooms.forEach((r, i) => {
    const ins = list.children[i]?.querySelectorAll<HTMLInputElement>('.dims input');
    if (ins) { ins[0].value = r.w.toFixed(2); ins[1].value = r.h.toFixed(2); }
  });

  // ---------- sürükleme ----------
  const toPlan = (e: PointerEvent) => {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: q.x, y: q.y };
  };
  let drag: { r: Room; mode: 'move' | 'size'; dx: number; dy: number; g?: Element } | null = null;
  svg.addEventListener('pointerdown', (e) => {
    const t = e.target as Element;
    const hd = t.closest('.handle'), rm = t.closest('.room');
    const id = Number((hd || rm)?.getAttribute('data-id'));
    const r = rooms.find((o) => o.id === id); if (!r) return;
    const p = toPlan(e);
    drag = hd ? { r, mode: 'size', dx: r.x + r.w - p.x, dy: r.y + r.h - p.y } : { r, mode: 'move', dx: p.x - r.x, dy: p.y - r.y };
    svg.setPointerCapture(e.pointerId);
    rm?.classList.add('drag');
    topId = r.id;
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = toPlan(e), r = drag.r;
    if (drag.mode === 'move') { r.x = Math.max(0, snap(p.x - drag.dx)); r.y = Math.max(0, snap(p.y - drag.dy)); }
    else { r.w = Math.min(30, Math.max(0.5, snap(p.x + drag.dx - r.x))); r.h = Math.min(30, Math.max(0.5, snap(p.y + drag.dy - r.y))); }
    draw(); syncList();
  });
  const end = () => { drag = null; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  svg.addEventListener('dblclick', (e) => {
    const id = Number((e.target as Element).closest('.room')?.getAttribute('data-id'));
    if (!id) return; rooms = rooms.filter((o) => o.id !== id); renderList(); draw();
  });

  document.getElementById('add')!.addEventListener('click', () => {
    const { w, h } = viewBox();
    const n = rooms.length + 1;
    const r = { id: nextId++, name: n === 1 ? 'Salon' : `Oda ${n}`, x: snap(Math.min(w - 4, 0.6 + (n % 4) * 0.8)), y: snap(Math.min(h - 3.5, 0.6 + (n % 3) * 0.8)), w: 3.5, h: 3.0 };
    rooms.push(r); renderList(); draw();
  });

  // ---------- seçenekler ----------
  const seg = (id: string, key: 'sekil' | 'supurgelik') => {
    const box = document.getElementById(id)!;
    box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      box.querySelectorAll('button').forEach((o) => o.classList.toggle('on', o === b));
      state[key] = b.dataset.v!; draw();
    }));
  };
  seg('o-sekil', 'sekil'); seg('o-supurgelik', 'supurgelik');
  const parkeSel = document.getElementById('o-parke') as HTMLSelectElement;
  parkeSel.addEventListener('change', () => {
    const herring = parkeSel.selectedOptions[0]?.dataset.herring === '1';
    const b = document.querySelector<HTMLButtonElement>(`#o-sekil button[data-v="${herring ? 'balik' : 'duz'}"]`);
    b?.click();
  });
  const kapiOut = document.getElementById('o-kapi')!;
  document.querySelectorAll<HTMLButtonElement>('.stepper button').forEach((b) => b.addEventListener('click', () => {
    state.kapi = Math.max(0, Math.min(20, state.kapi + Number(b.dataset.d))); kapiOut.textContent = String(state.kapi); draw();
  }));
  const pre = new URLSearchParams(location.search).get('parke');
  if (pre) { parkeSel.value = pre; parkeSel.dispatchEvent(new Event('change')); }

  // ---------- hesapla → ad/telefon → sonuç ----------
  const dlg = document.getElementById('lead') as HTMLDialogElement;
  const form = document.getElementById('lead-form') as HTMLFormElement;
  const err = document.getElementById('lead-err')!;

  function summary() {
    const t = totals();
    const sokme = (document.getElementById('o-sokme') as HTMLInputElement).checked;
    const esya = (document.getElementById('o-esya') as HTMLInputElement).checked;
    const lines = [
      `Parke: ${parkeSel.value || 'Henüz bilmiyor'}`,
      `Döşeme: ${state.sekil === 'balik' ? 'Balıksırtı' : 'Düz'} (fire %${Math.round(t.fire * 100)})`,
      `Süpürgelik: ${state.supurgelik}`,
      `Kapı sayısı: ${state.kapi}`,
      `Eski zemin sökülecek: ${sokme ? 'Evet' : 'Hayır'}`,
      `Ev eşyalı: ${esya ? 'Evet' : 'Hayır'}`,
      '',
      `Net alan: ${fmt(t.area, 2)} m² (${t.parts} ayrı alan)`,
      `Fire dahil sipariş: ${fmt(t.order, 2)} m²`,
      `Süpürgelik: ${fmt(t.skirt, 1)} m`,
      '',
      'Odalar:',
      ...rooms.map((r) => `- ${r.name}: ${fmt(r.w, 2)} × ${fmt(r.h, 2)} m = ${fmt(r.w * r.h, 2)} m²`),
    ];
    return { t, text: lines.join('\n'), sokme };
  }

  document.getElementById('calc')!.addEventListener('click', () => {
    if (!rooms.length) { live.textContent = 'Önce oda ekleyin'; return; }
    err.textContent = '';
    dlg.showModal();
    (form.querySelector('input[name=ad]') as HTMLInputElement).focus();
  });

  form.addEventListener('submit', async (e) => {
    const sub = (e as SubmitEvent).submitter as HTMLButtonElement | null;
    if (sub?.value === 'cancel') return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (!d.ad?.trim() || (d.telefon || '').replace(/\D/g, '').length < 10 || !d.ilce) {
      err.textContent = 'Lütfen adınızı, telefonunuzu ve ilçenizi yazın.'; return;
    }
    const { t, text, sokme } = summary();
    const btn = document.getElementById('lead-go') as HTMLButtonElement;
    btn.disabled = true; btn.textContent = 'Hesaplanıyor…';
    let sent = false;
    try {
      const r = await fetch('/api/teklif', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ad: d.ad, telefon: d.telefon, ilce: d.ilce, website: d.website,
          is: sokme ? 'Parke değişimi' : 'Yeni parke döşeme', m2: String(Math.round(t.area)),
          parke: parkeSel.value, kaynak: 'hesaplama', hesap: text,
        }),
      });
      sent = r.ok;
      if (sent) (window as any).gtag?.('event', 'conversion', { send_to: 'AW-447472409/g0b_CPz7_c0dEJnGr9UB', value: 1.0, currency: 'TRY' });
    } catch { /* sonuç yine gösterilir, WhatsApp seçeneği sunulur */ }
    btn.disabled = false; btn.textContent = 'Sonucu göster';
    dlg.close();
    showResult(t, text, d.ad, sent);
  });

  function showResult(t: ReturnType<typeof totals>, text: string, ad: string, sent: boolean) {
    const box = document.getElementById('result')!;
    box.hidden = false;
    document.getElementById('r-title')!.textContent = `${ad.split(' ')[0]}, parke ihtiyacınız`;
    const n = (v: string, l: string) => `<div class="n"><b>${v}</b><span>${l}</span></div>`;
    document.getElementById('r-nums')!.innerHTML =
      n(`${fmt(t.area)} m²`, 'Net döşeme alanı') +
      n(`${fmt(t.order)} m²`, `Fire dahil sipariş (%${Math.round(t.fire * 100)})`) +
      n(t.skirt ? `${fmt(t.skirt)} m` : '—', 'Süpürgelik') +
      n(String(state.kapi), 'Kapı / eşik profili');
    document.getElementById('r-rooms')!.textContent = rooms.map((r) => `${r.name} ${fmt(r.w * r.h)} m²`).join(' · ');
    // Sabit metin (kullanıcı verisi yok), bu yüzden innerHTML güvenli.
    document.getElementById('r-note')!.innerHTML = sent
      ? '<b>Ölçüleriniz ustamıza ulaştı.</b> Çalışma saatleri içinde <b>arayıp</b> seçtiğiniz parkeye göre <b>fiyatı söyleyeceğiz</b>; net fiyatı <b>yerinde keşifte</b> veriyoruz. Parke paketle satıldığı için sipariş, <b>paket metrekaresine göre yukarı yuvarlanır</b>.'
      : '<b>Hesabınız hazır</b>, ama ölçüleriniz bize şu an iletilemedi. Aşağıdaki <b>WhatsApp</b> düğmesiyle aynı bilgileri tek tıkla gönderebilirsiniz.';
    (document.getElementById('r-wa') as HTMLAnchorElement).href = waHref(`Merhaba, sitedeki hesaplamayı yaptım.\n${text}`);
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  addEventListener('resize', () => draw());
  renderList(); draw();
}
