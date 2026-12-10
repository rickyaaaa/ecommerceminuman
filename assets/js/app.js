/* ==========================================================================
   app.js - helper, Alpine stores (age, ui, cart, wish), dan kartu produk.
   Dimuat sebelum Alpine. Isi katalog ada di assets/data/products.js.
   ========================================================================== */
(() => {
  const C = window.TWR_CONFIG;
  const P = window.TWR_PRODUCTS;
  const byId = new Map(P.map((p) => [p.id, p]));

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('twr_' + key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('twr_' + key, JSON.stringify(value)); } catch (e) { /* mode privat: cart tetap jalan di halaman ini */ }
    },
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const param = (k) => new URLSearchParams(location.search).get(k);
  const BADGE = { sale: 'Promo', new: 'Baru', 'low-stock': 'Stok Terbatas', 'best-seller': 'Best Seller' };

  const sizeOf = (p, volume) => (p.sizes && p.sizes.find((s) => s.volume === volume)) || { volume: p.volume, price: p.price, salePrice: p.salePrice };
  const finalPrice = (x) => x.salePrice || x.price;
  const percent = (x) => (x.salePrice ? Math.round((1 - x.salePrice / x.price) * 100) : 0);
  const spec = (p) => [p.volume, p.abv ? String(p.abv).replace('.', ',') + '%' : null].filter(Boolean).join(' · ');
  const badges = (p) => p.badges.map((b) => ({ key: b, label: b === 'sale' ? `-${percent(p)}%` : BADGE[b] }));
  const wa = (text) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;

  function search(q) {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const cat = Object.fromEntries(window.TWR_CATEGORIES.map((c) => [c.id, c.name + ' ' + c.subs.map((s) => s.id + ' ' + s.name).join(' ')]));
    return P.filter((p) => {
      const sub = window.TWR_CATEGORIES.find((c) => c.id === p.category).subs.find((s) => s.id === p.subcategory);
      const hay = [p.name, p.brand, p.region, p.country, p.category, sub && sub.name].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    }).sort((a, b) => b.popularity - a.popularity);
  }

  function card(p) {
    const price = finalPrice(p);
    return `<article class="pcard">
      <div class="pcard-media">
        <a href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.image}" alt="" width="600" height="800" loading="lazy" decoding="async"></a>
        <div class="badges">${badges(p).slice(0, 2).map((b) => `<span class="badge badge-${b.key}">${b.label}</span>`).join('')}</div>
        <button type="button" class="icon-btn pcard-wish" @click="$store.wish.toggle('${p.id}')" :aria-pressed="$store.wish.has('${p.id}')" aria-label="Simpan ${esc(p.name)} ke wishlist">${icon('heart', 'icon-heart')}</button>
        <button type="button" class="btn btn-primary pcard-quick" @click="$store.cart.add('${p.id}')" aria-label="Tambah ${esc(p.name)} ke keranjang">Tambah ke Keranjang</button>
        <button type="button" class="pcard-plus" @click="$store.cart.add('${p.id}')" aria-label="Tambah ${esc(p.name)} ke keranjang">${icon('plus')}</button>
      </div>
      <p class="eyebrow mt-4">${esc(p.brand)} · ${esc(p.region)}</p>
      <h3 class="pcard-title mt-1"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
      <p class="muted text-[13px] mt-1 num">${esc(spec(p))}</p>
      <p class="price mt-2 flex flex-wrap items-baseline gap-x-2">
        ${p.salePrice ? `<s class="price-old"><span class="sr-only">Harga normal </span>${rp(p.price)}</s>` : ''}<span class="price-now">${rp(price)}</span>
      </p>
    </article>`;
  }

  window.TWR = {
    C, P, store, esc, icon, rp, param, sizeOf, finalPrice, percent, spec, badges, wa, search, card,
    get: (id) => byId.get(id),
    pick: (ids) => ids.map((id) => byId.get(id)).filter(Boolean),
    category: (id) => window.TWR_CATEGORIES.find((c) => c.id === id),
    best: P.filter((p) => p.badges.includes('best-seller')).sort((a, b) => b.popularity - a.popularity),
    sale: P.filter((p) => p.salePrice && p.category !== 'koleksi').sort((a, b) => percent(b) - percent(a)),
    fresh: P.filter((p) => p.badges.includes('new')).sort((a, b) => b.added - a.added),
    brands: [...new Set(P.filter((p) => p.category !== 'koleksi').map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'id'))
      .map((name) => ({ name, count: P.filter((p) => p.brand === name).length })),
  };

  /* Judul, deskripsi, dan canonical untuk halaman yang isinya ditentukan ?id= */
  window.TWR.meta = (item, page) => {
    const set = (sel, value) => document.querySelector(sel)?.setAttribute('content', value);
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = new URL(page + (item ? '?id=' + item.id : ''), location.href).href;
    document.head.append(link);
    if (!item) return;
    const title = (item.name || item.title) + ' | ' + C.name;
    const text = item.description || item.excerpt;
    document.title = title;
    set('meta[name=description]', text);
    set('meta[property="og:title"]', title);
    set('meta[property="og:description"]', text);
  };

  document.addEventListener('alpine:init', () => {
    /* ---------- Age gate ---------- */
    Alpine.store('age', {
      ok: store.get('age_ok', false) === true,
      denied: false,
      accept() { this.ok = true; store.set('age_ok', true); document.documentElement.classList.add('age-ok'); },
      deny() { this.denied = true; },
    });

    /* ---------- UI: panel, toast, bahasa ---------- */
    Alpine.store('ui', {
      panel: null, // 'cart' | 'menu' | 'search' | 'account' | 'filter'
      toast: { show: false, text: '', action: null },
      lang: 'ID',
      waHref: null, // halaman produk mengisi pesan WA yang lebih spesifik
      _timer: null,
      open(name) { this.toast.show = false; this.panel = name; },
      close() { this.panel = null; },
      notify(text, action = null) {
        clearTimeout(this._timer);
        this.toast = { show: true, text, action };
        this._timer = setTimeout(() => { this.toast.show = false; }, 3200);
      },
      setLang(l) {
        this.lang = l;
        if (l === 'EN') { this.notify('Versi English menyusul di tahap berikutnya'); setTimeout(() => { this.lang = 'ID'; }, 1600); }
      },
    });

    /* ---------- Keranjang ---------- */
    Alpine.store('cart', {
      items: store.get('cart', []).filter((i) => byId.has(i.id) && i.qty > 0),
      code: store.get('promo', null),
      bump: false,
      get lines() {
        return this.items.map((i) => {
          const product = byId.get(i.id);
          const size = sizeOf(product, i.volume);
          return { ...i, key: i.id + '|' + i.volume, product, unit: finalPrice(size), normal: size.price, total: finalPrice(size) * i.qty };
        });
      },
      get count() { return this.items.reduce((n, i) => n + i.qty, 0); },
      get subtotal() { return this.lines.reduce((n, l) => n + l.total, 0); },
      get discount() { return this.code === C.promoCode.code ? Math.round(this.subtotal * C.promoCode.percent / 100) : 0; },
      get total() { return this.subtotal - this.discount; },
      get mixers() {
        const hasBottle = this.lines.some((l) => ['whisky', 'spirits', 'koleksi'].includes(l.product.category));
        return hasBottle ? P.filter((p) => p.category === 'mixers' && !this.items.some((i) => i.id === p.id)) : [];
      },
      save() { store.set('cart', this.items); store.set('promo', this.code); },
      add(id, qty = 1, volume = null, quiet = false) {
        const p = byId.get(id);
        if (!p) return;
        const vol = volume || p.volume;
        const found = this.items.find((i) => i.id === id && i.volume === vol);
        if (found) found.qty = Math.min(99, found.qty + qty); else this.items.push({ id, volume: vol, qty });
        this.save();
        this.bump = false;
        requestAnimationFrame(() => { this.bump = true; setTimeout(() => { this.bump = false; }, 460); });
        if (!quiet) Alpine.store('ui').notify('Ditambahkan ke keranjang', { label: 'Lihat', run: () => Alpine.store('ui').open('cart') });
      },
      setQty(line, qty) {
        const item = this.items.find((i) => i.id === line.id && i.volume === line.volume);
        if (!item) return;
        if (qty < 1) return this.remove(line);
        item.qty = Math.min(99, qty);
        this.save();
      },
      remove(line) {
        const index = this.items.findIndex((i) => i.id === line.id && i.volume === line.volume);
        if (index < 0) return;
        const [gone] = this.items.splice(index, 1);
        this.save();
        Alpine.store('ui').notify('Produk dihapus', { label: 'Batalkan', run: () => { this.items.splice(index, 0, gone); this.save(); Alpine.store('ui').toast.show = false; } });
      },
      applyCode(input) {
        const ok = String(input).trim().toUpperCase() === C.promoCode.code;
        if (ok) { this.code = C.promoCode.code; this.save(); }
        return ok;
      },
      removeCode() { this.code = null; this.save(); },
      clear() { this.items = []; this.code = null; this.save(); },
      waText() {
        const list = this.lines.map((l) => `- ${l.product.name} (${l.volume}) x${l.qty}: ${rp(l.total)}`).join('\n');
        return `Halo The Whisky Reserve, saya ingin memesan:\n${list}\n\nTotal sementara: ${rp(this.total)}`;
      },
    });

    /* ---------- Wishlist ---------- */
    Alpine.store('wish', {
      ids: store.get('wish', []).filter((id) => byId.has(id)),
      has(id) { return this.ids.includes(id); },
      get products() { return window.TWR.pick(this.ids); },
      toggle(id) {
        const on = !this.has(id);
        this.ids = on ? [...this.ids, id] : this.ids.filter((i) => i !== id);
        store.set('wish', this.ids);
        Alpine.store('ui').notify(on ? 'Disimpan ke wishlist' : 'Dihapus dari wishlist', on ? { label: 'Lihat', run: () => Alpine.store('ui').open('account') } : null);
      },
    });

    /* Tab lain mengubah keranjang: ikut sinkron */
    window.addEventListener('storage', (e) => {
      if (e.key === 'twr_cart') Alpine.store('cart').items = store.get('cart', []);
      if (e.key === 'twr_wish') Alpine.store('wish').ids = store.get('wish', []);
    });

    /* Rel horizontal dengan tombol panah */
    Alpine.data('rail', () => ({
      atStart: true,
      atEnd: false,
      init() { this.$nextTick(() => this.update()); },
      update() {
        const el = this.$refs.rail;
        this.atStart = el.scrollLeft < 8;
        this.atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      },
      go(dir) { const el = this.$refs.rail; el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' }); },
    }));
  });

  /* Setelah halaman tenang, muat sisa gambar lazy supaya scroll cepat & mega menu tidak pernah kosong */
  window.addEventListener('load', () => setTimeout(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }), 1200));

  /* Kembali lewat tombol Back (bfcache): tutup panel & muat ulang isi keranjang */
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted || !window.Alpine) return;
    Alpine.store('ui').close();
    Alpine.store('cart').items = store.get('cart', []);
  });
})();
