// 1. Menulis konten yang dibaca bot tanpa JavaScript: blok <noscript>, JSON-LD, sitemap.xml, robots.txt, llms.txt.
// 2. Memberi versi (?v=...) pada CSS/JS di semua halaman, supaya CDN tidak menyajikan file lama setelah deploy.
// Jalankan setelah mengubah isi assets/ atau FAQ di bantuan.html:  node tools/seo.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SITE = 'https://demo.ricksitestudio.com/';
const read = (f) => readFileSync(ROOT + f, 'utf8');
const win = {};
for (const f of ['config', 'products', 'guides']) new Function('window', read(`assets/data/${f}.js`))(win);
const { TWR_PRODUCTS: P, TWR_CATEGORIES: CATS, TWR_GUIDES: G, TWR_CONFIG: C } = win;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (p) => `product.html?id=${p.id}`;
const facts = (p) => [p.brand, [...new Set([p.region, p.country])].filter(Boolean).join(', '), p.age && `${p.age} tahun`, p.abv && `${String(p.abv).replace('.', ',')}% ABV`, p.volume].filter(Boolean).join(' · ');
const notes = (p) => (p.tasting ? `Aroma: ${p.tasting.nose}. Rasa: ${p.tasting.palate}. Finish: ${p.tasting.finish}.` : '');
const byCat = CATS.map((c) => ({ ...c, items: P.filter((p) => p.category === c.id) })).filter((c) => c.items.length);

function put(file, html) {
  const src = read(file);
  const block = `<!-- seo:start (dibuat oleh tools/seo.mjs, jangan diedit manual) -->\n${html}\n<!-- seo:end -->`;
  const out = src.includes('<!-- seo:start')
    ? src.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, () => block)
    : src.replace('</main>', () => `${block}\n</main>`);
  if (out === src && !src.includes(block)) throw new Error('Penanda tidak ditemukan di ' + file);
  writeFileSync(ROOT + file, out);
}
const noscript = (html) => `<noscript><div class="wrap prose py-10">${html}</div></noscript>`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;

const catalog = byCat.map((c) => `<h2>${esc(c.name)}</h2><p>${esc(c.desc)}</p><ul>${c.items.map((p) => `<li><a href="${url(p)}">${esc(p.name)}</a> (${esc(facts(p))}). ${esc(p.description)} ${esc(notes(p))}</li>`).join('\n')}</ul>`).join('\n');

put('index.html', noscript(`<h2>Kategori</h2><ul>${byCat.map((c) => `<li><a href="shop.html?cat=${c.id}">${esc(c.name)}</a>: ${esc(c.desc)}</li>`).join('')}</ul><h2>Panduan</h2><ul>${G.map((g) => `<li><a href="panduan.html?id=${g.id}">${esc(g.title)}</a>: ${esc(g.excerpt)}</li>`).join('')}</ul><p>Prototype. Harga dan stok ilustrasi. Hanya untuk usia 21 tahun ke atas.</p>`)
  + '\n' + ld({ '@type': 'WebSite', name: C.name, url: SITE, inLanguage: 'id', description: 'Prototype toko online whisky dan spirits. Harga, stok, dan rating adalah ilustrasi.' }));
put('shop.html', noscript(catalog));
put('product.html', noscript(`<p>Halaman ini membutuhkan JavaScript. Keterangan semua produk juga tersedia di <a href="shop.html">katalog</a>.</p>`));
put('brands.html', noscript(`<ul>${[...new Set(P.filter((p) => p.category !== 'koleksi').map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'id')).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`));
put('panduan.html', noscript(G.map((g) => `<article><h2>${esc(g.title)}</h2><p>${esc(g.excerpt)}</p>${g.body.map(([h, ps]) => (h ? `<h3>${esc(h)}</h3>` : '') + ps.map((t) => `<p>${esc(t)}</p>`).join('')).join('')}</article>`).join('\n')));

// FAQ dibaca dari bantuan.html. Jawaban yang masih berisi [PLACEHOLDER] tidak ikut.
const faqSrc = read('bantuan.html').match(/items: (\[[\s\S]*?\n\s*\]) \}/)[1];
const faq = new Function('return ' + faqSrc)().filter(([, a]) => !a.includes('['));
put('bantuan.html', noscript(`<h2>FAQ</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`)
  + '\n' + ld({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }));

const pages = ['', 'shop.html', 'brands.html', 'about.html', 'panduan.html', 'bantuan.html', ...G.map((g) => `panduan.html?id=${g.id}`), ...P.map(url)];
writeFileSync(ROOT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${esc(SITE + p)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(ROOT + 'robots.txt', `# Semua mesin pencari dan bot AI boleh membaca situs ini\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(ROOT + 'llms.txt', `# ${C.name}

> Prototype toko online whisky dan spirits berbahasa Indonesia, untuk pengunjung usia 21 tahun ke atas. Katalognya berisi ${P.length} produk dengan asal, umur, kadar alkohol, dan catatan rasa.

Ini situs demo. Harga, stok, dan rating adalah ilustrasi, checkout tidak memproses pembayaran, dan pesanan tidak dikirim. Jangan mengutip harga dari situs ini sebagai harga sebenarnya.

## Halaman

- [Beranda](${SITE}): sorotan koleksi, promo, dan pilihan kurator
- [Katalog](${SITE}shop.html): semua produk dengan filter region, brand, umur, dan harga
- [Brands](${SITE}brands.html): daftar brand A sampai Z
- [Tentang](${SITE}about.html): cara produk dipilih
- [Bantuan](${SITE}bantuan.html): FAQ, pengiriman, syarat, dan privasi

## Panduan

${G.map((g) => `- [${g.title}](${SITE}panduan.html?id=${g.id}): ${g.excerpt}`).join('\n')}

${byCat.map((c) => `## ${c.name}\n\n${c.desc}\n\n${c.items.map((p) => `- [${p.name}](${SITE}${url(p)}): ${facts(p)}. ${notes(p)}`.trim()).join('\n')}`).join('\n\n')}
`);
// Versi dihitung dari isi file, jadi hanya berubah kalau filenya berubah
const version = (f) => createHash('sha256').update(read(f).replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
for (const page of readdirSync(ROOT).filter((f) => f.endsWith('.html'))) {
  writeFileSync(ROOT + page, read(page).replace(/(href|src)="(assets\/(?:css|js|data)\/[\w.-]+)(?:\?v=\w+)?"/g, (_, attr, f) => `${attr}="${f}?v=${version(f)}"`));
}
console.log(`Selesai: ${P.length} produk, ${G.length} panduan, ${faq.length} FAQ, ${pages.length} URL di sitemap.`);
