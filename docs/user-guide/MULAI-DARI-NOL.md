# Saka POS: Operasional Dari Nol Sampai Tutup Hari

Edisi 6 Desember 2026. Buku kerja untuk pemilik dan petugas toko yang baru
mulai menggunakan aplikasi. Berlaku pada source POS-v.1.1 saat buku disusun.
Tidak perlu data demo atau pengetahuan pemrograman.

## 1. Tujuan, Cara Membaca Dan Kondisi Awal

Ikuti buku ini dari atas ke bawah. Tahap persiapan dilakukan sekali; tahap
harian diulang setiap toko beroperasi. Setiap tahap memiliki hasil yang harus
dicocokkan sebelum pindah ke modul berikutnya. Jangan melompati persiapan
saldo kas dan shift hanya karena barang sudah dapat dicari di POS.

Kondisi awal yang dipakai: akun **super-system** sudah tersedia, katalog
role/permission sudah terpasang, sedangkan master, transaksi, stok dan saldo
uang belum diisi. Login menggunakan email dan password administrator yang
sudah Anda miliki. Buku ini tidak menyediakan password bawaan.

Setelah reset yang disetujui untuk latihan ini, akun petugas biasa dan
pengaturan toko/perangkat lama tidak digunakan lagi. File backup dan gambar
lama di disk tidak dihapus, tetapi tidak menjadi master aktif. Riwayat
migration dan konfigurasi minimum aplikasi tetap ada. Kertas bawaan A4,
tabel 10 baris, backup otomatis nonaktif. Ini kondisi awal, bukan bukti bahwa
printer atau jadwal backup sudah siap.

**Bedakan latihan dan operasional nyata.** Contoh bernama LAT- di buku ini
diisi sendiri hanya untuk belajar. Jika database akan dipakai toko sungguhan,
gunakan data dan nominal sebenarnya. Jangan mencampurkan contoh dengan
transaksi pelanggan nyata. Reset berikutnya tidak otomatis diizinkan.

## 2. Peta Perjalanan Dan Penanggung Jawab

```text
LOGIN SUPER-SYSTEM
  -> Identitas toko + cetak + backup + akses petugas
  -> Gudang + satuan + level pelanggan
  -> Barang + barcode + harga + pelanggan + supplier
  -> Akun kas/bank + metode bayar + saldo awal Buku Kas
  -> Stok awal ATAU pembelian barang
  -> Buka shift -> POS -> pembayaran lunas -> struk
  -> Retur barang lalu penyelesaian uang, bila diperlukan
  -> Transfer / koreksi / stock opname, bila diperlukan
  -> Cocokkan uang + stok + laporan -> tutup shift -> backup -> logout
```

| Pelaksana | Tanggung jawab utama |
| --- | --- |
| Administrator | Pengaturan, akun, role dan akses; menjaga super-system. |
| Admin master | Gudang, satuan, kategori/merek, barang, harga, pelanggan. |
| Pembelian dan gudang | Supplier, draft pembelian, pemeriksaan barang, transfer. |
| Kasir | Shift pribadi, keranjang, pembayaran, struk, hitung uang fisik. |
| Keuangan | Akun uang, saldo awal, pembayaran/refund, mutasi Buku Kas. |
| Pemilik/supervisor | Persetujuan tindakan kritis, opname, selisih dan laporan. |

Untuk latihan seorang diri, super-system dapat menjalankan seluruh tahap.
Di toko nyata gunakan akun pribadi per petugas. Bypass super-system hanya
berlaku untuk izin; stok tidak boleh minus dan checkout tetap wajib shift.
Role yang ada belum tentu memuat semua izin fitur terbaru. Administrator
memeriksa permission aktual, bukan hanya nama role.

## 3. Kenali Layar, Angka Dan Status Dokumen

1. Buka `https://pos.test` pada PC instalasi ini. Pada instalasi lain gunakan
   alamat dari administrator. Jangan melewati peringatan sertifikat.
2. Setelah login, gunakan sidebar untuk membuka modul. Menu tanpa izin
   disembunyikan. `Ctrl+K` membuka pencarian menu.
3. Ikon buku atau `F1` membuka panduan halaman. Dropdown **Shortcut** di atas
   workspace berisi pintasan operasi. Tekan `Esc` untuk menutup panel/dialog.
4. Pilihan barang, pelanggan, gudang dan supplier memakai pencarian. Ketik
   kode/nama lalu **pilih hasilnya**, bukan sekadar meninggalkan teks ketikan.
5. Pada tabel, pilih 10/25/50/100 baris dan gunakan nomor halaman atau panah
   pertama/sebelumnya/berikutnya/terakhir. Filter tetap saat ukuran diganti.

Angka memakai format Indonesia: `1` adalah satu, `1.000` adalah seribu,
`1,5` adalah satu setengah. Harga `500.000` berarti Rp500.000. Kuantitas
`0,25 Dus` bukan 25 dus dan bukan 0,25 unit. Selalu baca satuan di sampingnya.

| Status/istilah | Artinya dan pengaruhnya |
| --- | --- |
| Master | Acuan seperti barang/pelanggan; menyimpan master tidak membuat stok atau uang. |
| Draft | Rancangan yang masih dapat diperbaiki; belum memindahkan stok/uang. |
| Posted / Diterima | Dokumen sudah berpengaruh; jangan diedit atau dihapus bebas. |
| Lunas / Refund selesai | Uang transaksi sudah dicatat; tidak sama dengan hanya menyimpan draft. |
| FIFO | Biaya stok masuk terdahulu dipakai lebih dahulu per barang dan gudang. |
| Soft delete | Data mutable tertentu disembunyikan dan bisa dipulihkan; bukan pembatalan transaksi posted. |

## 4. Sekali Di Awal: Identitas, Struk Dan Backup

