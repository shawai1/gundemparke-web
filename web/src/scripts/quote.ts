// Teklif formu: /api/teklif Worker'ına gönderir. E-posta kurulmamışsa ya da istek başarısızsa
// aynı bilgilerle hazır bir WhatsApp mesajı önerir; müşteri hiçbir durumda boşa düşmez.
import { waHref } from '../data/business';

export function initQuoteForm() {
  const form = document.getElementById('quote-form') as HTMLFormElement | null;
  const msg = document.getElementById('form-msg');
  if (!form || !msg) return;

  const toText = (d: Record<string, string>) =>
    [
      'Merhaba, siteden teklif istiyorum.',
      `Ad: ${d.ad}`,
      `Telefon: ${d.telefon}`,
      `İlçe: ${d.ilce}`,
      `İş: ${d.is}`,
      d.m2 && `Yaklaşık m²: ${d.m2}`,
      d.parke && `Parke: ${d.parke}`,
      d.not && `Not: ${d.not}`,
    ].filter(Boolean).join('\n');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const phoneOk = (d.telefon || '').replace(/\D/g, '').length >= 10;
    if (!d.ad?.trim() || !phoneOk || !d.ilce || !d.is) {
      msg.textContent = 'Lütfen ad, telefon, ilçe ve iş türünü doldurun.';
      return;
    }
    const btn = form.querySelector('button[type=submit]') as HTMLButtonElement;
    btn.disabled = true; msg.textContent = 'Gönderiliyor…';
    try {
      const r = await fetch('/api/teklif', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      // Google Ads dönüşümü: teklif formu gönderildi (etiket Base.astro'da yükleniyor)
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-447472409/g0b_CPz7_c0dEJnGr9UB', value: 1.0, currency: 'TRY' });
      msg.textContent = 'Teşekkürler, talebiniz bize ulaştı. Çalışma saatleri içinde sizi arayacağız.';
    } catch {
      msg.innerHTML = '';
      msg.append('Form şu an gönderilemedi. ');
      const a = document.createElement('a');
      a.href = waHref(toText(d)); a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Aynı bilgileri WhatsApp ile gönderin';
      msg.append(a);
    } finally {
      btn.disabled = false;
    }
  });
}
