# ecommerceminuman

Prototype toko online The Whisky Reserve: HTML, Tailwind CSS, dan Alpine.js, tanpa build step. Harga, stok, dan rating adalah data ilustrasi.

Demo: https://demo.ricksitestudio.com

## Menjalankan

Buka `index.html` di browser, atau jalankan server statis di folder ini.

## Yang sering diubah

| File | Isi |
|---|---|
| `assets/data/config.js` | Nomor WhatsApp, alamat, jam buka, ongkir, kode promo |
| `assets/data/products.js` | Produk. Ganti foto lewat field `image` |
| `assets/data/guides.js` | Artikel panduan |
| `assets/css/theme.css` | Warna, font, dan komponen |

Semua isi `assets/data/` terbaca publik di browser. Jangan menaruh password atau API key di sana.

Tailwind CDN mati secara default, dan class yang dipakai sudah ada di `assets/css/utilities.css`. Saat menambah class baru, ubah `tailwindCdn` menjadi `true` di `config.js`.