**Pelaksana:** administrator. **Prasyarat:** login super-system.

1. Buka **Pengaturan toko**. Isi nama toko, alamat, telepon dan pesan struk.
2. Upload logo bila ada. Atur crop dan lihat preview, terapkan, lalu simpan
   pengaturan. Crop saja belum menyimpan gambar ke toko.
3. Tentukan posisi logo struk: kiri, atas tengah, kanan, atau tanpa logo.
   Logo mengikuti pengaturan terbaru saat cetak ulang; angka dan identitas
   snapshot transaksi lama tidak ditulis ulang.
4. Buka **Operasional > Umum** dan pilih jumlah baris default tabel.
5. Di **Cetak**, pilih A4, 58 mm atau 80 mm sesuai printer. Jalankan **Uji
   cetak**; tanpa printer pilih Simpan sebagai PDF pada dialog browser.
6. Di **Backup**, coba **Backup sekarang**, lalu konfirmasi **Buat backup**.
   Tunggu status berhasil dan periksa file baru di folder `backups` project.
7. Jika ingin harian pukul 22.00 WIB, aktifkan opsi, isi `22:00`, lalu simpan.
   Administrator tetap harus menyiapkan pemicu Laravel Scheduler pada server.
   Mengaktifkan opsi saja tidak memasang cron/service dan tidak menjamin
   backup berjalan saat PC mati.

**Hasil:** identitas toko benar, contoh struk terbaca, dan backup manual
terbukti menghasilkan file. Salin backup ke media terpisah yang Anda tentukan.
Folder di PC yang sama belum melindungi dari kerusakan PC. Uji restore adalah
tugas admin di database terpisah, bukan menimpa data toko untuk mencoba.

**Perangkat opsional:** scanner mode keyboard dapat dipakai setelah dikenali
OS; lakukan tes di **Perangkat POS**. Printer label lewat QZ Tray memerlukan
driver, gateway terhubung, pilihan printer dan uji fisik. Printer struk browser
tetap dipilih melalui dialog cetak. Jangan menganggap status Terhubung berarti
label atau struk fisik sudah cocok. Perangkat tidak wajib untuk latihan ini.

## 5. Sekali Di Awal: Buat Akun Petugas

1. Buka **Identitas & Akses**. Lihat katalog Permission dan role yang tersedia.
2. Pada Role, periksa akses sesuai tugas. Jangan membuat key permission bebas
   yang tidak dikenali aplikasi. Jangan memberi super-system ke semua kasir.
3. Pada **Akses Pengguna**, tambah nama, email, password awal dan konfirmasi,
   lalu pilih role yang sesuai. Gunakan password pribadi yang kuat.
4. Sampaikan akses secara pribadi; minta petugas login sendiri dan memeriksa
   menu. Akun kasir memerlukan akses POS serta posting penjualan untuk menjual.
5. Untuk fitur baru seperti Buku Kas, opname dan review shift, periksa izin
   modul tersebut secara eksplisit. Role produksi awal tidak otomatis
   bertambah izinnya setiap fitur baru dipasang.

**Hasil:** setiap petugas masuk dengan akunnya sendiri dan hanya melihat menu
sesuai tugas. Jangan membagikan password super-system. Akun super-system aktif
terakhir dilindungi. Kasir dengan shift aktif harus menutup shift sebelum
akunnya dinonaktifkan.

**Latihan solo:** tahap pembuatan akun lain boleh ditunda. Pertahankan satu
akun yang sama saat buka shift, menahan keranjang dan menjual, supaya catatan
kepemilikan tidak membingungkan.

## 6. Siapkan Gudang, Satuan Dan Level Pelanggan

**Urutan ini wajib sebelum membuat barang dan pelanggan.**

1. Buka **Gudang**, buat kode `UTAMA`, nama **Gudang Utama**, status aktif.
   Untuk latihan transfer buat satu lagi: kode `CAD`, nama **Gudang Cadangan**.
   Satu transaksi tetap memakai satu gudang, bukan mencampur dua gudang.
2. Buka **Satuan**, buat Unit, Dus, Meter dan Rol; semuanya aktif.
3. Buka **Level pelanggan**, buat Eceran, Grosir dan Installer bila sesuai
   toko CCTV. Untuk usaha lain boleh bernama Reguler, Member, Reseller, dan
   seterusnya. Installer bukan level yang wajib ada.
4. Tentukan level yang akan benar-benar dipakai sebelum melengkapi harga.
   Menambah level aktif kemudian berarti harga barang/satuan perlu dilengkapi
   untuk level baru itu juga.

**Penting:** master satuan belum berisi konversi umum. Isi 1 Dus ditentukan
**per barang**: kamera bisa 4 Unit/Dus, barang lain bisa 12 Unit/Dus. Satuan
dasar barang tidak dapat diganti setelah barang dibuat. Satuan yang sudah
dipakai barang tidak boleh dihapus atau dinonaktifkan.

**Hasil:** dua gudang, empat satuan dan level yang dibutuhkan tersedia pada
pencarian form berikutnya. Tidak ada stok atau uang yang bertambah.

## 7. Siapkan Barang, Barcode, Gambar Dan Harga

**Prasyarat:** gudang/satuan/level siap. Kategori dan merek bersifat opsional;
bila ingin dipakai, buat dahulu di master masing-masing.

1. Buka **Barang > Tambah barang**. Isi SKU unik dan nama yang mudah dicari.
2. Pilih satuan dasar. Tambahkan satuan kemasan dan isi konversi ke dasar.
3. Masukkan barcode pabrikan jika ada. Barcode Unit dan Dus harus berbeda
   supaya scan tidak mengambil satuan/harga yang salah. Jika belum ada, gunakan
   fasilitas buat barcode internal dan cetak label sesuai kebutuhan.
