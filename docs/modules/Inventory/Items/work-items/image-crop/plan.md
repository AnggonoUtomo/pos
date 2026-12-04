# Plan: Crop Dan Preview

1. Buat test geometri crop dahulu: rasio, zoom, posisi, batas gambar dan input
   invalid. Helper lokal di Items/lib; bukan abstraction atau contract publik.
2. Tambahkan alat crop inline pada ImageEditor, memakai Canvas browser, shadcn
   dan lucide existing. Rasio segmented, zoom/posisi range, pointer drag untuk
   mouse/touch. Preview live menampilkan batas hasil. Apply menghasilkan File
   lokal; cancel mempertahankan file sebelum crop. URL blob direvoke saat selesai.
3. Jangan mengizinkan submit barang selama crop belum diterapkan/dibatalkan atau
   file sedang diproses. Validasi tipe/ukuran/dimensi tetap berlaku; kegagalan
   decode/export tidak mengganti file. UI disable saat submit existing tetap aman.
4. Uji helper, lint/typecheck/build sekali, lalu QA upload/crop/save/reload serta
   kompresi melalui harness Chrome/SQLite disposable existing. Periksa desktop
   dan tablet, batal/reset/replace/remove, crop tidak menyimpan otomatis dan
   scan/harga POS existing. DevTools MCP discovery dahulu, fallback bila absent.
5. Perbarui panduan in-app/Markdown, module dan checklist aktual. Commit setiap
   increment terverifikasi; push setelah paket selesai. Tidak ada fixture toko,
   perubahan Old-docs, cache produksi atau dependency baru.

Rujukan API browser: [drawImage](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)
dan [toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob).
