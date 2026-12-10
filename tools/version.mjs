// Memberi versi ?v=... pada CSS dan JS di semua halaman, supaya CDN Hostinger tidak menyajikan file lama.
// Versi dihitung dari isi file, jadi hanya berubah kalau filenya berubah. Jalankan sebelum commit: node tools/version.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), 'utf8');
const version = (f) => createHash('sha256').update(read(f).replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);

for (const page of readdirSync(ROOT).filter((f) => f.endsWith('.html'))) {
  const out = read(page).replace(/(href|src)="(assets\/(?:css|js|data)\/[\w.-]+)(?:\?v=\w+)?"/g, (_, attr, f) => `${attr}="${f}?v=${version(f)}"`);
  writeFileSync(new URL(page, ROOT), out);
}
console.log('Versi CSS dan JS diperbarui.');
