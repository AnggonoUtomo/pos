# Pengaturan Toko Dan Logo Saka POS

1. Buka **Pengaturan toko**. Nama aplikasi **Saka POS** berbeda dari Nama toko.
2. Isi nama usaha, alamat, telepon dan catatan struk. Pengguna dengan izin lihat
   hanya dapat membaca; izin kelola diperlukan untuk menyimpan perubahan.
3. Pada **File logo**, pilih JPG/PNG/WebP maksimal 2 MB dan 4096x4096 piksel.
   Periksa preview; memilih file belum menyimpan. SVG tidak diterima.
   Klik ikon **Potong logo** untuk mengatur rasio, zoom dan posisi. Area crop
   dapat digeser; periksa preview lalu klik **Terapkan crop**. Tombol ini hanya
   mengganti file pada form, belum menyimpan ke toko. **Batal crop** menjaga
   pilihan sebelumnya; **Atur ulang crop** mengembalikan zoom/posisi awal.
   Selesaikan atau batalkan crop sebelum menyimpan. Untuk memotong ulang logo
   yang sudah tersimpan, pilih kembali file sumbernya dahulu.
4. Klik **Simpan pengaturan** atau Ctrl+Enter. Setelah berhasil, logo digunakan
   pada login dan header sidebar, termasuk saat sidebar diperkecil.
   Pada login dan sidebar terbuka, logo diperbesar tanpa latar accent.
   Login bertuliskan Saka POS, sidebar Point Of Sales. Saat sidebar diperkecil, hanya logo
   ditampilkan agar navigasi tetap ringkas.
5. Untuk mengganti, pilih file baru lalu simpan. **Hapus logo** menandai logo
   untuk dihapus saat Simpan; **Batalkan perubahan logo** membatalkan pilihan
   file atau rencana penghapusan yang belum disimpan.
6. Pada **Posisi logo pada struk**, pilih **Kiri, sejajar nama toko** (default),
   **Atas tengah**, **Kanan, sejajar nama toko**, atau **Tanpa logo**.
   Klik **Simpan pengaturan** agar pilihan berlaku. Pilihan ini tidak mengubah
   posisi logo login/sidebar. Lihat [Cetak struk](CETAK-STRUK.md).

Logo bersifat publik agar dapat muncul sebelum login. Alamat, telepon dan
catatan toko tidak ikut menjadi data publik. Logo diubah menjadi WebP ringan
maksimal 512x512 tanpa membesarkan gambar kecil. Tanpa logo, ikon Saka POS tetap
muncul. Mengganti logo tidak mengubah nama toko atau snapshot struk lama.
Logo/posisi struk memakai pengaturan terkini ketika bukti dimuat. Nama, alamat,
kontak, catatan dan angka pada transaksi lama tetap snapshot asal. Setelah
mengubah pengaturan, muat ulang bukti untuk mengambil tampilan logo terbaru.

Jika muncul konflik versi, pengaturan telah diubah pengguna lain. Catat isian
yang ingin dipertahankan, muat ulang halaman lalu periksa kembali sebelum simpan.
Error validasi tidak menyimpan logo atau identitas secara parsial.

Backup SQL bukan backup file gambar. Administrator menyalin juga direktori
privat `storage/app/private/company-logos` untuk pemulihan lengkap.
Panduan tambahan ini belum digabungkan ke PDF global/per-role sebelumnya.
