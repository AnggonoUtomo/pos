# Pencarian POS Dan Gambar Ringan

Permintaan user 4 Desember 2026: pencarian server-side mulai tiga karakter
dengan debounce dan kompresi gambar saat upload barang. Target Sales/POS dan
Inventory/Items; bukan perubahan harga, scanner, stok, pembayaran atau role.

Baseline source: katalog sudah server-side, 25 barang/halaman dan debounce
250 ms, tetapi satu/dua karakter tetap membuat request. Setiap perubahan
menghapus hasil lalu merender ulang kartu; URL gambar mengirim file asli.

Gunakan [plan](plan.md) dan [checklist](tasks.md). Tidak ada dependency baru,
schema/migration atau perubahan database toko secara massal. Gambar lama
tetap dapat dibaca; kompresi otomatis berlaku pada upload/ganti gambar baru.
