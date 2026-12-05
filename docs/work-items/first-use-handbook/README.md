# Panduan Pemakaian Dari Nol Dan Reset Sekali

Permintaan 6 Desember 2026: panduan PDF lifecycle operasional lengkap dari
database kosong dan kosongkan data instalasi ini untuk latihan manual.
Workspace tetap POS-v.1.1; installer tidak dikerjakan.

User menyetujui pengosongan seluruh master, transaksi, stok/FIFO, pembayaran,
pengaturan toko/perangkat, log lama dan akun non-super-system. Katalog
role/permission serta akun super-system beserta credential dipertahankan.
File backup/gambar pada disk tidak dihapus. Schema dan history migration
dipertahankan agar aplikasi tetap bisa berjalan.

Reset adalah operasi maintenance sekali ini, bukan fitur aplikasi atau
wewenang untuk reset berikutnya. Backup wajib lolos restore disposable
dan perbandingan sebelum penghapusan. Tidak menjalankan migrate:fresh atau
seeder demo. Bukti teknis sensitif tetap pada storage private/ignored.

Lihat [rencana](plan.md) dan [checklist](tasks.md).
