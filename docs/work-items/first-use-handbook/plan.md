# Rencana

1. Cocokkan menu, prasyarat, tombol, dan batas fitur dengan source/panduan aktif.
   Susun Markdown naratif dan latihan tersambung: konfigurasi, akses, master,
   harga, uang awal, stok/pembelian, shift, penjualan, retur, transfer/opname,
   buku kas, laporan, tutup hari dan backup. Jelaskan jalur wajib/opsional.
2. Buat satu PDF A4 berdaftar isi, nomor halaman dan checklist. Gunakan parser
   Markdown dan renderer existing tanpa dependency baru. Periksa teks dan
   render halaman agar urutan, tabel, angka dan pemenggalan rapi.
3. Inspeksi DB aktif tanpa mengeluarkan credential. Maintenance sementara,
   backup baru dan restore QA terisolasi, cocokkan fingerprint, lalu DELETE
   transaksional data sesuai izin. Pertahankan akun/role/permission/migration.
   Verifikasi nol operasional, referensi akses, hash credential tidak berubah,
   rollback pada kegagalan dan lepaskan maintenance.
4. Periksa login UI dan kondisi master kosong tanpa menciptakan transaksi.
   Catat bukti serta lokasi backup/PDF, commit pekerjaan dan push branch aktif.

Tidak mengubah runtime bisnis, memasang service/cron, menghapus file backup,
menjalankan seeder demo, atau menggabungkan perubahan ke main otomatis.
