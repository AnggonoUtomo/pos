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

- [x] Tampilkan penjualan mingguan/bulanan dan avatar sesuai accent.
  - Acceptance: rupiah Indonesia, rentang tanggal jelas, desktop/tablet rapi;
    tema lain dan fungsi harian tetap berjalan.
  - Verification: lint, typecheck, build, QA browser scope perubahan.
- [x] Perbarui panduan dan catat hasil sebelum commit/push.
  - Acceptance: panduan lokal/operator dan module sesuai perilaku nyata.
  - Verification: page-guides, diff check, review diff dan status git.

## Hasil

- RED: tiga dataset baru gagal karena `sales_periods` belum tersedia.
- GREEN: `php artisan test --compact tests/Feature/DashboardTest.php
  tests/Feature/Modules/Reporting/OperationalReports`: 19 PASS, 309 assertion.
  Mencakup izin/guest/nol, kalender WIB/UTC, akhir eksklusif, pergantian
  minggu/bulan/tahun, kabisat dan fingerprint ledger tidak berubah.
- ESLint lima file TS/TSX berubah PASS; `npx tsc --noEmit` PASS.
- `npm run build` PASS (2981 module); `node scripts/qa/page-guides.mjs`
  PASS (34 halaman). `git diff --check` PASS.
- Chrome DevTools MCP tidak tersedia pada discovery tool sesi ini (BLOCKED).
  Fallback Chrome terpasang + Playwright existing PASS, tanpa dependency baru.
  Command: `QA_DASHBOARD_PERIODS=1 node scripts/qa/company-branding-browser.mjs`
  dengan `QA_PLAYWRIGHT_MODULE` existing dan `QA_BRANDING_CONTINUE=34d7357d65412c6a`.
  Fixture SQLite/cache/storage testing terisolasi; tidak memakai DB toko.
- Card nol/non-nol, rupiah Indonesia, rentang tanggal, refresh partial, tiga
  periode, desktop 1440x1000 Light/Forest dan tablet 1024x768 Dark/Ruby PASS.
  Avatar cocok dengan computed token accent, berubah tanpa reload, bertahan
  setelah reload; tidak ada overflow card atau error console.
- Tahap awal cek viewer gagal karena harness memakai cookie manager yang sama,
  bukan bug aplikasi. Diperbaiki ke browser context terpisah; hanya tail akses
  diulang (`QA_DASHBOARD_ACCESS_ONLY=1`), PASS. Gate build/backend yang sudah
  lulus tidak diulang. Viewer tanpa permission tidak mendapat card ringkasan.
- Screenshot dan report ignored:
  `storage/framework/testing/company-branding-34d7357d65412c6a/`
  (`dashboard-periods-desktop-forest.png`, `dashboard-periods-tablet-dark-ruby.png`,
  `report.json`). Kedua screenshot ditinjau visual.
- Review diff: public SalesReportReader existing, payload whitelist count/total,
  permission tetap, tanpa migration, role, seed produksi, transaksi, .env,
  installer, task/service OS atau perubahan Old-docs.
