# Tasks: Ringkasan Periode Penjualan

## Sebelum Mulai

- [x] Baca aturan, README, arsitektur, struktur, module dan implementasi terkait.
- [x] Scope dan periode ditulis; installer serta data toko tidak disentuh.
- [x] Perubahan user/LSP di worktree dipertahankan dan tidak ikut commit.

## Increment 1: Data Ringkasan

- [x] Tambahkan test terlebih dahulu lalu implementasikan pembacaan periode.
  - Acceptance: total/count nol atau nyata; minggu Senin-Minggu dan bulan
    berjalan WIB, akhir eksklusif; tanpa data HPP atau perluasan permission.
  - Verification: DashboardTest dan test laporan terkait pada SQLite disposable.

## Increment 2: Card Dan Avatar

- [ ] Tampilkan penjualan mingguan/bulanan dan avatar sesuai accent.
  - Acceptance: rupiah Indonesia, rentang tanggal jelas, desktop/tablet rapi;
    tema lain dan fungsi harian tetap berjalan.
  - Verification: lint, typecheck, build, QA browser scope perubahan.
- [ ] Perbarui panduan dan catat hasil sebelum commit/push.
  - Acceptance: panduan lokal/operator dan module sesuai perilaku nyata.
  - Verification: page-guides, diff check, review diff dan status git.

## Hasil

- RED: tiga dataset baru gagal karena `sales_periods` belum tersedia.
- GREEN: `php artisan test --compact tests/Feature/DashboardTest.php
  tests/Feature/Modules/Reporting/OperationalReports`: 19 PASS, 309 assertion.
  Mencakup izin/guest/nol, kalender WIB/UTC, akhir eksklusif, pergantian
  minggu/bulan/tahun, kabisat dan fingerprint ledger tidak berubah.
- QA frontend/browser belum selesai.
