# Crop Dan Preview Gambar Barang

Permintaan 5 Desember 2026: crop dan preview sebelum menyimpan gambar barang,
tanpa menghilangkan kompresi WebP existing. Scope hanya editor upload Items;
tidak mengubah API, permission, database, harga, stok atau installer.

Crop opsional untuk file baru di form Tambah/Edit, termasuk quick-create yang
memakai form sama. Pengguna memilih rasio Asli/1:1/4:3/3:4, geser/zoom, lalu
Terapkan crop atau Batal crop. Preview berubah secara lokal; penyimpanan tetap
melalui Simpan barang. Tanpa crop, upload existing tetap berfungsi.

Original server berarti file yang dikirim (hasil crop bila diterapkan).
File tersimpan lama tidak dipotong otomatis. Kompresi Media Library existing
tetap membuat preview WebP maksimal 640x640, quality 80 dan tanpa upscale.

Lihat [plan](plan.md) dan [checklist](tasks.md). Tidak memasang dependency.

Status 5 Desember 2026: dua increment selesai. Test helper, lint/typecheck,
build, cakupan panduan dan QA Chrome desktop/tablet terisolasi PASS. Hasil
aktual dan lokasi bukti dicatat pada checklist; database toko tidak diubah.
