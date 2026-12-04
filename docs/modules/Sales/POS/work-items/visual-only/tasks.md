# Tasks: POS Visual Saja

## Sebelum Mulai

- [x] Baca konteks aktif dan periksa seluruh consumer prop/preferensi view POS.
- [x] Tetapkan scope UI tanpa perubahan alur transaksi atau database toko.

## Increment 1: Layout Dan Verifikasi

- [x] Hapus switch/preferensi dan cabang Klasik, pertahankan layout Visual.
  - Acceptance: preferensi classic lama tidak mengaktifkan Klasik; default
    konteks dan kontrol transaksi tetap berjalan.
  - Verification: helper RED/GREEN, lint/typecheck/build, QA browser terisolasi.
- [x] Selaraskan panduan dan selector QA; tutup pekerjaan.
  - Acceptance: panduan aktif hanya Visual; test existing tidak mencari switch
    yang dihapus; ledger, data toko dan backend tidak diubah.
  - Verification: screenshot desktop/tablet, coverage guide, review/diff check,
    commit/push sesudah gate relevan lulus.

## Hasil, 5 Desember 2026

- `node scripts/qa/pos-workspace-test.mjs`: RED sebelum pemilih/preferensi
  dihapus, lalu PASS. Default gudang/pelanggan unik, kosong dan ambigu tetap.
- ESLint enam file TS/TSX terkait, formatter scoped,
  `npx --no-install tsc --noEmit`, `npm run build`: PASS (Vite 12,49 detik).
- `node scripts/qa/page-guides.mjs`: PASS 34 halaman. Panduan POS, tampilan,
  kategori/merek, shift dan module diselaraskan. Bukti historis dua view tetap
  ditandai sebagai historis, tidak diklaim sebagai baseline baru.
- Enam script browser terkait disesuaikan untuk Visual; `node --check` PASS.
  Tidak mengulang semua suite shift, guide, klasifikasi, pelanggan dan performa
  karena alur bisnisnya tidak berubah; penyesuaian tersebut hanya selector view.
- DevTools MCP discovery BLOCKED: namespace tidak tersedia. Fallback Chrome
  terpasang/Playwright existing: `node scripts/qa/pos-workspace-browser.mjs`
  dengan QA_PLAYWRIGHT_MODULE existing PASS pada SQLite/cache/storage terisolasi.
  Harness lama juga diperbaiki membaca Gudang lewat inputValue autocomplete,
  bukan innerText tombol. Tidak memerlukan perubahan runtime aplikasi.
- Browser menyimpan preferensi lama classic pada profil QA; POS tetap Visual
  sebelum/sesudah reload dan pemilih view tidak ada. Default Gudang Utama dan
  pelanggan Eceran, buka shift, scan dua kali, kuantitas 2, diskon/pajak/quote,
  resize, tertahan/recall, dialog pembayaran, ganti konteks dan Alt+F PASS.
- Desktop 1440x900, tablet 1024x768 dan 768x1024: tinggi katalog 546/414/670 px,
  kolom pencarian terlihat, keranjang 397/265/521 px, tanpa overflow horizontal.
  Screenshot desktop/tablet diperiksa; console/page error kosong. Ledger stok,
  FIFO, invoice dan payment fingerprint tidak berubah. Tidak mem-posting invoice.
- Bukti ignored: `storage/framework/testing/pos-workspace-df97bd06d19b3329/`
  berisi report.json dan visual-desktop.png/visual-1024.png/visual-768.png.
  Browser dan server QA ditutup setelah selesai.
- Review source/dependency/keamanan dan `git diff --check`: PASS. Backend/API,
  data toko, permission, kompresi/crop, migration, dependency, seeder dan installer
  tidak diubah. Tidak ada QA ponsel atau hardware fisik dalam scope ini.