4. Upload satu gambar utama bila ada. Crop, lihat preview, terapkan, kemudian
   simpan barang. Kompresi tetap berjalan; gambar bukan syarat ada stok.
5. Isi **seluruh** harga jual untuk kombinasi satuan jual dan level aktif.
   Harga harus positif. Pada barang baru yang belum pernah dibeli, isi manual.
6. Simpan dan buka kembali untuk mencocokkan satuan, konversi, barcode dan harga.

Untuk latihan, buat dua barang berikut. Harga ini contoh, bukan rekomendasi
harga toko. Semua kombinasi diisi jika memakai tiga level di bab sebelumnya.

| Barang / SKU | Dasar dan kemasan | Eceran | Grosir | Installer |
| --- | --- | --- | --- | --- |
| Kamera Latihan 2MP / LAT-KAM, Unit | Dasar Unit | Rp500.000 | Rp475.000 | Rp450.000 |
| Kamera yang sama, Dus | 1 Dus = 4 Unit | Rp2.000.000 | Rp1.900.000 | Rp1.800.000 |
| Kabel NYM Latihan / LAT-NYM, Meter | Dasar Meter | Rp15.000 | Rp14.000 | Rp13.500 |
| Kabel yang sama, Rol | 1 Rol = 100 Meter | Rp1.500.000 | Rp1.400.000 | Rp1.350.000 |

Contoh barcode internal berbeda untuk tiap satuan: jangan menempel label Dus
di barang satuan. Uji scan ke kolom barcode/pencarian sebelum bertransaksi.
Scanner tidak menambah stok hanya karena barcode terbaca.

**Cara membaca harga beli dan jual:** harga beli masuk pada pembelian, bukan
otomatis menjadi harga jual. Pembelian diterima membuat biaya stok/FIFO. POS
membaca harga jual tersimpan menurut pelanggan dan satuan, bukan menurut
berapa banyak barang dibeli pelanggan saat itu.

Setelah ada pembelian diterima, **Edit barang > Markup dari biaya beli (%)**
dapat membantu menghitung usulan dari harga beli terakhir seluruh gudang.
Pilih **Hitung usulan**, periksa sumber/hasil, **Terapkan ke form**, sesuaikan
lalu **Simpan barang**. Tidak otomatis mengubah harga lama. Markup 20% atas
biaya Rp300.000 menghasilkan Rp360.000, bukan margin 20%. HPP realisasi tetap
FIFO, sehingga biaya acuan usulan harga tidak selalu sama dengan HPP penjualan.
Untuk menjaga angka latihan buku ini, **jangan terapkan usulan ke harga contoh**.

## 8. Buat Pelanggan Dan Supplier

1. Buka **Pelanggan**. Tambah kode `UMUM`, nama **Pelanggan Eceran**, pilih
   level Eceran aktif. Kontak/alamat boleh kosong untuk pelanggan umum.
2. Untuk mencoba harga berbeda nanti, boleh buat pelanggan Grosir/Installer.
   Setiap pelanggan wajib memiliki tepat satu level aktif.
3. Buka **Supplier**, buat `LAT-SUP`, nama **Supplier Latihan CCTV**, aktif.
   Kontak/alamat opsional. Untuk transaksi nyata gunakan identitas sebenarnya.
4. Cari kembali data yang disimpan. Hindari pelanggan/supplier ganda karena
   ejaan yang berbeda. Master berstatus nonaktif tidak dipakai transaksi baru.

Pada POS, Gudang Utama dipilih otomatis bila hanya satu yang cocok dengan
nama tersebut. Pelanggan Eceran dipilih otomatis bila hanya satu pelanggan
aktif berlevel Eceran. Jika ada beberapa yang cocok, **pilih sendiri**; aplikasi
tidak boleh menebak pembeli. Selalu periksa keduanya sebelum memindai barang.

**Hasil:** nama supplier tersedia pada pembelian dan pelanggan tersedia di POS.
Level pelanggan menghubungkan pembeli dengan matriks harga barang.

## 9. Siapkan Kas, Bank, Metode Bayar Dan Uang Awal

**Ini berbeda dari stok awal barang.** Akun kas/bank adalah tempat pencatatan
uang; metode bayar menentukan uang transaksi masuk/keluar ke akun mana.

1. Buka **Kas dan bank**. Buat akun **Laci Kasir 1** berjenis Kas dan
   **Bank Operasional** berjenis Bank, keduanya aktif.
2. Buka **Metode pembayaran**. Buat **Tunai Laci 1** berjenis Tunai yang
   mengarah ke Laci Kasir 1. Buat **Transfer Bank** berjenis Transfer yang
   mengarah ke Bank Operasional. Tambah Debit bila benar-benar dipakai.
3. Buka **Buku Kas > Saldo awal**. Pilih akun kas, tanggal mulai hari latihan,
   dan uang yang sudah ada **sebelum transaksi awal hari tersebut**.
4. Ulangi untuk bank. Akun yang belum memiliki saldo awal bukan berarti nol.
   Saldo awal ditetapkan satu kali; jangan membuatnya ulang setiap hari/shift.

**Angka latihan buku ini:** Laci Kasir 1 Rp500.000 dan Bank Operasional
Rp10.000.000. Tanggal mulai sama dengan hari Anda menjalankan latihan, sebelum
penjualan/pembelian pertama. Jangan pakai nominal contoh pada pembukuan nyata.

Pembayaran dari modul penjualan, pembelian dan retur masuk ke Buku Kas
otomatis sejak tanggal mulai. Jangan dicatat lagi sebagai mutasi manual.
Transaksi sebelum tanggal mulai tetap menjadi histori tetapi tidak ikut
saldo berjalan. Saldo minus adalah peringatan untuk diperiksa, bukan pemblokir
pembayaran. Berbeda dengan stok yang **tidak boleh minus**.

