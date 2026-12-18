// Cloudflare Worker: site statik dosyalardan (dist/) sunulur; yalnızca /api/* buraya gelir
// (wrangler.jsonc → assets.run_worker_first).
//
// POST /api/teklif → teklif formunu e-posta olarak iletir.
// E-posta için Cloudflare Email Routing gerekir: alan adı Cloudflare'de olmalı, hedef adres doğrulanmalı,
// wrangler.jsonc'teki "send_email" bağlaması ve MAIL_FROM değişkeni açılmalı. Kurulmadan önce 503 döner;
// sayfa bu durumda müşteriye hazır WhatsApp mesajı önerir.
import { EmailMessage } from 'cloudflare:email';

const FIELDS = { ad: 80, telefon: 20, ilce: 40, is: 40, m2: 6, parke: 60, not: 1000, kaynak: 20, hesap: 4000 };

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const b64 = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const wrap76 = (s) => s.replace(/.{1,76}/g, '$&\r\n');
const oneLine = (s) => s.replace(/[\r\n]+/g, ' ').trim();

async function teklif(request, env) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if ((request.headers.get('content-length') | 0) > 16384) return json(413, { ok: false, error: 'too-large' });

  let data;
  try { data = await request.json(); } catch { return json(400, { ok: false, error: 'json' }); }
  if (data.website) return json(200, { ok: true }); // bal küpü alanı doluysa bottur; sessizce kabul et

  const d = {};
  for (const [k, max] of Object.entries(FIELDS)) d[k] = String(data[k] ?? '').slice(0, max).trim();
  const fromCombo = d.kaynak === 'kombinasyon'; // ana sayfadaki odadan "fiyat almak istiyorum" (ilçe sorulmuyor, m² şart)
  if (!d.ad || d.telefon.replace(/\D/g, '').length < 10 || (!d.ilce && !fromCombo) || (fromCombo && !d.m2) || !d.is) return json(422, { ok: false, error: 'fields' });

  if (!env.TEKLIF_MAIL || !env.MAIL_FROM || !env.MAIL_TO) return json(503, { ok: false, error: 'mail-off' });

  const from = env.MAIL_FROM, to = env.MAIL_TO;
  const domain = from.split('@')[1];
  const fromCalc = d.kaynak === 'hesaplama';
  const subject = fromCombo
    ? `Fiyat isteği: ${oneLine(d.parke || '-')} · ${oneLine(d.m2)} m² · ${oneLine(d.ad)}`
    : `${fromCalc ? 'Hesaplamadan' : 'Yeni teklif'}: ${oneLine(d.ilce)} · ${fromCalc && d.m2 ? `${oneLine(d.m2)} m² · ` : ''}${oneLine(d.ad)}`;
  const kaynak = fromCombo ? 'Ana sayfadaki oda (seçilen kombinasyon için fiyat isteği)' : fromCalc ? 'Parke hesaplama sayfası' : 'Teklif formu';
  const body = [
    `Ad: ${d.ad}`, `Telefon: ${d.telefon}`, `İlçe: ${d.ilce || '-'}`, `İş türü: ${d.is}`,
    `Yaklaşık m²: ${d.m2 || '-'}`, `Parke: ${d.parke || '-'}`, `Kaynak: ${kaynak}`, '',
    ...(d.hesap ? [fromCombo ? 'SEÇİLEN KOMBİNASYON' : 'HESAPLAMA', d.hesap, ''] : []),
    `Not:`, d.not || '-', '',
    `Gönderildi: ${new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}`,
  ].join('\n');

  const raw = [
    `From: =?UTF-8?B?${b64('GÜNDEM PARKE Site')}?= <${from}>`,
    `To: <${to}>`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64(body)),
  ].join('\r\n');

  try {
    await env.TEKLIF_MAIL.send(new EmailMessage(from, to, raw));
  } catch (err) {
    console.error('teklif e-postası gönderilemedi', err);
    return json(502, { ok: false, error: 'mail-failed' });
  }
  return json(200, { ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/teklif') return teklif(request, env);
    if (url.pathname.startsWith('/api/')) return json(404, { ok: false, error: 'not-found' });
    return env.ASSETS.fetch(request);
  },
};
