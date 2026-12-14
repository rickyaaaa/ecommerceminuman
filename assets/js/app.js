/* ==========================================================================
   app.js - helper, Alpine stores (age, ui, cart, wish), dan kartu produk.
   Dimuat sebelum Alpine. Isi katalog ada di assets/data/products.js.
   ========================================================================== */
(() => {
  const C = window.TWR_CONFIG;
  const P = window.TWR_PRODUCTS;
  adminOverride(C, P);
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

  const alcohol = (p) => !['mixers', 'glassware'].includes(p.category);
  const soldOut = (p) => !!p && p.stock === 0; // stok hanya ada kalau diubah dari dashboard admin

  /* Kartu produk: dipakai di semua halaman */
  function card(p) {
    const price = finalPrice(p);
    const tag = soldOut(p) ? ['soldout', 'Stok Habis'] : p.badges.includes('low-stock') ? ['low-stock', BADGE['low-stock']] : p.badges.includes('new') ? ['new', BADGE.new] : null;
    return `<article class="pcard">
      <div class="pcard-media"><img src="${p.image}" alt="" width="730" height="730" loading="lazy" decoding="async">
        ${tag ? `<div class="badges"><span class="badge badge-${tag[0]}">${tag[1]}</span></div>` : ''}
        ${p.salePrice ? `<span class="save">Hemat ${percent(p)}%</span>` : ''}${alcohol(p) ? '<span class="age21" aria-hidden="true">21+</span>' : ''}</div>
      <p class="pcard-brand">${esc(p.brand)}</p>
      <h3 class="pcard-title"><a href="product.html?id=${p.id}" title="${esc(p.name)}">${esc(p.name)} ${esc(p.volume || '')}</a></h3>
      <p class="price">${p.salePrice ? `<s class="price-old"><span class="sr-only">Harga normal </span>${rp(p.price)}</s>` : ''}<span class="price-now ${p.salePrice ? 'is-sale' : ''}">${rp(price)}</span></p>
      <div class="pcard-actions">
        <button type="button" class="icon-btn qv" @click="$store.ui.quickView('${p.id}')" aria-label="Lihat cepat ${esc(p.name)}">${icon('search')}</button>
        <button type="button" class="icon-btn add" @click="$store.cart.add('${p.id}')" aria-label="Tambah ${esc(p.name)} ke keranjang"${soldOut(p) ? ' disabled' : ''}>${icon('cart-plus')}</button>
      </div>
    </article>`;
  }

  /* Baris produk yang bisa digeser, dengan tombol panah di desktop */
  const rail = (list) => `<div class="products rail-wrap" x-data="rail">
      <div class="rail bleed" x-ref="rail" @scroll.passive.throttle.100ms="update()" @resize.window.debounce="update()">${pickList(list).map((p) => `<div>${card(p)}</div>`).join('')}</div>${arrows}</div>`;
  const pickList = (list) => list.map((x) => (typeof x === 'string' ? byId.get(x) : x)).filter(Boolean);
  const arrows = `<button type="button" class="arrow arrow-l" aria-label="Geser ke kiri" :disabled="atStart" @click="go(-1)">${icon('chevron-left', 'icon-sm')}</button><button type="button" class="arrow arrow-r" aria-label="Geser ke kanan" :disabled="atEnd" @click="go(1)">${icon('chevron-right', 'icon-sm')}</button>`;

  /* Banner kecil: latar warna + botol dari katalog. Ganti dengan foto kampanye kalau sudah ada. */
  const banner = (b) => `<a class="bnr ${b.flip ? 'flip' : ''}" href="${b.href}" style="background:${b.bg}${b.ink ? ';color:' + b.ink : ''}"><span class="bnr-t"><b>${b.title}</b><span>${b.text}</span></span><span class="bnr-i" aria-hidden="true">${pickList(b.items).map((p) => `<img src="${p.image}" alt="" width="730" height="730" loading="lazy">`).join('')}</span></a>`;
  const banners = (cls, list) => `<div class="banners ${cls} rail-wrap" x-data="rail"><div class="rail bleed" x-ref="rail" @scroll.passive.throttle.100ms="update()" @resize.window.debounce="update()">${list.map(banner).join('')}</div>${arrows}</div>`;

  window.TWR = {
    C, P, store, esc, icon, rp, param, sizeOf, finalPrice, percent, spec, badges, wa, search, card, rail, banners, arrows, alcohol, soldOut,
    put: (html) => document.currentScript.insertAdjacentHTML('beforebegin', html), // tulis HTML di posisi <script> yang memanggil
    get: (id) => byId.get(id),
    pick: (ids) => ids.map((id) => byId.get(id)).filter(Boolean),
    category: (id) => window.TWR_CATEGORIES.find((c) => c.id === id),
    best: P.filter((p) => p.badges.includes('best-seller')).sort((a, b) => b.popularity - a.popularity),
    sale: P.filter((p) => p.salePrice && p.category !== 'koleksi').sort((a, b) => percent(b) - percent(a)),
    fresh: P.filter((p) => p.badges.includes('new')).sort((a, b) => b.added - a.added),
    brands: [...new Set(P.filter((p) => p.category !== 'koleksi').map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'id'))
      .map((name) => ({ name, count: P.filter((p) => p.brand === name).length })),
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
      quick: null, // produk yang tampil di Lihat Cepat
      open(name) { this.toast.show = false; this.panel = name; },
      close() { this.panel = null; },
      quickView(id) { this.quick = byId.get(id); this.open('quick'); },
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
        if (soldOut(p)) { Alpine.store('ui').notify('Stok produk ini sedang habis'); return; }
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

    /* ---------- Terakhir dilihat ---------- */
    Alpine.store('recent', {
      ids: store.get('recent', []).filter((id) => byId.has(id)),
      see(id) { this.ids = [id, ...this.ids.filter((i) => i !== id)].slice(0, 12); store.set('recent', this.ids); },
      except(id) { return this.ids.filter((i) => i !== id); },
    });

    /* Tab lain mengubah keranjang: ikut sinkron */
    window.addEventListener('storage', (e) => {
      if (e.key === 'twr_cart') Alpine.store('cart').items = store.get('cart', []).filter((i) => byId.has(i.id));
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
    Alpine.store('cart').items = store.get('cart', []).filter((i) => byId.has(i.id));
  });

  /* ------------------------------------------------------------------------
     Perubahan dari dashboard admin (admin.html, prototype).
     Disimpan di localStorage browser ini, lalu ditimpakan ke katalog & config
     sebelum halaman dirender. localStorage kosong = toko persis seperti data asli.
     ------------------------------------------------------------------------ */
  function adminOverride(config, list) {
    const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
    const num = (v) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : undefined);
    const str = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : undefined);
    const cats = window.TWR_CATEGORIES || [];
    const BADGES = ['new', 'low-stock', 'best-seller'];

    // Hanya field yang dikenal, dengan tipe yang benar
    const fields = (src) => {
      const out = {};
      const set = (k, v) => { if (v !== undefined) out[k] = v; };
      ['name', 'brand', 'region', 'country', 'volume', 'cask'].forEach((k) => set(k, str(src[k], 160)));
      set('description', str(src.description, 2000));
      set('image', typeof src.image === 'string' && /^(assets\/|data:image\/)/.test(src.image) ? src.image : undefined);
      ['price', 'stock'].forEach((k) => set(k, num(src[k])));
      ['age', 'abv'].forEach((k) => set(k, src[k] === null ? null : num(src[k])));
      if ('salePrice' in src) out.salePrice = num(src.salePrice) || null;
      if (Array.isArray(src.badges)) out.badges = src.badges.filter((b) => BADGES.includes(b));
      if (src.tasting && typeof src.tasting === 'object') {
        const t = { nose: str(src.tasting.nose, 200) || '', palate: str(src.tasting.palate, 200) || '', finish: str(src.tasting.finish, 200) || '' };
        out.tasting = t.nose || t.palate || t.finish ? t : null;
      }
      const cat = cats.find((c) => c.id === src.category);
      if (cat) { out.category = cat.id; out.subcategory = cat.subs.some((s) => s.id === src.subcategory) ? src.subcategory : cat.subs[0].id; }
      ['name', 'brand', 'country', 'volume'].forEach((k) => { if (out[k] === '') delete out[k]; });
      return out;
    };
    // Badge promo mengikuti harga promo; harga ukuran utama ikut berubah
    const tidy = (p) => {
      if (p.salePrice && !(p.salePrice < p.price)) p.salePrice = null;
      p.badges = (p.badges || []).filter((b) => b !== 'sale').concat(p.salePrice ? ['sale'] : []);
      if (p.sizes) { const s = p.sizes.find((x) => x.volume === p.volume); if (s) { s.price = p.price; s.salePrice = p.salePrice; } }
    };

    const data = read('twr_admin_products');
    if (data) {
      const deleted = Array.isArray(data.deleted) ? data.deleted : [];
      for (let i = list.length - 1; i >= 0; i--) if (deleted.includes(list[i].id)) list.splice(i, 1);
      const edits = data.edits && typeof data.edits === 'object' ? data.edits : {};
      list.forEach((p) => { if (edits[p.id]) { Object.assign(p, fields(edits[p.id])); tidy(p); } });
      const top = Math.max(0, ...list.map((p) => p.added || 0));
      (Array.isArray(data.added) ? data.added : []).forEach((raw, i) => {
        if (!raw || !/^[a-z0-9-]{2,80}$/.test(raw.id) || list.some((p) => p.id === raw.id)) return;
        const f = fields(raw);
        if (!f.name || !f.category || typeof f.price !== 'number') return;
        const p = {
          id: raw.id, brand: 'Lainnya', region: '', country: 'Lainnya', age: null, abv: null, volume: '700ml', salePrice: null, badges: [],
          popularity: 50, added: top + 1 + i, cask: '', tasting: null, description: '', image: 'assets/img/products/default.svg?v=07cfa129', ...f,
        };
        if (!p.country) p.country = 'Lainnya';
        if (!p.volume) p.volume = '700ml';
        if (!p.brand) p.brand = 'Lainnya';
        tidy(p);
        list.push(p);
      });
    }

    const cfg = read('twr_admin_config');
    if (cfg) {
      const pc = cfg.promoCode;
      if (pc && /^[A-Z0-9]{3,20}$/.test(pc.code) && num(pc.percent) && pc.percent <= 90) config.promoCode = { code: pc.code, percent: pc.percent };
      if (cfg.shipping && typeof cfg.shipping === 'object') config.shipping.forEach((s) => { const v = num(cfg.shipping[s.id]); if (v !== undefined) s.price = v; });
    }
  }
})();
