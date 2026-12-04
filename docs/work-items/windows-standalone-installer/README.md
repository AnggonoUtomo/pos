# Installer POS Windows Standalone

## Status

Target aktif 4 Desember 2026: minimum Windows 10 x64 versi 1809/build 17763
dan Windows 11 x64. Permintaan Windows 8 dibatalkan user; penggantian lapisan
desktop/deployment tidak dilanjutkan. .NET/WebView2 dan modul POS dipertahankan.
[Kajian Windows 8](KAJIAN-WINDOWS-8.md) bukan acuan implementasi aktif.
Kandidat baru `POS-Setup-eac60f551570-win-x64.exe` sudah dibangun dengan guard
Windows 10 yang selaras. Native 58 kasus, payload dan fixture runtime HTTPS
PASS. Preflight host Windows 10 hanya meminta UAC, tidak lagi menolak OS.
Lokasi/checksum ada pada [checklist](tasks.md#target-aktif-windows-10-x64-4-desember-2026).
Lifecycle Windows 10 bersih tetap PENDING, tidak dianggap lulus berdasarkan
hasil kandidat lama pada VM Windows 11 Lite. Tidak memasang POS pada PC toko.

Disetujui untuk mulai Increment 1, 22 November 2026. Build privat/staging dan
preflight dikerjakan; bukan izin deployment pada PC toko. Revisi user
23 November 2026: MySQL beserta alat backup dipasang manual oleh admin,
tidak dibundel. Pengajuan Oracle dihentikan sebelum dikirim. Implementasi
installer dilanjutkan sampai paket EXE utuh; QA Windows bersih tetap terpisah.

Dilanjutkan 27 November 2026: inti env/storage/cache standalone, CLI pemilik
pertama dan path backup/tool manual telah diimplementasikan pada source.
Tidak diaktifkan pada instalasi toko. Panduan admin:
[setup Windows](../../user-guide/INSTALLER-WINDOWS.md).

Dilanjutkan 29 November 2026: helper check/initialize MySQL dan wizard native
database/pemilik ditambahkan. User mengonfirmasi lingkungan Windows 11 bersih
dengan MySQL 8.4 **belum tersedia** dan meminta implementasi dilanjutkan dahulu.
Validasi policy, katalog/login terisolasi dan build native bukan kelulusan
install/konkurensi MySQL 8.4. Tidak ada setup/service pada PC toko dijalankan.

Dilanjutkan 30 November 2026: desktop WebView2, Apache/PHP privat, host service
tanpa terminal, opsi Scheduler/LAN/trust CA, backup-update, repair dan uninstall
aman diimplementasikan. Build EXE dan bukti terbaru dicatat pada checklist.
**BUILD_VERIFIED tidak berarti INSTALL_VERIFIED**; Windows bersih/MySQL 8.4,
SCM/reboot/LAN/perangkat fisik tetap membutuhkan lingkungan penerimaan.

Eksekusi penerimaan diminta user pada 30 November 2026. Pemeriksaan kesiapan
aktual menemukan RAM host belum cukup untuk clone dan kandidat masih NotSigned.
User memilih clone setelah RAM cukup, lalu menetapkan installer **tanpa signing**
dan tanpa perubahan aplikasi. User kemudian mengizinkan percobaan RAM terbatas:
clone baru berhasil dibuat, disk/konfigurasi asal tetap cocok. Probe awal gagal
menampilkan layar (`0x0`); perbaikan empat CPU + profil VirtualBox privat kemudian
berhasil mencapai login Windows. Password lab lama tidak diingat, sehingga user
memilih pemasangan baru memakai ISO Lite miliknya hanya untuk uji kompatibilitas
terisolasi, tanpa aktivator. Setup OS baru berjalan; penerimaan Windows resmi,
instalasi POS dan lifecycle belum disahkan. Tidak mem-boot VM asal
atau memasang POS pada host. Status dan bukti mengikuti
[checklist](tasks.md#eksekusi-penerimaan-lanjutan).

Kelanjutan 3 Desember 2026: disk QA pertama disimpan setelah akun provisioning
tidak memiliki grup lokal. Disk admin baru sudah menyelesaikan OOBE dan login;
desktop, token administrator serta Guest Additions 7.2.14 terverifikasi.
Seluruh payload QA cocok SHA256. MySQL manual dan akun khusus sudah siap.
Titik lanjut aktif berada di awal [checklist](tasks.md). Tidak ada reset/bypass
akun, perubahan UAC, atau aktivasi pada PC toko.

Kelanjutan 4 Desember 2026: setup aktual pada VM Lite berhasil membuat database
baru/pemilik dan menjalankan server HTTPS serta Scheduler. Login lewat WebView2
berhasil sampai dasbor, tutup kasir mempertahankan server, dan backup dari tombol
Pengelola Server berhasil. Satu file payload guest yang rusak dipulihkan dari
build asli tanpa melewati checksum; penyebabnya belum dipastikan. Reboot,
kasir non-admin, update/repair dengan EXE yang sama, SQL restore 73 tabel dan
uninstall/retensi sudah lulus. Installer dan uninstaller masing-masing exit 0.
VM QA dimatikan normal setelah uninstall; data uji tetap tersimpan.
Windows resmi, LAN klien terpisah, backup pada jam pilihan dan pemulihan penuh
config/key/media dari ZIP belum disahkan; hasil Lite tidak menggantikannya.

## Owner Dan Lokasi

- Lintas deployment, Platform/Identity, dan Platform/OperationalSettings.
- Tooling deployment: `deployment/windows/`, bukan module bisnis baru.
- [PRD](PRD.md), [PLAN](plan.md), [checklist](tasks.md).
- Usulan keputusan: [ADR-022](../../decisions/ADR-022-INSTALLER-WINDOWS-STANDALONE-WEBVIEW2.md).

## Kebutuhan Yang Dikonfirmasi

1. Satu installer offline Windows x64 tanpa Laragon, memakai desktop WebView2.
2. Webserver, PHP, redist, dan dependency desktop disertakan. MySQL serta
   mysql/mysqldump adalah prasyarat manual, tidak membutuhkan Laragon.
3. PC utama sekaligus server/kasir; PC/tablet lain melalui browser LAN.
4. Opsi server otomatis saat Windows menyala; tutup kasir tidak mematikan server.
   Tidak ada jendela terminal/PowerShell yang muncul berkala.
5. Database baru dan setup pemilik pertama; tidak membawa akun, master,
   transaksi, gambar, backup atau credential toko/developer ini.
6. Data persisten terpisah dari aplikasi agar tidak tertimpa update.

## Kondisi Awal Terverifikasi

- Source runtime: commit `095b625c1b73c2ea1df7e289dbaa4603ba5367c0`.
- Laravel 12/PHP 8.4/MySQL, Inertia React dan aturan bisnis existing dipertahankan.
- Belum ada installer standalone/shell WebView2; helper operasi yang ada
  hanya setup QZ. Binary QZ/driver OS bukan paket aplikasi POS.
- `DatabaseSeeder` memanggil `IdentityAccessSeeder` dan membuat Test User.
  IdentityAccessSeeder dapat mengganti credential. Keduanya dilarang sebagai
  provisioning produksi; katalog permission dan role produksi sudah terpisah.
- User/Role/Permission existing memakai integer starter kit/package, sedangkan
  tabel utama module memakai ULID. Tidak ada migrasi identifier pada installer.
- `BackupPos` menulis `base_path('backups')`, memakai mysql/mysqldump dari PATH.
- Laravel menyediakan override env/storage/cache; bootstrap project belum
  mempunyai mode standalone. `pos:readiness --production` mensyaratkan profil
  toko dan HTTPS/cookie secure, bukan hanya service menyala.
- Worktree memiliki LSP user staged/untracked. Tidak dimasukkan ke commit/rilis.

## Scope Dan Non-Scope

Scope: payload offline, wizard, runtime privat, akun pertama, desktop WebView2,
opsi background/scheduler, HTTPS/LAN, backup, repair/update/uninstall aman.

Tidak termasuk fitur bisnis, perubahan FIFO/pricing/payment/shift, tenant/cabang,
registrasi publik, migrasi data Laragon, installer Linux, Docker, driver printer
universal, gateway struk baru, silent print atau remote QZ tablet. Tidak
mengaktifkan physical print atau menutup pending UAT lama.

## Acceptance Criteria

- [ ] Setelah MySQL manual siap, install offline pada Windows bersih tanpa
  Laragon berhasil sampai login; prasyarat eksternal dijelaskan kepada admin.
- [x] Pemilik pertama dibuat aman, tanpa akun/password default atau data demo.
  Terverifikasi pada VM Lite terisolasi, bukan data toko.
- [ ] Desktop dan klien LAN memakai HTTPS yang dipercaya tanpa bypass TLS.
- [x] Startup otomatis, close-window dan reboot sesuai opsi.
  Terverifikasi service guest, termasuk sebelum login Windows.
- [ ] Opsi startup manual/akses LAN pada baseline Windows resmi.
- [ ] Backup manual/jadwal opsional dan restore disposable terbukti.
- [x] Repair/update/uninstall mempertahankan DB, media, config dan APP_KEY.
  EXE yang sama/schema identik pada Lite; bukan upgrade schema.
- [x] Tidak bergantung pada path/service/DB Laragon atau tool developer klien.
  Guest memakai MySQL 8.4 manual dan runtime bundled, tanpa Laragon.

## Dampak

| Area | Batas perubahan yang diusulkan |
| --- | --- |
| Database | MySQL manual admin, database khusus kosong; migration existing, tanpa schema bisnis baru |
| Identity | CLI first-owner, katalog permission/role produksi, audit tanpa secret |
| Route/UI aplikasi | Login/module existing; tidak ada route setup/registrasi publik |
| Demo | Tidak disertakan; fixture QA hanya pada instalasi disposable |
| Backup | Path persisten configurable dengan fallback dan output existing |
| Ledger/soft delete/FIFO/payment | Tidak berubah |
| OS | Opsi service/ACL/trust/firewall milik instalasi, bukan deployment sekarang |

## Increment

| No | Status | Hasil |
| --- | --- | --- |
| 0 | Passed | Dokumen perencanaan, bukan implementasi |
| 1 | Build verified, QA OS pending | Payload dan runtime vendor dipin; EXE offline tersedia, MySQL eksternal manual |
| 2 | QA Lite lulus, penerimaan resmi pending | Setup native/MySQL 8.4/pemilik dan SQL restore terverifikasi; full recovery media/key pending |
| 3 | QA Lite lulus, LAN pending | WebView2 non-admin, HTTPS, service, close-window dan reboot terverifikasi |
| 4 | Lifecycle Lite lulus | Backup, EXE update schema sama, repair dan uninstall/retensi terverifikasi |
| 5 | Kandidat kompatibilitas teruji | EXE unsigned exit 0; baseline Windows resmi dan penerimaan LAN belum disahkan |

## Handoff

Implementasi dimulai pada tooling deployment. Tidak ada izin memasang service,
mengubah database/cache produksi, membeli lisensi atau mengganti MySQL. SDK
build portable hanya di direktori privat yang diabaikan Git. Old-docs dan file
user tetap tidak disentuh. Bukti hasil diperbarui pada tasks setelah diperiksa.

Hasil awal: 43 kasus pengaman lulus, native preflight self-contained berhasil
dibangun dan payload 7.884 file terverifikasi setelah koreksi scanning Tailwind
di staging. [Tooling dan command](../../../deployment/windows/README.md).
First-run SDK sempat membuat satu development certificate; sudah dihapus
spesifik dan perilaku dinonaktifkan (detail pada tasks). Bukan installer siap
klien; DB/akun/service tidak dibuat. Semua source module POS tetap dipertahankan.

Pemulihan VM: dua clone terinterupsi, belum ada VM QA siap boot. Log retry
kedua mencatat shutdown Windows; konfigurasi dan disk VM asal identik SHA256.
Uji Windows bersih BLOCKED_ENVIRONMENT, bukan PASS. VS Code tidak perlu ditutup.
