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

- [ ] Minimum tiga karakter + debounce 300 ms, abort dan kartu stabil.
  - Acceptance: satu/dua karakter tanpa request, satu burst menjadi satu search;
    filter/pagination, dua view POS, scan dan perubahan konteks tetap benar.
  - Verification: focused JS/browser desktop/tablet terisolasi.
- [ ] Update panduan in-app/Markdown dan jalankan gate akhir yang terdampak.
  - Acceptance: test, lint, typecheck, build dan QA dicatat berbasis hasil aktual;
    tidak ada perubahan data toko atau rebuild installer otomatis.
  - Verification: checklist hasil, review, diff check dan commit/push.
