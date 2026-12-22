# Asgar Barber

Prototype situs salon dan barbershop: pelanggan bisa booking jadwal dan memesan produk, admin mengelola semuanya dari satu panel. Dibuat untuk UAS UI/UX Kelompok 7.

**Demo:** https://asgar-barber.vercel.app

Situs ini berjalan sepenuhnya di browser, tanpa backend dan database. Semua data disimpan di `localStorage`.

## Fitur

### Situs pelanggan

- Daftar harga, katalog layanan dan produk dengan filter kategori, serta galeri hasil karya.
- Booking jadwal: pilih layanan, stylist, tanggal, dan jam. Jadwal stylist yang bentrok ditolak, lengkap dengan saran jam kosong terdekat.
- Pesan produk untuk diambil dan dibayar di outlet.
- Halaman **Booking Saya** untuk memantau status booking dan pesanan, atau membatalkannya selama masih Menunggu.
- Daftar dan masuk akun. Booking dan pemesanan produk hanya untuk akun User.

### Panel admin

- Dashboard: statistik, grafik pendapatan 7 hari, jadwal hari ini, serta booking dan pesanan yang perlu dikonfirmasi.
- Tambah, ubah, dan hapus data layanan, produk, stylist, booking, pesanan, pelanggan, transaksi, dan user.
- Pencarian langsung di semua tabel, dengan filter di tabel booking, pesanan, pelanggan, dan transaksi.
- Saat booking atau pesanan ditandai Selesai, transaksi tercatat otomatis. Kunjungan pelanggan bertambah untuk booking, dan stok berkurang untuk pesanan.

## Menjalankan di komputer sendiri

Tidak ada dependensi yang perlu di-install dan tidak ada proses build. Koneksi internet tetap dibutuhkan karena library dimuat dari CDN.

```bash
git clone https://github.com/vamparchetype/Asgar-Barber.git
cd Asgar-Barber
```

Lalu jalankan dengan salah satu cara berikut:

- **Laragon atau XAMPP:** letakkan folder ini di `www` atau `htdocs`, lalu buka `http://localhost/Asgar-Barber/`.
- **Python:** jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000`.
- **VS Code:** buka `index.html` dengan ekstensi Live Server.

## Akun demo

| Role  | Email                  | Password   |
| ----- | ---------------------- | ---------- |
| Admin | `admin@asgarbarber.id` | `admin123` |
| User  | `user@asgarbarber.id`  | `user123`  |

Masuk lewat `login.html`. Akun Admin langsung diarahkan ke panel admin.

### Mencoba alur booking

1. Masuk sebagai User, lalu buat booking di `booking.html`.
2. Keluar, lalu masuk sebagai Admin di browser yang sama.
3. Buka menu **Booking** dan ubah statusnya menjadi Dikonfirmasi, lalu Selesai. Pilih metode bayar saat diminta.
4. Buka menu **Transaksi** untuk melihat transaksi yang baru tercatat.

Status booking: Menunggu, Dikonfirmasi, Selesai, atau Dibatalkan. Untuk pesanan produk, Dikonfirmasi diganti Diproses.

## Teknologi

| Bagian          | Teknologi                                                   |
| --------------- | ----------------------------------------------------------- |
| Situs pelanggan | HTML, JavaScript, Tailwind CSS (Play CDN), Font Awesome 6   |
| Panel admin     | AdminLTE 3.2, Bootstrap 4.6, jQuery 3.6, Chart.js 2.9       |
| Font            | Poppins (Google Fonts)                                      |
| Penyimpanan     | `localStorage` dan `sessionStorage`                         |

## Struktur folder

```text
Asgar-Barber/
├── index.html            Beranda: harga, stylist, testimoni, lokasi
├── layanan.html          Katalog layanan dan produk
├── galeri.html           Galeri hasil karya
├── booking.html          Form booking
├── booking-saya.html     Status booking dan pesanan
├── login.html
├── register.html
├── assets/
│   ├── css/style.css
│   ├── img/
│   ├── video/
│   └── js/
│       ├── data.js       Data awal dan akses localStorage
│       ├── auth.js       Login, sesi, dan cek role
│       ├── rules.js      Aturan bisnis: jadwal, pesanan, transaksi
│       ├── user-rules.js Aturan form akun
│       ├── main.js       Interaksi situs pelanggan
│       └── tw-config.js  Warna dan tipografi Tailwind
└── admin/
    ├── *.html            Satu halaman per menu
    ├── css/admin.css
    └── js/
        ├── layout.js     Navbar, sidebar, dan footer
        └── admin.js      Dashboard, tabel, dan form
```

## Data dan reset

Data awal diisi otomatis saat situs pertama kali dibuka, dengan tanggal yang mengikuti hari itu. Setiap tabel disimpan dengan awalan `ab_`, misalnya `ab_booking` dan `ab_produk`.

Untuk kembali ke data awal, jalankan perintah ini di Console browser pada halaman situs. Semua perubahan yang tersimpan di browser itu akan hilang, dan kamu perlu masuk lagi.

```js
Object.keys(localStorage).filter((k) => k.startsWith('ab_')).forEach((k) => localStorage.removeItem(k));
sessionStorage.clear();
location.reload();
```

## Batasan

Proyek ini adalah prototype untuk belajar, bukan untuk dipakai di produksi.

- Data hanya ada di satu browser. Booking dari satu perangkat tidak terlihat oleh admin di perangkat lain.
- Password disimpan sebagai teks biasa dan pengecekan role hanya terjadi di browser. Jangan daftar dengan password asli.
- Siapa pun bisa memilih role Admin saat mendaftar, supaya panel admin mudah dicoba.
- Tidak ada pembayaran online. Metode bayar hanya dicatat oleh admin.
