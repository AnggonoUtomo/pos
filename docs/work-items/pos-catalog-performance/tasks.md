# Tasks: Pencarian POS Dan Gambar Ringan

## Sebelum Mulai

- [x] Baca AGENTS, docs/README, Architecture/Folder, Quality serta modul terkait.
- [x] Petakan hook katalog, query server, scanner dan lifecycle gambar existing.
- [x] Tetapkan scope sesuai permintaan; GD/WebP existing tersedia tanpa dependency.

## Increment 1: Backend Dan Gambar

- [x] Regresi dan guard request teks minimal tiga karakter, tanpa mengubah scan.
  - Acceptance: blank browse/scan exact tetap valid, teks pendek ditolak server.
  - Verification: focused POS catalog tests.
- [x] Buat preview terkompresi saat upload dan baca via endpoint privat existing.
  - Acceptance: dimensi <=640, WebP, original/rasio/transparansi aman, file lama
    tetap terbaca; permission, replace/remove serta rollback tidak bocor.
  - Verification: ItemImageTest termasuk ukuran original/preview terukur.

Hasil Increment 1, dilanjutkan 5 Desember 2026: dua regresi FAIL sebelum
perbaikan, lalu `ItemImageTest`, `PosCartTest` dan `PosReadBoundaryTest` PASS
26 test/228 assertion. Mencakup WebP 640x320 dari 2048x1024, ukuran lebih kecil,
no upscale, transparansi, original/legacy fallback, permission, cleanup dan
rollback audit/storage. Pint scoped PASS. Tidak ada migration/dependency baru.

## Increment 2: Frontend Dan Delivery

- [x] Minimum tiga karakter + debounce 300 ms, abort dan kartu stabil.
  - Acceptance: satu/dua karakter tanpa request, satu burst menjadi satu search;
    filter/pagination, dua view POS, scan dan perubahan konteks tetap benar.
  - Verification: focused JS/browser desktop/tablet terisolasi.
- [x] Update panduan in-app/Markdown dan jalankan gate akhir yang terdampak.
  - Acceptance: test, lint, typecheck, build dan QA dicatat berbasis hasil aktual;
    tidak ada perubahan data toko atau rebuild installer otomatis.
  - Verification: checklist hasil, review, diff check dan commit/push.

Hasil Increment 2, 5 Desember 2026:

- `node scripts/qa/pos-catalog-search.mjs`: PASS minimum, debounce 300 ms,
  satu timer per burst, pembatalan request, browse dan pergantian konteks.
- ESLint scoped enam file TS/TSX berubah, `npx --no-install tsc --noEmit`
  dan `npm run build`: PASS. Build Vite selesai 29,85 detik.
- `node scripts/qa/page-guides.mjs`: PASS 34 halaman. Panduan POS/Barang,
  Markdown operator, spesifikasi module dan API telah diselaraskan.
- DevTools MCP: BLOCKED, namespace tidak tersedia saat discovery. Fallback
  Chrome/Playwright existing melalui `QA_POS_CATALOG_PERFORMANCE=1` pada
  `scripts/qa/item-image-browser.mjs`: PASS. `QA_PLAYWRIGHT_MODULE` menunjuk
  instalasi existing; tidak memasang browser/package.
- Browser: nol request untuk satu/dua karakter, satu request per burst,
  debounce terukur >=280 ms, abort/stale aman, kartu tetap terpasang dan
  gambar sama tidak dimuat ulang saat hasil dengan ID sama diperbarui.
- Fixture PNG 1600x1200: 8.577 byte menjadi preview WebP 640x480/894 byte.
  Ini pengukuran fixture, bukan benchmark semua foto atau latency database toko.
- Upload invalid/valid, replace/remove/undo, reload, permission kasir,
  barcode Dus dan quote Installer Rp2.470.000: PASS. Tidak membuat pembayaran.
- Screenshot Visual desktop 1440x900 dan Klasik tablet 1024x768 diperiksa:
  gambar tampil, area pencarian terbaca, tanpa overflow horizontal. Console
  manager dan page error manager/kasir bersih. Filter/pagination tetap memakai
  parameter serta endpoint server existing; minimum hanya pada teks katalog.
- Bukti ignored:
  `storage/framework/testing/item-image-browser-ccecb9b7975fabc6/report.json`
  beserta screenshot `catalog-performance-visual.png` dan
  `catalog-performance-klasik.png`. Browser/server QA ditutup setelah selesai.
- Review correctness, dependency module, permission dan bounded query: PASS.
  `git diff --check`: PASS. Backend yang sudah lulus tidak diuji ulang tanpa
  perubahan; database toko, gambar lama, role, dependency, Old-docs dan installer
  tidak diubah. Tidak memerlukan migration atau refresh cache produksi.
