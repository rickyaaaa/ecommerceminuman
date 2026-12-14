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

## Dashboard admin (prototype)

Buka `/admin.html` (contoh: https://demo.ricksitestudio.com/admin.html). Tidak ada link ke admin dari toko. Login demo menerima isian apa pun.

Isi dashboard: Ringkasan (penjualan, pesanan yang perlu diproses, terlaris, stok menipis), Pesanan (ubah status, nomor resi, chat WhatsApp, cetak invoice), Produk (tambah, edit, hapus, upload foto), dan Pengaturan (kode promo, ongkir, reset data demo).

Cara kerjanya:

- Tanpa server. Semua data disimpan di localStorage browser yang membuka dashboard: `twr_orders`, `twr_admin_products`, `twr_admin_config`. Pesanan dan perubahan **tidak** terlihat di perangkat atau browser lain.
- Pesanan contoh dibuat otomatis setiap hari dan statusnya bergerak mengikuti jam. Datanya sama di semua perangkat.
- Checkout di toko menambah pesanan ke dashboard. Kalau toko dan dashboard dibuka di browser yang sama, pesanan muncul di dashboard tanpa perlu refresh.
- Perubahan produk dan pengaturan diterapkan ke toko oleh `adminOverride()` di `assets/js/app.js`. Kalau localStorage kosong, toko tampil persis seperti data di `assets/data/`.
- Reset: Pengaturan > Reset Data Demo. Bisa juga dengan menghapus data situs di browser.

Yang belum ada: login sungguhan, database, sinkron lintas perangkat, multi-admin, dan notifikasi pesanan. Semua itu butuh backend di tahap berikutnya.

## Deploy

```bash
node tools/version.mjs  # perbarui versi gambar, CSS, dan JS
git add -A && git commit -m "..." && git push
bash tools/deploy.sh    # unggah commit terakhir ke demo.ricksitestudio.com
```

`deploy.sh` memakai login SSH di komputer masing-masing. Tidak ada password atau key di repo ini. Jangan mengedit file langsung di server, karena deploy berikutnya akan menimpanya.

Situs ini disembunyikan dari Google karena masih demo. Saat situs final tayang, hapus baris `X-Robots-Tag` di `.htaccess` dan baris `<meta name="robots">` di tiap halaman.

Desain gelap yang pertama tersimpan di tag `v1-premium`.
