# Tasks: Branding Dan Pengaturan Toko

## Sebelum Mulai

- [x] Baca aturan/konteks, arsitektur/folder, module dan alur upload existing.
- [x] Pisahkan nama aplikasi dari nama toko/snapshot transaksi.
- [x] Batasi publik hanya logo; installer offline disimpan, tidak dikerjakan.

## Increment 1: Backend Logo

- [x] Migration, contract/port, upload dan penyajian logo aman.
  - Acceptance: permission/validation/version/audit, konflik upload-hapus,
    file gagal/rollback/replace/delete aman, profile snapshot tidak bertambah.
  - Verification: focused tests RED/GREEN dan migration disposable.

Hasil Increment 1: RED upload sebelum implementasi, lalu CompanyLogoTest dan
CompanySettingsTest PASS 7 test/76 assertion. Meliputi logo publik terbatas,
WebP 512x256 dari 1024x512, no-upscale, 404 missing/old URL, permission,
invalid/SVG/dimensi/ukuran, version, replace/remove dan rollback storage/audit.
Pint scoped PASS. Migration dijalankan pada database test disposable saja pada
increment ini; database toko belum diubah. CompanyProfile tidak ditambah logo.

## Increment 2: Workspace Dan Aktivasi

- [ ] Workspace, preview upload, brand Saka POS dan shared logo login/sidebar.
  - Acceptance: simpan eksplisit; readonly/error/processing, fallback dan tema
    tetap berfungsi pada desktop/tablet. Nama toko tidak diubah otomatis.
  - Verification: lint/typecheck/build, guide coverage dan browser terisolasi.
- [ ] Dokumentasi dan aktivasi lokal.
  - Acceptance: backup terverifikasi sebelum migration spesifik, data existing
    tidak berubah; route/cache relevan aktif tanpa installer/role/seeder baru.
  - Verification: status migration, smoke HTTP, review/diff check, commit/push.
