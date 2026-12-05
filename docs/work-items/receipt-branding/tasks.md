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

- [ ] Caption sidebar Point Of Sales; logo POS proporsional tanpa accent.
- [ ] Select posisi struk di Settings; receipt kiri/top/kanan/hidden.
- [ ] Cetak menunggu gambar dan fallback tanpa broken image.
  - Verification: lint/typecheck/build, guide coverage, desktop/tablet dan
    print-media 58/80 mm/A4 pada fixture; tidak mencetak ke hardware tanpa UAT.

## Increment 3: Aktivasi Dan Penutupan

- [ ] Panduan/API dan hasil QA aktual dicatat.
- [ ] Backup/restore terverifikasi, migration spesifik, data existing identik.
- [ ] Review/diff check, commit dan push branch aktif.
