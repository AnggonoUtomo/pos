# Plan

1. Backend: migration module menambah logo_id nullable ULID pada singleton.
   Contract publik CompanyBranding hanya URL logo untuk shared Inertia.
   Port penyimpanan logo dan DTO upload/file lokal milik module; adapter memakai
   filesystem Laravel serta Spatie Image/GD existing, bukan model privat Items.
2. Upload melalui multipart POST+_method=put pada endpoint existing, permission,
   version optimistic locking dan audit atomik tetap wajib. File baru dibersihkan
   bila rollback; file lama baru dihapus setelah commit. Konflik upload+hapus
   ditolak. Tanpa field logo, logo lama tetap dipertahankan. Tidak memublikasikan
   logo ID ke CompanyProfile snapshot transaksi.
3. UI mengikuti theme existing: heading ringkas, band identitas/kontak/struk,
   panel upload/logo preview, readonly/processing/error states dan Sonner.
   Saka POS menjadi brand UI dan title; nama toko existing tidak diganti.
   Shared logo login/sidebar memakai prop URL yang aman, fallback ikon default.
4. Focused tests dahulu, lalu lint/typecheck/build dan satu QA Chrome terisolasi
   desktop/tablet untuk upload/replace/remove/reload/login/sidebar/view-only.
   Perbarui panduan/API. Aktivasi migration spesifik setelah backup terverifikasi,
   tanpa seeder, perubahan data toko, role, secret atau instalasi OS.
5. Isi checklist aktual, commit setiap increment terverifikasi; push saat paket
   selesai. Installer offline, dependency dan Old-docs tidak disentuh.
