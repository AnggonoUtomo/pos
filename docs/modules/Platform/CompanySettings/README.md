# Platform/CompanySettings

Scope MVP: satu identitas toko, alamat/kontak, dan catatan struk. Singleton
immutable secara identitas, bukan CRUD banyak perusahaan; tidak ada delete/
soft delete. Update dengan version, permission platform.company-settings.manage,
view terpisah, audit wajib atomik. Nama toko wajib; informasi lain opsional.

Public contract CompanyProfile menyediakan snapshot identitas untuk POS, bukan
model Eloquent. Invoice baru menyimpan snapshot; cetak ulang tidak berubah saat
pengaturan diubah. Invoice lama tanpa snapshot tidak direkayasa ulang.

Route dan migration/seeder milik module. Demo fiktif hanya local/testing,
idempotent, tidak menimpa konfigurasi existing. Rencana/checklist/QA memakai
[MVP siap toko](../../../work-items/mvp-ready/tasks.md).

Pengembangan logo dan workspace [Saka POS](work-items/branding/README.md):
CompanyBranding menyediakan URL logo saja untuk shared Inertia login/sidebar.
Logo_id nullable, file WebP <=512 pada storage privat company-logos; route
khusus logo publik. CompanyProfile snapshot tidak memuat logo. Mutation logo
mengikuti version/audit/transaction, cleanup lama setelah commit dan cleanup
baru pada rollback. Logo tidak memakai model Media Library privat Inventory.
Nama aplikasi Saka POS terpisah dari nama toko. Backup SQL tidak mencakup
binary logo; salin company-logos bersama file gambar lain untuk restore lengkap.

Crop logo memakai shared ImageCropEditor dan helper frontend bersama Items,
tanpa dependency ke komponen privat Items. Crop/preview hanya mengubah file draft;
Simpan dan Ctrl+Enter ditahan selama editor terbuka. Server tetap memvalidasi
dan mengompres logo. Tidak ada perubahan schema atau snapshot transaksi.

Posisi logo struk disimpan terpisah sebagai receipt_logo_position:
left/top/right/hidden, default left. Published CompanyBranding kini menyediakan
logoUrl dan receiptLogoPosition untuk metadata tampilan. CompanyProfile tetap
whitelist identitas; snapshot invoice tidak ditambah logo/posisi. Lihat
[Logo struk](../../../work-items/receipt-branding/README.md). Logo dan posisi
mengikuti pengaturan terkini saat bukti dimuat, bukan arsip gambar per transaksi.
