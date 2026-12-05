# Panduan Pengguna POS Modular ERP-Lite

Panduan pemula untuk toko CCTV dan kelistrikan. Disusun 27 Oktober 2026 dari
fitur yang tersedia, bukan daftar fitur yang akan dibangun.

## Mulai Dari Sini

**Penggunaan awal dari database kosong:** ikuti buku baru
[Saka POS: Mulai Dari Nol](MULAI-DARI-NOL.md), tersedia juga sebagai
[PDF lengkap](../../output/pdf/user-guide/mulai-dari-nol.pdf), edisi
6 Desember 2026. Buku ini memuat urutan utuh termasuk saldo Buku Kas, shift,
keranjang tertahan, opname dan stok minimum yang belum ada pada PDF lama.
Contoh pembelian, penjualan, retur, stok dan uang tersambung sampai tutup hari.
Tidak memerlukan seeder demo; data latihan diisi sendiri.

Identitas aplikasi/toko: [Pengaturan toko dan logo Saka POS](PENGATURAN-TOKO.md).
Cetak penjualan: [Logo dan posisi pada struk](CETAK-STRUK.md), belum digabungkan
ke PDF global/per-role lama.

1. Baca [alur global](01-alur-global.md) untuk memahami urutan pekerjaan.
2. Ikuti [panduan per modul](02-panduan-modul.md) sesuai tahap yang dikerjakan.
3. Pelajari [pembagian role dan akses](03-role-dan-akses.md).
4. Gunakan lembar tugas role masing-masing pada tabel berikut.

Panduan tambahan: [Gambar dan barcode barang](GAMBAR-BARANG.md) dan
[Keranjang tertahan kasir](KERANJANG-TERTAHAN.md). Tambahan ini terpisah dari
PDF global/per-role versi sebelumnya; PDF tersebut belum memuat kedua tambahan.
Tambahan operasional: [Barcode scanner dan cetak label](BARCODE-SCANNER.md),
juga belum digabungkan ke PDF global/per-role tersebut.
Workspace: [Tampilan POS Visual](TAMPILAN-POS.md), termasuk default
gudang/pelanggan dan panel tablet; belum digabungkan ke PDF tersebut.
Keuangan: [Buku Kas](BUKU-KAS.md), saldo awal, mutasi, transfer dan pembalik;
belum digabungkan ke PDF global/per-role tersebut.
Kasir: [Shift Kasir](SHIFT-KASIR.md), persiapan laci, buka/tutup, hitung fisik
dan review selisih; belum digabungkan ke PDF global/per-role tersebut.
Penelusuran: [Log Aktivitas](LOG-AKTIVITAS.md), filter dan detail perubahan
baca-saja dengan permission khusus; belum digabungkan ke PDF global/per-role.
Persediaan: [Stock opname](STOCK-OPNAME.md), hitung per gudang dengan penahanan
mutasi dan persetujuan supervisor; belum digabungkan ke PDF lama.
Peringatan: [Stok minimum](STOK-MINIMUM.md), batas per barang/gudang dan
ringkasan dasbor tanpa blokir transaksi; belum digabungkan ke PDF lama.
Harga: [Harga beli, markup dan harga jual](HARGA-BARANG.md), level dinamis dan
preview persen sebelum simpan; belum digabungkan ke PDF lama.
Hardware: [Gateway label dan tes scanner](PRINTER-LABEL.md), konfigurasi QZ,
pratinjau dan status pengiriman; belum digabungkan ke PDF lama.

[Unduh buku global PDF](../../output/pdf/user-guide/panduan-global-pos.pdf).
PDF global berisi alur global, panduan modul, serta role/akses. Gunakan daftar
isi dan pencarian pembaca PDF. Versi Markdown merupakan sumber penyusunan PDF.

## Panduan Per Role

