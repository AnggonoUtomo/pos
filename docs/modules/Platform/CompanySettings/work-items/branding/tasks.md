# Tasks: Branding Dan Pengaturan Toko

## Increment Crop Logo Dan Pemisah Sidebar

- [x] Tinjau pola crop barang, arsitektur/shared frontend dan branch POS-v.1.1.
- [x] Pakai ulang crop editor/helper pada shared frontend untuk barang dan logo.
  - Acceptance: rasio, zoom/posisi, reset/batal/terapkan dan preview sebelum
    Simpan; tidak import komponen privat Items ke CompanySettings.
- [x] Tahan simpan selama crop dan beri garis batas area logo/sidebar-menu.
  - Acceptance: batal menjaga draft sebelumnya, Ctrl+Enter tidak menyimpan saat
    crop, readonly tetap aman, server tetap kompres WebP <=512.
- [x] Update panduan, lint/typecheck/build, test helper dan QA alur berubah.
  - Verification: fixture terisolasi desktop/tablet, crop/apply/cancel/reload,
    crop barang smoke dan screenshot divider; tanpa migration/data toko.
- [x] Commit dan push paket pada branch aktif setelah verifikasi lulus.

Hasil increment crop: shared editor dipindah ke components/shared, helper ke
lib/image-crop.ts, consumer Items tetap memakai alur yang sama. Label/slider
memakai ID unik; grid slider mengikuti lebar container agar panel logo sempit
tidak overflow. Tidak ada dependency baru, backend/migration atau data toko
yang berubah; kompresi server logo <=512 dan barang <=640 tetap berlaku.

Verifikasi: test helper `node scripts/qa/item-image-crop.mjs` PASS (geometri,
export WebP, fallback PNG, batas ukuran dan kegagalan canvas). ESLint scoped,
TypeScript, build produksi (35,36 detik) dan cakupan 34 panduan PASS. QA Chrome
existing/Playwright dengan `QA_BRANDING_LAYOUT_ONLY=1`, `QA_BRANDING_CROP=1`
PASS desktop/tablet: cancel/reset/rasio/zoom, preview berisi pixel, Ctrl+Enter
tidak mengirim saat crop, Terapkan belum menyimpan, crop ulang dari sumber asli,
persist/reload WebP 400x400, pemisah 1px, login/sidebar dan smoke crop barang.
Tidak ada console/page error. MCP tidak tersedia pada discovery; fallback
memakai SQLite/cache/storage fixture terisolasi. Bukti lokal tetap pada report
`company-branding-34d7357d65412c6a/report.json` dan `logo-crop-*.png`.

Pemeriksaan posisi nama sempat membaca animasi sidebar yang belum selesai;
harness sekarang menunggu kondisi layout stabil. Hanya tail layout/smoke yang
diulang lewat `QA_BRANDING_LAYOUT_TAIL=1` pada fixture sama; crop/persist/build
yang sudah lulus tidak diulang. Tail hanya untuk fixture yang sudah memiliki
hasil crop tersimpan. Screenshot diperiksa; panduan in-app/Markdown dan struktur
folder diperbarui. Regresi backend tidak diulang karena source backend tetap.

## Koreksi Ukuran Logo: 5 Desember 2026

- [x] Scope: hanya tampilan logo sidebar/login; upload dan data tidak berubah.
- [x] Perbesar logo, hilangkan latar accent, susun nama Saka POS di bawahnya.
- [x] Periksa sidebar expanded/collapsed, login desktop/tablet, lint dan build.
- [x] Catat hasil dan commit; tidak mengulang regresi backend yang tidak berubah.

Hasil koreksi: logo sidebar 160x80, collapse 40x40; login 192x96, object-contain
tanpa memotong gambar. Nama di bawah logo dan disembunyikan ketika collapse.
Latar accent wadah sidebar/login serta latar putih buatan pada gambar dilepas;
warna/background yang sudah menjadi bagian file logo tetap dipertahankan.
ESLint scoped, TypeScript dan build PASS (12,51 detik). QA Chrome/Playwright
existing PASS pada desktop 1440x1000 dan tablet 1024x768: ukuran, posisi nama,
latar transparan, expanded/collapsed, tanpa overflow/console error. DevTools MCP
tidak tersedia di tool discovery; fallback terisolasi tanpa instalasi dependency.
Fixture pertama belum memiliki nama toko wajib; dilengkapi lalu lanjut fixture
sama, tanpa mengulang migration fixture/build. Bukti lokal:
`storage/framework/testing/company-branding-34d7357d65412c6a/report.json` dan
screenshot `brand-*.png`. Mode harness `QA_BRANDING_LAYOUT_ONLY=1` hanya menguji
presentasi, bukan mengulang semua regresi CRUD. Backend, database toko,
konfigurasi upload dan installer tidak diubah.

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

