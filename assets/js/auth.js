/*
 * auth.js — login, logout, dan cek sesi (simulasi, PRD FR-13–FR-15, FR-21).
 * Mendefinisikan AB.auth, jadi harus dimuat SETELAH data.js.
 * Sesi disimpan di key "ab_session" berisi { email, nama, role }.
 * "Ingat saya" dicentang → localStorage (bertahan setelah browser ditutup);
 * tidak dicentang → sessionStorage (hilang saat tab ditutup).
 * requireRole mengecek role dari data akun (tabel users), bukan hanya dari sesi.
 * Data akun dibaca dari memori AB, jadi panggil setelah AB.ready (lihat guard).
 * Catatan: autentikasi ini hanya untuk demo dan TIDAK aman untuk produksi.
 */
AB.auth = (function () {
  'use strict';

  const KEY = 'ab_session';

  function session() {
    const raw = sessionStorage.getItem(KEY) || localStorage.getItem(KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  // → { ok: true, user: {email, nama, role} } atau { ok: false, error }
  function login(email, password, ingat) {
    const e = String(email || '').trim().toLowerCase();
    const found = AB.all('users').find(function (u) {
      return u.email.toLowerCase() === e && u.password === password;
    });
    if (!found) return { ok: false, user: null, error: 'Email atau password salah' };

    const user = { email: found.email, nama: found.nama, role: found.role };
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
    (ingat ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user));
    return { ok: true, user: user, error: null };
  }

  function logout(redirectTo) {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
    if (redirectTo) window.location.href = redirectTo;
  }

  // Dipanggil di awal halaman yang butuh role tertentu (mis. semua halaman admin).
  // Role dicek dari data akun terkini, bukan dari sesi: akun yang dihapus atau
  // diturunkan rolenya langsung kehilangan akses di muatan halaman berikutnya.
  function requireRole(role, loginUrl) {
    const s = session();
    const email = s ? String(s.email || '').toLowerCase() : '';
    const live = s && AB.all('users').find(function (u) {
      return String(u.email).toLowerCase() === email;
    });
    if (!live || live.role !== role) {
      window.location.replace(loginUrl || 'login.html');
      return null;
    }
    return s;
  }

  // Tulis ulang sesi di storage yang sedang dipakai (mis. setelah admin
  // mengedit akunnya sendiri). Tanpa sesi aktif, tidak menulis apa pun.
  function refresh(user) {
    const store = sessionStorage.getItem(KEY) !== null ? sessionStorage
      : (localStorage.getItem(KEY) !== null ? localStorage : null);
    if (!store) return;
    store.setItem(KEY, JSON.stringify({ email: user.email, nama: user.nama, role: user.role }));
  }

  // Akun terkini (dari data users) milik sesi yang aktif, atau null.
  function currentUser() {
    const s = session();
    const email = s ? String(s.email || '').toLowerCase() : '';
    if (!email) return null;
    const u = AB.all('users').find(function (x) { return String(x.email).toLowerCase() === email; });
    return u ? { id: u.id, email: u.email, nama: u.nama, role: u.role } : null;
  }

  // Parameter ?next= hanya boleh berupa path relatif di dalam situs, supaya
  // tidak bisa dipakai untuk mengalihkan ke situs lain. Selain itu → ''.
  function safeNext(next) {
    const v = String(next == null ? '' : next).trim();
    if (!v || v.charAt(0) === '/' || v.indexOf('\\') !== -1 || v.indexOf(':') !== -1 || v.indexOf('//') !== -1) return '';
    return v;
  }

  // Untuk <head> halaman admin: sembunyikan halaman (kelas ab-wait di <html>),
  // tunggu data dimuat, lalu cek role. → Promise<sesi | null>.
  function guard(role, loginUrl) {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (root) root.classList.add('ab-wait');
    return AB.ready.then(function () {
      const s = requireRole(role, loginUrl);
      if (s && root) root.classList.remove('ab-wait');
      return s;
    }, function () { return null; });
  }

  return {
    session: session, login: login, logout: logout, requireRole: requireRole, refresh: refresh,
    currentUser: currentUser, safeNext: safeNext, guard: guard,
  };
})();
