/*
 * layout.js — kerangka AdminLTE untuk semua halaman admin (FR-20):
 * navbar atas (sapaan), sidebar kiri, dan footer.
 * Dibuat dari JavaScript supaya semua halaman memakai kerangka yang sama persis.
 * Butuh: data.js + auth.js (objek AB). Dimuat sebelum adminlte.min.js.
 * Kerangka baru disisipkan setelah AB.adminGate lolos (data dimuat + role admin dicek).
 */
AB.adminGate.then(function (gateSession) {
  'use strict';
  if (!gateSession) return;

  const session = AB.auth.session() || { nama: 'Admin', email: '' };
  const page = document.body.dataset.page || 'dashboard';

  const LOGO =
    '<svg class="ab-logo-mark" viewBox="0 0 36 36" aria-hidden="true">' +
    '<rect width="36" height="36" rx="10" fill="#C8F04A"/>' +
    '<g fill="none" stroke="#11130F" stroke-width="2.4" stroke-linecap="round">' +
    '<circle cx="12" cy="25" r="3.5"/><circle cx="24" cy="25" r="3.5"/>' +
    '<path d="M14.6 22.4 25 9M21.4 22.4 11 9"/></g></svg>';

  // Menu sidebar sesuai FR-20: Dashboard, Master Data, Operasional, Akun (User + Keluar).
  const MENU = [
    { page: 'dashboard', href: 'index.html', icon: 'fas fa-th-large', label: 'Dashboard' },
    { header: 'Master Data' },
    { page: 'layanan', href: 'layanan.html', icon: 'fas fa-cut', label: 'Layanan' },
    { page: 'produk', href: 'produk.html', icon: 'fas fa-pump-soap', label: 'Produk' },
    { page: 'stylist', href: 'stylist.html', icon: 'fas fa-user-tie', label: 'Stylist' },
    { header: 'Operasional' },
    { page: 'booking', href: 'booking.html', icon: 'fas fa-calendar-check', label: 'Booking', badge: 'booking' },
    { page: 'pesanan', href: 'pesanan.html', icon: 'fas fa-shopping-bag', label: 'Pesanan', badge: 'pesanan' },
    { page: 'pelanggan', href: 'pelanggan.html', icon: 'fas fa-users', label: 'Pelanggan' },
    { page: 'transaksi', href: 'transaksi.html', icon: 'fas fa-receipt', label: 'Transaksi' },
    { header: 'Akun' },
    { page: 'user', href: 'user.html', icon: 'fas fa-user-cog', label: 'User' },
  ];

  function initials(nama) {
    return String(nama || 'A').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi';
    if (h < 15) return 'Selamat siang';
    if (h < 18) return 'Selamat sore';
    return 'Selamat malam';
  }

  const firstName = AB.esc(String(session.nama).split(' ')[0]);

  const navbar =
    '<nav class="main-header navbar navbar-expand navbar-dark">' +
    '  <ul class="navbar-nav align-items-center">' +
    '    <li class="nav-item"><a class="nav-link ab-topbar-btn" data-widget="pushmenu" href="#" role="button" aria-label="Buka/tutup sidebar"><i class="fas fa-bars"></i></a></li>' +
    '    <li class="nav-item ab-greeting">' +
    '      <p class="ab-greeting__title">' + greeting() + ', ' + firstName + '</p>' +
    '      <p class="ab-greeting__sub">' + AB.esc(AB.formatTanggal(AB.today())) + '</p>' +
    '    </li>' +
    '  </ul>' +
    '  <ul class="navbar-nav ml-auto align-items-center" style="gap:12px">' +
    '    <li class="nav-item"><a class="nav-link ab-topbar-btn" href="../index.html" title="Lihat situs" aria-label="Lihat situs publik"><i class="fas fa-globe"></i></a></li>' +
    '    <li class="nav-item dropdown">' +
    '      <a class="nav-link ab-user-chip" data-toggle="dropdown" href="#" aria-haspopup="true" aria-expanded="false">' +
    '        <span class="ab-avatar">' + AB.esc(initials(session.nama)) + '</span>' +
    '        <span class="ab-user-name">' + AB.esc(session.nama) + '</span>' +
    '        <i class="fas fa-chevron-down" style="font-size:12px;color:var(--ab-text-3)"></i>' +
    '      </a>' +
    '      <div class="dropdown-menu dropdown-menu-right">' +
    '        <span class="dropdown-item-text text-muted" style="font-size:12px;padding:6px 12px">' + AB.esc(session.email) + '</span>' +
    '        <div class="dropdown-divider"></div>' +
    '        <a href="../index.html" class="dropdown-item"><i class="fas fa-globe mr-2"></i> Lihat Situs</a>' +
    '        <a href="#" class="dropdown-item" data-ab-logout><i class="fas fa-sign-out-alt mr-2"></i> Keluar</a>' +
    '      </div>' +
    '    </li>' +
    '  </ul>' +
    '</nav>';

  const menuHtml = MENU.map(function (m) {
    if (m.header) return '<li class="nav-header">' + m.header + '</li>';
    const active = m.page === page ? ' active' : '';
    const current = m.page === page ? ' aria-current="page"' : '';
    return '<li class="nav-item"><a href="' + m.href + '" class="nav-link' + active + '"' + current + '>' +
      '<i class="nav-icon ' + m.icon + '"></i><p>' + m.label +
      (m.badge ? ' <span class="right badge badge-warning ab-nav-badge" data-badge="' + m.badge + '" hidden></span>' : '') +
      '</p></a></li>';
  }).join('');

  const sidebar =
    '<aside class="main-sidebar sidebar-dark-primary elevation-0">' +
    '  <a href="index.html" class="brand-link">' + LOGO +
    '    <span class="brand-text ab-wordmark">Asgar <span>Barber</span></span></a>' +
    '  <div class="sidebar">' +
    '    <nav aria-label="Menu admin">' +
    '      <ul class="nav nav-pills nav-sidebar flex-column" role="menu">' + menuHtml +
    '        <li class="nav-item"><a href="#" class="nav-link ab-logout" data-ab-logout><i class="nav-icon fas fa-sign-out-alt"></i><p>Keluar</p></a></li>' +
    '      </ul>' +
    '    </nav>' +
    '    <div class="ab-sidebar-promo">' +
    '      <div class="ab-sidebar-promo__label">Promo aktif</div>' +
    '      <div class="ab-sidebar-promo__title">Diskon 20% Paket Potong + Creambath</div>' +
    '      <a href="../layanan.html" class="btn btn-sm btn-dark-ab">Lihat di situs <i class="fas fa-arrow-right"></i></a>' +
    '    </div>' +
    '  </div>' +
    '</aside>';

  const footer =
    '<footer class="main-footer">' +
    '  <div class="float-right d-none d-sm-inline">Prototype DHTML · AdminLTE 3.2</div>' +
    '  &copy; ' + new Date().getFullYear() + ' Asgar Barber. Panel Admin.' +
    '</footer>';

  const top = document.getElementById('ab-layout-top');
  const bottom = document.getElementById('ab-layout-footer');
  if (top) top.outerHTML = navbar + sidebar;
  if (bottom) bottom.outerHTML = footer;
  // Kerangka bisa tersisip setelah AdminLTE menghitung tinggi halaman: minta hitung ulang.
  if (window.jQuery) window.jQuery(window).trigger('resize');

  // Tombol Keluar (sidebar & dropdown akun)
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-ab-logout]');
    if (!btn) return;
    e.preventDefault();
    AB.auth.logout('../login.html');
  });

  // Angka booking/pesanan berstatus Menunggu di menu sidebar (notifikasi untuk admin).
  function refreshBadges() {
    document.querySelectorAll('[data-badge]').forEach(function (el) {
      const n = AB.all(el.dataset.badge).filter(function (x) { return x.status === 'Menunggu'; }).length;
      el.textContent = n;
      el.hidden = n === 0;
      el.setAttribute('aria-label', n + ' menunggu konfirmasi');
      el.title = n + ' menunggu konfirmasi';
    });
  }
  refreshBadges();
  // Booking/pesanan baru dari tab situs langsung menaikkan angkanya; interval sebagai cadangan.
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === AB.KEYS.booking || e.key === AB.KEYS.pesanan) refreshBadges();
  });
  setInterval(refreshBadges, 15000);

  // Ekspos utilitas kecil untuk admin.js
  window.ABAdmin = window.ABAdmin || {};
  window.ABAdmin.initials = initials;
  window.ABAdmin.refreshBadges = refreshBadges;
});
