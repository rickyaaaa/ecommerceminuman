// Memberi versi ?v=... pada gambar, CSS, dan JS, supaya CDN dan browser tidak menyajikan file lama.
// Versi dihitung dari isi file, jadi hanya berubah kalau filenya berubah. Jalankan sebelum commit: node tools/version.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), 'utf8');
const list = (dir, ext) => readdirSync(new URL(dir, ROOT)).filter((f) => f.endsWith(ext)).map((f) => dir + f);
const version = (f) => {
  const raw = readFileSync(new URL(f, ROOT));
  return createHash('sha256').update(/\.(webp|png|jpg)$/.test(f) ? raw : raw.toString('utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
};
const stamp = (file, pattern) => writeFileSync(new URL(file, ROOT), read(file).replace(pattern, (_, f) => `${f}?v=${version(f)}`));

const IMG = /(assets\/img\/[\w./-]+\.(?:svg|webp|png|jpg))(?:\?v=\w+)?/g;
const CODE = /(assets\/(?:css|js|data)\/[\w.-]+\.(?:css|js))(?:\?v=\w+)?(?=")/g;
// Data dan JS dulu, karena isinya menentukan versi yang ditulis di HTML
for (const f of [...list('assets/data/', '.js'), ...list('assets/js/', '.js')]) stamp(f, IMG);
for (const f of list('./', '.html')) { stamp(f, IMG); stamp(f, CODE); }
console.log('Versi gambar, CSS, dan JS diperbarui.');
