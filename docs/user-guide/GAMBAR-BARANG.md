# Gambar Dan Barcode Barang

Panduan tambahan untuk admin master dan kasir. Satu barang boleh memiliki satu
gambar utama; barang tanpa gambar tetap dapat digunakan.

## Admin Master: Memasang Gambar

1. Buka **Barang**, lalu **Tambah barang** atau ikon **Edit**.
2. Lengkapi data, satuan dan harga seperti biasa.
3. Pada **Gambar utama**, pilih file JPG, PNG atau WebP. Maksimal 2 MB dan
   4096 x 4096 piksel. Gambar pilihan muncul sebagai preview.
4. Bila perlu dipotong, klik ikon **Potong gambar**. Pilih rasio Asli, 1:1,
   4:3 atau 3:4. Geser gambar atau gunakan slider posisi dan Zoom sambil
   memeriksa preview. Slider juga dapat diatur dengan tombol panah keyboard.
5. Klik **Terapkan crop** untuk memasukkan hasil ke form, atau **Batal crop**
   untuk mempertahankan file sebelum crop. **Atur ulang crop** mengembalikan
   zoom dan posisi untuk rasio yang dipilih. Crop ulang tetap memakai sumber
   upload awal selama form yang sama masih terbuka.
6. Klik **Simpan** setelah crop ditutup. Periksa thumbnail pada daftar barang.

Crop opsional: tanpa membuka crop, gambar dapat disimpan seperti biasa.
Terapkan crop belum menyimpan barang ke server; tombol Simpan ditahan selama
crop terbuka. Foto tersimpan lama perlu dipilih ulang dari file untuk dipotong.

Upload/ganti gambar membuat pratinjau WebP terkompresi, maksimal 640 x 640
tanpa memotong atau membesarkan foto kecil. Master dan POS memakai pratinjau
ini; file upload (hasil crop jika diterapkan) tetap disimpan di server. Sumber
sebelum crop tidak diunggah terpisah. Gambar lama tanpa pratinjau
tetap dapat dibaca dan tidak diubah massal; unggah ulang untuk memakai kompresi.

Untuk mengganti gambar, edit barang dan pilih file baru, lalu Simpan. Untuk
menghapus gambar, klik ikon tempat sampah pada bagian gambar lalu Simpan.
Ikon panah balik membatalkan perubahan gambar sebelum disimpan. Tombol **Batal**
pada form tidak menyimpan perubahan. Jika simpan gagal, perbaiki isian; gambar
lama tidak diganti/hilang hanya karena percobaan simpan gagal.

## Admin Master: Barcode Per Satuan

1. Pada **Satuan & barcode**, isi barcode pada satuan yang sesuai.
2. Barcode unit dan dus harus berbeda. Contoh satu dus berisi empat kamera:
   barcode dus harus menunjuk satuan Dus dengan isi satuan dasar 4, bukan 1.
3. Isi harga setiap satuan jual dan setiap level pelanggan, lalu Simpan.

Jangan menggunakan barcode yang sama untuk dua satuan atau dua barang. Barcode
pada data terhapus juga tidak dapat dipakai ulang. Foto tidak menggantikan SKU,
barcode, satuan atau nomor serial perangkat.

## Kasir: Mengenali Dan Memindai Barang

1. Pilih gudang serta pelanggan pada POS.
2. Cari nama/SKU melalui **Cari barang**, minimal tiga karakter. Pencarian
   berjalan setelah jeda ketik 300 ms; kosongkan untuk kembali ke katalog awal.
   Atau fokus **Scan barcode** (Alt+B); scan exact tetap langsung tanpa batas
   minimum tiga karakter tersebut.
3. Periksa foto, nama, satuan dan harga. Scanner keyboard yang mengirim Enter
   memakai alur barcode existing; scanner kamera belum ditambahkan.
4. Periksa keranjang dan lanjutkan pembayaran seperti biasa.

Gambar berasal dari master barang saat ini, bukan snapshot foto invoice lama.
Jika gambar tidak tersedia, ikon pengganti muncul tanpa menghalangi penjualan.

## Administrator: Penyimpanan Dan Backup

Gambar tersimpan di `storage/app/private/item-images/`. Hanya pengguna dengan
izin melihat inventory atau menggunakan POS yang dapat membuka URL gambarnya.
Menghapus lunak barang tidak membuang foto; saat barang dipulihkan fotonya tetap.

Backup SQL melalui **Backup sekarang** menyimpan database, bukan binary gambar.
Untuk pemulihan lengkap, salin juga direktori gambar privat beserta backup
database yang sesuai. Jangan meletakkan gambar privat di folder unduhan publik.

Panduan tambahan ini belum digabungkan ke PDF global versi sebelumnya.
Generate internal, cetak label dan scanner pembelian/POS dijelaskan pada
[Barcode scanner](BARCODE-SCANNER.md).
