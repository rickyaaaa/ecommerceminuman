/* Menghubungkan kelas Tailwind (bg-surface, text-brand, dst.) ke CSS variables di theme.css.
   Semua kelas yang sudah dipakai tersimpan di assets/css/utilities.css, jadi situs tidak perlu mengompilasi CSS di HP pengunjung.
   Mau menambah kelas Tailwind baru di HTML? Ubah tailwindCdn jadi true di assets/data/config.js. */
window.TWR_TAILWIND = {
  corePlugins: { preflight: false }, // reset sudah ada di theme.css,
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface-2)', line: 'var(--line)', strong: 'var(--line-strong)',
        text: 'var(--text)', muted: 'var(--muted)', brand: 'var(--brand)', brandh: 'var(--brand-hover)', save: 'var(--save)',
      },
      fontFamily: { display: 'var(--font-display)', body: 'var(--font-body)' },
      borderRadius: { DEFAULT: '8px', lg: '12px' },
    },
  },
};

if (window.TWR_CONFIG && window.TWR_CONFIG.tailwindCdn) {
  const cdn = document.createElement('script');
  cdn.src = 'https://cdn.tailwindcss.com/3.4.17';
  cdn.onload = () => { tailwind.config = window.TWR_TAILWIND; };
  document.head.append(cdn);
}
