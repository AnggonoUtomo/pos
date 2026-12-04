# Tasks: Crop Dan Preview Gambar Barang

## Sebelum Mulai

- [x] Baca aturan project, arsitektur/folder, Quality dan dokumen Items.
- [x] Periksa editor upload, submit/quick-create dan konversi existing.
- [x] Batasi crop pada file baru; kompresi server dan permission tidak berubah.

## Increment 1: Geometri Crop

- [x] Tambahkan test RED lalu helper crop lokal.
  - Acceptance: rasio/zoom/posisi tidak keluar batas gambar; input invalid ditolak.
  - Verification: script Node memakai TypeScript existing, tanpa dependency baru.

Hasil: script `node scripts/qa/item-image-crop.mjs` RED saat helper belum ada,
lalu PASS pada helper aktual untuk 100 kombinasi rasio/zoom/posisi, landscape,
portrait, gambar kecil dan input invalid. Formatter scoped PASS.

## Increment 2: UI Dan Delivery

- [x] Crop inline, preview live, pointer/keyboard, apply/cancel/reset.
  - Acceptance: crop opsional, belum mengirim mutation; draft induk aman dan
    submit ditahan selama crop belum selesai. Error tidak mengganti file.
  - Verification: browser desktop/tablet terisolasi dan lint/typecheck/build.
- [x] Simpan/reload hasil crop dan pertahankan kompresi serta lifecycle gambar.
  - Acceptance: hasil crop tampil pada master/POS, WebP <=640, upload tanpa crop,
    replace/remove/undo dan scan/harga existing tetap berfungsi.
  - Verification: harness gambar existing, tanpa mutation data toko.
- [x] Update panduan/dokumen, review dan commit/push akhir.
  - Acceptance: catatan hasil aktual, tidak mengklaim gate yang belum dijalankan.
  - Verification: page-guide coverage, diff check dan status Git sesuai scope.

## Hasil Akhir, 5 Desember 2026

- `node scripts/qa/item-image-crop.mjs`: PASS geometri dan export aktual helper:
  ukuran/koordinat drawImage, WebP/File, fallback PNG, batas 2 MB, canvas tidak
  tersedia dan toBlob gagal. Tidak memasang runner baru.
- ESLint scoped lima file TS/TSX, `npx --no-install tsc --noEmit`, formatter
  scoped dan `npm run build`: PASS. Vite build 12,56 detik.
- `node scripts/qa/page-guides.mjs`: PASS 34 halaman. Panduan Barang in-app,
  Markdown operator dan dokumen module diperbarui bersama.
- DevTools MCP discovery: BLOCKED, namespace tidak tersedia. Fallback Chrome
  terpasang/Playwright existing: PASS melalui `QA_ITEM_IMAGE_CROP=1` pada
  `scripts/qa/item-image-browser.mjs`; QA_PLAYWRIGHT_MODULE menunjuk instalasi
  existing. Database SQLite, cache dan file gambar seluruhnya disposable.
- Browser: rasio asli/1:1/3:4, zoom keyboard, drag pointer, reset/cancel, file
  sumber tetap tersedia untuk crop ulang, pixel canvas sesuai sumber, preview
  lokal 600x600. Simpan disabled dan Ctrl+Enter tidak mengirim mutation saat crop
  terbuka; Terapkan crop juga belum mengirim mutation. Draft nama tetap utuh.
- Simpan/reload hasil crop: endpoint privat 200, MIME image/webp, preview
  600x600/738 byte, tanpa upscale. Backend kompresi existing tidak diubah.
- Upload tanpa crop, invalid upload, preview, replace/remove/undo/reload dan
  URL lama tidak berlaku: PASS. Kasir tetap dapat melihat foto POS; barcode
  Dus dan quote Installer Rp2.470.000 PASS, tanpa posting pembayaran.
- Desktop 1440x1000 dan tablet 1024x768: frame dialog/overflow PASS, screenshot
  diperiksa. Form panjang tetap scrollable; bukan uji tablet fisik. Tidak ada
  page error manager/kasir atau console error manager tak terduga.
- Bukti ignored: `storage/framework/testing/item-image-browser-cecc475ec29e0920/`
  berisi report.json, crop-desktop.png, crop-tablet.png dan screenshot lifecycle.
  Browser/server QA telah ditutup pada finally.
- Review correctness, error/cancel/unmount, URL cleanup, arsitektur, keamanan
  dan performa: PASS. Endpoint, permission, validasi server dan konversi Media
  Library tetap memakai source yang sudah lulus 26 test pada pekerjaan katalog;
  backend tersebut tidak diuji ulang tanpa perubahan. `git diff --check`: PASS.
- Tidak ada perubahan data toko, dependency, migration, role, seeder, Old-docs,
  runtime OS atau installer. Demo seeder tidak diperlukan untuk fitur editor ini;
  fixture gambar terisolasi dipakai untuk QA. Crop foto tersimpan lama belum
  termasuk scope; operator memilih file baru sebelum crop.
