/*
 * data.js — data awal (seed) + penyimpanan di localStorage browser.
 * Dipakai bersama oleh frontend dan panel admin (PRD Bagian 10). Tanpa server:
 * situs jalan langsung di Laragon/Apache atau dibuka sebagai file biasa.
 * Setiap tabel disimpan di key ab_<tabel>. Key yang belum ada (atau rusak) diisi seed.
 * Baca (all, find, nextId, ...) sinkron dan selalu membaca localStorage terbaru,
 * jadi perubahan dari tab lain langsung terlihat. Tulis (add, update, remove)
 * mengembalikan Promise, supaya halaman bisa menampilkan pesan kalau penyimpanan gagal.
 */
const AB = (function () {
  'use strict';

  const TABLES = ['layanan', 'produk', 'stylist', 'booking', 'pelanggan', 'transaksi', 'users', 'pesanan'];
  const KEYS = {};
  TABLES.forEach(function (t) { KEYS[t] = 'ab_' + t; });

  // Format ID per entitas: prefix + jumlah digit.
  const ID_FORMAT = {
    layanan: ['LYN-', 3],
    produk: ['PRD-', 3],
    stylist: ['STY-', 3],
    pelanggan: ['PLG-', 3],
    booking: ['BK-', 4],
    transaksi: ['TRX-', 4],
    users: ['USR-', 3],
    pesanan: ['PSN-', 4],
  };

  // Tanggal lokal "YYYY-MM-DD", digeser offset hari dari hari ini.
  function today(offset) {
    const d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  // Data awal demo. Tanggal booking, transaksi, dan pesanan dihitung relatif terhadap
  // `now` (default: sekarang), supaya statistik "Booking Hari Ini" di dashboard selalu berisi.
  function seed(now) {
    const base = now ? new Date(now.getTime()) : new Date();

    // Tanggal lokal "YYYY-MM-DD", digeser offset hari dari `base`.
    function today(offset) {
      const d = new Date(base.getTime());
      d.setDate(d.getDate() + (offset || 0));
      const p = (n) => String(n).padStart(2, '0');
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    }

    const img = 'assets/img/';
    return {
      layanan: [
        { id: 'LYN-001', nama: 'Potong Rambut Wanita', kategori: 'Salon', harga: 85000, durasi: 60, deskripsi: 'Potong dan styling sesuai bentuk wajah, sudah termasuk keramas dan blow.', gambar: img + 'lyn-potong-wanita.jpg', status: 'Aktif' },
        { id: 'LYN-002', nama: 'Hair Coloring', kategori: 'Salon', harga: 350000, durasi: 120, deskripsi: 'Pewarnaan rambut penuh dengan cat premium yang aman untuk kulit kepala.', gambar: img + 'lyn-coloring.jpg', status: 'Aktif' },
        { id: 'LYN-003', nama: 'Creambath', kategori: 'Salon', harga: 95000, durasi: 60, deskripsi: 'Perawatan krim dan pijat kepala untuk rambut lembut, sehat, dan wangi.', gambar: img + 'lyn-creambath.jpg', status: 'Aktif' },
        { id: 'LYN-004', nama: 'Smoothing', kategori: 'Salon', harga: 450000, durasi: 180, deskripsi: 'Rambut lurus alami dan mudah diatur, tahan hingga 4 bulan.', gambar: img + 'lyn-smoothing.jpg', status: 'Aktif' },
        { id: 'LYN-005', nama: 'Potong Rambut Pria', kategori: 'Barbershop', harga: 50000, durasi: 30, deskripsi: 'Potongan klasik atau modern, termasuk keramas dan styling pomade.', gambar: img + 'lyn-potong-pria.jpg', status: 'Aktif' },
        { id: 'LYN-006', nama: 'Fade Cut', kategori: 'Barbershop', harga: 65000, durasi: 45, deskripsi: 'Gradasi rapi dari tipis ke tebal, dikerjakan dengan clipper presisi.', gambar: img + 'lyn-fade.jpg', status: 'Aktif' },
        { id: 'LYN-007', nama: 'Shaving & Beard Trim', kategori: 'Barbershop', harga: 45000, durasi: 30, deskripsi: 'Cukur bersih dengan handuk hangat, lalu rapikan bentuk jenggot.', gambar: img + 'lyn-shaving.jpg', status: 'Aktif' },
        { id: 'LYN-008', nama: 'Hair Tattoo', kategori: 'Barbershop', harga: 40000, durasi: 20, deskripsi: 'Motif garis artistik di sisi kepala sebagai pelengkap potongan.', gambar: img + 'lyn-tattoo.jpg', status: 'Aktif' },
      ],
      produk: [
        { id: 'PRD-001', nama: 'Pomade Water Based', kategori: 'Styling', harga: 85000, stok: 24, deskripsi: 'Hasil klimis dengan kilau sedang, mudah dibilas air.', gambar: img + 'prd-pomade.jpg', status: 'Aktif' },
        { id: 'PRD-002', nama: 'Hair Tonic', kategori: 'Perawatan Rambut', harga: 65000, stok: 18, deskripsi: 'Menyegarkan kulit kepala dan membantu mengurangi rambut rontok.', gambar: img + 'prd-tonic.jpg', status: 'Aktif' },
        { id: 'PRD-003', nama: 'Shampoo Herbal', kategori: 'Perawatan Rambut', harga: 75000, stok: 30, deskripsi: 'Ekstrak bambu dan lidah buaya untuk rambut bersih dan lembut.', gambar: img + 'prd-shampoo.jpg', status: 'Aktif' },
        { id: 'PRD-004', nama: 'Hair Serum', kategori: 'Perawatan Rambut', harga: 90000, stok: 15, deskripsi: 'Melindungi rambut dari panas catok dan menjaga kilau warna.', gambar: img + 'prd-serum.jpg', status: 'Aktif' },
        { id: 'PRD-005', nama: 'Beard Oil', kategori: 'Grooming', harga: 70000, stok: 12, deskripsi: 'Melembapkan jenggot dan kulit di bawahnya, aroma kayu cendana.', gambar: img + 'prd-beard-oil.jpg', status: 'Aktif' },
        { id: 'PRD-006', nama: 'Hair Clay', kategori: 'Styling', harga: 95000, stok: 20, deskripsi: 'Daya tahan kuat dengan hasil matte untuk gaya bertekstur.', gambar: img + 'prd-clay.jpg', status: 'Aktif' },
      ],
      stylist: [
        { id: 'STY-001', nama: 'Andi Pratama', spesialisasi: 'Barbershop', no_hp: '081211112222', pengalaman: 7, hari_kerja: 'Senin–Jumat', foto: img + 'sty-1.jpg', status: 'Aktif' },
        { id: 'STY-002', nama: 'Rina Kartika', spesialisasi: 'Salon', no_hp: '081233334444', pengalaman: 6, hari_kerja: 'Selasa–Sabtu', foto: img + 'sty-2.jpg', status: 'Aktif' },
        { id: 'STY-003', nama: 'Dewi Lestari', spesialisasi: 'Salon', no_hp: '081255556666', pengalaman: 4, hari_kerja: 'Rabu–Minggu', foto: img + 'sty-3.jpg', status: 'Aktif' },
        { id: 'STY-004', nama: 'Bima Saputra', spesialisasi: 'Barbershop', no_hp: '081277778888', pengalaman: 5, hari_kerja: 'Senin–Sabtu', foto: img + 'sty-4.jpg', status: 'Aktif' },
      ],
      booking: [
        { id: 'BK-0001', nama: 'Budi Santoso', no_hp: '081234567890', email: 'user@asgarbarber.id', layanan_id: 'LYN-005', stylist_id: 'STY-001', tanggal: today(-6), jam: '10:00', catatan: '', status: 'Selesai', dibuat_pada: today(-8) + 'T08:12:00' },
        { id: 'BK-0002', nama: 'Siti Nurhaliza', no_hp: '081298765432', email: 'siti.n@mail.com', layanan_id: 'LYN-002', stylist_id: 'STY-002', tanggal: today(-5), jam: '13:00', catatan: 'Warna ash brown', status: 'Selesai', dibuat_pada: today(-7) + 'T19:40:00' },
        { id: 'BK-0003', nama: 'Rizky Ramadhan', no_hp: '085712345678', email: '', layanan_id: 'LYN-006', stylist_id: 'STY-004', tanggal: today(-4), jam: '15:30', catatan: '', status: 'Selesai', dibuat_pada: today(-5) + 'T10:05:00' },
        { id: 'BK-0004', nama: 'Ayu Wulandari', no_hp: '081377788899', email: 'ayu.w@mail.com', layanan_id: 'LYN-003', stylist_id: 'STY-003', tanggal: today(-3), jam: '11:00', catatan: '', status: 'Dibatalkan', dibuat_pada: today(-4) + 'T21:15:00' },
        { id: 'BK-0005', nama: 'Fajar Nugroho', no_hp: '082145678901', email: '', layanan_id: 'LYN-007', stylist_id: 'STY-001', tanggal: today(-2), jam: '19:00', catatan: '', status: 'Selesai', dibuat_pada: today(-3) + 'T12:30:00' },
        { id: 'BK-0006', nama: 'Dinda Permata', no_hp: '087812341234', email: 'dinda.p@mail.com', layanan_id: 'LYN-004', stylist_id: 'STY-002', tanggal: today(-1), jam: '10:30', catatan: 'Rambut agak tebal', status: 'Selesai', dibuat_pada: today(-3) + 'T16:45:00' },
        { id: 'BK-0007', nama: 'Andre Wijaya', no_hp: '081511223344', email: 'andre.w@mail.com', layanan_id: 'LYN-008', stylist_id: 'STY-004', tanggal: today(0), jam: '14:00', catatan: 'Motif garis petir', status: 'Dikonfirmasi', dibuat_pada: today(-1) + 'T09:20:00' },
        { id: 'BK-0008', nama: 'Putri Maharani', no_hp: '089612345670', email: 'putri.m@mail.com', layanan_id: 'LYN-001', stylist_id: 'STY-003', tanggal: today(0), jam: '16:00', catatan: '', status: 'Menunggu', dibuat_pada: today(-1) + 'T20:02:00' },
        { id: 'BK-0009', nama: 'Yoga Prasetyo', no_hp: '081399001122', email: '', layanan_id: 'LYN-005', stylist_id: 'STY-001', tanggal: today(1), jam: '09:30', catatan: '', status: 'Menunggu', dibuat_pada: today(0) + 'T07:55:00' },
        { id: 'BK-0010', nama: 'Nadia Safitri', no_hp: '085233445566', email: 'nadia.s@mail.com', layanan_id: 'LYN-003', stylist_id: 'STY-002', tanggal: today(2), jam: '13:30', catatan: '', status: 'Dikonfirmasi', dibuat_pada: today(0) + 'T08:40:00' },
      ],
      pelanggan: [
        { id: 'PLG-001', nama: 'Budi Santoso', email: 'user@asgarbarber.id', no_hp: '081234567890', jenis_kelamin: 'L', total_kunjungan: 6, terdaftar_pada: today(-210) },
        { id: 'PLG-002', nama: 'Siti Nurhaliza', email: 'siti.n@mail.com', no_hp: '081298765432', jenis_kelamin: 'P', total_kunjungan: 4, terdaftar_pada: today(-180) },
        { id: 'PLG-003', nama: 'Rizky Ramadhan', email: 'rizky.r@mail.com', no_hp: '085712345678', jenis_kelamin: 'L', total_kunjungan: 9, terdaftar_pada: today(-160) },
        { id: 'PLG-004', nama: 'Ayu Wulandari', email: 'ayu.w@mail.com', no_hp: '081377788899', jenis_kelamin: 'P', total_kunjungan: 2, terdaftar_pada: today(-120) },
        { id: 'PLG-005', nama: 'Fajar Nugroho', email: 'fajar.n@mail.com', no_hp: '082145678901', jenis_kelamin: 'L', total_kunjungan: 5, terdaftar_pada: today(-95) },
        { id: 'PLG-006', nama: 'Dinda Permata', email: 'dinda.p@mail.com', no_hp: '087812341234', jenis_kelamin: 'P', total_kunjungan: 3, terdaftar_pada: today(-70) },
        { id: 'PLG-007', nama: 'Andre Wijaya', email: 'andre.w@mail.com', no_hp: '081511223344', jenis_kelamin: 'L', total_kunjungan: 1, terdaftar_pada: today(-40) },
        { id: 'PLG-008', nama: 'Putri Maharani', email: 'putri.m@mail.com', no_hp: '089612345670', jenis_kelamin: 'P', total_kunjungan: 2, terdaftar_pada: today(-30) },
        { id: 'PLG-009', nama: 'Yoga Prasetyo', email: 'yoga.p@mail.com', no_hp: '081399001122', jenis_kelamin: 'L', total_kunjungan: 1, terdaftar_pada: today(-12) },
        { id: 'PLG-010', nama: 'Nadia Safitri', email: 'nadia.s@mail.com', no_hp: '085233445566', jenis_kelamin: 'P', total_kunjungan: 1, terdaftar_pada: today(-5) },
      ],
      transaksi: [
        { id: 'TRX-0001', booking_id: 'BK-0001', pesanan_id: '', nama_pelanggan: 'Budi Santoso', item: 'Potong Rambut Pria', total: 50000, metode_bayar: 'Tunai', tanggal: today(-6), status: 'Lunas' },
        { id: 'TRX-0002', booking_id: 'BK-0002', pesanan_id: '', nama_pelanggan: 'Siti Nurhaliza', item: 'Hair Coloring', total: 350000, metode_bayar: 'QRIS', tanggal: today(-5), status: 'Lunas' },
        { id: 'TRX-0003', booking_id: '', pesanan_id: '', nama_pelanggan: 'Siti Nurhaliza', item: 'Hair Serum', total: 90000, metode_bayar: 'QRIS', tanggal: today(-5), status: 'Lunas' },
        { id: 'TRX-0004', booking_id: 'BK-0003', pesanan_id: '', nama_pelanggan: 'Rizky Ramadhan', item: 'Fade Cut', total: 65000, metode_bayar: 'Debit', tanggal: today(-4), status: 'Lunas' },
        { id: 'TRX-0005', booking_id: '', pesanan_id: '', nama_pelanggan: 'Rizky Ramadhan', item: 'Pomade Water Based', total: 85000, metode_bayar: 'Tunai', tanggal: today(-4), status: 'Lunas' },
        { id: 'TRX-0006', booking_id: 'BK-0005', pesanan_id: '', nama_pelanggan: 'Fajar Nugroho', item: 'Shaving & Beard Trim', total: 45000, metode_bayar: 'QRIS', tanggal: today(-2), status: 'Lunas' },
        { id: 'TRX-0007', booking_id: '', pesanan_id: '', nama_pelanggan: 'Fajar Nugroho', item: 'Beard Oil', total: 70000, metode_bayar: 'QRIS', tanggal: today(-2), status: 'Lunas' },
        { id: 'TRX-0008', booking_id: 'BK-0006', pesanan_id: '', nama_pelanggan: 'Dinda Permata', item: 'Smoothing', total: 450000, metode_bayar: 'Debit', tanggal: today(-1), status: 'Belum Lunas' },
        { id: 'TRX-0009', booking_id: '', pesanan_id: '', nama_pelanggan: 'Andre Wijaya', item: 'Hair Clay', total: 95000, metode_bayar: 'Tunai', tanggal: today(0), status: 'Lunas' },
        { id: 'TRX-0010', booking_id: '', pesanan_id: '', nama_pelanggan: 'Budi Santoso', item: 'Hair Tonic', total: 65000, metode_bayar: 'QRIS', tanggal: today(-10), status: 'Lunas' },
      ],
      // Akun demo. Password teks biasa: KHUSUS prototype, tidak aman untuk produksi (PRD 17.1).
      users: [
        { id: 'USR-001', email: 'admin@asgarbarber.id', password: 'admin123', nama: 'Admin Asgar', role: 'admin' },
        { id: 'USR-002', email: 'user@asgarbarber.id', password: 'user123', nama: 'Budi Santoso', role: 'pelanggan' },
      ],
      pesanan: [
        { id: 'PSN-0001', nama: 'Budi Santoso', email: 'user@asgarbarber.id', no_hp: '081234567890', produk_id: 'PRD-001', nama_produk: 'Pomade Water Based', jumlah: 2, harga_satuan: 85000, total: 170000, catatan: '', status: 'Menunggu', dibuat_pada: today(0) + 'T09:15:00' },
        { id: 'PSN-0002', nama: 'Siti Nurhaliza', email: 'siti.n@mail.com', no_hp: '081298765432', produk_id: 'PRD-004', nama_produk: 'Hair Serum', jumlah: 1, harga_satuan: 90000, total: 90000, catatan: '', status: 'Diproses', dibuat_pada: today(-1) + 'T16:30:00' },
      ],
    };
  }
  // Konten statis frontend (tidak dikelola admin, jadi tidak disimpan di localStorage).
  const galeri = [
    { gambar: 'assets/img/gal-1.jpg', judul: 'Classic Taper', stylist: 'Bima', kategori: 'Barbershop' },
    { gambar: 'assets/img/gal-2.jpg', judul: 'Hair Tattoo Line Art', stylist: 'Bima', kategori: 'Barbershop' },
    { gambar: 'assets/img/gal-3.jpg', judul: 'Layered Cut & Blow', stylist: 'Rina', kategori: 'Salon' },
    { gambar: 'assets/img/gal-4.jpg', judul: 'Hot Towel Shave', stylist: 'Andi', kategori: 'Barbershop' },
    { gambar: 'assets/img/gal-5.jpg', judul: 'Textured Crop', stylist: 'Andi', kategori: 'Barbershop' },
    { gambar: 'assets/img/gal-6.jpg', judul: 'Creambath Ritual', stylist: 'Dewi', kategori: 'Salon' },
  ];

  const testimoni = [
    { nama: 'Rizky Ramadhan', layanan: 'Fade Cut', rating: 5, kutipan: 'Fade-nya rapi banget dan nggak perlu antre lama karena sudah booking online dari rumah.' },
    { nama: 'Siti Nurhaliza', layanan: 'Hair Coloring', rating: 5, kutipan: 'Warnanya persis seperti yang aku mau. Stylist-nya sabar menjelaskan cara merawatnya.' },
    { nama: 'Fajar Nugroho', layanan: 'Shaving & Beard Trim', rating: 5, kutipan: 'Handuk hangatnya bikin rileks. Jenggot jadi rapi dan simetris, pulang langsung pede.' },
    { nama: 'Dinda Permata', layanan: 'Smoothing', rating: 4, kutipan: 'Hasil smoothing lembut dan natural. Tempatnya bersih, wangi, dan nyaman buat nunggu.' },
    { nama: 'Budi Santoso', layanan: 'Potong Rambut Pria', rating: 5, kutipan: 'Tinggal pilih jam lewat HP, datang langsung dilayani. Praktis untuk yang sibuk kerja.' },
  ];

  function storageError() {
    return new Error('Penyimpanan browser penuh atau diblokir. Data belum tersimpan.');
  }

  function save(name, arr) {
    try {
      localStorage.setItem(KEYS[name], JSON.stringify(arr));
    } catch (e) {
      throw storageError();
    }
  }

  // Semua data satu entitas, dibaca ulang dari localStorage (seed jika key hilang atau rusak).
  function all(name) {
    if (!KEYS[name]) return [];
    try {
      const v = JSON.parse(localStorage.getItem(KEYS[name]));
      if (Array.isArray(v)) return v;
    } catch (e) { /* data rusak: jatuh ke seed di bawah */ }
    const fresh = seed()[name] || [];
    try { save(name, fresh); } catch (e) { /* tetap tampilkan seed walau tidak bisa disimpan */ }
    return fresh;
  }

  function find(name, id) {
    return all(name).find(function (x) { return x.id === id; }) || null;
  }

  // ID berikutnya, mis. nextId('booking') → "BK-0011".
  function nextId(name) {
    const fmt = ID_FORMAT[name];
    if (!fmt) throw new Error('Entitas tanpa format ID: ' + name);
    // Id yang masih dirujuk (mis. transaksi.booking_id) ikut dihitung, supaya id data yang sudah dihapus tidak dipakai lagi.
    const ids = all(name).map(function (x) { return x.id; });
    ['booking', 'pesanan', 'transaksi'].forEach(function (t) {
      all(t).forEach(function (x) { ids.push(x[name + '_id']); });
    });
    const max = ids.reduce(function (m, id) {
      const n = parseInt(String(id || '').replace(fmt[0], ''), 10);
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    return fmt[0] + String(max + 1).padStart(fmt[1], '0');
  }

  // Jalankan fn sebagai Promise: error (data tidak ada, penyimpanan penuh) → reject.
  function promise(fn) {
    return new Promise(function (resolve) { resolve(fn()); });
  }

  function notFound(name, id) {
    return new Error('Data ' + id + ' tidak ditemukan di ' + name + '.');
  }

  // Tambah data baru; id dibuat otomatis. → Promise<objek yang disimpan>
  function add(name, obj) {
    return promise(function () {
      const list = all(name);
      const rec = Object.assign({}, obj, { id: nextId(name) });
      save(name, list.concat([rec]));
      return rec;
    });
  }

  // Ubah sebagian field; id tidak bisa diubah. → Promise<objek baru>
  function update(name, id, patch) {
    return promise(function () {
      const list = all(name);
      const i = list.findIndex(function (x) { return x.id === id; });
      if (i < 0) throw notFound(name, id);
      const saved = Object.assign({}, list[i], patch, { id: id });
      list[i] = saved;
      save(name, list);
      return saved;
    });
  }

  // Hapus data. → Promise<true>
  function remove(name, id) {
    return promise(function () {
      const list = all(name);
      if (!list.some(function (x) { return x.id === id; })) throw notFound(name, id);
      save(name, list.filter(function (x) { return x.id !== id; }));
      return true;
    });
  }

  // Data terbaru satu tabel (dipakai polling panel admin untuk melihat perubahan dari tab lain).
  function reload(name) {
    return promise(function () { return all(name); });
  }

  function activeLayanan() {
    return all('layanan').filter(function (l) { return l.status === 'Aktif'; });
  }

  // Stylist Aktif; jika kategori diisi, hanya yang spesialisasinya sama atau 'Keduanya'.
  function activeStylist(kategori) {
    return all('stylist').filter(function (s) {
      return s.status === 'Aktif' && (!kategori || s.spesialisasi === kategori || s.spesialisasi === 'Keduanya');
    });
  }

  // Booking baru (FR-09). No. HP yang belum terdaftar otomatis menjadi pelanggan baru (PRD 10.2).
  // → Promise<booking>. Booking ditulis dulu, lalu pelanggan.
  function createBooking(input) {
    return add('booking', {
      nama: input.nama,
      no_hp: input.no_hp,
      email: input.email || '',
      layanan_id: input.layanan_id,
      stylist_id: input.stylist_id,
      tanggal: input.tanggal,
      jam: input.jam,
      catatan: input.catatan || '',
      status: 'Menunggu',
      dibuat_pada: new Date().toISOString(),
    }).then(function (rec) {
      const sudahAda = all('pelanggan').some(function (p) { return p.no_hp === input.no_hp; });
      if (sudahAda) return rec;
      return add('pelanggan', {
        nama: input.nama,
        email: input.email || '',
        no_hp: input.no_hp,
        jenis_kelamin: '', // tidak ditanyakan di form booking
        total_kunjungan: 0,
        terdaftar_pada: today(),
      }).then(function () { return rec; });
    });
  }

  // Isi tabel yang belum ada dengan seed, lalu beri id pada akun versi lama.
  function init() {
    let data = null;
    TABLES.forEach(function (name) {
      if (localStorage.getItem(KEYS[name]) === null) {
        data = data || seed();
        save(name, data[name]);
      }
    });
    ensureUserIds();
  }

  // Akun yang tersimpan sebelum ada field id (versi lama) diberi id USR-xxx,
  // melanjutkan dari angka terbesar yang sudah dipakai.
  function ensureUserIds() {
    const users = all('users');
    if (users.every(function (u) { return u.id; })) return;
    const fmt = ID_FORMAT.users;
    let max = users.reduce(function (m, u) {
      const n = parseInt(String(u.id || '').replace(fmt[0], ''), 10);
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    users.forEach(function (u) {
      if (!u.id) u.id = fmt[0] + String(++max).padStart(fmt[1], '0');
    });
    save('users', users);
  }

  const rupiahFmt = new Intl.NumberFormat('id-ID');
  function rupiah(n) {
    return 'Rp ' + rupiahFmt.format(Number(n) || 0);
  }

  // "2026-12-03" → "Kamis, 3 Desember 2026"
  function formatTanggal(ymd, opts) {
    if (!ymd) return '-';
    const p = ymd.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2]);
    return d.toLocaleDateString('id-ID', opts || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  // Escape teks sebelum dimasukkan ke innerHTML.
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  // Halaman pengganti saat browser memblokir localStorage. Style inline supaya jalan di Tailwind dan AdminLTE.
  function failPage() {
    if (typeof document === 'undefined') return;
    function show() {
      document.documentElement.classList.remove('ab-wait');
      document.body.innerHTML =
        '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#11130F;font-family:Poppins,system-ui,sans-serif">' +
          '<div role="alert" style="max-width:480px;background:#1A1D17;border:1px solid #3A3F33;border-radius:16px;padding:32px;color:#F2F4EE">' +
            '<h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#C8F04A">Penyimpanan browser tidak bisa dipakai</h1>' +
            '<p style="margin:0;line-height:1.6;color:#C9CDBF">Situs ini menyimpan data di localStorage. Izinkan penyimpanan situs (cookie dan data situs) di pengaturan browser, lalu muat ulang halaman.</p>' +
          '</div>' +
        '</div>';
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
    else show();
  }

  // Siapkan data sekali saat script dijalankan. Halaman menunggu AB.ready sebelum dirender.
  const ready = promise(init);
  ready.catch(failPage);

  return {
    TABLES: TABLES,
    KEYS: KEYS,
    ready: ready,
    seed: seed,
    reload: reload,
    all: all,
    find: find,
    add: add,
    update: update,
    remove: remove,
    nextId: nextId,
    activeLayanan: activeLayanan,
    activeStylist: activeStylist,
    createBooking: createBooking,
    today: today,
    rupiah: rupiah,
    formatTanggal: formatTanggal,
    esc: esc,
    galeri: galeri,
    testimoni: testimoni,
  };
})();
