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
  const shop = (q) => 'shop.html' + (q ? '?' + q : '');
  const mount = (html) => document.currentScript.insertAdjacentHTML('beforebegin', html);
  const waIcon = (cls = '') => icon('whatsapp', 'icon-wa ' + cls);
  const waAsk = T.wa('Halo The Whisky Reserve, saya ingin bertanya soal produk.');

  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(window.TWR_ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;

  /* ---------------------------------------------------------------- Age gate */
  const ageGate = `
  <div class="age-gate" x-show="!$store.age.ok" x-trap.noscroll="!$store.age.ok" x-transition:leave="t-out" x-transition:leave-end="faded" role="dialog" aria-modal="true" aria-labelledby="age-title">
    <div class="age-card" tabindex="-1" autofocus>
      <img src="assets/img/logo-dark.svg?v=58169a3a" alt="The Whisky Reserve" width="247" height="48" class="mx-auto" style="height:48px;width:auto">
      <div x-show="!$store.age.denied" class="mt-7">
        <h2 id="age-title" class="h1">Apakah kamu sudah berusia 21 tahun?</h2>
        <p class="muted mt-2">Situs ini hanya untuk pengunjung berusia 21 tahun ke atas.</p>
        <div class="mt-6 flex flex-col sm:flex-row-reverse gap-3 justify-center">
          <button type="button" class="btn btn-primary sm:min-w-[170px]" @click="$store.age.accept()">Ya, saya 21+</button>
          <button type="button" class="btn btn-soft sm:min-w-[130px]" @click="$store.age.deny()">Belum</button>
        </div>
      </div>
      <div x-cloak x-show="$store.age.denied" class="mt-7" role="status">
        <p class="h1 display">Maaf, kamu belum bisa masuk</p>
        <p class="muted mt-2">Koleksi kami hanya untuk usia 21 tahun ke atas.</p>
        <button type="button" class="btn btn-soft mt-6" @click="$store.age.denied = false">Saya salah pilih</button>
      </div>
    </div>
  </div>`;

  /* ---------------------------------------------------------------- Pencarian */
  const searchBox = `
  <div class="searchbox" :class="open && 'is-open'" x-data="{ q: TWR.param('q') || '', open: false, get hits() { return TWR.search(this.q) },
      get brands() { const s = this.q.toLowerCase().trim(); return s ? TWR.brands.filter(b => b.name.toLowerCase().includes(s)).slice(0, 5) : [] } }" @click.outside="open = false" @keydown.escape="open = false; $refs.q.blur()" @focusout="if ($event.relatedTarget && !$el.contains($event.relatedTarget)) open = false">
    <form role="search" action="shop.html" @submit="if (!q.trim()) $event.preventDefault()">
      <label for="q" class="sr-only">Cari produk</label>${icon('search')}
      <input id="q" x-ref="q" type="search" name="q" x-model="q" autocomplete="off" placeholder="Cari di sini..." @focus="open = true" @input="open = true">
      <button type="button" class="icon-btn" x-cloak x-show="q" aria-label="Kosongkan pencarian" @click="q = ''; $refs.q.focus()">${icon('x', 'icon-sm')}</button>
    </form>
    <div class="search-drop" x-cloak x-show="open" aria-live="polite">
      <div x-show="!q.trim()" class="py-2"><p class="font-bold mb-3">Sering dicari</p><div class="flex flex-wrap gap-2">
        <button type="button" class="chip" @click="q = 'Macallan'; $refs.q.focus()">Macallan</button><a class="chip" href="${shop('cat=whisky&sub=japanese')}">Japanese Whisky</a><a class="chip" href="${shop('cat=koleksi')}">Gift Set</a><a class="chip" href="${shop('max=1000000')}">Di bawah 1 juta</a></div></div>
      <div x-show="q.trim()">
        <p x-show="!hits.length" class="py-4">Tidak ada yang cocok dengan "<span x-text="q"></span>". Coba nama brand atau negara, misalnya Islay.</p>
        <div class="grid lg:grid-cols-[1fr_240px] gap-x-6" x-show="hits.length">
          <ul><template x-for="p in hits.slice(0, 5)" :key="p.id"><li><a :href="'product.html?id=' + p.id" class="search-hit"><img :src="p.image" alt="" width="52" height="52"><span class="min-w-0"><span class="n block truncate" x-text="p.name + ' ' + p.volume"></span><span class="price block text-brand font-semibold" x-text="TWR.rp(TWR.finalPrice(p))"></span></span></a></li></template></ul>
          <div x-show="brands.length" class="hidden lg:block pt-2"><p class="font-bold mb-1">Brand yang cocok</p><ul><template x-for="b in brands" :key="b.name"><li><a class="flex items-center min-h-[40px] hover:text-brand" :href="'shop.html?brand=' + encodeURIComponent(b.name)" x-text="b.name"></a></li></template></ul></div>
        </div>
        <p x-show="hits.length" class="text-center"><a :href="'shop.html?q=' + encodeURIComponent(q.trim())" class="link-more"><span x-text="'Lihat semua ' + hits.length + ' produk'"></span>${icon('chevron-right', 'icon-sm')}</a></p>
      </div>
    </div>
  </div>`;

  /* ---------------------------------------------------------------- Header */
  const navLink = (key, label, href, active) => `<li><a class="nav-link ${active === key ? 'is-active' : ''}" href="${href}" ${active === key ? 'aria-current="page"' : ''}>${label}</a></li>`;
  const navDrop = (key, label, inner, cols, active) => `<li class="dd" @mouseenter="hover('${key}')" @mouseleave="leave()"><button type="button" class="nav-link ${active ? 'is-active' : ''}" :aria-expanded="dd === '${key}'" aria-controls="dd-${key}" @click="press('${key}')">${label}${icon('chevron-down', 'icon-sm')}</button>
    <div id="dd-${key}" class="dd-panel ${cols ? 'cols' : ''}" x-cloak x-show="dd === '${key}'" x-transition:enter="t" x-transition:enter-start="from-top">${inner}</div></li>`;
  const koleksi = [['Scotch Single Malt', 'cat=whisky&sub=scotch-single-malt'], ['Japanese Whisky', 'cat=whisky&sub=japanese'], ['Bourbon', 'cat=whisky&sub=american'], ['Whisky 18 Tahun ke Atas', 'cat=whisky&age=18,21'], ['Gift Set & Bundling', 'cat=koleksi'], ['Di Bawah 1 Juta', 'max=1000000'], ['Baru Datang', 'sort=new']];
  const topBrands = ['Macallan', 'Glenfiddich', 'Johnnie Walker', 'Nikka', 'Suntory', 'Balvenie', 'Hennessy'];

  const header = (active) => {
    const home = active === 'home';
    return `
  <a class="skip-link" href="#main">Langsung ke konten</a>
  <div class="on-red ${home ? 'is-home' : 'is-inner'}" style="display:contents">
  <div class="announce" role="region" aria-label="Pengumuman"><div class="wrap">
    <img class="tile" src="assets/img/favicon.svg?v=2a372867" alt="" width="30" height="30"><p>Pesan Lewat WhatsApp! Gratis Ongkir ${C.kota}</p>
    <a class="open" href="${waAsk}" target="_blank" rel="noopener">${waIcon('icon-sm')}Chat</a></div></div>
  <header class="site-header" x-data="{ dd: null, timer: null, since: 0,
      hover(k) { clearTimeout(this.timer); if (!matchMedia('(hover: hover)').matches) return; this.timer = setTimeout(() => { if (this.dd !== k) this.since = Date.now(); this.dd = k }, this.dd ? 40 : 90) },
      leave() { clearTimeout(this.timer); this.timer = setTimeout(() => this.dd = null, 160) },
      press(k) { clearTimeout(this.timer); if (this.dd === k && Date.now() - this.since > 350) { this.dd = null } else { this.dd = k } } }"
    @keydown.escape.window="dd = null" @click.outside="dd = null">
    <div class="wrap header-top">
      <button type="button" class="icon-btn burger lg:hidden" aria-label="Buka menu" @click="$store.ui.open('menu')">${icon('menu', 'icon-lg')}</button>
      <button type="button" class="icon-btn back lg:hidden" aria-label="Kembali" @click="history.length > 1 ? history.back() : location.href = 'index.html'">${icon('arrow-left')}</button>
      <a href="index.html" class="logo" aria-label="The Whisky Reserve, ke beranda"><img src="assets/img/logo.svg?v=7d8bdd13" alt="" width="222" height="42"></a>
      ${searchBox}
      <button type="button" class="head-link hidden lg:inline-flex" @click="$store.ui.open('account')">${icon('user')}Masuk / Daftar</button>
      <span class="hidden lg:block w-px h-8 bg-white -mx-3" aria-hidden="true"></span>
      <button type="button" class="head-link head-cart" :aria-label="'Keranjang, ' + $store.cart.count + ' item'" aria-label="Keranjang" @click="$store.ui.open('cart')"><span class="relative inline-grid place-items-center w-[34px]">${icon('cart', 'icon-lg')}
        <span class="count-badge num" :class="$store.cart.bump && 'bump'" x-text="$store.cart.count">0</span></span><span class="hidden lg:inline ml-2">Keranjang</span></button>
    </div>
    <nav class="wrap header-nav hidden lg:flex" aria-label="Menu utama"><ul class="flex items-center gap-[46px]">
      ${navDrop('kategori', 'Kategori', cats.filter((c) => c.id !== 'koleksi').map((c) => `<div><a class="head" href="${shop('cat=' + c.id)}">${c.name}</a>${c.subs.map((s) => `<a href="${shop(`cat=${c.id}&sub=${s.id}`)}">${s.name}</a>`).join('')}</div>`).join(''), true, cats.some((c) => c.id === active && c.id !== 'koleksi'))}
      ${navDrop('koleksi', 'Koleksi', koleksi.map(([l, q]) => `<a href="${shop(q)}">${l}</a>`).join(''), false, active === 'koleksi')}
      ${navLink('promo', 'Promo', shop('promo=1'), active)}
      ${navDrop('brands', 'Brands', `<a class="head" href="brands.html">Semua Brand</a>` + topBrands.map((b) => `<a href="${shop('brand=' + encodeURIComponent(b))}">${b}</a>`).join(''), false, active === 'brands')}
      ${navLink('panduan', 'Panduan', 'panduan.html', active)}
      ${navLink('about', 'Store Kami', 'about.html#store', active)}
      </ul>
      <button type="button" class="head-link !text-[17px] ml-auto" @click="$store.ui.setLang('EN')" aria-label="Bahasa Indonesia, ganti bahasa">${icon('globe')}Indonesia${icon('chevron-down', 'icon-sm')}</button>
    </nav>
  </header></div>`;
  };

  /* ---------------------------------------------------------------- Panel */
  const scrim = `<div class="scrim" x-cloak x-show="$store.ui.panel" x-transition:enter="t" x-transition:enter-start="faded" x-transition:leave="t-out" x-transition:leave-end="faded" @click="$store.ui.close()"></div>`;
  const panel = (name, side, title, inner, foot = '') => `
  <aside class="drawer drawer-${side}" x-cloak x-show="$store.ui.panel === '${name}'" x-trap.noscroll="$store.ui.panel === '${name}'" @keydown.escape.window="$store.ui.close()"
    x-transition:enter="t" x-transition:enter-start="from-${side}" x-transition:leave="t-out" x-transition:leave-end="from-${side}" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="drawer-head"><button type="button" class="icon-btn" aria-label="Tutup" @click="$store.ui.close()">${icon('x', 'icon-lg')}</button><p class="h3 display">${title}</p></div>
    <div class="drawer-body">${inner}</div>${foot}
  </aside>`;

  const stepper = (line) => `<div class="stepper"><button type="button" aria-label="Kurangi jumlah" @click="$store.cart.setQty(${line}, ${line}.qty - 1)">${icon('minus', 'icon-sm')}</button><output class="num" x-text="${line}.qty" aria-label="Jumlah"></output><button type="button" aria-label="Tambah jumlah" @click="$store.cart.setQty(${line}, ${line}.qty + 1)">${icon('plus', 'icon-sm')}</button></div>`;

  const cartPanel = panel('cart', 'right', 'Keranjang', `
    <div x-show="!$store.cart.count" class="h-full grid place-content-center justify-items-center text-center gap-3 py-16">
      ${icon('cart', 'icon-empty')}
      <p class="h2 display">Keranjangmu masih kosong</p>
      <a href="shop.html" class="btn btn-primary mt-2">Lihat Semua Produk</a>
    </div>
    <ul x-show="$store.cart.count" class="divide-y divide-line -mt-5">
      <template x-for="l in $store.cart.lines" :key="l.key"><li class="flex gap-4 py-5">
        <a :href="'product.html?id=' + l.id" class="flex-none" tabindex="-1" aria-hidden="true"><img :src="l.product.image" alt="" class="thumb w-[84px] h-[84px]"></a>
        <div class="flex-1 min-w-0">
          <div class="flex items-start gap-2"><a :href="'product.html?id=' + l.id" class="flex-1 leading-snug hover:text-brand" x-text="l.product.name"></a>
            <button type="button" class="icon-btn -mt-3 -mr-3" :aria-label="'Hapus ' + l.product.name" @click="$store.cart.remove(l)">${icon('trash-2', 'icon-sm')}</button></div>
          <p class="muted text-sm" x-text="l.volume"></p>
          <div class="flex items-center justify-between gap-2 mt-3">${stepper('l')}<p class="price font-bold" x-text="TWR.rp(l.total)"></p></div>
        </div></li></template>
    </ul>
    <div x-show="$store.cart.mixers.length" class="border-t border-line pt-5">
      <p class="h3 display">Tambah mixer?</p>
      <ul class="mt-2"><template x-for="m in $store.cart.mixers" :key="m.id"><li class="flex items-center gap-3 py-1">
        <img :src="m.image" alt="" class="thumb w-12 h-12"><div class="flex-1 min-w-0"><p class="truncate" x-text="m.name.replace('Premium ', '')"></p><p class="price font-bold text-sm" x-text="TWR.rp(m.price)"></p></div>
        <button type="button" class="icon-btn" :aria-label="'Tambah ' + m.name" @click="$store.cart.add(m.id, 1, null, true)">${icon('cart-plus')}</button></li></template></ul>
    </div>`, `
    <div class="drawer-foot" x-show="$store.cart.count">
      <div class="flex items-baseline justify-between font-bold text-[19px]"><span>Total</span><span class="price" x-text="TWR.rp($store.cart.subtotal)"></span></div>
      <p class="muted text-sm">Ongkir dihitung saat checkout</p>
      <div class="grid grid-cols-2 gap-3 mt-3"><a href="cart.html" class="btn btn-soft px-3">Lihat Keranjang</a><a href="checkout.html" class="btn btn-primary">Checkout</a></div>
    </div>`);

  const menuLink = (l, h) => `<li><a class="flex items-center min-h-[44px]" href="${h}" @click="$store.ui.close()">${l}</a></li>`;
  const menuPanel = panel('menu', 'left', 'Menu', `
    <nav x-data="{ open: null }" aria-label="Menu kategori" class="-mt-3 text-[17px]">
      <button type="button" class="flex w-full items-center gap-2 min-h-[48px] border-b border-line pb-2" @click="$store.ui.setLang('EN')">${icon('globe')}<span class="flex-1 text-left">Indonesia</span>${icon('chevron-down', 'icon-sm')}</button>
      <ul class="border-b border-line py-2"><li><button type="button" class="flex w-full items-center min-h-[44px]" @click="$store.ui.open('account')">Masuk / Daftar</button></li></ul>
      <ul class="border-b border-line py-2">${cats.map((c) => `<li>
        <button type="button" class="acc-btn !font-medium" :aria-expanded="open === '${c.id}'" @click="open = open === '${c.id}' ? null : '${c.id}'">${c.name}${icon('chevron-down', 'icon-sm')}</button>
        <div class="fold" :class="open === '${c.id}' && 'is-open'"><ul class="pl-5"><li><a class="flex items-center min-h-[44px] text-brand" href="${shop('cat=' + c.id)}">Semua ${c.name}</a></li>
          ${c.subs.map((s) => `<li><a class="flex items-center min-h-[44px]" href="${shop(`cat=${c.id}&sub=${s.id}`)}">${s.name}</a></li>`).join('')}</ul></div></li>`).join('')}</ul>
      <ul class="py-2">${menuLink('Promo', shop('promo=1'))}${menuLink('Brands', 'brands.html')}${menuLink('Panduan', 'panduan.html')}${menuLink('Store Kami', 'about.html#store')}${menuLink('Tentang Kami', 'about.html')}${menuLink('Bantuan', 'bantuan.html')}</ul>
    </nav>`);

  const accountPanel = panel('account', 'right', 'Masuk / Daftar', `
    <form @submit.prevent="$store.ui.notify('Login belum aktif di prototype')">
      <p>Masuk untuk menyimpan alamat dan melihat riwayat pesanan.</p>
      <label class="field mt-5"><span>Email atau nomor HP</span><input class="input" type="text" name="username" autocomplete="username" required placeholder="nama@email.com"></label>
      <button class="btn btn-primary w-full mt-4">Masuk</button>
    </form>
    <div class="border-t border-line mt-8 pt-6">
      <p class="h3 display">Wishlist</p>
      <p x-show="!$store.wish.ids.length" class="muted mt-1">Belum ada yang disimpan. Ketuk ikon hati di halaman produk untuk menyimpannya di sini.</p>
      <ul class="mt-3 divide-y divide-line"><template x-for="p in $store.wish.products" :key="p.id"><li class="flex items-center gap-3 py-3">
        <a :href="'product.html?id=' + p.id" class="flex flex-1 min-w-0 items-center gap-3 hover:text-brand"><img :src="p.image" alt="" class="thumb w-14 h-14"><span class="min-w-0"><span class="block leading-snug" x-text="p.name"></span><span class="price block font-bold" x-text="TWR.rp(TWR.finalPrice(p))"></span></span></a>
        <button type="button" class="icon-btn" :aria-label="'Hapus ' + p.name + ' dari wishlist'" @click="$store.wish.toggle(p.id)">${icon('x', 'icon-sm')}</button></li></template></ul>
    </div>`);

  /* Lihat cepat: isi kartu produk tanpa pindah halaman */
  const quickPanel = `
  <div class="modal" x-cloak x-show="$store.ui.panel === 'quick'" x-trap.noscroll="$store.ui.panel === 'quick'" x-transition:enter="t" x-transition:enter-start="faded" x-transition:leave="t-out" x-transition:leave-end="faded" @keydown.escape.window="$store.ui.close()" role="dialog" aria-modal="true" aria-label="Lihat cepat">
    <div><button type="button" class="icon-btn !absolute right-3 top-3 z-10" aria-label="Tutup" @click="$store.ui.close()">${icon('x', 'icon-lg')}</button>
      <template x-if="$store.ui.quick"><div class="grid md:grid-cols-2 gap-8" x-data="{ p: $store.ui.quick, qty: 1 }" x-effect="p = $store.ui.quick; qty = 1">
        <div class="pcard-media"><img :src="p.image" alt="" width="730" height="730"><span class="age21" aria-hidden="true" x-show="TWR.alcohol(p)">21+</span></div>
        <div class="pr-6"><h2 x-text="p.name + ' ' + p.volume"></h2><div class="mt-3" x-html="TWR.facts(p)"></div>
          <p class="mt-4" x-text="p.description"></p>
          <p class="mt-4 price"><s class="price-old" x-show="p.salePrice" x-text="TWR.rp(p.price)"></s><span class="text-[24px] font-semibold" :class="p.salePrice && 'text-save'" x-text="TWR.rp(TWR.finalPrice(p))"></span></p>
          <div class="flex flex-wrap items-center gap-4 mt-4"><div class="stepper"><button type="button" aria-label="Kurangi jumlah" :disabled="qty <= 1" @click="qty--">${icon('minus', 'icon-sm')}</button><output class="num" x-text="qty"></output><button type="button" aria-label="Tambah jumlah" @click="qty = Math.min(99, qty + 1)">${icon('plus', 'icon-sm')}</button></div>
            <button type="button" class="btn btn-primary flex-1" @click="$store.ui.close(); $store.cart.add(p.id, qty)">Tambah ke Keranjang</button></div>
          <a class="link-more mt-3" :href="'product.html?id=' + p.id">Lihat detail lengkap${icon('chevron-right', 'icon-sm')}</a></div>
      </div></template></div>
  </div>`;

  /* Tabel data produk, dipakai di halaman produk dan lihat cepat */
  T.facts = (p) => {
    const c = cat(p.category);
    const sub = c.subs.find((s) => s.id === p.subcategory);
    const link = (q, t) => `<a href="${shop(q)}">${esc(t)}</a>`;
    const rows = [['ABV', p.abv ? String(p.abv).replace('.', ',') + '%' : null], ['Brand', link('brand=' + encodeURIComponent(p.brand), p.brand)], ['Kategori', link('cat=' + c.id, c.name)], ['Negara', link('country=' + encodeURIComponent(p.country), p.country)], ['Region', p.region && p.region !== p.country ? esc(p.region) : null], ['Umur', p.age ? p.age + ' tahun' : null], ['Cask', p.cask ? esc(p.cask) : null], ['Ukuran', p.sizes ? p.sizes.map((s) => s.volume).join(', ') : p.volume], ['Sub Kategori', sub ? link(`cat=${c.id}&sub=${sub.id}`, sub.name) : null]];
    return `<p class="text-[15px] mb-1">${c.name}${sub ? ' &gt; ' + sub.name : ''}</p><dl class="facts">${rows.filter((r) => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  };

  const toast = `
  <div class="toast" x-cloak x-show="$store.ui.toast.show" x-transition:enter="t" x-transition:enter-start="toast-in" x-transition:leave="t-out" x-transition:leave-end="faded" role="status" aria-live="polite">
    <span class="tick">${icon('circle-check')}</span><span class="flex-1" x-text="$store.ui.toast.text"></span>
    <button type="button" class="toast-action" x-show="$store.ui.toast.action" x-text="$store.ui.toast.action?.label" @click="$store.ui.toast.action.run()"></button>
  </div>`;

  const bottomNav = (active) => {
    const cur = (k) => (active === k ? 'aria-current="page"' : '');
    return `<nav class="bottom-nav" aria-label="Navigasi bawah"><ul>
      <li><a href="index.html" ${cur('home')}>${icon('house')}Home</a></li>
      <li><a href="shop.html" ${cur('shop')}>${icon('layout-grid')}Koleksi</a></li>
      <li><a href="${shop('promo=1')}" ${cur('promo')}>${icon('ticket-percent')}Promo</a></li>
      <li><a :href="$store.ui.waHref || '${waAsk}'" href="${waAsk}" target="_blank" rel="noopener">${waIcon()}Kontak</a></li>
      <li><button type="button" @click="$store.ui.open('account')">${icon('user')}Masuk</button></li></ul></nav>`;
  };

  const waFloat = `<aside aria-label="Kontak cepat"><a class="wa-float" :href="$store.ui.waHref || '${waAsk}'" href="${waAsk}" target="_blank" rel="noopener" aria-label="Chat via WhatsApp">${waIcon()}</a></aside>`;

  /* ---------------------------------------------------------------- Footer */
  const fold = (key, title, inner) => `<section x-data="{ open: false }"><h2><button type="button" class="acc-btn" :aria-expanded="open" @click="open = !open">${title}${icon('plus', 'icon-sm')}</button></h2><div class="fold" :class="open && 'is-open'"><div class="lg:pt-2">${inner}</div></div></section>`;
  const links = (list) => `<ul>${list.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul>`;
  const footer = `
  <footer class="site-footer on-red"><div class="wrap">
    <div class="foot-grid">
      ${fold('about', 'Tentang The Whisky Reserve', links([['Tentang Kami', 'about.html'], ['Store Kami', 'about.html#store'], ['Panduan', 'panduan.html'], ['FAQ', 'bantuan.html#faq'], ['Pengiriman', 'bantuan.html#pengiriman'], ['Kebijakan Privasi', 'bantuan.html#privasi'], ['Syarat & Ketentuan', 'bantuan.html#syarat']]))}
      ${fold('social', 'Media Sosial', `<div class="flex gap-1 -ml-2.5"><a class="icon-btn" href="${C.instagram}" target="_blank" rel="noopener" aria-label="Instagram The Whisky Reserve">${icon('instagram', 'icon-lg')}</a>${C.tiktok ? `<a class="icon-btn" href="${C.tiktok}" target="_blank" rel="noopener" aria-label="TikTok The Whisky Reserve">${icon('tiktok', 'icon-lg')}</a>` : `<button type="button" class="icon-btn" aria-label="TikTok The Whisky Reserve" @click="$store.ui.notify('Link TikTok: [PLACEHOLDER]')">${icon('tiktok', 'icon-lg')}</button>`}</div>
        <p class="font-bold uppercase mt-5 mb-2">Order Lewat WhatsApp</p><a class="btn btn-white !no-underline" href="${waAsk}" target="_blank" rel="noopener">${waIcon()}Chat Sekarang</a>`)}
      ${fold('contact', 'Hubungi Kami', `<p>Mau dibalas lebih cepat? Pakai chat WhatsApp.</p><ul class="mt-2 leading-loose"><li>Order via WA: <b>${esc(C.whatsappLabel)}</b></li><li>Email: <b>${esc(C.email)}</b></li><li>Alamat: <b>${esc(C.alamat)}</b></li></ul>`)}
      <section><h2 class="min-h-[46px] lg:min-h-[28px] flex items-center">Jam Buka</h2><p class="lg:mt-2">${esc(C.jam)}</p>
        <h2 class="mt-7">Langganan Newsletter</h2>
        <form x-data="{ email: '', error: '' }" novalidate @submit.prevent="if (!/^\\S+@\\S+\\.\\S+$/.test(email)) { error = 'Masukkan email yang lengkap, misalnya nama@email.com' } else { error = ''; email = ''; $store.ui.notify('Terima kasih, emailmu sudah dicatat') }">
          <div class="news mt-2"><label for="nl" class="sr-only">Email</label><input id="nl" type="email" x-model="email" :aria-invalid="!!error" autocomplete="email" placeholder="Email kamu"><button class="icon-btn" aria-label="Daftar newsletter">${icon('mail')}</button></div>
          <p class="text-sm mt-2 font-semibold" x-cloak x-show="error" x-text="error" role="alert"></p></form></section>
    </div>
    <div class="grid gap-6 py-8"><p class="pays"><span class="sr-only">Pengiriman: </span>${['Gojek', 'Grab', 'JNE'].map((x) => `<span>${x}</span>`).join('')}</p>
      <p class="pays"><span class="sr-only">Pembayaran: </span>${['BCA', 'Mandiri', 'BNI', 'BRI', 'QRIS', 'GoPay', 'OVO', 'DANA', 'ShopeePay'].map((x) => `<span>${x}</span>`).join('')}</p></div>
    <p class="text-center text-sm pb-8">Hanya untuk usia 21+. Minum secara bertanggung jawab. Prototype: harga, stok, dan metode pembayaran adalah ilustrasi.</p>
  </div></footer>`;

  /* ---------------------------------------------------------------- API */
  T.top = (active = '') => mount(sprite + ageGate + header(active));
  T.bottom = (active = '') => mount(footer + bottomNav(active) + waFloat + scrim + menuPanel + cartPanel + accountPanel + quickPanel + toast);
  T.stepper = stepper;
})();
