/* Data toko. Ganti [PLACEHOLDER] di sini, otomatis berubah di semua halaman. */
window.TWR_CONFIG = {
  name: 'The Whisky Reserve',
  // true = muat Tailwind CDN. Nyalakan kalau menambah kelas Tailwind baru di HTML (situs jadi lebih berat di HP).
  tailwindCdn: false,
  // Nomor WhatsApp format internasional tanpa "+", mis. '6281234567890'.
  // Selama kosong, tombol WA membuka WhatsApp dengan pesan siap kirim tanpa nomor tujuan.
  whatsapp: '',
  whatsappLabel: '[NOMOR WHATSAPP]',
  email: '[EMAIL]',
  kota: '[KOTA]',
  alamat: '[ALAMAT]',
  jam: '[JAM BUKA]',
  tahun: '[TAHUN]',
  instagram: 'https://www.instagram.com/thewhiskyreserve.id/',
  tiktok: '', // URL TikTok. Kosong = tampil sebagai placeholder.
  promoCode: { code: 'WHISKY10', percent: 10 },
  shipping: [
    { id: 'instant', name: 'Instant', courier: 'Gojek / Grab', eta: 'Tiba 1-3 jam, khusus area [KOTA]', price: 45000 },
    { id: 'sameday', name: 'Same Day', courier: 'Gojek / Grab', eta: 'Tiba hari ini untuk pesanan sebelum 14.00', price: 28000 },
    { id: 'reguler', name: 'Reguler', courier: 'JNE', eta: 'Tiba 2-4 hari kerja', price: 22000 },
  ],
  payments: [
    { id: 'transfer', name: 'Transfer Bank', note: 'Nomor rekening tampil setelah pesanan dibuat', icon: 'landmark' },
    { id: 'qris', name: 'QRIS', note: 'Pindai dari aplikasi bank atau e-wallet mana pun', icon: 'qr-code' },
    { id: 'ewallet', name: 'E-wallet', note: 'GoPay, OVO, DANA, ShopeePay', icon: 'wallet' },
    { id: 'whatsapp', name: 'Konfirmasi via WhatsApp', note: 'Tim kami membantu pembayaran lewat chat', icon: 'message-circle' },
  ],
};
