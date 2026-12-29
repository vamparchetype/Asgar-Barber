/*
 * rules.js — aturan bisnis situs dan panel admin: registrasi, pelanggan, jadwal booking
 * (bentrok + jam kosong), pesanan, Booking Saya, dan status Selesai → transaksi.
 * Semua aturan bisnis dikumpulkan di sini.
 * Fungsi murni (tanpa DOM, tanpa AB) supaya bisa dites di Node (tests/rules.test.js).
 * registerErrors memakai ABUserRules (assets/js/user-rules.js), dimuat lebih dulu.
 */
var ABRules = (function () {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const HP_RE = /^\d{10,13}$/;
  const JAM_BUKA = '09:00';
  const JAM_TUTUP = '21:00';

  function str(v) {
    return String(v == null ? '' : v);
  }

  function lower(v) {
    return str(v).trim().toLowerCase();
  }

  // Hanya angka: "0812-3456 7890" → "081234567890".
  function digits(v) {
    return str(v).replace(/\D/g, '');
  }

  // Pesan error per field untuk form daftar; objek kosong berarti valid.
  // No. HP hanya dicek untuk role User (pelanggan).
  function registerErrors(data, users) {
    const out = {};
    const nama = str(data.nama).trim();
    if (!nama) out.nama = 'Nama wajib diisi.';
    else if (nama.length > 60) out.nama = 'Maksimal 60 karakter.';

    const email = str(data.email).trim();
    if (!email) out.email = 'Email wajib diisi.';
    else if (!EMAIL_RE.test(email)) out.email = 'Format email belum benar, contoh: nama@email.com.';

    if (data.role === 'pelanggan') {
      const hp = digits(data.no_hp);
      if (!hp) out.no_hp = 'No. HP wajib diisi.';
      else if (!HP_RE.test(hp)) out.no_hp = 'No. HP harus berupa angka 10–13 digit.';
    }

    // Email dobel, password, dan role: aturan yang sama dengan halaman User di admin.
    const akun = ABUserRules.errors(data, null, users || [], '');
    ['email', 'password', 'role'].forEach(function (f) {
      if (akun[f] && !out[f]) out[f] = akun[f];
    });
    return out;
  }

  // Cari pelanggan untuk akun/pesanan: email dulu, lalu No. HP.
  // patch = field kosong di data pelanggan yang bisa dilengkapi (email, nama).
  function pelangganLink(list, data) {
    const email = lower(data.email);
    const hp = digits(data.no_hp);
    const items = list || [];
    let rec = email ? items.find(function (p) { return lower(p.email) === email; }) : null;
    if (!rec && hp) rec = items.find(function (p) { return digits(p.no_hp) === hp; });
    const patch = {};
    if (rec) {
      if (!str(rec.email).trim() && email) patch.email = email;
      if (!str(rec.nama).trim() && str(data.nama).trim()) patch.nama = str(data.nama).trim();
    }
    return { rec: rec || null, patch: patch };
  }

  // No. HP pelanggan harus unik, karena booking mencocokkan pelanggan lewat No. HP.
  function pelangganErrors(data, rec, list) {
    const hp = digits(data.no_hp);
    const taken = hp && (list || []).some(function (p) {
      return digits(p.no_hp) === hp && (!rec || p.id !== rec.id);
    });
    return taken ? { no_hp: 'No. HP sudah dipakai pelanggan lain.' } : {};
  }

  /* ---------- Jadwal stylist ---------- */
  const DURASI_DEFAULT = 30; // menit, untuk booking yang layanannya sudah dihapus
  const LANGKAH_SLOT = 30;   // jam mulai yang ditawarkan: kelipatan 30 menit

  // "10:30" → 630 (menit sejak 00:00).
  function toMenit(jam) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(str(jam));
    return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
  }

  // 630 → "10:30".
  function dariMenit(n) {
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }

  // Jam untuk ditampilkan: "10:30" → "10.30".
  function jamTampil(jam) {
    return str(jam).replace(':', '.');
  }

  function durasiLayanan(layananId, layanan) {
    const l = (layanan || []).find(function (x) { return x.id === layananId; });
    const d = l ? Number(l.durasi) : NaN;
    return d > 0 ? d : DURASI_DEFAULT;
  }

  // Booking stylist yang sama di tanggal yang sama (Dibatalkan dan exceptId diabaikan).
  function bookingStylist(input, bookings, exceptId) {
    return (bookings || []).filter(function (b) {
      return b.stylist_id === input.stylist_id && b.tanggal === input.tanggal &&
        b.status !== 'Dibatalkan' && (!exceptId || b.id !== exceptId);
    });
  }

  // Booking yang tumpang tindih kalau layanan input dimulai pada `mulai` (menit), atau null.
  function tabrakan(mulai, input, list, layanan) {
    const selesai = mulai + durasiLayanan(input.layanan_id, layanan);
    return list.find(function (b) {
      const a = toMenit(b.jam);
      return mulai < a + durasiLayanan(b.layanan_id, layanan) && a < selesai;
    }) || null;
  }

  // Booking lain yang bertabrakan dengan input { stylist_id, tanggal, jam, layanan_id }, atau null.
  // exceptId: booking yang sedang diedit, supaya tidak bentrok dengan dirinya sendiri.
  function jadwalBentrok(input, bookings, layanan, exceptId) {
    const mulai = toMenit(input.jam);
    if (isNaN(mulai) || !input.stylist_id || !input.tanggal) return null;
    return tabrakan(mulai, input, bookingStylist(input, bookings, exceptId), layanan);
  }

  // Jam mulai yang masih kosong (09:00, 09:30, ...) dan selesai sebelum tutup, untuk stylist, tanggal, dan layanan input.
  function jamKosong(input, bookings, layanan, exceptId) {
    const list = bookingStylist(input, bookings, exceptId);
    const hasil = [];
    const akhir = toMenit(JAM_TUTUP) - durasiLayanan(input.layanan_id, layanan);
    for (let m = toMenit(JAM_BUKA); m <= akhir; m += LANGKAH_SLOT) {
      if (!tabrakan(m, input, list, layanan)) hasil.push(dariMenit(m));
    }
    return hasil;
  }

  // Pesan error kalau jadwal bentrok, '' kalau aman. Menyebut 3 jam kosong terdekat.
  // opts.setelah: "HH:MM" — hanya tawarkan jam sesudahnya (booking hari ini).
  function jadwalError(input, bookings, layanan, opts) {
    const o = opts || {};
    const bentrok = jadwalBentrok(input, bookings, layanan, o.exceptId);
    if (!bentrok) return '';
    const a = toMenit(bentrok.jam);
    const terisi = 'Stylist sudah dibooking ' + jamTampil(bentrok.jam) + '–' +
      jamTampil(dariMenit(a + durasiLayanan(bentrok.layanan_id, layanan))) + ' di tanggal itu.';
    const minta = toMenit(input.jam);
    const batas = o.setelah ? toMenit(o.setelah) : -1;
    const saran = jamKosong(input, bookings, layanan, o.exceptId)
      .filter(function (j) { return toMenit(j) > batas; })
      .sort(function (x, y) { return Math.abs(toMenit(x) - minta) - Math.abs(toMenit(y) - minta) || toMenit(x) - toMenit(y); })
      .slice(0, 3)
      .sort();
    if (!saran.length) return terisi + ' Tidak ada jam kosong lagi, pilih tanggal atau stylist lain.';
    return terisi + ' Jam kosong terdekat: ' + saran.map(jamTampil).join(', ') + '.';
  }

  // Dua aturan berikut hanya untuk form booking di situs; admin boleh membuat pengecualian.
  const HARI = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

  // '' kalau stylist masuk di tanggal itu. hari_kerja teks bebas: "Senin–Jumat" (rentang) atau "Senin, Rabu" (daftar).
  // Teks tanpa nama hari (mis. "Setiap hari") tidak membatasi.
  function liburError(stylist, tanggal) {
    if (!stylist) return '';
    const hari = new Date(tanggal + 'T00:00').getDay();
    const bagian = lower(stylist.hari_kerja).replace(/['’]/g, '').split(/,|&|\bdan\b/).map(function (t) {
      return (t.match(new RegExp(HARI.join('|'), 'g')) || []).map(function (h) { return HARI.indexOf(h); });
    }).filter(function (b) { return b.length; });
    const masuk = !bagian.length || bagian.some(function (b) {
      return (hari - b[0] + 7) % 7 <= (b[b.length - 1] - b[0] + 7) % 7;
    });
    return masuk ? '' : stylist.nama + ' libur hari ' + HARI[hari].charAt(0).toUpperCase() + HARI[hari].slice(1) +
      '. Jadwal kerja: ' + stylist.hari_kerja + '.';
  }

  // '' kalau layanan yang dimulai pada jam itu selesai sebelum tutup.
  function lewatTutupError(jam, layananId, layanan) {
    const durasi = durasiLayanan(layananId, layanan);
    const batas = toMenit(JAM_TUTUP) - durasi;
    return toMenit(jam) <= batas ? '' : 'Layanan ini ' + durasi + ' menit dan kami tutup ' + jamTampil(JAM_TUTUP) +
      ', jadi paling lambat mulai ' + jamTampil(dariMenit(batas)) + '.';
  }

  // Booking dari admin: jam di dalam jam operasional (tanggal lampau boleh) dan tidak bentrok.
  // bookings/layanan opsional; rec = booking yang sedang diedit.
  function bookingAdminErrors(data, bookings, layanan, rec) {
    const jam = str(data.jam);
    if (jam && (jam < JAM_BUKA || jam >= JAM_TUTUP)) return { jam: 'Pilih jam di dalam jam operasional 09.00–21.00.' };
    const bentrok = bookings ? jadwalError(data, bookings, layanan, { exceptId: rec && rec.id }) : '';
    return bentrok ? { jam: bentrok } : {};
  }

  // Booking yang dibuat pada hari `now` (waktu lokal; dibuat_pada tersimpan dalam UTC), kecuali yang Dibatalkan.
  function bookingMasuk(bookings, now) {
    return (bookings || []).filter(function (b) {
      return b.status !== 'Dibatalkan' && new Date(b.dibuat_pada).toDateString() === now.toDateString();
    });
  }

  /* ---------- Booking Saya ---------- */
  // Booking/pesanan milik akun yang login (dicocokkan lewat email, huruf besar/kecil diabaikan).
  function milikAkun(list, email) {
    const e = lower(email);
    if (!e) return [];
    return (list || []).filter(function (x) { return lower(x.email) === e; });
  }

  // Pelanggan hanya boleh membatalkan selama admin belum memproses.
  function bisaDibatalkan(rec) {
    return !!rec && rec.status === 'Menunggu';
  }

  // Urutan terbaru dulu: nomor id terbesar di atas (id dibuat berurutan oleh AB.nextId).
  function terbaru(a, b) {
    const n = function (x) { return parseInt(str(x.id).replace(/^\D+/, ''), 10) || 0; };
    return n(b) - n(a);
  }

  // rec = pesanan yang diedit (admin). Produk milik pesanan itu boleh sudah Nonaktif.
  function pesananErrors(jumlah, produk, rec) {
    const milikPesanan = !!(produk && rec && rec.produk_id === produk.id);
    if (!produk || (produk.status !== 'Aktif' && !milikPesanan)) return { jumlah: 'Produk tidak tersedia.' };
    const n = Number(jumlah);
    if (!Number.isFinite(n) || n < 1) return { jumlah: 'Jumlah minimal 1.' };
    if (!Number.isInteger(n)) return { jumlah: 'Jumlah harus bilangan bulat.' };
    if (n > (Number(produk.stok) || 0)) return { jumlah: 'Stok tersisa ' + (Number(produk.stok) || 0) + '.' };
    return {};
  }

  // Salinan data produk saat memesan, supaya pesanan tetap terbaca kalau produk diubah/dihapus.
  // Edit (rec) dengan produk yang sama: nama dan harga saat pesan dipertahankan.
  function pesananFields(produk, jumlah, rec) {
    const n = Number(jumlah);
    if (rec && rec.produk_id === produk.id) {
      const harga = Number(rec.harga_satuan) || 0;
      return { produk_id: produk.id, nama_produk: rec.nama_produk, harga_satuan: harga, total: harga * n };
    }
    return {
      produk_id: produk.id,
      nama_produk: produk.nama,
      harga_satuan: Number(produk.harga) || 0,
      total: (Number(produk.harga) || 0) * n,
    };
  }

  // Apa yang ditulis saat booking/pesanan ditandai Selesai.
  // → { skip: true }               transaksi sudah ada (tidak ganda)
  //   { error }                    pesanan: stok tidak cukup
  //   { updates, transaksi }       updates = [tabel, id, patch][]; transaksi tanpa id & metode_bayar
  function selesaiPlan(kind, rec, db, today) {
    const key = kind === 'booking' ? 'booking_id' : 'pesanan_id';
    const sudah = (db.transaksi || []).some(function (t) { return t[key] === rec.id; });
    if (sudah) return { skip: true };

    if (kind === 'booking') {
      const layanan = (db.layanan || []).find(function (l) { return l.id === rec.layanan_id; });
      const hp = digits(rec.no_hp);
      const p = hp ? (db.pelanggan || []).find(function (x) { return digits(x.no_hp) === hp; }) : null;
      return {
        updates: p ? [['pelanggan', p.id, { total_kunjungan: (Number(p.total_kunjungan) || 0) + 1 }]] : [],
        transaksi: {
          booking_id: rec.id,
          pesanan_id: '',
          nama_pelanggan: rec.nama,
          item: layanan ? layanan.nama : '(layanan dihapus)',
          total: layanan ? Number(layanan.harga) || 0 : 0,
          tanggal: today,
          status: 'Lunas',
        },
      };
    }

    const jumlah = Number(rec.jumlah) || 0;
    const produk = (db.produk || []).find(function (x) { return x.id === rec.produk_id; });
    if (produk && (Number(produk.stok) || 0) < jumlah) {
      return { error: 'Stok ' + produk.nama + ' tinggal ' + (Number(produk.stok) || 0) + ', pesanan butuh ' + jumlah + '.' };
    }
    return {
      updates: produk ? [['produk', produk.id, { stok: (Number(produk.stok) || 0) - jumlah }]] : [],
      transaksi: {
        booking_id: '',
        pesanan_id: rec.id,
        nama_pelanggan: rec.nama,
        item: rec.nama_produk + (jumlah > 1 ? ' ×' + jumlah : ''),
        total: Number(rec.total) || 0,
        tanggal: today,
        status: 'Lunas',
      },
    };
  }

  return {
    digits: digits,
    registerErrors: registerErrors,
    pelangganLink: pelangganLink,
    pelangganErrors: pelangganErrors,
    bookingAdminErrors: bookingAdminErrors,
    bookingMasuk: bookingMasuk,
    jadwalBentrok: jadwalBentrok,
    jamKosong: jamKosong,
    jadwalError: jadwalError,
    liburError: liburError,
    lewatTutupError: lewatTutupError,
    jamTampil: jamTampil,
    toMenit: toMenit,
    dariMenit: dariMenit,
    durasiLayanan: durasiLayanan,
    milikAkun: milikAkun,
    bisaDibatalkan: bisaDibatalkan,
    terbaru: terbaru,
    pesananErrors: pesananErrors,
    pesananFields: pesananFields,
    selesaiPlan: selesaiPlan,
  };
})();
