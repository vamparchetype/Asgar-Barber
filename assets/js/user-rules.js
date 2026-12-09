/*
 * user-rules.js — aturan form akun (halaman admin/user.html dan register.html).
 * Fungsi murni (tanpa DOM, tanpa AB) supaya bisa dites di Node (tests/user-rules.test.js).
 * Role disimpan 'admin' / 'pelanggan', ditampilkan sebagai Admin / User.
 */
var ABUserRules = (function () {
  'use strict';

  const ROLE_LABEL = { admin: 'Admin', pelanggan: 'User' };

  function lower(s) {
    return String(s == null ? '' : s).trim().toLowerCase();
  }

  function isSelf(rec, sessionEmail) {
    return !!rec && lower(rec.email) !== '' && lower(rec.email) === lower(sessionEmail);
  }

  // true jika rec adalah satu-satunya admin. Dicek dari data terkini, tidak dari sesi,
  // supaya tab dengan sesi basi tetap tidak bisa membuat panel tanpa admin.
  function isLastAdmin(rec, users) {
    return !!rec && rec.role === 'admin' && !(users || []).some(function (u) {
      return u.role === 'admin' && u.id !== rec.id;
    });
  }

  // Pesan error per field; objek kosong berarti valid. rec = akun yang diedit, null saat tambah.
  function errors(data, rec, users, sessionEmail) {
    const out = {};
    const email = lower(data.email);
    const taken = (users || []).some(function (u) {
      return lower(u.email) === email && (!rec || u.id !== rec.id);
    });
    if (email && taken) out.email = 'Email sudah dipakai akun lain.';

    const pw = String(data.password == null ? '' : data.password);
    if (pw.trim() === '') {
      if (!rec) out.password = 'Wajib diisi.';
    } else if (pw.length < 6) {
      out.password = 'Minimal 6 karakter.';
    }

    if (!Object.prototype.hasOwnProperty.call(ROLE_LABEL, data.role)) {
      out.role = 'Role tidak valid.';
    } else if (rec && isSelf(rec, sessionEmail) && data.role !== rec.role) {
      out.role = 'Role akun sendiri tidak bisa diubah.';
    } else if (data.role !== 'admin' && isLastAdmin(rec, users)) {
      out.role = 'Admin terakhir tidak bisa diubah menjadi User.';
    }
    return out;
  }

  // Data siap simpan: email lowercase; password kosong saat edit = password lama dipakai.
  // Password disimpan persis seperti diketik (tanpa trim), karena login membandingkan apa adanya.
  function clean(data, rec) {
    const out = Object.assign({}, data, { email: lower(data.email) });
    if (rec && String(out.password == null ? '' : out.password).trim() === '') delete out.password;
    return out;
  }

  function deleteBlocked(rec, sessionEmail, users) {
    if (isSelf(rec, sessionEmail)) return 'Akun yang sedang dipakai tidak bisa dihapus.';
    if (isLastAdmin(rec, users)) return 'Admin terakhir tidak bisa dihapus.';
    return '';
  }

  return { ROLE_LABEL: ROLE_LABEL, isSelf: isSelf, errors: errors, clean: clean, deleteBlocked: deleteBlocked };
})();
