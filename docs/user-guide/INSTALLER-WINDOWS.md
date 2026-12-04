# Panduan Setup POS Standalone Windows

## Status Saat Ini

Minimum paket baru: **Windows 10 x64 versi 1809 (build 17763)** atau lebih baru,
termasuk Windows 11 x64. Windows 8/8.1, Windows 32-bit dan ARM64 tidak termasuk.
Gunakan Windows yang masih menerima pembaruan keamanan; dukungan resmi .NET
pada Windows 10 terbatas menurut edisi/lifecycle
[Microsoft](https://learn.microsoft.com/en-us/dotnet/core/install/windows).
Build/preflight Windows 10 bukan bukti seluruh lifecycle instalasi sudah lulus.

Paket EXE offline lengkap tersedia sebagai kandidat privat untuk penerimaan.
Di dalamnya ada desktop WebView2, Apache/PHP, .NET self-contained dan installer
runtime Microsoft. Uji kandidat sebelumnya pada 4 Desember 2026 di VM Windows
11 Lite sudah lulus (bukan pengesahan kandidat baru atau Windows 10 bersih):
setup MySQL 8.4 manual, login WebView2 non-admin, reboot/startup otomatis,
backup/restore SQL, update/repair schema sama, dan uninstall dengan retensi data.
**Belum disahkan sebagai rilis produksi klien**: Windows 10/11 resmi, klien LAN,
backup pada jam pilihan, full recovery config/key/media dan perangkat fisik
belum disahkan. Bukti rinci ada pada
[checklist installer](../work-items/windows-standalone-installer/tasks.md).
Aplikasi toko sekarang tidak dipindahkan atau diubah oleh proses build ini.

MySQL dipasang manual oleh admin. Installer POS tidak akan membawa server,
mysql atau mysqldump, mengelola service MySQL, atau memasang Laragon.

## Urutan Instalasi

1. Admin menyiapkan Windows yang didukung dan memasang MySQL secara manual.
2. Admin menyediakan database khusus yang baru/kosong serta akun aplikasi dan
   maintenance yang sesuai. Jangan menggunakan database toko/developer lama.
3. Admin menyediakan `mysql` dan `mysqldump` dari instalasi manual, dengan versi
   yang sesuai. Keduanya diperlukan untuk backup dan verifikasi pemulihan.
4. Periksa checksum EXE terhadap file `.sha256`, lalu jalankan installer.
   Jangan mematikan SmartScreen/antivirus; paket memang tanpa code signing
   sesuai keputusan pemilik. Windows dapat menampilkan Unknown publisher.
   Pilih lokasi aplikasi baru, pemasangan Visual C++ dan WebView2 bila perlu.
   Runtime yang sesuai atau lebih baru tidak dipasang ulang/downgrade.
5. Wizard mengisi path runtime otomatis. Isi database, dua akun khusus, lokasi
   `mysql.exe`/`mysqldump.exe`, data root baru dan profil pemilik. Gunakan
   **Periksa database** terlebih dahulu. Pilih server otomatis, pemicu Laravel
   Scheduler, akses LAN dan trust CA secara eksplisit. Untuk satu PC gunakan
   `https://localhost:8443`; untuk LAN lihat bagian jaringan di bawah.
6. Klik **Pasang dan mulai POS**, lalu konfirmasi. Proses setup menjalankan migration dan katalog permission/role produksi
   pada database baru, tanpa demo, akun default atau transaksi latihan.
   Password pemilik minimal 12 karakter dan maksimal 72 byte, konfirmasi sama.
   Password migration hanya dipakai pada proses setup, tidak disimpan.
7. Setelah status **POS siap**, tutup installer dan buka shortcut **POS Kasir**
   sebagai pengguna Windows biasa. Login dengan akun yang dibuat tadi.
8. Lengkapi identitas toko, master, kas, harga, stok dan shift melalui panduan
   operasional sebelum menerima transaksi toko.

Jangan menjalankan `migrate:fresh`, `DatabaseSeeder`, atau seeder demo untuk
menyiapkan akun pemilik. Jangan mengarahkan setup ke database produksi lama.

## Lokasi Data Standalone

Default binary di `C:\Program Files\POS`, data privat di
`C:\ProgramData\POS`. Keduanya dibuat **saat installer dijalankan admin klien**,
bukan oleh proses build pada PC toko. Struktur data utama:

```text
<data-root>/
  config/.env
  config/installation.json
  config/httpd-<release-id>.conf
  config/php/<release-id>/php.ini
  certificates/
  cache/<release-id>/
  storage/app/private/
  storage/app/public/
  storage/framework/cache/data/
  storage/framework/sessions/
  storage/framework/views/
  storage/logs/
  backups/
  recovery/                 # khusus admin, memuat secret pemulihan
```

Env, key, backup dan direktori private tidak boleh dipublikasikan web atau
dibagikan kepada kasir. Hanya `storage/app/public` yang boleh dipetakan sebagai
media publik oleh Apache. Eksekusi PHP/program pada media ditolak. CA private
key tetap hanya untuk admin; service web hanya membaca sertifikat/key server.

## MySQL Yang Disiapkan Admin

Siapkan MySQL **8.4**, InnoDB, schema baru/kosong dan dua akun berbeda yang
hanya dapat terhubung lokal. Akun web: SELECT, INSERT, UPDATE, DELETE. Akun
migration: hak tersebut ditambah CREATE, DROP, REFERENCES, INDEX, ALTER, hanya
pada schema yang dipilih. Tidak memakai root, role MySQL, GRANT OPTION atau
hak global. Nama schema huruf kecil/angka/underscore, mulai dengan huruf.

Untuk schema dengan `_`, grant harus literal, bukan wildcard; escape sesuai
`partial_revokes` existing. Jangan mengubah pengaturan global MySQL untuk
melewati validasi. Lokasi `mysql.exe` dan `mysqldump.exe` versi 8.4 dipilih
melalui wizard tanpa mengubah PATH global.

## Jaringan Toko Dan HTTPS

1. Tentukan IP tetap/nama DNS yang dapat diakses dari server dan klien sebelum
   setup. Isikan origin itu beserta port, misalnya `https://192.168.1.10:8443`.
   Jangan memakai `localhost` jika tablet juga mengakses server tersebut.
2. Aktifkan opsi LAN pada wizard. Installer hanya membuka port HTTPS milik
   POS untuk profil firewall **Private**, asal **LocalSubnet**. MySQL dan QZ
   tidak dibuka ke LAN. Admin memastikan jaringan toko dipercaya/Private.
3. Installer membuat CA unik instalasi dan sertifikat untuk nama/IP origin,
   lalu menambahkan CA ke trust PC server bila disetujui.
4. Admin menyalin **hanya** `certificates/POS-CA.cer` ke perangkat LAN dan
   memasangnya sebagai CA tepercaya sesuai prosedur perangkat. Jangan
   menyalin `.key`, `.env`, seluruh data root atau recovery backup ke klien.
5. Buka origin yang sama. Bila ada peringatan TLS, berhenti dan periksa
   alamat/sertifikat; jangan melewati warning. DNS/IP tidak dibuat otomatis.

Origin tidak diganti melalui Repair agar cookie, trust dan ownership stabil.
Perubahan alamat/sertifikat perlu rencana admin terpisah sebelum masa berlaku
sertifikat habis; wizard menolak reuse sertifikat yang mendekati kedaluwarsa.

## Server Dan Jadwal

Menutup jendela kasir tidak menghentikan server. Shortcut **Pengelola Server POS**
meminta UAC untuk mulai/hentikan server dan backup manual. Opsi otomatis menentukan
startup layanan saat Windows menyala; jika nonaktif, admin memulai lewat pengelola.
Tidak ada PowerShell atau terminal yang muncul setiap menit.

Service Scheduler adalah pemicu `artisan schedule:run`, bukan pengaturan jam
backup. Aktifkan jadwal backup pada **Operasional** agar backup benar-benar
dijalankan sesuai jam WIB. Bila service Scheduler tidak dipilih, admin dapat
menyiapkan pemicu sendiri; jangan menjalankan dua pemicu pada instalasi sama.
QZ Tray dan driver printer/scanner tetap dipasang manual pada PC kasir yang
memakainya. Installer ini tidak mengaktifkan cetak fisik atau mengganti driver.

## Update, Repair Dan Uninstall

- Tutup jendela kasir, hentikan transaksi LAN dan jalankan installer baru.
  Gate ownership/schema/downgrade diperiksa sebelum aplikasi ditimpa. Versi
  awal hanya menerima **schema identik**; perubahan schema ditolak.
- Sebelum update, runtime ditahan dan backup SQL + recovery ZIP privat dibuat.
  SQL masuk `backups`, ZIP masuk `recovery` yang tidak diberi akses service web.
  ZIP memuat config/APP_KEY, sertifikat/private key dan media; perlakukan sebagai
  secret. Jika backup gagal, aplikasi tidak ditimpa. Tidak ada restore otomatis
  yang berpotensi menimpa transaksi toko.
- **Repair dan Konfigurasi POS** memakai data, pemilik dan key existing; tidak
  membuat pemilik baru, seed ulang, `migrate:fresh` atau reset password.
- Jika konfigurasi dibatalkan/gagal, status **POS BELUM SIAP** ditampilkan,
  bukan sukses palsu. Binary dan hasil parsial dipertahankan. Jalankan Repair
  jika metadata instalasi sudah ada. Bila masih `.setup-in-progress`, admin
  memeriksa fase database/pemilik sebelum melanjutkan; jangan menghapus data.
- Update yang terhenti sebelum wizard runtime dipanggil dapat meninggalkan
  maintenance. Jalankan Repair pada folder yang sama; jangan menghapus
  `update-guard.json` atau memaksa inisialisasi baru.
- Uninstall melepas service/firewall/trust CA **milik instalasi ini saja** dan
  menghapus binary. MySQL, database, data root, akun, media, backup, APP_KEY,
  WebView2 dan Visual C++ bersama tetap dipertahankan. Cadangkan dahulu.

Simpan recovery ZIP dan salinan data pada media terpisah yang terlindungi.
Restore dilakukan admin pada lingkungan disposable terlebih dahulu; jangan
menganggap backup lokal atau keberadaan ZIP sebagai bukti restore lulus.

## Mode Standalone

Proses deployment tepercaya mengisi tiga environment variable berikut:

- `POS_STANDALONE=1`: memilih mode standalone sebelum `.env` dibaca.
- `POS_DATA_ROOT`: path lokal absolut, di luar direktori binary aplikasi;
  boleh mengandung spasi. Folder config/storage/cache harus sudah tersedia.
- `POS_RELEASE_ID`: identifier rilis 1-64 karakter, huruf/angka, `_` atau `-`.

Selector mode tidak bisa dinyalakan hanya dari `.env` atau UI. Cache config,
route, event, service dan package dipisahkan per rilis, bukan memakai cache
instalasi toko. Bila mode tidak dipilih, aplikasi tetap menggunakan path existing.

Pada environment privat standalone, `POS_MYSQL_PATH` dan `POS_MYSQLDUMP_PATH`
berisi path absolut executable manual. Tidak perlu mengubah PATH global.
Backup masuk `<data-root>/backups`; pesan command tetap menampilkan
`backups/<nama-file>` untuk kompatibilitas halaman Operasional. Mode existing
tetap memakai folder `backups` pada root project dan pencarian tool existing.

## Pembuatan Pemilik Pertama

Command berikut hanya untuk proses setup pada instalasi standalone baru yang
sudah dimigrasikan dan memiliki role produksi `super-system` guard `web`:

```text
php artisan identity:initialize-owner
```

Isi nama dan email; password serta konfirmasi memakai prompt tersembunyi.
Password mengikuti batas akun internal: minimal 12 karakter dan maksimal
72 byte. Jangan memasukkan password sebagai argumen command atau menyimpannya
di riwayat terminal.
Jika terminal tidak mendukung input tersembunyi, setup ditolak; password tidak
dialihkan ke prompt yang terlihat.

Wizard lokal memakai `--stdin` untuk satu objek JSON profil
melalui pipe privat. Batas input 8 KiB; field yang diterima hanya `name`,
`email`, `password` dan `password_confirmation`. Jangan menaruh JSON berisi
password pada command line, Git, screenshot, log, atau dokumen pelatihan.

Setup tidak memberikan akun/password baku dan tidak mengubah akun existing.
Database yang berisi akun, master, transaksi, perubahan pengaturan atau audit
operasional ditolak. Katalog akses, audit pembuatan role produksi dan default
pengaturan dari migration bukan transaksi latihan. Dua proses setup tidak
boleh menghasilkan dua pemilik. Akun, assignment role dan audit disimpan
bersama; kegagalan audit membatalkan perubahan.

Jika setup terinterupsi setelah akun berhasil dibuat, coba login dengan akun
yang tadi diisi. Mengulang command tidak mereset password. Bila tidak yakin
statusnya, hubungi admin; jangan menghapus akun/audit atau melakukan seed ulang.

## Wizard Internal Database Baru

Bagian ini hanya untuk alat preflight **tanpa argumen**, bukan wizard installer
`--configure`. Tab **Database dan pemilik** pada alat internal menyiapkan bagian
database/akun, bukan memasang server/HTTPS/WebView2. Gunakan hanya payload yang
dibangun dari source dan manifest terverifikasi, pada instalasi klien baru.
Jangan mengisi path workspace/data toko ini.

1. Admin MySQL menyiapkan database kosong pada MySQL **8.4**, default InnoDB.
2. Siapkan dua akun **berbeda**, khusus localhost: akun web dengan SELECT,
   INSERT, UPDATE, DELETE; akun migration dengan hak tersebut ditambah CREATE,
   DROP, REFERENCES, INDEX, ALTER, hanya pada database baru yang dipilih.
   Tidak menggunakan root, GRANT OPTION, role MySQL atau hak global.
3. Bila nama schema mengandung `_`, admin harus memastikan grant bersifat
   literal: escape underscore saat `partial_revokes=OFF`. Helper menolak grant
   wildcard agar tidak membuka database lain. Jangan mengubah konfigurasi
   global MySQL hanya untuk melewati pemeriksaan ini.
4. Pilih folder payload, manifest, PHP runtime dan mysql.exe/mysqldump.exe
   manual versi 8.4. Pilih **folder data baru yang belum ada**, origin HTTPS
   toko dan identifier rilis. Mengisi origin belum membuat DNS/sertifikat/server.
5. Isi kedua akun MySQL dan profil pemilik. Password disembunyikan, tidak
   dimasukkan pada argumen proses atau dicatat pada output.
6. Klik **Periksa database**: tidak membuat schema, akun atau konfigurasi.
7. Klik **Inisialisasi database baru** dan konfirmasi. Folder data privat serta
   APP_KEY dibuat baru. Hanya credential web dipersistenkan; akun maintenance
   tidak disimpan. Migration biasa dan katalog permission/role produksi
   dijalankan, lalu pemilik dibuat melalui command Identity existing.
8. Status sukses pada tahap ini **hanya database dan pemilik**. Server,
   HTTPS/LAN, service, WebView2 dan scheduler tetap tahap installer berikutnya.

Jika gagal/interupsi, file `.setup-in-progress` dan database parsial
dipertahankan. **Jangan hapus/bersihkan otomatis atau mengulang migration pada
database toko.** Jika database sudah selesai tetapi pembuatan pemilik gagal,
admin meninjau hasil lalu menggunakan command pemilik pada runtime/data root
yang sama. Jika akun sudah ada, gunakan login, bukan reset setup. Marker
`.setup-complete` hanya ditulis setelah proses pemilik berhasil.

Hak direktori awal diberikan hanya kepada user setup, SYSTEM dan Administrator.
Installer lengkap menambahkan izin terbatas untuk virtual account service POS;
jangan membuka seluruh data root kepada kasir atau webserver. Backup manual memakai akun web
tanpa hak DDL; restore disposable dilakukan admin terpisah, bukan memberi
CREATE/DROP global pada akun web.

## Backup Dan Pemeriksaan Akhir

Gunakan tombol **Backup sekarang** pada Operasional setelah instalasi siap.
Admin maintenance dapat menjalankan `pos:backup --verify` pada lingkungan uji
dengan hak database disposable yang sesuai. Jangan memberi akun web hak global
CREATE/DROP hanya agar verifikasi terlihat berhasil.

Backup SQL bukan seluruh pemulihan aplikasi: APP_KEY, config privat dan gambar
bisnis juga perlu dipulihkan secara aman. Salinan pada PC yang sama tidak
melindungi dari kerusakan PC. Uji operator, printer fisik, tablet LAN dan salinan
terpisah tetap mengikuti penerimaan operasional, bukan otomatis lulus karena
command setup atau backup berhasil.

Status pengembangan dan bukti: [checklist installer](../work-items/windows-standalone-installer/tasks.md).
