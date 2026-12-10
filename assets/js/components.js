/* ==========================================================================
   components.js - header, footer, dan semua panel global.
   Dipanggil dari tiap halaman: TWR.top('whisky') di awal <body>, TWR.bottom() di akhir.
   Ubah sekali di sini, berlaku di semua halaman.
   ========================================================================== */
(() => {
  const T = window.TWR;
  const C = T.C;
  const { icon, esc } = T;
  const cats = window.TWR_CATEGORIES;
  const cat = (id) => cats.find((c) => c.id === id);
  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const shop = (q) => 'shop.html' + (q ? '?' + q : '');
  const mount = (html) => document.currentScript.insertAdjacentHTML('beforebegin', html);

  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(window.TWR_ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;

  const subLinks = (c) => c.subs.map((s) => `<li><a class="item" href="${shop(`cat=${c.id}&sub=${s.id}`)}">${s.name}</a></li>`).join('');

  /* ---------------------------------------------------------------- Age gate */
  const ageGate = `
  <div class="age-gate" x-show="!$store.age.ok" x-trap.noscroll="!$store.age.ok" x-transition:leave="t-out" x-transition:leave-end="faded" role="dialog" aria-modal="true" aria-labelledby="age-title">
    <div class="age-card" tabindex="-1" autofocus>
      <img src="assets/img/logo.svg" alt="The Whisky Reserve" width="288" height="56" class="mx-auto" style="height:56px;width:auto">
      <div x-show="!$store.age.denied" class="mt-10">
        <h2 id="age-title" class="h1">Selamat datang di The Whisky Reserve</h2>
        <p class="muted mt-4">Situs ini hanya untuk pengunjung berusia 21 tahun ke atas.</p>
        <div class="mt-8 flex flex-col sm:flex-row-reverse gap-3 justify-center">
          <button type="button" class="btn btn-primary sm:min-w-[180px]" @click="$store.age.accept()">Ya, saya 21+</button>
          <button type="button" class="btn btn-outline sm:min-w-[140px]" @click="$store.age.deny()">Belum</button>
        </div>
      </div>
      <div x-cloak x-show="$store.age.denied" class="mt-10" role="status">
        <p class="h1 display">Maaf, kamu belum bisa masuk</p>
        <p class="muted mt-4">Koleksi kami hanya untuk usia 21 tahun ke atas. Sampai jumpa saat waktunya tiba.</p>
        <button type="button" class="btn btn-outline mt-8" @click="$store.age.denied = false">Saya salah pilih</button>
      </div>
      <p class="muted text-[13px] mt-10">Nikmati dengan bijak. Dilarang menjual kepada yang berusia di bawah 21 tahun.</p>
    </div>
  </div>`;

  /* ---------------------------------------------------------------- Header */
  const navLink = (key, label, href, active) => `<a class="nav-link ${active === key ? 'is-active' : ''}" href="${href}" ${active === key ? 'aria-current="page"' : ''} @mouseenter="hover(null)">${label}</a>`;
  const navMega = (key, label, active) => `<button type="button" class="nav-link ${active === key ? 'is-active' : ''}" :aria-expanded="mega === '${key}'" aria-controls="mega-${key}" @mouseenter="hover('${key}')" @click="press('${key}')">${label}${icon('chevron-down', 'icon-sm')}</button>`;
  const megaPanel = (key, inner) => `<div id="mega-${key}" class="mega" x-cloak x-show="mega === '${key}'" x-transition:enter="t" x-transition:enter-start="from-top" @mouseenter="keep()"><div class="wrap py-10">${inner}</div></div>`;
  const feature = (href, img, alt, title, text) => `<a href="${href}" class="group block"><span class="zoom block rounded-lg aspect-[4/3]"><img src="${img}" alt="${alt}" loading="lazy" width="1200" height="900" class="w-full h-full object-cover"></span><span class="block mt-3 font-medium text-[15px] group-hover:text-amberh transition-colors">${title}</span><span class="block muted text-sm">${text}</span></a>`;

  const header = (active) => `
  <a class="skip-link" href="#main">Langsung ke konten</a>
  <div class="announce" role="region" aria-label="Pengumuman">Gratis ongkir area ${C.kota} · Order via WhatsApp 24/7</div>
  <header class="site-header" x-data="{ mega: null, timer: null, since: 0,
      hover(k) { clearTimeout(this.timer); if (!matchMedia('(hover: hover)').matches) return; this.timer = setTimeout(() => { if (this.mega !== k) this.since = Date.now(); this.mega = k }, this.mega ? 60 : 130) },
      keep() { clearTimeout(this.timer) },
      press(k) { clearTimeout(this.timer); if (this.mega === k && Date.now() - this.since > 350) { this.mega = null } else { this.mega = k } } }"
    @mouseleave="timer = setTimeout(() => mega = null, 180)" @keydown.escape.window="mega = null" @click.outside="mega = null">
    <div class="wrap header-bar">
      <button type="button" class="icon-btn xl:hidden -ml-2" aria-label="Buka menu" @click="$store.ui.open('menu')">${icon('menu')}</button>
      <a href="index.html" class="logo xl:mr-4" aria-label="The Whisky Reserve, ke beranda"><img src="assets/img/logo.svg" alt="" width="222" height="42"></a>
      <nav class="hidden xl:flex items-center" aria-label="Menu utama">
        ${navMega('whisky', 'Whisky', active)}
        ${navLink('wine', 'Wine', shop('cat=wine'), active)}
        ${navLink('sparkling', 'Sparkling', shop('cat=sparkling'), active)}
        ${navMega('spirits', 'Spirits', active)}
        ${navMega('lainnya', 'Lainnya', ['sake-soju', 'beer', 'mixers', 'glassware'].includes(active) ? 'lainnya' : active)}
        ${navLink('brands', 'Brands', 'brands.html', active)}
        ${navLink('koleksi', 'Koleksi', shop('cat=koleksi'), active)}
        ${navLink('promo', 'Promo', shop('promo=1'), active)}
        ${navLink('panduan', 'Panduan', 'panduan.html', active)}
        ${navLink('about', 'Store Kami', 'about.html#store', active)}
      </nav>
      <div class="flex items-center -mr-2">
        <div class="lang hidden md:inline-flex mr-1" role="group" aria-label="Pilih bahasa">
          <button type="button" :aria-pressed="$store.ui.lang === 'ID'" @click="$store.ui.setLang('ID')" aria-label="Bahasa Indonesia">ID</button><span class="muted" aria-hidden="true">/</span><button type="button" :aria-pressed="$store.ui.lang === 'EN'" @click="$store.ui.setLang('EN')" aria-label="English">EN</button>
        </div>
        <button type="button" class="icon-btn" aria-label="Cari produk" @click="$store.ui.open('search')">${icon('search')}</button>
        <button type="button" class="icon-btn hidden md:inline-grid" aria-label="Akun dan wishlist" @click="$store.ui.open('account')">${icon('user')}</button>
        <button type="button" class="icon-btn" :aria-label="'Keranjang, ' + $store.cart.count + ' item'" aria-label="Keranjang" @click="$store.ui.open('cart')">${icon('shopping-bag')}
          <span class="count-badge num" x-cloak x-show="$store.cart.count" :class="$store.cart.bump && 'bump'" x-text="$store.cart.count"></span></button>
      </div>
    </div>
    ${megaPanel('whisky', `<div class="grid grid-cols-12 gap-8">
      <div class="col-span-3"><a class="head" href="${shop('cat=whisky&sub=scotch-single-malt,scotch-blended')}">Scotch</a><ul>
        <li><a class="item" href="${shop('cat=whisky&sub=scotch-single-malt')}">Single Malt</a></li><li><a class="item" href="${shop('cat=whisky&sub=scotch-blended')}">Blended</a></li></ul></div>
      <div class="col-span-3"><a class="head" href="${shop('cat=whisky')}">Semua Whisky</a><ul>
        <li><a class="item" href="${shop('cat=whisky&sub=japanese')}">Japanese</a></li><li><a class="item" href="${shop('cat=whisky&sub=american')}">American / Bourbon</a></li><li><a class="item" href="${shop('cat=whisky&sub=irish')}">Irish</a></li><li><a class="item" href="${shop('cat=whisky&sub=lainnya')}">Lainnya</a></li></ul></div>
      <div class="col-span-2"><p class="head">Umur</p><ul>
        <li><a class="item" href="${shop('cat=whisky&age=12')}">10-12 tahun</a></li><li><a class="item" href="${shop('cat=whisky&age=15')}">15-16 tahun</a></li><li><a class="item" href="${shop('cat=whisky&age=18')}">18 tahun</a></li><li><a class="item" href="${shop('cat=whisky&age=21')}">21+ tahun</a></li></ul></div>
      <div class="col-span-4">${feature('panduan.html?id=cara-menikmati-whisky', 'assets/img/scenes/nose.webp', 'Gelas Glencairn berisi whisky', 'Cara Menikmati Whisky dengan Benar', 'Mulai dari hidung, bukan dari lidah.')}</div></div>`)}
    ${megaPanel('spirits', `<div class="grid grid-cols-12 gap-8">
      <div class="col-span-4"><a class="head" href="${shop('cat=spirits')}">Semua Spirits</a><ul>${subLinks(cat('spirits'))}</ul></div>
      <div class="col-span-4">${feature(shop('cat=koleksi'), 'assets/img/scenes/promo-mixer.webp', 'Botol dan dua gelas highball', 'Gift Set & Bundling', 'Botol, gelas, dan mixer dalam satu paket.')}</div>
      <div class="col-span-4">${feature(shop('cat=whisky&sub=scotch-single-malt'), 'assets/img/scenes/promo-duo.webp', 'Dua botol whisky dan dua gelas', 'Scotch Single Malt', 'Dari Speyside yang manis sampai Islay yang berasap.')}</div></div>`)}
    ${megaPanel('lainnya', `<div class="grid grid-cols-4 gap-8">${['sake-soju', 'beer', 'mixers', 'glassware'].map((id) => `<div><a class="head" href="${shop('cat=' + id)}">${cat(id).name}</a><ul>${subLinks(cat(id))}</ul></div>`).join('')}</div>`)}
  </header>`;

  /* ---------------------------------------------------------------- Panel */
  const scrim = `<div class="scrim" x-cloak x-show="$store.ui.panel" x-transition:enter="t" x-transition:enter-start="faded" x-transition:leave="t-out" x-transition:leave-end="faded" @click="$store.ui.close()"></div>`;
  const panel = (name, side, title, inner, foot = '') => `
  <aside class="drawer drawer-${side}" x-cloak x-show="$store.ui.panel === '${name}'" x-trap.noscroll="$store.ui.panel === '${name}'" @keydown.escape.window="$store.ui.close()"
    x-transition:enter="t" x-transition:enter-start="from-${side}" x-transition:leave="t-out" x-transition:leave-end="from-${side}" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="drawer-head"><p class="display text-[24px]">${title}</p><button type="button" class="icon-btn" aria-label="Tutup" @click="$store.ui.close()">${icon('x')}</button></div>
    <div class="drawer-body">${inner}</div>${foot}
  </aside>`;

  const stepper = (line) => `<div class="stepper"><button type="button" aria-label="Kurangi jumlah" @click="$store.cart.setQty(${line}, ${line}.qty - 1)">${icon('minus', 'icon-sm')}</button><output class="num" x-text="${line}.qty" aria-label="Jumlah"></output><button type="button" aria-label="Tambah jumlah" @click="$store.cart.setQty(${line}, ${line}.qty + 1)">${icon('plus', 'icon-sm')}</button></div>`;

  const cartPanel = panel('cart', 'right', 'Keranjang', `
    <div x-show="!$store.cart.count" class="h-full grid place-content-center justify-items-center text-center gap-2 py-16">
      <span class="muted mb-2">${icon('whisky', 'icon-empty')}</span>
      <p class="h3 display">Keranjangmu masih kosong</p>
      <p class="muted text-[15px] max-w-[30ch]">Mulai dari botol yang paling sering dipilih pelanggan kami.</p>
      <a href="shop.html" class="btn btn-primary mt-4">Mulai Belanja</a>
    </div>
    <ul x-show="$store.cart.count" class="divide-y divide-line -mt-5">
      <template x-for="l in $store.cart.lines" :key="l.key"><li class="flex gap-4 py-5">
        <a :href="'product.html?id=' + l.id" class="flex-none w-[76px] h-[101px] rounded overflow-hidden border border-line" tabindex="-1" aria-hidden="true"><img :src="l.product.image" alt="" class="w-full h-full object-cover"></a>
        <div class="flex-1 min-w-0">
          <div class="flex items-start gap-2"><a :href="'product.html?id=' + l.id" class="flex-1 text-[15px] font-medium leading-snug hover:text-amberh transition-colors" x-text="l.product.name"></a>
            <button type="button" class="icon-btn -mt-3 -mr-3 muted" :aria-label="'Hapus ' + l.product.name" @click="$store.cart.remove(l)">${icon('trash-2', 'icon-sm')}</button></div>
          <p class="muted text-[13px]" x-text="l.volume"></p>
          <div class="flex items-center justify-between gap-2 mt-3">${stepper('l')}<p class="price font-semibold text-amber" x-text="TWR.rp(l.total)"></p></div>
        </div></li></template>
    </ul>
    <div x-show="$store.cart.mixers.length" class="border-t border-line pt-5">
      <p class="display text-[21px]">Tambah mixer?</p><p class="muted text-sm">Pasangan yang pas untuk botol di keranjangmu.</p>
      <ul class="mt-3 space-y-1"><template x-for="m in $store.cart.mixers" :key="m.id"><li class="flex items-center gap-3">
        <img :src="m.image" alt="" class="w-9 h-12 object-cover rounded-sm"><div class="flex-1 min-w-0"><p class="text-sm truncate" x-text="m.name.replace('Premium ', '')"></p><p class="price muted text-[13px]" x-text="m.volume + ' · ' + TWR.rp(m.price)"></p></div>
        <button type="button" class="icon-btn text-amber" :aria-label="'Tambah ' + m.name" @click="$store.cart.add(m.id, 1, null, true)">${icon('plus')}</button></li></template></ul>
    </div>`, `
    <div class="drawer-foot" x-show="$store.cart.count">
      <div class="flex items-baseline justify-between"><span>Subtotal</span><span class="price text-[20px] font-semibold" x-text="TWR.rp($store.cart.subtotal)"></span></div>
      <p class="muted text-[13px] mt-1">Ongkir dihitung saat checkout</p>
      <div class="grid grid-cols-2 gap-3 mt-4"><a href="cart.html" class="btn btn-outline px-3">Lihat Keranjang</a><a href="checkout.html" class="btn btn-primary">Checkout</a></div>
    </div>`);

  const menuPanel = panel('menu', 'left', 'Menu', `
    <nav x-data="{ open: 'whisky' }" aria-label="Menu kategori" class="-mt-3">
      <ul class="divide-y divide-line">${cats.map((c) => `<li>
        <button type="button" class="acc-btn" :aria-expanded="open === '${c.id}'" @click="open = open === '${c.id}' ? null : '${c.id}'"><span class="flex items-center gap-3"><span class="muted">${icon(c.icon)}</span>${c.name}</span>${icon('chevron-down', 'icon-sm')}</button>
        <div class="fold" :class="open === '${c.id}' && 'is-open'"><ul class="pl-8"><li><a class="flex items-center min-h-[44px] text-amberh text-[15px]" href="${shop('cat=' + c.id)}">Semua ${c.name}</a></li>
          ${c.subs.map((s) => `<li><a class="flex items-center min-h-[44px] muted text-[15px]" href="${shop(`cat=${c.id}&sub=${s.id}`)}">${s.name}</a></li>`).join('')}<li class="h-2"></li></ul></div></li>`).join('')}
      </ul>
      <ul class="border-t border-line mt-4 pt-4 grid grid-cols-2 gap-x-4">
        ${[['Brands', 'brands.html'], ['Koleksi', shop('cat=koleksi')], ['Promo', shop('promo=1')], ['Panduan', 'panduan.html'], ['Store Kami', 'about.html#store'], ['Bantuan', 'bantuan.html']].map(([l, h]) => `<li><a class="flex items-center min-h-[48px] font-medium" href="${h}" @click="$store.ui.close()">${l}</a></li>`).join('')}
      </ul>
      <div class="border-t border-line mt-4 pt-4 flex items-center justify-between"><span class="muted text-sm">Bahasa</span><div class="lang" role="group" aria-label="Pilih bahasa"><button type="button" style="min-width:44px" :aria-pressed="$store.ui.lang === 'ID'" @click="$store.ui.setLang('ID')">ID</button><span class="muted" aria-hidden="true">/</span><button type="button" style="min-width:44px" :aria-pressed="$store.ui.lang === 'EN'" @click="$store.ui.setLang('EN')">EN</button></div></div>
    </nav>`);

  const accountPanel = panel('account', 'right', 'Akun', `
    <form @submit.prevent="$store.ui.notify('Login belum aktif di prototype')">
      <p class="muted text-[15px]">Masuk untuk menyimpan alamat dan melihat riwayat pesanan.</p>
      <label class="field mt-5"><span>Email atau nomor HP</span><input class="input" type="text" name="username" autocomplete="username" required placeholder="nama@email.com"></label>
      <button class="btn btn-primary w-full mt-4">Masuk</button>
    </form>
    <div class="border-t border-line mt-8 pt-6">
      <p class="display text-[21px]">Wishlist</p>
      <p x-show="!$store.wish.ids.length" class="muted text-[15px] mt-1">Belum ada yang disimpan. Ketuk ikon hati di produk untuk menyimpannya di sini.</p>
      <ul class="mt-3 divide-y divide-line"><template x-for="p in $store.wish.products" :key="p.id"><li class="flex items-center gap-3 py-3">
        <a :href="'product.html?id=' + p.id" class="flex flex-1 min-w-0 items-center gap-3 hover:text-amberh transition-colors"><img :src="p.image" alt="" class="w-12 h-16 object-cover rounded-sm"><span class="min-w-0"><span class="block text-[15px] font-medium leading-snug" x-text="p.name"></span><span class="price block text-sm text-amber" x-text="TWR.rp(TWR.finalPrice(p))"></span></span></a>
        <button type="button" class="icon-btn muted" :aria-label="'Hapus ' + p.name + ' dari wishlist'" @click="$store.wish.toggle(p.id)">${icon('x', 'icon-sm')}</button></li></template></ul>
    </div>`);

  const searchPanel = `
  <section class="fixed inset-x-0 top-0 z-[80] bg-surface border-b border-line max-h-[100dvh] overflow-y-auto" x-cloak x-show="$store.ui.panel === 'search'" x-trap.noscroll="$store.ui.panel === 'search'"
    x-transition:enter="t" x-transition:enter-start="from-top" x-transition:leave="t-out" x-transition:leave-end="from-top" role="dialog" aria-modal="true" aria-label="Pencarian"
    x-data="{ q: '', get hits() { return TWR.search(this.q) } }">
    <div class="wrap py-5 lg:py-10">
      <form class="flex items-center gap-2 border-b border-strong focus-within:border-amber transition-colors" role="search" action="shop.html" @submit="if (!q.trim()) $event.preventDefault()">
        <span class="muted">${icon('search', 'icon-lg')}</span>
        <input class="flex-1 min-w-0 bg-transparent border-0 outline-none font-display text-[26px] lg:text-[40px] py-3 placeholder:text-muted" type="search" name="q" x-model="q" autocomplete="off" placeholder="Cari nama atau brand" aria-label="Cari produk" style="outline:none">
        <button type="button" class="icon-btn" aria-label="Tutup pencarian" @click="$store.ui.close()">${icon('x')}</button>
      </form>
      <div x-show="!q.trim()" class="mt-6"><p class="text-sm muted mb-3">Pencarian populer</p><div class="flex flex-wrap gap-2">
        <button type="button" class="chip" @click="q = 'Macallan'">Macallan</button><a class="chip" href="${shop('cat=whisky&sub=japanese')}">Japanese Whisky</a><a class="chip" href="${shop('cat=koleksi')}">Gift Set</a><a class="chip" href="${shop('max=1000000')}">Di bawah 1 juta</a></div></div>
      <div x-show="q.trim()" class="mt-5" aria-live="polite">
        <p x-show="!hits.length" class="muted py-4">Tidak ada yang cocok dengan "<span x-text="q"></span>". Coba nama brand atau region, misalnya Islay.</p>
        <ul class="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8"><template x-for="p in hits.slice(0, 6)" :key="p.id"><li><a :href="'product.html?id=' + p.id" class="flex items-center gap-4 py-3 group"><img :src="p.image" alt="" class="w-14 h-[74px] object-cover rounded"><span class="min-w-0"><span class="block text-[15px] font-medium leading-snug group-hover:text-amberh transition-colors" x-text="p.name"></span><span class="block muted text-[13px]" x-text="p.brand + ' · ' + p.region"></span><span class="price block text-sm text-amber font-semibold" x-text="TWR.rp(TWR.finalPrice(p))"></span></span></a></li></template></ul>
        <a x-show="hits.length" :href="'shop.html?q=' + encodeURIComponent(q.trim())" class="link-more mt-2"><span x-text="'Lihat semua ' + hits.length + ' hasil'"></span>${icon('arrow-right', 'icon-sm')}</a>
      </div>
    </div>
  </section>`;

  const toast = `
  <div class="toast" x-cloak x-show="$store.ui.toast.show" x-transition:enter="t" x-transition:enter-start="toast-in" x-transition:leave="t-out" x-transition:leave-end="faded" role="status" aria-live="polite">
    <span class="tick">${icon('circle-check')}</span><span class="flex-1 font-medium" x-text="$store.ui.toast.text"></span>
    <button type="button" class="toast-action" x-show="$store.ui.toast.action" x-text="$store.ui.toast.action?.label" @click="$store.ui.toast.action.run()"></button>
  </div>`;

  const bottomNav = (active) => {
    const cur = (k) => (active === k ? 'aria-current="page"' : '');
    return `<nav class="bottom-nav" aria-label="Navigasi bawah"><ul>
      <li><a href="index.html" ${cur('home')}>${icon('house')}Home</a></li>
      <li><button type="button" @click="$store.ui.open('menu')">${icon('layout-grid')}Kategori</button></li>
      <li><a href="${shop('promo=1')}" ${cur('promo')}>${icon('tag')}Promo</a></li>
      <li><button type="button" @click="$store.ui.open('cart')">${icon('shopping-bag')}Keranjang<span class="count-badge num" x-cloak x-show="$store.cart.count" :class="$store.cart.bump && 'bump'" x-text="$store.cart.count"></span></button></li>
      <li><button type="button" @click="$store.ui.open('account')">${icon('user')}Akun</button></li></ul></nav>`;
  };

  const waFloat = `<aside aria-label="Kontak cepat"><a class="wa-float" :href="$store.ui.waHref || '${T.wa('Halo The Whisky Reserve, saya ingin bertanya soal produk.')}'" href="${T.wa('Halo The Whisky Reserve, saya ingin bertanya soal produk.')}" target="_blank" rel="noopener" aria-label="Chat via WhatsApp">${icon('message-circle')}</a></aside>`;

  /* ---------------------------------------------------------------- Footer */
  const fLink = (label, href) => `<li><a href="${href}" class="inline-flex items-center min-h-[44px] lg:min-h-[36px] muted hover:text-amberh transition-colors">${label}</a></li>`;
  const footer = `
  <footer class="border-t border-line bg-surface text-[15px]">
    <div class="wrap">
      <div class="py-12 lg:py-16 grid lg:grid-cols-12 gap-8 items-end border-b border-line">
        <div class="lg:col-span-6"><h2 class="h2">Dapatkan info rilis terbatas & promo eksklusif</h2></div>
        <form class="lg:col-span-5 lg:col-start-8" x-data="{ email: '', error: '' }" novalidate @submit.prevent="if (!/^\\S+@\\S+\\.\\S+$/.test(email)) { error = 'Masukkan alamat email yang lengkap, misalnya nama@email.com' } else { error = ''; email = ''; $store.ui.notify('Terima kasih, emailmu sudah dicatat') }">
          <label for="nl" class="field-label">Email</label>
          <div class="flex gap-2"><input id="nl" class="input" type="email" x-model="email" :aria-invalid="!!error" autocomplete="email" placeholder="nama@email.com"><button class="btn btn-primary">Daftar</button></div>
          <p class="error" x-cloak x-show="error" x-text="error" role="alert"></p>
        </form>
      </div>
      <div class="py-12 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10">
        <div class="col-span-2 lg:col-span-4"><img src="assets/img/logo.svg" alt="The Whisky Reserve" width="222" height="42" style="height:42px;width:auto">
          <p class="muted mt-5 max-w-[38ch]">Kurasi whisky dan spirits pilihan untuk koleksi, hadiah, dan malam yang tenang.</p>
          <div class="flex gap-1 mt-4 -ml-3"><a class="icon-btn" href="${C.instagram}" target="_blank" rel="noopener" aria-label="Instagram The Whisky Reserve">${icon('instagram')}</a>
            ${C.tiktok ? `<a class="icon-btn" href="${C.tiktok}" target="_blank" rel="noopener" aria-label="TikTok The Whisky Reserve">${icon('tiktok')}</a>` : `<button type="button" class="icon-btn" aria-label="TikTok The Whisky Reserve" @click="$store.ui.notify('Link TikTok: [PLACEHOLDER]')">${icon('tiktok')}</button>`}</div></div>
        <nav class="lg:col-span-2" aria-label="Belanja"><p class="font-medium mb-2">Belanja</p><ul>${cats.filter((c) => c.id !== 'koleksi').slice(0, 7).map((c) => fLink(c.short || c.name, shop('cat=' + c.id))).join('')}</ul></nav>
        <nav class="lg:col-span-3" aria-label="Bantuan"><p class="font-medium mb-2">Bantuan</p><ul>${fLink('FAQ', 'bantuan.html#faq')}${fLink('Pengiriman', 'bantuan.html#pengiriman')}${fLink('Syarat & Ketentuan', 'bantuan.html#syarat')}${fLink('Kebijakan Privasi', 'bantuan.html#privasi')}${fLink('Tentang Kami', 'about.html')}</ul></nav>
        <div class="col-span-2 lg:col-span-3"><p class="font-medium mb-2">Kontak</p><ul class="muted space-y-3 pt-2">
          <li class="flex gap-3">${icon('message-circle')}<a class="hover:text-amberh transition-colors" href="${T.wa('Halo The Whisky Reserve, saya ingin bertanya.')}" target="_blank" rel="noopener">WhatsApp 24/7<br>${esc(C.whatsappLabel)}</a></li>
          <li class="flex gap-3">${icon('mail')}<span>${esc(C.email)}</span></li><li class="flex gap-3">${icon('clock')}<span>${esc(C.jam)}</span></li><li class="flex gap-3">${icon('map-pin')}<a class="hover:text-amberh transition-colors" href="about.html#store">${esc(C.alamat)}</a></li></ul></div>
      </div>
      <div class="py-6 border-t border-line grid md:grid-cols-2 gap-4 text-sm">
        <p><span class="muted">Pengiriman</span><span class="pay-list">${['Gojek', 'Grab', 'JNE'].map((x) => `<span>${x}</span>`).join('')}</span></p>
        <p class="md:justify-self-end"><span class="muted">Pembayaran</span><span class="pay-list">${['Transfer Bank', 'QRIS', 'E-wallet'].map((x) => `<span>${x}</span>`).join('')}</span></p>
      </div>
      <div class="py-6 border-t border-line muted text-[13px] flex flex-col md:flex-row gap-2 md:justify-between"><p>Hanya untuk usia 21+. Minum secara bertanggung jawab.</p><p>Prototype. Harga & stok ilustrasi.</p></div>
    </div>
  </footer>`;

  /* ---------------------------------------------------------------- API */
  T.top = (active = '') => mount(sprite + ageGate + header(active));
  T.bottom = (active = '') => mount(footer + bottomNav(active) + waFloat + scrim + menuPanel + cartPanel + accountPanel + searchPanel + toast);
  T.stepper = stepper;
  T.page = page;
})();
