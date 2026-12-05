# Dokumentasi POS Modular ERP-Lite

Dokumentasi ini adalah acuan aktif project `C:\laragon\www\pos`. Folder
`Old-docs/` hanya arsip dan tidak menjadi sumber arsitektur harian, kecuali
garis besar PRD dan ADR lama yang sudah dipindahkan ke dokumen aktif ini.

## Mulai Di Sini

Rencana distribusi baru: [Installer Windows standalone dan WebView2](work-items/windows-standalone-installer/README.md).
Paket EXE offline, wizard dan runtime privat diimplementasikan. MySQL dipasang
manual oleh admin, bukan dibundel; penerimaan Windows bersih dan rilis klien tetap terbuka.
Tidak mengizinkan pemasangan service pada PC toko.
Deployment existing tetap berlaku.
Arahan 5 Desember 2026: pekerjaan installer offline disimpan/ditunda; fokus
operasional manual pada instalasi existing. Tidak membangun ulang installer
atau memasang service sebagai bagian perbaikan module.

Prioritas sekarang adalah koreksi/perbaikan/tambahan kecil per module atau
lintas module sesuai arahan user. [Backlog skala menengah](BACKLOG.md) dicatat
sebagai peta usulan. Tiga tahap diaktifkan user pada 27 Oktober 2026, dimulai
dari barang/barcode/gambar: [pengembangan POS skala menengah](work-items/medium-scale-pos/README.md).
Entri lain tidak menjadi instruksi implementasi otomatis. Baseline alur lunas tetap
mengacu pada [empat paket MVP](work-items/mvp-ready/tasks.md). Panduan aktivasi,
backup dan pending UAT: [Operasional](work-items/mvp-ready/OPERASIONAL.md).

Untuk operator dan pelatihan, mulai dari [Panduan pengguna](user-guide/README.md):
alur global, penggunaan per modul, serta panduan Markdown/PDF per role.
Skenario relasional baru: [Dataset latihan operasional](user-guide/LIFECYCLE-LATIHAN.md)
(lihat status aktivasi pada dokumen tersebut).
Persediaan: [Stock opname](user-guide/STOCK-OPNAME.md) sudah tersedia untuk
hitung fisik per gudang dengan review supervisor dan penahanan mutasi sementara.
Peringatan persediaan: [Stok minimum](user-guide/STOK-MINIMUM.md), per barang dan
gudang tanpa memblokir transaksi.

1. Baca [Project](PROJECT.md) untuk tujuan, scope, dan batas produk.
2. Baca [Arsitektur](ARCHITECTURE.md) untuk boundary module dan dependency.
3. Baca [Struktur Folder](FOLDER-STRUCTURE.md) sebelum mengubah struktur.
4. Baca [Daftar Module](MODULES.md) untuk ownership dan status module.
5. Baca [Workflow](WORKFLOW.md) sebelum memulai pekerjaan.
6. Pilih pemeriksaan dari [Quality](QUALITY.md) sesuai risiko.
7. Baca [Keputusan](DECISIONS.md) saat menyentuh keputusan aktif.
8. Baca [API](API.md) saat mengubah endpoint publik atau contract integrasi.

Template tersedia di [`templates/`](templates/README.md). Konvensi dokumentasi
module dan work item berada di [`modules/`](modules/README.md) dan
[`work-items/`](work-items/README.md).

## Stack

- Backend: Laravel 12, PHP 8.4.
- Frontend: Inertia React, React 19, Vite, Tailwind CSS 4, shadcn/ui,
  lucide-react.
- Database/cache/queue: MySQL untuk target utama; konfigurasi cache, session,
  dan queue mengikuti Laravel starter kit sampai diputuskan lebih lanjut.
- Auth dan authorization: Laravel starter kit, Spatie Laravel Permission.
- Audit trail: Spatie Laravel Activitylog.
- Identifier: ULID untuk primary key tabel utama.

## Prinsip Dokumentasi

- Dokumentasi proyek memakai Bahasa Indonesia.
- Technical naming pada kode dan database tetap English.
- Dokumen aktif harus menjelaskan contract publik, perubahan behavior, langkah
  operasi, QA, dan keputusan yang sulit dibalik.
- Jangan menyimpan execution log panjang untuk perubahan kecil; cukup command,
  hasil, dan bukti yang relevan pada work item.
- Jika dokumen dan kode bertentangan, catat gap pada work item dan minta arahan
  sebelum mengubah keputusan besar.