**Hasil:** saldo kas Rp500.000 dan bank Rp10.000.000; total Rp10.500.000.
Laci siap dipilih saat membuka shift. Membuka shift nanti tidak menambah
pemasukan atau menggandakan uang awal ini.

## 10. Sediakan Stok: Pilih Sumber Yang Benar

Ada dua pintu stok masuk. Gunakan sesuai kenyataan, bukan keduanya untuk
barang fisik yang sama.

| Kondisi barang | Yang digunakan | Pengaruh uang |
| --- | --- | --- |
| Sudah dimiliki sebelum memakai POS | Stok awal, lalu posting | Tidak mencatat pembayaran. |
| Baru dibeli saat operasional | Order Pembelian, terima dan bayar | Ada pengeluaran ke supplier. |

**Latihan stok awal kabel:**

1. Buka **Stok > Stok awal**, buat draft untuk Gudang Utama.
2. Pilih Kabel NYM Latihan, satuan Rol, jumlah `1`, harga pokok `1.000.000`
   per Rol. Harga pokok bukan harga jual Rp1.500.000/Rol.
3. Simpan, periksa, lalu posting stok awal.
4. Buka Saldo stok/Kartu stok: kabel menjadi **100 Meter** dengan nilai
   **Rp1.000.000**. Kas dan bank tidak berubah.

Stok awal hanya sekali per pasangan barang dan gudang. Konversi 100 Meter/Rol
bukan stok otomatis. Jangan buat stok awal kamera pada latihan ini, karena
kamera akan masuk lewat pembelian berikutnya.

**Hasil:** kabel 100 Meter, kamera 0 Unit. Jika tidak cocok, periksa satuan,
gudang dan status posting sebelum menjual atau mengoreksi.

## 11. Pembelian Sampai Stok Dan Pembayaran Berhasil

**Prasyarat:** supplier, barang, gudang, akun/metode bayar dan uang bank siap.

1. Buka **Order Pembelian > Tambah draft**. Pilih Supplier Latihan CCTV dan
   Gudang Utama melalui autocomplete.
2. Tambahkan Kamera Latihan, pilih Dus, jumlah `2`, harga beli `1.200.000`
   **per Dus**. Total harus **Rp2.400.000**.
3. Simpan draft. Catat nomor dokumen. Draft belum menambah 8 Unit kamera dan
   belum mengeluarkan uang. Anda boleh memeriksa saldo untuk membuktikannya.
4. Cocokkan seluruh fisik dengan draft: dua dus, setiap dus empat unit, kondisi
   dan harga benar. Penerimaan sekarang penuh satu kali, bukan parsial.
5. Pilih **Terima dan bayar** sesuai izin. Pilih Transfer Bank dan nominal
   Rp2.400.000. Konfirmasi **Catat pembayaran** sekali, lalu tunggu hasilnya.
6. Pastikan dokumen **Diterima/Lunas**, kartu stok menunjukkan kamera masuk
   8 Unit, dan riwayat pembayaran menunjukkan keluar Rp2.400.000.

**Hasil:** kamera 8 Unit di Utama; Bank Operasional Rp7.600.000; laci tetap
Rp500.000. Biaya stok kamera Rp300.000/Unit. Menyimpan harga jual barang tidak
mengubah biaya ini. Jangan mencatat pengeluaran pembelian lagi di Buku Kas.

Jika ada dokumen lama berstatus Diterima tetapi pembayaran Belum dicatat,
gunakan **Bayar pembelian**, bukan menerima ulang stok. Dokumen posted tidak
boleh diedit bebas. Jika respons terputus, periksa/pulihkan hasil transaksi
yang sama sebelum menyerahkan uang atau membuat dokumen baru.

## 12. Mulai Hari Kasir: Buka Shift

1. Login sebagai kasir yang akan melayani. Untuk latihan solo tetap gunakan
   akun super-system yang sama dari awal sampai tutup shift.
2. Buka **POS**, klik **Buka shift**, pilih **Laci Kasir 1**.
3. Periksa modal yang dibaca dari Buku Kas: **Rp500.000**. Klik **Mulai shift**.
4. Pastikan status **Shift aktif**. Pilih Gudang Utama dan Pelanggan Eceran.
   Periksa default; jangan mengandalkannya tanpa membaca.

Satu kasir hanya punya satu shift aktif; satu laci juga hanya boleh dipakai
satu shift aktif. Semua checkout baru wajib shift, termasuk seluruh pembayaran
non-tunai. Metode Tunai harus terhubung ke laci shift tersebut. Jika ada dua
kasir bersamaan, siapkan dua akun laci dan metode tunai masing-masing.

Modal shift bukan isian pendapatan baru. Jika uang kembalian perlu ditambah,
catat transfer Buku Kas yang benar. Jangan menambah saldo awal kedua kali.
Reload browser bukan cara menutup shift dan bukan jaminan menyimpan keranjang.

## 13. Penjualan Pertama: Cari, Periksa, Bayar, Cetak

**Latihan A: Eceran membeli dua kamera.**

1. Pastikan gudang Utama dan pelanggan berlevel Eceran.
2. Pada pencarian barang ketik minimal tiga karakter nama/SKU dan tunggu
   hasil. Atau scan barcode lalu Enter; scan mencari barcode tepat tanpa harus
   mengetik tiga huruf. Filter kategori/merek hanya membatasi katalog.
3. Tambahkan Kamera Latihan **2 Unit**, bukan 2 Dus. Harga harus Rp500.000
   per Unit; total Rp1.000.000. Stok tersedia 8 Unit.
4. Biarkan diskon/pajak kosong atau nol untuk mengikuti latihan ini. Jika
   digunakan nyata, periksa nominal/persen dan total sebelum menerima uang.
5. Klik **Periksa keranjang**. Valid berarti siap dibayar, **belum** penjualan.
   Mengubah pelanggan, barang, satuan atau jumlah mengharuskan pemeriksaan lagi.
