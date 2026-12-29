/*
 * main.js — interaksi frontend Asgar Barber (DHTML):
 * navbar + footer, filter kategori, carousel, validasi form booking (cek jadwal bentrok),
 * Booking Saya (status dari admin), login, dan daftar.
 * Setiap halaman menandai dirinya lewat <body data-page="...">.
 */
(function () {
  'use strict';

  const page = document.body.dataset.page;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = AB.esc;

  const JAM_BUKA = '09:00';
  const JAM_TUTUP = '21:00';

  const NAV = [
    { id: 'beranda', label: 'Beranda', href: 'index.html' },
    { id: 'layanan', label: 'Layanan', href: 'layanan.html' },
    { id: 'galeri', label: 'Galeri', href: 'galeri.html' },
    { id: 'booking', label: 'Booking', href: 'booking.html' },
    { id: 'booking-saya', label: 'Booking Saya', href: 'booking-saya.html', role: 'pelanggan' },
  ];

  // Logo sama dengan panel admin: kotak lime 36px + gunting, wordmark Poppins SemiBold 20.
  const LOGO_SVG =
    '<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#C8F04A"/>' +
    '<g fill="none" stroke="#11130F" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="25" r="3.5"/>' +
    '<circle cx="24" cy="25" r="3.5"/><path d="M14.6 22.4 25 9M21.4 22.4 11 9"/></g></svg>';
  const LOGO_HTML =
    '<a href="index.html" class="flex items-center gap-3" aria-label="Asgar Barber, ke beranda">' +
      LOGO_SVG +
      '<span class="text-xl font-semibold tracking-tight text-ink">Asgar Barber</span>' +
    '</a>';

  const firstName = (nama) => String(nama || '').split(' ')[0];

  /* ---------------------------------------------------------------
   * Navbar (FR-01, FR-14) dan footer (FR-02)
   * ------------------------------------------------------------- */
  function renderNavbar() {
    const host = $('#site-header');
    if (!host) return;
    const s = AB.auth.session();
    // Menu dengan role (Booking Saya) hanya tampil untuk akun dengan role itu.
    const navItems = NAV.filter((n) => !n.role || (s && s.role === n.role));

    const link = (n, mobile) => {
      const active = n.id === page;
      const base = mobile
        ? 'block rounded-md px-4 py-3 text-body font-medium '
        : 'text-body-sm font-medium transition-colors ';
      const color = active ? 'text-lime' : 'text-ink-2 hover:text-ink';
      return '<a href="' + n.href + '" class="' + base + color + '"' + (active ? ' aria-current="page"' : '') + '>' + n.label + '</a>';
    };

    const authArea = (mobile) => {
      const cls = mobile ? 'btn w-full' : 'btn btn-sm';
      if (!s) {
        return '<a href="register.html" class="' + cls + ' btn-secondary">Daftar</a>' +
          '<a href="login.html" class="' + cls + ' btn-primary">Login</a>';
      }
      return (
        '<span class="text-body-sm text-ink-2' + (mobile ? ' block px-4 pb-2' : '') + '">Halo, ' +
          '<span class="font-medium text-ink">' + esc(firstName(s.nama)) + '</span></span>' +
        (s.role === 'admin' ? '<a href="admin/index.html" class="' + cls + ' btn-secondary">Panel Admin</a>' : '') +
        '<button type="button" data-logout class="' + cls + ' btn-secondary">Keluar</button>'
      );
    };

    host.innerHTML =
      '<nav class="site-nav fixed inset-x-0 top-0 z-50" aria-label="Navigasi utama">' +
        '<div class="container-ab flex h-20 items-center justify-between gap-6">' +
          LOGO_HTML +
          '<div class="hidden items-center gap-8 lg:flex">' + navItems.map((n) => link(n, false)).join('') + '</div>' +
          '<div class="hidden items-center gap-3 lg:flex">' + authArea(false) + '</div>' +
          '<button type="button" id="nav-toggle" class="btn-icon lg:hidden" aria-controls="mobile-menu" aria-expanded="false" aria-label="Buka menu">' +
            '<i class="fa-solid fa-bars" aria-hidden="true"></i></button>' +
        '</div>' +
        '<div id="mobile-menu" class="hidden max-h-[calc(100dvh-80px)] overflow-y-auto border-t border-line bg-base lg:hidden">' +
          '<div class="container-ab flex flex-col gap-1 py-4">' +
            navItems.map((n) => link(n, true)).join('') +
            '<div class="mt-3 flex flex-col gap-3 border-t border-line pt-4">' + authArea(true) + '</div>' +
          '</div>' +
        '</div>' +
      '</nav>';

    const nav = $('.site-nav', host);
    const toggle = $('#nav-toggle', host);
    const menu = $('#mobile-menu', host);

    function setMenu(open) {
      menu.classList.toggle('hidden', !open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      toggle.innerHTML = '<i class="fa-solid ' + (open ? 'fa-xmark' : 'fa-bars') + '" aria-hidden="true"></i>';
    }
    toggle.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) setMenu(false); });

    $$('[data-logout]', host).forEach((b) => b.addEventListener('click', () => AB.auth.logout('index.html')));

    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function renderFooter() {
    const host = $('#site-footer');
    if (!host) return;
    const year = new Date().getFullYear();
    host.innerHTML =
      '<footer class="border-t border-line">' +
        '<div class="container-ab grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">' +
          '<div>' + LOGO_HTML +
            '<p class="mt-4 max-w-xs text-body-sm text-ink-2">Salon dan barbershop di Margonda, Depok.</p>' +
          '</div>' +
          '<div><h2 class="text-body-sm font-medium text-ink-3">Alamat</h2>' +
            '<p class="mt-3 text-body-sm text-ink">Jl. Margonda Raya No. 27<br>Beji, Depok, Jawa Barat 16424</p></div>' +
          '<div><h2 class="text-body-sm font-medium text-ink-3">Jam buka</h2>' +
            '<p class="mt-3 text-body-sm text-ink">Setiap hari<br>09.00–21.00</p></div>' +
          '<div><h2 class="text-body-sm font-medium text-ink-3">Kontak</h2>' +
            '<ul class="mt-3 space-y-1 text-body-sm text-ink">' +
              '<li>0812-3456-7890</li>' +
              '<li>halo@asgarbarber.id</li>' +
              '<li>Instagram @asgarbarber</li>' +
            '</ul></div>' +
        '</div>' +
        '<div class="border-t border-line">' +
          '<p class="container-ab py-6 text-caption text-ink-3">© ' + year + ' Asgar Barber. Semua hak dilindungi.</p>' +
        '</div>' +
      '</footer>';
  }

  /* ---------------------------------------------------------------
   * Carousel buatan sendiri (FR-11, FR-12)
   * Struktur: [data-carousel] > [data-track] > [data-slide]...,
   * tombol [data-prev]/[data-next], wadah titik [data-dots],
   * label status opsional [data-state].
   * ------------------------------------------------------------- */
  function createCarousel(root, opts) {
    const options = Object.assign({ interval: 4000, label: 'Slide', onChange: null }, opts);
    const track = $('[data-track]', root);
    const slides = $$('[data-slide]', track);
    const dotsHost = $('[data-dots]', root);
    const stateEl = $('[data-state]', root);
    let index = 0;
    let timer = null;
    let hover = false;
    let focusInside = false;

    slides.forEach((s, i) => {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' dari ' + slides.length);
    });

    if (dotsHost) {
      dotsHost.innerHTML = slides.map((_, i) =>
        '<button type="button" class="dot" data-dot="' + i + '" aria-label="Ke ' + options.label.toLowerCase() + ' ' + (i + 1) + '"></button>').join('');
    }
    const dots = dotsHost ? $$('[data-dot]', dotsHost) : [];

    function render() {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === index);
        if (i === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (options.onChange) options.onChange(index);
    }

    function go(i) {
      index = (i + slides.length) % slides.length;
      render();
      restart();
    }

    const paused = () => hover || focusInside;
    function updateState() {
      if (!stateEl) return;
      stateEl.innerHTML = paused()
        ? '<i class="fa-solid fa-pause" aria-hidden="true"></i> Dijeda'
        : '<i class="fa-solid fa-play" aria-hidden="true"></i> Auto';
    }

    function start() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (!paused()) { index = (index + 1) % slides.length; render(); }
      }, options.interval);
    }
    function restart() { start(); }

    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    if (prev) prev.addEventListener('click', () => go(index - 1));
    if (next) next.addEventListener('click', () => go(index + 1));
    dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.dot))));

    // Berhenti saat kursor di atas carousel atau saat fokus keyboard ada di dalamnya.
    // Sentuhan jari tidak dihitung, supaya slide tetap jalan setelah tombol ditekan di HP.
    root.addEventListener('pointerenter', (e) => { hover = e.pointerType === 'mouse'; updateState(); });
    root.addEventListener('pointerleave', () => { hover = false; updateState(); });
    root.addEventListener('focusin', (e) => { focusInside = e.target.matches(':focus-visible'); updateState(); });
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget)) { focusInside = false; updateState(); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });

    // Geser (swipe) di layar sentuh
    let startX = null;
    track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    track.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    render();
    updateState();
    start();
    return { go: go };
  }

  /* ---------------------------------------------------------------
   * F1 — Landing
   * ------------------------------------------------------------- */
  function testimonialCard(t) {
    return (
      '<figure class="flex h-full flex-col border-t border-line-strong pt-6">' +
        '<blockquote class="flex-1 text-body-lg text-ink">“' + esc(t.kutipan) + '”</blockquote>' +
        '<figcaption class="mt-6 text-body-sm"><span class="font-medium text-ink">' + esc(t.nama) + '</span>' +
          '<span class="text-ink-3"> · ' + esc(t.layanan) + '</span></figcaption>' +
      '</figure>'
    );
  }

  // Satu baris daftar harga: nama ... harga, lalu durasi + deskripsi.
  function priceRow(l) {
    return (
      '<li class="py-4">' +
        '<div class="flex items-baseline gap-3">' +
          '<a href="booking.html?layanan=' + encodeURIComponent(l.id) + '" class="font-medium text-ink underline-offset-4 hover:text-lime hover:underline">' +
            '<span class="sr-only">Booking </span>' + esc(l.nama) + '</a>' +
          '<span class="price-leader" aria-hidden="true"></span>' +
          '<span class="shrink-0 font-medium tabular-nums">' + AB.rupiah(l.harga) + '</span>' +
        '</div>' +
        '<p class="mt-1 text-body-sm text-ink-3">' + esc(l.durasi) + ' menit · ' + esc(l.deskripsi) + '</p>' +
      '</li>'
    );
  }

  function initLanding() {
    const host = $('#testimoni-cuplikan');
    if (host) host.innerHTML = AB.testimoni.slice(0, 3).map(testimonialCard).join('');

    const layanan = AB.activeLayanan();
    const stylist = AB.activeStylist();

    const statStylist = $('[data-stat="stylist"]');
    if (statStylist) statStylist.textContent = stylist.length;
    const statHarga = $('[data-stat="harga-min"]');
    if (statHarga && layanan.length) statHarga.textContent = AB.rupiah(Math.min.apply(null, layanan.map((l) => Number(l.harga) || 0)));

    // Daftar harga: semua layanan Aktif, dikelompokkan per kategori.
    const harga = $('#harga-list');
    if (harga) {
      const groups = ['Barbershop', 'Salon'].map((kat) => ({ kat: kat, list: layanan.filter((l) => l.kategori === kat) }))
        .filter((g) => g.list.length);
      harga.innerHTML = groups.length
        ? groups.map((g) =>
          '<div><h3 class="text-h4">' + g.kat + '</h3>' +
            '<ul class="mt-2 divide-y divide-line">' + g.list.map(priceRow).join('') + '</ul></div>').join('')
        : '<p class="text-ink-2">Belum ada layanan aktif.</p>';
    }

    // Stylist Aktif dari data yang dikelola admin.
    const stylistHost = $('#stylist-list');
    if (stylistHost) {
      stylistHost.innerHTML = stylist.length
        ? stylist.map((st) =>
          '<li>' +
            '<img src="' + esc(st.foto) + '" alt="Foto ' + esc(st.nama) + '" loading="lazy" class="aspect-[3/4] w-full rounded-sm bg-elevated object-cover" width="300" height="400">' +
            '<p class="mt-3 font-medium text-ink">' + esc(st.nama) + '</p>' +
            '<p class="text-body-sm text-ink-2">' + esc(st.spesialisasi) + ' · ' + esc(st.pengalaman) + ' tahun</p>' +
            '<p class="text-caption text-ink-3">' + esc(st.hari_kerja) + '</p>' +
          '</li>').join('')
        : '<li class="col-span-full text-ink-2">Belum ada stylist aktif.</li>';
    }
  }

  /* ---------------------------------------------------------------
   * F2 — Layanan & Produk (FR-03, FR-04)
   * ------------------------------------------------------------- */
  function serviceCard(item) {
    const isProduk = item.tipe === 'Produk';
    const label = isProduk ? 'Produk' : item.kategori;
    const meta = isProduk ? 'Stok ' + esc(item.stok) : esc(item.durasi) + ' menit';
    const habis = isProduk && !(Number(item.stok) > 0);
    const action = isProduk
      ? '<button type="button" class="btn btn-secondary btn-sm" data-pesan="' + esc(item.id) + '"' +
          (habis ? ' disabled aria-disabled="true">Stok habis' : ' aria-label="Pesan ' + esc(item.nama) + '">Pesan') + '</button>'
      : '<a href="booking.html?layanan=' + encodeURIComponent(item.id) + '" class="btn btn-secondary btn-sm" aria-label="Booking ' + esc(item.nama) + '">Booking</a>';

    return (
      '<article class="fade-in flex flex-col overflow-hidden rounded-md border border-line bg-surface transition-colors hover:border-line-strong">' +
        '<img src="' + esc(item.gambar) + '" alt="' + esc(item.nama) + '" loading="lazy" class="aspect-[4/3] w-full bg-elevated object-cover">' +
        '<div class="flex flex-1 flex-col p-5">' +
          '<p class="text-caption text-ink-3">' + esc(label) + ' · ' + meta + '</p>' +
          '<h3 class="mt-1 text-h4 text-ink">' + esc(item.nama) + '</h3>' +
          '<p class="mt-2 flex-1 text-body-sm text-ink-2">' + esc(item.deskripsi) + '</p>' +
          '<div class="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">' +
            '<p class="font-medium tabular-nums text-ink">' + AB.rupiah(item.harga) + '</p>' + action +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function initLayanan() {
    const grid = $('#katalog-grid');
    const count = $('#katalog-count');
    const chips = $$('[data-filter]');

    const items = AB.activeLayanan().map((l) => Object.assign({ tipe: 'Layanan' }, l))
      .concat(AB.all('produk').filter((p) => p.status === 'Aktif').map((p) => Object.assign({ tipe: 'Produk' }, p)));

    function apply(filter) {
      const shown = items.filter((it) => filter === 'Semua' || (filter === 'Produk' ? it.tipe === 'Produk' : it.kategori === filter && it.tipe === 'Layanan'));
      grid.innerHTML = shown.length
        ? shown.map(serviceCard).join('')
        : '<p class="col-span-full rounded-md border border-dashed border-line-strong p-10 text-center text-ink-2">Belum ada item di kategori ini.</p>';
      count.textContent = 'Menampilkan ' + shown.length + ' dari ' + items.length + ' item';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === filter)));
    }

    chips.forEach((c) => c.addEventListener('click', () => {
      apply(c.dataset.filter);
      const url = new URL(window.location.href);
      if (c.dataset.filter === 'Semua') url.searchParams.delete('kategori'); else url.searchParams.set('kategori', c.dataset.filter);
      history.replaceState(null, '', url);
    }));

    const fromUrl = new URLSearchParams(window.location.search).get('kategori');
    apply(chips.some((c) => c.dataset.filter === fromUrl) ? fromUrl : 'Semua');

    initPesan(grid);
  }

  /* ---------------------------------------------------------------
   * Pesan produk (layanan.html): wajib login sebagai User,
   * satu produk per pesanan, diambil dan dibayar di outlet.
   * ------------------------------------------------------------- */
  function initPesan(grid) {
    const dlg = $('#pesan-dialog');
    if (!dlg) return;
    const form = $('#pesan-form');
    const jumlah = $('#pesan-jumlah');
    const catatan = $('#pesan-catatan');
    const hpGroup = $('#pesan-hp-group');
    const hpInput = $('#pesan-no_hp');
    const submitBtn = form.querySelector('[type="submit"]');
    let produk = null;
    let user = null;
    let pelanggan = null;

    function view(name) {
      ['form', 'success', 'admin'].forEach((v) => $('#pesan-' + v + '-view').classList.toggle('hidden', v !== name));
    }
    function showErr(name, msg) {
      const el = $('#err-pesan-' + name);
      const input = name === 'jumlah' ? jumlah : hpInput;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      el.textContent = msg || '';
      el.classList.toggle('hidden', !msg);
    }
    function showFormError(msg) {
      const box = $('#pesan-error');
      box.querySelector('span').textContent = msg;
      box.classList.toggle('hidden', !msg);
    }
    function updateTotal() {
      const n = Number(jumlah.value);
      $('#pesan-total').textContent = AB.rupiah(produk && Number.isInteger(n) && n > 0 ? produk.harga * n : 0);
    }

    function open(id) {
      const p = AB.find('produk', id);
      if (!p || p.status !== 'Aktif' || !(Number(p.stok) > 0)) return; // id ngawur, nonaktif, atau habis
      const u = AB.auth.currentUser();
      if (!u) {
        window.location.href = 'login.html?next=' + encodeURIComponent('layanan.html?pesan=' + id);
        return;
      }
      if (u.role !== 'pelanggan') { view('admin'); dlg.showModal(); return; }

      produk = p;
      user = u;
      pelanggan = AB.all('pelanggan').find((x) => String(x.email).toLowerCase() === u.email.toLowerCase()) || null;
      form.reset();
      showErr('jumlah', ''); showErr('no_hp', ''); showFormError('');
      $('#pesan-img').src = p.gambar;
      $('#pesan-img').alt = p.nama;
      $('#pesan-nama').textContent = p.nama;
      $('#pesan-harga').textContent = AB.rupiah(p.harga);
      $('#pesan-stok').textContent = 'Stok ' + p.stok;
      jumlah.value = '1';
      jumlah.max = String(p.stok);
      $('#pesan-data-diri').textContent = 'Atas nama ' + u.nama + ' · ' + u.email;
      hpGroup.classList.toggle('hidden', !!(pelanggan && ABRules.digits(pelanggan.no_hp)));
      updateTotal();
      view('form');
      submitBtn.disabled = false;
      dlg.showModal();
      jumlah.focus();
    }

    // Lengkapi/buat data pelanggan saat No. HP harus ditanyakan.
    function ensurePelanggan(hp) {
      const link = ABRules.pelangganLink(AB.all('pelanggan'), { nama: user.nama, email: user.email, no_hp: hp });
      if (link.rec) {
        const patch = Object.assign({}, link.patch);
        if (!ABRules.digits(link.rec.no_hp)) patch.no_hp = hp;
        return Object.keys(patch).length ? AB.update('pelanggan', link.rec.id, patch) : Promise.resolve(link.rec);
      }
      return AB.add('pelanggan', {
        nama: user.nama, email: user.email, no_hp: hp,
        jenis_kelamin: '', total_kunjungan: 0, terdaftar_pada: AB.today(),
      });
    }

    jumlah.addEventListener('input', () => { showErr('jumlah', ''); updateTotal(); });
    hpInput.addEventListener('input', () => showErr('no_hp', ''));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showFormError('');
      const n = Number(jumlah.value);
      const current = AB.find('produk', produk.id);
      const errs = ABRules.pesananErrors(n, current);
      showErr('jumlah', errs.jumlah || '');

      const askHp = !hpGroup.classList.contains('hidden');
      let hp = pelanggan ? ABRules.digits(pelanggan.no_hp) : '';
      let hpErr = '';
      if (askHp) {
        hp = ABRules.digits(hpInput.value);
        if (!hp) hpErr = 'No. HP wajib diisi.';
        else if (!/^\d{10,13}$/.test(hp)) hpErr = 'No. HP harus berupa angka 10–13 digit.';
      }
      showErr('no_hp', hpErr);
      if (errs.jumlah) { jumlah.focus(); return; }
      if (hpErr) { hpInput.focus(); return; }

      submitBtn.disabled = true;
      (askHp ? ensurePelanggan(hp) : Promise.resolve()).then(() => AB.add('pesanan', Object.assign({
        nama: user.nama,
        email: user.email,
        no_hp: hp,
        catatan: catatan.value.trim(),
        status: 'Menunggu',
        dibuat_pada: new Date().toISOString(),
      }, ABRules.pesananFields(current, n)))).then((rec) => {
        $('#pesan-kode').textContent = rec.id;
        view('success');
      }, (err) => {
        showFormError('Pesanan belum tersimpan: ' + err.message);
        submitBtn.disabled = false;
      });
    });

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pesan]');
      if (btn && !btn.disabled) open(btn.dataset.pesan);
    });
    $$('[data-close-pesan]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    // Klik di luar kotak dialog (backdrop) menutup dialog. Escape sudah bawaan <dialog>.
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

    // Kembali dari login/daftar dengan ?pesan=PRD-xxx → langsung buka dialognya.
    const url = new URL(window.location.href);
    const pesanId = url.searchParams.get('pesan');
    if (pesanId) {
      url.searchParams.delete('pesan');
      history.replaceState(null, '', url);
      open(pesanId);
    }
  }

  /* ---------------------------------------------------------------
   * F3 — Booking (FR-07 – FR-10)
   * ------------------------------------------------------------- */
  function initBooking() {
    // Gerbang login: booking hanya untuk akun User (role pelanggan).
    const u = AB.auth.currentUser();
    if (!u) {
      window.location.replace('login.html?next=' + encodeURIComponent('booking.html' + window.location.search));
      return;
    }
    if (u.role !== 'pelanggan') {
      $('#booking-area').classList.add('hidden');
      $('#booking-admin-note').classList.remove('hidden');
      return;
    }

    const form = $('#booking-form');
    const f = {
      nama: $('#nama'), no_hp: $('#no_hp'), email: $('#email'), layanan: $('#layanan'),
      stylist: $('#stylist'), tanggal: $('#tanggal'), jam: $('#jam'), catatan: $('#catatan'),
    };
    const sum = {
      layanan: $('#sum-layanan'), stylist: $('#sum-stylist'), jadwal: $('#sum-jadwal'),
      durasi: $('#sum-durasi'), harga: $('#sum-harga'),
    };
    const touched = new Set();
    const R = window.ABRules;

    // Data jadwal yang sedang diisi, untuk cek bentrok (ABRules.jadwalError).
    const jadwalInput = () => ({ stylist_id: f.stylist.value, tanggal: f.tanggal.value, jam: f.jam.value, layanan_id: f.layanan.value });

    // Hint di bawah jam: jam yang sudah dibooking untuk stylist + tanggal terpilih.
    const jamHint = $('#jam-hint');
    function updateJamHint() {
      if (!jamHint) return;
      const base = 'Jam operasional 09.00–21.00.';
      if (!f.stylist.value || !f.tanggal.value || R.liburError(AB.find('stylist', f.stylist.value), f.tanggal.value)) {
        jamHint.textContent = base;
        return;
      }
      const layanan = AB.all('layanan');
      const terisi = AB.all('booking')
        .filter((b) => b.stylist_id === f.stylist.value && b.tanggal === f.tanggal.value && b.status !== 'Dibatalkan')
        .sort((a, b) => R.toMenit(a.jam) - R.toMenit(b.jam))
        .map((b) => R.jamTampil(b.jam) + '–' + R.jamTampil(R.dariMenit(R.toMenit(b.jam) + R.durasiLayanan(b.layanan_id, layanan))));
      jamHint.textContent = base + (terisi.length
        ? ' Sudah dibooking untuk stylist ini: ' + terisi.join(', ') + '.'
        : ' Stylist ini masih kosong di tanggal itu.');
    }

    // Dropdown layanan aktif, dikelompokkan per kategori
    const layanan = AB.activeLayanan();
    f.layanan.innerHTML = '<option value="">Pilih layanan</option>' +
      ['Salon', 'Barbershop'].map((kat) => {
        const opts = layanan.filter((l) => l.kategori === kat)
          .map((l) => '<option value="' + esc(l.id) + '">' + esc(l.nama) + ' — ' + AB.rupiah(l.harga) + '</option>').join('');
        return opts ? '<optgroup label="' + kat + '">' + opts + '</optgroup>' : '';
      }).join('');

    // Dropdown stylist: disaring sesuai kategori layanan terpilih
    function fillStylist() {
      const l = AB.find('layanan', f.layanan.value);
      const list = AB.activeStylist(l ? l.kategori : undefined);
      const keep = f.stylist.value;
      f.stylist.innerHTML = '<option value="">' + (l ? 'Pilih stylist' : 'Pilih layanan dulu') + '</option>' +
        list.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.nama) + ' · ' + esc(s.spesialisasi) + ' · ' + esc(s.pengalaman) + ' th</option>').join('');
      f.stylist.disabled = !l;
      if (list.some((s) => s.id === keep)) f.stylist.value = keep;
    }

    f.tanggal.min = AB.today();

    function applyQuery() {
      const q = new URLSearchParams(window.location.search);
      const id = q.get('layanan');
      if (id && layanan.some((l) => l.id === id)) f.layanan.value = id;
      if (q.get('promo')) f.catatan.value = 'Promo: Paket Potong + Creambath (diskon 20%, dipotong di kasir)';
    }

    // FR-10: isi otomatis dari sesi pelanggan
    function autofill() {
      const s = AB.auth.session();
      if (!s || s.role !== 'pelanggan') return;
      const plg = AB.all('pelanggan').find((p) => p.email.toLowerCase() === s.email.toLowerCase());
      f.nama.value = s.nama;
      f.email.value = s.email;
      f.email.readOnly = true; // booking selalu terhubung ke akun yang login
      if (plg) f.no_hp.value = plg.no_hp;
      const note = $('#autofill-note');
      if (note) {
        note.textContent = 'Data diri terisi otomatis dari akun ' + s.email + '.';
        note.classList.remove('hidden');
      }
    }

    function updateSummary() {
      const l = AB.find('layanan', f.layanan.value);
      const s = AB.find('stylist', f.stylist.value);
      sum.layanan.textContent = l ? l.nama : '-';
      sum.stylist.textContent = s ? s.nama : '-';
      sum.durasi.textContent = l ? l.durasi + ' menit' : '-';
      sum.harga.textContent = l ? AB.rupiah(l.harga) : 'Rp 0';
      const tgl = f.tanggal.value ? AB.formatTanggal(f.tanggal.value, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '';
      const jam = f.jam.value ? f.jam.value.replace(':', '.') : '';
      sum.jadwal.textContent = tgl || jam ? [tgl, jam].filter(Boolean).join(', ') : '-';
    }

    const digits = (v) => v.replace(/[\s-]/g, '');

    // Mengembalikan pesan error, atau '' jika valid (FR-08)
    function check(name) {
      const v = f[name].value.trim();
      switch (name) {
        case 'nama':
          return v ? '' : 'Nama lengkap wajib diisi.';
        case 'no_hp':
          if (!v) return 'No. HP wajib diisi.';
          return /^\d{10,13}$/.test(digits(v)) ? '' : 'No. HP harus berupa angka 10–13 digit.';
        case 'email':
          return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Format email belum benar, contoh: nama@email.com.';
        case 'layanan':
          return v ? '' : 'Pilih layanan terlebih dahulu.';
        case 'stylist':
          return v ? '' : 'Pilih stylist terlebih dahulu.';
        case 'tanggal':
          if (!v) return 'Tanggal wajib diisi.';
          if (v < AB.today()) return 'Tanggal tidak boleh di masa lalu.';
          return R.liburError(AB.find('stylist', f.stylist.value), v);
        case 'jam': {
          if (!v) return 'Jam wajib diisi.';
          if (v < JAM_BUKA || v >= JAM_TUTUP) return 'Pilih jam di dalam jam operasional 09.00–21.00.';
          let setelah = '';
          if (f.tanggal.value === AB.today()) {
            const now = new Date();
            setelah = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
            if (v <= setelah) return 'Jam tersebut sudah lewat untuk hari ini.';
          }
          // Stylist tidak boleh dibooking dua kali di jam yang bertabrakan (durasi layanan dihitung).
          if (!f.layanan.value || !f.stylist.value || !f.tanggal.value) return '';
          return R.lewatTutupError(v, f.layanan.value, AB.all('layanan')) ||
            R.jadwalError(jadwalInput(), AB.all('booking'), AB.all('layanan'), { setelah: setelah });
        }
        default:
          return '';
      }
    }

    function showError(name, msg) {
      const input = f[name];
      const el = $('#err-' + name);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (el) { el.textContent = msg; el.classList.toggle('hidden', !msg); }
    }

    const validate = (name) => { const msg = check(name); showError(name, msg); return !msg; };

    Object.keys(f).forEach((name) => {
      const input = f[name];
      input.addEventListener('blur', () => { touched.add(name); validate(name); });
      input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (name === 'layanan') fillStylist();
        if (touched.has(name)) validate(name);
        // Ganti layanan/stylist/tanggal bisa membuat jam yang sudah dipilih jadi bentrok (atau aman).
        if (['layanan', 'stylist', 'tanggal'].includes(name)) {
          if (touched.has('tanggal')) validate('tanggal');
          if (touched.has('jam')) validate('jam');
          updateJamHint();
        }
        updateSummary();
      });
    });
    f.tanggal.addEventListener('change', () => { updateSummary(); updateJamHint(); });
    f.jam.addEventListener('change', updateSummary);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const names = ['nama', 'no_hp', 'email', 'layanan', 'stylist', 'tanggal', 'jam'];
      names.forEach((n) => touched.add(n));
      // Validasi SEMUA field dulu (supaya semua pesan error tampil), lalu fokus ke yang pertama salah.
      const invalid = names.filter((n) => !validate(n));
      if (invalid.length) { f[invalid[0]].focus(); return; }

      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      showFormError('');
      AB.createBooking({
        nama: f.nama.value.trim(),
        no_hp: digits(f.no_hp.value.trim()),
        email: f.email.value.trim(),
        layanan_id: f.layanan.value,
        stylist_id: f.stylist.value,
        tanggal: f.tanggal.value,
        jam: f.jam.value,
        catatan: f.catatan.value.trim(),
      }).then((booking) => {
        showSuccess(booking);

        // Kosongkan form (FR-09), lalu isi ulang data diri jika sedang login
        form.reset();
        touched.clear();
        Object.keys(f).forEach((n) => showError(n, ''));
        fillStylist();
        autofill();
        updateSummary();
        updateJamHint();
      }, (err) => {
        showFormError('Booking belum tersimpan: ' + err.message);
      }).then(() => { submitBtn.disabled = false; });
    });

    // Pesan error penyimpanan (mis. penyimpanan browser penuh) di atas tombol kirim
    function showFormError(msg) {
      const box = $('#booking-error');
      if (!box) return;
      box.querySelector('span').textContent = msg;
      box.classList.toggle('hidden', !msg);
    }

    function showSuccess(b) {
      const dlg = $('#booking-success');
      const l = AB.find('layanan', b.layanan_id);
      const s = AB.find('stylist', b.stylist_id);
      $('#success-code').textContent = b.id;
      $('#success-detail').innerHTML = [
        ['Nama', b.nama],
        ['Layanan', l ? l.nama : '-'],
        ['Stylist', s ? s.nama : '-'],
        ['Jadwal', AB.formatTanggal(b.tanggal) + ', ' + b.jam.replace(':', '.')],
        ['Total', l ? AB.rupiah(l.harga) : '-'],
        ['Status', '<span class="rounded-full bg-[#3A3110] px-3 py-1 text-caption font-semibold text-warning">Menunggu</span>'],
      ].map(([k, v]) =>
        '<div class="flex justify-between gap-4 py-2"><dt class="text-ink-2">' + k + '</dt><dd class="text-right font-medium text-ink">' + (k === 'Status' ? v : esc(v)) + '</dd></div>').join('');
      dlg.showModal();
    }
    $$('[data-close-dialog]').forEach((b) => b.addEventListener('click', () => $('#booking-success').close()));

    applyQuery();
    fillStylist();
    autofill();
    updateSummary();
    updateJamHint();
  }

  /* ---------------------------------------------------------------
   * Booking Saya (booking-saya.html): status booking dan pesanan milik
   * akun yang login. Ikut berubah saat admin memprosesnya di tab lain.
   * ------------------------------------------------------------- */
  const STATUS_STYLE = {
    Menunggu: 'bg-[#3A3110] text-warning',
    Dikonfirmasi: 'bg-[#142A44] text-info',
    Diproses: 'bg-[#142A44] text-info',
    Selesai: 'bg-[#163322] text-success',
    Dibatalkan: 'bg-[#3D1A1A] text-danger',
  };
  const statusBadge = (st) =>
    '<span class="shrink-0 rounded-full px-3 py-1 text-caption font-semibold ' + (STATUS_STYLE[st] || 'bg-elevated text-ink-2') + '">' + esc(st) + '</span>';

  // Langkah berikutnya untuk pelanggan, per status.
  const LANGKAH = {
    booking: {
      Menunggu: 'Admin sedang mengecek jadwal. Kamu masih bisa membatalkan selama status Menunggu.',
      Dikonfirmasi: 'Jadwal sudah pasti. Datang 10 menit sebelum jam booking dan sebutkan kode booking di kasir.',
      Selesai: 'Layanan selesai dan sudah dibayar. Terima kasih sudah datang!',
      Dibatalkan: 'Booking ini dibatalkan. Buat booking baru kalau masih ingin datang.',
    },
    pesanan: {
      Menunggu: 'Admin sedang mengecek stok. Kamu masih bisa membatalkan selama status Menunggu.',
      Diproses: 'Pesanan sedang disiapkan. Ambil dan bayar di outlet dengan menyebutkan kode pesanan.',
      Selesai: 'Pesanan sudah diambil dan dibayar. Terima kasih!',
      Dibatalkan: 'Pesanan ini dibatalkan.',
    },
  };

  function initBookingSaya() {
    const u = AB.auth.currentUser();
    if (!u) {
      window.location.replace('login.html?next=' + encodeURIComponent('booking-saya.html'));
      return;
    }
    if (u.role !== 'pelanggan') {
      $('#saya-area').classList.add('hidden');
      $('#saya-admin-note').classList.remove('hidden');
      return;
    }

    const R = window.ABRules;
    const flash = $('#saya-flash');
    const dlg = $('#batal-dialog');
    let pending = null; // { kind, id } yang akan dibatalkan

    function showFlash(type, msg) {
      flash.className = 'mt-6 flex items-center gap-3 rounded-md border px-4 py-3 text-body-sm ' +
        (type === 'ok' ? 'border-success/40 bg-success/10 text-success' : 'border-danger/40 bg-[#3D1A1A] text-danger');
      flash.innerHTML = '<i class="fa-solid ' + (type === 'ok' ? 'fa-circle-check' : 'fa-circle-exclamation') + '" aria-hidden="true"></i><span></span>';
      flash.querySelector('span').textContent = msg;
    }

    const rentangJam = (b, layanan) => {
      const m = R.toMenit(b.jam);
      return isNaN(m) ? R.jamTampil(b.jam) : R.jamTampil(b.jam) + '–' + R.jamTampil(R.dariMenit(m + R.durasiLayanan(b.layanan_id, layanan)));
    };
    const waktuPesan = (iso) => {
      const d = new Date(iso);
      return isNaN(d) ? '-' : d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };
    const rows = (pairs) => '<dl class="mt-4 divide-y divide-line border-y border-line text-body-sm">' + pairs.map(([k, v]) =>
      '<div class="flex justify-between gap-4 py-2"><dt class="text-ink-2">' + k + '</dt><dd class="text-right font-medium text-ink">' + esc(v) + '</dd></div>').join('') + '</dl>';

    function card(kind, rec, title, pairs, extra) {
      const batal = R.bisaDibatalkan(rec)
        ? '<button type="button" class="btn btn-secondary btn-sm" data-batal="' + kind + ':' + esc(rec.id) + '">Batalkan</button>'
        : '';
      return (
        '<article class="flex flex-col rounded-md border border-line bg-surface p-6" data-kode="' + esc(rec.id) + '">' +
          '<div class="flex items-start justify-between gap-4">' +
            '<div><p class="text-caption font-medium tracking-wider text-ink-3">' + esc(rec.id) + '</p>' +
            '<h3 class="mt-1 text-h4 text-ink">' + esc(title) + '</h3></div>' +
            statusBadge(rec.status) +
          '</div>' +
          rows(pairs) +
          '<p class="mt-4 flex-1 text-body-sm text-ink-2"><i class="fa-solid fa-circle-info mr-2 text-ink-3" aria-hidden="true"></i>' + esc(LANGKAH[kind][rec.status] || '') + '</p>' +
          ((batal || extra) ? '<div class="mt-5 flex flex-wrap gap-3">' + batal + (extra || '') + '</div>' : '') +
        '</article>'
      );
    }

    const kosong = (msg, href, label) =>
      '<div class="col-span-full rounded-md border border-dashed border-line-strong p-10 text-center">' +
        '<p class="text-ink-2">' + msg + '</p>' +
        '<a href="' + href + '" class="btn btn-primary btn-sm mt-5">' + label + '</a></div>';

    function render() {
      const layanan = AB.all('layanan');
      const bookings = R.milikAkun(AB.all('booking'), u.email).sort(R.terbaru);
      const pesanan = R.milikAkun(AB.all('pesanan'), u.email).sort(R.terbaru);

      // Jadwal berikutnya: booking aktif terdekat mulai hari ini.
      const today = AB.today();
      const next = bookings
        .filter((b) => b.tanggal >= today && (b.status === 'Menunggu' || b.status === 'Dikonfirmasi'))
        .sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam))[0];
      const nextBox = $('#saya-next');
      if (next) {
        const l = AB.find('layanan', next.layanan_id);
        const st = AB.find('stylist', next.stylist_id);
        nextBox.innerHTML =
          '<p class="eyebrow">Jadwal berikutnya</p>' +
          '<div class="mt-4 flex flex-wrap items-center justify-between gap-4">' +
            '<div><p class="text-h3 text-ink">' + esc(AB.formatTanggal(next.tanggal)) + ', ' + esc(rentangJam(next, layanan)) + '</p>' +
            '<p class="mt-1 text-body text-ink-2">' + esc(l ? l.nama : '(layanan dihapus)') + ' · ' + esc(st ? st.nama : '(stylist dihapus)') + ' · ' + esc(next.id) + '</p></div>' +
            statusBadge(next.status) +
          '</div>' +
          '<p class="mt-4 text-body-sm text-ink-2">' + esc(LANGKAH.booking[next.status]) + '</p>';
        nextBox.classList.remove('hidden');
      } else {
        nextBox.classList.add('hidden');
      }

      $('#saya-booking-count').textContent = bookings.length + ' booking';
      $('#saya-booking').innerHTML = bookings.length ? bookings.map((b) => {
        const l = AB.find('layanan', b.layanan_id);
        const st = AB.find('stylist', b.stylist_id);
        const lagi = (b.status === 'Selesai' || b.status === 'Dibatalkan') && l && l.status === 'Aktif'
          ? '<a href="booking.html?layanan=' + encodeURIComponent(l.id) + '" class="btn btn-primary btn-sm">Booking Lagi</a>'
          : '';
        return card('booking', b, l ? l.nama : '(layanan dihapus)', [
          ['Stylist', st ? st.nama : '(stylist dihapus)'],
          ['Jadwal', AB.formatTanggal(b.tanggal, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + rentangJam(b, layanan)],
          ['Total', l ? AB.rupiah(l.harga) : '-'],
        ].concat(b.catatan ? [['Catatan', b.catatan]] : []), lagi);
      }).join('') : kosong('Belum ada booking dari akun ini.', 'booking.html', 'Booking Sekarang');

      $('#saya-pesanan-count').textContent = pesanan.length + ' pesanan';
      $('#saya-pesanan').innerHTML = pesanan.length ? pesanan.map((p) => card('pesanan', p, p.nama_produk + (Number(p.jumlah) > 1 ? ' ×' + p.jumlah : ''), [
        ['Jumlah', String(p.jumlah)],
        ['Total', AB.rupiah(p.total)],
        ['Dipesan', waktuPesan(p.dibuat_pada)],
      ])).join('') : kosong('Belum ada pesanan produk dari akun ini.', 'layanan.html?kategori=Produk', 'Lihat Produk');
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-batal]');
      if (!btn) return;
      const [kind, id] = btn.dataset.batal.split(':');
      pending = { kind, id };
      $('#batal-text').textContent = (kind === 'booking' ? 'Booking ' : 'Pesanan ') + id + ' akan dibatalkan. Tindakan ini tidak bisa diurungkan dari halaman ini.';
      dlg.showModal();
    });
    $$('[data-batal-tutup]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    $('[data-batal-ok]', dlg).addEventListener('click', () => {
      const p = pending;
      dlg.close();
      if (!p) return;
      // Baca ulang: admin mungkin sudah memproses di tab lain.
      const rec = AB.find(p.kind, p.id);
      if (!R.bisaDibatalkan(rec)) {
        showFlash('err', p.id + ' tidak bisa dibatalkan karena statusnya sudah ' + (rec ? rec.status : 'berubah') + '.');
        render();
        return;
      }
      AB.update(p.kind, p.id, { status: 'Dibatalkan' }).then(() => {
        showFlash('ok', p.id + ' berhasil dibatalkan.');
        render();
      }, (err) => showFlash('err', 'Gagal membatalkan ' + p.id + ': ' + err.message));
    });

    // Perubahan dari tab lain (mis. admin mengonfirmasi) langsung tampil.
    const watched = ['booking', 'pesanan', 'layanan', 'stylist'].map((t) => AB.KEYS[t]);
    window.addEventListener('storage', (e) => { if (!e.key || watched.includes(e.key)) render(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

    render();
    if (window.location.hash === '#pesanan') $('#pesanan').scrollIntoView();
  }

  /* ---------------------------------------------------------------
   * F4 — Galeri (FR-11, FR-12)
   * ------------------------------------------------------------- */
  function initGaleri() {
    const main = $('#galeri-carousel');
    const thumbs = $('#galeri-thumbs');
    $('[data-track]', main).innerHTML = AB.galeri.map((g) =>
      '<figure data-slide class="relative aspect-[4/5] sm:aspect-[16/9]">' +
        '<img src="' + esc(g.gambar) + '" alt="' + esc(g.judul) + ' oleh ' + esc(g.stylist) + '" class="h-full w-full object-cover" draggable="false">' +
        '<figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-base/95 via-base/50 to-transparent p-6 pr-32 pt-20 sm:p-10 sm:pr-48 sm:pt-24">' +
          '<p class="text-h3 text-ink sm:text-h2">' + esc(g.judul) + '</p>' +
          '<p class="mt-1 text-body text-ink-2">' + esc(g.kategori) + ' · oleh ' + esc(g.stylist) + '</p>' +
        '</figcaption>' +
      '</figure>').join('');

    thumbs.innerHTML = AB.galeri.map((g, i) =>
      '<button type="button" class="thumb shrink-0 overflow-hidden rounded-sm" data-thumb="' + i + '" aria-label="Lihat foto ' + (i + 1) + ': ' + esc(g.judul) + '">' +
        '<img src="' + esc(g.gambar) + '" alt="" class="h-16 w-24 object-cover sm:h-20 sm:w-32"></button>').join('');
    const thumbBtns = $$('[data-thumb]', thumbs);

    const carousel = createCarousel(main, {
      interval: 4000,
      label: 'Foto',
      onChange: (i) => thumbBtns.forEach((b, k) => {
        b.classList.toggle('is-active', k === i);
        if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      }),
    });
    thumbBtns.forEach((b) => b.addEventListener('click', () => carousel.go(Number(b.dataset.thumb))));

    const testi = $('#testimoni-carousel');
    $('[data-track]', testi).innerHTML = AB.testimoni.map((t) =>
      '<div data-slide class="px-1">' +
        '<figure class="mx-auto flex max-w-3xl flex-col items-center text-center">' +
          '<blockquote class="text-body-lg text-ink sm:text-h3 sm:font-normal">“' + esc(t.kutipan) + '”</blockquote>' +
          '<figcaption class="mt-6"><span class="block font-medium text-ink">' + esc(t.nama) + '</span>' +
            '<span class="text-body-sm text-ink-3">' + esc(t.layanan) + '</span></figcaption>' +
        '</figure>' +
      '</div>').join('');
    createCarousel(testi, { interval: 6000, label: 'Testimoni' });
  }

  /* ---------------------------------------------------------------
   * F5 — Login (FR-13 – FR-15)
   * ------------------------------------------------------------- */
  function initLogin() {
    const form = $('#login-form');
    const email = $('#login-email');
    const pass = $('#login-password');
    const toggle = $('#toggle-password');
    const remember = $('#remember');
    const error = $('#login-error');

    toggle.addEventListener('click', () => {
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      toggle.innerHTML = '<i class="fa-regular ' + (show ? 'fa-eye-slash' : 'fa-eye') + '" aria-hidden="true"></i>';
    });

    function showError(msg) {
      error.querySelector('span').textContent = msg;
      error.classList.toggle('hidden', !msg);
      email.setAttribute('aria-invalid', msg ? 'true' : 'false');
      pass.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    [email, pass].forEach((el) => el.addEventListener('input', () => showError('')));

    // Baru selesai daftar (initRegister): tampilkan pesan sukses dan isi email-nya.
    const baru = readRegistered();
    if (baru) {
      const ok = $('#login-success');
      ok.querySelector('span').textContent = 'Akun berhasil dibuat. Silakan masuk dengan email dan password yang tadi didaftarkan.';
      ok.classList.remove('hidden');
      email.value = baru.email;
      pass.focus();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!email.value.trim() || !pass.value) { showError('Email dan password wajib diisi.'); return; }
      const res = AB.auth.login(email.value, pass.value, remember.checked);
      if (!res.ok) { showError(res.error); pass.select(); return; }
      goAfterLogin(res.user);
    });

    linkWithNext($('#link-register'), 'register.html');
  }

  /* ---------------------------------------------------------------
   * Daftar akun (register.html): role User atau Admin
   * ------------------------------------------------------------- */
  // Tujuan setelah login/daftar dari ?next= (hanya path relatif di situs ini).
  function nextParam() {
    return AB.auth.safeNext(new URLSearchParams(window.location.search).get('next'));
  }

  function goAfterLogin(user) {
    window.location.href = user.role === 'admin' ? 'admin/index.html' : (nextParam() || 'index.html');
  }

  // Penanda "baru daftar" untuk halaman login (sekali pakai, hanya di tab ini).
  const REGISTERED_KEY = 'ab_registered';
  function readRegistered() {
    const raw = sessionStorage.getItem(REGISTERED_KEY);
    sessionStorage.removeItem(REGISTERED_KEY);
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  // Tautan Masuk/Daftar meneruskan ?next= yang sama.
  function linkWithNext(a, href) {
    if (!a) return;
    const next = nextParam();
    a.href = href + (next ? '?next=' + encodeURIComponent(next) : '');
  }

  function initRegister() {
    const already = AB.auth.currentUser();
    if (already) { goAfterLogin(already); return; }

    const form = $('#register-form');
    const f = { nama: $('#reg-nama'), email: $('#reg-email'), no_hp: $('#reg-no_hp'), password: $('#reg-password') };
    const hpGroup = $('#reg-hp-group');
    const formError = $('#register-error');
    const submitBtn = form.querySelector('[type="submit"]');
    const toggle = $('#toggle-password');

    linkWithNext($('#link-login'), 'login.html');

    const role = () => (form.querySelector('[name="role"]:checked') || {}).value || 'pelanggan';
    function syncRole() { hpGroup.classList.toggle('hidden', role() !== 'pelanggan'); }
    $$('[name="role"]', form).forEach((r) => r.addEventListener('change', () => { syncRole(); showError('role', ''); }));
    syncRole();

    toggle.addEventListener('click', () => {
      const show = f.password.type === 'password';
      f.password.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      toggle.innerHTML = '<i class="fa-regular ' + (show ? 'fa-eye-slash' : 'fa-eye') + '" aria-hidden="true"></i>';
    });

    function showError(name, msg) {
      const el = $('#err-' + name);
      if (f[name]) f[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (el) { el.textContent = msg || ''; el.classList.toggle('hidden', !msg); }
    }
    function showFormError(msg) {
      formError.querySelector('span').textContent = msg;
      formError.classList.toggle('hidden', !msg);
    }
    Object.keys(f).forEach((name) => f[name].addEventListener('input', () => showError(name, '')));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showFormError('');
      const data = {
        nama: f.nama.value.trim(),
        email: f.email.value.trim(),
        no_hp: ABRules.digits(f.no_hp.value),
        password: f.password.value, // apa adanya, login membandingkan persis
        role: role(),
      };
      const errs = ABRules.registerErrors(data, AB.all('users'));
      ['role', 'nama', 'email', 'no_hp', 'password'].forEach((n) => showError(n, errs[n] || ''));
      const firstBad = ['nama', 'email', 'no_hp', 'password'].find((n) => errs[n]);
      if (firstBad) { f[firstBad].focus(); return; }
      if (errs.role) return;

      submitBtn.disabled = true;
      const akun = ABUserRules.clean({ email: data.email, password: data.password, nama: data.nama, role: data.role }, null);
      AB.add('users', akun).then(() => {
        if (data.role !== 'pelanggan') return null;
        // User otomatis tercatat di Data Pelanggan (tanpa data ganda).
        const link = ABRules.pelangganLink(AB.all('pelanggan'), { nama: data.nama, email: akun.email, no_hp: data.no_hp });
        if (link.rec) return Object.keys(link.patch).length ? AB.update('pelanggan', link.rec.id, link.patch) : null;
        return AB.add('pelanggan', {
          nama: data.nama, email: akun.email, no_hp: data.no_hp,
          jenis_kelamin: '', total_kunjungan: 0, terdaftar_pada: AB.today(),
        });
      }).then(() => {
        // Setelah daftar, user masuk lewat halaman login (?next= tetap diteruskan).
        sessionStorage.setItem(REGISTERED_KEY, JSON.stringify({ email: akun.email }));
        const next = nextParam();
        window.location.href = 'login.html' + (next ? '?next=' + encodeURIComponent(next) : '');
      }, (err) => {
        showFormError('Pendaftaran belum tersimpan: ' + err.message);
        submitBtn.disabled = false;
      });
    });
  }

  /* --------------------------------------------------------------- */
  // Gambar kosong atau gagal dimuat → gambar pengganti. Event error tidak bubble, jadi dipasang di fase capture.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && !img.src.endsWith('/placeholder.svg')) img.src = 'assets/img/placeholder.svg';
  }, true);

  // Jalan setelah data localStorage siap (AB.ready). Kalau browser memblokir
  // penyimpanan, data.js sudah mengganti halaman dengan pesan error.
  AB.ready.then(() => {
    renderNavbar();
    renderFooter();
    ({ beranda: initLanding, layanan: initLayanan, booking: initBooking, 'booking-saya': initBookingSaya, galeri: initGaleri, login: initLogin, register: initRegister }[page] || function () {})();
  }, () => {});
})();
