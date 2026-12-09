/*
 * tw-config.js — konfigurasi Tailwind Play CDN untuk frontend Asgar Barber.
 * Semua nilai mengikuti DESIGN.md (token "Asgar Tokens", mode Dark).
 * Dimuat tepat setelah <script src="https://cdn.tailwindcss.com">.
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        // semantic: latar & garis
        base: '#0E0F0C',        // bg-base (kanvas halaman)
        surface: '#161813',     // bg-surface (kartu, modal)
        elevated: '#1E211B',    // bg-elevated (header tabel, item bertingkat)
        subtle: '#272B23',      // bg-subtle
        line: '#30352B',        // border-default
        'line-strong': '#454B3F', // border-strong
        // semantic: teks
        ink: '#F4F5F0',         // text-primary
        'ink-2': '#A9AEA1',     // text-secondary
        'ink-3': '#8A9083',     // text-muted (caption saja)
        // aksi & aksen
        lime: { DEFAULT: '#C8F04A', hover: '#B5DE33', subtle: '#2A3314' },
        'on-lime': '#11130F',
        gold: { DEFAULT: '#E9C27A', subtle: '#3A2F1A' },
        purple: { DEFAULT: '#A98BF5', subtle: '#2B2341' },
        cream: '#EDE6D6',
        // status
        success: '#4ADE80',
        warning: '#FACC15',
        info: '#60A5FA',
        danger: { DEFAULT: '#F87171', solid: '#DC2626' },
      },
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['64px', { lineHeight: '72px', letterSpacing: '-0.02em', fontWeight: '600' }],
        h1: ['48px', { lineHeight: '56px', letterSpacing: '-0.015em', fontWeight: '600' }],
        h2: ['36px', { lineHeight: '44px', letterSpacing: '-0.01em', fontWeight: '600' }],
        h3: ['24px', { lineHeight: '32px', fontWeight: '600' }],
        h4: ['18px', { lineHeight: '28px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px' }],
        body: ['16px', { lineHeight: '24px' }],
        'body-sm': ['14px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px' }],
        label: ['14px', { lineHeight: '20px', fontWeight: '500' }],
        stat: ['30px', { lineHeight: '36px', fontWeight: '600' }],
        overline: ['12px', { lineHeight: '16px', letterSpacing: '0.08em', fontWeight: '600' }],
      },
      borderRadius: {
        xs: '8px',   // tombol aksi, pagination
        sm: '12px',  // input form, header tabel
        md: '16px',  // list item, toast
        lg: '20px',  // kartu layanan
        xl: '24px',  // kartu, modal
        '2xl': '28px', // hero, banner
      },
      boxShadow: {
        modal: '0 24px 64px rgba(0,0,0,.5)',
        toast: '0 16px 40px rgba(0,0,0,.45)',
      },
    },
  },
  plugins: [
    function ({ addBase, addComponents, theme }) {
      const c = (k) => theme('colors.' + k);

      addBase({
        html: {
          backgroundColor: c('base'),
          color: c('ink'),
          colorScheme: 'dark', // picker tanggal/jam bawaan ikut gelap
          fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif",
          scrollBehavior: 'smooth',
        },
        '::selection': { backgroundColor: c('lime.DEFAULT'), color: c('on-lime') },
        // Fokus keyboard: ring lime 2px (DESIGN.md › Accessibility)
        ':focus-visible': { outline: '2px solid ' + c('lime.DEFAULT'), outlineOffset: '2px' },
      });

      addComponents({
        // Konten 1200px (frame 1440 → padding samping 120px)
        '.container-ab': {
          width: '100%', maxWidth: '1240px', marginLeft: 'auto', marginRight: 'auto',
          paddingLeft: '20px', paddingRight: '20px',
        },

        // Button: pill, Md 48px / Sm 36px
        '.btn': {
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          height: '48px', padding: '0 24px', borderRadius: '9999px',
          fontSize: '16px', lineHeight: '24px', fontWeight: '500', whiteSpace: 'nowrap',
          transition: 'background-color .2s, border-color .2s, color .2s, transform .2s',
          cursor: 'pointer',
          '&:active': { transform: 'translateY(1px)' },
          '&:disabled': { opacity: '.5', cursor: 'not-allowed' },
        },
        '.btn-sm': { height: '36px', padding: '0 16px', fontSize: '14px', lineHeight: '20px' },
        '.btn-primary': {
          backgroundColor: c('lime.DEFAULT'), color: c('on-lime'),
          '&:hover': { backgroundColor: c('lime.hover') },
        },
        '.btn-secondary': {
          backgroundColor: 'transparent', color: c('ink'), border: '1px solid ' + c('line-strong'),
          '&:hover': { backgroundColor: c('elevated'), borderColor: c('ink-3') },
        },
        '.btn-gold': {
          backgroundColor: c('gold.DEFAULT'), color: c('on-lime'),
          '&:hover': { filter: 'brightness(.94)' },
        },
        '.btn-ghost': {
          backgroundColor: 'transparent', color: c('ink-2'),
          '&:hover': { color: c('ink'), backgroundColor: c('elevated') },
        },
        '.btn-icon': {
          display: 'inline-grid', placeItems: 'center', width: '48px', height: '48px',
          borderRadius: '9999px', border: '1px solid ' + c('line-strong'),
          backgroundColor: 'rgba(14,15,12,.6)', color: c('ink'),
          transition: 'background-color .2s, color .2s, border-color .2s',
          '&:hover': { backgroundColor: c('lime.DEFAULT'), color: c('on-lime'), borderColor: c('lime.DEFAULT') },
        },

        // Input Field: Default / Error (form booking: radius 12)
        '.label': { display: 'block', marginBottom: '8px', fontSize: '14px', lineHeight: '20px', fontWeight: '500', color: c('ink') },
        '.input': {
          display: 'block', width: '100%', height: '48px', padding: '0 16px',
          backgroundColor: c('surface'), color: c('ink'),
          border: '1px solid ' + c('line'), borderRadius: '12px',
          fontSize: '16px', lineHeight: '24px',
          transition: 'border-color .2s, box-shadow .2s',
          '&::placeholder': { color: c('ink-3') },
          '&:hover': { borderColor: c('line-strong') },
          '&:focus': { outline: 'none', borderColor: c('lime.DEFAULT'), boxShadow: '0 0 0 3px rgba(200,240,74,.18)' },
          '&[aria-invalid="true"]': { borderColor: c('danger.DEFAULT') },
          '&[aria-invalid="true"]:focus': { boxShadow: '0 0 0 3px rgba(248,113,113,.2)' },
        },
        'textarea.input': { height: 'auto', minHeight: '104px', padding: '12px 16px', resize: 'vertical' },
        'select.input': {
          appearance: 'none', paddingRight: '44px', cursor: 'pointer',
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23A9AEA1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center',
        },
        '.input-pill': { borderRadius: '9999px', height: '52px', padding: '0 24px' },
        '.field-error': { marginTop: '6px', fontSize: '14px', lineHeight: '20px', color: c('danger.DEFAULT') },

        // Chip filter kategori
        '.chip': {
          display: 'inline-flex', alignItems: 'center', gap: '8px', height: '40px', padding: '0 20px',
          borderRadius: '9999px', border: '1px solid ' + c('line-strong'),
          fontSize: '14px', fontWeight: '500', color: c('ink-2'),
          transition: 'background-color .2s, color .2s, border-color .2s', cursor: 'pointer',
          '&:hover': { color: c('ink'), borderColor: c('ink-3') },
          '&[aria-pressed="true"]': { backgroundColor: c('lime.DEFAULT'), borderColor: c('lime.DEFAULT'), color: c('on-lime') },
        },

        // Label kecil di atas judul. Warna redup: lime disimpan untuk aksi utama.
        '.eyebrow': {
          fontSize: '12px', lineHeight: '16px', letterSpacing: '0.08em', fontWeight: '600',
          textTransform: 'uppercase', color: c('ink-3'),
        },

        // Tautan teks dengan panah, pengganti tombol sekunder di dalam section
        '.link-more': {
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          fontSize: '14px', lineHeight: '20px', fontWeight: '500', color: c('ink-2'),
          textDecoration: 'underline', textDecorationColor: c('line-strong'), textUnderlineOffset: '6px',
          transition: 'color .2s, text-decoration-color .2s',
          '&:hover': { color: c('ink'), textDecorationColor: c('ink-2') },
        },
      });
    },
  ],
};