6. Buka **Pembayaran**, pilih Tunai Laci 1, isi uang diterima **Rp1.100.000**.
   Tagihan Rp1.000.000 dan kembalian harus **Rp100.000**.
7. Klik **Bayar dan posting** sekali. Tunggu nomor invoice dan bukti tampil.
8. Serahkan kembalian, lalu cetak atau Simpan sebagai PDF. Logo mengikuti
   pengaturan toko. Cetak batal/gagal tidak membatalkan transaksi.

**Hasil A:** kamera Utama 6 Unit; laci Rp1.500.000; bank Rp7.600.000.
Uang masuk bersih Rp1.000.000, bukan Rp1.100.000. Sistem memakai stok dan FIFO
serta mencatat pembayaran bersama. Tidak perlu memotong stok manual.

Pembayaran gabungan diperbolehkan dan harus lunas. Maksimal satu baris Tunai;
hanya tunai yang boleh lebih bayar dan menghasilkan kembalian. Transfer/Debit
tidak boleh melebihi tagihan tersisa. Contoh: tagihan Rp100.000, Transfer
Rp60.000 + Tunai Rp50.000 menghasilkan kembalian Rp10.000. **Contoh ini tidak
perlu diposting** jika ingin saldo latihan utama tetap sama.

## 14. Penjualan Kedua Dan Keranjang Tertahan

**Latihan B: Eceran membeli 2,5 Meter kabel lewat transfer.**

1. Mulai keranjang baru, pelanggan Eceran dan Gudang Utama tetap diperiksa.
2. Tambahkan Kabel NYM Latihan dengan satuan Meter, jumlah `2,5`.
   Total harus **Rp37.500**, bukan harga satu Rol.
3. Untuk mempelajari jeda transaksi, klik **Tahan**, isi penanda bila diminta,
   lalu pastikan masuk daftar **Tertahan**. Belum ada stok/uang yang berubah.
4. Panggil keranjang milik Anda dari **Tertahan**. Harga dan stok diperiksa
   ulang. Tahan tidak memesan/reservasi stok; penjualan lain masih dapat
   menghabiskan barang. Keranjang tidak dapat dialihkan ke kasir lain.
5. Periksa keranjang, pilih Transfer Bank Rp37.500, **Bayar dan posting**.
   Kembalian nol. Pastikan bukti kedua tampil dan keranjang tertahan selesai.

**Hasil B:** kabel 97,5 Meter; kamera tetap 6 Unit; bank **Rp7.637.500**;
laci **Rp1.500.000**. Dua invoice berjumlah **Rp1.037.500** sebelum retur.

Jika keranjang tertahan tidak jadi dibeli, batalkan melalui daftar yang
tersedia; jangan membayarnya hanya untuk menghilangkan daftar. Jika browser
menunjukkan status pembayaran belum pasti, gunakan pemulihan permintaan yang
sama dan periksa riwayat. Jangan membuat transaksi kedua dari dua tab.

## 15. Riwayat Dan Cetak Ulang Tanpa Menjual Lagi

1. Buka **Riwayat Penjualan**. Cari nomor invoice atau gunakan filter tanggal,
   gudang dan pelanggan. Pastikan periode WIB benar.
2. Buka detail, cocokkan satuan, kuantitas, harga, pembayaran dan kembalian.
3. Gunakan cetak ulang jika struk hilang/gagal. Ini tidak mengurangi stok atau
   mencatat uang lagi. Jangan membuat penjualan baru untuk mencetak bukti.
4. Kasir tanpa izin melihat semua hanya melihat transaksi sendiri. Pemegang
   izin lihat semua dapat memeriksa kasir lain.

Nama/alamat/angka invoice memakai snapshot transaksi asal. Mengubah master
setelahnya tidak menulis ulang invoice. Logo dan posisi logo memakai pengaturan
terbaru saat bukti dimuat. Ringkasan dashboard bukan pengganti bukti transaksi.

## 16. Retur Pelanggan: Barang Dulu, Uang Kemudian

Gunakan hanya bila barang benar-benar dikembalikan. Alur sekarang menerima
barang **layak jual** ke gudang invoice asal; barang rusak/karantina belum
memiliki alur khusus. Jangan menaikkan stok jual untuk barang rusak.

**Latihan C: satu kamera dari invoice A dikembalikan.**

1. Buka **Retur Penjualan**, tambah draft, pilih invoice A yang berisi dua
   kamera. Pilih baris kamera dan jumlah **1 Unit**, isi catatan.
2. Periksa harga asal dan sisa jumlah yang boleh diretur. Simpan draft.
3. Petugas berizin klik **Terima barang retur** setelah memeriksa fisik.
   Kamera Utama menjadi **7 Unit**. Ini belum berarti refund selesai.
4. Pilih **Refund**, periksa nominal otomatis **Rp500.000**. Pilih Tunai
   Laci 1 dengan total tepat Rp500.000, lalu konfirmasi sekali.
5. Pastikan refund selesai dan pembayaran keluar terlihat di riwayat/Buku Kas.

**Hasil C:** kamera 7 Unit; laci **Rp1.000.000**; bank Rp7.637.500.
FIFO retur menggunakan biaya penjualan asal, dengan layer baru saat diterima.
Invoice asal tetap ada; jangan menghapus atau mengganti jumlah invoice A.

Nominal refund mengikuti nilai bersih baris asal, termasuk alokasi
diskon/pajak, bukan harga barang sekarang. Retur sebagian memakai pembulatan
yang dijaga sistem; penyelesaian terakhir mengambil sisa agar tidak melebihi
nilai asal. Nominal nol diselesaikan **Tanpa pengembalian uang**, bukan membuat
baris pembayaran nol. Metode refund boleh berbeda dari pembayaran asal.

