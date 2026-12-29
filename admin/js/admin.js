/*
 * admin.js — logika panel admin Asgar Barber.
 * - Dashboard: statistik, grafik pendapatan 7 hari, booking terbaru, jadwal hari ini (FR-22).
 * - CRUD Layanan / Produk / Stylist: tabel + modal form + validasi + konfirmasi hapus + toast (FR-23–FR-27).
 * - List Booking / Pelanggan / Transaksi: pencarian langsung, filter, jumlah data, total (FR-28–FR-35).
 * Halaman ditentukan oleh <body data-page="...">. Data dibaca/ditulis lewat AB (assets/js/data.js).
 */
(function ($) {
  'use strict';

  const page = document.body.dataset.page;
  const esc = AB.esc;

  /* =========================================================
   * Utilitas
   * ======================================================= */

  // Path gambar di data relatif ke root situs; halaman admin ada satu folder di bawahnya.
  function imgSrc(path) {
    if (!path) return '';
    return /^(https?:|data:|\/)/.test(path) ? path : '../' + path;
  }

  // Escape teks lalu sorot kata kunci pencarian (tanpa membedakan huruf besar/kecil).
  function hl(text, q) {
    const s = String(text == null ? '' : text);
    if (!q) return esc(s);
    const lower = s.toLowerCase();
    const ql = q.toLowerCase();
    let out = '';
    let from = 0;
    let at;
    while ((at = lower.indexOf(ql, from)) !== -1) {
      out += esc(s.slice(from, at)) + '<mark class="ab-mark">' + esc(s.slice(at, at + ql.length)) + '</mark>';
      from = at + ql.length;
    }
    return out + esc(s.slice(from));
  }

  function slug(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, '-');
  }

  function badge(status) {
    return '<span class="ab-badge badge-' + slug(status) + '">' + esc(status) + '</span>';
  }

  function kategoriBadge(kat, q) {
    return '<span class="ab-badge badge-kategori ' + slug(kat) + '">' + hl(kat, q) + '</span>';
  }

  function initials(nama) {
    return window.ABAdmin.initials(nama);
  }

  // Avatar bulat: foto jika ada, inisial jika foto kosong atau gagal dimuat.
  const AVATAR_TONES = ['', ' ab-avatar--purple', ' ab-avatar--gold', ' ab-avatar--cream'];
  function avatar(nama, foto, i) {
    const tone = AVATAR_TONES[(i || 0) % AVATAR_TONES.length];
    const ini = esc(initials(nama));
    if (foto) {
      return '<span class="ab-avatar ab-avatar--lg' + tone + '" data-initials="' + ini + '">' +
        '<img src="' + esc(imgSrc(foto)) + '" alt="Foto ' + esc(nama) + '" onerror="this.parentNode.textContent=this.parentNode.dataset.initials"></span>';
    }
    return '<span class="ab-avatar ab-avatar--lg' + tone + '" aria-hidden="true">' + ini + '</span>';
  }

  function thumb(src, alt) {
    if (!src) return '<span class="ab-thumb d-inline-grid" style="place-items:center;color:var(--ab-text-3)"><i class="fas fa-image"></i></span>';
    return '<img class="ab-thumb" src="' + esc(imgSrc(src)) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.style.visibility=\'hidden\'">';
  }

  function tanggalPendek(ymd) {
    return AB.formatTanggal(ymd, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Tanggal lokal dari waktu ISO (tersimpan dalam UTC).
  function tanggalWaktu(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Toast AdminLTE (FR-27). type: success | danger | info
  const TOAST_ICON = { success: 'fas fa-check-circle', danger: 'fas fa-trash-alt', info: 'fas fa-info-circle' };
  function toast(type, title, body) {
    $(document).Toasts('create', {
      class: 'ab-toast-' + type,
      title: title,
      body: body,
      icon: TOAST_ICON[type],
      autohide: true,
      delay: 3500,
    });
  }

  // Pesan toast yang ditampilkan setelah halaman dimuat ulang (mis. setelah mengedit akun sendiri).
  function flashLater(type, title, body) {
    sessionStorage.setItem('ab_flash', JSON.stringify({ type: type, title: title, body: body }));
  }
  function showFlash() {
    const raw = sessionStorage.getItem('ab_flash');
    if (!raw) return;
    sessionStorage.removeItem('ab_flash');
    try {
      const f = JSON.parse(raw);
      toast(f.type, f.title, f.body);
    } catch (e) { /* abaikan */ }
  }

  /* =========================================================
   * Modal konfirmasi (dipakai Hapus) — FR-26
   * ======================================================= */
  let confirmAction = null;
  function ensureConfirmModal() {
    if (document.getElementById('modal-confirm')) return;
    document.body.insertAdjacentHTML('beforeend',
      '<div class="modal fade" id="modal-confirm" tabindex="-1" role="dialog" aria-labelledby="confirm-title" aria-hidden="true">' +
      '  <div class="modal-dialog modal-dialog-centered" role="document" style="max-width:420px">' +
      '    <div class="modal-content text-center">' +
      '      <div class="modal-body" style="padding:32px 28px 8px">' +
      '        <div class="ab-confirm-icon"><i class="fas fa-exclamation-triangle"></i></div>' +
      '        <h5 id="confirm-title" style="font-size:18px;margin-bottom:8px">Yakin hapus?</h5>' +
      '        <p id="confirm-text" class="text-secondary-ab mb-0"></p>' +
      '      </div>' +
      '      <div class="modal-footer justify-content-center" style="border-top:0;padding:20px 24px 28px">' +
      '        <button type="button" class="btn btn-secondary" data-dismiss="modal">Batal</button>' +
      '        <button type="button" class="btn btn-danger" id="confirm-ok"><i class="fas fa-trash-alt"></i> <span>Ya, hapus</span></button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>');
    document.getElementById('confirm-ok').addEventListener('click', function () {
      const fn = confirmAction;
      confirmAction = null;
      $('#modal-confirm').modal('hide');
      if (fn) fn();
    });
  }

  function askConfirm(opts) {
    ensureConfirmModal();
    document.getElementById('confirm-title').textContent = opts.title || 'Yakin hapus?';
    document.getElementById('confirm-text').innerHTML = opts.html || '';
    document.querySelector('#confirm-ok span').textContent = opts.okLabel || 'Ya, hapus';
    confirmAction = opts.onConfirm;
    $('#modal-confirm').modal('show');
  }

  /* =========================================================
   * Modal metode bayar: muncul saat booking/pesanan ditandai Selesai.
   * askMetode(label) → Promise berisi 'Tunai' | 'QRIS' | 'Debit', atau null
   * kalau admin menekan Batal, ×, Escape, atau klik di luar modal.
   * ======================================================= */
  let metodeResolve = null;
  function ensureMetodeModal() {
    if (document.getElementById('modal-metode')) return;
    const tombol = ['Tunai', 'QRIS', 'Debit'].map(function (m) {
      return '<button type="button" class="btn btn-secondary btn-block mb-2" data-metode="' + m + '">' +
        '<i class="' + METODE_ICON[m] + ' mr-2"></i>' + m + '</button>';
    }).join('');
    document.body.insertAdjacentHTML('beforeend',
      '<div class="modal fade" id="modal-metode" tabindex="-1" role="dialog" aria-labelledby="metode-title" aria-hidden="true">' +
      '  <div class="modal-dialog modal-dialog-centered" role="document" style="max-width:420px">' +
      '    <div class="modal-content">' +
      '      <div class="modal-header">' +
      '        <h5 class="modal-title" id="metode-title">Metode bayar</h5>' +
      '        <button type="button" class="close" data-dismiss="modal" aria-label="Tutup"><span aria-hidden="true">&times;</span></button>' +
      '      </div>' +
      '      <div class="modal-body">' +
      '        <p id="metode-text" class="text-secondary-ab"></p>' + tombol +
      '      </div>' +
      '      <div class="modal-footer">' +
      '        <button type="button" class="btn btn-secondary" data-dismiss="modal">Batal</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>');
    const $m = $('#modal-metode');
    $m.on('click', '[data-metode]', function () {
      const resolve = metodeResolve;
      metodeResolve = null;
      $m.modal('hide');
      if (resolve) resolve(this.dataset.metode);
    });
    // Ditutup tanpa memilih metode
    $m.on('hidden.bs.modal', function () {
      const resolve = metodeResolve;
      metodeResolve = null;
      if (resolve) resolve(null);
    });
  }

  function askMetode(label) {
    ensureMetodeModal();
    document.getElementById('metode-text').textContent = label + ' ditandai Selesai. Pilih metode pembayaran:';
    return new Promise(function (resolve) {
      metodeResolve = resolve;
      $('#modal-metode').modal('show');
    });
  }

  /* =========================================================
   * Ubah status booking/pesanan dari dropdown di tabel.
   * Selesai pertama kali → tanya metode bayar, lalu tulis berurutan:
   * status → stok/kunjungan → transaksi. Aturannya di ABRules.selesaiPlan.
   * Langkah yang gagal (mis. penyimpanan browser penuh) menghentikan langkah
   * berikutnya dan disebut di toast (tidak ada rollback otomatis).
   * ======================================================= */
  function changeStatus(kind, rec, status, selectEl, render) {
    const label = (kind === 'booking' ? 'Booking ' : 'Pesanan ') + rec.id + ' (' + rec.nama + ')';
    function done(trx) {
      render();
      toast('info', 'Status diperbarui', esc(label) + ' sekarang <b>' + esc(status) + '</b>' +
        (trx ? ', transaksi ' + esc(trx.id) + ' tercatat' : '') + '.');
    }
    function fail(step, err) {
      render(); // dropdown dan tabel kembali ke data yang tersimpan
      toast('danger', 'Gagal menyimpan', 'Langkah "' + step + '" gagal: ' + esc(err.message));
    }
    function statusOnly() {
      return AB.update(kind, rec.id, { status: status }).then(function () { done(null); }, function (err) { fail('status', err); });
    }

    if (status !== 'Selesai' || rec.status === 'Selesai') return statusOnly();
    const plan = ABRules.selesaiPlan(kind, rec, {
      transaksi: AB.all('transaksi'), layanan: AB.all('layanan'), produk: AB.all('produk'), pelanggan: AB.all('pelanggan'),
    }, AB.today());
    if (plan.error) {
      selectEl.value = rec.status;
      toast('danger', 'Tidak bisa diselesaikan', esc(plan.error));
      return Promise.resolve();
    }
    if (plan.skip) return statusOnly(); // transaksinya sudah ada: tidak dicatat dua kali

    return askMetode(label).then(function (metode) {
      if (!metode) { selectEl.value = rec.status; return; }
      let step = 'status';
      let chain = AB.update(kind, rec.id, { status: status });
      plan.updates.forEach(function (u) {
        chain = chain.then(function () {
          step = u[0] === 'produk' ? 'stok' : 'kunjungan';
          return AB.update(u[0], u[1], u[2]);
        });
      });
      return chain.then(function () {
        step = 'transaksi';
        return AB.add('transaksi', Object.assign({}, plan.transaksi, { metode_bayar: metode }));
      }).then(done, function (err) { fail(step, err); });
    });
  }

  /* =========================================================
   * Validasi form (FR-25)
   * Aturan dibaca dari atribut input: required, type=number + min,
   * data-integer, data-pattern + data-msg, maxlength.
   * ======================================================= */
  function setError(el, msg) {
    el.classList.toggle('is-invalid', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    let fb = el.parentElement.querySelector('.invalid-feedback');
    if (!fb) {
      fb = document.createElement('div');
      fb.className = 'invalid-feedback';
      fb.id = el.id + '-error';
      el.insertAdjacentElement('afterend', fb);
      el.setAttribute('aria-describedby', fb.id);
    }
    fb.textContent = msg || '';
  }

  function validateField(el) {
    const v = el.value.trim();
    let msg = '';
    if (el.required && v === '') {
      msg = 'Wajib diisi.';
    } else if (v !== '' && el.type === 'number') {
      const n = Number(v);
      if (!Number.isFinite(n)) msg = 'Harus berupa angka.';
      else if (el.min !== '' && n < Number(el.min)) msg = Number(el.min) === 0 ? 'Tidak boleh negatif.' : 'Minimal ' + el.min + '.';
      else if ('integer' in el.dataset && !Number.isInteger(n)) msg = 'Harus bilangan bulat.';
    } else if (v !== '' && el.dataset.pattern && !new RegExp(el.dataset.pattern).test(v)) {
      msg = el.dataset.msg || 'Format tidak valid.';
    } else if (el.maxLength > 0 && v.length > el.maxLength) {
      msg = 'Maksimal ' + el.maxLength + ' karakter.';
    }
    setError(el, msg);
    return !msg;
  }

  function validateForm(form) {
    let firstBad = null;
    form.querySelectorAll('[name]').forEach(function (el) {
      if (!validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function clearErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(function (el) { setError(el, ''); });
  }

  // Baca isi form jadi objek; input number disimpan sebagai angka.
  // Password dibaca apa adanya (tanpa trim), karena login membandingkan persis.
  function readForm(form) {
    const out = {};
    form.querySelectorAll('[name]').forEach(function (el) {
      if (el.type === 'password') { out[el.name] = el.value; return; }
      const v = el.value.trim();
      out[el.name] = el.type === 'number' ? Number(v) : v;
    });
    return out;
  }

  // Input password tidak pernah diisi dari data tersimpan.
  function fillForm(form, rec) {
    form.querySelectorAll('[name]').forEach(function (el) {
      el.value = el.type === 'password' || rec[el.name] == null ? '' : rec[el.name];
    });
  }

  /* =========================================================
   * Tabel dengan pencarian langsung + filter (FR-28, FR-32, FR-33)
   * ======================================================= */
  function createTable(opts) {
    const tbody = document.querySelector(opts.tbody);
    const search = opts.search ? document.querySelector(opts.search) : null;
    const countEl = opts.count ? document.querySelector(opts.count) : null;
    const filters = (opts.filters || []).map(function (f) {
      return { el: document.querySelector(f.el), test: f.test };
    });

    function fieldText(item, f) {
      const v = typeof f === 'function' ? f(item) : item[f];
      return String(v == null ? '' : v).toLowerCase();
    }

    function render() {
      const q = search ? search.value.trim() : '';
      const ql = q.toLowerCase();
      const data = opts.data();
      const rows = data.filter(function (item) {
        const okSearch = !ql || opts.searchIn.some(function (f) { return fieldText(item, f).indexOf(ql) !== -1; });
        const okFilter = filters.every(function (f) { return !f.el.value || f.test(item, f.el.value); });
        return okSearch && okFilter;
      });

      tbody.innerHTML = rows.length
        ? rows.map(function (item, i) { return opts.row(item, q, i); }).join('')
        : '<tr class="ab-empty"><td colspan="' + opts.cols + '"><i class="fas fa-search mr-2"></i>Data tidak ditemukan</td></tr>';

      if (countEl) {
        countEl.innerHTML = 'Menampilkan <b>' + rows.length + '</b> dari <b>' + data.length + '</b> data';
      }
      if (opts.after) opts.after(rows);
      // Angka Menunggu di sidebar ikut diperbarui setiap tabel digambar ulang.
      if (window.ABAdmin && window.ABAdmin.refreshBadges) window.ABAdmin.refreshBadges();
    }

    if (search) search.addEventListener('input', render);
    filters.forEach(function (f) { f.el.addEventListener('change', render); });
    render();
    return { render: render };
  }

  /* =========================================================
   * CRUD generik (Layanan, Produk, Stylist, User, Booking, Pesanan, Pelanggan, Transaksi) — FR-23–FR-27
   * Hook opsional, rec = data yang diedit atau null saat tambah:
   *   prepareForm(form, rec), validate(data, rec) → { field: pesan },
   *   beforeSave(data, rec) → data, afterSave(saved, rec), deleteBlocked(rec) → alasan | '',
   *   displayName(rec) → teks (default rec.nama; dipakai di aria-label, konfirmasi, toast),
   *   data() → array (default AB.all(entity); untuk pengurutan), filters, after (diteruskan ke createTable),
   *   create(data) → Promise<rec> (default AB.add(entity, data)).
   * Mengembalikan { render }.
   * ======================================================= */
  function setupCrud(cfg) {
    const form = document.getElementById('crud-form');
    const $modal = $('#modal-form');
    const title = document.getElementById('modal-form-title');
    let editingId = null;

    function name(rec) {
      return cfg.displayName ? cfg.displayName(rec) : rec.nama;
    }

    // '' = boleh dihapus; selain itu alasan penolakan (hook opsional cfg.deleteBlocked).
    function deleteBlocked(rec) {
      return cfg.deleteBlocked ? cfg.deleteBlocked(rec) || '' : '';
    }

    const table = createTable({
      tbody: '#crud-tbody',
      search: '#crud-search',
      count: '#crud-count',
      cols: cfg.cols,
      data: cfg.data || function () { return AB.all(cfg.entity); },
      searchIn: cfg.searchIn,
      filters: cfg.filters,
      after: cfg.after,
      row: function (item, q, i) {
        const blocked = deleteBlocked(item);
        return '<tr data-id="' + esc(item.id) + '">' + cfg.cells(item, q, i) +
          '<td class="ab-actions text-right">' +
          '<button type="button" class="btn btn-warning btn-action" data-edit="' + esc(item.id) + '" title="Edit" aria-label="Edit ' + esc(name(item)) + '"><i class="fas fa-pen"></i></button>' +
          '<button type="button" class="btn btn-danger btn-action" data-delete="' + esc(item.id) + '" title="' + esc(blocked || 'Hapus') + '" aria-label="Hapus ' + esc(name(item)) + '"' + (blocked ? ' disabled' : '') + '><i class="fas fa-trash-alt"></i></button>' +
          '</td></tr>';
      },
    });

    // Pratinjau gambar/foto di dalam modal
    const imgInput = form.querySelector('[data-preview]');
    const preview = document.getElementById('img-preview');
    // Hanya muat path yang sudah lengkap (berakhiran ekstensi gambar atau data URL),
    // supaya ketikan setengah jadi tidak memicu request file yang tidak ada.
    const IMG_RE = /(\.(jpe?g|png|webp|gif|svg|avif)(\?.*)?$)|^data:image\//i;
    let previewTimer = null;
    function updatePreview() {
      if (!imgInput || !preview) return;
      const val = imgInput.value.trim();
      const ok = val && IMG_RE.test(val);
      preview.style.visibility = ok ? 'visible' : 'hidden';
      if (ok) preview.src = imgSrc(val);
    }
    if (imgInput) {
      imgInput.addEventListener('input', function () {
        clearTimeout(previewTimer);
        previewTimer = setTimeout(updatePreview, 350);
      });
    }
    if (preview) preview.addEventListener('error', function () { preview.style.visibility = 'hidden'; });

    // Penghitung karakter deskripsi
    const counter = form.querySelector('[data-counter-for]');
    const counted = counter ? form.querySelector('[name="' + counter.dataset.counterFor + '"]') : null;
    function updateCounter() {
      if (counter && counted) counter.textContent = counted.value.length + '/' + counted.maxLength + ' karakter';
    }
    if (counted) counted.addEventListener('input', updateCounter);

    // Hapus pesan error begitu field diperbaiki
    form.addEventListener('input', function (e) {
      if (e.target.classList.contains('is-invalid')) validateField(e.target);
    });
    form.addEventListener('change', function (e) {
      if (e.target.classList.contains('is-invalid')) validateField(e.target);
    });

    function openForm(rec) {
      form.reset();
      clearErrors(form);
      editingId = rec ? rec.id : null;
      if (rec) fillForm(form, rec);
      else if (cfg.defaults) fillForm(form, cfg.defaults);
      if (cfg.prepareForm) cfg.prepareForm(form, rec);
      title.textContent = (rec ? 'Edit ' : 'Tambah ') + cfg.label;
      document.getElementById('modal-form-id').textContent = rec ? rec.id : 'ID baru: ' + AB.nextId(cfg.entity);
      updatePreview();
      updateCounter();
      $modal.modal('show');
    }

    $modal.on('shown.bs.modal', function () {
      const first = form.querySelector('[name]');
      if (first) first.focus();
    });

    document.getElementById('btn-tambah').addEventListener('click', function () { openForm(null); });

    document.getElementById('crud-tbody').addEventListener('click', function (e) {
      const editBtn = e.target.closest('[data-edit]');
      const delBtn = e.target.closest('[data-delete]');
      if (editBtn) {
        const rec = AB.find(cfg.entity, editBtn.dataset.edit);
        if (rec) openForm(rec);
      } else if (delBtn) {
        const rec = AB.find(cfg.entity, delBtn.dataset.delete);
        if (!rec) return;
        const blocked = deleteBlocked(rec);
        if (blocked) {
          toast('info', 'Tidak bisa dihapus', esc(blocked));
          return;
        }
        askConfirm({
          title: 'Yakin hapus?',
          html: cfg.label + ' <b>' + esc(name(rec)) + '</b> (' + esc(rec.id) + ') akan dihapus permanen.' +
            (cfg.deleteNote ? '<br><small class="text-muted">' + cfg.deleteNote(rec) + '</small>' : ''),
          onConfirm: function () {
            AB.remove(cfg.entity, rec.id).then(function () {
              table.render();
              toast('danger', 'Data dihapus', cfg.label + ' "' + esc(name(rec)) + '" berhasil dihapus.');
            }, function (err) {
              toast('danger', 'Gagal menghapus', esc(err.message));
            });
          },
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;
      const rec = editingId ? AB.find(cfg.entity, editingId) : null;
      let data = readForm(form);

      // Validasi tambahan per entitas (mis. email unik di halaman User).
      if (cfg.validate) {
        const errs = cfg.validate(data, rec) || {};
        let firstBad = null;
        Object.keys(errs).forEach(function (name) {
          const el = form.elements[name];
          if (!el) return;
          setError(el, errs[name]);
          if (!firstBad) firstBad = el;
        });
        if (firstBad) { firstBad.focus(); return; }
      }
      if (cfg.beforeSave) data = cfg.beforeSave(data, rec);

      // Simpan; modal tetap terbuka kalau gagal, supaya isian tidak hilang.
      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      const wasEditing = !!editingId;
      const request = wasEditing ? AB.update(cfg.entity, editingId, data)
        : (cfg.create ? cfg.create(data) : AB.add(cfg.entity, data));
      request.then(function (saved) {
        if (wasEditing) toast('success', 'Perubahan disimpan', cfg.label + ' "' + esc(name(saved)) + '" berhasil diperbarui.');
        else toast('success', 'Data ditambahkan', cfg.label + ' "' + esc(name(saved)) + '" tersimpan dengan ID ' + esc(saved.id) + '.');
        $modal.modal('hide');
        table.render();
        if (cfg.afterSave) cfg.afterSave(saved, rec);
      }, function (err) {
        toast('danger', 'Gagal menyimpan', esc(err.message));
      }).then(function () {
        submitBtn.disabled = false;
      });
    });

    return { render: table.render };
  }

  /* =========================================================
   * Halaman: CRUD Layanan (B2)
   * ======================================================= */
  function pageLayanan() {
    setupCrud({
      entity: 'layanan',
      label: 'Layanan',
      cols: 7,
      defaults: { kategori: 'Barbershop', status: 'Aktif' },
      searchIn: ['id', 'nama', 'kategori', 'status'],
      cells: function (l, q, i) {
        return '<td>' + (i + 1) + '</td>' +
          '<td><div class="ab-cell-media">' + thumb(l.gambar, l.nama) +
          '<div><span class="ab-cell-strong">' + hl(l.nama, q) + '</span><span class="ab-cell-sub">' + hl(l.id, q) + '</span></div></div></td>' +
          '<td>' + kategoriBadge(l.kategori, q) + '</td>' +
          '<td>' + esc(AB.rupiah(l.harga)) + '</td>' +
          '<td>' + esc(l.durasi) + ' menit</td>' +
          '<td>' + badge(l.status) + '</td>';
      },
      deleteNote: function (l) {
        const n = AB.all('booking').filter(function (b) { return b.layanan_id === l.id; }).length;
        return n ? n + ' booking memakai layanan ini; namanya akan tampil sebagai "(layanan dihapus)".' : '';
      },
    });
  }

  /* =========================================================
   * Halaman: CRUD Produk (B3)
   * ======================================================= */
  function pageProduk() {
    setupCrud({
      entity: 'produk',
      label: 'Produk',
      cols: 7,
      defaults: { kategori: 'Styling', status: 'Aktif' },
      searchIn: ['id', 'nama', 'kategori', 'status'],
      cells: function (p, q, i) {
        const stokCls = p.stok <= 5 ? ' style="color:var(--ab-danger);font-weight:600"' : (p.stok < 15 ? ' style="color:var(--ab-warning);font-weight:600"' : '');
        return '<td>' + (i + 1) + '</td>' +
          '<td><div class="ab-cell-media">' + thumb(p.gambar, p.nama) +
          '<div><span class="ab-cell-strong">' + hl(p.nama, q) + '</span><span class="ab-cell-sub">' + hl(p.id, q) + '</span></div></div></td>' +
          '<td>' + kategoriBadge(p.kategori, q) + '</td>' +
          '<td>' + esc(AB.rupiah(p.harga)) + '</td>' +
          '<td' + stokCls + '>' + esc(p.stok) + ' pcs</td>' +
          '<td>' + badge(p.status) + '</td>';
      },
    });
  }

  /* =========================================================
   * Halaman: CRUD Stylist (B4)
   * ======================================================= */
  function pageStylist() {
    setupCrud({
      entity: 'stylist',
      label: 'Stylist',
      cols: 8,
      defaults: { spesialisasi: 'Barbershop', status: 'Aktif', hari_kerja: 'Senin–Jumat' },
      searchIn: ['id', 'nama', 'spesialisasi', 'no_hp', 'status'],
      cells: function (s, q, i) {
        return '<td>' + (i + 1) + '</td>' +
          '<td><div class="ab-cell-media">' + avatar(s.nama, s.foto, i) +
          '<div><span class="ab-cell-strong">' + hl(s.nama, q) + '</span><span class="ab-cell-sub">' + hl(s.id, q) + '</span></div></div></td>' +
          '<td>' + kategoriBadge(s.spesialisasi, q) + '</td>' +
          '<td>' + hl(s.no_hp, q) + '</td>' +
          '<td>' + esc(s.pengalaman) + ' tahun</td>' +
          '<td>' + esc(s.hari_kerja) + '</td>' +
          '<td>' + badge(s.status) + '</td>';
      },
      deleteNote: function (s) {
        const n = AB.all('booking').filter(function (b) { return b.stylist_id === s.id; }).length;
        return n ? n + ' booking memakai stylist ini; namanya akan tampil sebagai "(stylist dihapus)".' : '';
      },
    });
  }

  /* =========================================================
   * Halaman: CRUD User — akun login (role Admin / User)
   * Aturan form ada di assets/js/user-rules.js (ABUserRules).
   * ======================================================= */
  function pageUser() {
    const R = window.ABUserRules;
    // Dibaca ulang tiap kali, karena sesi berubah saat admin mengedit akunnya sendiri.
    function myEmail() {
      return (AB.auth.session() || {}).email || '';
    }

    setupCrud({
      entity: 'users',
      label: 'User',
      cols: 5,
      defaults: { role: 'pelanggan' },
      searchIn: ['id', 'nama', 'email', function (u) { return R.ROLE_LABEL[u.role] || u.role; }],
      cells: function (u, q, i) {
        return '<td>' + (i + 1) + '</td>' +
          '<td><div class="ab-cell-media">' + avatar(u.nama, '', i) +
          '<div><span class="ab-cell-strong">' + hl(u.nama, q) + '</span><span class="ab-cell-sub">' + hl(u.id, q) + '</span></div></div></td>' +
          '<td>' + hl(u.email, q) + '</td>' +
          '<td><span class="ab-badge badge-role-' + slug(u.role) + '">' + hl(R.ROLE_LABEL[u.role] || u.role, q) + '</span></td>';
      },
      deleteNote: function () { return 'Akun ini tidak bisa login lagi.'; },
      deleteBlocked: function (u) { return R.deleteBlocked(u, myEmail(), AB.all('users')); },
      prepareForm: function (form, rec) {
        const self = R.isSelf(rec, myEmail());
        form.elements.role.disabled = self;
        document.getElementById('role-note').hidden = !self;
        document.getElementById('password-help').textContent = rec
          ? 'Kosongkan jika tidak ingin mengganti password.'
          : 'Minimal 6 karakter.';
      },
      validate: function (data, rec) { return R.errors(data, rec, AB.all('users'), myEmail()); },
      beforeSave: function (data, rec) { return R.clean(data, rec); },
      afterSave: function (saved, rec) {
        if (!R.isSelf(rec, myEmail())) return;
        AB.auth.refresh({ email: saved.email, nama: saved.nama, role: saved.role });
        flashLater('success', 'Perubahan disimpan', 'Akun kamu berhasil diperbarui.');
        window.location.reload(); // supaya nama di navbar ikut berubah
      },
    });
  }

  /* =========================================================
   * Halaman: Data Booking (B5) — FR-29, FR-34, FR-35
   * ======================================================= */
  const STATUS_BOOKING = ['Menunggu', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'];

  function layananNama(id) {
    const l = AB.find('layanan', id);
    return l ? l.nama : '(layanan dihapus)';
  }
  function stylistNama(id) {
    const s = AB.find('stylist', id);
    return s ? s.nama : '(stylist dihapus)';
  }
  // Terbaru dulu = nomor id terbesar (id dibuat berurutan), supaya booking baru dari situs
  // selalu di atas walaupun jam di data contoh (seed) lebih siang dari jam sekarang.
  function byNewest(a, b) {
    return window.ABRules.terbaru(a, b);
  }

  // Filter status dari URL, mis. booking.html?status=Menunggu (tautan dari dashboard).
  function presetFilter(sel) {
    const el = document.querySelector(sel);
    const v = new URLSearchParams(window.location.search).get('status');
    if (el && v && Array.prototype.some.call(el.options, function (o) { return o.value === v; })) el.value = v;
  }

  function option(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (selected ? ' selected' : '') + '>' + esc(label) + '</option>';
  }

  // Baca ulang satu tabel dari localStorage tiap 15 detik, supaya booking/pesanan baru
  // dari tab situs di browser yang sama muncul tanpa reload. Putaran dilewati saat modal terbuka atau dropdown status sedang dipakai,
  // supaya isian dan pilihan admin tidak tertimpa. Gagal ambil diabaikan (dicoba lagi berikutnya).
  // Event `storage` membuat perubahan dari tab lain langsung tampil, polling sebagai cadangan.
  const POLL_MS = 15000;
  function startPolling(name, render) {
    function tick() {
      if (document.querySelector('.modal.show')) return;
      const tbody = document.getElementById('crud-tbody');
      if (tbody && tbody.contains(document.activeElement)) return;
      AB.reload(name).then(render, function () {});
    }
    window.addEventListener('storage', function (e) { if (!e.key || e.key === AB.KEYS[name]) tick(); });
    return setInterval(tick, POLL_MS);
  }

  function pageBooking() {
    const R = window.ABRules;
    const layananSel = document.getElementById('f-layanan_id');
    const stylistSel = document.getElementById('f-stylist_id');
    let editing = null; // booking yang sedang diedit (null saat tambah)

    // Stylist mengikuti kategori layanan yang dipilih. Stylist lama tetap ada saat edit,
    // walaupun sudah Nonaktif atau beda kategori, supaya data lama tidak berubah diam-diam.
    function fillStylist(selected) {
      const l = AB.find('layanan', layananSel.value);
      const list = l ? AB.activeStylist(l.kategori) : [];
      const own = editing && AB.find('stylist', editing.stylist_id);
      if (own && !list.some(function (x) { return x.id === own.id; })) list.push(own);
      stylistSel.innerHTML = '<option value="">' + (l ? 'Pilih stylist' : 'Pilih layanan dulu') + '</option>' +
        list.map(function (x) { return option(x.id, x.nama + (x.status === 'Aktif' ? '' : ' (nonaktif)'), x.id === selected); }).join('');
    }

    layananSel.addEventListener('change', function () { fillStylist(stylistSel.value); });
    presetFilter('#filter-status');

    const crud = setupCrud({
      entity: 'booking',
      label: 'Booking',
      cols: 8,
      data: function () { return AB.all('booking').slice().sort(byNewest); },
      defaults: { tanggal: AB.today() },
      searchIn: ['id', 'nama', function (b) { return layananNama(b.layanan_id); }, function (b) { return stylistNama(b.stylist_id); }],
      filters: [{ el: '#filter-status', test: function (b, v) { return b.status === v; } }],
      cells: function (b, q) {
        const options = STATUS_BOOKING.map(function (s) {
          return '<option' + (s === b.status ? ' selected' : '') + '>' + s + '</option>';
        }).join('');
        return '<td class="ab-cell-strong">' + hl(b.id, q) + '</td>' +
          '<td><span class="ab-cell-strong">' + hl(b.nama, q) + '</span><span class="ab-cell-sub">' + esc(b.no_hp) + '</span></td>' +
          '<td>' + hl(layananNama(b.layanan_id), q) + '</td>' +
          '<td>' + hl(stylistNama(b.stylist_id), q) + '</td>' +
          '<td>' + esc(tanggalPendek(b.tanggal)) + '</td>' +
          '<td>' + esc(b.jam) + '</td>' +
          '<td><label class="sr-only" for="st-' + esc(b.id) + '">Status ' + esc(b.id) + '</label>' +
          '<select id="st-' + esc(b.id) + '" class="form-control ab-status-select badge-' + slug(b.status) + '" data-booking="' + esc(b.id) + '">' + options + '</select></td>';
      },
      deleteNote: function () { return 'Transaksi booking ini (jika ada) tetap tercatat.'; },
      // Layanan Aktif, ditambah layanan milik booking yang diedit kalau sudah Nonaktif.
      prepareForm: function (form, rec) {
        editing = rec;
        const list = AB.activeLayanan().slice();
        const own = rec && AB.find('layanan', rec.layanan_id);
        if (own && !list.some(function (l) { return l.id === own.id; })) list.push(own);
        layananSel.innerHTML = '<option value="">Pilih layanan</option>' +
          list.map(function (l) { return option(l.id, l.nama + (l.status === 'Aktif' ? '' : ' (nonaktif)'), rec && l.id === rec.layanan_id); }).join('');
        fillStylist(rec ? rec.stylist_id : '');
      },
      // Jam operasional + stylist tidak boleh dibooking dua kali di jam yang bertabrakan.
      validate: function (data, rec) { return R.bookingAdminErrors(data, AB.all('booking'), AB.all('layanan'), rec); },
      beforeSave: function (data, rec) {
        data.no_hp = R.digits(data.no_hp);
        if (!rec) {
          data.status = 'Menunggu';
          data.dibuat_pada = new Date().toISOString();
        }
        return data;
      },
      // Booking walk-in: No. HP baru otomatis jadi pelanggan, sama seperti booking dari situs.
      create: function (data) { return AB.createBooking(data); },
    });

    // Ubah status langsung dari tabel (FR-35). Selesai → kunjungan +1 dan transaksi layanan.
    document.getElementById('crud-tbody').addEventListener('change', function (e) {
      const sel = e.target.closest('[data-booking]');
      if (!sel) return;
      const before = AB.find('booking', sel.dataset.booking);
      if (before) changeStatus('booking', before, sel.value, sel, crud.render);
    });

    startPolling('booking', crud.render);
  }

  /* =========================================================
   * Halaman: Data Pesanan — pesanan produk dari situs
   * ======================================================= */
  const STATUS_PESANAN = ['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan'];

  function pagePesanan() {
    const R = window.ABRules;
    const produkSel = document.getElementById('f-produk_id');
    const jumlahInput = document.getElementById('f-jumlah');
    const totalEl = document.getElementById('pesanan-total');
    let editing = null; // pesanan yang sedang diedit (null saat tambah)

    function hitung() {
      const p = AB.find('produk', produkSel.value);
      const n = Number(jumlahInput.value);
      totalEl.textContent = AB.rupiah(p && Number.isInteger(n) && n > 0 ? R.pesananFields(p, n, editing).total : 0);
    }
    produkSel.addEventListener('change', hitung);
    jumlahInput.addEventListener('input', hitung);

    presetFilter('#filter-status');
    const crud = setupCrud({
      entity: 'pesanan',
      label: 'Pesanan',
      cols: 7,
      data: function () { return AB.all('pesanan').slice().sort(byNewest); },
      defaults: { jumlah: 1 },
      searchIn: ['id', 'nama', 'nama_produk'],
      filters: [{ el: '#filter-status', test: function (p, v) { return p.status === v; } }],
      cells: function (p, q) {
        const options = STATUS_PESANAN.map(function (s) {
          return '<option' + (s === p.status ? ' selected' : '') + '>' + s + '</option>';
        }).join('');
        return '<td class="ab-cell-strong">' + hl(p.id, q) + '</td>' +
          '<td><span class="ab-cell-strong">' + hl(p.nama, q) + '</span><span class="ab-cell-sub">' + esc(p.no_hp) + '</span></td>' +
          '<td><span class="ab-cell-strong">' + hl(p.nama_produk, q) + '</span><span class="ab-cell-sub">' + esc(p.jumlah) + ' × ' + esc(AB.rupiah(p.harga_satuan)) + '</span></td>' +
          '<td class="ab-cell-strong">' + esc(AB.rupiah(p.total)) + '</td>' +
          '<td>' + esc(tanggalWaktu(p.dibuat_pada)) + '</td>' +
          '<td><label class="sr-only" for="ps-' + esc(p.id) + '">Status ' + esc(p.id) + '</label>' +
          '<select id="ps-' + esc(p.id) + '" class="form-control ab-status-select badge-' + slug(p.status) + '" data-pesanan="' + esc(p.id) + '">' + options + '</select></td>';
      },
      deleteNote: function () { return 'Transaksi pesanan ini (jika ada) tetap tercatat dan stok tidak dikembalikan.'; },
      // Produk Aktif, ditambah produk milik pesanan yang diedit kalau sudah Nonaktif.
      prepareForm: function (form, rec) {
        editing = rec;
        const list = AB.all('produk').filter(function (p) { return p.status === 'Aktif'; });
        const own = rec && AB.find('produk', rec.produk_id);
        if (own && !list.some(function (p) { return p.id === own.id; })) list.push(own);
        produkSel.innerHTML = '<option value="">Pilih produk</option>' + list.map(function (p) {
          return option(p.id, p.nama + ' · ' + AB.rupiah(p.harga) + ' · stok ' + p.stok + (p.status === 'Aktif' ? '' : ' (nonaktif)'), rec && p.id === rec.produk_id);
        }).join('');
        hitung();
      },
      validate: function (data, rec) { return R.pesananErrors(data.jumlah, AB.find('produk', data.produk_id), rec); },
      beforeSave: function (data, rec) {
        data.no_hp = R.digits(data.no_hp);
        Object.assign(data, R.pesananFields(AB.find('produk', data.produk_id), data.jumlah, rec));
        if (!rec) {
          data.status = 'Menunggu';
          data.dibuat_pada = new Date().toISOString();
        }
        return data;
      },
    });

    // Ubah status langsung dari tabel. Selesai → stok berkurang dan transaksi produk.
    document.getElementById('crud-tbody').addEventListener('change', function (e) {
      const sel = e.target.closest('[data-pesanan]');
      if (!sel) return;
      const before = AB.find('pesanan', sel.dataset.pesanan);
      if (before) changeStatus('pesanan', before, sel.value, sel, crud.render);
    });

    startPolling('pesanan', crud.render);
  }

  /* =========================================================
   * Halaman: Data Pelanggan (B6) — FR-30
   * ======================================================= */
  const JK = { L: 'Laki-laki', P: 'Perempuan' };

  function pagePelanggan() {
    const R = window.ABRules;
    setupCrud({
      entity: 'pelanggan',
      label: 'Pelanggan',
      cols: 8,
      data: function () {
        return AB.all('pelanggan').slice().sort(function (a, b) {
          return String(b.terdaftar_pada).localeCompare(String(a.terdaftar_pada)) || String(b.id).localeCompare(String(a.id));
        });
      },
      defaults: { total_kunjungan: 0, terdaftar_pada: AB.today() },
      searchIn: ['nama', 'email', 'no_hp'],
      filters: [{ el: '#filter-jk', test: function (p, v) { return p.jenis_kelamin === v; } }],
      cells: function (p, q, i) {
        return '<td>' + (i + 1) + '</td>' +
          '<td><div class="ab-cell-media">' + avatar(p.nama, '', i) +
          '<div><span class="ab-cell-strong">' + hl(p.nama, q) + '</span><span class="ab-cell-sub">' + esc(p.id) + '</span></div></div></td>' +
          '<td>' + (p.email ? hl(p.email, q) : '<span class="text-muted">-</span>') + '</td>' +
          '<td>' + hl(p.no_hp, q) + '</td>' +
          '<td>' + esc(JK[p.jenis_kelamin] || '-') + '</td>' +
          '<td>' + esc(p.total_kunjungan) + 'x</td>' +
          '<td>' + esc(tanggalPendek(p.terdaftar_pada)) + '</td>';
      },
      deleteNote: function () { return 'Akun login dan booking pelanggan ini tidak ikut terhapus.'; },
      validate: function (data, rec) { return R.pelangganErrors(data, rec, AB.all('pelanggan')); },
      beforeSave: function (data) {
        data.no_hp = R.digits(data.no_hp);
        return data;
      },
    });
  }

  /* =========================================================
   * Halaman: Data Transaksi (B7) — FR-31
   * ======================================================= */
  const METODE_ICON = { Tunai: 'fas fa-money-bill-wave', QRIS: 'fas fa-qrcode', Debit: 'fas fa-credit-card' };

  function pageTransaksi() {
    setupCrud({
      entity: 'transaksi',
      label: 'Transaksi',
      cols: 8,
      displayName: function (t) { return t.nama_pelanggan; },
      data: function () {
        return AB.all('transaksi').slice().sort(function (a, b) {
          return String(b.tanggal).localeCompare(String(a.tanggal)) || String(b.id).localeCompare(String(a.id));
        });
      },
      defaults: { tanggal: AB.today(), metode_bayar: 'Tunai', status: 'Lunas' },
      searchIn: ['id', 'nama_pelanggan'],
      filters: [{ el: '#filter-metode', test: function (t, v) { return t.metode_bayar === v; } }],
      cells: function (t, q) {
        const jenis = t.pesanan_id ? 'Produk · ' + esc(t.pesanan_id)
          : t.booking_id ? 'Layanan · ' + esc(t.booking_id) : 'Produk';
        return '<td class="ab-cell-strong">' + hl(t.id, q) + '</td>' +
          '<td>' + esc(tanggalPendek(t.tanggal)) + '</td>' +
          '<td>' + hl(t.nama_pelanggan, q) + '</td>' +
          '<td><span class="ab-cell-strong">' + esc(t.item) + '</span><span class="ab-cell-sub">' + jenis + '</span></td>' +
          '<td><i class="' + (METODE_ICON[t.metode_bayar] || 'fas fa-wallet') + ' mr-2 text-muted"></i>' + esc(t.metode_bayar) + '</td>' +
          '<td>' + badge(t.status) + '</td>' +
          '<td class="text-right ab-cell-strong">' + esc(AB.rupiah(t.total)) + '</td>';
      },
      // Transaksi dari form ini adalah penjualan langsung (tanpa booking/pesanan).
      beforeSave: function (data, rec) {
        if (!rec) {
          data.booking_id = '';
          data.pesanan_id = '';
        }
        return data;
      },
      // Total nominal baris yang sedang tampil
      after: function (rows) {
        const sum = rows.reduce(function (s, t) { return s + (Number(t.total) || 0); }, 0);
        document.getElementById('total-label').textContent = 'Total nominal (' + rows.length + ' transaksi tampil)';
        document.getElementById('total-value').textContent = AB.rupiah(sum);
      },
    });
  }

  /* =========================================================
   * Halaman: Dashboard (B1) — FR-22
   * ======================================================= */
  function pageDashboard() {
    const today = AB.today();
    const bulanIni = today.slice(0, 7);
    const booking = AB.all('booking');
    const transaksi = AB.all('transaksi');

    // 4 kotak statistik
    const pendapatanBulan = transaksi
      .filter(function (t) { return t.status === 'Lunas' && String(t.tanggal).slice(0, 7) === bulanIni; })
      .reduce(function (s, t) { return s + (Number(t.total) || 0); }, 0);
    document.getElementById('stat-booking').textContent = ABRules.bookingMasuk(booking, new Date()).length;
    document.getElementById('stat-pendapatan').textContent = AB.rupiah(pendapatanBulan);
    document.getElementById('stat-pelanggan').textContent = AB.all('pelanggan').length;
    document.getElementById('stat-layanan').textContent = AB.activeLayanan().length;
    document.getElementById('stat-bulan').textContent = AB.formatTanggal(today, { month: 'long', year: 'numeric' });

    // Tabel 5 booking terbaru
    const latest = booking.slice().sort(byNewest).slice(0, 5);
    document.getElementById('latest-tbody').innerHTML = latest.length ? latest.map(function (b) {
      return '<tr>' +
        '<td class="ab-cell-strong">' + esc(b.id) + '</td>' +
        '<td>' + esc(b.nama) + '</td>' +
        '<td>' + esc(layananNama(b.layanan_id)) + '</td>' +
        '<td>' + esc(tanggalPendek(b.tanggal)) + '<span class="ab-cell-sub">' + esc(b.jam) + '</span></td>' +
        '<td>' + badge(b.status) + '</td>' +
        '</tr>';
    }).join('') : '<tr class="ab-empty"><td colspan="5">Belum ada booking</td></tr>';

    // Jadwal hari ini (kolom kanan)
    const jadwal = booking.filter(function (b) { return b.tanggal === today && b.status !== 'Dibatalkan'; })
      .sort(function (a, b) { return a.jam.localeCompare(b.jam); });
    document.getElementById('jadwal-count').textContent = jadwal.length + ' booking';
    document.getElementById('jadwal-list').innerHTML = jadwal.length ? jadwal.map(function (b) {
      return '<li>' +
        '<span class="ab-schedule__time">' + esc(b.jam) + '</span>' +
        '<span class="ab-schedule__body"><span class="ab-schedule__name">' + esc(b.nama) + '</span>' +
        '<span class="ab-cell-sub">' + esc(layananNama(b.layanan_id)) + ' · ' + esc(stylistNama(b.stylist_id)) + '</span></span>' +
        badge(b.status) +
        '</li>';
    }).join('') : '<li class="ab-schedule__empty d-block">Tidak ada jadwal hari ini.</li>';

    renderPerluKonfirmasi();
    renderChart(transaksi);
  }

  // Kartu "Perlu Dikonfirmasi": booking dan pesanan berstatus Menunggu dari situs.
  function renderPerluKonfirmasi() {
    const list = document.getElementById('konfirmasi-list');
    if (!list) return;
    const booking = AB.all('booking').filter(function (b) { return b.status === 'Menunggu'; });
    const pesanan = AB.all('pesanan').filter(function (p) { return p.status === 'Menunggu'; });
    document.getElementById('konfirmasi-count').textContent = (booking.length + pesanan.length) + ' menunggu';
    document.getElementById('konfirmasi-booking').textContent = booking.length;
    document.getElementById('konfirmasi-pesanan').textContent = pesanan.length;
    const items = booking.map(function (b) {
      return { id: b.id, nama: b.nama, sub: layananNama(b.layanan_id) + ' · ' + tanggalPendek(b.tanggal) + ' ' + b.jam, href: 'booking.html?status=Menunggu', icon: 'fas fa-calendar-check' };
    }).concat(pesanan.map(function (p) {
      return { id: p.id, nama: p.nama, sub: p.nama_produk + ' ×' + p.jumlah + ' · ' + AB.rupiah(p.total), href: 'pesanan.html?status=Menunggu', icon: 'fas fa-shopping-bag' };
    })).sort(byNewest).slice(0, 6);
    list.innerHTML = items.length ? items.map(function (it) {
      return '<li>' +
        '<span class="ab-schedule__time"><i class="' + it.icon + '" aria-hidden="true"></i></span>' +
        '<span class="ab-schedule__body"><span class="ab-schedule__name" title="' + esc(it.nama) + '">' + esc(it.nama) + '</span>' +
        '<span class="ab-cell-sub" title="' + esc(it.id + ' · ' + it.sub) + '">' + esc(it.id) + ' · ' + esc(it.sub) + '</span></span>' +
        '<a href="' + it.href + '" class="btn btn-sm btn-secondary" aria-label="Proses ' + esc(it.id) + '">Proses</a>' +
        '</li>';
    }).join('') : '<li class="ab-schedule__empty d-block">Semua booking dan pesanan sudah diproses.</li>';
  }

  // Grafik pendapatan 7 hari terakhir: Layanan (ungu) vs Produk (emas).
  // Transaksi dengan booking_id = layanan, tanpa booking_id = pembelian produk langsung.
  function renderChart(transaksi) {
    const canvas = document.getElementById('chart-pendapatan');
    if (!canvas || typeof Chart === 'undefined') return;

    const days = [];
    for (let i = 6; i >= 0; i--) days.push(AB.today(-i));
    const sumBy = function (isLayanan) {
      return days.map(function (d) {
        return transaksi
          .filter(function (t) { return t.status === 'Lunas' && t.tanggal === d && (!!t.booking_id === isLayanan); })
          .reduce(function (s, t) { return s + (Number(t.total) || 0); }, 0);
      });
    };
    const layanan = sumBy(true);
    const produk = sumBy(false);
    const total = layanan.concat(produk).reduce(function (a, b) { return a + b; }, 0);
    document.getElementById('chart-total').textContent = AB.rupiah(total);

    const ctx = canvas.getContext('2d');
    const h = canvas.parentNode.clientHeight || 280;
    function fade(rgb) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(' + rgb + ',0.22)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      return g;
    }

    // Efek glow pada garis (DESIGN.md › Line Chart Dashboard)
    const glow = {
      beforeDatasetDraw: function (chart, args) {
        const c = chart.ctx;
        c.save();
        c.shadowColor = chart.data.datasets[args.index].borderColor;
        c.shadowBlur = 16;
        c.shadowOffsetY = 6;
      },
      afterDatasetDraw: function (chart) { chart.ctx.restore(); },
    };

    const font = "'Poppins', sans-serif";
    // eslint-disable-next-line no-new
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: days.map(function (d) { return AB.formatTanggal(d, { weekday: 'short', day: 'numeric' }); }),
        datasets: [
          {
            label: 'Layanan', data: layanan, borderColor: '#A98BF5', backgroundColor: fade('169,139,245'),
            borderWidth: 3, lineTension: 0.4, pointRadius: 0, pointHoverRadius: 6,
            pointBackgroundColor: '#A98BF5', pointHoverBorderColor: '#161813', pointHoverBorderWidth: 3, fill: true,
          },
          {
            label: 'Produk', data: produk, borderColor: '#E9C27A', backgroundColor: fade('233,194,122'),
            borderWidth: 3, lineTension: 0.4, pointRadius: 0, pointHoverRadius: 6,
            pointBackgroundColor: '#E9C27A', pointHoverBorderColor: '#161813', pointHoverBorderWidth: 3, fill: true,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        responsive: true,
        legend: { display: false },
        layout: { padding: { top: 8, right: 8 } },
        hover: { mode: 'index', intersect: false },
        scales: {
          xAxes: [{
            gridLines: { display: false, drawBorder: false },
            ticks: { fontColor: '#8A9083', fontFamily: font, fontSize: 12, padding: 8 },
          }],
          yAxes: [{
            gridLines: { color: '#30352B', zeroLineColor: '#30352B', borderDash: [4, 4], zeroLineBorderDash: [4, 4], drawBorder: false },
            ticks: {
              fontColor: '#8A9083', fontFamily: font, fontSize: 12, beginAtZero: true, maxTicksLimit: 5, padding: 10,
              callback: function (v) { return v >= 1000 ? 'Rp ' + (v / 1000) + 'rb' : 'Rp ' + v; },
            },
          }],
        },
        tooltips: {
          mode: 'index', intersect: false,
          backgroundColor: '#1E211B', borderColor: '#454B3F', borderWidth: 1,
          cornerRadius: 16, xPadding: 14, yPadding: 12, caretSize: 0,
          titleFontFamily: font, bodyFontFamily: font, titleFontColor: '#F4F5F0', bodyFontColor: '#A9AEA1',
          titleMarginBottom: 8, bodySpacing: 6, usePointStyle: true,
          callbacks: {
            label: function (item, data) { return ' ' + data.datasets[item.datasetIndex].label + ': ' + AB.rupiah(item.yLabel); },
          },
        },
      },
      plugins: [glow],
    });
  }

  /* =========================================================
   * Jalankan sesuai halaman
   * ======================================================= */
  const PAGES = {
    dashboard: pageDashboard,
    layanan: pageLayanan,
    produk: pageProduk,
    stylist: pageStylist,
    user: pageUser,
    booking: pageBooking,
    pesanan: pagePesanan,
    pelanggan: pagePelanggan,
    transaksi: pageTransaksi,
  };

  // Jalan setelah data dimuat dan role admin dicek (AB.adminGate di <head>).
  $(function () {
    AB.adminGate.then(function (s) {
      if (!s) return;
      if (PAGES[page]) PAGES[page]();
      showFlash();
      // Dashboard: gambar ulang saat booking/pesanan berubah di tab lain (mis. pelanggan booking).
      if (page === 'dashboard') {
        const keys = ['booking', 'pesanan', 'transaksi', 'pelanggan', 'layanan'].map(function (t) { return AB.KEYS[t]; });
        window.addEventListener('storage', function (e) { if (!e.key || keys.indexOf(e.key) !== -1) PAGES.dashboard(); });
      }
    });
  });
})(jQuery);
