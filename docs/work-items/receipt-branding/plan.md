# Plan

1. Backend CompanySettings: migration additive posisi struk default left;
   validasi left/top/right/hidden, version/permission/audit existing. Contract
   CompanyBranding mempublikasikan posisi tanpa mengubah CompanyProfile.
2. UI sidebar hanya caption; POS hanya dimensi/wadah logo. Settings memakai
   Select enum posisi, tetap simpan eksplisit. Invoice HTTP response menambah
   branding dekoratif melalui published contract sebelum posting/ketika baca,
   bukan pada snapshot/ledger. Tidak mengimpor adapter privat lintas module.
3. Receipt memakai logo kiri/top/kanan atau tersembunyi, gracefully tanpa logo
   jika tidak tersedia. Tombol/shortcut cetak menunggu gambar siap. Layout
   mendukung 58/80 mm dan A4, termasuk nama panjang dan logo beragam rasio.
4. Focused backend tests dahulu; frontend lint/typecheck/build satu kali;
   browser terisolasi untuk setting/persist/reprint/print-media dan header.
   Mutation QA hanya fixture, tanpa transaksi percobaan pada database toko.
5. Panduan/API diperbarui; backup/restore terverifikasi sebelum migration
   spesifik lokal, fingerprint data existing identik. Commit per increment
   terverifikasi, push setelah paket selesai. Installer/Old-docs tidak disentuh.