| Tugas | Markdown | PDF |
| --- | --- | --- |
| Administrator sistem | [Panduan](roles/administrator-sistem.md) | [PDF](../../output/pdf/user-guide/administrator-sistem.pdf) |
| Pemilik / supervisor | [Panduan](roles/pemilik-supervisor.md) | [PDF](../../output/pdf/user-guide/pemilik-supervisor.pdf) |
| Admin data master | [Panduan](roles/admin-master.md) | [PDF](../../output/pdf/user-guide/admin-master.pdf) |
| Kasir | [Panduan](roles/kasir.md) | [PDF](../../output/pdf/user-guide/kasir.pdf) |
| Staf gudang | [Panduan](roles/staf-gudang.md) | [PDF](../../output/pdf/user-guide/staf-gudang.pdf) |
| Staf pembelian | [Panduan](roles/staf-pembelian.md) | [PDF](../../output/pdf/user-guide/staf-pembelian.pdf) |
| Staf keuangan | [Panduan](roles/staf-keuangan.md) | [PDF](../../output/pdf/user-guide/staf-keuangan.pdf) |

Selain `super-system`, nama profil role di panduan adalah rekomendasi. Nama
yang sama belum tentu sudah dibuat atau diberi izin pada aplikasi toko.
Penyusunan panduan ini tidak mengubah role/akun/permission database.

## Cara Memakai Panduan

- [Kategori dan merek barang](KATEGORI-MEREK.md) menjelaskan master opsional,
  pengaman referensi dan filter Barang/POS; belum masuk PDF global/per-role lama.
- Pilihan master sekarang mendukung [pencarian autocomplete](AUTOCOMPLETE-MASTER.md),
  termasuk tambah supplier/barang langsung dari draft pembelian sesuai izin.
  Tambahan ini belum digabungkan ke PDF global/per-role lama.
- Pada daftar modul, pilih **Baris per halaman** (10/25/50/100). Informasi rentang
  dan total mengikuti filter; gunakan nomor halaman atau tombol pertama,
  sebelumnya, berikutnya dan terakhir. Mengganti ukuran kembali ke halaman 1
  tanpa menghapus filter. Pilihan ini sementara, bukan perubahan default toko.
  Administrator menetapkan default di **Operasional > Umum > Jumlah baris
  default**. Isi transaksi, struk dan ringkasan dashboard tidak dibatasi oleh opsi
  tersebut. Tambahan ini belum digabungkan ke PDF global/per-role.
- Di aplikasi, klik ikon buku mengambang di kanan bawah untuk panduan halaman
  saat ini. Di POS, ikon buku berada di toolbar agar tidak menutupi pembayaran.
  F1 membuka/menutup panduan; Esc menutupnya. Panduan bergulir terpisah dan
  tidak menghapus isian atau keranjang. Tutup dialog lain terlebih dahulu
  sebelum membuka panduan. Langkah/tombol tetap mengikuti izin akun Anda.
- Latihan hanya pada lingkungan pelatihan yang disiapkan administrator, bukan
  dengan membuat transaksi coba-coba pada data toko produksi.
- Nama tombol mengikuti aplikasi. Ikon tanpa teks dapat dikenali dari tooltip
  saat pointer diarahkan ke ikon. Tombol dapat tidak muncul karena izin/status.
- Setiap tahap menjelaskan prasyarat, langkah, hasil dan pemeriksaan sebelum
  lanjut. Jangan melakukan posting hanya untuk mencoba tombol.
- Panduan ini bukan bukti printer fisik, tablet jaringan, UAT operator atau
  backup terpisah sudah disahkan; lihat [operasional](../work-items/mvp-ready/OPERASIONAL.md).
- Fitur masa depan berada di [backlog](../BACKLOG.md), bukan prosedur aktif.

## Pemeliharaan Dokumen

Setup klien QZ/printer dan scanner keyboard: [Setup perangkat](SETUP-PERANGKAT.md).

Jika label/alur berubah, ubah Markdown dan bangun ulang PDF, lalu periksa hasil
render. Command dan bukti verifikasi ada pada
[work item panduan](../work-items/user-guide/README.md).
Ringkasan in-app berada dekat page di `resources/js/pages/**/*.guide.ts` dan
harus diperbarui bersama alur/Markdown. Penambahan sheet ini tidak membangun
ulang PDF global/per-role; batas versi PDF yang tercantum di atas tetap berlaku.
