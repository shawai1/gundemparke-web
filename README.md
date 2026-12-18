# GÜNDEM PARKE

[gundemparke.com](https://gundemparke.com) sitesinin kaynak kodu. Astro ile üretilen statik site, Cloudflare Worker üzerinden yayınlanır.

- `web/`: site ve teklif formunun Worker'ı (`web/worker/index.js`)
- `pipeline/`: oda görsellerini üreten Python betikleri (`GEMINI_API_KEY` ister, `.env` dosyasından okunur)
- `site/`: ilk prototip

## Çalıştırma

```sh
cd web
npm install
npm run dev
```

Kendi hesabınızda yayınlamak için `web/wrangler.jsonc` içindeki alan adını ve e-posta adreslerini değiştirin.