## 17. Retur Supplier: Serah Barang Lalu Terima Uang

**Latihan D: kembalikan satu kamera dari pembelian dua Dus.**

1. Buka **Retur Pembelian**, buat draft dari pembelian pada bab 11.
2. Pilih baris kamera asal dengan satuan Dus. Isi **0,25 Dus**, yaitu
   **1 Unit** karena satu Dus berisi empat Unit. Bukan 1 Dus.
3. Simpan draft, periksa stok dan sumber penerimaan, lalu pilih **Posting
   serah barang** ketika barang diserahkan. Kamera Utama menjadi **6 Unit**.
4. Untuk pembelian asal yang sudah lunas, pilih **Terima uang supplier**.
   Nominal otomatis dari nilai beli asal adalah **Rp300.000**.
5. Setelah uang diterima, pilih Transfer Bank Rp300.000 dan konfirmasi.
   Pastikan **Uang diterima penuh** serta riwayat pembayaran masuk benar.

**Hasil D:** kamera 6 Unit; bank **Rp7.937.500**; laci Rp1.000.000.
Menerima uang tidak memotong stok kedua kali. Jumlah tidak boleh melebihi
sisa penerimaan asal. Stok dari sumber lain tidak otomatis menggantikan stok
sumber pembelian tersebut. Jika posting ditolak, periksa asal dan sisa stok,
jangan menambah stok palsu agar retur dapat dipaksakan.

Uang kembali supplier dihitung dari harga beli snapshot, bukan HPP FIFO saat
retur, bukan harga jual. Penerimaan sekarang penuh sekali tanpa kredit supplier
atau cicilan. Nilai nol diselesaikan tanpa membuat pembayaran nol.

## 18. Transfer Gudang Dan Periksa Stok Minimum

**Latihan E: pindahkan dua kamera dari Utama ke Cadangan.**

1. Buka **Transfer Antar-Gudang**, tambah draft. Asal Gudang Utama dan tujuan
   Gudang Cadangan, harus berbeda.
2. Pilih Kamera Latihan, Unit, jumlah `2`. Simpan dan cocokkan fisik.
3. Pilih **Posting transfer** saat pemindahan benar-benar dilakukan.
4. Periksa kedua kartu stok: Utama **4 Unit**, Cadangan **2 Unit**. Total
   toko tetap 6 Unit; biaya asal terjaga dan tidak ada perubahan kas/bank.

Alur ini langsung memindahkan seluruh isi, bukan pengiriman transit atau
penerimaan bertahap. Draft saja tidak memindahkan barang. Jika transfer salah
dan sudah posted, minta supervisor menentukan koreksi audited yang benar.

**Stok minimum opsional:** buka Stok minimum, pilih barang/gudang dan batas.
Contoh kamera di Utama minimum `3 Unit`, aktif. Peringatan berlaku jika saldo
**kurang dari atau sama dengan** minimum. Saat saldo 4 belum rendah; jika
menjadi 3 akan muncul. Batas 0 dapat menandai habis. Pasangan yang belum diatur
tidak diperingatkan. Peringatan tidak membuat pembelian dan tidak memblokir POS.

## 19. Stock Opname Dan Koreksi Selisih

Jangan melakukan koreksi tanpa menelusuri kartu stok. Bedakan koreksi cepat
atas selisih yang sudah disahkan dengan sesi opname yang menghentikan mutasi
gudang sementara. **Jangan jalankan keduanya untuk selisih fisik yang sama.**

**Latihan F: fisik kamera di Utama ternyata tiga Unit, sistem empat Unit.**

1. Selesaikan transaksi gudang yang berjalan; koordinasikan dengan petugas.
2. Buka **Stock opname**, pilih Gudang Utama dan mulai sesi. Selama sesi aktif,
   transaksi yang mengubah stok gudang tersebut ditahan, termasuk penjualan,
   penerimaan, transfer, retur barang dan koreksi biasa.
3. Hitung semua baris sesi dalam satuan dasar. Kamera isi fisik **3 Unit**;
   kabel isi **97,5 Meter** sesuai latihan. Kosong berarti belum dihitung;
   isi 0 bila benar-benar habis. Scan membantu menemukan baris, bukan menambah
   jumlah fisik otomatis.
4. **Simpan hitung**, lalu ajukan review setelah semua baris terisi.
5. Supervisor memeriksa: kamera selisih **kurang 1 Unit**, kabel selisih nol.
   Jika benar, pilih **Posting hasil** dengan alasan.
6. Periksa saldo: kamera Utama **3 Unit**, Cadangan **2 Unit**, kabel Utama
   **97,5 Meter**. Gudang Utama dapat bertransaksi kembali.

Selisih kurang memakai biaya FIFO existing. Jika fisik lebih dari sistem,
supervisor wajib mengisi harga pokok positif **per satuan dasar** untuk setiap
selisih tambah. Tidak ada selisih berarti tidak ada mutasi untuk baris itu.
Hitung ulang memerlukan alasan dan gudang tetap ditahan. Jika tidak dilanjutkan,
batalkan sesi dengan alasan; jangan membiarkan gudang terkunci tanpa petugas.

Alternatif **Koreksi stok** di halaman Stok: pilih tambah/kurangi dan masukkan
jumlah **selisih**, bukan saldo fisik akhir. Sistem 4, fisik 3 berarti kurangi
1. Alternatif ini tidak perlu dijalankan dalam latihan karena opname sudah
mengoreksi selisih yang sama. Opname/koreksi tidak membuat pembayaran uang.

## 20. Buku Kas Untuk Biaya Dan Transfer Uang

Pembayaran penjualan/pembelian/retur sudah tercatat dari modul asal. Gunakan
Buku Kas manual hanya untuk kejadian uang lain yang memang belum dicatat.

