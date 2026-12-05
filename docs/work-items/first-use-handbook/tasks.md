# Tasks: Penggunaan Dari Nol

## Sebelum Mulai

- [x] Aturan, panduan dan tooling existing diperiksa.
- [x] Scope reset dikonfirmasi user secara eksplisit.
- [x] Branch POS-v.1.1 serta file user/LSP dipertahankan.

## Increment 1: Buku Operasional Utuh

- [x] Cocokkan alur nyata dan susun naskah berurutan beserta contoh tersambung.
  - Acceptance: pemula dapat mulai tanpa master/transaksi demo; ada prasyarat,
    langkah, hasil, pemeriksaan dan perpindahan antar-module.
  - Verification: review source/panduan lokal dan aritmetika contoh exact.
- [x] Hasilkan PDF dan periksa tampilannya.
  - Acceptance: Bahasa Indonesia, daftar isi, nomor halaman, tabel terbaca,
    tidak ada teks terpotong atau petunjuk fitur yang belum tersedia.
  - Verification: validasi naskah/link, ekstraksi teks serta render PDF.

## Increment 2: Reset Terbatas Sekali

- [x] Backup dan restore disposable terverifikasi sebelum penghapusan.
  - Acceptance: sumber tidak berubah selama verifikasi, backup tersedia.
  - Verification: fingerprint sumber/restore, digest file, daftar tabel.
- [x] Reset data yang disetujui dan verifikasi akses tetap.
  - Acceptance: data bisnis/pengaturan/non-super kosong; schema, role dan
    permission utuh; akun/password super-system identik; tanpa seed baru.
  - Verification: pemeriksaan transaksional sebelum commit dan baca ulang.
- [x] Selesaikan handoff serta commit/push tanpa file sensitif.
  - Acceptance: lokasi PDF/backup dan status nyata dicatat; maintenance dilepas.
  - Verification: login tersedia, diff/status git, bukti private.

## Hasil

- Buku baru: `docs/user-guide/MULAI-DARI-NOL.md`, 24 bab, dan
  `output/pdf/user-guide/mulai-dari-nol.pdf`, 16 halaman A4, edisi 6 Desember 2026.
- Parser Markdown existing dan Playwright/Chrome existing; tidak memasang
  dependency. `php scripts/docs/prepare-user-guide.php --first-use` dan
  `node scripts/docs/build-user-guide.mjs` PASS, overflow 0, anchor valid.
- Renderer Windows.Data.Pdf existing: seluruh 16 halaman dirender/nonblank.
  Dua contact sheet seluruh halaman serta halaman daftar isi dan tabel akhir
  ditinjau visual; tidak ada tabel/teks terpotong. Ekstraksi teks memakai
  `C:/Program Files/Git/mingw64/bin/pdftotext.exe -layout` PASS.
- `php scripts/docs/check-first-use.php` PASS: 24 bab, teks penting pada PDF,
  16 halaman/digest dan hitungan exact uang/stok. `prepare --first-use --check`
  PASS: 39 link lokal, tidak ada PDF pending. Tidak membangun ulang delapan PDF
  lama atau frontend aplikasi karena tidak ada perubahan runtime.
- Prepare reset PASS: backup baru
  `backups/pos-20261206-014909-9954f111.sql`, restore disposable identik,
  rehearsal rollback dan reset MySQL disposable PASS; sumber belum dihapus
  pada tahap prepare. Tabel operasional/settings memakai InnoDB, tanpa trigger.
- Eksekusi reset PASS, DELETE transaksional (bukan TRUNCATE/migrate:fresh).
  Setelah reset: users 1 (super-system), roles 8, permissions 62,
  role_has_permissions 62, migrations 50; tabel master, transaksi, stok/FIFO,
  pembayaran, saldo uang, shift, retur, media, hardware dan activity_log nol.
  Fingerprint seluruh baris akun termasuk credential, katalog/grant dan
  history migration identik sebelum/sesudah. Tidak mengeluarkan nilai credential.
- Tool maintenance sekali berada di
  storage private/ignored, bukan route, command artisan umum atau fitur reset.
  Blueprint default OperationalSettings wajib dibuat seperti migration fresh:
  satu baris A4, 10 baris, backup OFF, waktu bawaan 21:00, version 0.
- Baca ulang `--verify` PASS. Laporan private:
  `storage/app/private/first-use-reset-20261206-result.json`; plan dan marker
  mengunci operasi ini agar tidak dijalankan ulang. File backup/gambar di disk
  tidak dihapus. Koneksi foreign key dikembalikan dan maintenance dilepas.
- GET `https://pos.test/login` HTTPS 200, komponen Inertia `auth/login` dan
  tidak ada file maintenance. Login credential di browser oleh user tidak
  diklaim sudah dilakukan; integritas credential dibuktikan fingerprint.
  Cache/session sementara dapat terbentuk kembali saat aplikasi dibuka.
- Tidak ada perubahan runtime module, role grant, password, .env, driver,
  QZ, installer, scheduler/service atau Old-docs. Tidak membuat master/transaksi
  demo baru. UI/frontend tidak dibangun ulang karena source aplikasi tidak berubah.
- Bukti render dan teks di storage/framework/testing/user-guide (ignored).
  Review diff serta syntax tooling PASS; tidak memasukkan file private/LSP.
