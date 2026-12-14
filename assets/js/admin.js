/* ==========================================================================
   admin.js - dashboard admin The Whisky Reserve (PROTOTYPE).
   Tanpa server: pesanan, produk, dan pengaturan disimpan di localStorage browser ini.
   Toko membaca perubahan produk & pengaturan lewat adminOverride() di app.js.
   ========================================================================== */
(() => {
  const T = window.TWR;
  const C = T.C;
  const { rp } = T;
  const CATS = window.TWR_CATEGORIES;

  const KEY = { orders: 'twr_orders', day: 'twr_orders_day', products: 'twr_admin_products', config: 'twr_admin_config', session: 'twr_admin_session' };
  const read = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const LOW = 5; // batas stok menipis
  const DEFAULT_IMG = 'assets/img/products/default.svg?v=07cfa129';

  /* ---------------------------------------------------------------- Ikon tambahan (Lucide, ISC) */
  Object.assign(window.TWR_ICONS, {
    'log-out': '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    'trending-up': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    'trending-down': '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'chart-column': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  });
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(window.TWR_ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;

  /* ---------------------------------------------------------------- Format */
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const startOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const fDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const fDay = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  const fLong = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = (d) => `${pad(d.getHours())}.${pad(d.getMinutes())}`;
  const when = (iso) => {
    const d = new Date(iso);
    const diff = Math.round((startOf(new Date()) - startOf(d)) / 864e5);
    return (diff === 0 ? 'Hari ini' : diff === 1 ? 'Kemarin' : fDate.format(d)) + ', ' + time(d);
  };
  const full = (iso) => { const d = new Date(iso); return fDate.format(d) + ', ' + time(d); };
  const short = (n) => {
    if (n >= 1e9) return 'Rp ' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M';
    if (n >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
    if (n >= 1e3) return 'Rp ' + Math.round(n / 1e3) + ' rb';
    return 'Rp ' + n;
  };
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'produk';
  const waNumber = (hp) => { const d = String(hp || '').replace(/\D/g, ''); return d.startsWith('0') ? '62' + d.slice(1) : d.startsWith('62') ? d : d ? '62' + d : ''; };

  /* ---------------------------------------------------------------- Status pesanan */
  const STATUS = {
    menunggu: { label: 'Menunggu Pembayaran', short: 'Menunggu bayar', next: 'dibayar', action: 'Tandai Dibayar' },
    dibayar: { label: 'Dibayar', short: 'Dibayar', next: 'dikemas', action: 'Mulai Kemas' },
    dikemas: { label: 'Dikemas', short: 'Dikemas', next: 'dikirim', action: 'Kirim Pesanan' },
    dikirim: { label: 'Dikirim', short: 'Dikirim', next: 'selesai', action: 'Tandai Selesai' },
    selesai: { label: 'Selesai', short: 'Selesai', next: null },
    batal: { label: 'Dibatalkan', short: 'Dibatalkan', next: null },
  };
  const FLOW = ['menunggu', 'dibayar', 'dikemas', 'dikirim', 'selesai'];
  const TABS = [
    { id: 'semua', label: 'Semua', has: () => true },
    { id: 'proses', label: 'Perlu diproses', has: (s) => s === 'menunggu' || s === 'dibayar' },
    { id: 'dikemas', label: 'Dikemas', has: (s) => s === 'dikemas' },
    { id: 'dikirim', label: 'Dikirim', has: (s) => s === 'dikirim' },
    { id: 'selesai', label: 'Selesai', has: (s) => s === 'selesai' },
    { id: 'batal', label: 'Dibatalkan', has: (s) => s === 'batal' },
  ];

  /* ---------------------------------------------------------------- Data contoh (random ber-seed) */
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const baseStock = (p) => { const r = rng(hash(p.id))(); return p.badges.includes('low-stock') ? 1 + Math.floor(r * 4) : 6 + Math.floor(r * 35); };

  const PLACES = [
    ['Jl. Kemang Raya No. 18', 'Jakarta Selatan', '12730'], ['Jl. Senopati No. 41', 'Jakarta Selatan', '12190'], ['Jl. Cikini Raya No. 7', 'Jakarta Pusat', '10330'],
    ['Jl. Tanjung Duren Raya No. 22', 'Jakarta Barat', '11470'], ['Jl. Boulevard Raya Blok QA No. 5', 'Jakarta Utara', '14240'], ['Jl. BSD Raya Utama No. 9', 'Tangerang Selatan', '15322'],
    ['Jl. Gading Serpong Boulevard No. 12', 'Tangerang', '15810'], ['Jl. Ahmad Yani No. 30', 'Bekasi', '17144'], ['Jl. Margonda Raya No. 88', 'Depok', '16424'],
    ['Jl. Ir. H. Juanda No. 55', 'Bandung', '40115'], ['Jl. Raya Darmo No. 101', 'Surabaya', '60241'], ['Jl. Sunset Road No. 88', 'Badung', '80361'],
    ['Jl. Gatot Subroto No. 66', 'Medan', '20112'], ['Jl. Pandanaran No. 14', 'Semarang', '50241'], ['Jl. Kaliurang Km 5 No. 3', 'Sleman', '55281'],
  ];
  const NAMES = ['Andi Pratama', 'Budi Santoso', 'Citra Lestari', 'Dimas Saputra', 'Eka Wulandari', 'Fajar Nugroho', 'Gita Permata', 'Hendra Wijaya', 'Indah Puspita', 'Joko Susanto',
    'Kevin Tanoto', 'Laras Ayu', 'Michael Halim', 'Nadia Putri', 'Oscar Gunawan', 'Putri Anjani', 'Rizky Ramadhan', 'Sari Dewi', 'Teddy Kurniawan', 'Vina Amelia',
    'Wahyu Hidayat', 'Yohanes Setiadi', 'Rina Marlina', 'Steven Wijaya', 'Clara Tanuwijaya'];
  const NOTES = ['Tolong dibungkus sebagai hadiah', 'Titip di resepsionis kalau saya tidak di tempat', 'Kirim setelah jam 17.00', 'Mohon dicek segel botolnya'];
  const NEAR = /Jakarta|Tangerang|Bekasi|Depok|Bogor/;
  // Jadwal pesanan contoh hari ini (jam, menit, status akhir). Pesanan muncul bertahap sesuai jam.
  const TODAY = [[6, 50, 'dikemas'], [8, 40, 'dibayar'], [10, 15, 'dibayar'], [12, 30, 'menunggu'], [15, 10, 'menunggu'], [18, 45, 'menunggu'], [20, 30, 'menunggu']];
  // Pesanan kemarin malam yang belum diproses, supaya pagi hari pun selalu ada pekerjaan
  const LAST_NIGHT = [[21 * 60 + 20, 'dibayar'], [22 * 60 + 35, 'menunggu']];

  function seedOrders() {
    const r = rng(20261214);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const digits = (n) => Array.from({ length: n }, () => Math.floor(r() * 10)).join('');
    const between = (a, b) => a + Math.floor(r() * (b - a + 1));
    const main = T.P.filter((p) => !['mixers', 'glassware'].includes(p.category));
    const extras = T.P.filter((p) => ['mixers', 'glassware'].includes(p.category));
    const weights = main.map((p) => Math.pow(p.popularity || 50, 3));
    const sum = weights.reduce((a, b) => a + b, 0);
    const pickMain = () => { let x = r() * sum; for (let i = 0; i < main.length; i++) { x -= weights[i]; if (x <= 0) return main[i]; } return main[main.length - 1]; };
    const people = NAMES.map((nama) => { const [jalan, kota, kodepos] = pick(PLACES); return { nama, hp: '08' + pick(['11', '12', '13', '21', '52', '57', '77', '78', '95', '96']) + digits(8), email: nama.toLowerCase().replace(/\s+/g, '.') + '@email.com', alamat: jalan, kota, kodepos }; });
    const pays = C.payments;
    const payFor = () => { const x = r(); return x < 0.45 ? pays[0] : x < 0.7 ? pays[1] : x < 0.85 ? pays[2] : pays[3]; };
    const MIN = 6e4;

    const build = (t, status, fast) => {
      const pelanggan = pick(people);
      const items = [];
      const n = r() < 0.55 ? 1 : r() < 0.8 ? 2 : 3;
      while (items.length < n) {
        const p = pickMain();
        if (items.some((i) => i.id === p.id)) continue;
        const qty = r() < 0.85 ? 1 : 2;
        items.push({ id: p.id, name: p.name, image: p.image, volume: p.volume, qty, total: T.finalPrice(p) * qty });
      }
      if (extras.length && r() < 0.25) { const e = pick(extras); const qty = between(1, 3); items.push({ id: e.id, name: e.name, image: e.image, volume: e.volume, qty, total: T.finalPrice(e) * qty }); }
      const subtotal = items.reduce((a, i) => a + i.total, 0);
      const diskon = r() < 0.15 ? Math.round(subtotal * 0.1) : 0;
      const ship = NEAR.test(pelanggan.kota) ? (r() < 0.5 ? C.shipping[0] : C.shipping[1]) : C.shipping[2];
      const pay = payFor();
      const no = `TWR-${String(t.getFullYear()).slice(2)}${pad(t.getMonth() + 1)}${pad(t.getDate())}-${between(1000, 9999)}`;
      const riwayat = [{ status: 'menunggu', waktu: t.getTime() }];
      let at = t.getTime();
      const step = (s, min, max) => { at += between(min, max) * MIN; riwayat.push({ status: s, waktu: at }); };
      if (status === 'batal') step('batal', 360, 1200);
      else {
        const target = FLOW.indexOf(status);
        if (target >= 1) step('dibayar', fast ? 5 : 10, fast ? 20 : 90);
        if (target >= 2) step('dikemas', fast ? 10 : 60, fast ? 30 : 240);
        if (target >= 3) step('dikirim', ship.id === 'reguler' ? 600 : 30, ship.id === 'reguler' ? 1200 : 180);
        if (target >= 4) step('selesai', ship.id === 'reguler' ? 2880 : 60, ship.id === 'reguler' ? 5760 : 240);
      }
      const code = ship.id === 'reguler' ? 'CGK' + digits(10) : 'GK-' + digits(4) + pick(['A', 'B', 'K', 'R', 'X']);
      const rencana = riwayat.map((h) => ({ status: h.status, waktu: new Date(h.waktu).toISOString() }));
      return {
        // rencana = jalannya status sepanjang hari; status yang tampil dihitung dari jam sekarang (lihat live())
        seed: true, no, tanggal: t.toISOString(), status, resi: '', kodeResi: code, catatan: r() < 0.2 ? pick(NOTES) : '',
        rencana, riwayat: rencana,
        pelanggan: { ...pelanggan }, items, subtotal, diskon, ongkir: ship.price, total: subtotal - diskon + ship.price,
        pembayaran: { id: pay.id, name: pay.name }, pengiriman: { id: ship.id, name: ship.name, courier: ship.courier, eta: ship.eta, price: ship.price },
      };
    };

    const d0 = startOf(new Date());
    const out = [];
    for (let d = 59; d >= 0; d--) {
      const day = new Date(d0); day.setDate(d0.getDate() - d);
      let slots;
      if (d === 0) slots = TODAY.map(([h, m, s]) => [h * 60 + m, s]);
      else {
        const n = Math.floor(1 + ((59 - d) / 59) * 0.7 + r() * 1.2) + ([5, 6].includes(day.getDay()) && r() < 0.6 ? 1 : 0);
        slots = Array.from({ length: n }, () => [480 + Math.floor(r() * 720), null]).sort((a, b) => a[0] - b[0]);
        if (d === 1) slots.push(...LAST_NIGHT);
      }
      slots.forEach(([min, fixed], i) => {
        const t = new Date(day); t.setMinutes(min);
        let status = fixed || (d === 1 ? (r() < 0.5 ? 'dikirim' : 'dikemas') : d <= 3 ? (r() < 0.55 ? 'dikirim' : 'selesai') : 'selesai');
        if ((d === 6 || d === 19) && i === 0) status = 'batal';
        out.push(build(t, status, d === 0));
      });
    }
    return out;
  }

  /* Status pesanan contoh mengikuti jam sekarang, selama belum diubah admin */
  function live(o) {
    if (!o.seed || o.diubah || !Array.isArray(o.rencana)) return o;
    const now = Date.now();
    const done = o.rencana.filter((h) => Date.parse(h.waktu) <= now);
    o.riwayat = done.length ? done : [o.rencana[0]];
    o.status = o.riwayat[o.riwayat.length - 1].status;
    o.resi = FLOW.indexOf(o.status) >= 3 ? o.kodeResi : '';
    return o;
  }

  /* Pesanan tersimpan + data contoh hari ini. Data contoh dibuat ulang tiap ganti hari, supaya "hari ini" selalu terisi. */
  const valid = (o) => o && typeof o.no === 'string' && !isNaN(Date.parse(o.tanggal)) && STATUS[o.status] && Array.isArray(o.items) && typeof o.total === 'number' && o.pelanggan && typeof o.pelanggan === 'object';
  function loadOrders() {
    let list = read(KEY.orders, []);
    list = Array.isArray(list) ? list.filter(valid) : [];
    list.forEach((o) => { if (!Array.isArray(o.riwayat) || !o.riwayat.length) o.riwayat = [{ status: o.status, waktu: o.tanggal }]; });
    const today = dayKey(new Date());
    if (read(KEY.day, '') !== today || !list.some((o) => o.seed)) {
      list = [...seedOrders(), ...list.filter((o) => !o.seed)];
      write(KEY.orders, list);
      write(KEY.day, today);
    }
    return list.map(live);
  }

  /* ---------------------------------------------------------------- Produk */
  const productData = () => {
    const d = read(KEY.products, {});
    return { edits: d && typeof d.edits === 'object' && d.edits ? d.edits : {}, added: Array.isArray(d && d.added) ? d.added : [], deleted: Array.isArray(d && d.deleted) ? d.deleted : [] };
  };
  const toItem = (p, addedIds) => ({
    id: p.id, name: p.name, brand: p.brand, category: p.category, subcategory: p.subcategory, price: p.price, salePrice: p.salePrice || null,
    stock: typeof p.stock === 'number' ? p.stock : baseStock(p), volume: p.volume || '', abv: p.abv ?? null, age: p.age ?? null, country: p.country || '', region: p.region || '', cask: p.cask || '',
    badges: (p.badges || []).filter((b) => b !== 'sale'), tasting: p.tasting || null, description: p.description || '', image: p.image, sizes: !!p.sizes, mine: addedIds.includes(p.id),
  });
  const blank = () => ({ id: null, name: '', brand: '', category: 'whisky', subcategory: 'scotch-single-malt', price: '', salePrice: '', stock: '', volume: '700ml', abv: '', age: '', country: '', region: '', cask: '', badges: ['new'], nose: '', palate: '', finish: '', description: '', image: DEFAULT_IMG });
  const SAMPLE = {
    name: 'Glenmorangie 10 Years The Original', brand: 'Glenmorangie', category: 'whisky', subcategory: 'scotch-single-malt', price: 1150000, salePrice: 990000, stock: 12,
    volume: '700ml', abv: 40, age: 10, country: 'Scotland', region: 'Highlands', cask: 'Bourbon cask', badges: ['new'],
    nose: 'Jeruk, persik, vanila', palate: 'Krim, madu, jeruk manis', finish: 'Bersih, sedikit almond',
    description: 'Highland malt yang lembut dan cerah, dimatangkan di cask bourbon. Jeruk dan vanila tampil jelas, jadi pilihan aman untuk yang baru mulai mengenal single malt.',
  };

  /* Foto dikecilkan dulu (maks. ±800px, target <150 KB), karena localStorage hanya muat ±5 MB */
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const draw = (scale, q) => {
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * scale));
          c.height = Math.max(1, Math.round(img.naturalHeight * scale));
          const x = c.getContext('2d');
          x.fillStyle = '#F0F0F0';
          x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          const webp = c.toDataURL('image/webp', q);
          return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', q); // Safari lama tidak bisa menulis WebP
        };
        let scale = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
        let q = 0.82;
        let out = draw(scale, q);
        while (out.length > 200000 && q > 0.45) { q -= 0.12; out = draw(scale, q); }
        while (out.length > 200000 && scale > 0.3) { scale *= 0.8; out = draw(scale, 0.6); }
        resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('gambar')); };
      img.src = url;
    });
  }

  /* ---------------------------------------------------------------- Template WhatsApp */
  const waText = (o) => {
    const n = o.pelanggan.nama.split(' ')[0];
    const total = rp(o.total);
    return {
      menunggu: `Halo ${n}, terima kasih sudah berbelanja di The Whisky Reserve.\n\nPesanan ${o.no} sebesar ${total} sudah kami terima dan menunggu pembayaran (${o.pembayaran.name}). Setelah membayar, balas pesan ini dengan bukti pembayarannya ya.`,
      dibayar: `Halo ${n}, pembayaran untuk pesanan ${o.no} sebesar ${total} sudah kami terima. Terima kasih! Pesananmu segera kami kemas.`,
      dikemas: `Halo ${n}, pesanan ${o.no} sedang kami kemas dengan aman. Kami kabari lagi begitu paketnya dikirim.`,
      dikirim: `Halo ${n}, pesanan ${o.no} sudah dikirim lewat ${o.pengiriman.name} (${o.pengiriman.courier}).\nNomor resi: ${o.resi || '-'}\n\nPaket hanya diserahkan ke penerima berusia 21 tahun ke atas, siapkan kartu identitas ya.`,
      selesai: `Halo ${n}, pesanan ${o.no} sudah sampai. Terima kasih sudah berbelanja di The Whisky Reserve, sampai jumpa di pesanan berikutnya.`,
      batal: `Halo ${n}, pesanan ${o.no} sudah kami batalkan. Kalau ada pertanyaan atau ingin memesan ulang, balas pesan ini ya.`,
    }[o.status];
  };

  /* ---------------------------------------------------------------- Komponen utama */
  document.addEventListener('alpine:init', () => Alpine.data('admin', () => ({
    STATUS, FLOW, TABS, CATS, LOW, DEFAULT_IMG, rp, short, when, full,
    authed: !!read(KEY.session, null),
    login: { email: 'admin@thewhiskyreserve.id', password: 'demo1234', error: '' },
    view: 'ringkasan',
    now: Date.now(),
    orders: [],
    items: [],
    // pesanan
    tab: 'proses', q: '', limit: 20, cur: null, resi: '', resiErr: '',
    // ringkasan
    range: 7,
    // produk
    pq: '', pcat: '', plow: false, form: null, err: {}, busy: false,
    // pengaturan
    promo: { code: C.promoCode.code, percent: C.promoCode.percent, err: '' },
    ship: Object.fromEntries(C.shipping.map((s) => [s.id, s.price])),
    shipErr: '',
    // dialog konfirmasi
    ask: null,
    printing: null,
    known: new Set(),

    init() {
      this.orders = loadOrders();
      this.orders.forEach((o) => this.known.add(o.no));
      this.loadItems();
      const route = () => { const v = location.hash.slice(1); this.view = ['ringkasan', 'pesanan', 'produk', 'pengaturan'].includes(v) ? v : 'ringkasan'; this.cur = null; this.form = null; };
      route();
      window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
      this.$watch('view', () => { document.title = this.title + ' | Admin The Whisky Reserve'; });
      document.title = this.title + ' | Admin The Whisky Reserve';
      this.$watch('tab', () => { this.limit = 20; });
      this.$watch('q', () => { this.limit = 20; });
      // Pesanan baru dari tab toko (browser yang sama) masuk tanpa refresh
      window.addEventListener('storage', (e) => { if (e.key === KEY.orders || e.key === null) this.refresh(true); });
      setInterval(() => this.refresh(false), 30000); // pesanan contoh bergerak sesuai jam
      const flash = sessionStorage.getItem('twr_admin_flash');
      if (flash) { sessionStorage.removeItem('twr_admin_flash'); setTimeout(() => this.$store.ui.notify(flash), 300); }
    },

    refresh(announce) {
      const list = loadOrders();
      const fresh = list.filter((o) => !o.seed && !this.known.has(o.no));
      list.forEach((o) => this.known.add(o.no));
      this.orders = list;
      this.now = Date.now();
      if (this.cur) this.cur = list.find((o) => o.no === this.cur.no) || null;
      if (announce && fresh.length) {
        const o = fresh[fresh.length - 1];
        this.$store.ui.notify(`Pesanan baru ${o.no} dari ${o.pelanggan.nama}`, { label: 'Lihat', run: () => { this.$store.ui.toast.show = false; this.openOrder(o.no); } });
      }
    },

    /* ---------- Login ---------- */
    signIn() {
      if (!this.login.email.trim() || !this.login.password) { this.login.error = 'Isi email dan kata sandi. Untuk demo, isian apa pun diterima.'; return; }
      write(KEY.session, { email: this.login.email.trim(), at: new Date().toISOString() });
      this.authed = true;
      this.login.error = '';
      this.$nextTick(() => { const h = document.querySelector('#main h1'); if (h) h.focus(); });
    },
    signOut() { localStorage.removeItem(KEY.session); this.authed = false; this.cur = null; this.form = null; },

    get title() { return { ringkasan: 'Ringkasan', pesanan: 'Pesanan', produk: 'Produk', pengaturan: 'Pengaturan' }[this.view]; },
    get today() { return fLong.format(new Date(this.now)); },
    get greeting() { const h = new Date(this.now).getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; },

    /* ---------- Pesanan: turunan ---------- */
    // Pesanan tampil setelah status terakhirnya terjadi (data contoh hari ini muncul bertahap)
    get visible() {
      const now = this.now;
      return this.orders.filter((o) => Date.parse(o.tanggal) <= now + 6e4).sort((a, b) => Date.parse(b.tanggal) - Date.parse(a.tanggal));
    },
    count(tab) { const t = TABS.find((x) => x.id === tab); return this.visible.filter((o) => t.has(o.status)).length; },
    get todo() { return this.count('proses'); },
    get filtered() {
      const t = TABS.find((x) => x.id === this.tab);
      const s = this.q.toLowerCase().replace(/\s+/g, ' ').trim();
      const digits = s.replace(/\D/g, '');
      return this.visible.filter((o) => t.has(o.status) && (!s || o.no.toLowerCase().includes(s) || o.pelanggan.nama.toLowerCase().includes(s) || (digits.length >= 3 && String(o.pelanggan.hp).replace(/\D/g, '').includes(digits))));
    },
    itemCount(o) { return o.items.reduce((n, i) => n + i.qty, 0); },
    thumb(i) { const p = this.items.find((x) => x.id === i.id); return (p && p.image) || i.image || DEFAULT_IMG; },

    /* ---------- Ringkasan ---------- */
    sumIn(from, to) { const list = this.visible.filter((o) => o.status !== 'batal' && Date.parse(o.tanggal) >= from && Date.parse(o.tanggal) < to); return { total: list.reduce((a, o) => a + o.total, 0), count: list.length }; },
    delta(cur, prev) { if (!prev) return null; const pct = Math.round(((cur - prev) / prev) * 100); return { pct: Math.abs(pct), up: pct >= 0 }; },
    get kpi() {
      const now = this.now;
      const d0 = startOf(new Date(now)).getTime();
      const day = 864e5;
      const today = this.sumIn(d0, now + 6e4);
      const yesterday = this.sumIn(d0 - day, now - day);
      const m = this.sumIn(d0 - 29 * day, now + 6e4);
      const mPrev = this.sumIn(d0 - 59 * day, d0 - 29 * day);
      const waiting = this.visible.filter((o) => o.status === 'menunggu').length;
      const paid = this.visible.filter((o) => o.status === 'dibayar').length;
      const low = this.items.filter((p) => p.stock <= LOW);
      return {
        today, todayDelta: this.delta(today.total, yesterday.total),
        month: m, monthDelta: this.delta(m.total, mPrev.total),
        waiting, paid,
        low: low.length, out: low.filter((p) => p.stock === 0).length,
      };
    },
    get chart() {
      const d0 = startOf(new Date(this.now));
      const days = Array.from({ length: this.range }, (_, i) => { const d = new Date(d0); d.setDate(d0.getDate() - (this.range - 1 - i)); return d; });
      const bars = days.map((d, i) => {
        const from = d.getTime();
        const s = this.sumIn(from, from + 864e5);
        const isToday = i === days.length - 1;
        return { key: dayKey(d), total: s.total, count: s.count, today: isToday, label: isToday ? 'Hari ini' : fDay.format(d), short: isToday ? 'Ini' : String(d.getDate()), tick: this.range === 7 || i % 5 === 4 || isToday ? (isToday ? 'Hari ini' : this.range === 7 ? fDay.format(d).split(',')[0] + ' ' + d.getDate() : d.getDate() + '/' + (d.getMonth() + 1)) : '' };
      });
      const top = Math.max(...bars.map((b) => b.total), 1);
      const unit = Math.pow(10, Math.floor(Math.log10(top)));
      const step = [1, 2, 2.5, 5, 10].map((x) => x * unit).find((x) => x * 4 >= top) / 1;
      const max = Math.ceil(top / step) * step;
      const grid = [0, 1, 2, 3, 4].map((k) => (max / 4) * k).filter((v) => v <= max);
      return { bars: bars.map((b) => ({ ...b, h: (b.total / max) * 100 })), grid, max, sum: bars.reduce((a, b) => a + b.total, 0), orders: bars.reduce((a, b) => a + b.count, 0) };
    },
    get bestSellers() {
      const from = startOf(new Date(this.now)).getTime() - 29 * 864e5;
      const agg = {};
      this.visible.filter((o) => o.status !== 'batal' && Date.parse(o.tanggal) >= from).forEach((o) => o.items.forEach((i) => {
        const a = agg[i.id] || (agg[i.id] = { id: i.id, name: i.name, image: '', qty: 0, total: 0 });
        a.qty += i.qty; a.total += i.total; a.image = this.thumb(i);
      }));
      return Object.values(agg).sort((a, b) => b.qty - a.qty || b.total - a.total).slice(0, 5);
    },
    get lowStock() { return this.items.filter((p) => p.stock <= LOW).sort((a, b) => a.stock - b.stock).slice(0, 6); },

    /* ---------- Pesanan: aksi ---------- */
    openOrder(no) { this.form = null; this.cur = this.orders.find((o) => o.no === no) || null; this.resi = ''; this.resiErr = ''; },
    closeOrder() { this.cur = null; },
    mutate(no, fn) {
      const list = loadOrders();
      const o = list.find((x) => x.no === no);
      if (!o) { this.$store.ui.notify('Pesanan tidak ditemukan. Muat ulang halaman.'); return; }
      o.diubah = true;
      fn(o);
      if (!write(KEY.orders, list)) { this.$store.ui.notify('Gagal menyimpan. Penyimpanan browser penuh.'); return; }
      this.orders = list;
      this.now = Date.now();
      this.cur = list.find((x) => x.no === no);
    },
    advance() {
      const o = this.cur;
      const next = STATUS[o.status].next;
      if (!next) return;
      if (next === 'dikirim' && !this.resi.trim()) { this.resiErr = 'Isi nomor resi atau kode booking kurir'; this.$refs.resi && this.$refs.resi.focus(); return; }
      const stamp = new Date().toISOString();
      this.mutate(o.no, (x) => { x.status = next; x.riwayat.push({ status: next, waktu: stamp }); if (next === 'dikirim') x.resi = this.resi.trim().toUpperCase(); });
      this.resi = ''; this.resiErr = '';
      this.$store.ui.notify(`${o.no}: ${STATUS[next].label}`, { label: 'Kabari pelanggan', run: () => { this.$store.ui.toast.show = false; window.open(this.waLink(this.cur), '_blank', 'noopener'); } });
    },
    cancelOrder() {
      const o = this.cur;
      this.confirm({ title: `Batalkan pesanan ${o.no}?`, text: 'Status berubah menjadi Dibatalkan dan pesanan tidak bisa diproses lagi.', ok: 'Ya, Batalkan', danger: true, run: () => {
        const stamp = new Date().toISOString();
        this.mutate(o.no, (x) => { x.status = 'batal'; x.riwayat.push({ status: 'batal', waktu: stamp }); });
        this.$store.ui.notify(`Pesanan ${o.no} dibatalkan`);
      } });
    },
    waLink(o) { return `https://wa.me/${waNumber(o.pelanggan.hp)}?text=${encodeURIComponent(waText(o))}`; },
    stepTime(o, s) { const h = [...o.riwayat].reverse().find((x) => x.status === s); return h ? when(h.waktu) : ''; },
    printInvoice() { this.printing = this.cur; this.$nextTick(() => { window.print(); }); },

    /* ---------- Produk ---------- */
    loadItems() { const ids = productData().added.map((a) => a.id); this.items = T.P.map((p) => toItem(p, ids)); },
    catName(id) { const c = CATS.find((x) => x.id === id); return c ? c.short || c.name : id; },
    subName(cat, sub) { const c = CATS.find((x) => x.id === cat); const s = c && c.subs.find((x) => x.id === sub); return s ? s.name : ''; },
    subsOf(cat) { const c = CATS.find((x) => x.id === cat); return c ? c.subs : []; },
    get brands() { return [...new Set(this.items.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'id')); },
    get countries() { return [...new Set(this.items.map((p) => p.country).filter(Boolean))].sort(); },
    get shownItems() {
      const s = this.pq.toLowerCase().trim();
      return this.items.filter((p) => (!this.pcat || p.category === this.pcat) && (!this.plow || p.stock <= LOW) && (!s || (p.name + ' ' + p.brand).toLowerCase().includes(s)))
        .sort((a, b) => (this.plow ? a.stock - b.stock : 0) || (b.mine - a.mine) || a.name.localeCompare(b.name, 'id'));
    },
    newProduct() { this.err = {}; this.form = blank(); },
    editProduct(p) {
      this.err = {};
      this.form = { ...blank(), ...p, salePrice: p.salePrice || '', abv: p.abv ?? '', age: p.age ?? '', badges: [...p.badges], nose: p.tasting ? p.tasting.nose : '', palate: p.tasting ? p.tasting.palate : '', finish: p.tasting ? p.tasting.finish : '' };
    },
    fillSample() { this.err = {}; Object.assign(this.form, SAMPLE, { badges: [...SAMPLE.badges] }); },
    setCategory(id) { this.form.category = id; this.form.subcategory = this.subsOf(id)[0].id; },
    async pickImage(e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|gif)$/i.test(file.name)) { this.err.image = 'Pilih file gambar (JPG, PNG, atau WebP)'; return; }
      this.busy = true;
      try { this.form.image = await shrink(file); this.err.image = ''; } catch (x) { this.err.image = 'Foto tidak bisa dibaca. Coba foto lain, misalnya format JPG.'; }
      this.busy = false;
    },
    checkForm() {
      const f = this.form;
      const e = {};
      const n = (v) => (v === '' || v === null ? NaN : Number(v));
      if (f.name.trim().length < 3) e.name = 'Isi nama produk, minimal 3 huruf';
      if (!f.brand.trim()) e.brand = 'Isi nama brand';
      if (!(n(f.price) > 0)) e.price = 'Isi harga jual, misalnya 1250000';
      if (f.salePrice !== '' && f.salePrice !== null && !(n(f.salePrice) > 0 && n(f.salePrice) < n(f.price))) e.salePrice = 'Harga promo harus lebih kecil dari harga normal';
      if (!(Number.isInteger(n(f.stock)) && n(f.stock) >= 0)) e.stock = 'Isi jumlah stok (angka bulat, 0 kalau habis)';
      if (f.description.trim().length < 20) e.description = 'Tulis deskripsi singkat, minimal 20 huruf';
      if (f.abv !== '' && !(n(f.abv) >= 0 && n(f.abv) <= 100)) e.abv = 'ABV antara 0 dan 100';
      if (f.age !== '' && !(Number.isInteger(n(f.age)) && n(f.age) >= 0 && n(f.age) <= 80)) e.age = 'Umur dalam tahun, misalnya 12';
      this.err = e;
      const first = Object.keys(e)[0];
      if (first) { if (['salePrice', 'abv', 'age'].includes(first)) this.$refs.more.open = true; this.$nextTick(() => { const el = document.querySelector(`[name=pf-${first}]`); if (el) el.focus(); }); }
      return !first;
    },
    saveProduct() {
      if (this.busy || !this.checkForm()) return;
      const f = this.form;
      const num = (v) => (v === '' || v === null ? null : Number(v));
      const raw = {
        name: f.name.trim(), brand: f.brand.trim(), category: f.category, subcategory: f.subcategory, price: num(f.price), salePrice: num(f.salePrice), stock: num(f.stock),
        volume: f.volume.trim() || '700ml', abv: num(f.abv), age: num(f.age), country: f.country.trim() || 'Lainnya', region: f.region.trim(), cask: f.cask.trim(),
        badges: f.badges, description: f.description.trim(), image: f.image || DEFAULT_IMG,
        tasting: f.nose || f.palate || f.finish ? { nose: f.nose.trim(), palate: f.palate.trim(), finish: f.finish.trim() } : null,
      };
      const data = productData();
      const isNew = !f.id;
      let id = f.id;
      if (isNew) {
        const base = slug(raw.name);
        id = base;
        for (let i = 2; this.items.some((p) => p.id === id) || data.deleted.includes(id); i++) id = base + '-' + i;
        data.added.push({ id, ...raw });
      } else if (data.added.some((a) => a.id === id)) {
        data.added = data.added.map((a) => (a.id === id ? { id, ...raw } : a));
      } else data.edits[id] = raw;
      if (!write(KEY.products, data)) { this.err.save = 'Penyimpanan browser penuh. Pakai foto yang lebih kecil atau hapus beberapa produk tambahan.'; return; }
      const item = toItem({ id, ...raw, salePrice: raw.salePrice && raw.salePrice < raw.price ? raw.salePrice : null, sizes: !isNew && this.items.find((p) => p.id === id).sizes }, data.added.map((a) => a.id));
      if (isNew) this.items.unshift(item); else this.items = this.items.map((p) => (p.id === id ? item : p));
      this.form = null;
      this.$store.ui.notify('Tersimpan. Perubahan langsung terlihat di toko', { label: 'Lihat di toko', run: () => { this.$store.ui.toast.show = false; window.open('product.html?id=' + id, '_blank', 'noopener'); } });
    },
    deleteProduct(p) {
      this.confirm({ title: `Hapus ${p.name}?`, text: p.mine ? 'Produk tambahan ini dihapus dari katalog dan dari toko.' : 'Produk tidak tampil lagi di toko. Bisa dikembalikan lewat Reset data demo di Pengaturan.', ok: 'Hapus Produk', danger: true, run: () => {
        const data = productData();
        if (data.added.some((a) => a.id === p.id)) data.added = data.added.filter((a) => a.id !== p.id);
        else { if (!data.deleted.includes(p.id)) data.deleted.push(p.id); delete data.edits[p.id]; }
        write(KEY.products, data);
        this.items = this.items.filter((x) => x.id !== p.id);
        this.form = null;
        this.$store.ui.notify(`${p.name} dihapus dari toko`);
      } });
    },
    stockLabel(p) { return p.stock === 0 ? 'Habis' : p.stock <= LOW ? 'Menipis' : ''; },

    /* ---------- Pengaturan ---------- */
    saveConfig(part) {
      const cfg = read(KEY.config, {}) || {};
      if (part === 'promo') {
        const code = String(this.promo.code).trim().toUpperCase();
        const pct = Number(this.promo.percent);
        if (!/^[A-Z0-9]{3,20}$/.test(code)) { this.promo.err = 'Kode 3-20 karakter, hanya huruf dan angka'; return; }
        if (!(Number.isInteger(pct) && pct >= 1 && pct <= 90)) { this.promo.err = 'Diskon antara 1 dan 90 persen'; return; }
        this.promo.err = ''; this.promo.code = code;
        cfg.promoCode = { code, percent: pct };
      } else {
        const bad = C.shipping.find((s) => !(Number(this.ship[s.id]) >= 0 && Number.isFinite(Number(this.ship[s.id])) && this.ship[s.id] !== ''));
        if (bad) { this.shipErr = `Isi ongkir ${bad.name} dengan angka, 0 kalau gratis`; return; }
        this.shipErr = '';
        cfg.shipping = Object.fromEntries(C.shipping.map((s) => [s.id, Number(this.ship[s.id])]));
      }
      write(KEY.config, cfg);
      this.$store.ui.notify(part === 'promo' ? `Kode ${cfg.promoCode.code} aktif di toko` : 'Ongkir baru berlaku di checkout');
    },
    resetDemo() {
      this.confirm({ title: 'Reset semua data demo?', text: 'Pesanan, perubahan produk, dan pengaturan kembali ke kondisi awal. Pesanan dari checkout ikut terhapus.', ok: 'Reset Data', danger: true, run: () => {
        [KEY.orders, KEY.day, KEY.products, KEY.config].forEach((k) => localStorage.removeItem(k));
        sessionStorage.setItem('twr_admin_flash', 'Data demo sudah kembali ke kondisi awal');
        location.reload();
      } });
    },

    /* ---------- Dialog konfirmasi (pengganti confirm() bawaan browser) ---------- */
    confirm(opts) { this.ask = opts; },
    answer(yes) { const a = this.ask; this.ask = null; if (yes && a) a.run(); },
  })));

  window.TWRA = { sprite };
})();
