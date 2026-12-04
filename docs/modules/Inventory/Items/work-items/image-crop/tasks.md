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

- [ ] Crop inline, preview live, pointer/keyboard, apply/cancel/reset.
  - Acceptance: crop opsional, belum mengirim mutation; draft induk aman dan
    submit ditahan selama crop belum selesai. Error tidak mengganti file.
  - Verification: browser desktop/tablet terisolasi dan lint/typecheck/build.
- [ ] Simpan/reload hasil crop dan pertahankan kompresi serta lifecycle gambar.
  - Acceptance: hasil crop tampil pada master/POS, WebP <=640, upload tanpa crop,
    replace/remove/undo dan scan/harga existing tetap berfungsi.
  - Verification: harness gambar existing, tanpa mutation data toko.
- [ ] Update panduan/dokumen, review dan commit/push akhir.
  - Acceptance: catatan hasil aktual, tidak mengklaim gate yang belum dijalankan.
  - Verification: page-guide coverage, diff check dan status Git sesuai scope.