- [x] Workspace, preview upload, brand Saka POS dan shared logo login/sidebar.
  - Acceptance: simpan eksplisit; readonly/error/processing, fallback dan tema
    tetap berfungsi pada desktop/tablet. Nama toko tidak diubah otomatis.
  - Verification: lint/typecheck/build, guide coverage dan browser terisolasi.
- [x] Dokumentasi dan aktivasi lokal.
  - Acceptance: backup terverifikasi sebelum migration spesifik, data existing
    tidak berubah; route/cache relevan aktif tanpa installer/role/seeder baru.
  - Verification: status migration, smoke HTTP, review/diff check, commit/push.

### Hasil Verifikasi Workspace

- Regresi terkait CompanySettings, Auth, Settings, checkout POS dan gambar barang:
  PASS 65 test/457 assertion. Setelah perbaikan dependency injection controller,
  ulang test CompanySettings terkait: PASS 7 test/87 assertion. Dua contract yang
  memakai implementasi sama dipisahkan antara constructor dan action; regresi
  GET halaman ditambahkan. Scope lain yang tidak berubah memakai hasil sebelumnya.
- ESLint scoped, TypeScript, Pint scoped dan build produksi PASS (37,76 detik).
  Cakupan panduan lokal PASS 34 halaman.
- Chrome DevTools MCP tidak tersedia pada sesi ini (BLOCKED); fallback Chrome
  melalui Playwright existing, tanpa memasang dependency. Database, cache dan
  file fixture terisolasi dari toko.
- QA desktop 1440x1000 dan tablet 1024x768 PASS: validasi SVG, preview lokal,
  upload/simpan/reload WebP, replace/undo/remove, logo login/sidebar expanded dan
  collapsed, fallback ikon, readonly dan tema gelap. Screenshot diperiksa tanpa
  overflow. Tidak ditemukan page/console error pada alur yang diuji.
- Request browser tanpa token CSRF ditolak 419, bukan 403. Pemeriksaan permission
  403 dibuktikan feature test. Sesudah koreksi ekspektasi QA, lanjut hanya bagian
  akhir memakai fixture sama, bukan mengulang upload/build/test yang sudah lulus.
- Bukti lokal (diabaikan Git):
  `storage/framework/testing/company-branding-a37ba32a7a37c1c7/report.json`
  beserta screenshot desktop, login, sidebar collapsed dan tablet gelap/readonly.
- Ulang QA penuh bila memang diperlukan:
  `QA_PLAYWRIGHT_MODULE` menunjuk Playwright existing, lalu
  `node scripts/qa/company-branding-browser.mjs`. `QA_BRANDING_CONTINUE` hanya
  untuk melanjutkan fixture terisolasi berlogo yang belum dihapus, bukan hasil
  akhir yang sudah menyelesaikan penghapusan.

### Hasil Aktivasi Lokal

- Aktivasi pertama berhenti pada verifikasi backup sebelum migration. Pemeriksaan
  backup awal berikutnya menemukan perbedaan pada tabel users terhadap sumber
  terbaru; backup tersebut tidak dipakai sebagai bukti aktivasi.
- Tool QA aktivasi mengambil backup baru melalui command existing, lalu restore
  memakai perintah SOURCE MySQL ke schema disposable acak. Semua tabel/data bisnis
  dan migration dibandingkan; hanya cache/cache_locks/sessions sementara yang
  dikecualikan. Command backup aplikasi dan konfigurasi MySQL tidak diubah.
- PASS backup `backups/pos-20261205-081407-0ec7cbfe.sql`: restore identik, schema
  disposable dibersihkan, database toko tidak ditimpa. Jangan memakai backup lama
  tanpa verifikasi ulang.
- PASS migration spesifik `2026_12_05_000001_add_logo_id_to_company_settings`
  berstatus Ran, batch 38; route cache baru aktif. Tidak menjalankan migration
  lain, seeder, reset atau penggantian nama toko/akun/role/transaksi.
- PASS fingerprint 73 tabel existing identik sebelum/sesudah aktivasi (kolom
  existing dibandingkan; logo_id adalah kolom baru nullable).
- PASS HTTPS login 200 tanpa bypass TLS; brand Saka POS tampil, POS Modular dan
  referensi Vite port 5173 tidak ada. Root mengarah ke login, tanpa welcome page.
- Bukti lokal: `storage/framework/testing/company-branding-activation-20261205-081455.json`.
- Logo contoh hanya pada fixture browser, tidak diunggah ke toko. Pengguna dapat
  memasang logo usahanya dari Pengaturan toko lalu Simpan pengaturan.
- Panduan in-app, Markdown operator, API dan dokumentasi module diperbarui.
  PDF operator lama tidak diregenerasi untuk tambahan ini. Installer offline dan
  Old-docs tidak disentuh; file LSP unrelated dipertahankan di luar commit.
