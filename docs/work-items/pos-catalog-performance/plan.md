# Plan: Pencarian POS Dan Gambar Ringan

1. Tambahkan regresi request katalog minimal tiga karakter, scan tetap exact,
   dan konversi upload gambar. Ukur ukuran original/preview pada fixture.
2. Pertahankan endpoint/pagination server existing. Teks kosong tetap browse;
   satu/dua karakter tidak mengirim pencarian; tiga ke atas debounce 300 ms.
   Abort request usang; jangan menampilkan harga dari konteks gudang/pelanggan
   sebelumnya. Kartu konteks sama boleh tetap terlihat saat memuat, nonaktif
   sampai respons baru, sehingga gambar tidak dibongkar setiap pengetikan.
3. Media Library existing membuat preview WebP quality 80, maksimum 640x640,
   rasio asli/no upscaling, non-queued dan tanpa optimizer executable OS.
   Endpoint privat memprioritaskan preview; original tetap tersimpan. File lama
   tanpa preview fallback original, tidak dikonversi massal tanpa arahan.
   Replace/remove/rollback tetap mengikuti transaksi dan cleanup existing.
4. Focused test, lint/typecheck/build sekali; satu QA browser desktop/tablet
   untuk jumlah request, debounce, scan, upload/gambar dan keranjang readonly.
   Reuse bukti DevTools MCP BLOCKED sesi ini, fallback Chrome/Playwright existing.
   Update panduan, commit setiap increment terverifikasi; push setelah selesai.

Sumber implementasi:
- [Konversi Media Library](https://spatie.be/docs/laravel-medialibrary/v11/converting-images/defining-conversions).
- [Fit Max tanpa membesarkan gambar](https://spatie.be/docs/image/v3/image-manipulations/resizing-images).

Tidak mengganti public contract lintas module, konfigurasi keamanan/cache
gambar, batas upload, seeder toko, pending UAT atau installer.
