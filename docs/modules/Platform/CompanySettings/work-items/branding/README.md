# Identitas Saka POS Dan Workspace Toko

Permintaan 5 Desember 2026: percantik Pengaturan Toko, upload logo untuk login
dan header sidebar, serta ganti nama tampil aplikasi menjadi Saka POS.
Nama aplikasi terpisah dari nama toko; snapshot invoice/struk tidak berubah.
Installer offline tetap disimpan dan tidak dilanjutkan/dibangun ulang.

Logo opsional, JPG/PNG/WebP <=2 MB dan 4096x4096. Hanya pengguna berizin manage
dapat mengganti/menghapus bersama Simpan pengaturan. Logo menjadi WebP <=512,
tanpa upscale. File di storage privat; endpoint khusus logo publik untuk login,
tidak mempublikasikan pengaturan atau path file. SVG tidak diterima.

Lihat [plan](plan.md) dan [checklist](tasks.md). Tidak memasang dependency.

Status 5 Desember 2026: implementasi, QA terfokus dan aktivasi lokal selesai.
Backup/restore terverifikasi dan 73 tabel existing tidak berubah. Logo latihan
tidak dimasukkan ke database toko; pengguna memilih logo sendiri di form.
