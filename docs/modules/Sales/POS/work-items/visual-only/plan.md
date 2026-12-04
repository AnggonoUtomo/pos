# Plan

1. Tambahkan regresi preferensi/switch yang dihapus; pertahankan test default
   konteks. Hapus state/storage view dan cabang layout Klasik milik POS saja.
2. Jadikan katalog tile, panel konteks ringkas dan proporsi workspace Visual
   tetap. Panel Barang/Keranjang layar sempit tetap terpisah dari pemilih view.
3. Sesuaikan selector QA existing dan panduan aktif. Bukti QA historis tidak
   ditulis ulang sebagai bukti baru.
4. Helper test, lint/typecheck/build satu kali dan satu QA Chrome terisolasi
   desktop/tablet: preferensi lama diabaikan, scan/quote, tertahan/recall,
   dialog pembayaran dan pergantian konteks. Ledger tidak berubah. Discovery
   DevTools dahulu; fallback existing bila tidak tersedia.
5. Isi hasil aktual, review/diff check, commit dan push setelah selesai.