**Latihan G: biaya operasional Rp50.000 dari laci.**

1. Buka **Buku Kas > Catat mutasi**, pilih Pengeluaran operasional.
2. Pilih Laci Kasir 1, nominal Rp50.000, tanggal latihan dan keterangan
   misalnya Biaya transport toko. Periksa, lalu catat sekali.
3. Saldo laci menjadi **Rp950.000**. Tidak ada stok yang berubah.

**Latihan H: pindahkan Rp100.000 dari bank ke laci.**

1. Setelah perpindahan uang benar-benar dilakukan, pilih **Transfer antar-akun**.
2. Asal Bank Operasional, tujuan Laci Kasir 1, Rp100.000, tanggal dan alasan.
3. Simpan sekali. Bank menjadi **Rp7.837.500**, laci **Rp1.050.000**.
   Transfer internal bukan pendapatan/biaya dan tidak mengubah total uang toko.

Jika mutasi manual salah, gunakan **Balik mutasi** dengan alasan setelah
disetujui; baris asal tetap ada dan baris lawan dibuat. Transfer dibalik pada
dua akun. Jangan mencatat pembalik di latihan ini jika angka akhir ingin tetap
sama. Pembayaran dari modul lain dikoreksi lewat alur modul asal, bukan tombol
pembalik Buku Kas. Jika hasil belum pasti, ulangi pengiriman yang sama, bukan
membuat mutasi pengganti.

## 21. Cocokkan Hasil Seluruh Latihan

Semua angka berikut berlaku jika bab latihan A-H dijalankan **tepat sekali**,
tanpa transaksi tambahan, tanpa diskon/pajak, dengan harga/satuan yang ditulis.
Catat nomor dokumen nyata pada lembar kerja Anda; nomor dihasilkan aplikasi.

| Setelah tahap | Kamera Utama | Kamera Cadangan | Kabel Utama | Laci Kasir 1 | Bank Operasional |
| --- | --- | --- | --- | --- | --- |
| Master + saldo uang awal | 0 | 0 | 0 | Rp500.000 | Rp10.000.000 |
| Stok awal kabel | 0 | 0 | 100 m | Rp500.000 | Rp10.000.000 |
| Pembelian diterima/lunas | 8 | 0 | 100 m | Rp500.000 | Rp7.600.000 |
| A: jual 2 kamera tunai | 6 | 0 | 100 m | Rp1.500.000 | Rp7.600.000 |
| B: jual 2,5 m kabel transfer | 6 | 0 | 97,5 m | Rp1.500.000 | Rp7.637.500 |
| C: retur/refund 1 kamera | 7 | 0 | 97,5 m | Rp1.000.000 | Rp7.637.500 |
| D: retur/uang supplier 1 kamera | 6 | 0 | 97,5 m | Rp1.000.000 | Rp7.937.500 |
| E: transfer 2 kamera | 4 | 2 | 97,5 m | Rp1.000.000 | Rp7.937.500 |
| F: opname kurang 1 kamera | 3 | 2 | 97,5 m | Rp1.000.000 | Rp7.937.500 |
| G: biaya operasional | 3 | 2 | 97,5 m | Rp950.000 | Rp7.937.500 |
| H: transfer uang ke laci | 3 | 2 | 97,5 m | Rp1.050.000 | Rp7.837.500 |

Angka kamera pada tabel adalah Unit. Biaya kamera Rp300.000/Unit dan kabel
Rp10.000/Meter. Nilai persediaan akhir **Rp2.475.000**: kamera lima Unit
Rp1.500.000 + kabel 97,5 Meter Rp975.000.

Total kas/bank akhir **Rp8.887.500**. Ini bukan laba: modal uang awal, pembelian,
penjualan, refund dan biaya sudah bercampur di saldo. Saldo Buku Kas harus
dicocokkan lagi dengan fisik dan bukti bank.

**Gunakan ringkasan dengan benar:** penjualan dua invoice **Rp1.037.500**
sebelum retur; pembelian diterima **Rp2.400.000**; refund pelanggan Rp500.000;
uang kembali supplier Rp300.000. Arus pembayaran dari transaksi tersebut
masuk **Rp1.337.500**, keluar **Rp2.900.000**, selisih **keluar Rp1.562.500**.
Mutasi biaya Rp50.000 dan transfer internal dibaca di Buku Kas, bukan dianggap
bagian angka pembayaran invoice pada laporan. Jangan menyamakan selisih
pembayaran dengan saldo rekening atau laba.

Jika satu angka berbeda, berhenti pada tahap pertama yang berbeda. Cocokkan
nomor, gudang, satuan, pelanggan, status posted dan metode/akun. Jangan memakai
koreksi stok atau pemasukan manual hanya untuk membuat hasil tampak sama.

## 22. Tutup Shift Dan Sahkan Selisih

1. Pastikan seluruh pembayaran sudah berstatus pasti; periksa keranjang
   tertahan yang masih perlu diteruskan atau dibatalkan.
2. Di POS klik **Shift aktif**. Periksa modal, penjualan tunai bersih,
   non-tunai, arus kas lain dan saldo seharusnya.
3. Hitung uang fisik laci. Pada akhir latihan yang tidak memiliki selisih,
   uang terhitung **Rp1.050.000**. Non-tunai tidak dihitung sebagai uang laci.
4. Isi **Uang fisik terhitung**, lalu **Tutup shift**. Laci dan kasir dilepas
   untuk shift berikutnya. Jangan logout saja sambil meninggalkan shift aktif.
5. Jika fisik berbeda, alasan selisih wajib diisi. Contoh hipotetis fisik
   Rp1.049.000 dibanding sistem Rp1.050.000 berarti kurang Rp1.000. Shift boleh
   ditutup, tetapi berstatus **Menunggu review**.
