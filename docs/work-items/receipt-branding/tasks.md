# Tasks: Logo Struk Dan Header POS

## Sebelum Mulai

- [x] Aturan, arsitektur/folder, CompanySettings/POS dan cetak existing dibaca.
- [x] User menyetujui posisi configurable dan logo terkini untuk cetak ulang.
- [x] Scope tanpa perubahan transaksi/snapshot lama, gateway atau installer.

## Increment 1: Backend Posisi Dan Metadata Cetak

- [x] Migration additive default left dan validasi empat posisi.
  - Acceptance: permission, audit/version, invalid/stale/readonly tetap ditolak.
- [x] Published branding pada response bukti, terpisah dari CompanyProfile.
  - Acceptance: bukti lama tidak ditulis ulang; GET/retry mengambil branding
    terkini; source invoice/stock/payment tidak berubah.
  - Verification: focused tests CompanySettings dan POS/riwayat terkait.

Backend: RED awal belum ada receiptLogoPosition; kesalahan URL test diperbaiki
memakai named route. GREEN focused CompanySettings + checkout + riwayat:
43 test/470 assertion. Menjangkau metadata posisi, invalid/stale/readonly,
profile whitelist, branding terkini pada GET dan fingerprint ledger/snapshot
identik; regresi checkout existing tetap lulus. Pint scoped PASS.

## Increment 2: UI Dan Cetak

- [x] Caption sidebar Point Of Sales; logo POS proporsional tanpa accent.
- [x] Select posisi struk di Settings; receipt kiri/top/kanan/hidden.
- [x] Cetak menunggu gambar dan fallback tanpa broken image.
  - Verification: lint/typecheck/build, guide coverage, desktop/tablet dan
    print-media 58/80 mm/A4 pada fixture; tidak mencetak ke hardware tanpa UAT.

## Increment 3: Aktivasi Dan Penutupan

- [x] Panduan/API dan hasil QA aktual dicatat.
- [x] Backup/restore terverifikasi, migration spesifik, data existing identik.
- [x] Review/diff check, commit dan push branch aktif.

## Hasil Akhir

- ESLint scoped, TypeScript, build produksi PASS (12,44 detik); 34 panduan lokal
  PASS. Backend memakai hasil 43 test/470 assertion pada source yang sama,
  tidak diulang setelah perubahan frontend/dokumentasi.
- Chrome DevTools MCP tidak tersedia pada discovery (BLOCKED). Fallback Chrome
  melalui Playwright existing PASS, tanpa memasang package. Prefix QA crop lama
  pada report dipakai kembali, bukan diklaim diulang pada pekerjaan struk.
- QA berubah: setting/simpan/reload posisi; tujuh kasus print-media (A4 kiri,
  58 mm kiri/kanan, 80 mm kiri/atas/kanan/hidden), nama panjang dan geometri
  tanpa overflow. Screenshot diperiksa. Tab lama mengambil branding GET terbaru
  walaupun shared props lama berbeda. Header POS desktop/tablet transparan,
  logo 40px tinggi dan caption sidebar Point Of Sales.
- Request logo sengaja ditahan pada fixture: Cetak tidak memanggil print sebelum
  gambar selesai decode. Tombol dan Ctrl+P masing-masing memanggil stub sekali.
  Menghapus logo fixture tetap menyajikan identitas teks. Fingerprint invoice,
  stock movement/FIFO dan pembayaran tetap identik; tidak membuat penjualan QA
  pada database toko. Tidak ada console/page error pada alur yang dipantau.
- Bukti ignored: `storage/framework/testing/company-branding-34d7357d65412c6a/report.json`,
  `receipt-*.png`, `pos-header-*.png`. Fixture memakai satu invoice operasional
  disposable melalui action existing, bukan data response buatan.
- Aktivasi lokal PASS setelah backup
  `backups/pos-20261205-205839-ffe17aef.sql` direstore dan dibandingkan identik.
  Hanya migration `2026_12_05_000002_add_receipt_logo_position_to_company_settings`
  yang dijalankan, Ran batch 39. Data pada 73 tabel existing identik (kolom lama
  dibandingkan; kolom baru default left); route cache aktif. Tidak ada perubahan
  logo toko, nama usaha, akun/role, invoice, pembayaran, stok atau service OS.
- Report aktivasi:
  `storage/framework/testing/company-branding-activation-20261205-205941.json`.
- Panduan in-app/Markdown/API diperbarui; PDF lama tidak diregenerasi.
  Cetak printer fisik tetap pending UAT, bukan dibuktikan print-media/stub.
  Installer, Old-docs dan file LSP unrelated tidak disentuh.