6. Supervisor membuka **Shift Kasir**, membaca rincian dan alasan, mengisi
   catatan, lalu **Sahkan review**. Jika perlu koreksi uang, catat mutasi Buku
   Kas yang disetujui terpisah. Review tidak otomatis menambah/mengurangi uang.

Shift yang ditutup tidak diedit, dihapus atau dibuka kembali. Perubahan uang
setelahnya tidak menulis ulang snapshot penutupan. Modal shift berikutnya
mengambil saldo Buku Kas terkini, **bukan mengisi saldo awal baru**.

## 23. Laporan, Audit Dan Penutupan Hari

1. **Kasir:** cocokkan invoice, pembayaran dan kembalian. Catat transaksi yang
   belum pasti; gunakan pemulihan, jangan menerima uang dua kali.
2. **Keuangan:** pada Buku Kas pilih tiap akun/periode, periksa saldo sebelum
   periode, masuk, keluar dan saldo akhir. Cocokkan fisik/bukti bank. Gunakan
   Riwayat Pembayaran untuk menelusuri uang transaksi dan nomor sumber.
3. **Gudang:** baca Saldo/Kartu stok dan stok minimum. Pastikan tidak ada sesi
   opname tertinggal atau draft yang dianggap sudah posted.
4. **Pemilik:** Dasbor menampilkan penjualan hari ini, minggu kalender
   Senin-Minggu dan bulan kalender tanggal pertama-terakhir, seluruhnya WIB
   dan sebelum retur. Klik Muat ulang bila perlu. Chart operasional tetap
   memakai ringkasan harian, bukan otomatis chart mingguan/bulanan.
5. Untuk periode/gudang tertentu buka **Laporan Operasional**. Filter tanggal
   menggunakan waktu posting; stok pada laporan adalah posisi sekarang,
   **bukan** saldo historis pada tanggal akhir laporan. Arus pembayaran di
   laporan mencakup seluruh gudang; perhatikan label sebelum membandingkan.
6. Jika perlu mengetahui siapa mengubah master/posting, buka **Log Aktivitas**
   sesuai izin. Audit dibaca saja; bukan pengganti kartu stok atau Buku Kas.
7. Setelah transaksi berhenti, buat **Backup sekarang**, pastikan berhasil
   dan file ada. Simpan salinan terpisah sesuai tanggung jawab admin.
8. Serahkan nomor masalah/draft/pembayaran yang belum selesai, lalu logout.

**Esok hari:** login pribadi, periksa saldo dan ketersediaan, siapkan laci,
buka shift baru dan mulai penjualan. Jangan membuat ulang master, saldo awal
kas, atau stok awal harian. Pembelian baru tetap lewat pembelian; penambahan
uang tetap melalui transaksi/transfer yang benar.

## 24. Lembar Checklist Dan Jika Terjadi Kendala

Gunakan kotak berikut sebagai catatan manual, bukan status otomatis aplikasi.

- [ ] Login super-system berhasil; nama toko, cetak dan backup diperiksa.
- [ ] Akun petugas dan akses sesuai tugas, tidak berbagi super-system.
- [ ] Gudang, satuan, level dan matriks harga lengkap.
- [ ] Barcode/satuan, pelanggan dan supplier cocok.
- [ ] Kas/bank/metode sudah terhubung; saldo awal per akun benar.
- [ ] Stok fisik dari stok awal/pembelian tidak dihitung dua kali.
- [ ] Shift aktif sebelum checkout; kedua invoice latihan punya bukti.
- [ ] Retur barang dan uang masing-masing selesai, bukan draft saja.
- [ ] Transfer/opname selesai; saldo akhir dicocokkan dengan bab 21.
- [ ] Biaya dan transfer uang tidak menggandakan pembayaran transaksi.
- [ ] Uang fisik dihitung, shift ditutup, selisih direview bila ada.
- [ ] Laporan/audit diperiksa; backup dan salinan terpisah tersedia; logout.

| Kendala | Tindakan aman |
| --- | --- |
| Menu/tombol hilang atau 403 | Periksa izin, akun aktif dan status dokumen bersama admin. Jangan meminjam akun petugas lain. |
| Barang belum muncul di POS | Periksa aktif, harga/satuan, gudang, kategori/merek dan ketik minimal tiga karakter. |
| Harga tidak sesuai | Periksa pelanggan/level dan satuan; bukan mengubah konversi untuk mengakali harga. |
| Tidak dapat membuka shift | Pastikan akun kas aktif, saldo awal ada dan laci/kasir tidak dipakai shift lain. |
| Stok ditolak walau fisik ada | Periksa gudang, satuan, status penerimaan dan opname aktif; stok gudang lain tidak otomatis dipakai. |
| Bayar/posting menggantung | Jangan buat dokumen baru. Periksa hasil/pemulihan/riwayat dengan kunci yang sama sebelum bertindak. |
| Struk tidak keluar | Cetak ulang invoice yang sudah ada. Jangan ulang penjualan. |
| Dokumen posted salah | Catat nomor dan hubungi supervisor; retur/koreksi audited, bukan edit database. |
| Backup otomatis belum jalan | Periksa status scheduler bersama admin; opsi jam bukan bukti pemicu server sudah berjalan. |

**Batas fitur buku ini:** belum mencakup transaksi tempo/piutang, penerimaan
pembelian parsial, kredit supplier, retur barang rusak/karantina, serial/garansi
atau akuntansi penuh. Fitur yang sudah ada meliputi Buku Kas, shift, keranjang
tertahan, opname dan stok minimum; jangan memakai daftar batas di PDF lama
sebagai gambaran versi sekarang.

**Pegangan terpenting:** master dahulu, sediakan stok dan uang secara benar,
buka shift, transaksi sampai bukti, koreksi melalui alur resmi, cocokkan hasil,
tutup shift dan backup. Simpan draft tidak sama dengan selesai operasional.
